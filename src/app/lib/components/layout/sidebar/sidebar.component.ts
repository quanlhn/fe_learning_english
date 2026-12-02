import { Component, Input } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { MenuItemType } from '../../../../common/models/menu-item.type';
import { LearnerSession } from '../../../../core/auth/learner-session.service';
@Component({ selector: 'app-sidebar', standalone: true, imports: [RouterLink, RouterLinkActive], templateUrl: './sidebar.component.html', styleUrl: './sidebar.component.scss' })
export class SidebarComponent {
    constructor(public session: LearnerSession) { }
    @Input()
    menuItems: MenuItemType[] = [];
}
