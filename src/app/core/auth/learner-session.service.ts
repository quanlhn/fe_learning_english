import { DOCUMENT } from '@angular/common';
import { Inject, Injectable } from '@angular/core';
import { Account, Authentication } from '../../common/models/learning-api.model';
import { RecentActivityService } from '../state/recent-activity.service';

export const LEARNER_SESSION_KEY = 'learning-english.session.v1';
export function internalDestination(value: string | null | undefined): string {
    if (!value || !/^\/(today|learn|review|play|profile|setup|admin)([/?#]|$)/.test(value) || /[\\\r\n]/.test(value))
        return '/today';
    return value;
}
function validAccount(value: unknown): value is Account {
    if (!value || typeof value !== 'object') return false;
    const account = value as Account;
    const levels = ['B1', 'B2', 'C1', 'C2'];
    const areas = ['VOCABULARY', 'GRAMMAR', 'PRONUNCIATION', 'READING', 'LISTENING'];
    const validLevels = (map: unknown) => !!map && typeof map === 'object' && !Array.isArray(map)
        && Object.entries(map).every(([key, level]) => areas.includes(key) && levels.includes(level as string));
    return typeof account.id === 'string' && !!account.id && typeof account.email === 'string' && !!account.email
        && typeof account.levelConfigured === 'boolean'
        && (account.defaultLevel === null || levels.includes(account.defaultLevel))
        && validLevels(account.areaLevels) && validLevels(account.effectiveLevels)
        && (account.roles === undefined || (Array.isArray(account.roles) && account.roles.every(role => ['LEARNER', 'ADMIN'].includes(role))));
}
@Injectable({ providedIn: 'root' })
export class LearnerSession {
    private currentAccount: Account | null = null;
    private accessToken = '';
    private expiresAt = 0;
    /** True when the last session ended by expiry or revocation instead of a logout; the login page explains it. */
    expired = false;
    constructor(private recent: RecentActivityService, @Inject(DOCUMENT) private document: Document) { this.restore(); }
    get account(): Account | null { return this.currentAccount; }
    set account(value: Account | null) { this.currentAccount = value; this.persist(); }
    get token(): string {
        if (this.accessToken && Date.now() >= this.expiresAt) this.clear(true);
        return this.accessToken;
    }
    get authenticated(): boolean { return !!this.token; }
    get isAdmin(): boolean { return this.authenticated && !!this.account?.roles?.includes('ADMIN'); }
    establish(auth: Authentication): void {
        this.clear();
        const expiresAt = Date.parse(auth.expiresAt);
        if (!auth.accessToken || !Number.isFinite(expiresAt) || expiresAt <= Date.now() || !validAccount(auth.account)) return;
        this.accessToken = auth.accessToken;
        this.expiresAt = expiresAt;
        this.currentAccount = auth.account;
        this.persist();
    }
    clear(expired = false): void {
        this.expired = expired;
        this.accessToken = ''; this.expiresAt = 0; this.currentAccount = null; this.recent.clear();
        try { this.document.defaultView?.localStorage.removeItem(LEARNER_SESSION_KEY); } catch { /* Storage can be disabled. */ }
    }
    private persist(): void {
        try {
            const storage = this.document.defaultView?.localStorage;
            if (this.accessToken && this.currentAccount && this.expiresAt > Date.now()) {
                storage?.setItem(LEARNER_SESSION_KEY, JSON.stringify({ accessToken: this.accessToken, expiresAt: this.expiresAt, account: this.currentAccount }));
            } else storage?.removeItem(LEARNER_SESSION_KEY);
        } catch { /* Keep the current in-memory session usable when storage is unavailable. */ }
    }
    private restore(): void {
        try {
            const raw = this.document.defaultView?.localStorage.getItem(LEARNER_SESSION_KEY);
            if (!raw) return;
            const saved = JSON.parse(raw);
            if (!saved || typeof saved.accessToken !== 'string' || !saved.accessToken.trim()
                || typeof saved.expiresAt !== 'number' || !Number.isFinite(saved.expiresAt)
                || saved.expiresAt <= Date.now() || !validAccount(saved.account)) { this.clear(typeof saved?.expiresAt === 'number' && saved.expiresAt <= Date.now()); return; }
            this.accessToken = saved.accessToken;
            this.expiresAt = saved.expiresAt;
            this.currentAccount = saved.account;
        } catch { this.clear(); }
    }
}
