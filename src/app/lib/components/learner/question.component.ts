import { Component, ElementRef, EventEmitter, HostListener, Input, OnChanges, OnDestroy, Output, SimpleChanges, ViewChild } from '@angular/core';
import { Answer, Feedback, Part, Question } from '../../../common/models/learning-api.model';
import { UI } from './shared-ui';
import { PublishedAudioComponent } from './published-audio.component';
import { AudioPlayerComponent } from './audio-player.component';
/** One word of a matching question with the meaning the learner gave it. */
interface MatchRow { tile: Part; option?: Part; expected?: Part; right: boolean; }
/** A longer text is a reading passage and gets its own column. */
export const PASSAGE_LENGTH = 240;
export function answerValid(question: Question, answer: Answer): boolean {
    switch (question.type) {
        case 'SINGLE_CHOICE': return !!answer.optionId;
        case 'READING_EVIDENCE': return !!answer.optionId && !!answer.evidenceId;
        case 'TEXT_INPUT': return !!answer.text?.trim() && answer.text.length <= 2000;
        case 'ERROR_CORRECTION': return !!answer.segmentId && !!answer.text?.trim() && answer.text.length <= 2000;
        case 'WORD_ASSEMBLY':
        case 'SENTENCE_ORDER': return !!question.prompt.tiles.length && answer.tileIds?.length === question.prompt.tiles.length && new Set(answer.tileIds).size === question.prompt.tiles.length && answer.tileIds.every(id => question.prompt.tiles.some(tile => tile.id === id));
        case 'MATCHING': return !!question.prompt.tiles.length && answer.tileIds?.length === question.prompt.tiles.length && new Set(answer.tileIds).size === answer.tileIds.length && answer.tileIds.every(id => question.prompt.options.some(option => option.id === id));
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
    /** The verdict of an answered question; null when it is not graded or not known yet. */
    @Input()
    correct: boolean | null = null;
    @Input()
    shortcuts = false;
    /** The page shows the reading passage itself, beside the question. */
    @Input()
    contextOutside = false;
    @Output()
    answerSubmit = new EventEmitter<Answer>();
    @ViewChild('heading')
    heading?: ElementRef<HTMLElement>;
    @ViewChild('matchList')
    matchList?: ElementRef<HTMLElement>;
    /** Labels follow the displayed order; stored option IDs arrive shuffled. */
    readonly letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    answer: Answer = {};
    valid = false;
    selected: Part[] = [];
    available: Part[] = [];
    /** The tiles are single letters, so the word can be typed. */
    letterTiles = false;
    matches: MatchRow[] = [];
    /** The word that takes the next meaning. */
    activeTile = '';
    audioError = false;
    privateAudio = false;
    mediaError = '';
    recording = false;
    recordingUrl = '';
    listened = false;
    longContext = false;
    private recorder?: MediaRecorder;
    private stream?: MediaStream;
    private destroyed = false;
    ngOnChanges(changes: SimpleChanges) {
        this.privateAudio = !!this.question.prompt.audioUrl?.startsWith('/api/learning/media/');
        this.longContext = !this.contextOutside && (this.question.prompt.context?.length || 0) > PASSAGE_LENGTH;
        if (changes['question'] && (changes['question'].previousValue?.questionVersionId !== this.question.questionVersionId || changes['question'].previousValue?.position !== this.question.position)) {
            this.cleanup();
            this.answer = {};
            this.valid = false;
            this.selected = [];
            this.available = [...(this.question.prompt.tiles || [])];
            this.letterTiles = this.question.type === 'WORD_ASSEMBLY' && this.available.every(tile => [...tile.text.trim()].length === 1);
            this.audioError = false;
            this.listened = false;
            this.matches = this.question.type === 'MATCHING' ? this.question.prompt.tiles.map(tile => ({ tile, right: false })) : [];
            this.showMatches();
        }
        else if (changes['feedback'] && this.matches.length) this.showMatches();
    }
    focusHeading() { this.heading?.nativeElement.focus(); }
    @HostListener('document:keydown', ['$event'])
    onKey(event: KeyboardEvent) {
        if (!this.shortcuts || this.disabled || this.busy || this.retryPending || event.ctrlKey || event.altKey || event.metaKey || event.repeat) return;
        const target = event.target instanceof HTMLElement ? event.target : null;
        if (target?.closest('input, textarea, select, [contenteditable="true"], app-audio-player')) return;
        const options = this.question.type === 'SINGLE_CHOICE' ? this.question.prompt.options : [];
        const option = /^[1-9]$/.test(event.key) ? options[Number(event.key) - 1] : undefined;
        if (option) { event.preventDefault(); this.choose(option.id); return; }
        if (this.question.type === 'WORD_ASSEMBLY' || this.question.type === 'SENTENCE_ORDER') { this.tileKey(event, !!target?.closest('button, a, summary')); return; }
        // Enter on another control keeps its own meaning; on an option it checks the current choice.
        if (event.key === 'Enter' && options.length && this.valid && (!target?.closest('button, a, summary') || target.closest('.answer-option.selected'))) {
            event.preventDefault();
            this.submit();
        }
    }
    private tileKey(event: KeyboardEvent, onControl: boolean) {
        const last = this.selected[this.selected.length - 1], key = event.key.toLowerCase();
        const letter = this.letterTiles ? this.available.find(tile => tile.text.trim().toLowerCase() === key) : undefined;
        if (letter) this.add(letter);
        else if (event.key === 'Backspace' && last) this.remove(last);
        else if (event.key === 'Enter' && this.valid && !onControl) this.submit();
        else return;
        event.preventDefault();
    }
    /** Enter in a text box checks the answer, except while an input method is still composing a letter. */
    enter(event: Event) {
        event.preventDefault();
        if (!(event as KeyboardEvent).isComposing && !(event as KeyboardEvent).repeat && !this.retryPending && !this.answered) this.submit();
    }
    update() { this.valid = answerValid(this.question, this.answer); }
    choose(id: string) { this.answer.optionId = id; this.update(); }
    add(tile: Part) { this.selected = [...this.selected, tile]; this.available = this.available.filter(t => t.id !== tile.id); this.order(); }
    remove(tile: Part) { this.selected = this.selected.filter(t => t.id !== tile.id); this.available = this.question.prompt.tiles.filter(t => !this.selected.some(s => s.id === t.id)); this.order(); }
    /** Choosing a matched word again frees its meaning. */
    pickWord(row: MatchRow) { row.option = undefined; this.showMatches(row.tile.id); }
    pickMeaning(option: Part) {
        const row = this.matches.find(item => item.tile.id === this.activeTile);
        if (!row) return;
        row.option = option;
        this.showMatches();
        // The chosen button leaves the page and would take the keyboard position with it.
        const index = this.matches.findIndex(item => item.tile.id === (this.activeTile || row.tile.id));
        setTimeout(() => this.matchList?.nativeElement.querySelectorAll('button')[index]?.focus({ preventScroll: true }));
    }
    private showMatches(active?: string) {
        const expected = this.feedback?.acceptedOrders?.[0];
        this.matches = this.matches.map((row, index) => ({ ...row, right: !!expected && expected[index] === row.option?.id, expected: this.question.prompt.options.find(option => option.id === expected?.[index]) }));
        this.available = this.question.type === 'MATCHING' ? this.question.prompt.options.filter(option => !this.matches.some(row => row.option?.id === option.id)) : this.available;
        this.activeTile = active || this.matches.find(row => !row.option)?.tile.id || '';
        if (this.question.type !== 'MATCHING') return;
        this.answer.tileIds = this.activeTile ? undefined : this.matches.map(row => row.option!.id);
        this.update();
    }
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
