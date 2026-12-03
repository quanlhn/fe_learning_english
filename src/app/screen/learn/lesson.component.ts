import { Component, inject, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Lesson } from '../../common/models/learning-api.model';
import { LearningManagement } from '../../data/management/learning-management';
import { PendingOperation } from '../../core/state/pending-operation';
import { PageController } from '../../lib/components/learner/page-controller';
import { UI } from '../../lib/components/learner/shared-ui';
@Component({ standalone: true, imports: [...UI], templateUrl: './lesson.component.html' })
export class LessonComponent extends PageController implements OnInit {
    private readonly route = inject(ActivatedRoute);
    lesson?: Lesson;
    readonly pending = new PendingOperation<string>();
    private id = this.route.snapshot.paramMap.get('lessonId')!;
    constructor(private router: Router, private api: LearningManagement) { super(); }
    ngOnInit() { void this.load(); }
    load() { return this.loadTask(async () => { this.lesson = await this.api.lesson(this.id); }); }
    start() { return this.action(async () => { const attempt = await this.api.start(this.id, this.pending.obtain(() => crypto.randomUUID())); this.pending.clear(); await this.router.navigate(['/learn/attempts', attempt.id]); }, error => this.pending.reject(error)); }
    resume() { return this.action(async () => { const attempt = await this.api.continueLesson(this.id); await this.router.navigate(['/learn/attempts', attempt.id, ...(attempt.progress.status === 'COMPLETED' ? ['result'] : [])]); }); }
}
