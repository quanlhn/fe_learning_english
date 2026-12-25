export interface VoiceShape { seconds: number; pauses: number; /** Loudness from 0 to 1, one value for every 10 ms. */ levels: number[]; }
const STEP = 0.01, PAUSE_STEPS = 20;
/** Loudness over time without the silence around the speech; null when nobody speaks. */
export function voiceShape(samples: Float32Array, rate: number): VoiceShape | null {
    const size = Math.max(1, Math.round(rate * STEP)), levels: number[] = [];
    for (let at = 0; at + size <= samples.length; at += size) {
        let sum = 0;
        for (let i = at; i < at + size; i++) sum += samples[i] * samples[i];
        levels.push(Math.sqrt(sum / size));
    }
    const loud = [...levels].sort((a, b) => a - b)[Math.floor(levels.length * 0.95)] || 0;
    if (loud < 0.004) return null;
    const heard = (level: number) => level > loud * 0.08;
    const first = levels.findIndex(heard), last = levels.length - 1 - [...levels].reverse().findIndex(heard);
    const speech = levels.slice(first, last + 1);
    let pauses = 0, quiet = 0;
    for (const level of speech) { if (heard(level)) quiet = 0; else if (++quiet === PAUSE_STEPS) pauses++; }
    return { seconds: speech.length * STEP, pauses, levels: speech.map(level => Math.min(1, level / loud)) };
}
/** Reads one part of an audio file. Nothing is played or sent anywhere. */
export async function readVoice(audio: Blob, startMs = 0, endMs?: number): Promise<VoiceShape | null> {
    const context = new AudioContext();
    try {
        const buffer = await context.decodeAudioData(await audio.arrayBuffer()), rate = buffer.sampleRate;
        return voiceShape(buffer.getChannelData(0).slice(Math.floor(startMs / 1000 * rate), endMs === undefined ? undefined : Math.ceil(endMs / 1000 * rate)), rate);
    } finally { await context.close(); }
}
