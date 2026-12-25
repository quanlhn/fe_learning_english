import { Component, ElementRef, inject, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Answer, Area, Attempt, Feedback, Level, Question, ReviewQuestion, ReviewResponse, ReviewSession, Submission, SubmitRequest, Theory } from '../../common/models/learning-api.model';
import { LearningManagement } from '../../data/management/learning-management';
import { ReviewManagement } from '../../data/management/review-management';
import { PendingOperation } from '../../core/state/pending-operation';
import { PageController } from '../../lib/components/learner/page-controller';
import { StepMark, UI } from '../../lib/components/learner/shared-ui';
import { PASSAGE_LENGTH, QuestionComponent } from '../../lib/components/learner/question.component';
import { RecentActivityService } from '../../core/state/recent-activity.service';
import { PageTitleStrategy } from '../../core/services/page-title.strategy';
import { lessonTitle } from '../../lib/pipes/learner-label.pipe';
import { TheoryComponent } from '../../lib/components/learner/theory.component';
import { LessonNoteComponent } from '../../lib/components/learner/lesson-note.component';
import { ShadowingActivityComponent } from '../../lib/components/learner/shadowing-activity.component';
/** Rules help here. The words of a vocabulary lesson and the examples of a pronunciation lesson are the answers, and a passage needs the room. */
const OPEN_THEORY: Area[] = ['GRAMMAR', 'LISTENING'];
const stepMark = (correct: boolean | null): StepMark => correct === null ? 'done' : correct ? 'right' : 'wrong';
@Component({ standalone: true, imports: [...UI, QuestionComponent, ShadowingActivityComponent, TheoryComponent, LessonNoteComponent], templateUrl: './practice.component.html' })
export class PracticeComponent extends PageController implements OnInit {
    private readonly route = inject(ActivatedRoute);
    private readonly pageTitle = inject(PageTitleStrategy);
    @ViewChild('nextButton')
    nextButton?: ElementRef<HTMLButtonElement>;
    @ViewChild(QuestionComponent)
    questionView?: QuestionComponent;
    @ViewChild('reference')
    reference?: ElementRef<HTMLElement>;
    @ViewChild('main')
    main?: ElementRef<HTMLElement>;
    @ViewChild(ShadowingActivityComponent)
    activity?: ShadowingActivityComponent;
    readonly review = !!this.route.snapshot.data['review'];
    readonly id = this.route.snapshot.paramMap.get('id')!;
    readonly pending = new PendingOperation<SubmitRequest>();
    question: Question | null = null;
    lessonId = '';
    /** Listening lessons keep a notepad beside the question. */
    notes = false;
    theory: Theory | null = null;
    theoryOpen = false;
    shadowing = false;
    title = '';
    area: Area | '' = '';
    level: Level | '' = '';
    back: Record<string, string | number | null> = {};
    /** A reading passage stays beside its questions and scrolls on its own. */
    passage = '';
    expanded = false;
    steps: StepMark[] = [];
    right = 0;
    wrong = 0;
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
                if (this.lessonId !== attempt.lessonId) { this.lessonId = attempt.lessonId; this.notes = attempt.area === 'LISTENING'; this.theoryOpen = OPEN_THEORY.includes(attempt.area) && window.matchMedia('(min-width: 1000px)').matches; void this.loadTheory(attempt.lessonId); }
            }
            if (this.complete && !this.response)
                await this.result();
            this.pageTitle.set(this.title);
            this.recent.remember((this.review ? '/review/sessions/' : '/learn/attempts/') + this.id, this.title);
        });
    }
    /** Help only: practice goes on without it. */
    private async loadTheory(lessonId: string) { try { this.theory = (await this.learning.theory(lessonId)).theory; } catch { this.theory = null; } }
    private applyAttempt(attempt: Attempt) {
        this.clearResponse();
        this.title = lessonTitle(attempt.lessonTitle);
        this.area = attempt.area;
        this.level = attempt.level;
        this.back = this.recent.listParams(attempt.area, attempt.level);
        this.question = attempt.currentQuestion;
        this.shadowing = this.question?.type === 'SELF_RECORDING' && !!this.question.prompt.audioUrl?.startsWith('/api/shadowing/exercises/');
        this.answered = attempt.progress.answeredQuestions;
        this.total = attempt.progress.totalQuestions;
        this.complete = attempt.progress.status === 'COMPLETED';
        this.mark(attempt.answers);
        this.showPassage();
    }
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
        this.mark(session.answers);
        this.showPassage();
    }
    private mark(answers: { position: number; correct: boolean | null }[]) {
        const steps: StepMark[] = Array.from({ length: this.total }, () => '');
        if (this.question) steps[this.question.position - 1] = 'current';
        for (const answer of answers) steps[answer.position - 1] = stepMark(answer.correct);
        this.showSteps(steps);
    }
    private showSteps(steps: StepMark[]) {
        this.steps = steps;
        this.right = steps.filter(step => step === 'right').length;
        this.wrong = steps.filter(step => step === 'wrong').length;
    }
    /** The next question of the same passage keeps the reading position. */
    private showPassage() {
        const context = this.shadowing ? '' : this.question?.prompt.context || '';
        const passage = context.length > PASSAGE_LENGTH ? context : '';
        if (passage === this.passage) return;
        this.passage = passage;
        this.expanded = false;
        if (this.reference) this.reference.nativeElement.scrollTop = 0;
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
            this.showSteps(this.steps.map((step, index) => index === position - 1 ? stepMark(this.response!.correct) : step));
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
        if (!this.error) setTimeout(() => { window.scrollTo({ top: 0 }); if (this.main) this.main.nativeElement.scrollTop = 0; this.questionView?.focusHeading(); });
    }
    /** Checked answers and notes are kept, so only a recording can be lost. */
    canLeave(): boolean { return !this.activity?.unsaved || !!this.response || window.confirm('Bản thu chưa được lưu. Rời bài và bỏ bản thu này?'); }
    private clearResponse() { this.response = null; this.feedback = null; this.nextDueAt = null; this.hint = ''; this.evidenceWrong = false; this.segmentWrong = false; }
    result() { return this.router.navigate([this.review ? '/review/sessions' : '/learn/attempts', this.id, 'result']); }
}
