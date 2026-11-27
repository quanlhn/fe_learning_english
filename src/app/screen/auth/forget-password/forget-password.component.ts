import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { Router } from '@angular/router';
import { ForgetPasswordFormComponent } from './comp/forget-password-form/forget-password-form.component';
import { OtpFormComponent } from '../../../lib/components/otp-form/otp-form.component';
import { ChangePasswordFormComponent } from './comp/change-password-form/change-password-form.component';
import { AuthManagement } from '../../../data/management/auth-management';
import { AuthService } from '../../../data/services/auth/auth.service';
import { DialogNotification } from '../../../lib/components/notify/dialog/dialog-notification';
import { ErrorModel } from '../../../common/models/error.model';
import { WebRoutes } from '../../../common/constants/enum/web-routes';
import { AppConfig } from '../../../core/config/app.config';

type Step = 'contact' | 'otp' | 'password';

@Component({
  selector: 'app-forget-password',
  standalone: true,
  imports: [
    CommonModule,
    TranslateModule,
    ForgetPasswordFormComponent,
    OtpFormComponent,
    ChangePasswordFormComponent,
  ],
  providers: [
    AuthManagement, AuthService,
  ],
  templateUrl: './forget-password.component.html',
  styleUrl: './forget-password.component.scss',
})
export class ForgetPasswordComponent {
  step: Step = 'contact';

  // Shared state giữa các bước
  phone = '';
  otpToken = '';
  ownerId = '';

  // Loading states
  isContactSubmitting = false;
  isOtpSubmitting = false;
  isPasswordSubmitting = false;

  // Toggle để trigger restart timer trong OTP form
  otpRestartTimer = false;

  constructor(
    private authManagement: AuthManagement,
    private translate: TranslateService,
    private notify: DialogNotification,
    private router: Router,
    private appConfig: AppConfig,
  ) {}

  // ─── Step: Contact ────────────────────────────────────────────

  async onContactSubmit(phone: string) {
    this.phone = phone;
    try {
      this.isContactSubmitting = true;
      await this.sendOtpResetPassword(phone);
      this.step = 'otp';
    } catch (error) {
      if (error instanceof ErrorModel) {
        // 40143: OTP đã gửi trước đó → vẫn chuyển sang bước OTP
        if (error.code === 40143) {
          this.step = 'otp';
          return;
        }
        const msg = this.translate.instant('errors.' + (error.code ?? '40001'));
        if (error.code === 40060) {
          this.notify.error(this.translate.instant('errors.error'), msg);
          return;
        }
        this.notify.errorWithRetry(this.translate.instant('errors.error'), msg,
          () => this.onContactSubmit(phone),
        );
        return;
      }
      this.notify.error(this.translate.instant('errors.error'), this.translate.instant('errors.40001'));
    } finally {
      this.isContactSubmitting = false;
    }
  }

  // ─── Step: OTP ───────────────────────────────────────────────

  async onOtpSubmit(otp: string) {
    try {
      this.isOtpSubmitting = true;
      const token = await this.authManagement.verifyOtpResetPassword(otp , this.otpToken, this.ownerId);
      this.otpToken = token.token;
      this.step = 'password';
    } catch (error) {
      console.log(error)
      if (error instanceof ErrorModel) {
        const msg = this.translate.instant('errors.' + (error.code ?? '40001'));
        if (error.code === 40069 || error.code === 400) {
          this.notify.error(this.translate.instant('errors.error'),
            error.code === 400 ? this.translate.instant('errors.40069') : msg,
          );
          return;
        }
        this.notify.errorWithRetry(this.translate.instant('errors.error'), msg, () => {});
        return;
      }
      this.notify.error(this.translate.instant('errors.error'), this.translate.instant('errors.40001'));
    } finally {
      this.isOtpSubmitting = false;
    }
  }

  async onResendOtp(sendType: number) {
    try {
      await this.sendOtpResetPassword(this.phone);
      // Toggle để ForgetOtpFormComponent restart timer
      this.otpRestartTimer = !this.otpRestartTimer;
    } catch (error) {
      if (error instanceof ErrorModel) {
        const msg = this.translate.instant('errors.' + (error.code ?? '40001'));
        this.notify.errorWithRetry(this.translate.instant('errors.error'), msg,
          () => this.onResendOtp(sendType),
        );
        return;
      }
      this.notify.error(this.translate.instant('errors.error'), this.translate.instant('errors.40001'));
    }
  }

  // ─── Step: Change Password ────────────────────────────────────

  async onPasswordSubmit(newPassword: string) {
    try {
      this.isPasswordSubmitting = true;
      await this.authManagement.changePassword(newPassword, this.otpToken, this.ownerId);
      await this.appConfig.getRoleUser();
      this.router.navigate([WebRoutes.Dashboard]);
    } catch (error) {
      this.isPasswordSubmitting = false;
      if (error instanceof ErrorModel) {
        const msg = this.translate.instant('errors.' + (error.code ?? '40001'));
        this.notify.errorWithRetry(this.translate.instant('errors.error'), msg, () => {});
        return;
      }
      this.notify.error(this.translate.instant('errors.error'), this.translate.instant('errors.40001'));
    }
  }

  // ─── Navigation ───────────────────────────────────────────────

  backToContact() {
    this.step = 'contact';
  }

  backToLogin() {
    this.router.navigate([WebRoutes.Auth, WebRoutes.Login]);
  }

  // ─── phone form API ───────────────────────────────────────────────

  private async sendOtpResetPassword(phoneNumber: string) {
    const token = await this.authManagement.requestResetPassword(phoneNumber);
    this.otpToken = token.token;
    this.ownerId = token.ownerId;
  }
}