import { Component } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { CommonModule } from '@angular/common';
import { ImageResource } from '../../../../common/constants/image_resource';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'app-success',
  templateUrl: './information.component.html',
  styleUrl: './information.component.css',
  standalone: true,
  imports: [TranslateModule, CommonModule],
})
export class InformationComponent {
  title: string = '';
  content: string = '';
  hasCallback: boolean = false;
  popup_information_icon = ImageResource.popup_infomation_icon;
  close_icon = ImageResource.icon_close
  acceptFunc: Function = () => { };
  cancelText = "common.close";
  acceptText = "common.accept";

  constructor(private activeModal: NgbActiveModal) { }

  close() {
    this.activeModal.close(false);
  }

  onAccept() {
    this.acceptFunc();
    this.activeModal.close(true)
  }
}
