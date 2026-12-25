import { Injectable, NgZone } from '@angular/core';
export type PlaySource = { kind: 'file'; url: string; startMs?: number; endMs?: number } | { kind: 'voice'; text: string; voice: SpeechSynthesisVoice };
/** One voice at a time: a part of an audio file, or a sentence read by the browser. Provide it in the page that uses it. */
@Injectable()
export class SentencePlayer {
    playing = false;
    private stopCurrent?: () => void;
    constructor(private zone: NgZone) { }
    /** Resolves to true at the end, to false when stopped. Rejects when nothing can be heard. */
    play(source: PlaySource, rate = 1): Promise<boolean> {
        this.stop(); this.playing = true;
        return new Promise<boolean>((resolve, reject) => {
            let settled = false;
            const finish = (result: boolean | Error) => this.zone.run(() => {
                if (settled) return;
                settled = true; release();
                if (this.stopCurrent === cancel) { this.stopCurrent = undefined; this.playing = false; }
                if (result instanceof Error) reject(result); else resolve(result);
            });
            const cancel = () => finish(false);
            const release = source.kind === 'file' ? this.file(source, rate, finish) : this.voice(source, rate, finish);
            this.stopCurrent = cancel;
        });
    }
    stop() { this.stopCurrent?.(); }
    private file(source: Extract<PlaySource, { kind: 'file' }>, rate: number, finish: (result: boolean | Error) => void): () => void {
        const audio = new Audio(source.url), end = source.endMs === undefined ? Infinity : source.endMs / 1000;
        audio.playbackRate = rate; audio.currentTime = (source.startMs || 0) / 1000;
        audio.onended = () => finish(true); audio.onerror = () => finish(new Error('Audio unavailable'));
        // timeupdate comes only four times a second, late enough to let the next sentence begin.
        const timer = this.zone.runOutsideAngular(() => setInterval(() => { if (audio.currentTime >= end) finish(true); }, 20));
        audio.play().catch(() => finish(new Error('Audio unavailable')));
        return () => { clearInterval(timer); audio.onended = audio.onerror = null; audio.pause(); };
    }
    private voice(source: Extract<PlaySource, { kind: 'voice' }>, rate: number, finish: (result: boolean | Error) => void): () => void {
        const speech = new SpeechSynthesisUtterance(source.text);
        speech.voice = source.voice; speech.lang = source.voice.lang; speech.rate = rate;
        speech.onend = () => finish(true); speech.onerror = () => finish(new Error('Voice unavailable'));
        // A voice that never starts would leave the button stuck.
        const timer = setTimeout(() => finish(new Error('Voice unavailable')), 6000);
        speech.onstart = () => clearTimeout(timer);
        speechSynthesis.cancel(); speechSynthesis.speak(speech);
        return () => { clearTimeout(timer); speech.onend = speech.onerror = speech.onstart = null; speechSynthesis.cancel(); };
    }
}
