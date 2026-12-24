import { Component, Input, OnChanges, OnDestroy } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { LearningManagement } from '../../../data/management/learning-management';

const SAVE_DELAY_MS = 800;
/** Private notes for one lesson. They are saved while typing and come back with the next attempt. */
@Component({ selector: 'app-lesson-note', standalone: true, imports: [FormsModule], template: `
<section class="note-panel">
    <label for="lesson-note">Ghi chú của bạn</label>
    <textarea id="lesson-note" class="form-control" rows="10" maxlength="5000" placeholder="Từ mới, ý chính, chỗ nghe chưa rõ…" [disabled]="!ready" [(ngModel)]="body" (ngModelChange)="changed()" (blur)="flush()"></textarea>
    <p class="muted" role="status">
        @switch (state) {
            @case ('loading') { Đang tải ghi chú… }
            @case ('saving') { Đang lưu… }
            @case ('saved') { Đã lưu }
            @case ('load-failed') { Chưa tải được ghi chú. <button type="button" class="btn btn-link" (click)="load()">Tải lại</button> }
            @case ('save-failed') { Chưa lưu được, chữ bạn gõ vẫn còn ở đây. <button type="button" class="btn btn-link" (click)="flush(true)">Lưu lại</button> }
            @default { Tự lưu khi bạn gõ. Chỉ bạn thấy ghi chú này. }
        }
    </p>
</section>` })
export class LessonNoteComponent implements OnChanges, OnDestroy {
    @Input({ required: true })
    lessonId!: string;
    body = '';
    ready = false;
    state: 'loading' | 'idle' | 'saving' | 'saved' | 'load-failed' | 'save-failed' = 'loading';
    private saved = '';
    private timer?: ReturnType<typeof setTimeout>;
    private queue: Promise<void> = Promise.resolve();
    constructor(private learning: LearningManagement) { }
    ngOnChanges() { void this.load(); }
    async load() {
        const lesson = this.lessonId;
        this.ready = false;
        this.state = 'loading';
        try {
            const note = await this.learning.note(lesson);
            if (lesson !== this.lessonId) return;
            this.body = this.saved = note.body;
            this.ready = true;
            this.state = 'idle';
        } catch { if (lesson === this.lessonId) this.state = 'load-failed'; }
    }
    changed() {
        clearTimeout(this.timer);
        this.timer = setTimeout(() => this.flush(), SAVE_DELAY_MS);
    }
    /** Saves run one after another, so an older text can never overwrite a newer one. */
    flush(retry = false) {
        clearTimeout(this.timer);
        if (!this.ready || (!retry && this.body === this.saved)) return this.queue;
        const lesson = this.lessonId;
        const body = this.body;
        this.saved = body;
        this.state = 'saving';
        return this.queue = this.queue.then(async () => {
            try {
                await this.learning.saveNote(lesson, body);
                if (this.saved === body) this.state = 'saved';
            } catch {
                if (this.saved === body) { this.saved = '\0'; this.state = 'save-failed'; }
            }
        });
    }
    ngOnDestroy() { void this.flush(); }
}
