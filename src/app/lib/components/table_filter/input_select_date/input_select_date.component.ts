import { OverlayModule } from "@angular/cdk/overlay";
import { CommonModule } from "@angular/common";
import { Component, ElementRef, EventEmitter, HostListener, Input, OnChanges, OnInit, Output, SimpleChanges, ViewChild } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { TranslateModule, TranslateService } from "@ngx-translate/core";

import { CustomDateInputDirective } from "../table_date_filter_button_v2/date_input.directive";
import { GetMonthCalendarStringPipe } from "../../../pipes/getMonthCalendarString.pipe";

@Component({
    standalone: true,
    selector: "input_select_date_component",
    templateUrl: "./input_select_date.component.html",
    styleUrl: "./input_select_date.component.scss",
    imports: [
        CommonModule,
        FormsModule,
        TranslateModule,
        OverlayModule,
        CustomDateInputDirective,
        GetMonthCalendarStringPipe
    ]
})
export class InputSelectDateComponent implements OnInit, OnChanges {

    @Input() selectedDate: string = '';
    @Input() maxDate: Date = new Date();

    @Output() selectedDateChange = new EventEmitter<string>();

    @ViewChild('dateInput') dateInput!: ElementRef<HTMLInputElement>;

    isOpen = false;
    currentMonth!: number;
    currentYear!: number;
    calendarDays: { day: number | null; isCurrentMonth: boolean }[] = [];

    private currentDate: Date = new Date();
    availableYears: number[] = [];

    inputDateValue: string = '';

    isInteracting: boolean = false;
    currentLang: string = 'vi';

    constructor(
        private elementRef: ElementRef,
        private translate: TranslateService
    ) {}

    @HostListener("document:click", ["$event"])
    onClickOutsideEvent(event: MouseEvent) {
        const target = event.target as HTMLElement;
        const clickedInsideComponent = this.elementRef.nativeElement.contains(target);
        const clickedInsideOverlay = 
            !!target.closest('.cdk-overlay-pane') || 
            !!target.closest('.filter_container') ||
            !!target.closest('.calendar-month');

        if (!clickedInsideComponent || !clickedInsideOverlay || !this.isInteracting) {
            this.isOpen = false;
        }
    }

    ngOnInit() {
        this.currentLang = this.translate.defaultLang;
        this.generateAvailableYears();
        this.syncFromSelectedDate();
        this.generateCalendar();
    }

    ngOnChanges(changes: SimpleChanges): void {
        this.inputDateValue = this.selectedDate;
    }

    onDateChange(newValue: string) {
        this.inputDateValue = newValue;
        this.selectedDateChange.emit(newValue);

        if (newValue.length === 10) {
            const parsedDate = this.parseDDMMYYYY(newValue);
            if (parsedDate) {
                this.selectedDate = newValue;
                this.currentDate = new Date(parsedDate);
                this.generateCalendar();
            }
        } 
        else if (newValue.length === 0) {
            this.selectedDate = '';
        }
    }

    private syncFromSelectedDate() {
        if (this.selectedDate && this.selectedDate.length === 10) {
            const parsed = this.parseDDMMYYYY(this.selectedDate);
            if (parsed) {
                this.currentDate = new Date(parsed);
                this.inputDateValue = this.selectedDate;
            } else {
                this.inputDateValue = this.selectedDate;
            }
        } else {
            this.currentDate = new Date();
            this.inputDateValue = this.selectedDate || '';
        }

        this.currentMonth = this.currentDate.getMonth();
        this.currentYear = this.currentDate.getFullYear();
    }

    private formatDateToDDMMYYYY(date: Date): string {
        const d = date.getDate().toString().padStart(2, '0');
        const m = (date.getMonth() + 1).toString().padStart(2, '0');
        const y = date.getFullYear();
        return `${d}/${m}/${y}`;
    }

    private parseDDMMYYYY(value: string): Date | null {
        if (!value || value.length !== 10) return null;

        const parts = value.split('/');
        if (parts.length !== 3) return null;

        const day = parseInt(parts[0], 10);
        const month = parseInt(parts[1], 10) - 1;
        const year = parseInt(parts[2], 10);

        if (isNaN(day) || isNaN(month) || isNaN(year)) return null;

        const date = new Date(year, month, day);

        if (date.getFullYear() !== year || 
            date.getMonth() !== month || 
            date.getDate() !== day) {
            return null;
        }

        return date;
    }

    generateAvailableYears() {
        const currYear = new Date().getFullYear();
        this.availableYears = Array.from({ length: 11 }, (_, i) => currYear - 10 + i);
    }

    generateCalendar() {
        const firstDay = new Date(this.currentYear, this.currentDate.getMonth(), 1);
        let startingDay = (firstDay.getDay() + 6) % 7;

        const monthLength = new Date(this.currentYear, this.currentDate.getMonth() + 1, 0).getDate();

        this.calendarDays = [];

        const prevLast = new Date(this.currentYear, this.currentDate.getMonth(), 0).getDate();
        for (let i = startingDay - 1; i >= 0; i--) {
            this.calendarDays.push({ day: prevLast - i, isCurrentMonth: false });
        }

        for (let i = 1; i <= monthLength; i++) {
            this.calendarDays.push({ day: i, isCurrentMonth: true });
        }

        const remaining = (7 - (this.calendarDays.length % 7)) % 7;
        for (let i = 1; i <= remaining; i++) {
            this.calendarDays.push({ day: i, isCurrentMonth: false });
        }

        this.currentMonth = this.currentDate.getMonth();
    }

    changeMonth(direction: number) {
        const newDate = new Date(this.currentDate);
        newDate.setMonth(newDate.getMonth() + direction);
        this.currentDate = newDate;
        this.currentYear = newDate.getFullYear();
        this.generateCalendar();
    }

    selectDay(day: number | null, isCurrentMonth: boolean) {
        if (!day || !isCurrentMonth) return;

        const selected = new Date(this.currentYear, this.currentDate.getMonth(), day);

        this.selectedDate = this.formatDateToDDMMYYYY(selected);
        this.inputDateValue = this.selectedDate;
        this.currentDate = new Date(selected);

        this.generateCalendar();
        this.selectedDateChange.emit(this.selectedDate);
    }

    isToday(day: number | null, isCurrentMonth: boolean): boolean {
        if (!day || !isCurrentMonth) return false;
        const today = new Date();
        return today.getFullYear() === this.currentYear &&
               today.getMonth() === this.currentDate.getMonth() &&
               today.getDate() === day;
    }

    isSelected(day: number | null, isCurrentMonth: boolean): boolean {
        if (!day || !isCurrentMonth || !this.selectedDate) return false;

        const parsed = this.parseDDMMYYYY(this.selectedDate);
        if (!parsed) return false;

        return parsed.getFullYear() === this.currentYear &&
               parsed.getMonth() === this.currentDate.getMonth() &&
               parsed.getDate() === day;
    }

    isAfterMaxDate(day: number | null, isCurrentMonth: boolean): boolean {
        if (!day || !isCurrentMonth) return false;
        const check = new Date(this.currentYear, this.currentDate.getMonth(), day);
        return check > this.maxDate;
    }

    onFocus() {
        this.isOpen = true;
        this.generateCalendar();
    }

    onBlur() {
        if (this.isInteracting) {
            return;
        }

        this.isOpen = false;
    }
}