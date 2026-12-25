import { Component, ElementRef, EventEmitter, HostListener, Input, Output, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
export type FilterChange = Record<string, string | number | null>;
export interface FilterTopics { title: string; topics: { key: string; title: string }[]; }
/** One button and a small panel for everything that narrows the lesson list. A choice applies at once. */
@Component({ selector: 'app-lesson-filter', standalone: true, imports: [FormsModule], template: `
<div class="lesson-filter" (keydown.escape)="close(true)">
    <button #trigger type="button" class="filter-button" aria-controls="lesson-filter-panel" [attr.aria-expanded]="open" [attr.aria-label]="active ? 'Bộ lọc, đang bật ' + active : 'Bộ lọc'" (click)="open = !open">
        <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M7 12h10M10 17h4" /></svg>
        Bộ lọc
        @if (active) { <span class="filter-count">{{ active }}</span> }
    </button>
    @if (open) {
        <div id="lesson-filter-panel" class="filter-panel" role="group" aria-label="Bộ lọc bài học">
            @if (kinds.length) {
                <fieldset>
                    <legend>Loại</legend>
                    <div class="choices">
                        @for (item of kinds; track item.value) { <button type="button" [attr.aria-pressed]="kind === item.value" (click)="filterChange.emit({ kind: item.value })">{{ item.label }}</button> }
                    </div>
                </fieldset>
            }
            @if (groups.length) {
                <div class="field">
                    <label for="lesson-filter-topic">Chủ đề</label>
                    <select id="lesson-filter-topic" class="form-select" [ngModel]="topic" (ngModelChange)="filterChange.emit({ topic: $event || null })">
                        <option value="">Tất cả chủ đề</option>
                        @for (group of groups; track group.title) {
                            @if (group.title) { <optgroup [label]="group.title">@for (item of group.topics; track item.key) { <option [value]="item.key">{{ item.title }}</option> }</optgroup> }
                            @else { @for (item of group.topics; track item.key) { <option [value]="item.key">{{ item.title }}</option> } }
                        }
                    </select>
                </div>
            }
            @if (levels.length) {
                <fieldset>
                    <legend>Cấp độ</legend>
                    <div class="choices levels">
                        @if (anyLevel) { <button type="button" [attr.aria-pressed]="!level" (click)="filterChange.emit({ level: null })">Tất cả<small>{{ total }} bài</small></button> }
                        @for (item of levels; track item.level) { <button type="button" [attr.aria-pressed]="level === item.level" (click)="filterChange.emit({ level: item.level })">{{ item.level }}<small>{{ item.lessons ? item.lessons + ' bài' : 'chưa có' }}</small></button> }
                    </div>
                </fieldset>
            }
            <div class="actions">
                <button type="button" class="btn btn-quiet" (click)="cleared.emit()">Xóa lọc</button>
                <button type="button" class="btn btn-primary" (click)="close(true)">Xong</button>
            </div>
        </div>
    }
</div>` })
export class LessonFilterComponent {
    @Input()
    kinds: { value: string; label: string }[] = [];
    @Input()
    kind = '';
    @Input()
    levels: { level: string; lessons: number }[] = [];
    @Input()
    level = '';
    /** The list can also mix all levels. */
    @Input()
    anyLevel = false;
    @Input()
    total = 0;
    @Input()
    groups: FilterTopics[] = [];
    @Input()
    topic = '';
    /** How many filters are on. */
    @Input()
    active = 0;
    /** Not named "change": the event of the select would bubble up and fire it a second time. */
    @Output()
    filterChange = new EventEmitter<FilterChange>();
    @Output()
    cleared = new EventEmitter<void>();
    @ViewChild('trigger')
    trigger?: ElementRef<HTMLButtonElement>;
    open = false;
    constructor(private host: ElementRef<HTMLElement>) { }
    @HostListener('document:click', ['$event'])
    @HostListener('document:focusin', ['$event'])
    outside(event: Event) { if (this.open && !this.host.nativeElement.contains(event.target as Node)) this.open = false; }
    close(restoreFocus = false) {
        if (restoreFocus && this.open) this.trigger?.nativeElement.focus();
        this.open = false;
    }
}
