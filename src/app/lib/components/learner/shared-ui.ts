import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnChanges, Output } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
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
	RoomCodePipe,
	TextLanguagePipe,
} from '../../pipes/learner-label.pipe';
import { SkillGlyphComponent } from './skill-glyph.component';
import { AudioPlayerComponent } from './audio-player.component';
@Component({
	selector: 'app-page-header',
	standalone: true,
	template: `
		<div class="page-heading">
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
		@if (!compact) {
			<dl class="answer-pair">
				<div><dt>Bạn trả lời</dt><dd>{{ answer | answerText: prompt }}</dd></div>
				@if (feedback && correct === false) {
					<div><dt>Đáp án đúng</dt><dd>{{ feedback | expectedAnswer: prompt }}</dd></div>
				}
			</dl>
		}
		@if (feedback) {
			@if (feedback.explanation) {
				<p class="explanation"><strong>Vì sao:</strong> {{ feedback.explanation }}</p>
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
export class FeedbackComponent {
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
	PageHeaderComponent,
	PageStateComponent,
	PaginatorComponent,
	FieldComponent,
	FeedbackComponent,
] as const;
