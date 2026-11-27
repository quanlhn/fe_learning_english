import { Component, OnInit } from '@angular/core';
import { CacheService } from '../../../core/services/cache.service';
import { FormGroup } from '@angular/forms';
import { language } from '../../../common/constants/enum/key_language';
import { ImageResource } from '../../../common/constants/image_resource';
import { CommonModule, Location } from '@angular/common';
import { OtpFormComponent } from '../../../lib/components/otp-form/otp-form.component';
import { EncryptionService } from '../../../core/services/encryption.service';
import { AuthManagement } from '../../../data/management/auth-management';
import { AuthService } from '../../../data/services/auth/auth.service';
import { TranslateService } from '@ngx-translate/core';
import { WebRoutes } from '../../../common/constants/enum/web-routes';
import { Router } from '@angular/router';
import { SignupFormComponent } from "./signup-form/signup-form.component";

@Component({
	selector: 'app-signup',
	imports: [CommonModule, OtpFormComponent, SignupFormComponent],
	providers: [AuthManagement, AuthService, EncryptionService],
	templateUrl: './signup.component.html',
	styleUrl: './signup.component.scss',
})
export class SignupComponent implements OnInit {
	registerForm!: FormGroup;
	error: any;

	icon_logo = ImageResource.logo;
	icon_lang_vn = ImageResource.icon_lang_vn;
	icon_lang_en = ImageResource.icon_lang_en;

	ownerId = '';
	isOtp: boolean = false;
	otpToken: string = '';
	isUserInfoSubmitted: boolean = false;
	isOtpSubmitted: boolean = false;
	current_lang_icon: string = '';
	current_lang: string = '';
	dateNow = Date.now();
	isPasswordVisible = false;
	isConfirmPasswordVisible = false;
  otpTimerTrigger = false; 
	private pwdKey: string = '';
  email = ''
  phoneNumber = ''
  isSubmitting = false

	constructor(
		private cacheService: CacheService,
		private translate: TranslateService,
    private router: Router,
		private location: Location,
	) {}

	ngOnInit(): void {
		this.initLang();
		this.cacheService.clear();
	}

	initLang() {
		let lang = this.cacheService.getCache(language.CURRENT_LANG_KEY);
		if (lang == 'vi') {
			this.current_lang = 'vi';
			this.current_lang_icon = this.icon_lang_vn;
		} else if (lang == 'en') {
			this.current_lang = 'en';
			this.current_lang_icon = this.icon_lang_en;
		} else {
			this.current_lang = 'en';
			this.current_lang_icon = this.icon_lang_vn;
		}
	}

	changeLanguage(lang: any) {
		if (lang == 'vi') {
			this.translate.setDefaultLang('vi');
			this.translate.use('vi');
			this.current_lang = 'vi';
			this.current_lang_icon = this.icon_lang_vn;
			this.cacheService.saveCache(language.CURRENT_LANG_KEY, 'vi');
		} else if (lang == 'en') {
			this.translate.setDefaultLang('en');
			this.translate.use('en');
			this.current_lang = 'en';
			this.current_lang_icon = this.icon_lang_en;
			this.cacheService.saveCache(language.CURRENT_LANG_KEY, 'en');
		}
	}

  // ─── Signup form handle ───────────────────────────────────────────────
  async toOtp(formValue: any) {
    this.email = formValue.email
    this.isOtp = true;
    try {
      this.isUserInfoSubmitted = true
      await this.sendOtpRegister();
      this.otpTimerTrigger = !this.otpTimerTrigger;
      this.isUserInfoSubmitted = false
    } catch (error) {
      this.isUserInfoSubmitted = true
    }
  }

  async sendOtpRegister() {

  }

  // ─── OTP handle ───────────────────────────────────────────────
	async onOtpSubmit(otp: string) {
		this.router.navigate([WebRoutes.Dashboard])
		return;
	}

	async onResendOtp(sendType: number) {
		try {
      this.otpTimerTrigger = !this.otpTimerTrigger
			return;
		} catch (error) {}
	}

  returnToSignup() {
    this.isOtp = false;
  }

    // ─── Navigation ───────────────────────────────────────────────
  async toLogin() {
    this.location.back();
  }


}
