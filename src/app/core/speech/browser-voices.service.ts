import { Injectable } from '@angular/core';
/** English voices of this browser. Local ones stay on the device; the others send the text to the browser's own service. */
@Injectable({ providedIn: 'root' })
export class BrowserVoicesService {
    private loading?: Promise<SpeechSynthesisVoice[]>;
    /** Some browsers fill the list a moment after the page opens. */
    list(): Promise<SpeechSynthesisVoice[]> {
        const synth = typeof speechSynthesis === 'undefined' ? undefined : speechSynthesis;
        if (!synth) return Promise.resolve([]);
        const english = () => synth.getVoices().filter(voice => /^en([-_]|$)/i.test(voice.lang)).sort((a, b) => Number(b.localService) - Number(a.localService));
        if (english().length) return Promise.resolve(english());
        return this.loading ??= new Promise<SpeechSynthesisVoice[]>(resolve => {
            const done = () => { clearTimeout(timer); synth.removeEventListener('voiceschanged', check); this.loading = undefined; resolve(english()); };
            const check = () => { if (english().length) done(); };
            const timer = setTimeout(done, 2500);
            synth.addEventListener('voiceschanged', check);
        });
    }
    /** The saved voice when this device has it, otherwise a local voice of the same accent. */
    choose(voices: SpeechSynthesisVoice[], name: string | null, locale: string): SpeechSynthesisVoice | undefined {
        const accent = (voice: SpeechSynthesisVoice) => voiceLocale(voice) === locale;
        return voices.find(voice => voice.name === name) || voices.find(voice => voice.localService && accent(voice)) || voices.find(voice => voice.localService) || voices.find(accent) || voices[0];
    }
}
export function voiceLocale(voice: SpeechSynthesisVoice): 'en-US' | 'en-GB' { return /^en[-_]GB/i.test(voice.lang) ? 'en-GB' : 'en-US'; }
