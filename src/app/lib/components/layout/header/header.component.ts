import { Component, ElementRef, HostListener, Input, ViewChild } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { LearnerSession } from '../../../../core/auth/learner-session.service';
import { AuthManagement } from '../../../../data/management/auth-management';
import { MenuItemType } from '../../../../common/models/menu-item.type';
import { AvatarSrcPipe } from '../../learner/avatars';
@Component({ selector: 'app-header', standalone: true, imports: [RouterLink, RouterLinkActive, AvatarSrcPipe], templateUrl: './header.component.html', styleUrl: './header.component.scss' })
export class HeaderComponent {
    @Input()
    menuItems: MenuItemType[] = [];
    @Input()
    focus = false;
    @ViewChild('trigger')
    trigger?: ElementRef<HTMLButtonElement>;
    open = false;
    busy = false;
    constructor(public session: LearnerSession, private api: AuthManagement, private router: Router, private host: ElementRef<HTMLElement>) { }
    @HostListener('document:click', ['$event'])
    @HostListener('document:focusin', ['$event'])
    outside(event: Event) {
        if (this.open && !this.host.nativeElement.querySelector('.account-menu')?.contains(event.target as Node)) this.open = false;
    }
    close(restoreFocus = false) {
        if (restoreFocus && this.open) this.trigger?.nativeElement.focus();
        this.open = false;
    }
    async logout() {
        // Ask pages with unsaved work first; signing out before that would lose it.
        if (!await this.router.navigate(['/auth/login'])) return;
        this.busy = true;
        // The browser session is cleared either way, so a failed revocation must not block signing out.
        try { await this.api.logout(); } catch { /* The token still expires on the server. */ }
        finally { this.busy = false; }
    }
}
