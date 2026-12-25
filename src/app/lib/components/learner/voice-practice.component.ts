import { Component, EventEmitter, HostListener, inject, Input, OnChanges, OnDestroy, Output, SimpleChanges, ViewChild } from '@angular/core';
import { SentenceProgress, SentenceRef } from '../../../common/models/listening.model';
import { RecordingSource, RecordingUpload, ShadowingMode, ShadowingTake, SpeechAssessment } from '../../../common/models/shadowing.model';
import { closest, WordComparison } from '../../../core/speech/compare-words';
import { PlaySource, SentencePlayer } from '../../../core/speech/sentence-player';
import { SpeechEngine, SpeechEngineService } from '../../../core/speech/speech-engine.service';
import { SpeechPermissionService } from '../../../core/speech/speech-permission.service';
import { readVoice, VoiceShape } from '../../../core/speech/voice-analysis';
import { PackState, WordCheckFailure, WordCheckProblem, WordCheckService } from '../../../core/speech/word-check.service';
import { ListeningManagement } from '../../../data/management/listening-management';
import { ShadowingManagement } from '../../../data/management/shadowing-management';
import { errorMessage } from '../../../data/services/learner/api-client.service';
import { AudioRecorder } from './audio-recorder.service';
import { AzureCheckService, AzureFailure, azureFailure, AzureProblem } from './azure-check.service';
import { DictationComponent } from './dictation.component';
import { PronunciationFeedbackComponent } from './pronunciation-feedback.component';
import { RecordingListComponent } from './recording-list.component';
import { UI } from './shared-ui';
import { SpeechConsentComponent } from './speech-consent.component';
import { VoiceCompareComponent } from './voice-compare.component';
import { WordCheckResultComponent } from './word-check-result.component';
export interface VoiceSentence {
    id: string; text: string; note: string | null; locale: string; practised: boolean; progress: SentenceProgress | null;
    /** null when this device cannot read the sentence. */
    source: PlaySource | null;
    /** The file behind a sample with a time range, for drawing it. */
    audio?: Blob;
    /** What a saved recording belongs to. */
    owner: RecordingSource;
}
export interface RecordingLimits { maxDurationSeconds: number; maxBytes: number; retentionDays: number; assessmentEnabled: boolean; }
interface Recording {
    url: string; upload: RecordingUpload; saved: boolean; shape: VoiceShape | null; heard?: WordComparison;
    /** The upload under way or done: saving and scoring share one. */
    take?: Promise<ShadowingTake>;
    scoring?: boolean; assessment?: SpeechAssessment;
    /** Why this device is checking although Azure was chosen. */
    notice?: string;
}
type Playing = '' | 'model' | 'mine' | 'both';
const HEARING: Record<WordCheckProblem, string> = {
    microphone: 'Trình duyệt chưa cho dùng micro để nghe từ. Hãy bật quyền micro rồi thử lại.',
    service: 'Phần nghe từ của trình duyệt đang không dùng được. Bạn vẫn nghe lại và so sóng âm được.',
    offline: 'Trình duyệt cần kết nối mạng để nghe từ. Hãy kiểm tra mạng rồi thử lại.',
    language: 'Trình duyệt này không nghe được tiếng Anh. Bạn vẫn nghe lại và so sóng âm được.',
    silence: 'Máy chưa nghe được. Hãy thử lại, đọc to và gần micro hơn.', cancelled: '',
};
const AZURE: Record<AzureProblem, string> = {
    offline: 'Không kết nối được tới máy chủ', quota: 'Đã hết lượt chấm hoặc hết chỗ lưu bản thu', refused: 'Azure không nhận yêu cầu (hết hạn mức hoặc cấu hình chưa đúng)',
    unavailable: 'Chấm bằng Azure đang không dùng được', slow: 'Azure trả lời quá lâu',
};
/** How long the next sentences go straight to this device. A connection often comes back soon. */
const OFFLINE_PAUSE_MS = 30_000, AZURE_PAUSE_MS = 300_000;
/** One sentence: listen, record, compare. Recordings stay in this page until the learner saves them. */
@Component({ selector: 'app-voice-practice', standalone: true, imports: [...UI, DictationComponent, PronunciationFeedbackComponent, RecordingListComponent, SpeechConsentComponent, VoiceCompareComponent, WordCheckResultComponent],
    providers: [AudioRecorder, SentencePlayer, WordCheckService], templateUrl: './voice-practice.component.html', styleUrl: './voice-practice.component.scss' })
