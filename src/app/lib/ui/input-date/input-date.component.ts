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
	ViewChild,
  ElementRef,
} from '@angular/core';
import {
	ControlValueAccessor,
	FormControl,
	FormsModule,
	NG_VALUE_ACCESSOR,
	NgControl,
	ReactiveFormsModule,
} from '@angular/forms';
import { MatDatepickerModule, MatDatepicker } from '@angular/material/datepicker';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { DateAdapter, MAT_DATE_FORMATS } from '@angular/material/core';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { InputError } from '../../../common/models/form-error.model';
import { ViEnDateAdapter } from './date-adapter';
import { EN_DATE_FORMATS, VI_DATE_FORMATS } from './date-formats';
import { CustomDateInputDirective } from '../../directives/customInputDate.directive';

@Component({
	selector: 'app-input-date',
	standalone: true,
	changeDetection: ChangeDetectionStrategy.OnPush,
	imports: [
		CommonModule,
		FormsModule,
		ReactiveFormsModule,
		TranslateModule,
		MatDatepickerModule,
		MatInputModule,
		MatFormFieldModule,
		CustomDateInputDirective,
	],
	templateUrl: './input-date.component.html',
	styleUrl: './input-date.component.scss',
	providers: [
		{
			provide: NG_VALUE_ACCESSOR,
			useExisting: forwardRef(() => InputDateComponent),
			multi: true,
		},
		// Provide adapter & formats ở component level để cô lập
		{ provide: DateAdapter, useClass: ViEnDateAdapter },
		{ provide: MAT_DATE_FORMATS, useValue: VI_DATE_FORMATS },
	],
})
export class InputDateComponent implements ControlValueAccessor, OnInit, OnChanges {
	@Input() placeholder: string = 'dd/MM/yyyy';
	@Input() label: string = '';
	@Input() fullWidth: boolean = true;
	@Input() isFormSubmitted: boolean = false;
	@Input() errors: InputError[] = [];
	@Input() minDate: Date | null = null;
	@Input() maxDate: Date | null = null;

	@ViewChild('picker') picker!: MatDatepicker<Date>;
  @ViewChild('inputDate') input!: ElementRef<HTMLInputElement>;

	/** Internal FormControl để bind với mat-datepicker */
	internalControl = new FormControl<Date | null>(null);

	isInvalid: boolean = false;
	activeErrors: InputError[] = [];

	private ngControl!: NgControl;
	private onChange: (value: Date | null) => void = () => {};
	private onTouched: () => void = () => {};
	private destroyRef = inject(DestroyRef);
	private injector = inject(Injector);
	private cdr = inject(ChangeDetectorRef);
	private translate = inject(TranslateService);

	// Inject adapter ở component level (ViEnDateAdapter)
	private dateAdapter = inject(DateAdapter) as ViEnDateAdapter;
	private dateFormats = inject(MAT_DATE_FORMATS);

	ngOnInit(): void {
		this.ngControl = this.injector.get(NgControl, null, {
			self: true,
			optional: true,
		} as any) as NgControl;

		// Sync validation state từ outer FormControl
		this.formControl?.statusChanges
			.pipe(takeUntilDestroyed(this.destroyRef))
			.subscribe(() => this.updateValidationState());

		// Propagate value ra ngoài khi internal control thay đổi
		this.internalControl.valueChanges
			.pipe(takeUntilDestroyed(this.destroyRef))
			.subscribe((date) => {
				this.onChange(date ?? null);
				this.onTouched();
				this.updateValidationState();
			});

		// Lắng nghe thay đổi ngôn ngữ
		this.applyLocale(this.translate.currentLang ?? this.translate.defaultLang ?? 'vi');

		this.translate.onLangChange
			.pipe(takeUntilDestroyed(this.destroyRef))
			.subscribe(({ lang }) => {
				this.applyLocale(lang);
				this.cdr.markForCheck();
			});
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes['isFormSubmitted']) {
			this.updateValidationState();
		}
	}

	get formControl(): FormControl {
		return this.ngControl?.control as FormControl;
	}

	/** Áp dụng locale: cập nhật DateAdapter + MAT_DATE_FORMATS */
	private applyLocale(lang: string): void {
		const locale = lang === 'vi' ? 'vi' : 'en';
		this.dateAdapter.setAppLocale(locale);

		// Swap format object in-place để MAT_DATE_FORMATS token (đã inject) được cập nhật
		const newFormats = locale === 'vi' ? VI_DATE_FORMATS : EN_DATE_FORMATS;
		Object.assign(this.dateFormats, newFormats);
	}

	private updateValidationState(): void {
		this.isInvalid = !!(
			this.formControl?.invalid &&
			(this.formControl?.dirty || this.isFormSubmitted)
		);
		this.activeErrors = this.isInvalid
			? this.errors.filter((e) => this.formControl?.errors?.[e.key])
			: [];
		this.cdr.markForCheck();
	}

	// ─── ControlValueAccessor ───────────────────────────────────────────────

	writeValue(value: Date | null): void {
		this.internalControl.setValue(value ?? null, { emitEvent: false });
		this.cdr.markForCheck();
	}

	registerOnChange(fn: (value: Date | null) => void): void {
		this.onChange = fn;
	}

	registerOnTouched(fn: () => void): void {
		this.onTouched = fn;
	}

	setDisabledState(isDisabled: boolean): void {
		isDisabled
			? this.internalControl.disable({ emitEvent: false })
			: this.internalControl.enable({ emitEvent: false });
		this.cdr.markForCheck();
	}

	// ─── UI Handlers ────────────────────────────────────────────────────────

	openPicker(): void {
		if (this.internalControl.disabled) {
      return
		}

    this.picker?.open();
    console.count();
    setTimeout(() => {
      if (this.input) {
        this.input.nativeElement.focus();
      }
    }, 200)
	}

	clearDate(event: MouseEvent): void {
		event.stopPropagation();
		this.internalControl.setValue(null);
		this.onChange(null);
		this.onTouched();
		this.cdr.markForCheck();
	}

	get hasValue(): boolean {
		return !!this.internalControl.value;
	}

	get isDisabled(): boolean {
		return this.internalControl.disabled;
	}
}