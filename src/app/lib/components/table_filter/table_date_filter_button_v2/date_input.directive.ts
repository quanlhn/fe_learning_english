import { Directive, ElementRef, HostListener, OnInit, Renderer2 } from '@angular/core';
import { DateValidator } from '../../../validators/date.validator';
// import { FirewallValidator } from '../../utils/validate/firewall.validator';

@Directive({
    selector: '[CustomDateInputDirective]',
    standalone: true
})
export class CustomDateInputDirective implements OnInit {
    private currentValue: string = '';
    private cursorPosition: number = 0;
    private readonly DATE_FORMAT = 'dd/MM/yyyy';
    private get inputElement(): HTMLInputElement {
        return this.el.nativeElement as HTMLInputElement;
    }

    constructor(
        private el: ElementRef<HTMLInputElement>,
        private renderer: Renderer2,
    ) { }

    ngOnInit() {
        if (this.inputElement) {
            this.inputElement.addEventListener('focus', () => {
                if (this.inputElement.value === this.DATE_FORMAT) {
                    this.safelySetSelection(this.inputElement, 0, 2);
                }
            });
        }
    }

    @HostListener('click', ['$event'])
    onClick(event: MouseEvent): void {
        const value = this.inputElement.value;
        if (!value) return;

        if (!DateValidator.isValidDate(this.inputElement.value)) {
          this.inputElement.select()
          return;
        }

        // Tìm vị trí của các dấu '/'
        const firstSlashPos = value.indexOf('/');
        const secondSlashPos = value.lastIndexOf('/');

        // Kiểm tra xem định dạng có hợp lệ không (phải có hai dấu '/')
        if (firstSlashPos === -1 || secondSlashPos === -1 || firstSlashPos === secondSlashPos) return;

        const caretPosition = this.inputElement.selectionStart || 0;

        if (caretPosition <= firstSlashPos || caretPosition >= value.length) {
            setTimeout(() => {
                this.inputElement.setSelectionRange(0, firstSlashPos);
            }, 0);
        }
        else if (caretPosition > firstSlashPos && caretPosition <= secondSlashPos) {
            setTimeout(() => {
                this.inputElement.setSelectionRange(firstSlashPos + 1, secondSlashPos);
            }, 0);
        }
        else {
            setTimeout(() => {
                this.inputElement.setSelectionRange(secondSlashPos + 1, value.length);
            }, 0);
        }
    }

    // Phương thức an toàn để set selection range
    private safelySetSelection(input: HTMLInputElement, start: number, end: number) {
        try {
            if (input && typeof input.setSelectionRange === 'function') {
                input.setSelectionRange(start, end);
            }
        } catch (error) {
            console.warn('Không thể set selection range:', error);
        }
    }

    @HostListener('input', ['$event'])
    onInput(event: Event) {
        const _event = event as InputEvent;
        const input = event.target as HTMLInputElement;
        let value = input.value;

        this.cursorPosition = input.selectionStart || 0;

        if (value === this.DATE_FORMAT) {
            value = '';
        }
        if (value.length > 10) {
            this.renderer.setProperty(input, 'value', this.currentValue);
            this.safelySetSelection(input, this.cursorPosition, this.cursorPosition);
            return;
        }

        if (_event.data === '/') {
            if (value.length > 1 && value[value.length - 1] === '/' && value[value.length - 2] === '/') {
                value = value.substring(0, value.length - 1);
            } else {
                const parts = value.split('/');
                if (parts[0]?.length === 1) {
                    value = `0${parts[0]}/`;
                } else if (parts[1]?.length === 1) {
                    value = `${parts[0]}/0${parts[1]}/`;
                }
            }
        } else {
            value = this.formatDateWithNumbers(value);
        }

        this.currentValue = value;
        this.renderer.setProperty(input, 'value', value);

        if (_event.type === 'click' && input.selectionStart === input.selectionEnd) {
            this.selectAppropriateSection(input, value);
        }

    }

    private selectAppropriateSection(input: HTMLInputElement, value: string) {
        const parts = value.split('/');

        if (parts[0]?.length < 2 || (parts[0]?.length === 2 && !parts[1])) {
            this.safelySetSelection(input, 0, 2);
        } else if (!parts[2] && (parts[1]?.length < 2 || (parts[1]?.length === 2 && !parts[2]))) {
            this.safelySetSelection(input, 3, 5);
        } else if (parts[2]) {
            this.safelySetSelection(input, 6, 10);
        }
    }

