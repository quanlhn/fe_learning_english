import { OverlayModule } from "@angular/cdk/overlay";
import { CommonModule } from "@angular/common";
import { Component, ElementRef, EventEmitter, HostListener, Input, OnChanges, OnInit, Output, SimpleChanges, ViewChild } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { TranslateModule, TranslateService } from "@ngx-translate/core";
import { ImageResource } from "../../../../common/constants/image_resource";
import { FilterOperator } from "../../../../common/constants/enum/filter-operator.enum";
import { FilterPayload } from "../../../../screen/device-manage/device.config";

@Component({
    standalone: true,
    selector: "table_filter_button_component",
    templateUrl: "./table_filter_button.component.html",
    styleUrl: "./table_filter_button.component.scss",
    imports: [
        CommonModule,
        TranslateModule,
        OverlayModule,
        FormsModule
    ]
})
export class TableFilterButtonComponent implements OnInit, OnChanges {
    protected icon_close_modal = ImageResource.icon_close_modal;
    
    @Input() title = "";
    @Input() isOpen = false;
    @Input() inputValue: string = "";
    @Input() operator: number = FilterOperator.Contains;
    @Input() placeholder: string = "";
    @Output() emitResponse = new EventEmitter<any>();
    
    protected FilterOperator = FilterOperator;
    protected draftOperator: number = FilterOperator.Contains;
    protected draftInputValue: string = "";
    protected isInteractingInput: boolean = false;
    @ViewChild('inputRef') inputRef!: ElementRef<HTMLInputElement>;

    protected isFiltering: boolean = false;

    constructor(
        private elementRef: ElementRef,
        private translate: TranslateService
    ) {}

    @HostListener("document:click", ["$event"])
    onClickOutsideEvent(event: MouseEvent) {
        const target = event.target as HTMLElement;
        const clickedInsideDropdown = this.elementRef.nativeElement.contains(target);
        const clickedInsideDialog = 
            !!target.closest('.cdk-overlay-backdrop') || 
            !!target.closest('.cdk-overlay-pane') || 
            !!target.closest('.button-footer') || 
            !!target.closest('.main-content');

        if (
            !clickedInsideDropdown && 
            !clickedInsideDialog && 
            !this.isInteractingInput
        ) {
            this.isOpen = false;
        }
    }

    ngOnInit() {
        this.isFiltering = this.inputValue.length > 0;
    }

    ngOnChanges(changes: SimpleChanges) {
        this.isFiltering = this.inputValue.length > 0;
    }

    onToggle() {
        this.isOpen = !this.isOpen;

        if (this.isOpen) {
            this.draftInputValue = this.inputValue;
            this.draftOperator = this.operator;
        }
    }

    onReset() {
        this.inputValue = "";
        this.draftInputValue = "";
        this.operator = FilterOperator.Contains;
        this.draftOperator = FilterOperator.Contains;

        this.isOpen = !this.isOpen;
        let payload: FilterPayload = {
            deviceTypes: [],
            licenseCodes: [],
            versions: [],
            condition: null,
            sortBy: null,
            status: null,
            startDate: null,
            endDate: null
        };
        this.emitResponse.emit(payload);
    }

    onApply() {
        this.operator = this.draftOperator;
        this.inputValue = this.draftInputValue;
        this.isOpen = !this.isOpen;
        let payload: FilterPayload = {
            deviceTypes: [],
            licenseCodes: [],
            versions: [],
            condition: {
                operator: this.operator,
                value: this.inputValue
            },
            sortBy: null,
            status: null,
            startDate: null,
            endDate: null
        };
        this.emitResponse.emit(payload);
    }

    clearInput(evt: MouseEvent) {
        evt.preventDefault();
        this.draftInputValue = "";
        this.inputRef?.nativeElement?.focus();
    }
}