import { ConnectedPosition, OverlayModule } from "@angular/cdk/overlay";
import { CommonModule } from "@angular/common";
import { AfterViewInit, ChangeDetectorRef, Component, ElementRef, HostListener, Input, OnInit, ViewChild } from "@angular/core";
import { FormGroup, FormsModule } from "@angular/forms";
import { NbAutocompleteModule, NbCheckboxModule, NbIconModule, NbInputModule } from "@nebular/theme";
import { TranslateModule } from "@ngx-translate/core";
import { RemoveVietnameseDiacritics } from "../../../pipes/removeVietnameseDiacritics";
import { ImageResource } from "../../../../common/constants/image_resource";

@Component({
    standalone: true,
    selector: 'multi_select_input',
    templateUrl: './multi_select_input.component.html',
    styleUrl: './multi_select_input.component.scss',
    imports: [
        FormsModule,
        CommonModule,
        NbInputModule,
        NbCheckboxModule,
        NbAutocompleteModule,
        NbIconModule,
        OverlayModule,
        TranslateModule,
    ],
    providers: [RemoveVietnameseDiacritics]
})

export class MultiSelectInputComponent implements OnInit, AfterViewInit {
    protected icon_close_gray = ImageResource.icon_close_modal;

    @Input() group: FormGroup | null = null;
    @Input() controlName: string | null = null;
    @Input() placeholder: string = '';
    @Input() defaultValues: string[] = [];
    @Input() invalid: boolean = false;
    @Input() regex: any;
    @Input() regexName?: string;
    @Input() isFormDisabled = false;
    @Input() isRequired: boolean = false;
    @Input() existedItems?: Map<string, any>;
    @Input() uniqueValiList: string[] = [];

    allOptions: Option[] = [];
    selectedLabels: string[] = [];
    selectedValues: string[] = [];
    input: string = '';
    isGroupBottom = true;
    autoCompleteWidth = 420;

    private _options: Option[] = [];

    @Input() set options(opts: Option[]) {
        this._options = opts.map(o => ({ label: o.label.trim(), value: o.value }))
    }
    get options() {
        return this._options
    }

    @ViewChild('searchMultiInputWrapper') searchMultiInputWrapper!: ElementRef;
    @ViewChild('inputRef') inputRef!: ElementRef<HTMLInputElement>;
    @ViewChild('autoCompleteRef') autoCompleteRef!: ElementRef;

    isOverlayOpen = false

    get formControl() {
        return this.controlName ? this.group?.get(this.controlName) : null;
    }

    suggestSelection = -1;


    @Input() positions: ConnectedPosition[] = [
        {
            originX: 'center',
            originY: 'top',
            overlayX: 'center',
            overlayY: 'bottom',
        }
    ];
    
    constructor(
        private cdr: ChangeDetectorRef,
        private removeDiacrit: RemoveVietnameseDiacritics
    ) { }

    ngOnInit(): void {
        this.allOptions = this.options;
        this.selectedValues = [...this.defaultValues];
        let initOptionMap = new Map(this.options.map(
            option => [option.value, option.label]
        ));
        this.selectedLabels = [];
        this.selectedValues.forEach(value => {
            let label = initOptionMap.get(value);
            if (label && label.trim().length > 0) {
                this.selectedLabels.push(label)
            }
        });

        if(this.selectedLabels.length === 0){
            /** Không tìm thấy các labels đã chọn trong value **/
            this.selectedValues = [];
            this.formControl?.setValue([], {emitEvent: false});
        }
    }

    ngAfterViewInit(): void {
        setTimeout(() => {
            this.autoCompleteWidth = this.searchMultiInputWrapper.nativeElement.offsetWidth
            if (this.selectedValues.length !== 0 && this.inputRef && this.inputRef.nativeElement) {
                this.hiddenInput()
            }
        });
    }

    isInteractingWithOverlay = false;
    isInputFocus = false;

    onBlurInput() {
        if (this.isInteractingWithOverlay === true) {
            return
        }
        
        if (this.input !== '') {
            this.setValue();
        }

        this.suggestSelection = -1;

        this.hiddenAutoComplete();
        if (this.selectedValues.length > 0) {
            /** Nếu đã có value được chọn thì khi blur không cần hiển thị input **/
            this.hiddenInput();
        } else {
            /** Nếu không có value được chọn thì khi blur sẽ hiển thị input **/
            this.showInput();
        }
        this.isBackspacePressed = false;
        this.lastGroupTagSelected = false;
    }

    resetInput() {
        if (this.input !== '') {
            this.input = '';
        }
    }

    calculateWidth(): number {
        const minChars = 5;
        const maxChars = 60;

        if (this.selectedLabels.length === 0) {
            return maxChars
        }
        const textLength = this.input ? this.input.length : 0;

        return Math.min(Math.max(textLength + 2, minChars), maxChars);
    }

