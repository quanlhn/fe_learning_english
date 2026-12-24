import { TestBed } from '@angular/core/testing';
import { HTTP_INTERCEPTORS, provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ActivatedRoute, ActivatedRouteSnapshot, convertToParamMap, provideRouter, Router, RouterStateSnapshot } from '@angular/router';
import { Authentication } from '../../common/models/learning-api.model';
import { LEARNER_SESSION_KEY, LearnerSession } from '../../core/auth/learner-session.service';
import { ServiceInterceptor } from '../../core/interceptors/service.interceptor';
import { AuthGuard } from '../../core/guards/auth.guard';
import { RecentActivityService } from '../../core/state/recent-activity.service';
import { AccessComponent } from '../../screen/auth/access/access.component';
import { AuthManagement } from './auth-management';
import { AccountManagement } from './account-management';
import { ApiFailure } from '../services/learner/api-client.service';

describe('Current auth management and Access controller', () => {
    const credentials = { email: 'learner@example.test', password: 'example-password' };
    const auth: Authentication = { account: { id: 'self', email: credentials.email, defaultLevel: 'B2', areaLevels: {}, effectiveLevels: {}, levelConfigured: true }, accessToken: 'auth-token', tokenType: 'Bearer', nextStep: 'TODAY', expiresIn: 3600, expiresAt: '2099-01-01T00:00:00Z' };
    let http: HttpTestingController;
    beforeEach(() => {
        localStorage.removeItem(LEARNER_SESSION_KEY);
        TestBed.configureTestingModule({ providers: [provideRouter([]), provideHttpClient(withInterceptorsFromDi()), provideHttpClientTesting(), { provide: HTTP_INTERCEPTORS, useClass: ServiceInterceptor, multi: true }, { provide: ActivatedRoute, useValue: { snapshot: { data: {}, queryParamMap: convertToParamMap({}) } } }] });
        http = TestBed.inject(HttpTestingController);
    });
    afterEach(() => { http.verify(); localStorage.removeItem(LEARNER_SESSION_KEY); });
    for (const operation of ['login', 'register'] as const) {
        it(operation + ' uses current credentials and persists the API response', async () => {
            const pending = TestBed.inject(AuthManagement)[operation](credentials);
            const request = http.expectOne('/api/auth/' + operation);
            expect(request.request.method).toBe('POST');
            expect(request.request.body).toEqual(credentials);
            expect(request.request.headers.has('Authorization')).toBeFalse();
            request.flush(auth); await pending;
            const restored = new LearnerSession(new RecentActivityService(), document);
            expect(restored.account).toEqual(auth.account); expect(restored.token).toBe(auth.accessToken);
            const guard = new AuthGuard(TestBed.inject(Router), restored);
            expect(guard.canActivate({} as ActivatedRouteSnapshot, { url: '/learn' } as RouterStateSnapshot)).toBeTrue();
        });
    }
    it('uses the restored token for the first private request and removes it on 401', async () => {
        localStorage.setItem(LEARNER_SESSION_KEY, JSON.stringify({ accessToken: auth.accessToken, expiresAt: Date.parse(auth.expiresAt), account: auth.account }));
        spyOn(TestBed.inject(Router), 'navigate').and.resolveTo(true);
        const pending = TestBed.inject(AccountManagement).profile().catch(error => error);
        const request = http.expectOne('/api/accounts/me');
        expect(request.request.headers.get('Authorization')).toBe('Bearer auth-token');
        request.flush({ code: 'AUTHENTICATION_REQUIRED' }, { status: 401, statusText: 'Unauthorized' });
        expect(await pending).toEqual(jasmine.any(ApiFailure));
        expect(localStorage.getItem(LEARNER_SESSION_KEY)).toBeNull();
        expect(new LearnerSession(new RecentActivityService(), document).authenticated).toBeFalse();
    });
    it('submits Access through management, stores the session and navigates', async () => {
        const router = TestBed.inject(Router); const navigate = spyOn(router, 'navigateByUrl').and.resolveTo(true);
        const page = TestBed.runInInjectionContext(() => new AccessComponent(router, TestBed.inject(AuthManagement), TestBed.inject(LearnerSession)));
        page.form.patchValue(credentials);
        const pending = page.submit(); http.expectOne('/api/auth/login').flush(auth); await pending;
        expect(TestBed.inject(LearnerSession).token).toBe('auth-token');
        expect(localStorage.getItem(LEARNER_SESSION_KEY)).toContain('auth-token');
        expect(navigate).toHaveBeenCalledWith('/today'); expect(page.busy).toBeFalse();
    });
    it('leaves invalid credentials inline and does not save a session', async () => {
        const router = TestBed.inject(Router); const navigate = spyOn(router, 'navigateByUrl');
        const page = TestBed.runInInjectionContext(() => new AccessComponent(router, TestBed.inject(AuthManagement), TestBed.inject(LearnerSession)));
        page.form.patchValue(credentials);
        const pending = page.submit();
        http.expectOne('/api/auth/login').flush({ code: 'INVALID_CREDENTIALS', errors: [{ field: 'email', message: 'Check email' }] }, { status: 401, statusText: 'Unauthorized' });
        await pending; expect(page.error).toContain('Email'); expect(page.fieldErrors['email']).toBe('Hãy kiểm tra lại ô này.');
        expect(navigate).not.toHaveBeenCalled(); expect(localStorage.getItem(LEARNER_SESSION_KEY)).toBeNull();
    });
    for (const status of [204, 503]) {
        it('clears stored credentials after logout status ' + status, async () => {
            TestBed.inject(LearnerSession).establish(auth);
            const pending = TestBed.inject(AuthManagement).logout().catch(error => error);
            const request = http.expectOne('/api/auth/logout');
            expect(request.request.headers.get('Authorization')).toBe('Bearer auth-token');
            request.flush(null, { status, statusText: status === 204 ? 'No Content' : 'Unavailable' });
            const result = await pending;
            if (status === 503) expect(result).toEqual(jasmine.any(ApiFailure));
            expect(TestBed.inject(LearnerSession).account).toBeNull();
            expect(localStorage.getItem(LEARNER_SESSION_KEY)).toBeNull();
        });
    }
});
