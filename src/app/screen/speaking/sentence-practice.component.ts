import { Component, DestroyRef, inject, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { Level } from '../../common/models/learning-api.model';
import { SentenceProgress, SpeechCapabilities } from '../../common/models/listening.model';
import { BrowserVoicesService } from '../../core/speech/browser-voices.service';
import { ListeningManagement } from '../../data/management/listening-management';
import { ShadowingManagement } from '../../data/management/shadowing-management';
import { PageController } from '../../lib/components/learner/page-controller';
import { SentenceStepsComponent } from '../../lib/components/learner/sentence-steps.component';
import { UI } from '../../lib/components/learner/shared-ui';
import { VoicePracticeComponent, VoiceSentence } from '../../lib/components/learner/voice-practice.component';
const done = (progress: SentenceProgress | null) => !!(progress?.lastShadowedAt || progress?.dictationAt);
/** Practises a shadowing lesson or the learner's own set. The sentence and the mode are in the URL. */
@Component({ standalone: true, imports: [...UI, SentenceStepsComponent, VoicePracticeComponent], templateUrl: './sentence-practice.component.html' })
export class SentencePracticeComponent extends PageController implements OnInit, OnDestroy {
    @ViewChild(VoicePracticeComponent)
    practice?: VoicePracticeComponent;
    private readonly destroyRef = inject(DestroyRef);
    private readonly route = inject(ActivatedRoute);
    readonly library = !!this.route.snapshot.data['library'];
    readonly id = this.route.snapshot.paramMap.get('id')!;
    title = '';
    level?: Level;
    credit = '';
    rate = 1;
    silentReason = '';
    sentences: VoiceSentence[] = [];
    limits?: SpeechCapabilities;
    current = 0;
    dictation = false;
    deleting = false;
    get practised() { return this.sentences.filter(sentence => sentence.practised).length; }
    private urls: string[] = [];
    private destroyed = false;
    private deleted = false;
    constructor(private router: Router, private api: ListeningManagement, private shadowing: ShadowingManagement, private browser: BrowserVoicesService) { super(); }
    async ngOnInit() {
        await this.load();
        if (this.destroyed) return;
        this.route.queryParamMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(params => {
            this.dictation = params.get('mode') === 'dictation';
            const asked = Number.parseInt(params.get('s') || '', 10) - 1;
            // Without a number, go on where the learner stopped.
            if (this.sentences[asked]) this.current = asked;
            else if (!params.has('s')) this.current = Math.max(0, this.sentences.findIndex(sentence => !sentence.practised));
        });
    }
    load() {
        return this.loadTask(async () => {
            const limits = await this.api.capabilities();
            const sentences = this.library ? await this.lesson() : await this.set();
            if (this.destroyed) { this.release(); return; }
            this.limits = limits; this.sentences = sentences;
        });
    }
    private async lesson(): Promise<VoiceSentence[]> {
        const lesson = await this.api.lesson(this.id);
        const files = await Promise.all(lesson.parts.map(part => this.shadowing.audio(part.audioUrl)));
        this.title = lesson.title; this.level = lesson.level;
        this.credit = [...new Set(lesson.parts.map(part => part.sourceCredit))].join('. ');
        return lesson.parts.flatMap((part, index) => {
            const url = URL.createObjectURL(files[index]); this.urls.push(url);
            return part.segments.map((segment): VoiceSentence => ({
                id: segment.id, text: segment.text, note: segment.focusNote, locale: part.locale, practised: done(segment.progress), progress: segment.progress, audio: files[index],
                source: { kind: 'file', url, startMs: segment.startMs, endMs: segment.endMs }, owner: { segmentId: segment.id },
            }));
        });
    }
    private async set(): Promise<VoiceSentence[]> {
        const [set, voices] = await Promise.all([this.api.set(this.id), this.browser.list()]);
        const voice = this.browser.choose(voices, set.voiceName, set.locale);
        this.title = set.title; this.rate = set.playbackRate;
        this.silentReason = voice ? '' : 'Trình duyệt này chưa có giọng đọc tiếng Anh nên không đọc mẫu được. Hãy thêm giọng tiếng Anh trong cài đặt giọng nói của máy, hoặc mở bài bằng trình duyệt khác.';
        return set.sentences.map((sentence): VoiceSentence => ({
            id: sentence.id, text: sentence.text, note: null, locale: set.locale, practised: done(sentence.progress), progress: sentence.progress,
            source: voice ? { kind: 'voice', text: sentence.text, voice } : null, owner: { sentenceId: sentence.id },
        }));
    }
    go(index: number) {
        if (this.practice?.busy || !this.sentences[index]) return;
        this.current = index; this.remember();
    }
    switchMode(dictation: boolean) {
        if (this.practice?.busy || this.dictation === dictation) return;
        this.dictation = dictation; this.remember();
    }
    private remember() {
        void this.router.navigate([], { relativeTo: this.route, queryParams: { s: this.current + 1, mode: this.dictation ? 'dictation' : null }, replaceUrl: true });
    }
    async shadowed(sentence: VoiceSentence) {
        sentence.practised = true;
        try { await this.api.practise('sentenceId' in sentence.owner ? { sentenceId: sentence.owner.sentenceId } : { segmentId: sentence.owner.segmentId }); }
        catch { this.notice = 'Tiến độ của câu này chưa lưu được. Bản thu vẫn nghe lại được ở đây.'; return; }
        this.notice = '';
    }
    remove() {
        return this.action(async () => {
            await this.api.delete(this.id); this.deleted = true;
            await this.router.navigate(['/speaking'], { queryParams: { tab: 'mine' } });
        });
    }
    canLeave() { return this.deleted || !this.practice?.unsaved || window.confirm('Có bản thu chưa lưu. Rời trang và bỏ các bản thu này?'); }
    private release() { this.urls.forEach(url => URL.revokeObjectURL(url)); this.urls = []; }
    ngOnDestroy() { this.destroyed = true; this.release(); }
}