    @HostListener('keydown', ['$event'])
    onKeyDown(event: KeyboardEvent) {
        const input = event.target as HTMLInputElement;
        const value = input.value;
        const cursorPos = input.selectionStart || 0;

        // Nếu độ dài vượt quá và không phải các phím điều hướng
        if (
            input.selectionStart === input.selectionEnd && value.length >= 10 &&
            !['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(event.key)
        ) {
            event.preventDefault();
            return;
        }

        // Xử lý phím Backspace
        if (event.key === 'Backspace') {
            const start = input.selectionStart ?? 0;
            const end = input.selectionEnd ?? 0;

            // Nếu có đoạn text được chọn, để mặc định xử lý
            if (start !== end) {
                return;
            }

            event.preventDefault();

            if (start === 1 && value.startsWith("/")) {
                event.preventDefault();

                setTimeout(() => {
                    this.safelySetSelection(input, 0, 0);
                });

                return;
            }

            if (start === 0) {
                return;
            }

            if (value[start - 1] === '/') {
                event.preventDefault();
                const newValue = value.slice(0, start - 2) + value.slice(start);
                this.renderer.setProperty(input, 'value', newValue);

                setTimeout(() => {
                    this.safelySetSelection(input, start - 2, start - 2);
                });

                this.currentValue = newValue;
                return;
            }

            event.preventDefault();
            const newValue = value.slice(0, start - 1) + value.slice(start);
            this.renderer.setProperty(input, 'value', newValue);
            setTimeout(() => {
                this.safelySetSelection(input, start - 1, start - 1);
            });
            this.currentValue = newValue;
        }
    }


    private formatDateWithNumbers(value: string): string {
        value = value.replace(/[^\d/]/g, '');

        const parts = value.split('/');
        let formatted = '';

        // Xử lý phần ngày
        if (parts[0]) {
            if (parts[0].length === 1) {
                formatted = parts[0];
            } else {
                // Đảm bảo ngày không vượt quá 31
                let day = parseInt(parts[0], 10);
                if (day > 31) day = 31;
                formatted = day.toString().padStart(2, '0');
            }
        }

        // Xử lý phần tháng
        if (parts[1]) {
            if (parts[1].length === 1) {
                formatted += `/${parts[1]}`;
            } else {
                // Đảm bảo tháng không vượt quá 12
                let month = parseInt(parts[1]);
                if (month > 12) month = 12;
                formatted += `/${month.toString().padStart(2, '0')}`;
            }
        } else if (formatted.length === 2) {
            formatted += '/';
        }

        // Xử lý phần năm
        if (parts[2]) {
            formatted += `/${parts[2].substring(0, 4)}`;
        } else if (parts[1] && parts[1].length === 2) {
            formatted += '/';
        }

        return formatted;
    }

    // @HostListener('blur')
    // onBlur() {
    //     const input = this.inputElement;
    //     let value = input.value;

    //     if (!value) return;

    //     const parts = value.split('/');

    //     let day = parts[0];
    //     let month = parts[1];
    //     let year = parts[2];

    //     const today = new Date();
    //     const currentYear = today.getFullYear();

    //     if (!month) {
    //         return;
    //     }

    //     if (month === '') {
    //         return;
    //     }

    //     day = day?.padStart(2, '0');
    //     month = month?.padStart(2, '0');

    //     if (!year || year.length < 4) {
    //         year = currentYear.toString();
    //         value = `${day}/${month}/${year}`;
    //     }

    //     const d = Number(day);
    //     const m = Number(month);
    //     const y = Number(year);

    //     if (!DateValidator.isValidDate(value)) {
    //         const maxDay = this.getMaxDay(m, y);

    //         if (d > maxDay) {
    //             // fix theo tháng
    //             value = `${maxDay.toString().padStart(2, '0')}/${month}/${year}`;
    //         } else {
    //             // invalid khác => dùng ngày hiện tại
    //             value = `${today.getDate().toString().padStart(2, '0')}/${month}/${year}`;
    //         }
    //     }

    //     this.renderer.setProperty(input, 'value', value);
    //     this.currentValue = value;
    // }

    // private getMaxDay(month: number, year: number): number {
    //     if (!month || !year) return 31;
    //     return new Date(year, month, 0).getDate();
    // }

}
