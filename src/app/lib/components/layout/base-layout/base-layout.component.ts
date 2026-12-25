import { Component, DestroyRef, ElementRef, inject, Input, ViewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { HeaderComponent } from '../header/header.component';
import { NavIconComponent } from '../nav-icon.component';
import { MenuItemType } from '../../../../common/models/menu-item.type';
@Component({ selector: 'app-base-layout', standalone: true, imports: [HeaderComponent, NavIconComponent, RouterLink, RouterLinkActive, RouterOutlet], templateUrl: './base-layout.component.html', styleUrl: './base-layout.component.scss' })
export class BaseLayoutComponent {
    private readonly router = inject(Router);
    private readonly route = inject(ActivatedRoute);
    @Input()
    menu: MenuItemType[] = [];
    @ViewChild('main')
    main?: ElementRef<HTMLElement>;
    /** The first level choice leads nowhere else yet, and a wrong tap during a timed match costs a question: both hide the site navigation. */
    focus = false;
    private path = '';
    constructor() {
        this.update(false);
        this.router.events.pipe(filter(event => event instanceof NavigationEnd), takeUntilDestroyed(inject(DestroyRef))).subscribe(() => this.update(true));
    }
    skip(event: Event) { event.preventDefault(); this.main?.nativeElement.focus(); }
    private update(moveFocus: boolean) {
        let route = this.route.snapshot;
        while (route.firstChild) route = route.firstChild;
        this.focus = !!route.data['focus'];
        const path = this.router.url.split(/[?#]/)[0];
        // Changing filters only rewrites the query string and must not move keyboard focus.
        if (moveFocus && this.path && path !== this.path) this.main?.nativeElement.focus({ preventScroll: true });
        this.path = path;
    }
}
