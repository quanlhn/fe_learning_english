import { Component } from '@angular/core';
import { BaseLayoutComponent } from '../lib/components/layout/base-layout/base-layout.component';
import { Menu } from './screen.menu';
@Component({ selector: 'app-screen', standalone: true, imports: [BaseLayoutComponent], template: '<app-base-layout [menu]="menu" />' })
export class ScreenComponent {
    readonly menu = Menu;
}
