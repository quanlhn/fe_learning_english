import { Injectable } from '@angular/core';
import { ErrorComponent } from '../error/error.component';
import { WarningComponent } from '../warning/warning.component';
import { InformationComponent } from '../information/information.component';
import { TranslateService } from '@ngx-translate/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';

@Injectable({
  providedIn: 'root'
})
export class DialogNotification {
  constructor(
    private modalService: NgbModal,
    private translate: TranslateService,
  ) { }

  private isOtherDialogOpen = false

  /**
   *
   * @param title : title của dialog
   * @param content : nội dung của dialog
   */
  error(title: string, content: string, cancelText?: string) {
    if (!this.isOtherDialogOpen && content !== this.translate.instant('errors.401') && content !== 'Unauthorized') {
      this.isOtherDialogOpen = true
      const dialog = this.modalService.open(ErrorComponent, {centered: true})
      dialog.componentInstance.title = title
      dialog.componentInstance.content = content
      dialog.componentInstance.cancelText = cancelText ?? "common.close"
      dialog.closed.subscribe(() => this.isOtherDialogOpen = false)
    }
  }

  /**
   *
   * @param title : title của dialog
   * @param content : nội dung của dialog
   * @param retryCallback : Hàm được thực thi khi bấm try again
   * @param closeCallback : Hàm được thực thi khi bấm đóng dialog
   */
  errorWithRetry(title: string, content: string, retryCallback: () => any, closeCallback?: () => any) {
    if (!this.isOtherDialogOpen && content !== this.translate.instant('errors.401') && content !== 'Unauthorized') {
      this.isOtherDialogOpen = true
      const dialog = this.modalService.open(ErrorComponent, {centered: true})
      dialog.componentInstance.title = title
      dialog.componentInstance.content = content
      dialog.componentInstance.canRetry = true
      dialog.closed.subscribe(async (retry) => {
        this.isOtherDialogOpen = false
        if (retry === true && retryCallback) {
          await retryCallback();
          return;
        }
        closeCallback?.();
      })
    }
  }

  warningWithCallback(title: string, content: string, acceptText: string, retryCallback: () => any, cancelText?: string) {
    if (!this.isOtherDialogOpen) {
      this.isOtherDialogOpen = true
      const dialog = this.modalService.open(WarningComponent, {centered: true})
      dialog.componentInstance.title = title
      dialog.componentInstance.content = content
      dialog.componentInstance.acceptText = acceptText
      dialog.componentInstance.hasCallback = true
      dialog.componentInstance.cancelText = cancelText ?? 'common.close'
      dialog.closed.subscribe(async (result: boolean) => {
          this.isOtherDialogOpen = false
          if (result) {
            await retryCallback()
          }
        })
    }
  }

  warning(title: string, content: string) {
    if (!this.isOtherDialogOpen) {
      this.isOtherDialogOpen = true
      const dialog = this.modalService.open(WarningComponent, {centered: true})
      dialog.componentInstance.title = title
      dialog.componentInstance.content = content
      dialog.closed.subscribe(() => this.isOtherDialogOpen = false)
    }
  }

  information(title: string, content: string) {
    const dialog = this.modalService.open(InformationComponent, {centered: true})
    dialog.componentInstance.title = title
    dialog.componentInstance.content = content

    return dialog
  }

  informationWithCallback(title: string, content: string, acceptText: string, retryCallback: () => any, cancelText?: string) {
    if (!this.isOtherDialogOpen) {
      this.isOtherDialogOpen = true
      const dialog = this.modalService.open(InformationComponent, {centered: true})
      dialog.componentInstance.title = title
      dialog.componentInstance.content = content
      dialog.componentInstance.acceptText = acceptText
      dialog.componentInstance.hasCallback = true
      dialog.componentInstance.cancelText = cancelText ?? 'common.close'
      dialog.closed.subscribe(async (result: boolean) => {
        this.isOtherDialogOpen = false
          if (result) {
            await retryCallback()
          }
      })
    }
  }
}
