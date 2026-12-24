import { Component, ElementRef, inject, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Answer, Attempt, Feedback, Question, ReviewQuestion, ReviewResponse, ReviewSession, Submission, SubmitRequest, Theory } from '../../common/models/learning-api.model';
import { LearningManagement } from '../../data/management/learning-management';
import { ReviewManagement } from '../../data/management/review-management';
import { PendingOperation } from '../../core/state/pending-operation';
import { PageController } from '../../lib/components/learner/page-controller';
import { UI } from '../../lib/components/learner/shared-ui';
import { QuestionComponent } from '../../lib/components/learner/question.component';
import { RecentActivityService } from '../../core/state/recent-activity.service';
import { PageTitleStrategy } from '../../core/services/page-title.strategy';
import { lessonTitle } from '../../lib/pipes/learner-label.pipe';
import { TheoryComponent } from '../../lib/components/learner/theory.component';
import { LessonNoteComponent } from '../../lib/components/learner/lesson-note.component';
import { ShadowingActivityComponent } from '../../lib/components/learner/shadowing-activity.component';
@Component({ standalone: true, imports: [...UI, QuestionComponent, ShadowingActivityComponent, TheoryComponent, LessonNoteComponent], templateUrl: './practice.component.html' })
export class PracticeComponent extends PageController implements OnInit {
    private readonly route = inject(ActivatedRoute);
    private readonly pageTitle = inject(PageTitleStrategy);
    @ViewChild('nextButton')
    nextButton?: ElementRef<HTMLButtonElement>;
    @ViewChild(QuestionComponent)
    questionView?: QuestionComponent;
    readonly review = !!this.route.snapshot.data['review'];
    readonly id = this.route.snapshot.paramMap.get('id')!;
    readonly pending = new PendingOperation<SubmitRequest>();
    question: Question | null = null;
    lessonId = '';
    /** Listening lessons keep a notepad beside the question. */
    notes = false;
    theory: Theory | null = null;
    shadowing = false;
    title = '';
    answered = 0;
    total = 0;
    complete = false;
    hintAvailable = false;
    hint = '';
    hintUsed = false;
    response: Submission | ReviewResponse | null = null;
    feedback: Feedback | null = null;
    nextDueAt: string | null = null;
    evidenceWrong = false;
    segmentWrong = false;
    constructor(private router: Router, private learning: LearningManagement, private reviews: ReviewManagement, readonly recent: RecentActivityService) { super(); }
    ngOnInit() { void this.load(); }
    load() {
        return this.loadTask(async () => {
            if (this.review) {
                const session = await this.reviews.session(this.id);
                this.applyReview(session);
            }
            else {
                const attempt = await this.learning.attempt(this.id);
                this.applyAttempt(attempt);
                if (this.lessonId !== attempt.lessonId) { this.lessonId = attempt.lessonId; this.notes = attempt.area === 'LISTENING'; void this.loadTheory(attempt.lessonId); }
            }
            if (this.complete && !this.response)
                await this.result();
            this.pageTitle.set(this.title);
            this.recent.remember((this.review ? '/review/sessions/' : '/learn/attempts/') + this.id, this.title);
        });
    }
    /** Help only: practice goes on without it. */
    private async loadTheory(lessonId: string) { try { this.theory = (await this.learning.theory(lessonId)).theory; } catch { this.theory = null; } }
    private applyAttempt(attempt: Attempt) { this.clearResponse(); this.title = lessonTitle(attempt.lessonTitle); this.question = attempt.currentQuestion; this.shadowing = this.question?.type === 'SELF_RECORDING' && !!this.question.prompt.audioUrl?.startsWith('/api/shadowing/exercises/'); this.answered = attempt.progress.answeredQuestions; this.total = attempt.progress.totalQuestions; this.complete = attempt.progress.status === 'COMPLETED'; }
    private applyReview(session: ReviewSession) {
        this.clearResponse();
        this.title = 'Lượt ôn';
        this.question = session.currentQuestion;
        this.answered = session.answeredCount;
        this.total = session.totalCount;
        this.complete = session.status === 'COMPLETED';
        this.hintAvailable = !!session.currentQuestion?.hintAvailable;
        this.hintUsed = !!session.currentQuestion?.hintUsed;
        this.hint = session.currentQuestion?.hint || '';
    }
    submit(answer: Answer) {
        if (!this.question || this.response)
            return Promise.resolve();
        const position = this.question.position;
        return this.action(async () => {
            const value = this.pending.obtain(() => ({ requestId: crypto.randomUUID(), answer }));
            if (this.review) {
                const result = await this.reviews.submit(this.id, position, value);
                this.response = result;
                this.answered = result.answeredCount;
                this.complete = result.sessionStatus === 'COMPLETED';
                this.nextDueAt = result.nextDueAt;
            }
            else {
                const result = await this.learning.submit(this.id, position, value);
                this.response = result;
                this.answered = result.progress.answeredQuestions;
                this.complete = result.progress.status === 'COMPLETED';
                this.evidenceWrong = result.evidenceCorrect === false;
                this.segmentWrong = result.segmentCorrect === false;
            }
            this.feedback = this.response.feedback;
            this.pending.clear();
            // The submit button is gone; continue from the button that replaced it.
            setTimeout(() => this.nextButton?.nativeElement.focus());
        }, error => this.pending.reject(error));
    }
    requestHint() { if (!this.question || this.pending.pending || this.response)
        return Promise.resolve(); return this.action(async () => { const value = await this.reviews.hint(this.id, this.question!.position); this.hint = value.hint; this.hintUsed = value.hintUsed; }); }
    async next() {
        if (this.complete) { await this.result(); return; }
        // The answered question stays visible until the next one has arrived.
        await this.load();
        if (!this.error) setTimeout(() => { window.scrollTo({ top: 0 }); this.questionView?.focusHeading(); });
    }
    private clearResponse() { this.response = null; this.feedback = null; this.nextDueAt = null; this.hint = ''; this.evidenceWrong = false; this.segmentWrong = false; }
    result() { return this.router.navigate([this.review ? '/review/sessions' : '/learn/attempts', this.id, 'result']); }
}
