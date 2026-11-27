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
import { InputError } from '../../../common/models/form-error.model';
import { DropdownComponent } from '../dropdown/dropdown.component';
import { Subject } from 'rxjs';
import { ImageResource } from '../../../common/constants/image_resource';
import { SelectOption } from '../../../common/models/select-option';


@Component({
	selector: 'app-select',
	standalone: true,
	changeDetection: ChangeDetectionStrategy.OnPush,
	imports: [
		CommonModule,
		FormsModule,
		ReactiveFormsModule,
		TranslateModule,
		DropdownComponent,
	],
	templateUrl: './select.component.html',
	styleUrl: './select.component.scss',
	providers: [
		{
			provide: NG_VALUE_ACCESSOR,
			useExisting: forwardRef(() => SelectComponent),
			multi: true,
		},
	],
})
export class SelectComponent<T = any>
	implements ControlValueAccessor, OnInit, OnChanges
{
	@Input() options: SelectOption<T>[] = [];
	@Input() placeholder: string = 'Select';
	@Input() fullWidth: boolean = true;
	@Input() isFormSubmitted: boolean = false;
	@Input() errors: InputError[] = [];
	triggerDropdown$: Subject<void> = new Subject();

	selectedOption: SelectOption<T> | null = null; // single select
	value: T | null = null;
	isInvalid: boolean = false;
	activeErrors: InputError[] = [];
	isDropdownOpen = false;

	private ngControl!: NgControl;
	private onChange: (value: T | null) => void = () => {};
	private onTouched: () => void = () => {};
	private destroyRef = inject(DestroyRef);
	private injector = inject(Injector);
	private cdr = inject(ChangeDetectorRef);

	icon_drop_down = ImageResource.icon_drop_down;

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

		// Khi options thay đổi, sync lại selectedOption theo value hiện tại
		if (changes['options'] && this.value !== null) {
			this.syncSelectedOption();
		}
	}

	get formControl(): FormControl {
		return this.ngControl?.control as FormControl;
	}

	get displayLabel(): string {
		return this.selectedOption?.label ?? '';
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

	/** Tìm lại selectedOption dựa trên value hiện tại (dùng khi options load sau) */
	private syncSelectedOption(): void {
		this.selectedOption =
			this.options.find((o) => o.value === this.value) ?? null;
	}

	// ControlValueAccessor
	writeValue(value: T | null): void {
		this.value = value ?? null;
		this.syncSelectedOption();
		this.cdr.markForCheck();
	}

	registerOnChange(fn: (value: T | null) => void): void {
		this.onChange = fn;
	}

	registerOnTouched(fn: () => void): void {
		this.onTouched = fn;
	}

	setDisabledState(isDisabled: boolean): void {
		isDisabled ? this.formControl?.disable() : this.formControl?.enable();
		this.cdr.markForCheck();
	}

	/** Gọi khi user click vào một option trong list */
	selectOption(option: SelectOption<T>): void {
		// Nếu click vào option đang được chọn + removable => bỏ chọn
		this.triggerDropdown$.next();

		this.selectedOption = option;
		this.value = option.value;
		this.onChange(this.value);
		this.onTouched();
		this.cdr.markForCheck();
		this.updateValidationState();
	}

	clearSelection(): void {
		this.selectedOption = null;
		this.value = null;
		this.onChange(null);
		this.onTouched();
		this.cdr.markForCheck();
	}

	isSelected(option: SelectOption<T>): boolean {
		return this.selectedOption?.value === option.value;
	}

	onDropdownOpenChange(isOpen: boolean): void {
		this.isDropdownOpen = isOpen;
		this.cdr.markForCheck();
	}
}
