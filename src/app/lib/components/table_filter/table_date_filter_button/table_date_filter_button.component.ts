import { OverlayModule } from "@angular/cdk/overlay";
import { CommonModule } from "@angular/common";
import { Component, ElementRef, EventEmitter, HostListener, Input, OnChanges, OnInit, Output, SimpleChanges } from "@angular/core";
import { TranslateModule, TranslateService } from "@ngx-translate/core";

@Component({
    standalone: true,
    selector: "table_date_filter_button_component",
    templateUrl: "./table_date_filter_button.component.html",
    styleUrl: "./table_date_filter_button.component.scss",
    imports: [
        CommonModule,
        TranslateModule,
        OverlayModule,
    ]
})
export class TableDateFilterButtonComponent implements OnInit, OnChanges {
    @Input() isOpen = false;
    @Input() quickSelectedDays: number | null = null;
    @Input() startDate: Date | null = null;
    @Input() endDate: Date | null = null;
    currentMonth!: string;
    currentYear!: number;
    calendarDays: { day: number | null; isCurrentMonth: boolean }[] = [];
    private currentDate!: Date;
    private hoveredDate: Date | null = null;
    private lastClickedDate: Date | null = null;
    private maxDate: Date = new Date();
    availableYears: number[] = [];
    @Output() dateChanges = new EventEmitter<{
        startDate: Date,
        endDate: Date
    }>();
    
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

