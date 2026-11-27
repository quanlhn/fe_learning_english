import { MatDateFormats } from '@angular/material/core';

export const VI_DATE_FORMATS: MatDateFormats = {
	parse: {
		dateInput: 'DD/MM/YYYY',
	},
	display: {
		dateInput: 'DD/MM/YYYY',
		monthYearLabel: 'MM/YYYY',
		dateA11yLabel: 'DD/MM/YYYY',
		monthYearA11yLabel: 'MM/YYYY',
	},
};

export const EN_DATE_FORMATS: MatDateFormats = {
	parse: {
		dateInput: 'MM/DD/YYYY',
	},
	display: {
		dateInput: 'MM/DD/YYYY',
		monthYearLabel: 'MMM YYYY',
		dateA11yLabel: 'MM/DD/YYYY',
		monthYearA11yLabel: 'MMMM YYYY',
	},
};