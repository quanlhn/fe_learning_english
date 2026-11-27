import { CommonModule, DOCUMENT, Location } from '@angular/common';
import {
	AfterViewInit,
	Component,
	CUSTOM_ELEMENTS_SCHEMA,
	ElementRef,
	HostListener,
	Inject,
	OnDestroy,
	OnInit,
	Renderer2,
	ViewChild,
} from '@angular/core';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { NgbDropdownModule } from '@ng-bootstrap/ng-bootstrap';
import * as feather from 'feather-icons';
import { SimplebarAngularModule } from 'simplebar-angular';
import { BreadcrumbComponent } from '../../../ui/breadcrumb/breadcrumb.component';
import { DropdownComponent } from '../../../ui/dropdown/dropdown.component';
import { AuthManagement } from '../../../../data/management/auth-management';
import { AuthService } from '../../../../data/services/auth/auth.service';
import { WebRoutes } from '../../../../common/constants/enum/web-routes';
import { CacheService } from '../../../../core/services/cache.service';
import { ImageResource } from '../../../../common/constants/image_resource';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { filter, Subject, take, takeUntil } from 'rxjs';
import { language } from '../../../../common/constants/enum/key_language';
import { AvatarComponent } from '../../avatar/avatar.component';
import { NotificationMenuComponent } from '../notification-menu/notification-menu.component';

@Component({
	selector: 'app-header',
	imports: [
		CommonModule,
		NgbDropdownModule,
		SimplebarAngularModule,
		RouterLink,
		DropdownComponent,
		TranslateModule,
		AvatarComponent,
		NotificationMenuComponent,
	],
	providers: [AuthManagement, AuthService],
	templateUrl: './header.component.html',
	styleUrl: './header.component.scss',
})
export class HeaderComponent implements OnInit, AfterViewInit, OnDestroy {
	account_setting = ImageResource.account_setting;
	change_password = ImageResource.change_password;
	icon_lang_vn = ImageResource.icon_lang_vn;
	icon_lang_en = ImageResource.icon_lang_en;
	icon_empty = ImageResource.icon_empty;
	icon_log_out = ImageResource.icon_log_out;
	icon_more_header = ImageResource.icon_more_header;
	icon_about_round_outline = ImageResource.icon_about_round_outline;
	logo = ImageResource.logo;
	icon_search_header = ImageResource.icon_search_header;
	icon_drop_down = ImageResource.icon_drop_down;

	currentLang = 'vi';
	currentLangIcon = '';
	isFullscreen: boolean = false;
	username: string = '';

	triggerLanguage$: Subject<void> = new Subject();
	languageOpen = false;

	breadcrumbTitle = '';
	breadcrumbSubtitle = '';

	@ViewChild('searchInput') searchInput!: ElementRef<HTMLInputElement>;

	private destroy$ = new Subject<void>();

	constructor(
		private renderer: Renderer2,
		private el: ElementRef,
		private authManagement: AuthManagement,
		private router: Router,
		private location: Location,
		private cacheService: CacheService,
		private translate: TranslateService,
		@Inject(DOCUMENT) private document: any,
	) {}

	elem: any;

	ngOnInit() {
		this.elem = document.documentElement;
		this.username = this.cacheService.getUsername();
		this.initLang();
	}

	ngAfterViewInit(): void {
		this.getBreadcrumb();

		this.translate.onTranslationChange
			.pipe(takeUntil(this.destroy$))
			.subscribe(() => {
				this.updateBreadcrumb(this.router.url);
			});
	}

	ngOnDestroy() {
		this.destroy$.next();
		this.destroy$.complete();
	}

	initLang() {
		this.currentLang = this.cacheService.getCurrentLang() ?? 'vi';
		this.currentLangIcon =
			this.currentLang === 'en' ? this.icon_lang_en : this.icon_lang_vn;
	}

	async getBreadcrumb() {
		await this.updateBreadcrumb(this.router.url);

		this.translate.onLangChange
			.pipe(takeUntil(this.destroy$))
			.subscribe(async () => {
				await this.updateBreadcrumb(this.router.url);
			});

		this.router.events
			.pipe(filter((event) => event instanceof NavigationEnd))
			.subscribe(async (event: NavigationEnd) => {
				await this.updateBreadcrumb(event.urlAfterRedirects);
			});
	}

	async logOut() {
		try {
			await this.authManagement.logOut();
			this.router.navigate([WebRoutes.Auth, WebRoutes.Login]);
		} catch (error) {
			console.log(error);
		}
	}

	toAccountManagement() {
		this.router.navigate([WebRoutes.Dashboard]);
	}

	changeLanguage(lang: string) {
		this.currentLang = lang;
		this.currentLangIcon =
			lang === 'en' ? ImageResource.icon_lang_en : ImageResource.icon_lang_vn;
		this.translate.setDefaultLang(lang);
		this.translate.use(lang);
		this.cacheService.saveCache(language.CURRENT_LANG_KEY, lang);
		this.triggerLanguage$.next();
	}

	async updateBreadcrumb(url: string) {
		if (url.startsWith('/')) url = url.substring(1);
		const parts = url.split('/');

		this.breadcrumbTitle = await this.waitForTranslation(
			'tabs.' + parts[0].replace('-', '_'),
		);

		if (parts.length > 1) {
			this.breadcrumbSubtitle = await this.waitForTranslation(
				'tabs.' + parts[1].replace('-', '_'),
			);
		}
	}

	private async waitForTranslation(key: string): Promise<string> {
		11872;
		// Nếu đã load rồi thì trả ngay
		if (this.translate.instant(key) !== key) {
			return this.translate.instant(key);
		}

		// Chờ onLangChange hoặc onTranslationChange
		return new Promise((resolve) => {
			const sub = this.translate.onTranslationChange
				.pipe(take(1))
				.subscribe(() => {
					resolve(this.translate.instant(key));
				});
			// fallback timeout nếu có lỗi
			setTimeout(() => resolve(this.translate.instant(key)), 800);
		});
	}

	changeAvatar(event: any) {}

	toggleSearchInput() {
    if (this.searchInput.nativeElement.classList.contains('hidden')) {
      this.searchInput.nativeElement.classList.remove('hidden')
      this.searchInput.nativeElement.focus()
    } else {
      if (this.searchInput.nativeElement.value !== '') {
        this.onSearch()
      }
    }
  }

  onBlurSearch() {
    setTimeout(() => {
      this.searchInput.nativeElement.classList.add('hidden')
    }, 150)
    // if (this.searchInput.nativeElement.value === '') {
    // }
  }

	onSearch() {}
}
