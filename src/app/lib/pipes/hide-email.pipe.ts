import { Pipe, PipeTransform } from "@angular/core";

@Pipe({
    standalone: true,
    name: 'HideEmailPipe'
})

export class HideEmailPipe implements PipeTransform {
    transform(email: string) {
        if (!email || !email.includes('@')) {
            return email;
        }

        let [localPart, domainPart] = email.split('@');

        if (localPart.length <= 2) {
            return `${'*'.repeat(localPart.length)}@${domainPart}`;
        }

        let startChar = localPart.substring(0, 2);
        localPart = '*'.repeat(localPart.length - 2);
        return `${startChar}${localPart}@${domainPart}`;
    }
}