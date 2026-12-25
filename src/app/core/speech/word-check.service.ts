import { Injectable, NgZone } from '@angular/core';
/** recording: the browser listens to the finished recording. again: it can only listen to the microphone, so the learner reads once more. */
export type WordCheckWay = 'recording' | 'again' | null;
export type WordCheckProblem = 'microphone' | 'service' | 'offline' | 'language' | 'silence' | 'cancelled';
export class WordCheckFailure extends Error { constructor(readonly problem: WordCheckProblem) { super(problem); } }
interface Recognition extends EventTarget {
    lang: string; continuous: boolean; interimResults: boolean; maxAlternatives: number; processLocally?: boolean;
    onstart: (() => void) | null; onend: (() => void) | null; onerror: ((event: { error: string }) => void) | null;
    onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
    start(track?: MediaStreamTrack): void; stop(): void; abort(): void;
}
interface LanguagePack { langs: string[]; processLocally: boolean; }
interface RecognitionType { new(): Recognition; available?(options: LanguagePack): Promise<string>; install?(options: LanguagePack): Promise<boolean>; }
/** missing: the browser can download the English pack when the learner asks for it. none: it cannot listen on this device. */
export type PackState = 'ready' | 'missing' | 'none';
interface Brands { mobile: boolean; brands: { brand: string; version: string }[]; }
const PROBLEMS: Record<string, WordCheckProblem> = { 'not-allowed': 'microphone', 'audio-capture': 'microphone', 'service-not-allowed': 'service', network: 'offline', 'language-not-supported': 'language', 'no-speech': 'silence', aborted: 'cancelled' };
/** Silence after the recording lets the recogniser finish the last word. */
const TAIL_MS = 500, EXTRA_MS = 8000;

/** Lets the browser guess which words were said. It gives words only, never a score. Callers ask for consent before a remote check. */
@Injectable()
export class WordCheckService {
    readonly way: WordCheckWay;
    checking = false;
    private stopCurrent?: () => void;
    constructor(private zone: NgZone) { this.way = this.type() ? readsRecordings() ? 'recording' : 'again' : null; }
    private type(): RecognitionType | undefined {
        const scope = window as unknown as Record<string, RecognitionType | undefined>;
        return scope['SpeechRecognition'] || scope['webkitSpeechRecognition'];
    }
    /** Whether the language pack is already on this device. Asking never downloads one. */
    async pack(locale: string): Promise<PackState> {
        const Type = this.type();
        try {
            const state = await Type?.available?.({ langs: [locale], processLocally: true });
            return state === 'available' ? 'ready' : (state === 'downloadable' || state === 'downloading') && Type?.install ? 'missing' : 'none';
        } catch { return 'none'; }
    }
    /** Downloads the language pack through the browser. Call it only when the learner pressed the button for it. */
    async install(locale: string): Promise<boolean> {
        try { return !!await this.type()?.install?.({ langs: [locale], processLocally: true }); } catch { return false; }
    }
    /** Resolves with the browser's guesses. A failed local check never turns into a remote one. */
    async check(options: { locale: string; local: boolean; recording?: Blob; seconds: number }): Promise<string[]> {
        const Type = this.type();
        if (!Type || !this.way || this.way === 'recording' && !options.recording) throw new WordCheckFailure('service');
        this.stop(); this.checking = true;
        let context: AudioContext | undefined, cancelled = false;
        this.stopCurrent = () => { cancelled = true; };
        try {
            let track: MediaStreamTrack | undefined, voice: AudioBufferSourceNode | undefined;
            if (this.way === 'recording') {
                context = new AudioContext(); await context.resume();
                voice = context.createBufferSource(); voice.buffer = await context.decodeAudioData(await options.recording!.arrayBuffer());
                // Not connected to the speakers: only the recogniser hears it.
                const output = context.createMediaStreamDestination(); voice.connect(output); track = output.stream.getAudioTracks()[0];
            }
            if (cancelled) throw new WordCheckFailure('cancelled');
            return await this.listen(new Type(), options, track, voice);
        } catch (error) {
            throw error instanceof WordCheckFailure ? error : new WordCheckFailure('service');
        } finally {
            void context?.close().catch(() => undefined);
            if (!cancelled) { this.checking = false; this.stopCurrent = undefined; }
        }
    }
    private listen(recognition: Recognition, options: { locale: string; local: boolean; seconds: number }, track?: MediaStreamTrack, voice?: AudioBufferSourceNode): Promise<string[]> {
        return new Promise((resolve, reject) => {
            const guesses: string[] = []; let problem: WordCheckProblem | undefined, tail: ReturnType<typeof setTimeout> | undefined;
            const finish = () => this.zone.run(() => {
                clearTimeout(deadline); clearTimeout(tail);
                recognition.onstart = recognition.onend = recognition.onerror = recognition.onresult = null;
                if (voice) { voice.onended = null; try { voice.stop(); } catch { /* It never started. */ } }
                if (guesses.length && problem !== 'cancelled') resolve(guesses); else reject(new WordCheckFailure(problem || 'silence'));
            });
            const deadline = setTimeout(() => { problem = 'silence'; recognition.abort(); finish(); }, options.seconds * 1000 + EXTRA_MS);
            const cancel = this.stopCurrent;
            this.stopCurrent = () => { cancel?.(); this.checking = false; problem = 'cancelled'; recognition.abort(); finish(); };
            recognition.lang = options.locale; recognition.continuous = false; recognition.interimResults = false; recognition.maxAlternatives = 5;
            if (options.local) recognition.processLocally = true;
            recognition.onresult = event => {
                // Several results are parts of one sentence; each rank of guesses is joined into one text.
                const parts = Array.from(event.results, result => Array.from(result, item => item.transcript));
                guesses.splice(0, guesses.length, ...Array.from({ length: Math.max(0, ...parts.map(part => part.length)) }, (_, rank) => parts.map(part => part[rank] ?? part[0]).join(' ').trim()).filter(Boolean));
            };
            recognition.onerror = event => { problem ??= PROBLEMS[event.error] || 'service'; };
            recognition.onend = finish;
            recognition.onstart = () => voice?.start();
            if (voice) voice.onended = () => { tail = setTimeout(() => recognition.stop(), TAIL_MS); };
            try { if (track) recognition.start(track); else recognition.start(); } catch { problem = 'service'; finish(); }
        });
    }
    stop() { const stop = this.stopCurrent; this.stopCurrent = undefined; stop?.(); this.checking = false; }
}
/** Older browsers ignore the track and open the microphone instead, so the version decides; starting one to find out is not safe. */
function readsRecordings(): boolean {
    const data = (navigator as Navigator & { userAgentData?: Brands }).userAgentData;
    return !!data && !data.mobile && data.brands.some(item => item.brand === 'Chromium' && Number(item.version) >= 135);
}
