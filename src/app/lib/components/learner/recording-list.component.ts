import { Component, EventEmitter, Input, OnChanges, OnDestroy, OnInit, Output, SimpleChanges, ViewChild } from '@angular/core';
import { ShadowingTake } from '../../../common/models/shadowing.model';
import { ShadowingManagement } from '../../../data/management/shadowing-management';
import { ApiFailure, errorMessage } from '../../../data/services/learner/api-client.service';
import { ListeningManagement } from '../../../data/management/listening-management';
import { SpeechConsentComponent } from './speech-consent.component';
import { UI } from './shared-ui';
import { PronunciationFeedbackComponent } from './pronunciation-feedback.component';

@Component({ selector: 'app-recording-list', standalone: true, imports: [...UI, PronunciationFeedbackComponent, SpeechConsentComponent], template: `
@if (error) { <p class="field-error" role="alert">{{ error }}</p> }
@if (assessmentEnabled && takes.length) { <p class="muted">Khi bạn bấm Chấm phát âm, bản thu và câu mẫu được gửi tới Microsoft Azure{{ region ? ', vùng ' + region : '' }}. Trang này hỏi bạn trước lần gửi đầu tiên.</p> }
@for (take of takes; track take.id) {
    <article class="surface mb-3">
        <p>{{ take.createdAt | date:'dd/MM/yyyy HH:mm' }}, dài {{ take.durationMs / 1000 | number:'1.0-1' }} giây</p>
        @if (take.referenceText) { <p lang="en">{{ take.referenceText }}</p> } @else { <p>Bài nghe đã xóa</p> }
        <p class="muted">{{ take.mode === 'SHADOWING' ? 'Nói bám theo mẫu' : 'Nghe và nhắc lại' }}. {{ take.available ? 'Lưu đến ' + (take.expiresAt | date:'dd/MM/yyyy HH:mm') : 'Bản thu đã hết hạn hoặc đã xóa' }}</p>
        <div class="actions">
            <button type="button" class="btn btn-outline-primary" [disabled]="!take.available || busy" (click)="play(take)">Nghe bản thu</button>
            @if ((!take.assessment || take.assessment.status === 'CANCELLED') && assessmentEnabled) { <button type="button" class="btn btn-outline-primary" [disabled]="!take.available || busy" (click)="assess(take)">Chấm phát âm</button> }
            @if (take.available) { <button type="button" class="btn btn-link text-danger" [disabled]="busy" (click)="deleteId = take.id">Xóa bản thu</button> }
        </div>
        @if (deleteId === take.id) { <div class="alert alert-warning mt-2">Xóa hẳn bản thu này cùng điểm chấm?
            <button type="button" class="btn btn-danger ms-2" [disabled]="busy" (click)="remove(take)">Xóa</button>
            <button type="button" class="btn btn-link" (click)="deleteId = ''">Giữ lại</button></div> }
        @if (playingId === take.id && audioUrl) { <app-audio-player [src]="audioUrl" [autoplay]="true" label="bản thu của bạn" /> }
        <app-pronunciation-feedback [assessment]="take.assessment" />
    </article>
} @empty { <p class="muted">Chưa có bản thu nào.</p> }
<app-speech-consent #consent />
` })
export class RecordingListComponent implements OnInit, OnChanges, OnDestroy {
    @ViewChild('consent') consent?: SpeechConsentComponent;
    @Input() takes: ShadowingTake[] = [];
    @Input() assessmentEnabled = true;
    @Output() changed = new EventEmitter<void>();
    busy = false; error = ''; deleteId = ''; playingId = ''; audioUrl = ''; region = '';
    private destroyed = false; private playbackGeneration = 0;
    private timer?: ReturnType<typeof setInterval>; private polling = false;
    constructor(private api: ShadowingManagement, private speech: ListeningManagement) { }
    ngOnChanges(changes: SimpleChanges) {
        // The receiver is named next to the button, before anything is sent.
        if (changes['assessmentEnabled'] && this.assessmentEnabled) void this.speech.capabilities().then(value => this.region = value.region || '', () => undefined);
    }
    ngOnInit() { this.timer = setInterval(() => void this.poll(), 2500); }
    async play(take: ShadowingTake) {
        if (this.busy) return; this.busy = true; this.error = ''; const generation = ++this.playbackGeneration;
        try {
            const blob = await this.api.audio(`/api/shadowing/takes/${take.id}/audio`);
            if (this.destroyed || generation !== this.playbackGeneration) return;
            this.clearAudio(); this.playingId = take.id; this.audioUrl = URL.createObjectURL(blob);
        } catch (error) { if (!this.destroyed) this.error = errorMessage(error); }
        finally { this.busy = false; }
    }
    async assess(take: ShadowingTake) {
        if (this.busy) return; this.busy = true; this.error = '';
        try {
            let result: ShadowingTake['assessment'];
            try { result = await this.api.assess(take.id); }
            catch (error) {
                if (!(error instanceof ApiFailure) || error.problem.code !== 'CONSENT_REQUIRED') throw error;
                if (!await this.agree()) return;
                result = await this.api.assess(take.id);
            }
            if (!this.destroyed) take.assessment = result;
        }
        catch (error) { if (!this.destroyed) this.error = errorMessage(error); }
        finally { this.busy = false; }
    }
    private async agree() {
        const speech = await this.speech.capabilities(); this.region = speech.region || '';
        if (this.destroyed || !await this.consent?.ask('assessment', this.region)) return false;
        await this.speech.agree(speech.noticeVersion); return true;
    }
    async remove(take: ShadowingTake) {
        if (this.busy || this.deleteId !== take.id) return; this.busy = true; this.error = '';
        try {
            await this.api.delete(take.id);
            if (!this.destroyed) { if (this.playingId === take.id) this.clearAudio(); this.deleteId = ''; this.changed.emit(); }
        } catch (error) { if (!this.destroyed) this.error = errorMessage(error); }
        finally { this.busy = false; }
    }
    private async poll() {
        if (this.polling || this.destroyed) return;
        const pending = this.takes.filter(take => take.assessment && ['QUEUED', 'PROCESSING'].includes(take.assessment.status));
        this.polling = true;
        try {
            await Promise.all(pending.map(async take => {
                const id = take.assessment!.id;
                try { const value = await this.api.assessment(id); if (!this.destroyed && this.takes.includes(take) && take.assessment?.id === id) take.assessment = value; }
                catch { /* Resume polling on the next interval after transient network failures. */ }
            }));
        } finally { this.polling = false; }
    }
    private clearAudio() { if (this.audioUrl) URL.revokeObjectURL(this.audioUrl); this.audioUrl = ''; this.playingId = ''; }
    ngOnDestroy() { this.destroyed = true; this.playbackGeneration++; clearInterval(this.timer); this.clearAudio(); }
}
