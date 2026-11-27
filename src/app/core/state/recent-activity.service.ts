import { Injectable } from '@angular/core';
export interface RecentActivity {
    url: string;
    title: string;
    at: string;
}
/** Session-only navigation references, never a substitute for server history. */
@Injectable({ providedIn: 'root' })
export class RecentActivityService {
    items: RecentActivity[] = [];
    remember(url: string, title: string) { this.items = [{ url, title, at: new Date().toISOString() }, ...this.items.filter(i => i.url !== url)].slice(0, 30); }
    clear() { this.items = []; }
}
