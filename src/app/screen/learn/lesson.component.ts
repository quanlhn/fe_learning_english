import { Component, inject, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Lesson, LessonTheory } from '../../common/models/learning-api.model';
import { LearningManagement } from '../../data/management/learning-management';
import { PendingOperation } from '../../core/state/pending-operation';
import { PageController } from '../../lib/components/learner/page-controller';
import { RecentActivityService } from '../../core/state/recent-activity.service';
import { PageTitleStrategy } from '../../core/services/page-title.strategy';
import { lessonTitle } from '../../lib/pipes/learner-label.pipe';
import { UI } from '../../lib/components/learner/shared-ui';
import { TheoryComponent } from '../../lib/components/learner/theory.component';
import { FlashcardsComponent } from '../../lib/components/learner/flashcards.component';
import { LessonNoteComponent } from '../../lib/components/learner/lesson-note.component';
@Component({ standalone: true, imports: [...UI, TheoryComponent, FlashcardsComponent, LessonNoteComponent], templateUrl: './lesson.component.html' })
export class LessonComponent extends PageController implements OnInit {
    private readonly route = inject(ActivatedRoute);
    private readonly pageTitle = inject(PageTitleStrategy);
    readonly recent = inject(RecentActivityService);
    lesson?: Lesson;
    guide?: LessonTheory;
    cards = false;
    readonly pending = new PendingOperation<string>();
    private id = this.route.snapshot.paramMap.get('lessonId')!;
    constructor(private router: Router, private api: LearningManagement) { super(); }
    ngOnInit() { void this.load(); }
    load() { return this.loadTask(async () => { [this.lesson, this.guide] = await Promise.all([this.api.lesson(this.id), this.api.theory(this.id)]); this.pageTitle.set(lessonTitle(this.lesson.title)); }); }
    start() { return this.action(async () => { const attempt = await this.api.start(this.id, this.pending.obtain(() => crypto.randomUUID())); this.pending.clear(); await this.router.navigate(['/learn/attempts', attempt.id]); }, error => this.pending.reject(error)); }
    resume() { return this.action(async () => { const attempt = await this.api.continueLesson(this.id); await this.router.navigate(['/learn/attempts', attempt.id, ...(attempt.progress.status === 'COMPLETED' ? ['result'] : [])]); }); }
}
