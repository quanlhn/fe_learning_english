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
    /** Examples or common mistakes take a second column beside the rules. */
    split = false;
    notes = false;
    hasBody = false;
    back = this.recent.catalogParams;
    readonly pending = new PendingOperation<string>();
    private id = this.route.snapshot.paramMap.get('lessonId')!;
    constructor(private router: Router, private api: LearningManagement) { super(); }
    ngOnInit() { void this.load(); }
    load() {
        return this.loadTask(async () => {
            const [lesson, guide] = await Promise.all([this.api.lesson(this.id), this.api.theory(this.id)]);
            const theory = guide.theory;
            this.split = !!theory && !!(theory.points.length || theory.words.length) && !!(theory.examples.length || theory.pitfalls.length);
            this.notes = lesson.area === 'LISTENING' && !!lesson.latestAttemptId;
            this.hasBody = !!theory || !!lesson.example || this.notes || !!guide.sources?.length;
            this.back = this.recent.listParams(lesson.area, lesson.level);
            this.guide = guide;
            this.lesson = lesson;
            this.pageTitle.set(lessonTitle(lesson.title));
        });
    }
    start() { return this.action(async () => { const attempt = await this.api.start(this.id, this.pending.obtain(() => crypto.randomUUID())); this.pending.clear(); await this.router.navigate(['/learn/attempts', attempt.id]); }, error => this.pending.reject(error)); }
    resume() { return this.action(async () => { const attempt = await this.api.continueLesson(this.id); await this.router.navigate(['/learn/attempts', attempt.id, ...(attempt.progress.status === 'COMPLETED' ? ['result'] : [])]); }); }
}
