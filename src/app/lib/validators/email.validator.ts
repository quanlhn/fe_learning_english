import { ValidatorFn, AbstractControl, ValidationErrors } from '@angular/forms';

export class EmailValidator {
	static emailValidator(): ValidatorFn {
		return (control: AbstractControl): ValidationErrors | null => {
			const value = control.value?.toString().trim();

			if (value === null || value === '') return null;

			const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
			const isEmail = emailPattern.test(value);

			return isEmail
				? null
				: { strictEmail: 'Must be a valid email address.' };
		};
	}
}
