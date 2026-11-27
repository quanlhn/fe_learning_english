import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { TranslateService } from '@ngx-translate/core';


// Dialog for QR code
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { LoginFormComponent } from './comp/login-form/login-form.component';
import { OtpFormComponent } from '../../../lib/components/otp-form/otp-form.component';
import { ImageResource } from '../../../common/constants/image_resource';
import { CacheService } from '../../../core/services/cache.service';
import { AuthTokenService } from '../../../core/auth/auth-token.service';
import { AuthManagement } from '../../../data/management/auth-management';
import { DialogNotification } from '../../../lib/components/notify/dialog/dialog-notification';
import { EncryptionService } from '../../../core/services/encryption.service';
import { WebRoutes } from '../../../common/constants/enum/web-routes';
import { language } from '../../../common/constants/enum/key_language';
import { ErrorModel } from '../../../common/models/error.model';
import { HttpCode } from '../../../common/constants/enum/http-code';
import { AuthService } from '../../../data/services/auth/auth.service';
import { AppConfig } from '../../../core/config/app.config';
@Component({
  selector: 'ngx-login',
  standalone: true,
  imports: [CommonModule, LoginFormComponent, OtpFormComponent],
  providers: [
    AuthManagement, 
    AuthService,
    EncryptionService,
  ],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss'],
})
export class LoginComponent implements OnInit, OnDestroy {
  isOtp = false;
  isRememberLogin = false;
  isLoginSubmitting = false;
  isOtpSubmitting = false;

  otpToken = '';
  ownerId = '';
  phoneNumber = '';

  currentLang = 'vi';
  currentLangIcon = '';

  otpTimerTrigger = false; // toggled to restart timer in OtpFormComponent

  rememberDevice = false;
  savedUsername = '';
  savedPassword = '';

  constructor(
    private cacheService: CacheService,
    private tokenService: AuthTokenService,
    private appConfig: AppConfig,
    private authManagement: AuthManagement,
    private router: Router,
    private translate: TranslateService,
    private notify: DialogNotification,
    private enc: EncryptionService,
    private modalService: NgbModal,
  ) {}

  ngOnInit() {
    this.initLang();
    this.checkLoginRemembered();
  }

  ngOnDestroy() {}

  // ─── Auth state ──────────────────────────────────────────────

  checkLoginRemembered() {
    if (
      this.cacheService.getRememberLogin() &&
      this.tokenService.getPwdEncoded()
    ) {
      this.isRememberLogin = true;
      this.savedUsername = this.cacheService.getUsername();
    } else {
      this.cacheService.clear();
    }
  }

  // ─── Login form handlers ──────────────────────────────────────

  async onLoginSubmit(formValue: any) {
    this.savedUsername = formValue.username;
    this.savedPassword = formValue.password;

    // Fast path: remembered login with same credentials
    if (
      this.isRememberLogin &&
      formValue.username === this.cacheService.getUsername() &&
      this.enc.md5Hash(formValue.password) === this.tokenService.getPwdEncoded()
    ) {
      this.cacheService.setInProcess();
      this.router.navigate([WebRoutes.Dashboard]);
      return;
    }

    this.rememberDevice = formValue.rememberDevice;
    try {
      this.isLoginSubmitting = true;
      await this.sendOtpLogin(formValue.username, formValue.password);
      this.isOtp = true;
    } catch (error) {
      this.handleLoginError(error);
    } finally {
      this.isLoginSubmitting = false;
    }
  }

  async sendOtpLogin(phone_number: string, password: string, sendType = 2) {
    const token = await this.authManagement.login(
      phone_number,
      password,
    );
    this.otpToken = token.token;
    this.ownerId = token.ownerId;
    // this.phoneNumber = token.phone_number ?? '';
  }

  onLoginAnotherAccount() {
    this.isRememberLogin = false;
    this.savedUsername = '';
    this.cacheService.clear();
  }

  // ─── OTP handlers ────────────────────────────────────────────

