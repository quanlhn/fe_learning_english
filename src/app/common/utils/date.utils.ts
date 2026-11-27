export class DateUtils {

    static formatDateDMY(date: Date): string {
        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const year = date.getFullYear();

        return `${day}/${month}/${year}`;
    }

    // parse "dd/MM/yyyy" => Date
    static parseDMY(dateStr: string): Date | null {
        if (!dateStr) return null;

        const parts = dateStr.split('/');
        if (parts.length !== 3) return null;

        const [day, month, year] = parts.map(Number);

        if (!day || !month || !year) return null;

        const date = new Date(year, month - 1, day);

        // check invalid date (VD: 32/02/2026)
        if (date.getDate() !== day || date.getMonth() !== month - 1 || date.getFullYear() !== year) {
            return null;
        }

        return date;
    }

    // 00:00:00.000
    static toStartOfDay(date: Date): number {
        const d = new Date(date);
        d.setHours(0, 0, 0, 0);
        return d.getTime();
    }

    // 23:59:59.999
    static toEndOfDay(date: Date): number {
        const d = new Date(date);
        d.setHours(23, 59, 59, 999);
        return d.getTime();
    }

    // input string => millis start/end
    static toMillisRange(startStr: string, endStr: string): { start: number; end: number } | null {
        const startDate = DateUtils.parseDMY(startStr);
        const endDate = DateUtils.parseDMY(endStr);

        if (!startDate || !endDate) return null;

        return {
            start: DateUtils.toStartOfDay(startDate),
            end: DateUtils.toEndOfDay(endDate)
        };
    }
}