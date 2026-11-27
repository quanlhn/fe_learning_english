import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RESULT } from '../../../../common/constants/enum/toast-result';
import { ImageResource } from '../../../../common/constants/image_resource';

@Component({
  selector: 'app-toast',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './toast.component.html',
  styleUrl: './toast.component.scss'
})
export class ToastNotification {
  toast_error_icon = ImageResource.toast_error_icon;
  toast_success_icon = ImageResource.toast_success_icon;
  RESULT = RESULT;

  static toasts: { message: string; type: string }[] = [];

  get toasts() {
    return ToastNotification.toasts;
  }

  static success(message: string) {
    const toast = { message: message, type: RESULT.SUCCESS };
    ToastNotification.toasts.push(toast);
    setTimeout(() => ToastNotification.removeToast(toast), 3000);
  }

  static error(message: string) {
    const toast = { message: message, type: RESULT.ERROR };
    ToastNotification.toasts.push(toast);
    setTimeout(() => ToastNotification.removeToast(toast), 3000);
  }

  static warning(message: string) {
    const toast = { message: message, type: RESULT.WARNING };
    ToastNotification.toasts.push(toast);
    setTimeout(() => ToastNotification.removeToast(toast), 3000);
  }


  static removeToast(toast: { message: string; type: string }) {
    ToastNotification.toasts = ToastNotification.toasts.filter(t => t !== toast);
  }

  removeToast(toast: { message: string; type: string }) {
    ToastNotification.removeToast(toast);
  }
}
