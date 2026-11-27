import { Component } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { CommonModule } from '@angular/common';
import { ErrorModel } from '../../../../common/models/error.model';
import { ImageResource } from '../../../../common/constants/image_resource';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'app-error',
  standalone: true,
  imports: [TranslateModule, CommonModule],
  templateUrl: './error.component.html',
  styleUrl: './error.component.scss'
})
export class ErrorComponent {
  title: string = ""
  content: string = ""
  cancelText: string = "common.cancel"
  canRetry: boolean = false
  error: ErrorModel = new ErrorModel()
  popup_error_icon = ImageResource.popup_error_icon;
  close_icon = ImageResource.icon_close

  constructor(private activeModal: NgbActiveModal) { }

  close() {
    this.activeModal.close(false)
  }

  tryAgain() {
    this.activeModal.close(true)
  }


}
