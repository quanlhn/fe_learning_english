import { Component, EventEmitter, Input, Output } from '@angular/core';
import { NbDialogService } from '@nebular/theme';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import { ImageResource } from '../../../common/constants/image_resource';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
	selector: 'avatar',
	standalone: true,
	imports: [CommonModule, TranslateModule],
	templateUrl: './avatar.component.html',
	styleUrl: './avatar.component.css',
})
export class AvatarComponent {
	@Input() imagePath: string | SafeUrl = '';
	@Input() title: string = '';
	@Input() id: string = '';
	@Input() name: string = '';
	@Input() nameSize: number = 0;
	@Output() logoURL = new EventEmitter();
	edit_logo = ImageResource.edit_logo;

	constructor(
		private sanitizer: DomSanitizer,
		private modalService: NgbModal,
	) {}

	ngOnInit(): void {}

	changeAvatar() {
		// const dialog = this.modalService.open(ImageComponent, {centered: true});
		// dialog.componentInstance.title = this.title;
		// dialog.componentInstance.rounded = true;
		// dialog.componentInstance.ratio = 1 / 1;
		// dialog.componentInstance.imagePath = this.imagePath;
		// dialog.closed.subscribe(async (resp) => {
		//     if (resp != undefined) {
		//       console.log(resp);
		//       const blobUrl = URL.createObjectURL(resp.file[0]);
		//       this.imagePath = this.sanitizer.bypassSecurityTrustUrl(blobUrl) as SafeUrl;
		//       await this.logoURL.emit(resp)
		//     }
		//   });
	}

	getFirstChar(name: string) {
		if (!name) return '';

		const words = name.trim().split(/\s+/);
		const lastWord = words[words.length - 1];

		return lastWord.slice(0, 2).toUpperCase();
	}

	getColor(id: string) {
		let num = parseInt(id?.slice(id.length - 3, id.length));
		switch (num % 10) {
			case 0:
				return '#0085FF';
			case 1:
				return '#b0bbcf';
			case 2:
				return '#8b8b8c';
			case 3:
				return '#b388ae';
			case 4:
				return '#db48ca';
			case 5:
				return '#a89ba1';
			case 6:
				return '#90ba5f';
			case 7:
				return '#524f57';
			case 8:
				return '#8e9415';
			case 9:
				return '#dade85';
			default:
				return '#b388ae';
		}
	}
}
