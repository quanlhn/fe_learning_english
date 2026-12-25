import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, Router } from '@angular/router';
import { Attempt, Feedback, Question, Receipt, ReviewResponse, ReviewSession, Room, Submission } from '../../common/models/learning-api.model';
import { LearningManagement } from '../../data/management/learning-management';
import { ReviewManagement } from '../../data/management/review-management';
import { MatchManagement } from '../../data/management/match-management';
import { ApiFailure } from '../../data/services/learner/api-client.service';
import { RecentActivityService } from '../../core/state/recent-activity.service';
import { PracticeComponent } from './practice.component';
import { RoomComponent } from '../play/room.component';
const question: Question = { position: 1, questionVersionId: 'v1', type: 'SINGLE_CHOICE', prompt: { instruction: 'Choose', text: 'She ___ a decision.', options: [{ id: 'a', text: 'made' }, { id: 'b', text: 'make' }], tiles: [], sentences: [], errorSegments: [] } };
const feedback: Feedback = { correctOptionIds: ['a'], acceptedText: [], acceptedOrders: [], correctEvidenceIds: [], errorSegmentId: null, explanation: 'Past simple.', example: 'She made a decision.', transcript: null };
const attempt: Attempt = { id: 7, lessonId: 'lesson', lessonTitle: 'Decisions', area: 'GRAMMAR', level: 'B2', startedAt: '2030-01-01T00:00:00Z', progress: { status: 'IN_PROGRESS', answeredQuestions: 0, totalQuestions: 2, currentPosition: 1 }, currentQuestion: { ...question, submission: null }, answers: [] };
const submission: Submission = { requestId: 'saved', attemptId: 7, position: 1, questionVersionId: 'v1', answer: { optionId: 'b' }, submittedAt: '2030-01-01T00:00:00Z', graded: true, correct: false, answerCorrect: false, evidenceCorrect: null, segmentCorrect: null, feedback, reviewQueued: true, progress: { status: 'IN_PROGRESS', answeredQuestions: 1, totalQuestions: 2, currentPosition: 2 } };
const reviewSession: ReviewSession = { id: 7, startedAt: '2030-01-01T00:00:00Z', totalCount: 1, answeredCount: 0, status: 'IN_PROGRESS', currentQuestion: { ...question, reviewItemId: 'item', lessonId: 'lesson', hintAvailable: true, hintUsed: true, hint: 'Past tense' }, answers: [] };
const reviewResponse: ReviewResponse = { requestId: 'saved', sessionId: 7, position: 1, reviewItemId: 'item', lessonId: 'lesson', answer: { optionId: 'a' }, submittedAt: '2030-01-01T00:00:00Z', correct: true, hintUsed: true, outcome: 'ASSISTED_CORRECT', feedback, nextDueAt: '2030-01-01T01:00:00Z', answeredCount: 1, sessionStatus: 'COMPLETED' };
describe('Practice orchestration with server snapshots', () => {
    let router: jasmine.SpyObj<Router>;
    let learning: jasmine.SpyObj<LearningManagement>;
    let review: jasmine.SpyObj<ReviewManagement>;
    function page(isReview = false) {
        TestBed.configureTestingModule({ providers: [{ provide: ActivatedRoute, useValue: { snapshot: { data: { review: isReview }, paramMap: convertToParamMap({ id: '7' }) } } }] });
        router = jasmine.createSpyObj<Router>('Router', ['navigate']);
        router.navigate.and.resolveTo(true);
        learning = jasmine.createSpyObj<LearningManagement>('LearningManagement', ['attempt', 'submit', 'theory']);
        review = jasmine.createSpyObj<ReviewManagement>('ReviewManagement', ['session', 'submit', 'hint']);
        learning.attempt.and.resolveTo(structuredClone(attempt));
        learning.theory.and.rejectWith(new ApiFailure(0, {}));
        review.session.and.resolveTo(structuredClone(reviewSession));
        return TestBed.runInInjectionContext(() => new PracticeComponent(router, learning, review, new RecentActivityService()));
    }
    it('resumes the first unanswered question from the server, not position one', async () => {
        const component = page();
        learning.attempt.and.resolveTo({ ...attempt, progress: { ...attempt.progress, currentPosition: 2, answeredQuestions: 1 }, currentQuestion: { ...question, position: 2, questionVersionId: 'v2', submission: null } });
        await component.load();
        expect(component.question?.position).toBe(2);
        expect(component.answered).toBe(1);
        expect(component.feedback).toBeNull();
    });
    it('holds feedback until Next, then reads a fresh server snapshot', async () => {
        const component = page();
        await component.load();
        learning.submit.and.resolveTo(submission);
        await component.submit({ optionId: 'b' });
        expect(component.question?.position).toBe(1);
        expect(component.response?.answer).toEqual({ optionId: 'b' });
        expect(component.feedback).toEqual(feedback);
        expect(learning.attempt).toHaveBeenCalledTimes(1);
        learning.attempt.and.resolveTo({ ...attempt, currentQuestion: { ...question, position: 2, questionVersionId: 'v2', submission: null }, progress: submission.progress });
        await component.next();
        expect(component.question?.position).toBe(2);
        expect(component.response).toBeNull();
    });
    it('retries a dropped response with the original request and original answer', async () => {
        const component = page();
        await component.load();
        learning.submit.and.rejectWith(new ApiFailure(0, {}));
        await component.submit({ optionId: 'b' });
        const first = learning.submit.calls.mostRecent().args[2];
        expect(component.pending.pending).toBeTrue();
        learning.submit.and.resolveTo(submission);
        await component.submit({ optionId: 'a' });
        expect(learning.submit.calls.mostRecent().args[2]).toEqual(first);
        expect(learning.submit.calls.mostRecent().args[2].answer.optionId).toBe('b');
        expect(component.pending.pending).toBeFalse();
    });
    it('prevents hint changes while a response is awaiting confirmation', async () => {
        const component = page(true);
        await component.load();
        review.submit.and.rejectWith(new ApiFailure(0, {}));
        await component.submit({ optionId: 'a' });
        await component.requestHint();
        expect(review.hint).not.toHaveBeenCalled();
    });
    it('restores hint state and displays server-scheduled assisted result', async () => {
        const component = page(true);
        await component.load();
        expect(component.hint).toBe('Past tense');
        expect(component.hintUsed).toBeTrue();
        review.submit.and.resolveTo(reviewResponse);
        await component.submit({ optionId: 'a' });
        expect(component.nextDueAt).toBe(reviewResponse.nextDueAt);
        expect(component.complete).toBeTrue();
        expect(router.navigate).not.toHaveBeenCalled();
        await component.next();
        expect(router.navigate).toHaveBeenCalledWith(['/review/sessions', '7', 'result']);
    });
    it('opens saved completed results rather than starting another attempt', async () => {
        const component = page();
        learning.attempt.and.resolveTo({ ...attempt, currentQuestion: null, progress: { ...attempt.progress, status: 'COMPLETED', answeredQuestions: 2, currentPosition: null } });
        await component.load();
        expect(router.navigate).toHaveBeenCalledWith(['/learn/attempts', '7', 'result']);
        expect(learning.submit).not.toHaveBeenCalled();
    });
    it('marks the answered questions and the current one, also after coming back', async () => {
        const component = page();
        learning.attempt.and.resolveTo({ ...attempt, progress: { ...attempt.progress, totalQuestions: 4, answeredQuestions: 2, currentPosition: 3 }, currentQuestion: { ...question, position: 3, submission: null }, answers: [submission, { ...submission, position: 2, correct: null }] });
        await component.load();
        expect(component.steps).toEqual(['wrong', 'done', 'current', '']);
        expect([component.right, component.wrong]).toEqual([0, 1]);
        learning.submit.and.resolveTo({ ...submission, position: 3, correct: true });
        await component.submit({ optionId: 'a' });
        expect(component.steps).toEqual(['wrong', 'done', 'right', '']);
        expect([component.right, component.wrong]).toEqual([1, 1]);
    });
    it('opens the theory at once on a wide screen, but not where it holds the answers', async () => {
        const component = page(), wide = spyOn(window, 'matchMedia').and.returnValue({ matches: true } as MediaQueryList);
        let lessons = 0;
        const opens = async (area: Attempt['area']) => { learning.attempt.and.resolveTo({ ...attempt, area, lessonId: area + ++lessons }); await component.load(); return component.theoryOpen; };
        for (const area of ['GRAMMAR', 'LISTENING'] as const) expect(await opens(area)).withContext(area).toBeTrue();
        for (const area of ['VOCABULARY', 'PRONUNCIATION', 'READING'] as const) expect(await opens(area)).withContext(area).toBeFalse();
        wide.and.returnValue({ matches: false } as MediaQueryList); expect(await opens('GRAMMAR')).toBeFalse();
    });
    it('puts only a long passage beside the question', async () => {
        const component = page(), context = (length: number) => ({ ...attempt, currentQuestion: { ...question, prompt: { ...question.prompt, context: 'x'.repeat(length) }, submission: null } });
        learning.attempt.and.resolveTo(context(240)); await component.load(); expect(component.passage).toBe('');
        learning.attempt.and.resolveTo(context(241)); await component.load(); expect(component.passage.length).toBe(241);
    });
    it('asks before leaving only while a recording is not saved', async () => {
        const component = page(), confirm = spyOn(window, 'confirm').and.returnValue(false);
        await component.load();
        expect(component.canLeave()).toBeTrue();
        component.activity = { unsaved: true } as PracticeComponent['activity'];
        expect(component.canLeave()).toBeFalse();
        component.activity = { unsaved: false } as PracticeComponent['activity'];
        expect(component.canLeave()).toBeTrue();
        expect(confirm).toHaveBeenCalledTimes(1);
    });
});
describe('Match reconnect and pending receipts', () => {
    let component: RoomComponent;
    let api: jasmine.SpyObj<MatchManagement>;
    function snapshot(position = 1): Room { return { id: 'room', code: 'ABCDEF0123456789', status: 'RUNNING', config: { area: 'GRAMMAR', level: 'B2', questionCount: 2, secondsPerQuestion: 20, maxPlayers: 2 }, players: [{ playerId: 'self', displayName: 'Self', ready: true, host: true }, { playerId: 'other', displayName: 'Other', ready: true, host: false }], selfPlayerId: 'self', host: true, serverTime: new Date().toISOString(), deadline: new Date(Date.now() + 20000).toISOString(), questionOpenedAt: new Date().toISOString(), currentQuestion: { ...question, position, questionVersionId: 'v' + position }, ownSubmission: null }; }
    beforeEach(() => {
        TestBed.configureTestingModule({ providers: [{ provide: ActivatedRoute, useValue: { snapshot: { paramMap: convertToParamMap({ id: 'room' }) } } }] });
        const router = jasmine.createSpyObj<Router>('Router', ['navigate']);
        router.navigate.and.resolveTo(true);
        api = jasmine.createSpyObj<MatchManagement>('MatchManagement', ['room', 'submit']);
        api.room.and.resolveTo(snapshot());
        component = TestBed.runInInjectionContext(() => new RoomComponent(router, api));
    });
    afterEach(() => component.ngOnDestroy());
    it('confirms an old pending answer against its original position after the room advances', async () => {
        await component.load();
        api.submit.and.rejectWith(new ApiFailure(0, {}));
        await component.submit({ optionId: 'b' });
        const original = api.submit.calls.mostRecent().args[2];
        api.room.and.resolveTo(snapshot(2));
        await component.load();
        const receipt: Receipt = { requestId: original.requestId, roomId: 'room', position: 1, acceptedAt: new Date().toISOString(), submitted: true };
        api.submit.and.resolveTo(receipt);
        await component.retryAnswer();
        expect(api.submit.calls.mostRecent().args).toEqual(['room', 1, original]);
        expect(component.pending.pending).toBeFalse();
        expect(component.room?.currentQuestion?.position).toBe(2);
    });
    it('does not resubmit a question already acknowledged after reconnect', async () => {
        const room = snapshot();
        room.ownSubmission = { requestId: 'ack', roomId: 'room', position: 1, acceptedAt: new Date().toISOString(), submitted: true };
        api.room.and.resolveTo(room);
        await component.load();
        await component.submit({ optionId: 'a' });
        expect(api.submit).not.toHaveBeenCalled();
    });
});
