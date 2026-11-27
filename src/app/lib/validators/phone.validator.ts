import { ValidatorFn, AbstractControl, ValidationErrors } from '@angular/forms';

export class PhoneValidator {
	static validate(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      let value = control.value;

      if (!value || value.trim() === '') {
        return null;
      }

      value = value.toString().trim();

      if (value.startsWith('+84')) {
        value = '0' + value.slice(3);        // +84xxx → 0xxx
      } else if (value.startsWith('84')) {
        value = '0' + value.slice(2);        // 84xxx → 0xxx
      }

      const phonePattern = /^0\d{9}$/;
      const isValidPhone = phonePattern.test(value);
      return isValidPhone 
        ? null 
        : { 
            invalid_phone: 'Số điện thoại phải là 10 chữ số và bắt đầu bằng 0 (ví dụ: 0912345678)' 
          };
    };
	}
}
