import { NativeDateAdapter } from '@angular/material/core';
import { Injectable } from '@angular/core';

export type AppLocale = 'vi' | 'en';

const VI_DAYS_LONG = [
	'Chủ nhật',
	'Thứ 2',
	'Thứ 3',
	'Thứ 4',
	'Thứ 5',
	'Thứ 6',
	'Thứ 7',
];
const VI_DAYS_SHORT = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
const VI_DAYS_NARROW = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];

const VI_MONTHS_LONG = [
	'Tháng 1',
	'Tháng 2',
	'Tháng 3',
	'Tháng 4',
	'Tháng 5',
	'Tháng 6',
	'Tháng 7',
	'Tháng 8',
	'Tháng 9',
	'Tháng 10',
	'Tháng 11',
	'Tháng 12',
];
const VI_MONTHS_SHORT = [
	'Th.1',
	'Th.2',
	'Th.3',
	'Th.4',
	'Th.5',
	'Th.6',
	'Th.7',
	'Th.8',
	'Th.9',
	'Th.10',
	'Th.11',
	'Th.12',
];

@Injectable()
export class ViEnDateAdapter extends NativeDateAdapter {
	private _appLocale: AppLocale = 'vi';

	setAppLocale(locale: AppLocale): void {
		this._appLocale = locale;
	}

	override getDayOfWeekNames(style: 'long' | 'short' | 'narrow'): string[] {
		if (this._appLocale === 'vi') {
			if (style === 'long') return VI_DAYS_LONG;
			return VI_DAYS_NARROW;
		}
		// Fallback to native for English
		return super.getDayOfWeekNames(style);
	}

	override getMonthNames(style: 'long' | 'short' | 'narrow'): string[] {
		if (this._appLocale === 'vi') {
			return style === 'long' ? VI_MONTHS_LONG : VI_MONTHS_SHORT;
		}
		return super.getMonthNames(style);
	}

	/** Tuần bắt đầu từ Thứ 2 khi tiếng Việt */
	override getFirstDayOfWeek(): number {
		return this._appLocale === 'vi' ? 1 : 0;
	}

	override format(date: Date, displayFormat: string): string {
		if (!date) return '';

		const locale = this._appLocale;

		// Chỉ can thiệp khi là dateInput
		if (displayFormat === 'DD/MM/YYYY' || displayFormat === 'MM/DD/YYYY') {
			if (locale === 'vi') {
				// DD/MM/YYYY
				const d = date.getDate().toString().padStart(2, '0');
				const m = (date.getMonth() + 1).toString().padStart(2, '0');
				const y = date.getFullYear();
				return `${d}/${m}/${y}`;
			} else {
				// MM/DD/YYYY cho English
				const m = (date.getMonth() + 1).toString().padStart(2, '0');
				const d = date.getDate().toString().padStart(2, '0');
				const y = date.getFullYear();
				return `${m}/${d}/${y}`;
			}
		}

		// Các format khác (monthYearLabel, monthLabel, a11y, ...) thì để Material xử lý theo MAT_DATE_FORMATS
		return super.format(date, displayFormat);
	}

	override parse(value: string): Date | null {
		if (!value) return null;
		const parts = value.split('/');
		if (parts.length !== 3) return null;
		if (this._appLocale === 'vi') {
			// DD/MM/YYYY
			const [d, m, y] = parts.map(Number);
			if (isNaN(d) || isNaN(m) || isNaN(y)) return null;
			return new Date(y, m - 1, d);
		}
		// MM/DD/YYYY
		const [m, d, y] = parts.map(Number);
		if (isNaN(d) || isNaN(m) || isNaN(y)) return null;
		return new Date(y, m - 1, d);
	}
}
