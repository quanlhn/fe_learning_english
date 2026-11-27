import { OverlayModule } from "@angular/cdk/overlay";
import { CommonModule } from "@angular/common";
import { AfterViewInit, ChangeDetectorRef, Component, ElementRef, EventEmitter, HostListener, Input, OnInit, Output, ViewChild } from "@angular/core";
import { FormGroup, FormsModule } from "@angular/forms";
import { NbAutocompleteModule, NbCheckboxModule, NbIconModule, NbInputModule } from "@nebular/theme";
import { TranslateModule } from "@ngx-translate/core";
import { RemoveVietnameseDiacritics } from "../../../pipes/removeVietnameseDiacritics";
import { ImageResource } from "../../../../common/constants/image_resource";

@Component({
    standalone: true,
    selector: 'select_component',
    templateUrl: './select.component.html',
    styleUrl: './select.component.scss',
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

export class SelectComponent implements OnInit, AfterViewInit {
    protected icon_arrow_down_black: string = ImageResource.icon_arrow_down_black;

    @Input() group: FormGroup | null = null;
    @Input() controlName: string | null = null;
    @Input() placeholder: string = '';
    @Input() defaultValue: any;
    @Input() invalid: boolean = false;
    @Input() isFormDisabled = false;
    @Input() isRequired: boolean = false;

    private _options: Option[] = [];
    @Input() set options(opts: Option[]) {
        this._options = opts.map(o => ({ label: o.label.trim(), value: o.value }))
    }
    get options() {
        return this._options
    }
    selectedValue: any;
    selectedLabel: string = "";

    autoCompleteWidth = 420;
    @ViewChild('searchMultiInputWrapper') searchMultiInputWrapper!: ElementRef;
    @ViewChild('autoCompleteRef') autoCompleteRef!: ElementRef;
    isOverlayOpen = false
    suggestSelection = -1;

    @Output() emitResponse = new EventEmitter();

    constructor(
        private cdr: ChangeDetectorRef,
        private removeDiacrit: RemoveVietnameseDiacritics,
        private elementRef: ElementRef
    ) { }

    @HostListener("document:click", ["$event"])
    onClickOutsideEvent(event: MouseEvent) {
        const target = event.target as HTMLElement;
        const clickedInsideDropdown = this.elementRef.nativeElement.contains(target);
        const clickedInsideDialog = 
            !!target.closest('.cdk-overlay-backdrop') || 
            !!target.closest('.cdk-overlay-pane') || 
            !!target.closest('.button-footer') || 
            !!target.closest('.main-content');

        if (!clickedInsideDropdown && !clickedInsideDialog) {
            this.isOverlayOpen = false;
            this.isInteractingWithOverlay = false;
        }
    }

    ngOnInit(): void {
        let matchedOption = this.options.find(
            o => o.value === this.defaultValue
        )

        if (matchedOption) {
            this.selectedValue = matchedOption.value;
            this.selectedLabel = matchedOption.label;
        }
    }

    ngAfterViewInit(): void {
        setTimeout(() => {
            this.autoCompleteWidth = this.searchMultiInputWrapper.nativeElement.offsetWidth
        });
    }

    isInteractingWithOverlay = false;

    toggle() {
        this.isOverlayOpen = !this.isOverlayOpen;
        this.isInteractingWithOverlay = this.isOverlayOpen;
    }

    fadeCloseOnScroll(){
        this.isInteractingWithOverlay = false;
        this.isOverlayOpen = false;
        this.suggestSelection = -1;
    }
    @HostListener("window:keydown", ["$event"])
    onKeyDown(event: KeyboardEvent) {
        if (event.key === 'Enter') {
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
            this.suggestSelection = this.options.length - 1;
        } else {
            this.suggestSelection--;
        }
        this.scrollToSelectedOption();
    }

    onPressArrowDown() {
        if (this.suggestSelection >= this.options.length - 1) {
            this.suggestSelection = 0;
        } else {
            this.suggestSelection++;
        }
        this.scrollToSelectedOption();
    }

    scrollToSelectedOption() {
        if (this.autoCompleteRef && this.suggestSelection >= 0 && this.options.length > 0) {
            const container = this.autoCompleteRef.nativeElement;
            const selectedElement = container.querySelectorAll('.option')[this.suggestSelection];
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
        if (this.suggestSelection >= 0 && this.suggestSelection < this.options.length) {
            const suggestedOption = this.options[this.suggestSelection];
            this.selectedValue = suggestedOption.value;
            this.selectedLabel = suggestedOption.label;
            this.emitResponse.emit(this.selectedValue);
        }

        this.hiddenAutoComplete();
        this.isInteractingWithOverlay = false;
        this.suggestSelection = -1; 
    }

    onSelect(index: number) {
        const suggestedOption = this.options[index];
        this.selectedValue = suggestedOption.value;
        this.selectedLabel = suggestedOption.label;
        this.hiddenAutoComplete();
        this.isInteractingWithOverlay = false;
        this.emitResponse.emit(this.selectedValue);
        this.suggestSelection = -1;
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

    hiddenAutoComplete() {
        if (this.options && this.options.length > 0) {
            this.isOverlayOpen = false
        }
    }

    showAutoComplete() {
        if (this.options && this.options.length > 0) {
            this.isOverlayOpen = true
        }
    }
}

interface Option {
    label: string,
    value: any
}