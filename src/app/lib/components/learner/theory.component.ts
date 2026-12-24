import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Theory } from '../../../common/models/learning-api.model';

/** What to know before (or while) practising a lesson. */
@Component({ selector: 'app-theory', standalone: true, imports: [RouterLink], template: `
@if (theory.points.length) {
    <dl class="theory-points">@for (point of theory.points; track point.title) { <div><dt>{{ point.title }}</dt><dd>{{ point.body }}</dd></div> }</dl>
}
@if (theory.words.length) {
    @if (theory.points.length) { <h3>Từ nên biết trước</h3> }
    <ul class="theory-words">@for (word of theory.words; track word.term) { <li><a lang="en" routerLink="/dictionary" [queryParams]="{ q: word.term }"><strong>{{ word.term }}</strong></a>@if (word.ipa) { <span class="muted">{{ word.ipa }}</span> }@if (word.partOfSpeech) { <span class="muted">({{ word.partOfSpeech }})</span> }<span>{{ word.meaning }}</span></li> }</ul>
}
@if (theory.examples.length) {
    <h3>Ví dụ</h3>
    <ul class="theory-examples">@for (example of theory.examples; track example.english) { <li><span lang="en">{{ example.english }}</span><span class="muted">{{ example.vietnamese }}</span></li> }</ul>
}
@if (theory.pitfalls.length) {
    <h3>Lỗi hay gặp</h3>
    <ul class="theory-pitfalls">@for (item of theory.pitfalls; track item.wrong) {
        <li><span><span class="visually-hidden">Sai: </span><del lang="en">{{ item.wrong }}</del></span><span><span class="visually-hidden">Đúng: </span><ins lang="en">{{ item.right }}</ins></span><span class="muted">{{ item.reason }}</span></li>
    }</ul>
}` })
export class TheoryComponent {
    @Input({ required: true })
    theory!: Theory;
}
