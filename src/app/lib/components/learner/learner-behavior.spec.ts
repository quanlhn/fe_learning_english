import { LEARNER_SESSION_KEY } from '../../../core/auth/learner-session.service';
import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, provideRouter, Router, RouterStateSnapshot, UrlTree } from '@angular/router';
import { Authentication, Question } from '../../../common/models/learning-api.model';
import { LearnerSession, internalDestination } from '../../../core/auth/learner-session.service';
import { AuthGuard } from '../../../core/guards/auth.guard';
import { PendingOperation } from '../../../core/state/pending-operation';
import { RecentActivityService } from '../../../core/state/recent-activity.service';
import { QuestionComponent, answerValid } from './question.component';
import { deadlineRemaining } from '../../../screen/play/room.component';
import { ScheduleForm, scheduleProblem } from '../../../screen/telegram/telegram.component';
import { ApiFailure } from '../../../data/services/learner/api-client.service';
const auth: Authentication = { account: { id: 'self', email: 'test@example.com', defaultLevel: 'B2', areaLevels: { READING: 'C1' }, effectiveLevels: { READING: 'C1' }, levelConfigured: true }, accessToken: 'fake', tokenType: 'Bearer', nextStep: 'TODAY', expiresIn: 60, expiresAt: '2099-01-01T00:00:00Z' };
const question: Question = { position: 1, questionVersionId: 'version-1', type: 'READING_EVIDENCE', prompt: { instruction: 'Choose', text: 'A passage', options: [{ id: 'a', text: 'A' }], sentences: [{ id: 's1', text: 'Evidence' }], tiles: [{ id: 't1', text: 'made' }, { id: 't2', text: 'it' }], errorSegments: [{ id: 'e1', text: 'since' }] } };
describe('Learner session and navigation', () => {
    beforeEach(() => localStorage.removeItem(LEARNER_SESSION_KEY));
    afterEach(() => localStorage.removeItem(LEARNER_SESSION_KEY));
    beforeEach(() => TestBed.configureTestingModule({ providers: [provideRouter([])] }));
    it('persists the session, expires it by server expiry, and clears recent activity', () => {
        const session = TestBed.inject(LearnerSession);
        const recent = TestBed.inject(RecentActivityService);
        session.establish(auth);
        expect(session.token).toBe('fake');
        recent.remember('/learn/attempts/1', 'Test');
        session.clear();
        expect(session.authenticated).toBeFalse();
        expect(recent.items).toEqual([]);
        session.establish({ ...auth, expiresAt: '2000-01-01T00:00:00Z' });
        expect(session.token).toBe('');
    });
    it('rejects external, encoded-backslash and unsupported return destinations', () => {
        for (const url of ['https://evil.example', '//evil.example', '/auth/login', '/learn\\evil'])
            expect(internalDestination(url)).toBe('/today');
        expect(internalDestination('/play?code=ABCDEF0123456789')).toBe('/play?code=ABCDEF0123456789');
    });
    it('guards private routes and sends unconfigured users to setup preserving the destination', () => {
        const guard = TestBed.inject(AuthGuard);
        const router = TestBed.inject(Router);
        const state = { url: '/learn' } as RouterStateSnapshot;
        expect(router.serializeUrl(guard.canActivate({} as ActivatedRouteSnapshot, state) as UrlTree)).toContain('/auth/login?returnUrl=');
        TestBed.inject(LearnerSession).establish({ ...auth, account: { ...auth.account, levelConfigured: false } });
        expect(router.serializeUrl(guard.canActivate({} as ActivatedRouteSnapshot, state) as UrlTree)).toContain('/setup?returnUrl=');
        expect(guard.canActivate({} as ActivatedRouteSnapshot, { url: '/setup' } as RouterStateSnapshot)).toBeTrue();
    });
});
describe('Retry integrity', () => {
    beforeEach(() => localStorage.removeItem(LEARNER_SESSION_KEY));
    afterEach(() => localStorage.removeItem(LEARNER_SESSION_KEY));
    it('reuses original request ID and a frozen payload after editing the input', () => {
        const operation = new PendingOperation<{
            requestId: string;
            answer: {
                text: string;
            };
        }>();
        const answer = { text: 'first' };
        const first = operation.obtain(() => ({ requestId: 'uuid-1', answer }));
        answer.text = 'edited';
        expect(operation.obtain(() => ({ requestId: 'uuid-2', answer }))).toEqual({ requestId: 'uuid-1', answer: { text: 'first' } });
        expect(operation.obtain(() => first)).toBe(first);
        operation.clear();
        expect(operation.pending).toBeFalse();
    });
    it('retains ambiguous failures and releases definitive validation failures', () => {
        const operation = new PendingOperation<string>();
        operation.obtain(() => 'id');
        operation.reject(new ApiFailure(0, {}));
        expect(operation.pending).toBeTrue();
        operation.reject(new ApiFailure(503, {}));
        expect(operation.pending).toBeTrue();
        operation.reject(new ApiFailure(400, {}));
        expect(operation.pending).toBeFalse();
    });
});
describe('Seven question interactions', () => {
    beforeEach(() => localStorage.removeItem(LEARNER_SESSION_KEY));
    afterEach(() => localStorage.removeItem(LEARNER_SESSION_KEY));
    it('requires answer and evidence together', () => { expect(answerValid(question, { optionId: 'a' })).toBeFalse(); expect(answerValid(question, { optionId: 'a', evidenceId: 's1' })).toBeTrue(); });
    it('requires a selected error segment and replacement', () => { const q = { ...question, type: 'ERROR_CORRECTION' as const }; expect(answerValid(q, { text: 'for' })).toBeFalse(); expect(answerValid(q, { text: 'for', segmentId: 'e1' })).toBeTrue(); });
    it('rejects empty text and oversized inputs', () => { const q = { ...question, type: 'TEXT_INPUT' as const }; expect(answerValid(q, { text: '  ' })).toBeFalse(); expect(answerValid(q, { text: 'a'.repeat(2001) })).toBeFalse(); expect(answerValid(q, { text: 'made' })).toBeTrue(); });
    for (const type of ['WORD_ASSEMBLY', 'SENTENCE_ORDER'] as const)
        it(type + ' requires every distinct assigned tile', () => { const q = { ...question, type }; expect(answerValid(q, { tileIds: ['t1'] })).toBeFalse(); expect(answerValid(q, { tileIds: ['t1', 't1'] })).toBeFalse(); expect(answerValid(q, { tileIds: ['x', 'y'] })).toBeFalse(); expect(answerValid(q, { tileIds: ['t2', 't1'] })).toBeTrue(); });
    it('single choice and self-recording have different completion rules', () => { expect(answerValid({ ...question, type: 'SINGLE_CHOICE' }, { optionId: 'a' })).toBeTrue(); expect(answerValid({ ...question, type: 'SELF_RECORDING' }, {})).toBeFalse(); expect(answerValid({ ...question, type: 'SELF_RECORDING' }, { activityStatus: 'SKIPPED' })).toBeTrue(); });
    it('tile selection/removal emits assigned IDs in selected order', () => { const c = new QuestionComponent(); c.question = { ...question, type: 'SENTENCE_ORDER' }; c.available = [...question.prompt.tiles]; c.add(question.prompt.tiles[1]); c.add(question.prompt.tiles[0]); expect(c.answer.tileIds).toEqual(['t2', 't1']); c.remove(question.prompt.tiles[1]); expect(c.valid).toBeFalse(); c.ngOnDestroy(); });
    it('shows no answer key or transcript in an unanswered rendered question', async () => {
        await TestBed.configureTestingModule({ imports: [QuestionComponent] }).compileComponents();
        const fixture = TestBed.createComponent(QuestionComponent);
        fixture.componentRef.setInput('question', question);
        fixture.detectChanges();
        expect(fixture.nativeElement.textContent).not.toContain('Đáp án đúng');
        expect(fixture.nativeElement.textContent).not.toContain('Lời bản ghi');
        fixture.destroy();
    });
});
describe('Server timeline and Telegram schedules', () => {
    beforeEach(() => localStorage.removeItem(LEARNER_SESSION_KEY));
    afterEach(() => localStorage.removeItem(LEARNER_SESSION_KEY));
    it('uses elapsed local time from a server snapshot and clamps expired questions to zero', () => { expect(deadlineRemaining('2030-01-01T00:00:20Z', '2030-01-01T00:00:00Z', 100000, 105000)).toBe(15); expect(deadlineRemaining('2030-01-01T00:00:20Z', '2030-01-01T00:00:00Z', 100000, 125000)).toBe(0); });
    it('validates IANA timezone, whole-minute times and supported test sizes', () => {
        const s: ScheduleForm = { daysOfWeek: ['MONDAY'], time: '20:30', times: ['20:30'], timezone: 'Asia/Ho_Chi_Minh', area: 'READING', level: 'B2', purpose: 'REVIEW', questionCount: 1, enabled: true };
        expect(scheduleProblem(s)).toBe('');
        for (const invalid of [{ questionCount: 0 }, { questionCount: 11 }, { daysOfWeek: [] }, { timezone: 'Not/AZone' }, { times: ['20:30:01'] }, { times: ['25:30'] }])
            expect(scheduleProblem({ ...s, ...invalid })).not.toBe('');
    });
});
