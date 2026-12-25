import { Component, ElementRef, EventEmitter, Input, OnChanges, Output, ViewChildren, QueryList } from '@angular/core';
import { VoiceSentence } from './voice-practice.component';
/** The sentences of one lesson: a list beside the practice card, or one row of numbers on small screens. */
@Component({ selector: 'app-sentence-steps', standalone: true, template: `
<ol class="sentence-steps" [class.is-row]="row">
    @for (sentence of sentences; track sentence.id; let index = $index) {
        <li><button #step type="button" [class.done]="sentence.practised" [attr.aria-current]="index === current ? 'step' : null" (click)="pick.emit(index)">
            <span class="step-number"><span class="visually-hidden">Câu </span>{{ index + 1 }}</span>
            @if (!hideText) { <span class="step-text" lang="en">{{ sentence.text }}</span> }
            @if (sentence.practised) { <svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 6.500l2.800 2.800L10 3.500" /></svg><span class="visually-hidden">, đã luyện</span> }
        </button></li>
    }
</ol>` })
export class SentenceStepsComponent implements OnChanges {
    @Input({ required: true })
    sentences: VoiceSentence[] = [];
    @Input()
    current = 0;
    /** Always a row of numbers, also where there is room for a list. */
    @Input()
    row = false;
    /** The text would give the answer away while writing by ear. */
    @Input()
    hideText = false;
    @Output()
    pick = new EventEmitter<number>();
    @ViewChildren('step')
    steps?: QueryList<ElementRef<HTMLElement>>;
    ngOnChanges() {
        // Scrolls only the list itself; the page stays where the learner is reading.
        setTimeout(() => {
            const item = this.steps?.get(this.current)?.nativeElement, list = item?.closest('ol');
            if (!item || !list) return;
            list.scrollLeft = item.offsetLeft - (list.clientWidth - item.offsetWidth) / 2;
            list.scrollTop = item.offsetTop - (list.clientHeight - item.offsetHeight) / 2;
        });
    }
}
