import { Component, ElementRef, ViewChild } from '@angular/core';
import { BrowserSharing } from '../../../core/speech/speech-permission.service';
export type ConsentKind = BrowserSharing | 'assessment';
interface Notice { title: string; text: string[]; }
const CHANGE = 'Bạn đổi ý lúc nào cũng được trong Bản thu của tôi.';
function notice(kind: ConsentKind, region: string): Notice {
    if (kind === 'assessment') return { title: 'Gửi bản thu đi chấm?', text: [`Bản thu và câu mẫu sẽ được gửi tới Microsoft Azure${region ? `, vùng ${region}` : ''}, để chấm phát âm. Email và tên của bạn không được gửi kèm.`, CHANGE] };
    if (kind === 'word-check') return { title: 'Cho trình duyệt nghe giọng đọc của bạn?', text: ['Trình duyệt có thể gửi giọng đọc của bạn tới nhà cung cấp trình duyệt (ví dụ Google với Chrome) để nhận dạng. Trang này không nhận được bản gửi đó.', CHANGE] };
    return { title: 'Dùng giọng đọc qua mạng?', text: ['Trình duyệt sẽ gửi câu cần đọc tới dịch vụ giọng đọc của nhà cung cấp trình duyệt để tạo tiếng.', CHANGE] };
}
/** Asks before a voice or a text leaves this device. Closing the dialog means no. */
@Component({ selector: 'app-speech-consent', standalone: true, template: `
<dialog #dialog class="consent" aria-labelledby="consent-title" (close)="answer(false)">
    <h2 id="consent-title">{{ notice.title }}</h2>
    @for (paragraph of notice.text; track paragraph) { <p>{{ paragraph }}</p> }
    <div class="actions">
        <button type="button" class="btn btn-primary" (click)="answer(true)">Đồng ý</button>
        <button type="button" class="btn btn-outline-primary" (click)="answer(false)">Không</button>
    </div>
</dialog>`, styles: ['.consent{width:min(480px,calc(100vw - 32px));padding:24px;border:1px solid var(--line);border-radius:12px;color:var(--ink)}.consent::backdrop{background:rgb(15 23 42/45%)}.consent .actions{margin:20px 0 0}'] })
export class SpeechConsentComponent {
    @ViewChild('dialog', { static: true })
    dialog!: ElementRef<HTMLDialogElement>;
    notice: Notice = { title: '', text: [] };
    private resolve?: (agreed: boolean) => void;
    ask(kind: ConsentKind, region = ''): Promise<boolean> {
        this.answer(false); this.notice = notice(kind, region);
        this.dialog.nativeElement.showModal();
        return new Promise(resolve => this.resolve = resolve);
    }
    answer(agreed: boolean) {
        const resolve = this.resolve; this.resolve = undefined;
        if (this.dialog.nativeElement.open) this.dialog.nativeElement.close();
        resolve?.(agreed);
    }
}