export class VoicePracticeComponent implements OnChanges, OnDestroy {
    @ViewChild('consent')
    consent?: SpeechConsentComponent;
    @Input({ required: true })
    sentence!: VoiceSentence;
    @Input({ required: true })
    limits!: RecordingLimits;
    @Input()
    label = '';
    @Input()
    dictation = false;
    @Input()
    hasNext = false;
    @Input()
    disabled = false;
    @Input()
    rate = 1;
    /** Why the sample cannot be played. */
    @Input()
    silentReason = '';
    @Output()
    practised = new EventEmitter<VoiceSentence>();
    @Output()
    saved = new EventEmitter<ShadowingTake>();
    @Output()
    step = new EventEmitter<number>();
    readonly recorder = inject(AudioRecorder);
    readonly checker = inject(WordCheckService);
    private readonly player = inject(SentencePlayer);
    private readonly permission = inject(SpeechPermissionService);
    private readonly api = inject(ShadowingManagement);
    private readonly listening = inject(ListeningManagement);
    private readonly engines = inject(SpeechEngineService);
    private readonly azureCheck = inject(AzureCheckService);
    readonly rates = [{ value: 0.75, label: '0,75×' }, { value: 0.9, label: '0,9×' }, { value: 1, label: '1×' }];
    mode: ShadowingMode = 'LISTEN_REPEAT';
    options = false;
    loop = false;
    flow = false;
    hidden = false;
    playing: Playing = '';
    starting = false;
    saving = false;
    error = '';
    recording?: Recording;
    model: VoiceShape | null = null;
    /** The browser listens on this device, or the learner refused to let it send the voice. */
    local = false;
    refused = false;
    pack: PackState = 'none';
    installing = false;
    private agreed = false;
    takes?: ShadowingTake[];
    /** The result of an earlier visit, not the one just written. */
    before: SentenceProgress | null = null;
    private readonly recordings = new Map<string, Recording>();
    private generation = 0;
    private destroyed = false;
    get engine(): SpeechEngine { return this.limits.assessmentEnabled ? this.engines.current : 'device'; }
    get azurePaused() { return this.limits.assessmentEnabled && this.engines.paused; }
    get busy() { return this.starting || this.recorder.recording || this.recorder.processing; }
    /** Leaving now would lose a recording. */
    get unsaved() { return this.busy || [...this.recordings.values()].some(recording => !recording.saved); }
    ngOnChanges(changes: SimpleChanges) {
        const before = changes['sentence']?.previousValue as VoiceSentence | undefined;
        if (changes['sentence'] && before?.id !== this.sentence.id) {
            const continues = this.flow && this.playing === 'model' && !!before;
            this.interrupt(); this.error = ''; this.takes = undefined; this.model = null; this.before = this.sentence.progress;
            this.recording = this.recordings.get(this.sentence.id);
            void this.checkLocal();
            if (this.recording) void this.compare();
            if (continues) void this.listen();
        } else if (changes['dictation'] || changes['disabled'] && this.disabled) this.interrupt();
    }
    private async checkLocal() {
        this.refused = this.permission.get('word-check') === false;
        const sentence = this.sentence, pack = this.checker.way ? await this.checker.pack(sentence.locale) : 'none';
        if (!this.destroyed && sentence === this.sentence) { this.pack = pack; this.local = pack === 'ready'; }
    }
    /** Without the pack the browser needs a network to listen, so this is what makes checking work offline. */
    async installPack() {
        if (this.installing) return;
        this.installing = true; this.error = '';
        const done = await this.checker.install(this.sentence.locale);
        if (this.destroyed) return;
        this.installing = false; await this.checkLocal();
        if (!done) this.error = 'Chưa tải được gói tiếng Anh. Hãy kiểm tra mạng rồi thử lại.';
    }
    choose(engine: SpeechEngine) { this.engines.choose(engine); if (this.recording) this.recording.notice = ''; }
    /** Nothing keeps sounding, listening or recording behind a sentence that is no longer shown. */
    private interrupt() { this.generation++; this.playing = ''; this.starting = false; this.player.stop(); this.checker.stop(); this.recorder.cancel(); }
    private async sound(playing: Playing, sources: { source: PlaySource; rate: number }[]): Promise<boolean> {
        const generation = this.generation;
        this.error = ''; this.player.stop(); this.playing = playing;
        try {
            for (const item of sources) if (!await this.player.play(item.source, item.rate) || generation !== this.generation) return false;
            return true;
        } catch { if (generation === this.generation) this.error = 'Không phát được âm thanh. Hãy thử lại, hoặc chọn giọng khác nếu đây là bài của bạn.'; return false; }
        finally { if (generation === this.generation && this.playing === playing && !this.player.playing) this.playing = ''; }
    }
    private async allowed(): Promise<boolean> {
        const source = this.sentence.source;
        if (source?.kind !== 'voice' || source.voice.localService || this.permission.get('remote-voice')) return true;
        const agreed = !!await this.consent?.ask('remote-voice');
        this.permission.set('remote-voice', agreed); return agreed;
    }
    async listen() {
        if (this.playing === 'model') { this.stopSound(); return; }
        const sentence = this.sentence, source = sentence.source;
        if (!source || this.busy || this.disabled || !await this.allowed() || sentence !== this.sentence) return;
        do { if (!await this.sound('model', [{ source, rate: this.rate }])) return; } while (this.loop && !this.flow && !this.busy && sentence === this.sentence);
        // The page answers with the next sentence, which then plays by itself.
        if (this.flow && this.hasNext) { this.playing = 'model'; this.step.emit(1); }
    }
    listenMine() {
        if (this.playing === 'mine') { this.stopSound(); return; }
        if (this.recording) void this.sound('mine', [{ source: { kind: 'file', url: this.recording.url }, rate: 1 }]);
    }
    async listenBoth() {
        if (this.playing === 'both') { this.stopSound(); return; }
        const source = this.sentence.source;
        if (this.recording && source && await this.allowed()) void this.sound('both', [{ source, rate: this.rate }, { source: { kind: 'file', url: this.recording.url }, rate: 1 }]);
    }
    stopSound() { this.playing = ''; this.player.stop(); }
    async record() {
        if (this.recorder.recording) { this.stopSound(); this.recorder.stop(); return; }
        if (this.busy || this.disabled || this.mode === 'SHADOWING' && !await this.allowed()) return;
        this.stopSound(); this.checker.stop();
        const generation = ++this.generation, sentence = this.sentence, mode = this.mode, rate = this.rate;
        const current = () => !this.destroyed && generation === this.generation;
        this.starting = true; this.error = '';
        try {
            await this.recorder.start(this.limits.maxDurationSeconds, audio => {
                if (!current()) return;
                if (audio.size > this.limits.maxBytes) { this.error = 'Bản thu quá lớn. Hãy thu một đoạn ngắn hơn.'; return; }
                this.keep(sentence, { ...sentence.owner, requestId: crypto.randomUUID(), mode, playbackRate: rate, audio });
            }, () => { if (current()) this.error = 'Không xử lý được bản thu. Hãy thử thu lại.'; });
            if (!current()) return;
            this.starting = false;
            if (mode === 'SHADOWING' && sentence.source) {
                await this.sound('model', [{ source: sentence.source, rate }]);
                // Speaking along ends a moment after the sample does.
                setTimeout(() => { if (current() && this.recorder.recording) this.recorder.stop(); }, 700);
            }
        } catch { if (current()) this.error = 'Không dùng được micro. Hãy bật quyền micro cho trang này trong thanh địa chỉ của trình duyệt. Bạn vẫn nghe mẫu và nghe chép được.'; }
        finally { if (current()) this.starting = false; }
    }
    private keep(sentence: VoiceSentence, upload: RecordingUpload) {
        const old = this.recordings.get(sentence.id);
        if (old) URL.revokeObjectURL(old.url);
        this.recording = { url: URL.createObjectURL(upload.audio), upload, saved: false, shape: null };
        this.recordings.set(sentence.id, this.recording);
        this.practised.emit(sentence);
        void this.compare();
    }
    private async compare() {
        const sentence = this.sentence, recording = this.recording!, source = sentence.source;
        const [mine, model] = await Promise.all([recording.shape || readVoice(recording.upload.audio).catch(() => null),
            source?.kind === 'file' && sentence.audio ? readVoice(sentence.audio, source.startMs, source.endMs).catch(() => null) : null]);
        recording.shape = mine;
        if (!this.destroyed && sentence === this.sentence) this.model = model;
    }
    /** Azure when it is chosen and answers, otherwise this device. */
    async score() {
        const recording = this.recording, sentence = this.sentence, shown = () => !this.destroyed && recording === this.recording && sentence === this.sentence;
        if (!recording || recording.scoring || this.busy || this.disabled) return;
        this.stopSound(); this.error = ''; recording.notice = ''; recording.scoring = true;
        try {
            if (!navigator.onLine) throw new AzureFailure('offline');
            if (!await this.agreeToAzure() || !shown()) return;
            const result = await this.azureCheck.score(() => this.store(recording, sentence), () => !this.destroyed);
            if (result) recording.assessment = result;
        } catch (error) {
            const failure = azureFailure(error);
            if (!(failure instanceof AzureFailure)) { this.agreed = false; if (shown()) this.error = errorMessage(failure); return; }
            if (this.checker.way) this.engines.pauseAzure(failure.problem === 'offline' ? OFFLINE_PAUSE_MS : AZURE_PAUSE_MS);
            if (shown()) await this.changeOver(recording, failure.problem);
        } finally { recording.scoring = false; }
    }
    private async agreeToAzure(): Promise<boolean> {
        if (this.agreed) return true;
        const speech = await this.listening.capabilities();
        if (!speech.consented) {
            if (this.destroyed || !await this.consent?.ask('assessment', speech.region || '')) return false;
            await this.listening.agree(speech.noticeVersion);
        }
        return this.agreed = true;
    }
    /** Goes on by itself only when that opens no microphone and repeats no question the learner already answered with no. */
    private async changeOver(recording: Recording, problem: AzureProblem) {
        const reason = AZURE[problem];
        if (!this.checker.way) recording.notice = `${reason}. Trình duyệt này không có phần nghe từ, bạn vẫn nghe lại và so sóng âm được.`;
        else if (this.refused && !this.local) recording.notice = `${reason}.`;
        else if (!navigator.onLine && !this.local) recording.notice = `${reason}. Máy này chưa có gói tiếng Anh để nghe từ khi mất mạng.`;
        else if (this.checker.way === 'again') recording.notice = `${reason}. Bấm “Đọc lại để máy nghe” để kiểm tra bằng máy này.`;
        else { recording.notice = `${reason}, nên đã chuyển sang máy này.`; await this.checkWords(); }
    }
    async checkWords() {
        const recording = this.recording, sentence = this.sentence;
        if (!recording || this.busy || this.disabled || this.checker.checking) return;
        this.stopSound(); this.error = '';
        const local = this.local;
        if (!local && !this.permission.get('word-check')) {
            const agreed = !!await this.consent?.ask('word-check');
            this.permission.set('word-check', agreed); this.refused = !agreed;
            if (!agreed || sentence !== this.sentence) return;
        }
        try {
            const guesses = await this.checker.check({ locale: sentence.locale, local, recording: recording.upload.audio, seconds: recording.shape?.seconds || this.limits.maxDurationSeconds });
            recording.heard = closest(sentence.text, guesses);
        } catch (error) { if (!this.destroyed && sentence === this.sentence) this.error = HEARING[error instanceof WordCheckFailure ? error.problem : 'service']; }
    }
    async save() {
        const recording = this.recording, sentence = this.sentence;
        if (!recording || recording.saved || this.saving) return;
        this.saving = true; this.error = '';
        try {
            const take = await this.store(recording, sentence);
            if (!this.destroyed && sentence === this.sentence) this.show(take);
        } catch (error) { if (!this.destroyed && sentence === this.sentence) this.error = errorMessage(error); }
        finally { this.saving = false; }
    }
    /** Uploads once; after a lost answer the same request is sent again. */
    private store(recording: Recording, sentence: VoiceSentence): Promise<ShadowingTake> {
        return recording.take ??= this.api.upload(recording.upload).then(take => {
            recording.saved = true;
            if (!this.destroyed) { this.saved.emit(take); if (sentence === this.sentence && this.takes) this.show(take); }
            return take;
        }, error => { recording.take = undefined; throw error; });
    }
    private show(take: ShadowingTake) { this.takes = [take, ...(this.takes || []).filter(item => item.id !== take.id)]; }
    async loadTakes() {
        const sentence = this.sentence, owner = sentence.owner;
        const ref: SentenceRef = 'sentenceId' in owner ? { sentenceId: owner.sentenceId } : { segmentId: owner.segmentId };
        try { const page = await this.api.takes(undefined, 0, ref); if (!this.destroyed && sentence === this.sentence) this.takes = page.items; }
        catch (error) { if (!this.destroyed && sentence === this.sentence) this.error = errorMessage(error); }
    }
    /** A result is worth keeping even when the network fails, so the learner can simply check again. */
    async dictated(result: { dictationCorrect: number; dictationTotal: number }) {
        const sentence = this.sentence, owner = sentence.owner;
        try {
            await this.listening.practise('sentenceId' in owner ? { sentenceId: owner.sentenceId } : { segmentId: owner.segmentId }, result);
            sentence.progress = { lastShadowedAt: null, ...sentence.progress, ...result, dictationAt: new Date().toISOString() }; sentence.practised = true;
        } catch { if (sentence === this.sentence) this.error = 'Kết quả câu này chưa lưu được. Bấm Kiểm tra lại khi có mạng.'; }
    }
    @HostListener('document:keydown', ['$event'])
    shortcut(event: KeyboardEvent) {
        const target = event.target as HTMLElement;
        if (this.disabled || event.ctrlKey || event.altKey || event.metaKey || event.repeat || target.closest('input,textarea,select,dialog,[contenteditable]')) return;
        const key = event.key.toLowerCase();
        // Space and Enter on a button keep their own meaning.
        if (key === ' ' && !target.closest('button,a,summary')) void this.listen();
        else if (key === 'r' && !this.dictation) void this.record();
        else if (key === 'arrowleft' && !this.busy) this.step.emit(-1);
        else if (key === 'arrowright' && !this.busy) this.step.emit(1);
        else return;
        event.preventDefault();
    }
    ngOnDestroy() { this.destroyed = true; this.interrupt(); this.recordings.forEach(recording => URL.revokeObjectURL(recording.url)); }
}
