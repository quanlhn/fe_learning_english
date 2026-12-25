import { Component, HostListener, Input, OnChanges } from '@angular/core';
import { SpeakButtonComponent } from './speak-button.component';
import { TheoryWord } from '../../../common/models/learning-api.model';

/** Word on one side, meaning on the other; nothing is graded or saved. */
@Component({ selector: 'app-flashcards', standalone: true, imports: [SpeakButtonComponent], template: `
@if (word) {
    <div class="flashcard-set">
        <button type="button" class="flashcard" aria-live="polite" (click)="open = !open">
            <strong lang="en">{{ word.term }}</strong>
            @if (word.ipa) { <span class="muted">{{ word.ipa }}</span> }
            @if (open) {
                @if (word.partOfSpeech) { <span class="muted">{{ word.partOfSpeech }}</span> }
                <span class="flashcard-meaning">{{ word.meaning }}</span>
                @if (word.example) { <span lang="en">{{ word.example }}</span> }
            } @else { <span class="muted">Bấm để xem nghĩa</span> }
        </button>
        <div class="flashcard-sound"><app-speak [text]="word.term" label="Nghe từ" />@if (open && word.example) { <app-speak [text]="word.example" label="Nghe ví dụ" /> }</div>
        <div class="actions">
            <button type="button" class="btn btn-outline-primary" [disabled]="index === 0" (click)="show(index - 1)">Từ trước</button>
            <span class="practice-count">{{ index + 1 }} / {{ words.length }}</span>
            <button type="button" class="btn btn-outline-primary" [disabled]="index === words.length - 1" (click)="show(index + 1)">Từ tiếp theo</button>
        </div>
    </div>
}` })
export class FlashcardsComponent implements OnChanges {
    @Input({ required: true })
    words!: TheoryWord[];
    word?: TheoryWord;
    index = 0;
    open = false;
    ngOnChanges() { this.show(0); }
    /** The arrows work while a card or its buttons have the focus. */
    @HostListener('keydown.arrowleft', ['-1'])
    @HostListener('keydown.arrowright', ['1'])
    step(by: number | string) { const next = this.index + Number(by); if (this.words[next]) this.show(next); }
    show(index: number) { this.index = index; this.word = this.words[index]; this.open = false; }
}
