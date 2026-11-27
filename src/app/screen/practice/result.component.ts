import { Component, inject, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { LearningQuestion, LessonResult, ReviewResult } from '../../common/models/learning-api.model';
import { LearningApi } from '../../data/services/learner/learning-api.service';
import { ReviewApi } from '../../data/services/learner/review-api.service';
import { UI } from '../../lib/components/learner/shared-ui';
import { PageController } from '../../lib/components/learner/page-controller';
@Component({ standalone: true, imports: [...UI], templateUrl: './result.component.html' })
export class ResultComponent extends PageController implements OnInit {
    private readonly route = inject(ActivatedRoute);
    readonly review = !!this.route.snapshot.data['review'];
    readonly id = this.route.snapshot.paramMap.get('id')!;
    lesson?: LessonResult;
    reviewResult?: ReviewResult;
    questions: Partial<Record<number, LearningQuestion>> = {};
    constructor(private learning: LearningApi, private reviews: ReviewApi) { super(); }
    ngOnInit() { void this.load(); }
    load() { return this.loadTask(async () => { if (this.review)
        this.reviewResult = await this.reviews.result(this.id);
    else {
        this.lesson = await this.learning.result(this.id);
        const questions = await Promise.all(this.lesson.answers.map(a => this.learning.question(this.id, a.position)));
        this.questions = Object.fromEntries(questions.map(q => [q.position, q]));
    } }); }
}
