import { Pipe, PipeTransform } from "@angular/core";

@Pipe({
    standalone: true,
    name: 'GetMonthCalendarString'
})
export class GetMonthCalendarStringPipe implements PipeTransform {

    transform(value: number | string, lang: string = 'vi') {
        const month = Number(value);

        if (!month || month < 1 || month > 12) {
            return value;
        }
       
        const viMonths = [
            'Tháng 1', 'Tháng 2', 'Tháng 3', 'Tháng 4',
            'Tháng 5', 'Tháng 6', 'Tháng 7', 'Tháng 8',
            'Tháng 9', 'Tháng 10', 'Tháng 11', 'Tháng 12'
        ];

        const enMonths = [
            'January', 'February', 'March', 'April',
            'May', 'June', 'July', 'August',
            'September', 'October', 'November', 'December'
        ];

        return lang === 'vi'
            ? viMonths[month - 1]
            : enMonths[month - 1];
    }
}