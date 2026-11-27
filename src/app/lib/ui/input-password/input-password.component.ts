import { CommonModule } from '@angular/common';
import {
	ChangeDetectionStrategy,
	ChangeDetectorRef,
	Component,
	DestroyRef,
	forwardRef,
	inject,
	Input,
	Injector,
	OnChanges,
	OnInit,
	SimpleChanges,
} from '@angular/core';
import {
	ControlValueAccessor,
	FormControl,
	FormsModule,
	NG_VALUE_ACCESSOR,
	NgControl,
	ReactiveFormsModule,
} from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ImageResource } from '../../../common/constants/image_resource';
import { InputError } from '../../../common/models/form-error.model';

@Component({
	selector: 'app-input-password',
	standalone: true,
	changeDetection: ChangeDetectionStrategy.OnPush,
	imports: [
		CommonModule,
		FormsModule,
		ReactiveFormsModule,
		TranslateModule,
	],
	templateUrl: './input-password.component.html',
	styleUrl: './input-password.component.scss',
	providers: [
		{
			provide: NG_VALUE_ACCESSOR,
			useExisting: forwardRef(() => InputPasswordComponent),
			multi: true,
		},
	],
})
export class InputPasswordComponent
	implements ControlValueAccessor, OnInit, OnChanges
{
	@Input() placeholder: string = '';
	@Input() fullWidth: boolean = true;
	@Input() isFormSubmitted: boolean = false;
	@Input() errors: InputError[] = [];
	@Input() onInputCallback?: () => void;
	@Input() iconEye: string = ImageResource.icon_eye;
	@Input() iconHideEye: string = ImageResource.icon_hide_eye;

	passwordVisible: boolean = false;
	actualValue: string = '';
	displayValue: string = '';
	isInvalid: boolean = false;
	activeErrors: InputError[] = [];

	private ngControl!: NgControl;
	private onChange: (value: string) => void = () => {};
	private onTouched: () => void = () => {};
	private destroyRef = inject(DestroyRef);
	private injector = inject(Injector);
	private cdr = inject(ChangeDetectorRef);

	ngOnInit(): void {
		this.ngControl = this.injector.get(NgControl, null, {
			self: true,
			optional: true,
		} as any) as NgControl;
		this.formControl?.statusChanges
			.pipe(takeUntilDestroyed(this.destroyRef))
			.subscribe(() => this.updateValidationState());
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes['isFormSubmitted']) {
			this.updateValidationState();
		}
	}

	get formControl(): FormControl {
		return this.ngControl?.control as FormControl;
	}

	private updateValidationState(): void {
		this.isInvalid = !!(
			this.formControl?.invalid &&
			(this.formControl?.dirty || this.isFormSubmitted)
		);
		this.activeErrors = this.isInvalid
			? this.errors.filter((e) => this.formControl.errors![e.key])
			: [];
		this.cdr.markForCheck();
	}

	writeValue(value: string): void {
		this.actualValue = value ?? '';
		this.updateDisplayValue();
		this.cdr.markForCheck();
	}

	registerOnChange(fn: (value: string) => void): void {
		this.onChange = fn;
	}

	registerOnTouched(fn: () => void): void {
		this.onTouched = fn;
	}

	onInput(event: Event): void {
		const input = event.target as HTMLInputElement;
		const cursorPosition = input.selectionStart || 0;
		const newDisplayValue = input.value;

		this.calculateActualValue(newDisplayValue, cursorPosition);
		this.updateDisplayValue();

		setTimeout(() => {
			input.setSelectionRange(cursorPosition, cursorPosition);
		}, 0);

		this.onChange(this.actualValue);
		this.updateValidationState();

		if (this.onInputCallback) {
			this.onInputCallback();
		}
	}

	calculateActualValue(newDisplayValue: string, cursorPosition: number): void {
		const oldLength = this.displayValue.length;
		const newLength = newDisplayValue.length;

		if (newLength > oldLength) {
			const addedChars = newLength - oldLength;
			const insertPosition = cursorPosition - addedChars;
			const newChars = newDisplayValue.substring(
				insertPosition,
				cursorPosition,
			);
			this.actualValue =
				this.actualValue.substring(0, insertPosition) +
				newChars +
				this.actualValue.substring(insertPosition);
		} else if (newLength < oldLength) {
			const deletedCount = oldLength - newLength;
			this.actualValue =
				this.actualValue.substring(0, cursorPosition) +
				this.actualValue.substring(cursorPosition + deletedCount);
		}
	}

	updateDisplayValue(): void {
		this.displayValue = this.passwordVisible
			? this.actualValue
			: '•'.repeat(this.actualValue.length);
	}

	togglePasswordVisibility(): void {
		this.passwordVisible = !this.passwordVisible;
		this.updateDisplayValue();
		this.cdr.markForCheck();
	}

	onBlur(): void {
		this.onTouched();
		this.cdr.markForCheck();
	}

	preventCopy(event: ClipboardEvent): void {
		event.preventDefault();
	}
	preventCut(event: ClipboardEvent): void {
		event.preventDefault();
	}
	preventPaste(event: ClipboardEvent): void {
		event.preventDefault();
	}
	preventContextMenu(event: MouseEvent): void {
		event.preventDefault();
	}
}
