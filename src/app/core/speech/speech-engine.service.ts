import { inject, Injectable } from '@angular/core';
import { LearnerSession } from '../auth/learner-session.service';
export type SpeechEngine = 'azure' | 'device';
/** Who checks a recording: Azure through our server, or this device. The choice is kept for this account in this browser. */
@Injectable({ providedIn: 'root' })
export class SpeechEngineService {
    private readonly session = inject(LearnerSession);
    private readonly memory = new Map<string, SpeechEngine>();
    private pausedUntil = 0;
    private get key() { return `speech-engine:${this.session.account?.id || ''}`; }
    get choice(): SpeechEngine {
        try { const saved = localStorage.getItem(this.key); if (saved) return saved === 'device' ? 'device' : 'azure'; } catch { /* Private mode: this visit only. */ }
        return this.memory.get(this.key) || 'azure';
    }
    /** What to use now: Azure is left alone for a while after it failed, so each sentence does not wait for it again. */
    get current(): SpeechEngine { return this.paused ? 'device' : this.choice; }
    get paused() { return this.choice === 'azure' && Date.now() < this.pausedUntil; }
    /** Choosing by hand also ends the pause. */
    choose(engine: SpeechEngine) {
        this.pausedUntil = 0; this.memory.set(this.key, engine);
        try { localStorage.setItem(this.key, engine); } catch { /* Kept in memory. */ }
    }
    pauseAzure(ms: number) { this.pausedUntil = Date.now() + ms; }
}
