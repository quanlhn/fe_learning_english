import { LEARNER_SESSION_KEY } from '../../../core/auth/learner-session.service';
import { TestBed } from '@angular/core/testing';
import { HTTP_INTERCEPTORS, HttpClient } from '@angular/common/http';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { provideRouter, Router } from '@angular/router';
import { AccountApi } from './account-api.service';
import { LearningApi } from './learning-api.service';
import { DictionaryApi } from './dictionary-api.service';
import { ReviewApi } from './review-api.service';
import { MatchApi } from './match-api.service';
import { TelegramApi } from './telegram-api.service';
import { ApiFailure } from './api-client.service';
import { AppConfig } from '../../../core/config/app.config';
import { ServiceInterceptor } from '../../../core/interceptors/service.interceptor';
import { LearnerSession } from '../../../core/auth/learner-session.service';
import { Authentication, MatchConfig, TelegramSchedule } from '../../../common/models/learning-api.model';
export const testAuth: Authentication = { account: { id: 'account', email: 'learner@example.com', defaultLevel: 'B2', areaLevels: {}, effectiveLevels: {}, levelConfigured: true }, accessToken: 'unit-test-token', tokenType: 'Bearer', nextStep: 'TODAY', expiresIn: 3600, expiresAt: '2099-01-01T00:00:00Z' };
describe('Learner API contracts', () => {
    beforeEach(() => localStorage.removeItem(LEARNER_SESSION_KEY));
    afterEach(() => localStorage.removeItem(LEARNER_SESSION_KEY));
    let http: HttpTestingController;
    let account: AccountApi;
    let learning: LearningApi;
    let review: ReviewApi;
    let match: MatchApi;
    let telegram: TelegramApi;
    const uuid = '11111111-1111-4111-8111-111111111111';
    const config: MatchConfig = { area: 'GRAMMAR', level: 'B2', questionCount: 3, secondsPerQuestion: 20, maxPlayers: 4 };
    const schedule: TelegramSchedule = { daysOfWeek: ['MONDAY'], time: '20:30:00', timezone: 'Asia/Ho_Chi_Minh', area: 'GRAMMAR', level: 'B2', purpose: 'REVIEW', questionCount: 3, enabled: true };
    const submit = { requestId: uuid, answer: { optionId: 'b' } };
    beforeEach(() => {
        TestBed.configureTestingModule({ imports: [HttpClientTestingModule], providers: [provideRouter([]), { provide: HTTP_INTERCEPTORS, useClass: ServiceInterceptor, multi: true }] });
        http = TestBed.inject(HttpTestingController);
        account = TestBed.inject(AccountApi);
        learning = TestBed.inject(LearningApi);
        review = TestBed.inject(ReviewApi);
        match = TestBed.inject(MatchApi);
        telegram = TestBed.inject(TelegramApi);
        TestBed.inject(LearnerSession).establish(testAuth);
    });
    afterEach(() => http.verify());
    const cases: {
        name: string;
        method: string;
        path: string;
        call: () => Promise<unknown>;
        body?: unknown;
        public?: boolean;
        query?: Record<string, string>;
    }[] = [
        { name: 'dictionary search', method: 'GET', path: '/api/dictionary/search', call: () => TestBed.inject(DictionaryApi).search('bar', 'IDIOM'), query: { q: 'bar', kind: 'IDIOM' } },
        { name: 'dictionary entry', method: 'GET', path: '/api/dictionary/entries/' + uuid, call: () => TestBed.inject(DictionaryApi).entry(uuid) },
        { name: 'vocabulary topics', method: 'GET', path: '/api/learning/vocabulary/topics', call: () => learning.vocabularyTopics('WORD', 'B2'), query: { kind: 'WORD', level: 'B2' } },
        { name: 'vocabulary lessons', method: 'GET', path: '/api/learning/vocabulary/lessons', call: () => learning.vocabularyLessons({ kind: 'WORD', topic: 'animals', category: 'birds', page: 1 }), query: { kind: 'WORD', topic: 'animals', category: 'birds', page: '1', size: '12' } },
        { name: 'login', method: 'POST', path: '/api/auth/login', call: () => account.login({ email: 'learner@example.com', password: 'example-pass' }), body: { email: 'learner@example.com', password: 'example-pass' }, public: true },
        { name: 'register', method: 'POST', path: '/api/auth/register', call: () => account.register({ email: 'new@example.com', password: 'example-pass' }), body: { email: 'new@example.com', password: 'example-pass' }, public: true },
        { name: 'logout', method: 'POST', path: '/api/auth/logout', call: () => account.logout() },
        { name: 'profile', method: 'GET', path: '/api/accounts/me', call: () => account.profile() },
        { name: 'options', method: 'GET', path: '/api/accounts/learning-options', call: () => account.options() },
        { name: 'preferences', method: 'PUT', path: '/api/accounts/me/learning-preferences', call: () => account.preferences({ defaultLevel: 'B2', areaLevels: { READING: 'C1' } }), body: { defaultLevel: 'B2', areaLevels: { READING: 'C1' } } },
        { name: 'catalog', method: 'GET', path: '/api/learning/lessons', call: () => learning.catalog('GRAMMAR', 'B2', 'daily-life', 2), query: { area: 'GRAMMAR', level: 'B2', topic: 'daily-life', page: '2', size: '12' } },
        { name: 'lesson', method: 'GET', path: `/api/learning/lessons/${uuid}`, call: () => learning.lesson(uuid) },
        { name: 'start lesson', method: 'POST', path: `/api/learning/lessons/${uuid}/attempts`, call: () => learning.start(uuid, uuid), body: { requestId: uuid } },
        { name: 'continue lesson', method: 'GET', path: `/api/learning/lessons/${uuid}/continue`, call: () => learning.continueLesson(uuid) },
        { name: 'continue latest lesson', method: 'GET', path: '/api/learning/continue', call: () => learning.resume() },
        { name: 'attempt', method: 'GET', path: '/api/learning/attempts/7', call: () => learning.attempt(7) },
        { name: 'question', method: 'GET', path: '/api/learning/attempts/7/questions/2', call: () => learning.question(7, 2) },
        { name: 'submit lesson', method: 'POST', path: '/api/learning/attempts/7/questions/2/submissions', call: () => learning.submit(7, 2, submit), body: submit },
        { name: 'lesson result', method: 'GET', path: '/api/learning/attempts/7/result', call: () => learning.result(7) },
        { name: 'due summary', method: 'GET', path: '/api/review/summary', call: () => review.summary() },
        { name: 'review inbox', method: 'GET', path: '/api/review/items', call: () => review.items(1), query: { page: '1', size: '12' } },
        { name: 'review history', method: 'GET', path: `/api/review/items/${uuid}/history`, call: () => review.history(uuid, 1), query: { page: '1', size: '12' } },
        { name: 'start review', method: 'POST', path: '/api/review/sessions', call: () => review.start(uuid, 'GRAMMAR', 'B2'), body: { requestId: uuid, limit: 20, area: 'GRAMMAR', level: 'B2' } },
        { name: 'continue review', method: 'GET', path: '/api/review/sessions/continue', call: () => review.resume() },
        { name: 'review session', method: 'GET', path: '/api/review/sessions/7', call: () => review.session(7) },
        { name: 'review hint', method: 'POST', path: '/api/review/sessions/7/questions/2/hint', call: () => review.hint(7, 2) },
        { name: 'submit review', method: 'POST', path: '/api/review/sessions/7/questions/2/responses', call: () => review.submit(7, 2, submit), body: submit },
        { name: 'review result', method: 'GET', path: '/api/review/sessions/7/result', call: () => review.result(7) },
        { name: 'create room', method: 'POST', path: '/api/matches/rooms', call: () => match.create(uuid, 'Mai', config), body: { requestId: uuid, displayName: 'Mai', config } },
        { name: 'join room', method: 'POST', path: '/api/matches/rooms/join', call: () => match.join('ABCDEF0123456789', 'Mai'), body: { code: 'ABCDEF0123456789', displayName: 'Mai' } },
        { name: 'get room', method: 'GET', path: `/api/matches/rooms/${uuid}`, call: () => match.room(uuid) },
        { name: 'configure room', method: 'PUT', path: `/api/matches/rooms/${uuid}/configuration`, call: () => match.configure(uuid, config), body: config },
        { name: 'ready', method: 'PUT', path: `/api/matches/rooms/${uuid}/ready`, call: () => match.ready(uuid, true), body: { ready: true } },
        { name: 'start room', method: 'POST', path: `/api/matches/rooms/${uuid}/start`, call: () => match.start(uuid) },
        { name: 'submit match', method: 'POST', path: `/api/matches/rooms/${uuid}/questions/2/answers`, call: () => match.submit(uuid, 2, submit), body: submit },
        { name: 'leaderboard', method: 'GET', path: `/api/matches/rooms/${uuid}/leaderboard`, call: () => match.leaderboard(uuid) },
        { name: 'my mistakes', method: 'GET', path: `/api/matches/rooms/${uuid}/me/mistakes`, call: () => match.mistakes(uuid) },
        { name: 'Telegram settings', method: 'GET', path: '/api/telegram/settings', call: () => telegram.settings() },
        { name: 'Telegram link', method: 'POST', path: '/api/telegram/link-token', call: () => telegram.link() },
        { name: 'disconnect', method: 'DELETE', path: '/api/telegram/link', call: () => telegram.disconnect() },
        { name: 'schedule', method: 'PUT', path: '/api/telegram/schedule', call: () => telegram.save(schedule), body: schedule },
        { name: 'pause', method: 'POST', path: '/api/telegram/schedule/pause', call: () => telegram.pause() },
        { name: 'Telegram statistics', method: 'GET', path: '/api/telegram/statistics', call: () => telegram.statistics() },
        { name: 'deliveries', method: 'GET', path: '/api/telegram/deliveries', call: () => telegram.history(1), query: { page: '1', size: '12' } },
        { name: 'delivery', method: 'GET', path: `/api/telegram/deliveries/${uuid}`, call: () => telegram.delivery(uuid) },
    ];
    for (const row of cases)
        it(row.name + ' matches Swagger method/path/body and Bearer rules', async () => {
            const result = row.call();
            const req = http.expectOne(r => r.url === row.path);
            expect(req.request.method).toBe(row.method);
            expect(req.request.withCredentials).toBeFalse();
            expect(req.request.headers.get('Authorization')).toBe(row.public ? null : 'Bearer unit-test-token');
            if (row.body)
                expect(JSON.parse(JSON.stringify(req.request.body))).toEqual(row.body);
            if (row.query)
                for (const [key, value] of Object.entries(row.query))
                    expect(req.request.params.get(key)).toBe(value);
            req.flush(row.name === 'logout' || row.name === 'disconnect' ? null : {}, row.name === 'logout' || row.name === 'disconnect' ? { status: 204, statusText: 'No Content' } : {});
            await result;
        });
    it('does not attach access tokens to media/assets or lookalike external domains', () => {
        const client = TestBed.inject(HttpClient);
        for (const url of ['assets/config.json', 'https://audio.example.com/api/file.mp3', 'https://untrusted.example.com/api/accounts/me']) {
            client.get(url).subscribe();
            const req = http.expectOne(url);
            expect(req.request.headers.has('Authorization')).toBeFalse();
            req.flush({});
        }
    });
    it('supports a configured trusted API origin only', async () => {
        TestBed.inject(AppConfig).setDomain('https://api.example.com/');
        const result = account.profile();
        const req = http.expectOne('https://api.example.com/api/accounts/me');
        expect(req.request.headers.get('Authorization')).toBe('Bearer unit-test-token');
        req.flush({});
        await result;
    });
    it('keeps invalid credential 401 inline without clearing another active session', async () => {
        const result = account.login({ email: 'x@example.com', password: 'wrong' }).catch(e => e);
        http.expectOne('/api/auth/login').flush({ code: 'INVALID_CREDENTIALS' }, { status: 401, statusText: 'Unauthorized' });
        expect(await result).toEqual(jasmine.any(ApiFailure));
        expect(TestBed.inject(LearnerSession).authenticated).toBeTrue();
    });
    it('clears private session on 401 and preserves return URL', async () => {
        const router = TestBed.inject(Router);
        const navigate = spyOn(router, 'navigate').and.resolveTo(true);
        const result = account.profile().catch(e => e);
        http.expectOne('/api/accounts/me').flush({ code: 'AUTHENTICATION_REQUIRED' }, { status: 401, statusText: 'Unauthorized' });
        await result;
        expect(TestBed.inject(LearnerSession).authenticated).toBeFalse();
        expect(navigate).toHaveBeenCalledWith(['/auth/login'], { queryParams: { returnUrl: '/' } });
    });
});
