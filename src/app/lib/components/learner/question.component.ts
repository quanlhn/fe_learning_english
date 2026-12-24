import { Component, ElementRef, EventEmitter, HostListener, Input, OnChanges, OnDestroy, Output, SimpleChanges, ViewChild } from '@angular/core';
import { Answer, Feedback, Part, Question } from '../../../common/models/learning-api.model';
import { UI } from './shared-ui';
import { PublishedAudioComponent } from './published-audio.component';
import { AudioPlayerComponent } from './audio-player.component';
export function answerValid(question: Question, answer: Answer): boolean {
    switch (question.type) {
        case 'SINGLE_CHOICE': return !!answer.optionId;
        case 'READING_EVIDENCE': return !!answer.optionId && !!answer.evidenceId;
        case 'TEXT_INPUT': return !!answer.text?.trim() && answer.text.length <= 2000;
        case 'ERROR_CORRECTION': return !!answer.segmentId && !!answer.text?.trim() && answer.text.length <= 2000;
        case 'WORD_ASSEMBLY':
        case 'SENTENCE_ORDER': return !!question.prompt.tiles.length && answer.tileIds?.length === question.prompt.tiles.length && new Set(answer.tileIds).size === question.prompt.tiles.length && answer.tileIds.every(id => question.prompt.tiles.some(tile => tile.id === id));
        case 'SELF_RECORDING': return answer.activityStatus === 'COMPLETED' || answer.activityStatus === 'SKIPPED';
    }
}
@Component({ selector: 'app-question', standalone: true, imports: [...UI, PublishedAudioComponent], templateUrl: './question.component.html' })
export class QuestionComponent implements OnChanges, OnDestroy {
    @Input({ required: true })
    question!: Question;
    @Input()
    disabled = false;
    @Input()
    busy = false;
    @Input()
    retryPending = false;
    @Input()
    feedback: Feedback | null = null;
    /** The result takes the place of the submit button. */
    @Input()
    answered = false;
    @Input()
    shortcuts = false;
    @Output()
    answerSubmit = new EventEmitter<Answer>();
    @ViewChild('heading')
    heading?: ElementRef<HTMLElement>;
    /** Labels follow the displayed order; stored option IDs arrive shuffled. */
    readonly letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    answer: Answer = {};
    valid = false;
    selected: Part[] = [];
    available: Part[] = [];
    audioError = false;
    privateAudio = false;
    mediaError = '';
    recording = false;
    recordingUrl = '';
    listened = false;
    private recorder?: MediaRecorder;
    private stream?: MediaStream;
    private destroyed = false;
    ngOnChanges(changes: SimpleChanges) {
        this.privateAudio = !!this.question.prompt.audioUrl?.startsWith('/api/learning/media/');
        if (changes['question'] && (changes['question'].previousValue?.questionVersionId !== this.question.questionVersionId || changes['question'].previousValue?.position !== this.question.position)) {
            this.cleanup();
            this.answer = {};
            this.valid = false;
            this.selected = [];
            this.available = [...(this.question.prompt.tiles || [])];
            this.audioError = false;
            this.listened = false;
        }
    }
    focusHeading() { this.heading?.nativeElement.focus(); }
    @HostListener('document:keydown', ['$event'])
    onKey(event: KeyboardEvent) {
        if (!this.shortcuts || this.disabled || this.busy || this.retryPending || event.ctrlKey || event.altKey || event.metaKey || event.repeat) return;
        const target = event.target instanceof HTMLElement ? event.target : null;
        if (target?.closest('input, textarea, select, [contenteditable="true"]')) return;
        const options = this.question.type === 'SINGLE_CHOICE' ? this.question.prompt.options : [];
        const option = /^[1-9]$/.test(event.key) ? options[Number(event.key) - 1] : undefined;
        if (option) { event.preventDefault(); this.choose(option.id); return; }
        // Enter on another control keeps its own meaning; on an option it checks the current choice.
        if (event.key === 'Enter' && options.length && this.valid && (!target?.closest('button, a, summary') || target.closest('.answer-option.selected'))) {
            event.preventDefault();
            this.submit();
        }
    }
    update() { this.valid = answerValid(this.question, this.answer); }
    choose(id: string) { this.answer.optionId = id; this.update(); }
    add(tile: Part) { this.selected = [...this.selected, tile]; this.available = this.available.filter(t => t.id !== tile.id); this.order(); }
    remove(tile: Part) { this.selected = this.selected.filter(t => t.id !== tile.id); this.available = this.question.prompt.tiles.filter(t => !this.selected.some(s => s.id === t.id)); this.order(); }
    private order() { this.answer.tileIds = this.selected.map(t => t.id); this.update(); }
    submit() { if (this.valid && !this.disabled && !this.busy)
        this.answerSubmit.emit(structuredClone(this.answer)); }
    async record() {
        this.mediaError = '';
        this.listened = false;
        try {
            if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined')
                throw new Error('unsupported');
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            if (this.destroyed) {
                stream.getTracks().forEach(t => t.stop());
                return;
            }
            this.cleanup();
            this.stream = stream;
            this.answer = {};
            this.update();
            const recorder = new MediaRecorder(stream);
            this.recorder = recorder;
            const chunks: Blob[] = [];
            recorder.ondataavailable = event => { if (event.data.size)
                chunks.push(event.data); };
            recorder.onstop = () => {
                if (!this.destroyed && this.recorder === recorder)
                    this.recordingUrl = URL.createObjectURL(new Blob(chunks, { type: recorder.mimeType || 'audio/webm' }));
                stream.getTracks().forEach(t => t.stop());
            };
            this.recorder.start();
            this.recording = true;
        }
        catch {
            this.mediaError = 'Không dùng được micro. Hãy cho phép trang dùng micro, hoặc bỏ qua câu này.';
        }
    }
    stop() { if (this.recorder?.state === 'recording')
        this.recorder.stop(); this.recording = false; }
    playbackComplete() { this.listened = true; this.answer.activityStatus = 'COMPLETED'; this.update(); }
    skip() { this.stop(); this.answer = { activityStatus: 'SKIPPED' }; this.update(); this.submit(); }
    reloadAudio(audio: AudioPlayerComponent) { this.audioError = false; audio.reload(); }
    private cleanup() {
        const recorder = this.recorder;
        this.recorder = undefined;
        if (recorder?.state === 'recording')
            recorder.stop();
        this.recording = false;
        this.stream?.getTracks().forEach(t => t.stop());
        if (this.recordingUrl)
            URL.revokeObjectURL(this.recordingUrl);
        this.recordingUrl = '';
        this.mediaError = '';
    }
    ngOnDestroy() { this.destroyed = true; this.cleanup(); }
}
