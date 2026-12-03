import { Component, Input, OnChanges, OnDestroy } from '@angular/core';
import { LearningManagement } from '../../../data/management/learning-management';

@Component({ selector: 'app-published-audio', standalone: true, template: `
@if (loading) { <p role="status">Đang tải audio…</p> }
@if (url) { <audio controls preload="metadata" [src]="url" class="w-100" (error)="error=true"></audio> }
@if (error) { <p class="field-error" role="alert">Không tải được tệp nghe. Lựa chọn đang nhập được giữ nguyên. <button type="button" class="btn btn-outline-primary" (click)="load()">Thử tải lại</button></p> }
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
