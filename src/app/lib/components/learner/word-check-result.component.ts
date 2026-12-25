import { Component, Input } from '@angular/core';
import { WordComparison } from '../../../core/speech/compare-words';
/** What the browser understood, in words only. It is not a pronunciation score. */
@Component({ selector: 'app-word-check-result', standalone: true, template: `
@if (result.matched * 2 < result.total) { <p>Máy chưa nghe khớp được câu này. Hãy thu lại ở nơi yên tĩnh và đọc to hơn một chút.</p> }
@else {
    <p class="heard-sentence" lang="en">@for (word of result.words; track $index) { <span [class.unclear]="word.kind !== 'match'">{{ word.expected }}</span>{{ ' ' }} }</p>
    @if (result.matched === result.total) { <p>Cả câu: nghe rõ.</p> }
    @else {
        <p>Từ không gạch chân: nghe rõ. Từ gạch chân:</p>
        <ul class="word-notes">
            @for (word of result.words; track $index) {
                @if (word.kind === 'different') { <li><strong lang="en">{{ word.expected }}</strong>: nghe thành <span lang="en">“{{ word.heard }}”</span></li> }
                @if (word.kind === 'missing') { <li><strong lang="en">{{ word.expected }}</strong>: thiếu</li> }
            }
        </ul>
    }
    @if (result.extra.length) { <p>Từ thừa: <span lang="en">{{ result.extra.join(', ') }}</span></p> }
}
@if (again) { <p>Kết quả này là của lần đọc lại, không phải của bản thu ở trên.</p> }
<p class="muted">Máy đoán theo cả câu nên có thể bỏ qua lỗi phát âm của bạn, và cũng có lúc nghe nhầm.</p>`,
    styles: [':host{display:block}p{margin-bottom:8px}.heard-sentence{font-size:18px}.unclear{text-decoration:underline wavy var(--bad);text-underline-offset:5px;color:var(--bad);font-weight:500}'] })
export class WordCheckResultComponent {
    @Input({ required: true })
    result!: WordComparison;
    @Input()
    again = false;
}
