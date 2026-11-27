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
import { Subject } from 'rxjs';
import { InputError } from '../../../common/models/form-error.model';
import { DropdownComponent } from '../dropdown/dropdown.component';
import { ImageResource } from '../../../common/constants/image_resource';
import { SelectOption } from '../../../common/models/select-option';

@Component({
  selector: 'app-search-select',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    TranslateModule,
    DropdownComponent,
  ],
  templateUrl: './search-select.component.html',
  styleUrl: './search-select.component.scss',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => SearchSelectComponent),
      multi: true,
    },
  ],
})
export class SearchSelectComponent<T = any>
  implements ControlValueAccessor, OnInit, OnChanges
{
  @Input() options: SelectOption<T>[] = [];
  @Input() placeholder: string = 'Search...';
  @Input() fullWidth: boolean = true;
  @Input() isFormSubmitted: boolean = false;
  @Input() errors: InputError[] = [];

  triggerDropdown$: Subject<void> = new Subject();

  selectedOption: SelectOption<T> | null = null;
  inputValue: string = '';
  filteredOptions: SelectOption<T>[] = [];
  isDropdownOpen = false;
  isInvalid = false;
  activeErrors: InputError[] = [];

  // Giống cơ chế isGroupSelected — tránh blur chạy trước khi selectOption xử lý xong
  private isOptionSelected = false;

  private ngControl!: NgControl;
  private onChange: (value: T | null) => void = () => {};
  private onTouched: () => void = () => {};
  private destroyRef = inject(DestroyRef);
  private injector = inject(Injector);
  private cdr = inject(ChangeDetectorRef);

  icon_drop_down = ImageResource.icon_drop_down;

  ngOnInit(): void {
    this.filteredOptions = [...this.options];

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
    if (changes['options']) {
      this.filteredOptions = [...this.options];
      if (this.selectedOption) {
        this.syncSelectedOption();
      }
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

  private syncSelectedOption(): void {
    this.selectedOption =
      this.options.find((o) => o.value === this.selectedOption?.value) ?? null;
    this.inputValue = this.selectedOption?.label ?? '';
  }

  // ControlValueAccessor
  writeValue(value: T | null): void {
    if (value === null || value === undefined) {
      this.selectedOption = null;
      this.inputValue = '';
    } else {
      this.selectedOption = this.options.find((o) => o.value === value) ?? null;
      this.inputValue = this.selectedOption?.label ?? '';
    }
    this.filteredOptions = [...this.options];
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

  onInputChange(value: string): void {
    this.inputValue = value;
    this.selectedOption = null;
    this.onChange(null);

    // Filter options theo label
    const search = value.toLowerCase().trim();
    this.filteredOptions = search
      ? this.options.filter((o) =>
          o.label.toLowerCase().includes(search)
        )
      : [...this.options];

    this.cdr.markForCheck();
  }

  selectOption(option: SelectOption<T>): void {
    this.isOptionSelected = true;

    this.selectedOption = option;
    this.inputValue = option.label;
    this.onChange(option.value);
    this.onTouched();
    this.filteredOptions = [...this.options];

    // Đóng dropdown
    this.triggerDropdown$.next();
    this.cdr.markForCheck();
    this.updateValidationState();
  }

  onBlur(): void {
    // Delay để selectOption chạy trước nếu user đang click vào option
    setTimeout(() => {
      if (this.isOptionSelected) {
        this.isOptionSelected = false;
        return;
      }

      const searchValue = this.inputValue?.trim() ?? '';

      if (searchValue === '') {
        this.clearSelection();
        return;
      }

      // Tìm exact match trước (case-sensitive), sau đó mới case-insensitive
      let matched: SelectOption<T> | null = null;

      for (const option of this.options) {
        if (option.label === searchValue) {
          matched = option;
          break;
        }
        if (
          !matched &&
          option.label.toLowerCase() === searchValue.toLowerCase()
        ) {
          matched = option;
        }
      }

      if (matched) {
        this.selectedOption = matched;
        this.inputValue = matched.label;
        this.onChange(matched.value);
      } else {
        this.clearSelection();
      }

      this.filteredOptions = [...this.options];
      this.isOptionSelected = false;
      this.cdr.markForCheck();
      this.updateValidationState();
    }, 180);
  }

  private clearSelection(): void {
    this.selectedOption = null;
    this.inputValue = '';
    this.onChange(null);
    this.onTouched();
    this.filteredOptions = [...this.options];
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