  async onOtpSubmit(otp: string) {
    try {
      this.isOtpSubmitting = true;
      const token = await this.authManagement.verifyOtpLogin(
        this.savedUsername,
        otp,
        this.otpToken,
        this.ownerId,
        this.savedPassword
      );

      await this.appConfig.getRoleUser();
      if (this.rememberDevice === true) {
        this.cacheService.setRememberLogin('true')
      }else {
        this.cacheService.setRememberLogin('; max-age=0', false)
      }
      const returnUrl = this.cacheService.getReturnUrl();
      if (returnUrl) {
        this.router.navigateByUrl(returnUrl);
      } else {
        this.router.navigate([WebRoutes.Dashboard]);
      }
    } catch (error) {
      this.handleOtpError(error);
    } finally {
      this.isOtpSubmitting = false;
    }
  }

  async onResendOtp(sendType: number) {
    try {
      await this.sendOtpLogin(this.savedUsername, this.savedPassword, sendType);
      // Toggle to restart timer inside OtpFormComponent
      this.otpTimerTrigger = !this.otpTimerTrigger;
    } catch (error) {
      this.handleResendError(error, sendType);
    }
  }

  onBackToLogin() {
    this.isOtp = false;
  }

  // ─── Navigation ───────────────────────────────────────────────

  toForgotPassword() {
    this.router.navigate([WebRoutes.Auth, WebRoutes.ForgotPassword]);
  }

  toRegister() {
    // this.router.navigate([WebRoutes.Auth, WebRoutes.Register]);
  }

  // ─── Language ─────────────────────────────────────────────────

  initLang() {
    const lang = this.cacheService.getCache(language.CURRENT_LANG_KEY);
    this.applyLang(lang === 'en' ? 'en' : 'vi');
  }

  changeLanguage(lang: string) {
    this.applyLang(lang);
    this.translate.setDefaultLang(lang);
    this.translate.use(lang);
    this.cacheService.saveCache(language.CURRENT_LANG_KEY, lang);
  }

  private applyLang(lang: string) {
    this.currentLang = lang;
    this.currentLangIcon =
      lang === 'en' ? ImageResource.icon_lang_en : ImageResource.icon_lang_vn;
  }

  // ─── Error handling ───────────────────────────────────────────

  private handleLoginError(error: unknown) {
    if (error instanceof ErrorModel) {
      if (error.code === HttpCode.TOO_MANY_REQUESTS) {
        this.errorMaxOtp();
        return;
      }
      const msg = this.translate.instant('errors.' + (error.code ?? '40001'));
      if ([40066, 40144, 40060].includes(error.code)) {
        this.notify.errorWithRetry(this.translate.instant('errors.error'), msg, () => {});
        return;
      }
      this.notify.errorWithRetry(this.translate.instant('errors.error'), msg, () =>
        this.onLoginSubmit({ username: this.savedUsername, password: this.savedPassword, rememberDevice: false })
      );
      return;
    }
    this.notify.error(this.translate.instant('errors.error'), this.translate.instant('errors.40001'));
  }

  private handleOtpError(error: unknown) {
    if (error instanceof ErrorModel) {
      if (error.code === HttpCode.TOO_MANY_REQUESTS) { this.errorMaxOtp(); return; }
      const msg = this.translate.instant('errors.' + (error.code ?? '40001'));
      if (error.code === 40069) { this.notify.error(this.translate.instant('errors.error'), msg); return; }
      this.notify.errorWithRetry(this.translate.instant('errors.error'), msg, () => {});
      return;
    }
    this.notify.error(this.translate.instant('errors.error'), this.translate.instant('errors.40001'));
  }

  private handleResendError(error: unknown, sendType: number) {
    if (error instanceof ErrorModel) {
      if (error.code === HttpCode.TOO_MANY_REQUESTS) { this.errorMaxOtp(); return; }
      const msg = this.translate.instant('errors.' + (error.code ?? '40001'));
      this.notify.errorWithRetry(this.translate.instant('errors.error'), msg, () => this.onResendOtp(sendType));
      return;
    }
    this.notify.error(this.translate.instant('errors.error'), this.translate.instant('errors.40001'));
  }

  private errorMaxOtp() {
    this.notify.error(
      this.translate.instant('account.send_otp'),
      this.translate.instant('account.too_many_otp_check_later'),
    );
  }
}