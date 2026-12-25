import { Component, Input, OnChanges, OnDestroy } from '@angular/core';
import { AudioPlayerComponent } from './audio-player.component';
import { LearningManagement } from '../../../data/management/learning-management';

@Component({ selector: 'app-published-audio', standalone: true, imports: [AudioPlayerComponent], template: `
@if (loading) { <p role="status">Đang tải bài nghe…</p> }
@if (url) { <app-audio-player [src]="url" label="bài nghe" [rememberRate]="true" (failed)="error = true" /> }
@if (error) { <p class="field-error" role="alert">Không tải được bài nghe. Đáp án bạn đang chọn vẫn được giữ. <button type="button" class="btn btn-outline-primary" (click)="load()">Tải lại bài nghe</button></p> }
` })
export class PublishedAudioComponent implements OnChanges, OnDestroy {
    @Input({ required: true }) path!: string;
    url = ''; loading = false; error = false; private generation = 0; private destroyed = false;
    constructor(private learning: LearningManagement) { }
    ngOnChanges() { void this.load(); }
    async load() {
        const generation = ++this.generation; this.loading = true; this.error = false;
        if (this.url) URL.revokeObjectURL(this.url); this.url = '';
        try {
            const blob = await this.learning.audio(this.path);
            if (!this.destroyed && generation === this.generation) this.url = URL.createObjectURL(blob);
        } catch { if (!this.destroyed && generation === this.generation) this.error = true; }
        finally { if (generation === this.generation) this.loading = false; }
    }
    ngOnDestroy() { this.destroyed = true; this.generation++; if (this.url) URL.revokeObjectURL(this.url); }
}
