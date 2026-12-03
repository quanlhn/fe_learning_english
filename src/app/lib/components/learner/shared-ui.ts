import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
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
	ExpectedAnswerPipe,
	FieldErrorPipe,
	HasTextPipe,
	LearnerLabelPipe,
} from '../../pipes/learner-label.pipe';
@Component({
	selector: 'app-page-header',
	standalone: true,
	template: `
		<div class="page-heading">
			<div>
				<!-- <p class="eyebrow">{{ eyebrow }}</p> -->
				<h1>{{ title }}</h1>
				<p class="muted">{{ subtitle }}</p>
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
	@Input()
	eyebrow = 'ENGLISH PRACTICE';
}
@Component({
	selector: 'app-page-state',
	standalone: true,
	template:
		'@if (loading) { <div class="state-panel" role="status"><span class="spinner-border spinner-border-sm" aria-hidden="true"></span> Đang tải dữ liệu…</div> } @if (error) { <div class="alert alert-danger" role="alert">{{ error }} @if (retryable) { <button class="btn btn-outline-danger" (click)="retry.emit()">Thử lại</button> }</div> }',
})
export class PageStateComponent {
	@Input()
	loading = false;
	@Input()
	error = '';
	@Input()
	retryable = true;
	@Output()
	retry = new EventEmitter<void>();
}
@Component({
	selector: 'app-paginator',
	standalone: true,
	template:
		'@if (total > size) { <nav class="paginator" aria-label="Phân trang"><button class="btn btn-outline-primary" [disabled]="page === 0 || busy" (click)="pageChange.emit(page - 1)">Trước</button><span>Trang {{ page + 1 }} · {{ total }} mục</span><button class="btn btn-outline-primary" [disabled]="(page + 1) * size >= total || busy" (click)="pageChange.emit(page + 1)">Tiếp</button></nav> }',
})
export class PaginatorComponent {
	@Input()
	page = 0;
	@Input()
	size = 12;
	@Input()
	total = 0;
	@Input()
	busy = false;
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
	selector: 'app-feedback',
	standalone: true,
	imports: [CommonModule, AnswerTextPipe, ExpectedAnswerPipe],
	template: ` <section
		class="feedback"
		[class.feedback-wrong]="correct === false"
		aria-live="polite"
	>
		<h3>
			{{
				correct === true
					? 'Chính xác!'
					: correct === false
						? 'Cùng xem lại nhé'
						: 'Hoạt động đã được ghi nhận'
			}}
		</h3>
		<p>
			<span class="muted">Bạn trả lời:</span> {{ answer | answerText: prompt }}
		</p>
		@if (feedback) {
			<p>
				<span class="muted">Đáp án được chấp nhận:</span>
				{{ feedback | expectedAnswer: prompt }}
			</p>
			@if (feedback.explanation) {
				<p>{{ feedback.explanation }}</p>
			}
			@if (feedback.example) {
				<blockquote>{{ feedback.example }}</blockquote>
			}
			@if (feedback.transcript) {
				<details open>
					<summary>Bản chép lời</summary>
					<p class="passage">{{ feedback.transcript }}</p>
				</details>
			}
		}
		@if (nextDueAt) {
			<p class="mb-0">
				Lần ôn tiếp theo: {{ nextDueAt | date: 'dd/MM/yyyy HH:mm' }}
			</p>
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
	PageHeaderComponent,
	PageStateComponent,
	PaginatorComponent,
	FieldComponent,
	FeedbackComponent,
] as const;