    onFocusInput() {
        if (this.inputRef && !this.isFormDisabled) {
            this.suggestSelection = -1;
            let valueInput = this.input.trim();
            this.allOptions = this.options.filter(option => option.label.includes(valueInput));
            this.showAutoComplete();
            this.showInput();
            this.focusInput();
        }
    }

    fadeCloseOnScroll(){
        this.isInteractingWithOverlay = false;
        this.isOverlayOpen = false;
        this.suggestSelection = -1;
        this.allOptions = [...this.options];
    }

    onChangeInput() {
        if(this.input.length === 0){
            this.allOptions = [...this.options];
            this.suggestSelection = -1;
            return;
        }

        let valueInput = this.input.trim();
        this.allOptions = this.options.filter(
            option => option.label.toLowerCase().includes(valueInput.toLowerCase())
        );
        this.suggestSelection = -1;
    }

    onKeyDown(event: KeyboardEvent) {
        this.onKeyDownBackspace(event)
        if (event.key === 'Enter' || event.key === ',') {
            this.onEnterInput(event);
        }
        if (event.key === 'ArrowUp') {
            this.onPressArrowUp();
        }
        if (event.key === 'ArrowDown') {
            this.onPressArrowDown();
        }

    }

    onPressArrowUp() {
        if (this.suggestSelection <= 0) {
            this.suggestSelection = this.allOptions.length - 1;
        } else {
            this.suggestSelection--;
        }
        this.scrollToSelectedOption();
    }

    onPressArrowDown() {
        if (this.suggestSelection >= this.allOptions.length - 1) {
            this.suggestSelection = 0;
        } else {
            this.suggestSelection++;
        }
        this.scrollToSelectedOption();
    }

    scrollToSelectedOption() {
        if (this.autoCompleteRef && this.suggestSelection >= 0 && this.allOptions.length > 0) {
            const container = this.autoCompleteRef.nativeElement;
            const selectedElement = container.querySelectorAll('.nb-checkbox')[this.suggestSelection];
            if (selectedElement) {
                const containerRect = container.getBoundingClientRect();
                const elementRect = selectedElement.getBoundingClientRect();
                const isAboveViewport = elementRect.top < containerRect.top;
                const isBelowViewport = elementRect.bottom > containerRect.bottom;

                if (isAboveViewport) {
                    container.scrollTop = selectedElement.offsetTop;
                } else if (isBelowViewport) {
                    container.scrollTop = selectedElement.offsetTop - (containerRect.height - elementRect.height);
                }
            }
        }
    }

    onEnterInput(event: any) {
        event.preventDefault();
        this.setValue();
    }

    setValue(){
        this.markFieldAsDirty();
        let inputValue = this.removeDiacrit.transform(this.input.trim()).toLowerCase();

        if (this.suggestSelection >= 0 && this.suggestSelection < this.allOptions.length) {
            const suggestedOption = this.allOptions[this.suggestSelection];
            this.onToggleOption(!this.selectedValues.includes(suggestedOption.value), suggestedOption)
            return;
        }

        if (inputValue === '') {
            this.hiddenAutoComplete();
            this.blurInput();
            if (this.selectedValues.length > 0) {
                /** Nếu đã có value được chọn thì khi blur không cần hiển thị input **/
                this.hiddenInput();
            }
            return;
        }

        if (this.formControl?.invalid) {
            this.hiddenAutoComplete();
            return;
        }

        const matchedOption = this.options.find(
            option => this.removeDiacrit.transform(option.label.toLowerCase()).startsWith(inputValue)
        );

        if (matchedOption) {
            let existed = this.selectedValues.find(v => v === matchedOption.value);
            if (!existed) {
                this.selectedValues.push(matchedOption.value);
                this.selectedLabels.push(matchedOption.label);
            }
        }

        this.formControl?.setValue(this.selectedValues);
        this.resetInput();
        this.onFocusInput();
        this.hiddenAutoComplete();
        this.updateOverlayPosition();
        this.suggestSelection = -1; 
    }

    onToggleOption(checked: any, option: Option, index?: number) {
        this.markFieldAsDirty();
        let valueInput = this.input.trim();
        const existed = this.selectedValues.find(v => v === option.value);
        if (!existed) {
            if (index) {
                this.suggestSelection = index;
            }
            this.selectedValues.push(option?.value);
            this.selectedLabels.push(option?.label);
            if (valueInput !== '') {
                this.input = '';
            }
            this.onChangeInput();
        } else {
            this.selectedValues = this.selectedValues.filter(value => value !== option?.value);
            this.selectedLabels = this.selectedLabels.filter(label => label !== option?.label);
        }
        this.formControl?.setValue(this.selectedValues);

        this.focusInput()
        this.updateOverlayPosition()
    }