        if (!clickedInsideDropdown && !clickedInsideDialog) {
            this.isOpen = false;
        }
    }

    ngOnInit() {
        if (this.startDate && this.endDate) {
            this.currentDate = this.endDate;
            this.currentMonth = this.endDate.toLocaleString('default', { month: 'long' });
            this.currentYear = this.endDate.getFullYear();
        } else {
            this.currentDate = new Date();
            this.currentMonth = this.currentDate.toLocaleString('default', { month: 'long' });
            this.currentYear = this.currentDate.getFullYear();
        }
        this.generateAvailableYears();
        this.syncInputDates();
        this.generateCalendar();        
    }

    ngOnChanges(changes: SimpleChanges) {
        
    }

    onToggle() {
        this.isOpen = !this.isOpen;
        if (this.isOpen) {
            this.generateCalendar(); // Cập nhật UI khi mở dropdown
        }
    }

    onReset() {
        this.startDate = null;
        this.endDate = null;
    }

    onApply() {
        this.isOpen = !this.isOpen;
        if (this.startDate && this.endDate) {
            this.dateChanges.emit({
                startDate: this.startDate,
                endDate: this.endDate
            })
        }
    }

    onSelectQuickDays(days: number) {
        if (this.quickSelectedDays === days) {
            this.clearSelectedQuickDays();
            return;
        }

        this.quickSelectedDays = days;
        const today = new Date();
        today.setHours(23, 59, 59, 999);
        const end = this.normalizeEndDate(today);

        const start = new Date(today);
        start.setDate(today.getDate() - (days - 1));
        start.setHours(0, 0, 0, 0);

        this.startDate = this.normalizeStartDate(start);
        this.endDate = end;
        
        const startMonth = start.getMonth();
        const startYear = start.getFullYear();

        if (startMonth !== this.currentDate.getMonth() || startYear !== this.currentYear) {
            this.currentDate = new Date(startYear, startMonth, 1);
            this.currentYear = startYear;
        }

        this.generateCalendar();

        this.lastClickedDate = null;
        this.hoveredDate = null;
    }

    clearSelectedQuickDays() {
        this.quickSelectedDays = null;
    }

    private syncInputDates() {
        if (this.startDate) {
            this.startDate = this.normalizeStartDate(new Date(this.startDate));
        }
        if (this.endDate) {
            this.endDate = this.normalizeEndDate(new Date(this.endDate));
        }
    }

    private normalizeStartDate(date: Date): Date {
        const normalized = new Date(date);
        normalized.setHours(0, 0, 0, 0); // Chuẩn hóa startDate về 00:00:00
        return normalized;
    }

    private normalizeEndDate(date: Date): Date {
        const normalized = new Date(date);
        normalized.setHours(23, 59, 59, 999); // Chuẩn hóa endDate về 23:59:59.999
        return normalized;
    }

    generateAvailableYears() {
        const currentYear = new Date().getFullYear();
        this.availableYears = [];
        for (let year = currentYear - 10; year <= currentYear; year++) {
            this.availableYears.push(year);
        }
    }

    generateCalendar() {
        const firstDayOfMonth = new Date(this.currentYear, this.currentDate.getMonth(), 1);
        const lastDayOfMonth = new Date(this.currentYear, this.currentDate.getMonth() + 1, 0);
        let startingDay = firstDayOfMonth.getDay(); // Sun: 0, Mon: 1, ..., Sat: 6
        const monthLength = lastDayOfMonth.getDate();
        let lastDayWeekday = lastDayOfMonth.getDay(); // Sun: 0, Mon: 1, ..., Sat: 6

        /** Điều chỉnh startingDay để Monday là ngày đầu tiên (Mo-Su) **/
        startingDay = (startingDay + 6) % 7; // Sun: 6, Mon: 0, Tue: 1, ..., Sat: 5
        lastDayWeekday = (lastDayWeekday + 6) % 7; // Tương tự cho ngày cuối tháng

        this.calendarDays = [];

        /** Thêm các ngày ở tháng trước đó nếu các ngày ở tháng này không fill hết hàng đầu **/
        const prevMonthLastDay = new Date(this.currentYear, this.currentDate.getMonth(), 0).getDate();
        for (let i = startingDay - 1; i >= 0; i--) {
            this.calendarDays.push({ day: prevMonthLastDay - i, isCurrentMonth: false });
        }

        /** Thêm các ngày trong tháng **/
        for (let i = 1; i <= monthLength; i++) {
            this.calendarDays.push({ day: i, isCurrentMonth: true });
        }

        /** Thêm các ngày ở tháng tới nếu các ngày hiện tại không đủ fill hết các cột trong hàng cuối **/
        if (lastDayWeekday !== 6) { // 6 là Sunday trong hệ Mo-Su
            const totalDays = this.calendarDays.length;
            const remainingDays = Math.ceil(totalDays / 7) * 7 - totalDays; // Fill hết hàng cuối
            for (let i = 1; i <= remainingDays; i++) {
                this.calendarDays.push({ day: i, isCurrentMonth: false });
            }
        }

        this.currentMonth = this.currentDate.toLocaleString('default', { month: 'long' });
        this.currentYear = this.currentDate.getFullYear();
    }

    changeMonth(direction: number) {
        const newDate = new Date(this.currentDate);
        newDate.setMonth(this.currentDate.getMonth() + direction);

        if (this.maxDate && newDate.getFullYear() === this.maxDate.getFullYear() && newDate.getMonth() > this.maxDate.getMonth()) {
            return;
        }
        if (newDate.getFullYear() < this.availableYears[0]) {
            return;
        }

        this.currentDate = newDate;
        this.currentYear = this.currentDate.getFullYear();
        this.generateCalendar();
    }

    changeYear(direction: number) {
        const newYear = this.currentYear + direction;
        if (this.maxDate && newYear > this.maxDate.getFullYear()) {
            return;
        }
        if (newYear < this.availableYears[0]) {
            return;
        }
        this.currentYear = newYear;
        this.currentDate.setFullYear(newYear);
        this.generateCalendar();
    }

    isYearNavDisabled(direction: number): boolean {
        if (direction === 1) {
            return this.maxDate && this.currentYear >= this.maxDate.getFullYear();
        }
        return this.currentYear <= this.availableYears[0];
    }

    isMonthNavDisabled(direction: number): boolean {
        const newDate = new Date(this.currentDate);
        newDate.setMonth(this.currentDate.getMonth() + direction);
        if (direction === 1) {
            return this.maxDate && newDate.getFullYear() === this.maxDate.getFullYear() && newDate.getMonth() > this.maxDate.getMonth();
        }
        return newDate.getFullYear() < this.availableYears[0];
    }

    selectDay(day: number | null, isCurrentMonth: boolean) {
        if (!day) return;
        
        this.clearSelectedQuickDays();

        let selectedMonth = this.currentDate.getMonth();
        let selectedYear = this.currentYear;

        if (!isCurrentMonth) {
            const dayIndex = this.calendarDays.findIndex(d => d.day === day && d.isCurrentMonth === false);
            let firstDayOfMonth = new Date(this.currentYear, this.currentDate.getMonth(), 1).getDay();
            firstDayOfMonth = (firstDayOfMonth + 6) % 7; // Điều chỉnh sang hệ Mo-Su

            if (dayIndex < firstDayOfMonth) {
                selectedMonth--;
                if (selectedMonth < 0) {
                    selectedMonth = 11;
                    selectedYear--;
                }
            } else {
                selectedMonth++;
                if (selectedMonth > 11) {
                    selectedMonth = 0;
                    selectedYear++;
                }
            }
        }

        let selectedDate = new Date(selectedYear, selectedMonth, day);
        selectedDate = this.normalizeStartDate(selectedDate);
        if (this.maxDate && selectedDate > this.maxDate) return;

        if (!isCurrentMonth) {
            this.currentDate = new Date(selectedYear, selectedMonth, 1);
            this.currentYear = selectedYear;
            this.generateCalendar();
        }

        if (this.lastClickedDate && this.lastClickedDate.getTime() === selectedDate.getTime()) {
            this.startDate = this.normalizeStartDate(selectedDate);
            this.endDate = this.normalizeEndDate(new Date(selectedDate));

            this.lastClickedDate = null;
            return;
        }

        this.lastClickedDate = selectedDate;

        if (!this.startDate) {
            this.startDate = this.normalizeStartDate(selectedDate);;
            this.endDate = null;
        } else if (this.startDate && !this.endDate) {
            if (selectedDate.getTime() === this.startDate.getTime()) {
                this.endDate = this.normalizeEndDate(new Date(selectedDate)); // Đặt endDate là cuối ngày
            } else if (selectedDate.getTime() < this.startDate.getTime()) {
                this.startDate = this.normalizeStartDate(selectedDate);
                this.endDate = null;
            } else {
                // let maxEndDate = new Date(this.startDate.getTime());
                // maxEndDate.setDate(this.startDate.getDate() + 6);
                // if(selectedDate > maxEndDate){
                //     ToastNotification.error(
                //         this.translate.instant("ids.max_selected_7_days")
                //     );
                //     return;
                // }
                // this.endDate = this.normalizeEndDate(selectedDate > maxEndDate ? maxEndDate : selectedDate);
                this.endDate = this.normalizeEndDate(selectedDate);

                if (this.maxDate && this.endDate && this.endDate > this.maxDate) {
                    this.endDate = this.maxDate;
                }
                this.hoveredDate = null; /** Vứt hoverDate cho k lỗi UI **/
            }
        } else {
            this.startDate = this.normalizeStartDate(selectedDate);
            this.endDate = null;
        }
        this.generateCalendar(); // Cập nhật UI sau khi chọn ngày
    }

    hoverDay(day: number | null, isCurrentMonth: boolean) {
        if (!day || !this.startDate || this.endDate) return;

        let hoverMonth = this.currentDate.getMonth();
        let hoverYear = this.currentYear;

        if (!isCurrentMonth) {
            const dayIndex = this.calendarDays.findIndex(d => d.day === day && d.isCurrentMonth === false);
            let firstDayOfMonth = new Date(this.currentYear, this.currentDate.getMonth(), 1).getDay();
            firstDayOfMonth = (firstDayOfMonth + 6) % 7; // Điều chỉnh sang hệ Mo-Su

            if (dayIndex < firstDayOfMonth) {
                hoverMonth--;
                if (hoverMonth < 0) {
                    hoverMonth = 11;
                    hoverYear--;
                }
            } else {
                hoverMonth++;
                if (hoverMonth > 11) {
                    hoverMonth = 0;
                    hoverYear++;
                }
            }
        }

        const hoveredDate = this.normalizeStartDate(new Date(hoverYear, hoverMonth, day));
        if (hoveredDate > this.startDate && (!this.maxDate || hoveredDate <= this.maxDate)) {
            this.hoveredDate = hoveredDate;
        } else {
            this.hoveredDate = null;
        }
    }

    clearHover() {
        this.hoveredDate = null;
    }

    isDayInRange(day: number | null, isCurrentMonth: boolean): boolean {
        if (!day) return false;

        let checkMonth = this.currentDate.getMonth();
        let checkYear = this.currentYear;

        if (!isCurrentMonth) {
            const dayIndex = this.calendarDays.findIndex(d => d.day === day && d.isCurrentMonth === false);
            let firstDayOfMonth = new Date(this.currentYear, this.currentDate.getMonth(), 1).getDay();
            firstDayOfMonth = (firstDayOfMonth + 6) % 7; // Điều chỉnh sang hệ Mo-Su

            if (dayIndex < firstDayOfMonth) {
                checkMonth--;
                if (checkMonth < 0) {
                    checkMonth = 11;
                    checkYear--;
                }
            } else {
                checkMonth++;
                if (checkMonth > 11) {
                    checkMonth = 0;
                    checkYear++;
                }
            }
        }

        const currentDate = this.normalizeStartDate(new Date(checkYear, checkMonth, day));

        if (this.startDate && this.endDate && this.startDate.getTime() !== this.endDate.getTime()) {
            return currentDate.getTime() >= this.startDate.getTime() && currentDate.getTime() <= this.endDate.getTime();
        } else if (this.startDate && this.hoveredDate && this.hoveredDate > this.startDate) {
            return currentDate.getTime() >= this.startDate.getTime() && currentDate.getTime() <= this.hoveredDate.getTime();
        }
        return false;
    }

    isRangeStart(day: number | null, isCurrentMonth: boolean): boolean {
        if (!day || !this.startDate) return false;

        let checkMonth = this.currentDate.getMonth();
        let checkYear = this.currentYear;

        if (!isCurrentMonth) {
            const dayIndex = this.calendarDays.findIndex(d => d.day === day && d.isCurrentMonth === false);
            let firstDayOfMonth = new Date(this.currentYear, this.currentDate.getMonth(), 1).getDay();
            firstDayOfMonth = (firstDayOfMonth + 6) % 7; // Điều chỉnh sang hệ Mo-Su

            if (dayIndex < firstDayOfMonth) {
                checkMonth--;
                if (checkMonth < 0) {
                    checkMonth = 11;
                    checkYear--;
                }
            } else {
                checkMonth++;
                if (checkMonth > 11) {
                    checkMonth = 0;
                    checkYear++;
                }
            }
        }

        const currentDate = this.normalizeStartDate(new Date(checkYear, checkMonth, day));
        const { start: weekStart } = this.getWeekStartEnd(currentDate);

        if (this.startDate && this.endDate && this.startDate.getTime() !== this.endDate.getTime() &&
            currentDate.getTime() > this.startDate.getTime() && currentDate.getTime() < this.endDate.getTime() &&
            currentDate.getTime() === weekStart.getTime() && currentDate.getTime() !== this.startDate.getTime()) {
            return true;
        }

        if (currentDate.getTime() === this.startDate.getTime()) {
            if (this.endDate && this.startDate.getTime() !== this.endDate.getTime()) {
                return true;
            } else if (this.hoveredDate && this.hoveredDate > this.startDate) {
                return true;
            }
        }

        if (this.startDate && this.hoveredDate && this.hoveredDate > this.startDate &&
            currentDate.getTime() > this.startDate.getTime() && currentDate.getTime() <= this.hoveredDate.getTime() &&
            currentDate.getTime() === weekStart.getTime() && currentDate.getTime() !== this.startDate.getTime()) {
            return true;
        }

        return false;
    }

    isRangeEnd(day: number | null, isCurrentMonth: boolean): boolean {
        if (!day) return false;

        let checkMonth = this.currentDate.getMonth();
        let checkYear = this.currentYear;

        if (!isCurrentMonth) {
            const dayIndex = this.calendarDays.findIndex(d => d.day === day && d.isCurrentMonth === false);
            let firstDayOfMonth = new Date(this.currentYear, this.currentDate.getMonth(), 1).getDay();
            firstDayOfMonth = (firstDayOfMonth + 6) % 7; // Điều chỉnh sang hệ Mo-Su

            if (dayIndex < firstDayOfMonth) {
                checkMonth--;
                if (checkMonth < 0) {
                    checkMonth = 11;
                    checkYear--;
                }
            } else {
                checkMonth++;
                if (checkMonth > 11) {
                    checkMonth = 0;
                    checkYear++;
                }
            }
        }

        const currentDate = this.normalizeStartDate(new Date(checkYear, checkMonth, day));
        const { start: weekStart, end: weekEnd } = this.getWeekStartEnd(currentDate);

        if (
            this.startDate && this.endDate &&
            this.startDate.getTime() !== this.endDate.getTime() &&
            currentDate.getTime() >= this.startDate.getTime() && currentDate.getTime() < this.endDate.getTime() &&
            currentDate.getTime() === this.normalizeStartDate(weekEnd).getTime() &&
            currentDate.getTime() !== this.endDate.getTime()
        ) {
            return true;
        }

        if (this.endDate && this.startDate && this.startDate.getTime() !== this.endDate.getTime()) {
            const endDateStart = this.normalizeStartDate(new Date(this.endDate));
            return currentDate.getTime() === endDateStart.getTime();
        } else if (this.startDate && this.hoveredDate && this.hoveredDate > this.startDate) {
            if (currentDate.getTime() > this.startDate.getTime() && currentDate.getTime() < this.hoveredDate.getTime() &&
                currentDate.getTime() === weekEnd.getTime() && currentDate.getTime() !== this.hoveredDate.getTime()) {
                return true;
            }

            return currentDate.getTime() === this.hoveredDate.getTime();
        }

        return false;
    }

    isSelected(day: number | null, isCurrentMonth: boolean): boolean {
        if (!day) return false;

        let checkMonth = this.currentDate.getMonth();
        let checkYear = this.currentYear;

        if (!isCurrentMonth) {
            const dayIndex = this.calendarDays.findIndex(d => d.day === day && d.isCurrentMonth === false);
            let firstDayOfMonth = new Date(this.currentYear, this.currentDate.getMonth(), 1).getDay();
            firstDayOfMonth = (firstDayOfMonth + 6) % 7; // Điều chỉnh sang hệ Mo-Su

            if (dayIndex < firstDayOfMonth) {
                checkMonth--;
                if (checkMonth < 0) {
                    checkMonth = 11;
                    checkYear--;
                }
            } else {
                checkMonth++;
                if (checkMonth > 11) {
                    checkMonth = 0;
                    checkYear++;
                }
            }
        }

        const currentDate = this.normalizeStartDate(new Date(checkYear, checkMonth, day));
        let isStartMatch = false;
        let isEndMatch = false;

        if (this.startDate) {
            isStartMatch = currentDate.getTime() === this.startDate.getTime();
        }

        if (this.endDate) {
            const endDateStart = this.normalizeStartDate(new Date(this.endDate));
            isEndMatch = currentDate.getTime() === endDateStart.getTime();
        }

        return isStartMatch || isEndMatch;
    }

    isRangeEndStartWeek(day: number | null, isCurrentMonth: boolean): boolean {
        if (!day) return false;

        let checkMonth = this.currentDate.getMonth();
        let checkYear = this.currentYear;

        if (!isCurrentMonth) {
            const dayIndex = this.calendarDays.findIndex(d => d.day === day && d.isCurrentMonth === false);
            let firstDayOfMonth = new Date(this.currentYear, this.currentDate.getMonth(), 1).getDay();
            firstDayOfMonth = (firstDayOfMonth + 6) % 7; // Điều chỉnh sang hệ Mo-Su

            if (dayIndex < firstDayOfMonth) {
                checkMonth--;
                if (checkMonth < 0) {
                    checkMonth = 11;
                    checkYear--;
                }
            } else {
                checkMonth++;
                if (checkMonth > 11) {
                    checkMonth = 0;
                    checkYear++;
                }
            }
        }

        const currentDate = this.normalizeStartDate(new Date(checkYear, checkMonth, day));
        const { start: weekStart, end: weekEnd } = this.getWeekStartEnd(currentDate);

        if (
            currentDate && this.startDate && currentDate.getTime() > this.startDate.getTime() &&
            currentDate.getTime() === this.normalizeStartDate(weekStart).getTime()
        ) {
            if (this.hoveredDate && currentDate.getTime() === this.hoveredDate.getTime()) {
                return true;
            } else if (this.endDate) {
                const endDateStart = this.normalizeStartDate(new Date(this.endDate));
                return endDateStart.getTime() === weekStart.getTime();
            }
        } else if (
            currentDate && this.startDate && currentDate.getTime() === this.startDate.getTime() &&
            currentDate.getTime() === this.normalizeStartDate(weekEnd).getTime()
        ) {
            /** Bo tròn khi ngày bắt đầu được chọn === ngày cuối tuần **/
            return true;
        } else if (
            currentDate && this.startDate && this.endDate &&
            currentDate.getTime() === this.startDate.getTime() &&
            this.normalizeEndDate(currentDate).getTime() === this.normalizeEndDate(this.endDate).getTime()
        ) {
            /** Bo tròn khi chọn cùng một ngày **/
            return true;
        }

        return false;
    }

    isAfterMaxDate(day: number | null, isCurrentMonth: boolean): boolean {
        if (!day) return false;

        let checkMonth = this.currentDate.getMonth();
        let checkYear = this.currentYear;

        if (!isCurrentMonth) {
            const dayIndex = this.calendarDays.findIndex(d => d.day === day && d.isCurrentMonth === false);
            let firstDayOfMonth = new Date(this.currentYear, this.currentDate.getMonth(), 1).getDay();
            firstDayOfMonth = (firstDayOfMonth + 6) % 7; // Điều chỉnh sang hệ Mo-Su: Sun: 6, Mon: 0, ..., Sat: 5

            if (dayIndex < firstDayOfMonth) {
                checkMonth--;
                if (checkMonth < 0) {
                    checkMonth = 11;
                    checkYear--;
                }
            } else {
                checkMonth++;
                if (checkMonth > 11) {
                    checkMonth = 0;
                    checkYear++;
                }
            }
        }

        const checkDate = new Date(checkYear, checkMonth, day);
        return this.maxDate && checkDate > this.maxDate;
    }

    private getWeekStartEnd(date: Date): { start: Date; end: Date } {
        const start = new Date(date);
        const end = new Date(date);
        let day = start.getDay(); // Sun: 0, Mon: 1, ..., Sat: 6
        day = (day + 6) % 7; // Chuyển sang hệ Mo-Su: Mon: 0, Tue: 1, ..., Sun: 6
        start.setDate(start.getDate() - day); // Set to Monday
        end.setDate(end.getDate() + (6 - day)); // Set to Sunday
        return { start, end };
    }

    isToday(day: number | null, isCurrentMonth: boolean): boolean {
        if (!day) return false;

        const today = new Date();
        const currentMonth = this.currentDate.getMonth();
        const currentYear = this.currentDate.getFullYear();

        let checkMonth = currentMonth;
        let checkYear = currentYear;

        if (!isCurrentMonth) {
            const dayIndex = this.calendarDays.findIndex(d => d.day === day && d.isCurrentMonth === false);
            let firstDayOfMonth = new Date(this.currentYear, this.currentDate.getMonth(), 1).getDay();
            firstDayOfMonth = (firstDayOfMonth + 6) % 7; // Điều chỉnh sang hệ Mo-Su

            if (dayIndex < firstDayOfMonth) {
                checkMonth--;
                if (checkMonth < 0) {
                    checkMonth = 11;
                    checkYear--;
                }
            } else {
                checkMonth++;
                if (checkMonth > 11) {
                    checkMonth = 0;
                    checkYear++;
                }
            }
        }

        const checkDate = this.normalizeStartDate(new Date(checkYear, checkMonth, day));
        return checkDate.getTime() === this.normalizeStartDate(today).getTime();
    }
}