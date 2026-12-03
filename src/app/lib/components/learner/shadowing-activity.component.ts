import { Component, ElementRef, EventEmitter, Input, OnChanges, OnDestroy, Output, SimpleChanges, ViewChild } from '@angular/core';
import { Answer } from '../../../common/models/learning-api.model';
import { RecordingUpload, ShadowingExercise, ShadowingMode, ShadowingSegment, ShadowingTake } from '../../../common/models/shadowing.model';
import { ShadowingManagement } from '../../../data/management/shadowing-management';
import { errorMessage } from '../../../data/services/learner/api-client.service';
import { AudioRecorder } from './audio-recorder.service';
import { RecordingListComponent } from './recording-list.component';
import { UI } from './shared-ui';

@Component({ selector: 'app-shadowing-activity', standalone: true, imports: [...UI, RecordingListComponent],
    providers: [AudioRecorder], templateUrl: './shadowing-activity.component.html',
    styles: [':host{display:block} audio{width:100%}.segments{display:flex;flex-wrap:wrap;gap:.5rem}.segment-text{font-size:1.25rem;line-height:1.8}.segment-active{border:2px solid var(--bs-primary,#0d6efd)}.mic-meter{width:100%;height:1rem}'] })
export class ShadowingActivityComponent implements OnChanges, OnDestroy {
    @Input({ required: true }) attemptId!: string;
    @Input({ required: true }) position!: number;
    @Input() disabled = false;
    @Input() retryPending = false;
    @Output() answerSubmit = new EventEmitter<Answer>();
    @ViewChild('sample') sample?: ElementRef<HTMLAudioElement>;
    exercise?: ShadowingExercise; segment?: ShadowingSegment;
    takes: ShadowingTake[] = []; modelUrl = ''; recordingUrl = ''; error = ''; notice = '';
    loading = false; busy = false; starting = false; showText = true; repeat = false; rate = 1;
    countdown = 0;
    playingAll = false;
    mode: ShadowingMode = 'LISTEN_REPEAT'; listened = false; saved = false;
    hasSavedTake = false;
    pending?: RecordingUpload;
    private generation = 0; private destroyed = false;
    private recordingGeneration = 0;
    private countdownTimer?: ReturnType<typeof setInterval>;
    private finishCountdown?: () => void;
    constructor(private api: ShadowingManagement, public recorder: AudioRecorder) { }
    ngOnChanges(changes: SimpleChanges) {
        if (changes['attemptId'] || changes['position']) void this.load();
        if (changes['disabled'] && this.disabled) { this.stopSample(); this.cancelStart(); }
    }
    async load() {
        const generation = ++this.generation; this.cleanup(); this.loading = true; this.error = '';
        try {
            const exercise = await this.api.exercise(this.attemptId, this.position);
            const [blob, takes] = await Promise.all([this.api.audio(exercise.audioUrl), this.api.takes(this.attemptId)]);
            if (this.destroyed || generation !== this.generation) return;
            this.exercise = exercise; this.segment = exercise.segments[0]; this.modelUrl = URL.createObjectURL(blob);
            this.takes = takes.items.filter(take => take.questionPosition === this.position);
            this.hasSavedTake = this.takes.some(take => take.available);
        } catch (error) { if (!this.destroyed && generation === this.generation) this.error = errorMessage(error); }
        finally { if (generation === this.generation) this.loading = false; }
    }
    select(segment: ShadowingSegment) {
        if (this.busy || this.starting || this.recorder.recording || this.recorder.processing || this.pending && !this.saved) return;
        this.stopSample(); this.clearRecording(); this.segment = segment;
    }
    async play() {
        if (!this.sample || !this.segment) return;
        this.playingAll = false;
        this.error = ''; const audio = this.sample.nativeElement;
        audio.playbackRate = this.rate; audio.currentTime = this.segment.startMs / 1000;
        try { await audio.play(); } catch { this.error = 'Không phát được audio mẫu. Hãy thử lại.'; }
    }
    async playAll() {
        if (!this.sample || this.starting || this.recorder.recording || this.recorder.processing || this.pending && !this.saved) return;
        const audio = this.sample.nativeElement; this.error = ''; this.playingAll = true;
        audio.playbackRate = this.rate; audio.currentTime = 0;
        try { await audio.play(); } catch { this.playingAll = false; this.error = 'Không phát được audio mẫu. Hãy thử lại.'; }
    }
    timeUpdate() {
        const audio = this.sample?.nativeElement; if (!audio || !this.segment) return;
        if (this.playingAll) {
            const segment = this.exercise?.segments.find(item => audio.currentTime * 1000 >= item.startMs && audio.currentTime * 1000 < item.endMs);
            if (segment) this.segment = segment; return;
        }
        if (audio.currentTime >= this.segment.endMs / 1000) {
            if (this.repeat && !this.recorder.recording && !this.disabled) { audio.currentTime = this.segment.startMs / 1000; void audio.play().catch(() => this.stopSample()); }
            else { this.stopSample(); if (this.mode === 'SHADOWING' && this.recorder.recording) this.recorder.stop(); }
        }
    }
    async record() {
        if (this.disabled || this.busy || this.starting || this.recorder.processing || this.recorder.recording || !this.segment || !this.exercise || this.pending && !this.saved) return;
        const generation = this.generation, recordingGeneration = ++this.recordingGeneration;
        this.starting = true; this.error = ''; this.notice = ''; this.stopSample(); this.clearRecording();
        try {
            await this.countIn();
            if (this.destroyed || generation !== this.generation || recordingGeneration !== this.recordingGeneration || this.disabled) return;
            await this.recorder.start(this.exercise.maxDurationSeconds, blob => {
                if (this.destroyed || generation !== this.generation || recordingGeneration !== this.recordingGeneration || !this.segment) return;
                if (blob.size > this.exercise!.maxBytes) { this.error = 'Bản thu quá lớn. Hãy thu một đoạn ngắn hơn.'; return; }
                this.stopSample(); this.recordingUrl = URL.createObjectURL(blob);
                this.pending = { attemptId: this.attemptId, position: this.position, segmentId: this.segment.id,
                    requestId: crypto.randomUUID(), mode: this.mode, playbackRate: this.rate, audio: blob };
            }, () => { if (!this.destroyed && generation === this.generation) this.error = 'Không xử lý được bản thu. Hãy thử thu lại.'; });
            if (!this.destroyed && generation === this.generation && recordingGeneration === this.recordingGeneration && this.recorder.recording && this.mode === 'SHADOWING') await this.play();
        } catch { if (!this.destroyed && generation === this.generation && recordingGeneration === this.recordingGeneration) this.error = 'Không dùng được microphone. Kiểm tra quyền mic và kết nối HTTPS. Bạn vẫn có thể nghe mẫu hoặc bỏ qua.'; }
        finally { if (generation === this.generation && recordingGeneration === this.recordingGeneration) this.starting = false; }
    }
    cancelStart() { this.recordingGeneration++; this.starting = false; this.stopCountdown(); this.recorder.cancel(); }
    private countIn() {
        this.countdown = 3;
        return new Promise<void>(resolve => {
            this.finishCountdown = resolve;
            this.countdownTimer = setInterval(() => { if (--this.countdown <= 0) this.stopCountdown(); }, 1000);
        });
    }
    private stopCountdown() { clearInterval(this.countdownTimer); this.countdown = 0; this.finishCountdown?.(); this.finishCountdown = undefined; }
    stop() { this.stopSample(); this.recorder.stop(); }
    discard() { if (this.busy || this.starting || this.recorder.processing) return; this.recorder.cancel(); this.clearRecording(); }
    async save() {
        if (!this.pending || this.saved || this.busy || !this.listened) return;
        const value = this.pending; const generation = this.generation; this.busy = true; this.error = '';
        try {
            const take = await this.api.upload(value);
            if (this.destroyed || generation !== this.generation) return;
            this.saved = true; this.hasSavedTake = true; this.takes = [take, ...this.takes.filter(item => item.id !== take.id)]; this.notice = 'Đã lưu bản thu. Bạn có thể nghe lại trong Bản thu của tôi.';
        } catch (error) { if (!this.destroyed && generation === this.generation) this.error = errorMessage(error); }
        finally { if (generation === this.generation) this.busy = false; }
    }
    async refreshTakes() {
        const generation = this.generation;
        try { const result = await this.api.takes(this.attemptId); if (!this.destroyed && generation === this.generation) { this.takes = result.items.filter(take => take.questionPosition === this.position); this.hasSavedTake = this.takes.some(take => take.available); } }
        catch (error) { if (!this.destroyed && generation === this.generation) this.error = errorMessage(error); }
    }
    complete(status: 'COMPLETED' | 'SKIPPED') {
        if (this.disabled || this.busy || this.starting || this.recorder.recording || this.recorder.processing) return;
        if (status === 'COMPLETED' && !(this.listened && this.saved || this.takes.some(take => take.available))) return;
        if (status === 'SKIPPED' && this.pending && !this.saved) { this.error = 'Hãy lưu hoặc bỏ bản thu hiện tại trước khi bỏ qua hoạt động.'; return; }
        this.stopSample(); this.answerSubmit.emit({ activityStatus: status });
    }
    private stopSample() { this.sample?.nativeElement.pause(); this.playingAll = false; }
    private clearRecording() { if (this.recordingUrl) URL.revokeObjectURL(this.recordingUrl); this.recordingUrl = ''; this.pending = undefined; this.listened = false; this.saved = false; }
    private cleanup() { this.cancelStart(); this.stopSample(); this.clearRecording(); if (this.modelUrl) URL.revokeObjectURL(this.modelUrl); this.modelUrl = ''; this.exercise = undefined; this.segment = undefined; this.takes = []; this.hasSavedTake = false; this.starting = false; this.busy = false; }
    ngOnDestroy() { this.destroyed = true; this.generation++; this.cleanup(); }
}
