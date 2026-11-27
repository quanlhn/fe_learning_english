import { Component, ViewChild } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { CommonModule } from '@angular/common';
import { MatMenuModule, MatMenuTrigger } from '@angular/material/menu';
import { ImageResource } from '../../../../common/constants/image_resource';

enum NotiTab {
  ALL = 'all',
  NEWS = 'news',
}

@Component({
  selector: 'app-notification-menu',
  standalone: true,
  imports: [
    TranslateModule,
    CommonModule,
  ],
  templateUrl: './notification-menu.component.html',
  styleUrl: './notification-menu.component.scss',
})
export class NotificationMenuComponent {
  icon_check_all = ImageResource.icon_check_all;
  icon_setting   = ImageResource.icon_setting;
  icon_empty   = ImageResource.icon_empty;
  
  notiTab = NotiTab.ALL;
  NotiTab = NotiTab;

  markAllAsRead() {}

  setNotiTab(tab: NotiTab) {
    this.notiTab = tab;
  }
}