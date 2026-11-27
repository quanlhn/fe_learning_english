import { Pipe, PipeTransform } from "@angular/core";

@Pipe({
    standalone: true,
    name: 'HidePhoneNumberPipe'
})

export class HidePhoneNumberPipe implements PipeTransform {
    transform(phone: string) {
        if (!phone || phone.length < 2) {
            return phone;
        }

        const visiblePart = phone.slice(-2);
        const maskedLength = phone.length - 2;

        let hiddenNumber = '*'.repeat(maskedLength);
        hiddenNumber = hiddenNumber.replace(/(.{4})(.{3})(.{1})/, '$1 $2 $3');

        return `${hiddenNumber}${visiblePart}`;
    }
}