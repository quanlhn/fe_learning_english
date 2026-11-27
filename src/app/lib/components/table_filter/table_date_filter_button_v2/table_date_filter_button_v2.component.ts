import { OverlayModule } from "@angular/cdk/overlay";
import { CommonModule } from "@angular/common";
import { Component, ElementRef, EventEmitter, HostListener, Input, OnChanges, OnInit, Output, SimpleChanges } from "@angular/core";
import { TranslateModule, TranslateService } from "@ngx-translate/core";
import { ImageResource } from "../../../../common/constants/image_resource";
import { FormBuilder, FormGroup, ReactiveFormsModule } from "@angular/forms";
import { DateValidator } from "../../../validators/date.validator";
import { DeviceStatus, FilterPayload, SortByCondition } from "../../../../screen/device-manage/device.config";
import { InputSelectDateComponent } from "../input_select_date/input_select_date.component";

@Component({
    standalone: true,
    selector: "table_date_filter_button_v2_component",
    templateUrl: "./table_date_filter_button_v2.component.html",
    styleUrl: "./table_date_filter_button_v2.component.scss",
    imports: [
        CommonModule,
        TranslateModule,
        OverlayModule,
        ReactiveFormsModule,
        InputSelectDateComponent
    ]
})
export class TableDateFilterButtonV2Component implements OnInit, OnChanges {
    protected icon_close_modal = ImageResource.icon_close_modal;
    protected icon_trend_down = ImageResource.icon_trend_down;
    protected icon_trend_up = ImageResource.icon_trend_up;

    @Input() isOpen = false;
    @Input() title = "";
    @Input() type: "active" | "expire" = "active";
    @Input() status: number | null = null;
    @Input() startDate: string | null = null;
    @Input() endDate: string | null = null;
    @Input() sortBy: SortByCondition | null = null;

    formData!: FormGroup;

    @Output() emitResponse = new EventEmitter<any>();

    protected SortByCondition = SortByCondition;
    protected StatusDevice = DeviceStatus;
    protected options: {label: string, value: number}[] = [
        { label: 'Sắp hết hạn', value: DeviceStatus.ExpireSoon },
        { label: 'Đã hết hạn', value: DeviceStatus.Expired },
        { label: 'Chưa hết hạn', value: DeviceStatus.Active },
    ];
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
            !!target.closest('.day-container') ||
            !!target.closest('.day');

        if (!clickedInsideDropdown && !clickedInsideDialog) {
            this.isOpen = false;
        }
    }

    ngOnInit() {
        this.formData = this.formBuilder.group({
            sortBy: this.formBuilder.control(null),
            status: this.formBuilder.control(null),
            startDate: this.formBuilder.control(this.startDate),
            endDate: this.formBuilder.control(this.endDate)
        })

        if (this.startDate && this.endDate) {
            this.isFiltering = true;
        }
    }

    ngOnChanges(changes: SimpleChanges) {
        if (this.startDate && this.endDate) {
            this.isFiltering = true;
        } else {
            this.isFiltering = false;
        }
    }

    onSelectedDateChange(value: string, type: "start" | "end") {
        if (type === "start") {
            this.formData.get("startDate")?.patchValue(value, {emitEvent: false});
        } else if (type === "end") {
            this.formData.get("endDate")?.patchValue(value, {emitEvent: false});
        }
    }

    onChangeSortBy(sort: SortByCondition) {
        if (this.sortBy === sort) {
            this.sortBy = null;
            return;
        }

        this.sortBy = sort;
    }

    onToggle() {
        this.isOpen = !this.isOpen;

        if (this.isOpen) {
            this.formData.patchValue({
                sortBy: this.sortBy,
                status: this.status,
                startDate: this.startDate,
                endDate: this.endDate,
            });
        }
    }

    onReset() {
        this.sortBy = null;
        this.status = null;
        this.startDate = null;
        this.endDate = null;
        this.formData.patchValue({
            sortBy: null,
            status: null,
            startDate: null,
            endDate: null
        });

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

        this.isOpen = false;
    }

    onApply() {
        let startDate = this.formData.getRawValue().startDate;
        let endDate = this.formData.getRawValue().endDate;

        startDate = this.padDateString(startDate);
        endDate = this.padDateString(endDate);

        const start = this.parseDate(startDate);
        const end = this.parseDate(endDate);

        startDate = start ? startDate : null;
        endDate = end ? endDate : null;

        if (start && end && start > end) {
            const temp = startDate;
            startDate = endDate;
            endDate = temp;
        }

        this.startDate = startDate;
        this.endDate = endDate;
        this.status = this.formData.getRawValue().status;

        this.formData.patchValue({
            sortBy: this.sortBy,
            status: this.status,
            startDate: startDate,
            endDate: endDate
        }, { emitEvent: false });

        let payload: FilterPayload = {
            deviceTypes: [],
            licenseCodes: [],
            versions: [],
            condition: null,
            sortBy: this.sortBy,
            status: this.status,
            startDate: startDate,
            endDate: endDate
        };
        this.emitResponse.emit(payload);
        this.isOpen = false;
    }

    private padDateString(str: string | null | undefined): string {
        if (!str || typeof str !== 'string' || str.trim() === '') {
            return '';
        }

        const trimmed = str.trim();
        const parts = trimmed.split('/');

        if (parts.length !== 3) {
            return trimmed;
        }

        let day = parts[0].trim();
        let month = parts[1].trim();
        let year = parts[2].trim();

        if (day.length === 1) day = '0' + day;
        if (month.length === 1) month = '0' + month;

        return `${day}/${month}/${year}`;
    }

    parseDate(str: string | null) {
        if (!str || str.trim() === "" || !DateValidator.isValidDate(str)) {
            return null
        };

        const [day, month, year] = str.split('/').map(Number);
        return new Date(year, month - 1, day);
    };
}