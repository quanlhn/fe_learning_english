export class DateValidator {

	/** check DD/MM/YYYY */
	static isValidDate(dateStr: string) {
		const dateRegex =
			/^(0[1-9]|[12][0-9]|3[01])\/(0[1-9]|1[0-2])\/([12][0-9]{3})$/;
		if (!dateRegex.test(dateStr.trim())) {
			return false;
		}

		const [day, month, year] = dateStr.split('/').map(Number);
		const date = new Date(year, month - 1, day);
		return (
			date.getDate() === day &&
			date.getMonth() === month - 1 &&
			date.getFullYear() === year
		);
	}
}
