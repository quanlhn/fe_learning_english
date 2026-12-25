import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnChanges, Output } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Params, RouterLink } from '@angular/router';
import {
	Answer,
	Feedback,
	Prompt,
} from '../../../common/models/learning-api.model';
import {
	AcceptedPartPipe,
	AnswerTextPipe,
	EvidencePipe,
	ExpectedAnswerPipe,
	FieldErrorPipe,
	HasTextPipe,
	LearnerLabelPipe,
	LessonObjectivePipe,
	LessonTitlePipe,
	MatchedPair,
	RoomCodePipe,
	TextLanguagePipe,
	matchedPairs,
} from '../../pipes/learner-label.pipe';
import { SkillGlyphComponent } from './skill-glyph.component';
import { AudioPlayerComponent } from './audio-player.component';
@Component({
	selector: 'app-back-icon',
	standalone: true,
	styles: [':host{display:inline-flex}'],
	template: `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7" /></svg>`,
})
export class BackIconComponent { }
/** Nothing finished: an arrow. Some: a ring. All: a tick. The numbers are always written next to it. */
@Component({
	selector: 'app-topic-mark',
	standalone: true,
	styles: [':host{display:inline-flex}'],
	template: `<svg class="topic-mark" [class.has-progress]="value > 0" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">
		@if (!value) { <path d="M9 6l6 6-6 6" stroke-width="2" /> }
		@else if (value >= max) { <path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM8 12l3 3 5-6" stroke-width="2" /> }
		@else { <circle cx="12" cy="12" r="9" stroke-width="3" /><circle cx="12" cy="12" r="9" stroke-width="3" stroke-linecap="butt" pathLength="100" [attr.stroke-dasharray]="dash" transform="rotate(-90 12 12)" /> }
	</svg>`,
})
export class TopicMarkComponent implements OnChanges {
	@Input()
	value = 0;
	@Input()
	max = 1;
	dash = '';
	/** A short arc stays visible after the first lesson of a large topic. */
	ngOnChanges() { this.dash = `${Math.max(6, this.value / (this.max || 1) * 100)} 100`; }
}
export type StepMark = '' | 'current' | 'done' | 'right' | 'wrong';
/** One numbered cell per question; the result shows as a colour and a sign. */
@Component({
	selector: 'app-step-progress',
	standalone: true,
	template: `<ol class="question-steps" aria-label="Các câu">
		@for (step of steps; track $index) {
			<li [class]="step" [attr.aria-current]="step === 'current' ? 'step' : null"><span class="visually-hidden">Câu </span>{{ $index + 1 }}
				@switch (step) {
					@case ('right') { <svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 6.500l2.800 2.800L10 3.500" /></svg><span class="visually-hidden">, đúng</span> }
					@case ('wrong') { <svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2.500 2.500l7 7M9.500 2.500l-7 7" /></svg><span class="visually-hidden">, sai</span> }
					@case ('done') { <span class="visually-hidden">, đã làm</span> }
				}
			</li>
		}
	</ol>`,
})
export class StepProgressComponent {
	@Input()
	steps: StepMark[] = [];
}
@Component({
	selector: 'app-page-header',
	standalone: true,
	imports: [RouterLink, BackIconComponent],
	template: `
		<div class="page-heading" [class.with-back]="!!backLink">
			@if (backLink) { <a class="back-button" [routerLink]="backLink" [queryParams]="backParams" [attr.aria-label]="backLabel"><app-back-icon /></a> }
			<div>
				<h1>{{ title }}</h1>
				@if (subtitle) { <p class="muted">{{ subtitle }}</p> }
			</div>
			<div class="actions"><ng-content /></div>
		</div>
	`,
})
export class PageHeaderComponent {
	@Input()
	title = '';
	@Input()
	subtitle = '';
	/** Detail pages lead back to their list; the header then sits on its own card. */
	@Input()
	backLink = '';
	@Input()
	backParams: Params | null = null;
	@Input()
	backLabel = 'Quay lại';
}
@Component({
	selector: 'app-page-state',
	standalone: true,
	imports: [RouterLink],
	template: `
		@if (loading) {
			<div class="state-panel" role="status">
				<span class="spinner-border spinner-border-sm" aria-hidden="true"></span> Đang tải…
			</div>
		}
		@if (error) {
			<div class="alert alert-danger" role="alert">
				<span>{{ error }}</span>
				@if (missing && exitLink) {
					<a [routerLink]="exitLink" class="btn btn-outline-danger">{{ exitLabel }}</a>
				} @else if (retryable) {
					<button type="button" class="btn btn-outline-danger" (click)="retry.emit()">Thử lại</button>
				}
			</div>
		}
	`,
})
export class PageStateComponent {
	@Input()
	loading = false;
	@Input()
	error = '';
	@Input()
	retryable = true;
	/** The record does not exist: offer a way out instead of a pointless retry. */
	@Input()
	missing = false;
	@Input()
	exitLink = '';
	@Input()
	exitLabel = 'Quay lại';
	@Output()
	retry = new EventEmitter<void>();
}
@Component({
	selector: 'app-paginator',
	standalone: true,
	template:
		'@if (total > size) { <nav class="paginator" aria-label="Phân trang"><button class="btn btn-outline-primary" [disabled]="page === 0 || busy" (click)="pageChange.emit(page - 1)">Trước</button><span>Trang {{ page + 1 }} trên {{ pages }}</span><button class="btn btn-outline-primary" [disabled]="(page + 1) * size >= total || busy" (click)="pageChange.emit(page + 1)">Sau</button></nav> }',
})
export class PaginatorComponent implements OnChanges {
	ngOnChanges() { this.pages = Math.max(1, Math.ceil(this.total / this.size)); }
	@Input()
	page = 0;
	@Input()
	size = 12;
	@Input()
	total = 0;
	@Input()
	busy = false;
	pages = 1;
	@Output()
	pageChange = new EventEmitter<number>();
}
@Component({
	selector: 'app-field',
	standalone: true,
	template:
		'<div class="field"><label [for]="inputId">{{ label }}</label><ng-content />@if (error) { <small class="field-error" [id]="inputId + \'-error\'" role="alert">{{ error }}</small> }@if (hint) { <small class="muted">{{ hint }}</small> }</div>',
})
export class FieldComponent {
	@Input()
	label = '';
	@Input()
	inputId = '';
	@Input()
	error = '';
	@Input()
	hint = '';
}
@Component({
	selector: 'app-progress',
	standalone: true,
	template: `<div class="progress-track" role="progressbar" aria-valuemin="0" [attr.aria-valuemax]="max || 1" [attr.aria-valuenow]="value" [attr.aria-label]="label">
		<span [style.width.%]="max ? (value / max) * 100 : 0"></span>
	</div>`,
})
export class ProgressComponent {
	@Input()
	value = 0;
	@Input()
	max = 1;
	@Input()
	label = 'Tiến độ';
}
@Component({
	selector: 'app-feedback',
	standalone: true,
	imports: [CommonModule, AnswerTextPipe, EvidencePipe, ExpectedAnswerPipe],
	template: ` <section class="feedback" [class.feedback-right]="correct === true" [class.feedback-wrong]="correct === false" [attr.aria-live]="live ? 'polite' : null">
		@if (heading) {
			<h3>
				{{ correct === true ? 'Đúng rồi' : correct === false ? 'Chưa đúng' : 'Đã ghi nhận' }}
			</h3>
		}
		@if (!compact && rows) {
			<table class="match-result">
				<thead><tr><th scope="col">Từ</th><th scope="col">Bạn nối</th><th scope="col">Đáp án đúng</th></tr></thead>
				<tbody>
					@for (row of rows; track $index) {
						<tr><th scope="row" lang="en">{{ row.word }}</th><td [class.is-wrong]="!row.right">@if (!row.right) { <span class="visually-hidden">Sai: </span> }{{ row.chosen }}</td><td>{{ row.expected }}</td></tr>
					}
				</tbody>
			</table>
		} @else if (!compact) {
			<dl class="answer-pair">
				<div><dt>Bạn trả lời</dt><dd>{{ answer | answerText: prompt }}</dd></div>
				@if (feedback && correct === false) {
					<div><dt>Đáp án đúng</dt><dd>{{ feedback | expectedAnswer: prompt }}</dd></div>
				}
			</dl>
		}
		@if (feedback) {
			@if (feedback.explanation) {
				<p class="explanation"><strong>{{ matching ? 'Mẹo nhớ:' : 'Vì sao:' }}</strong> {{ feedback.explanation }}</p>
			}
			@if (feedback.example) {
				<blockquote lang="en">{{ feedback.example }}</blockquote>
			}
			@if (feedback.transcript) {
				<details>
					<summary>Lời bản ghi</summary>
					<p class="passage" lang="en">@if (feedback.transcript | evidence: feedback.example; as part) {{{ part.before }}@if (part.match) {<mark>{{ part.match }}</mark>}{{ part.after }}}</p>
				</details>
			}
		}
		@if (nextDueAt) {
			<p class="muted">Ôn lại vào {{ nextDueAt | date: 'HH:mm, dd/MM' }}</p>
		}
	</section>`,
})
export class FeedbackComponent implements OnChanges {
	rows: MatchedPair[] | null = null;
	/** Matching questions carry a way to remember the words, not a reason. */
	matching = false;
	ngOnChanges() {
		this.rows = matchedPairs(this.answer, this.feedback, this.prompt);
		this.matching = !!this.prompt?.tiles?.length && !!this.prompt.options?.length;
	}
	@Input()
	answer: Answer | null = null;
	@Input()
	feedback: Feedback | null = null;
	@Input()
	correct: boolean | null = null;
	@Input()
	prompt: Prompt | null = null;
	@Input()
	nextDueAt: string | null = null;
	/** The options above already show both answers. */
	@Input()
	compact = false;
	@Input()
	heading = true;
	/** Announce only right after submitting, not for every item of a results list. */
	@Input()
	live = false;
}
export const UI = [
	CommonModule,
	FormsModule,
	ReactiveFormsModule,
	RouterLink,
	LearnerLabelPipe,
	FieldErrorPipe,
	HasTextPipe,
	AcceptedPartPipe,
	AnswerTextPipe,
	LessonTitlePipe,
	LessonObjectivePipe,
	RoomCodePipe,
	TextLanguagePipe,
	SkillGlyphComponent,
	AudioPlayerComponent,
	ProgressComponent,
	BackIconComponent,
	TopicMarkComponent,
	StepProgressComponent,
	PageHeaderComponent,
	PageStateComponent,
	PaginatorComponent,
	FieldComponent,
	FeedbackComponent,
] as const;
