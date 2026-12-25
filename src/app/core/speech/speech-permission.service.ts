import { inject, Injectable } from '@angular/core';
import { LearnerSession } from '../auth/learner-session.service';
/** Both leave this device through the browser itself, never through our server. */
export type BrowserSharing = 'word-check' | 'remote-voice';
/** The learner's answer, kept for this account in this browser only. */
@Injectable({ providedIn: 'root' })
export class SpeechPermissionService {
    private readonly session = inject(LearnerSession);
    private readonly memory = new Map<string, boolean>();
    private key(kind: BrowserSharing) { return `speech-${kind}:${this.session.account?.id || ''}`; }
    /** undefined means the question was never answered. */
    get(kind: BrowserSharing): boolean | undefined {
        const key = this.key(kind);
        try { const saved = localStorage.getItem(key); if (saved) return saved === 'yes'; } catch { /* Private mode: this visit only. */ }
        return this.memory.get(key);
    }
    set(kind: BrowserSharing, allowed: boolean | undefined) {
        const key = this.key(kind);
        if (allowed === undefined) this.memory.delete(key); else this.memory.set(key, allowed);
        try { if (allowed === undefined) localStorage.removeItem(key); else localStorage.setItem(key, allowed ? 'yes' : 'no'); } catch { /* Kept in memory. */ }
    }
}
