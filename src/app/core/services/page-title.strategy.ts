import { inject, Injectable } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { RouterStateSnapshot, TitleStrategy } from '@angular/router';
const SITE = 'English Practice';
@Injectable({ providedIn: 'root' })
export class PageTitleStrategy extends TitleStrategy {
    private readonly title = inject(Title);
    updateTitle(snapshot: RouterStateSnapshot) { this.set(this.buildTitle(snapshot)); }
    /** Pages call this once a record name is known, for example the open lesson. */
    set(page?: string) { this.title.setTitle(page ? `${page} – ${SITE}` : `${SITE} – Luyện tiếng Anh B1 đến C2`); }
}
