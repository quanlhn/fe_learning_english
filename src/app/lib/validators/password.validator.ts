import { ValidatorFn, AbstractControl, ValidationErrors } from '@angular/forms';

export class PasswordValidator {
	static passwordStrengthValidator(): ValidatorFn {
		return (control: AbstractControl): ValidationErrors | null => {
			const value = control.value;

			const hasUpperCase = /[A-Z]/.test(value);
			const hasLowerCase = /[a-z]/.test(value);
			const hasDigit = /\d/.test(value);
			const isValidLength = value?.length >= 8;

			if (
				(!isValidLength || !hasUpperCase || !hasDigit || !hasLowerCase) &&
				value !== ''
			) {
				return {
					passwordStrength:
						'Password must be at least 8 characters, include at least one digit and one uppercase letter.',
				};
			}
			return null;
		};
	}
}
