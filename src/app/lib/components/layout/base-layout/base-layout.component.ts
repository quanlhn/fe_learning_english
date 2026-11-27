import { AfterViewInit, Component, Input } from '@angular/core';
import { HeaderComponent } from '../header/header.component';
import feather from 'feather-icons'
import { SidebarComponent } from '../sidebar/sidebar.component';
import { RouterModule } from '@angular/router';
import { MenuItemType } from '../../../../common/models/menu-item.type';

@Component({
	selector: 'app-base-layout',
	imports: [
		HeaderComponent, SidebarComponent, RouterModule
	],
	providers: [],
	templateUrl: './base-layout.component.html',
	styleUrl: './base-layout.component.scss',
})
export class BaseLayoutComponent implements AfterViewInit {
	@Input() menu: MenuItemType[] = [];
  ngAfterViewInit() {
    feather.replace()
  }
}
