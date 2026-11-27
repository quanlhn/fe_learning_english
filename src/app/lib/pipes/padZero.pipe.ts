import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
    standalone: true,
    name: 'PadZero'
})
export class PadZeroPipe implements PipeTransform {
    transform(value: number | string): string {
        if (value === null || value === undefined) return '';

        const num = Number(value);
        if (isNaN(num)) {
            return String(value);
        }

        return num < 10 ? '0' + num : String(num);
    }
}