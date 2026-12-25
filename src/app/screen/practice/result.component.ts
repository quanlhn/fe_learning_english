import { Component, inject, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Lesson, LessonResult, Prompt, ReviewResponse, ReviewResult, Submission } from '../../common/models/learning-api.model';
import { LearningManagement } from '../../data/management/learning-management';
import { ReviewManagement } from '../../data/management/review-management';
import { UI } from '../../lib/components/learner/shared-ui';
import { PageController } from '../../lib/components/learner/page-controller';
import { RecentActivityService } from '../../core/state/recent-activity.service';
@Component({ standalone: true, imports: [...UI], templateUrl: './result.component.html' })
export class ResultComponent extends PageController implements OnInit {
    private readonly route = inject(ActivatedRoute);
    readonly recent = inject(RecentActivityService);
    readonly review = !!this.route.snapshot.data['review'];
    readonly id = this.route.snapshot.paramMap.get('id')!;
    lesson?: LessonResult;
    /** The next untouched lesson of the same topic. */
    nextLesson?: Lesson;
    reviewResult?: ReviewResult;
    mistakes: Submission[] = [];
    others: Submission[] = [];
    reviewMistakes: ReviewResponse[] = [];
    reviewOthers: ReviewResponse[] = [];
    questions: Partial<Record<number, { prompt: Prompt }>> = {};
    constructor(private learning: LearningManagement, private reviews: ReviewManagement) { super(); }
    ngOnInit() { void this.load(); }
    load() { return this.loadTask(async () => { if (this.review) {
        this.reviewResult = await this.reviews.result(this.id);
        this.reviewMistakes = this.reviewResult.answers.filter(a => !a.correct);
        this.reviewOthers = this.reviewResult.answers.filter(a => a.correct);
        this.questions = Object.fromEntries((this.reviewResult.prompts || []).flatMap(q => q.prompt ? [[q.position, { prompt: q.prompt }]] : []));
    } else {
        this.lesson = await this.learning.result(this.id);
        this.mistakes = this.lesson.answers.filter(a => a.graded && !a.correct);
        this.others = this.lesson.answers.filter(a => !a.graded || a.correct);
        const questions = await Promise.all(this.lesson.answers.map(a => this.learning.question(this.id, a.position)));
        this.questions = Object.fromEntries(questions.map(q => [q.position, q]));
        void this.suggest(this.lesson.lessonId);
    } }); }
    private async suggest(lessonId: string) {
        try {
            const done = await this.learning.lesson(lessonId);
            const topic = await this.learning.catalog(done.area, done.level, done.topicKey);
            const fresh = (items: Lesson[]) => items.find(item => item.status === 'NOT_STARTED');
            // The topic is finished: go on with another one of the same skill and level.
            this.nextLesson = fresh(topic.items) || fresh((await this.learning.catalog(done.area, done.level)).items);
        } catch { this.nextLesson = undefined; }
    }
}
