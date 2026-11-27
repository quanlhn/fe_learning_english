import { Component, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { CacheService } from './core/services/cache.service';
import { language } from './common/constants/enum/key_language';

@Component({
	selector: 'app-root',
	standalone: false,
	template: `<router-outlet></router-outlet>`,
})
export class ApplicationComponent implements OnInit {
	constructor(
		private translate: TranslateService,
		private cacheService: CacheService,
	) {}

	async ngOnInit() {
    this.initLang()
    // this.getSWversion();
  }

  initLang() {
    let lang = this.cacheService.getCache(language.CURRENT_LANG_KEY);
    if (lang) {
      this.translate.setDefaultLang(lang);
    } else {
      this.translate.setDefaultLang('vi');
    }
  }

}
