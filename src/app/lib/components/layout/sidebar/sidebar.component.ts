import {
	AfterViewInit,
	Component,
	CUSTOM_ELEMENTS_SCHEMA,
	ElementRef,
	HostListener,
	inject,
	Input,
	OnInit,
	Renderer2,
} from '@angular/core';
import { SimplebarAngularModule } from 'simplebar-angular';
import { MenuItemType } from '../../../../common/models/menu-item.type';
import { NavigationEnd, Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { NgbCollapse, NgbCollapseModule } from '@ng-bootstrap/ng-bootstrap';
import { basePath } from '../../../../common/constants/base-path';
import {
	findAllParent,
	findMenuItem,
} from '../../../../common/utils/menu.helper';
import { TranslateModule } from '@ngx-translate/core';
import { ImageResource } from '../../../../common/constants/image_resource';
import { MenuIconComponent } from './sidebar.icon';
import { WebRoutes } from '../../../../common/constants/enum/web-routes';
import { ToastNotification } from '../../notify/toast/toast.component';

@Component({
	selector: 'app-sidebar',
  standalone: true,
	imports: [
		SimplebarAngularModule,
		RouterModule,
		CommonModule,
		NgbCollapseModule,
		TranslateModule,
		MenuIconComponent,
	],
	templateUrl: './sidebar.component.html',
	styleUrls: ['./sidebar.component.scss'],
	styles: ``,
	schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class SidebarComponent implements OnInit, AfterViewInit {
	@Input() menuItems: MenuItemType[] = [];
	activeMenuItems: string[] = [];
	router = inject(Router);
	trimmedURL = this.router.url?.replaceAll(
		basePath !== '' ? basePath + '/' : '',
		'/',
	);
	isSidebarVisible = true;

	compacted_menu = ImageResource.compacted_menu
	expand_menu = ImageResource.expand_menu

	constructor(
		private renderer: Renderer2,
		private el: ElementRef,
	) {
		this.router.events.forEach((event) => {
			if (event instanceof NavigationEnd) {
				this.trimmedURL = this.router.url?.replaceAll(
					basePath !== '' ? basePath + '/' : '',
					'/',
				);
				this._activateMenu();
			}
		});
	}
	ngOnInit(): void {
		this.updateOnWindowResize();
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this._activateMenu();
		});
	}

	getFeatherIcon(icon: string): string {
		const icons = window['feather'].icons as Record<string, any>;
		return icons[icon]?.toSvg() || '';
	}

	hasSubmenu(menu: MenuItemType): boolean {
		return menu.children ? true : false;
	}

	_activateMenu(): void {
		const div = this.el.nativeElement.querySelector('.app-sidebar-menu');
		let matchingMenuItem: any = null;

		if (div) {
			const items = div.getElementsByClassName('nav-link-ref');
			for (let i = 0; i < items.length; ++i) {
				if (
					this.trimmedURL === items[i].pathname ||
					(this.trimmedURL.startsWith('/invoice/') &&
						items[i].pathname === '/invoice/RB6985') ||
					(this.trimmedURL.startsWith('/ecommerce/product/') &&
						items[i].pathname === '/ecommerce/product/1')
				) {
					matchingMenuItem = items[i];
					break;
				}
			}
			if (matchingMenuItem) {
				const mid = matchingMenuItem.getAttribute('aria-controls');
				const activeMt = findMenuItem(this.menuItems, mid);

				if (activeMt) {
					const matchingObjs = [
						activeMt['key'],
						...findAllParent(this.menuItems, activeMt),
					];

					this.activeMenuItems = matchingObjs;
					this.menuItems.forEach((menu: MenuItemType) => {
						menu.collapsed = !matchingObjs.includes(menu.key!);
					});
				}
			}
		}
	}

	/**
	 * toggles open menu
	 * @param menuItem clicked menuitem
	 * @param collapse collpase instance
	 */
	toggleMenuItem(menuItem: MenuItemType): void {
		let openMenuItems: string[];
		if (!menuItem.collapsed) {
			openMenuItems = [
				menuItem['key'],
				...findAllParent(this.menuItems, menuItem),
			];
			this.menuItems.forEach((menu: MenuItemType) => {
				if (!openMenuItems.includes(menu.key!)) {
					menu.collapsed = true;
				} 
			});
		}

		console.log(menuItem.url)
		if (Object.values(WebRoutes).includes((menuItem.url ?? '').slice(1) as WebRoutes)) {
			this.router.navigate([menuItem.url]);
		} else {
			ToastNotification.error('Tính năng đang được xử lý')
		}
	}

	onToggleSidebar() {
		this.isSidebarVisible = !this.isSidebarVisible;
		this.updateBodyAttribute();
	}

	updateBodyAttribute() {
		const body = this.el.nativeElement.ownerDocument.body;
		if (this.isSidebarVisible) {
			this.renderer.setAttribute(body, 'data-sidebar', 'default');
		} else {
			// this.renderer.setAttribute(body, 'data-sidebar', 'hidden');
			this.renderer.setAttribute(body, 'data-sidebar', 'collapsed');
		}
	}
	@HostListener('window:resize', ['$event'])
	onResize(event: Event) {
		this.updateOnWindowResize();
	}

	updateOnWindowResize() {
		const body = document.body;
		if (window.innerWidth < 1040) {
			// this.renderer.setAttribute(body, 'data-sidebar', 'hidden');
			this.renderer.setAttribute(body, 'data-sidebar', 'collapsed');
		} else {
			this.renderer.setAttribute(body, 'data-sidebar', 'default');
		}
	}
}
