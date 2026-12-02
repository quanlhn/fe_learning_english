import { Injectable } from '@angular/core';
import { Account, Authentication } from '../../common/models/learning-api.model';
import { RecentActivityService } from '../state/recent-activity.service';
export function internalDestination(value: string | null | undefined): string {
    if (!value || !/^\/(today|learn|review|play|profile|setup|admin)([/?#]|$)/.test(value) || /[\\\r\n]/.test(value))
        return '/today';
    return value;
}
@Injectable({ providedIn: 'root' })
export class LearnerSession {
    constructor(private recent: RecentActivityService) { }
    account: Account | null = null;
    private accessToken = '';
    private expiresAt = 0;
    get token(): string { return Date.now() < this.expiresAt ? this.accessToken : ''; }
    get authenticated(): boolean { return !!this.token; }
    get isAdmin(): boolean { return this.authenticated && !!this.account?.roles?.includes('ADMIN'); }
    establish(auth: Authentication): void {
        this.recent.clear();
        this.accessToken = auth.accessToken;
        this.expiresAt = Date.parse(auth.expiresAt);
        this.account = auth.account;
    }
    clear(): void { this.accessToken = ''; this.expiresAt = 0; this.account = null; this.recent.clear(); }
}
