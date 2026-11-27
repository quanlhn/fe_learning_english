import { CommonModule } from "@angular/common";
import { Component, ChangeDetectionStrategy, forwardRef, OnInit, OnChanges, Input, inject, DestroyRef, Injector, ChangeDetectorRef, SimpleChanges } from "@angular/core";
import { FormsModule, ReactiveFormsModule, NG_VALUE_ACCESSOR, ControlValueAccessor, NgControl, FormControl } from "@angular/forms";
import { TranslateModule } from "@ngx-translate/core";
import { InputError } from "../../../common/models/form-error.model";
import { takeUntilDestroyed } from '@angular/core/rxjs-interop'

@Component({
  selector: 'app-input',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, TranslateModule],
  templateUrl: './input.component.html',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => InputComponent),
      multi: true,
    },
  ],
})
export class InputComponent implements ControlValueAccessor, OnInit, OnChanges {
  @Input() placeholder: string = '';
  @Input() type: string = 'text';
  @Input() isFormSubmitted: boolean = false;
  @Input() trimOnBlur: boolean = true;
  @Input() errors: InputError[] = [];

  value: string = '';
  isInvalid = false;
  activeErrors: InputError[] = [];

  private ngControl!: NgControl;
  private onChange: (value: string) => void = () => {};
  private onTouched: () => void = () => {};
  private destroyRef = inject(DestroyRef);

  constructor(private injector: Injector, private cdr: ChangeDetectorRef) {}

  ngOnInit(): void {
    this.ngControl = this.injector.get(NgControl, null, { self: true, optional: true } as any) as NgControl;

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
      ? this.errors.filter(e => this.formControl.errors![e.key])
      : [];
    this.cdr.markForCheck();
  }

  writeValue(value: string): void {
    this.value = value ?? '';
    this.cdr.markForCheck();
  }

  registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  onInput(event: Event): void {
    const val = (event.target as HTMLInputElement).value;
    this.value = val;
    this.onChange(val);
  }

  onBlur(event: Event): void {
    if (this.trimOnBlur) {
      const val = (event.target as HTMLInputElement).value.trim();
      this.value = val;
      this.onChange(val);
    }
    this.onTouched();
    this.cdr.markForCheck();
  }
}