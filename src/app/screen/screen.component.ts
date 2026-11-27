import { Component } from '@angular/core';
import { BaseLayoutComponent } from '../lib/components/layout/base-layout/base-layout.component';
import { RouterOutlet } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ImageResource } from '../common/constants/image_resource';
import { MenuItemType } from '../common/models/menu-item.type';
import { WebRoutes } from '../common/constants/enum/web-routes';
import { Menu } from './screen.menu';
import { ToastNotification } from '../lib/components/notify/toast/toast.component';

@Component({
	selector: 'app-screen',
	imports: [BaseLayoutComponent, TranslateModule, ToastNotification],
	template: `
		<app-toast></app-toast>
		<app-base-layout [menu]="menu"></app-base-layout>
	`,
})
export class ScreenComponent {
	menu = Menu

	constructor() {}
}
