import { Injectable } from '@angular/core';
import { ParamMap } from '@angular/router';
import { Area, Level } from '../../common/models/learning-api.model';
export interface RecentActivity {
    url: string;
    title: string;
    at: string;
}
/** Session-only navigation references, never a substitute for server history. */
@Injectable({ providedIn: 'root' })
export class RecentActivityService {
    items: RecentActivity[] = [];
    /** Last filters of the lesson list, so leaving a lesson returns to the same place. */
    catalogParams: Record<string, string | number | null> = {};
    /** The skill to show when the address names none, as with the main menu link. */
    area(params: ParamMap): string { return params.get('area') || String(this.catalogParams['area'] || 'VOCABULARY'); }
    /** Where "back" leads from a lesson: the list it was opened from, or its own skill when it was opened elsewhere or after a reload. */
    listParams(area: Area, level: Level): Record<string, string | number | null> {
        if (this.catalogParams['area'] !== area) this.catalogParams = { area, level: area === 'VOCABULARY' ? null : level };
        return this.catalogParams;
    }
    remember(url: string, title: string) { this.items = [{ url, title, at: new Date().toISOString() }, ...this.items.filter(i => i.url !== url)].slice(0, 30); }
    clear() { this.items = []; this.catalogParams = {}; }
}
