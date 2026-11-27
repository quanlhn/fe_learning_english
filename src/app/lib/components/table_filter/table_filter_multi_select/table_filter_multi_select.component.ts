import { ConnectedPosition, OverlayModule } from "@angular/cdk/overlay";
import { CommonModule } from "@angular/common";
import { Component, ElementRef, EventEmitter, HostListener, Input, OnChanges, OnInit, Output, SimpleChanges, ViewChild } from "@angular/core";
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule } from "@angular/forms";
import { TranslateModule, TranslateService } from "@ngx-translate/core";
import { ImageResource } from "../../../../common/constants/image_resource";
import { FilterOperator } from "../../../../common/constants/enum/filter-operator.enum";
import { MultiSelectInputComponent } from "../multi_select_input/multi_select_input.component";
import { FilterPayload } from "../../../../screen/device-manage/device.config";

@Component({
    standalone: true,
    selector: "table_filter_multi_select_component",
    templateUrl: "./table_filter_multi_select.component.html",
    styleUrl: "./table_filter_multi_select.component.scss",
    imports: [
        CommonModule,
        TranslateModule,
        OverlayModule,
        FormsModule,
        MultiSelectInputComponent,
        ReactiveFormsModule
    ]
})
export class TableFilterMultiSelectComponent implements OnInit, OnChanges {
    protected icon_close_modal = ImageResource.icon_close_modal;
    
    @Input() title = "";
    @Input() isOpen = false;
    @Input() inputValue: string = "";
    @Input() options: Option[] = [];
    @Input() placeholder: string = "";
    @Input() defaultValues: string[] = [];
    @Output() emitResponse = new EventEmitter<any>();
    
    protected FilterOperator = FilterOperator;
    protected draftInputValue: string = "";
    protected isInteractingInput: boolean = false;

    protected formData!: FormGroup;
    protected isFiltering: boolean = false;

    constructor(
        private elementRef: ElementRef,
        private translate: TranslateService,
        private formBuilder: FormBuilder
    ) {}

    @HostListener("document:click", ["$event"])
    onClickOutsideEvent(event: MouseEvent) {
        const target = event.target as HTMLElement;
        const clickedInsideDropdown = this.elementRef.nativeElement.contains(target);
        const clickedInsideDialog = 
            !!target.closest('.cdk-overlay-backdrop') || 
            !!target.closest('.cdk-overlay-pane') || 
            !!target.closest('.button-footer') || 
            !!target.closest('.main-content') ||
            !!target.closest('.select-label') || 
            !!target.closest('.nb-checkbox'); 

        if (
            !clickedInsideDropdown && 
            !clickedInsideDialog && 
            !this.isInteractingInput
        ) {
            this.isOpen = false;
        }
    }

    ngOnInit() {
        this.formData = this.formBuilder.group({
            selecteds: this.formBuilder.control(this.defaultValues)
        });

        this.isFiltering = this.formData?.getRawValue().selecteds?.length > 0;
    }

    ngOnChanges(changes: SimpleChanges) {
        this.isFiltering = this.defaultValues.length > 0;
    }

    onToggle() {
        this.isOpen = !this.isOpen;

        if (this.isOpen) {
            this.formData.patchValue({
               selecteds: this.defaultValues 
            })
        }
    }

    onReset() {
        this.defaultValues = [];
        this.formData.patchValue({
            selecteds: this.defaultValues 
        })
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
        this.inputValue = this.draftInputValue;
        this.isOpen = !this.isOpen;
        let payload: FilterPayload = {
            deviceTypes: this.formData.getRawValue().selecteds,
            licenseCodes: this.formData.getRawValue().selecteds,
            versions: this.formData.getRawValue().selecteds,
            condition: null,
            sortBy: null,
            status: null,
            startDate: null,
            endDate: null
        };
        this.emitResponse.emit(payload);
    }
}

interface Option {
    label: string,
    value: string
}