    scrollPosition: number = 0;
    updateOverlayPosition() {
        if (this.autoCompleteRef && this.autoCompleteRef.nativeElement) {
            this.scrollPosition = this.autoCompleteRef.nativeElement.scrollTop;
        }
        this.isOverlayOpen = false
        this.cdr.detectChanges();
        this.isOverlayOpen = true

        setTimeout(() => {
            if (this.autoCompleteRef && this.autoCompleteRef.nativeElement) {
                this.autoCompleteRef.nativeElement.scrollTop = this.scrollPosition;
            }
        }, 0);
    }

    onRemoveOption(event: any, label: string, index: number) {
        if (!this.isFormDisabled) {
            // bỏ stopPropagation thì sau khi remove input vẫn được focus
            if (event instanceof MouseEvent) {
                event.stopPropagation();
            }

            this.markFieldAsDirty();
            let valueInput = this.input.trim();

            let removedOption = this.options.find(option => option.label === label);
            this.selectedLabels = this.selectedLabels.filter(l => l !== label);
            if (removedOption) {
                this.selectedValues = this.selectedValues.filter(v => v !== removedOption?.value);
            } else {
                /**
                 * Loại bỏ option mà người dùng tự định nghĩa (không có trong hộp option),
                 * Tự định nghĩa nên label === value
                 */
                const filterValues = this.selectedValues.filter(v => v !== label);
                if (this.selectedValues.length !== filterValues.length) {
                    this.selectedValues = filterValues
                } else {
                    // trường hợp đổi list options (vd: đổi family)
                    // => k tìm thấy removed option, trong list selectedValues cũng không có labels đó
                    this.selectedValues.splice(index, 1)
                }
            }

            this.formControl?.setValue(this.selectedValues);
            if (this.isInputFocus) {
                if (this.inputRef) {
                    this.inputRef.nativeElement.focus()
                    this.updateOverlayPosition()
                }
            } else {
                this.hiddenAutoComplete();
            }

            if (this.selectedValues.length === 0 && this.selectedLabels.length === 0) {
                this.showInput();
            }

            this.validateControl(valueInput);
        }
    }

    markFieldAsDirty() {
        this.formControl?.markAsDirty();
    }

    hiddenAutoComplete() {
        if (this.allOptions && this.allOptions.length > 0) {
            this.isOverlayOpen = false
        }
    }

    showAutoComplete() {
        if (this.allOptions && this.allOptions.length > 0) {
            this.isOverlayOpen = true
        }
    }

    hiddenInput() {
        this.isInputFocus = false
        this.inputRef.nativeElement.style.display = 'none';
    }

    showInput() {
        this.inputRef.nativeElement.style.display = 'block';
    }

    focusInput() {
        this.isInputFocus = true
        this.inputRef.nativeElement.focus();
    }

    blurInput() {
        this.isInputFocus = false
        this.inputRef.nativeElement.blur();
    }

    validateControl(value: string) {
        // if (this.isRequired) {
        //     if (this.selectedValues.length === 0 && !this.formControl?.hasError(FormValidate.REQUIRED)) {
        //         this.formControl?.setErrors({
        //             [FormValidate.REQUIRED]: true
        //         });
        //         return;
        //     }
        // }

        // if ((value?.trim() === '' || value === null || value === undefined) && !this.isRequired) {
        //     this.setControlNoneErrors();
        //     return;
        // }

        // if (this.existedItems?.has(value.toLowerCase())) {
        //     this.formControl?.setErrors({
        //         macExisted: true
        //     });
        // } else if (this.uniqueValiList.includes(value)) {
        //     this.formControl?.setErrors({
        //         nameExisted: true
        //     });
        //     return;
        // } else if (this.regex && !this.regex.test(value) && (value !== '' && !this.formControl?.hasError('required'))) {
        //     // this.setControlErrors();
        //     return;
        // } else if (this.regex && this.regex.test(value)) {
        //     this.setControlNoneErrors();
        //     return;
        // }
    }

    setControlNoneErrors() {
        this.formControl?.setErrors(null);
    }

    validateDuplicateControl(value: string) { }

    isBackspacePressed = false;
    lastGroupTagSelected = false;
    onKeyDownBackspace(event: KeyboardEvent) {
        // Nếu là phím backspace và input rỗng
        if (event.key === 'Backspace' && this.input === '') {
            // Nếu nhấn backspace lần thứ hai khi đã chọn tag cuối cùng
            if (this.lastGroupTagSelected && this.isBackspacePressed) {
                const listIPs = this.selectedValues
                if (listIPs.length > 0) {
                    this.onRemoveOption(undefined, this.selectedLabels[listIPs.length - 1], listIPs.length - 1)
                }
                this.isBackspacePressed = false;
                this.lastGroupTagSelected = false;
            } else {
                this.isBackspacePressed = true;
                this.lastGroupTagSelected = true;
            }


        } else {
            this.isBackspacePressed = false;
            this.lastGroupTagSelected = false;
        }
    }
}

interface Option {
    label: string,
    value: string
}