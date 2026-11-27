import { Component, Input } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { HeaderComponent } from '../header/header.component';
import { SidebarComponent } from '../sidebar/sidebar.component';
import { MenuItemType } from '../../../../common/models/menu-item.type';
@Component({ selector: 'app-base-layout', standalone: true, imports: [HeaderComponent, SidebarComponent, RouterOutlet], templateUrl: './base-layout.component.html', styleUrl: './base-layout.component.scss' })
export class BaseLayoutComponent {
    @Input()
    menu: MenuItemType[] = [];
}
