import { Pipe, PipeTransform } from "@angular/core";

@Pipe({
    standalone: true,
    name: 'CountdownTimerPipe'
})
export class CountdownTimerPipe implements PipeTransform {
    transform(seconds: number): CountDownTimer {
        const min = Math.floor(seconds / 60);
        const sec = seconds % 60;

        return {
            showMinute: seconds >= 60,
            minute: `${this.padSeconds(min)}`,
            second: `${this.padSeconds(sec)}`
        }
    }

    padSeconds(seconds: number): string{
        return seconds > 9 ? `${seconds}` : `0${seconds}`;
    }
}

export interface CountDownTimer {
    showMinute: boolean;
    minute: string;
    second: string;
}