import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { compareWords, WordComparison } from '../../../core/speech/compare-words';
/** Write down one sentence by ear. Case, punctuation, number format and spelling variants do not count as mistakes. */
@Component({ selector: 'app-dictation', standalone: true, imports: [FormsModule], template: `
<form (ngSubmit)="check()">
    <label for="dictation-answer">Gõ câu bạn nghe được</label>
    <textarea id="dictation-answer" class="form-control" rows="2" name="answer" lang="en" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="600" [(ngModel)]="value" (keydown)="key($event)"></textarea>
    <p class="muted key-hint">Enter để kiểm tra, Ctrl + Space để nghe lại.</p>
    <div class="actions">
        <button type="submit" class="btn" [class.btn-primary]="!done" [class.btn-outline-primary]="done" [disabled]="!value.trim()">Kiểm tra</button>
        @if (!revealed && !done) {
            <button type="button" class="btn btn-outline-primary" [disabled]="hinted" (click)="hinted = true">Gợi ý chữ đầu</button>
            <button type="button" class="btn btn-quiet" (click)="revealed = true">Xem đáp án</button>
        }
    </div>
</form>
@if (hinted && !revealed && !done) { <p class="dictation-hint"><span class="visually-hidden">Chữ cái đầu của từng từ: </span><span lang="en">{{ hint }}</span></p> }
<div aria-live="polite">
    @if (result; as value) {
        <p class="dictation-result"><strong>{{ done ? 'Đúng cả câu.' : 'Đúng ' + value.matched + ' trên ' + value.total + ' từ.' }}</strong></p>
        @if (!done) {
            <ul class="word-notes">
                @for (word of value.words; track $index) {
                    @if (word.kind === 'different') { <li>Từ thứ {{ $index + 1 }}: bạn gõ <span lang="en">“{{ word.heard }}”</span>@if (revealed) {, đúng là <strong lang="en">{{ word.expected }}</strong>}</li> }
                    @if (word.kind === 'missing') { <li>Từ thứ {{ $index + 1 }}: còn thiếu@if (revealed) {, đúng là <strong lang="en">{{ word.expected }}</strong>}</li> }
                }
                @if (value.extra.length) { <li>Thừa: <span lang="en">{{ value.extra.join(', ') }}</span></li> }
            </ul>
        }
    }
    @if (revealed || done) { <p class="dictation-answer" lang="en">{{ text }}</p> }
</div>`, styles: [':host{display:block}label{font-weight:500;margin-bottom:8px}textarea{font-size:18px}.key-hint{margin:8px 0 0}.actions{margin-top:16px}.dictation-hint{margin:16px 0 0;font-size:18px;letter-spacing:.04em}.dictation-result{margin:20px 0 4px}.dictation-answer{margin:12px 0 0;font-size:20px}'] })
export class DictationComponent implements OnChanges {
    @Input({ required: true })
    text = '';
    @Output()
    replay = new EventEmitter<void>();
    /** Sent only while the learner has not seen the sentence. */
    @Output()
    checked = new EventEmitter<{ dictationCorrect: number; dictationTotal: number }>();
    value = '';
    hint = '';
    hinted = false;
    revealed = false;
    done = false;
    result?: WordComparison;
    ngOnChanges(changes: SimpleChanges) {
        if (!changes['text']) return;
        this.value = ''; this.hinted = this.revealed = this.done = false; this.result = undefined;
        this.hint = this.text.replace(/([\p{L}\p{N}])([\p{L}\p{N}'’]*)/gu, (_, first: string, rest: string) => first + '_'.repeat(rest.length));
    }
    key(event: KeyboardEvent) {
        if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) { event.preventDefault(); this.check(); }
        if (event.key === ' ' && event.ctrlKey) { event.preventDefault(); this.replay.emit(); }
    }
    check() {
        if (!this.value.trim()) return;
        this.result = compareWords(this.text, this.value);
        this.done = this.result.matched === this.result.total && !this.result.extra.length;
        if (!this.revealed) this.checked.emit({ dictationCorrect: this.result.matched, dictationTotal: this.result.total });
    }
}
