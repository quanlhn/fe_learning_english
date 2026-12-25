import { Component, inject, Input, OnDestroy, OnInit } from '@angular/core';
import { BrowserVoicesService, voiceLocale } from '../../../core/speech/browser-voices.service';
import { SentencePlayer } from '../../../core/speech/sentence-player';
import { SpeechPermissionService } from '../../../core/speech/speech-permission.service';
/** Reads a word or an example aloud with a voice of this device; hidden when there is none. */
@Component({ selector: 'app-speak', standalone: true, providers: [SentencePlayer], template: `
@if (voice) {
    <button type="button" class="speak-button" [class.playing]="player.playing" [attr.aria-label]="'Nghe ' + text + (accent ? ', giọng ' + label : '')" (click)="speak()">
        <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4 4 0 0 1 0 6M18 6.500a7.500 7.500 0 0 1 0 11" /></svg>{{ label }}
    </button>
}`, styles: [':host{display:inline-flex;vertical-align:middle}'] })
export class SpeakButtonComponent implements OnInit, OnDestroy {
    readonly player = inject(SentencePlayer);
    private readonly browser = inject(BrowserVoicesService);
    private readonly permission = inject(SpeechPermissionService);
    @Input({ required: true })
    text = '';
    /** Only a voice with this accent will do; without it any English voice is fine. */
    @Input()
    accent?: 'en-GB' | 'en-US';
    @Input()
    label = '';
    voice?: SpeechSynthesisVoice;
    private destroyed = false;
    async ngOnInit() {
        // A network voice is used only when the learner has agreed to it in the speaking area.
        const voices = (await this.browser.list()).filter(voice => (voice.localService || this.permission.get('remote-voice')) && (!this.accent || voiceLocale(voice) === this.accent));
        if (!this.destroyed) this.voice = this.browser.choose(voices, null, this.accent || 'en-US');
    }
    speak() {
        if (this.player.playing) { this.player.stop(); return; }
        void this.player.play({ kind: 'voice', text: this.text, voice: this.voice! }).catch(() => this.voice = undefined);
    }
    ngOnDestroy() { this.destroyed = true; this.player.stop(); }
}
