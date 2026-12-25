import { Injectable, NgZone } from '@angular/core';

/** A component-scoped microphone lifecycle. No audio is uploaded by this service. */
@Injectable()
export class AudioRecorder {
    recording = false;
    processing = false;
    level = 0;
    elapsed = 0;
    private generation = 0;
    private stream?: MediaStream;
    private recorder?: MediaRecorder;
    private context?: AudioContext;
    private timer?: ReturnType<typeof setInterval>;
    private deadline?: ReturnType<typeof setTimeout>;
    constructor(private zone: NgZone) { }
    async start(maxSeconds: number, complete: (blob: Blob) => void, failed: () => void): Promise<void> {
        this.cancel(); const generation = this.generation;
        if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') throw new Error('Microphone unavailable');
        const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true }, video: false });
        if (generation !== this.generation) { stream.getTracks().forEach(track => track.stop()); return; }
        try {
            this.stream = stream;
            const type = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/webm'].find(mime => MediaRecorder.isTypeSupported(mime));
            const recorder = new MediaRecorder(stream, type ? { mimeType: type } : undefined);
            this.recorder = recorder; const chunks: Blob[] = [];
            recorder.ondataavailable = event => { if (event.data.size) chunks.push(event.data); };
            // Angular does not see the events of a MediaRecorder by itself, so the page would keep showing "recording".
            recorder.onerror = () => this.zone.run(() => { if (generation === this.generation) { this.cancel(); failed(); } });
            recorder.onstop = () => this.zone.run(async () => {
                if (generation !== this.generation) return;
                this.releaseMicrophone(); this.recording = false; this.processing = true;
                try {
                    const blob = await normalizeRecording(new Blob(chunks, { type: recorder.mimeType }), maxSeconds);
                    if (generation === this.generation) complete(blob);
                } catch { if (generation === this.generation) failed(); }
                finally { if (generation === this.generation) this.processing = false; }
            });
            this.context = new AudioContext(); const context = this.context; await context.resume();
            if (generation !== this.generation) { stream.getTracks().forEach(track => track.stop()); return; }
            const analyser = this.context.createAnalyser(); analyser.fftSize = 256;
            this.context.createMediaStreamSource(stream).connect(analyser);
            const values = new Float32Array(analyser.fftSize); const started = Date.now();
            this.timer = setInterval(() => {
                analyser.getFloatTimeDomainData(values); let sum = 0; for (const sample of values) sum += sample * sample;
                this.level = Math.min(1, Math.sqrt(sum / values.length) * 5); this.elapsed = (Date.now() - started) / 1000;
            }, 150);
            recorder.start(); this.recording = true;
            this.deadline = setTimeout(() => this.stop(), Math.max(250, (maxSeconds - 0.15) * 1000));
        } catch (failure) { if (generation === this.generation) this.cancel(); else stream.getTracks().forEach(track => track.stop()); throw failure; }
    }
    stop() { if (this.recorder?.state === 'recording') this.recorder.stop(); }
    cancel() {
        this.generation++; if (this.recorder) {
            this.recorder.onstop = null; this.recorder.ondataavailable = null; this.recorder.onerror = null;
            if (this.recorder.state === 'recording') this.recorder.stop();
        }
        this.recorder = undefined; this.releaseMicrophone(); this.recording = false; this.processing = false;
    }
    private releaseMicrophone() {
        clearInterval(this.timer); clearTimeout(this.deadline);
        this.stream?.getTracks().forEach(track => track.stop()); this.stream = undefined;
        if (this.context) void this.context.close().catch(() => undefined); this.context = undefined;
        this.level = 0; this.elapsed = 0;
    }
}

export async function normalizeRecording(blob: Blob, maxSeconds: number, rejectOversized = false): Promise<Blob> {
    const context = new AudioContext();
    try {
        const decoded = await context.decodeAudioData(await blob.arrayBuffer());
        if (rejectOversized && decoded.duration > maxSeconds) throw new Error(`Audio mẫu phải ngắn hơn hoặc bằng ${maxSeconds} giây.`);
        const frames = Math.min(Math.ceil(decoded.duration * 16000), maxSeconds * 16000);
        if (frames < 4000) throw new Error('Recording too short');
        const offline = new OfflineAudioContext(1, frames, 16000);
        const source = offline.createBufferSource(); source.buffer = decoded; source.connect(offline.destination); source.start();
        const normalized = await offline.startRendering(); return encodePcmWav(normalized.getChannelData(0));
    } finally { await context.close(); }
}

export function encodePcmWav(samples: Float32Array): Blob {
    const buffer = new ArrayBuffer(44 + samples.length * 2); const view = new DataView(buffer);
    const text = (offset: number, value: string) => { for (let i = 0; i < value.length; i++) view.setUint8(offset + i, value.charCodeAt(i)); };
    text(0, 'RIFF'); view.setUint32(4, buffer.byteLength - 8, true); text(8, 'WAVE'); text(12, 'fmt ');
    view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, 1, true);
    view.setUint32(24, 16000, true); view.setUint32(28, 32000, true); view.setUint16(32, 2, true); view.setUint16(34, 16, true);
    text(36, 'data'); view.setUint32(40, samples.length * 2, true);
    for (let i = 0; i < samples.length; i++) { const sample = Math.max(-1, Math.min(1, samples[i])); view.setInt16(44 + i * 2, sample < 0 ? sample * 32768 : sample * 32767, true); }
    return new Blob([buffer], { type: 'audio/wav' });
}
