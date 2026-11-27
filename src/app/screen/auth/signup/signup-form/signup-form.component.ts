import { CommonModule } from '@angular/common';
import {
	AfterViewInit,
	Component,
	ElementRef,
	EventEmitter,
	Input,
	OnInit,
	Output,
  ViewChild,
} from '@angular/core';
import {
	AbstractControl,
	FormBuilder,
	FormGroup,
	ReactiveFormsModule,
	ValidationErrors,
  Validators,
} from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { ImageResource } from '../../../../common/constants/image_resource';
import { Subject } from 'rxjs';
import { SafeGateUrl } from '../../../../common/constants/enum/web-routes';
import { DropdownComponent } from '../../../../lib/ui/dropdown/dropdown.component';
import { PasswordValidator } from '../../../../lib/validators/password.validator';
import { FormValidate } from '../../../../common/constants/enum/form-validate';
import { InputPasswordComponent } from '../../../../lib/ui/input-password/input-password.component';

export interface SignupFormValue {
	username: string;
	password: string;
	confirmPassword: boolean;
}

@Component({
	selector: 'app-signup-form',
	imports: [CommonModule, ReactiveFormsModule, TranslateModule, DropdownComponent, InputPasswordComponent],
	templateUrl: './signup-form.component.html',
	styleUrl: './signup-form.component.scss',
})
export class SignupFormComponent implements OnInit, AfterViewInit {
	@Input() isSubmitting: boolean = false;
	@Input() currentLang: string = 'vi';
	@Input() currentLangIcon: string = '';

	@Output() submitSignup = new EventEmitter<SignupFormValue>();
	@Output() back = new EventEmitter<void>();
	@Output() languageChange = new EventEmitter<string>();

	isPasswordVisible = false;
	isConfirmPasswordVisible = false;

	signupForm!: FormGroup;
  termsChecked = false;
  termsLink = SafeGateUrl.TermsAndConditionsUrl
	isFormSubmitted = false;

	icon_back = ImageResource.icons_arrow_line;
	icon_logo = ImageResource.logo;
	icon_lang_vn = ImageResource.icon_lang_vn;
	icon_lang_en = ImageResource.icon_lang_en;
	icon_eye = ImageResource.icon_eye;
	icon_hide_eye = ImageResource.icon_hide_eye;
	triggerLanguage$: Subject<void> = new Subject();

	FormValidate = FormValidate
	  newPasswordErrors = [
    {
      key: FormValidate.REQUIRED,
      message: 'validators.password_required'
    },
    {
      key: FormValidate.PASSWORD_STRENGTH,
      message: 'validators.password_invalid'
    }
  ];

  confirmPasswordErrors = [
    {
      key: FormValidate.REQUIRED,
      message: 'validators.confirm_password_required'
    },
    {
      key: FormValidate.MISMATCH,
      message: 'validators.confirm_password_invalid'
    }
  ];


  @ViewChild('emailInput') emailInput!: ElementRef<HTMLInputElement>;
	constructor(private fb: FormBuilder) {}

	ngOnInit() {
		this.signupForm = this.fb.group({
			email: [
				'',
				[Validators.required, this.strictEmailValidator],
			],
			password: ['', [Validators.required, PasswordValidator.passwordStrengthValidator()]],
			confirmPassword: ['', [Validators.required, this.matchPasswords.bind(this)]],
		});
	}

	ngAfterViewInit() {
		setTimeout(() => {
      this.emailInput?.nativeElement.focus();
		});
	}

	toggleConfirmPasswordVisibility() {
		this.isConfirmPasswordVisible = !this.isConfirmPasswordVisible;
	}

	togglePasswordVisibility() {
		this.isPasswordVisible = !this.isPasswordVisible;
	}

	onSubmit() {
		this.isFormSubmitted = true;
		if (this.signupForm.invalid) {
			this.signupForm.markAllAsTouched();
			return;
		}
		if (!this.termsChecked) {
			return;
		}
		this.submitSignup.emit(this.signupForm.value);
	}

	strictEmailValidator(control: AbstractControl): ValidationErrors | null {
		const email = control.value?.toString();
		const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
		if (email && !emailRegex.test(email.trim())) {
			return { strictEmail: true };
		}
		return null;
	}

	matchPasswords(control: AbstractControl): { [key: string]: boolean } | null {
		if (
			this.signupForm &&
			control.value !== this.signupForm.get('password')?.value &&
			control.value
		) {
			return { mismatch: true };
		}
		return null;
	}

	changeLanguage(lang: string) {
		this.languageChange.emit(lang);
		this.triggerLanguage$?.next();
	}
}
