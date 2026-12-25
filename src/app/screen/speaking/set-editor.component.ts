import { Component, inject, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { NewListeningSet } from '../../common/models/listening.model';
import { BrowserVoicesService, voiceLocale } from '../../core/speech/browser-voices.service';
import { SentencePlayer } from '../../core/speech/sentence-player';
import { SpeechPermissionService } from '../../core/speech/speech-permission.service';
import { SET_LIMITS, splitSentences } from '../../core/speech/split-sentences';
import { ListeningManagement } from '../../data/management/listening-management';
import { PageController } from '../../lib/components/learner/page-controller';
import { UI } from '../../lib/components/learner/shared-ui';
import { SpeechConsentComponent } from '../../lib/components/learner/speech-consent.component';
/** Paste a text, check how it is cut into sentences, choose a voice and practise. */
@Component({ standalone: true, imports: [...UI, SpeechConsentComponent], providers: [SentencePlayer], templateUrl: './set-editor.component.html', styleUrl: './set-editor.component.scss' })
export class SetEditorComponent extends PageController implements OnInit, OnDestroy {
    @ViewChild('consent')
    consent?: SpeechConsentComponent;
    readonly player = inject(SentencePlayer);
    readonly limits = SET_LIMITS;
    readonly rates = [{ value: 0.75, label: '0,75×' }, { value: 0.9, label: '0,9×' }, { value: 1, label: '1×' }];
    title = '';
    text = '';
    rate = 1;
    voices: SpeechSynthesisVoice[] = [];
    voicesReady = false;
    voice?: SpeechSynthesisVoice;
    sentences: string[] = [];
    characters = 0;
    /** The learner corrects the cuts in a second box, one sentence per line. */
    editing = false;
    lines = '';
    problem = '';
    private saved = false;
    private original = '';
    private request?: NewListeningSet;
    constructor(private route: ActivatedRoute, private router: Router, private api: ListeningManagement, private browser: BrowserVoicesService, private permission: SpeechPermissionService) { super(); }
    async ngOnInit() {
        this.original = this.state();
        const copy = this.route.snapshot.queryParamMap.get('copy');
        let voiceName: string | null = null, locale = 'en-US';
        if (copy) await this.loadTask(async () => {
            const set = await this.api.set(copy), sentences = set.sentences.map(sentence => sentence.text);
            this.title = `${set.title} (bản sao)`.slice(0, SET_LIMITS.title); this.rate = set.playbackRate; voiceName = set.voiceName; locale = set.locale;
            this.text = this.lines = sentences.join('\n'); this.count(sentences); this.original = this.state();
        });
        this.voices = await this.browser.list(); this.voicesReady = true;
        this.voice = this.browser.choose(this.voices, voiceName, locale);
    }
    private state() { return JSON.stringify([this.title, this.text, this.lines]); }
    split() { this.count(splitSentences(this.text)); this.lines = this.sentences.join('\n'); }
    /** Every line stays one sentence here, exactly as the learner cut it. */
    recut() { this.count(this.lines.split('\n').map(line => line.replace(/\s+/g, ' ').trim()).filter(Boolean)); }
    private count(sentences: string[]) {
        this.sentences = sentences; this.characters = sentences.reduce((sum, sentence) => sum + sentence.length, 0);
        const long = sentences.findIndex(sentence => sentence.length > SET_LIMITS.sentence);
        this.problem = this.characters > SET_LIMITS.characters ? `Bài dài quá ${this.characters - SET_LIMITS.characters} ký tự. Hãy bớt lại hoặc chia thành hai bài.`
            : sentences.length > SET_LIMITS.sentences ? `Có ${sentences.length} câu, nhiều nhất là ${SET_LIMITS.sentences} câu. Hãy bớt lại hoặc chia thành hai bài.`
            : long >= 0 ? `Câu ${long + 1} dài quá ${SET_LIMITS.sentence} ký tự. Hãy cắt câu đó thành hai.` : '';
    }
    async preview() {
        if (this.player.playing) { this.player.stop(); return; }
        const voice = this.voice;
        if (!voice) return;
        if (!voice.localService && !this.permission.get('remote-voice')) {
            const agreed = !!await this.consent?.ask('remote-voice'); this.permission.set('remote-voice', agreed);
            if (!agreed) return;
        }
        this.error = '';
        try { await this.player.play({ kind: 'voice', text: this.sentences[0] || 'This is how this voice sounds.', voice }, this.rate); }
        catch { this.error = 'Giọng này không đọc được. Hãy chọn giọng khác.'; }
    }
    save(practise: boolean) {
        if (!this.title.trim() || !this.sentences.length || this.problem) return;
        this.player.stop();
        return this.action(async () => {
            const value = { title: this.title.trim(), locale: this.voice ? voiceLocale(this.voice) : 'en-US', voiceName: this.voice?.name.slice(0, 160) || null, playbackRate: this.rate, sentences: this.sentences };
            // The same content keeps its request ID, so a retry after a lost answer does not make a second set.
            const { requestId, ...sent } = this.request || { requestId: '' };
            if (!requestId || JSON.stringify(sent) !== JSON.stringify(value)) this.request = { requestId: crypto.randomUUID(), ...value };
            const set = await this.api.create(this.request!);
            this.saved = true;
            await this.router.navigate(practise ? ['/speaking/sets', set.id] : ['/speaking'], practise ? {} : { queryParams: { tab: 'mine' } });
        });
    }
    canLeave() { return this.saved || this.state() === this.original || window.confirm('Bài nghe chưa được lưu. Rời trang và bỏ bài này?'); }
    ngOnDestroy() { this.player.stop(); }
}
