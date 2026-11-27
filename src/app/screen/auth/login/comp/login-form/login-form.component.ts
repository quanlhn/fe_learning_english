import { Component, EventEmitter, Input, OnInit, Output, ElementRef, ViewChild, AfterViewInit } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { TrimOnBlurDirective } from '../../../../../lib/directives/trimInput.directive';
import { ImageResource } from '../../../../../common/constants/image_resource';
import { DropdownComponent } from '../../../../../lib/ui/dropdown/dropdown.component';
import { Subject } from 'rxjs';
import { EmailValidator } from '../../../../../lib/validators/email.validator';
import { PhoneValidator } from '../../../../../lib/validators/phone.validator';
import { FormValidate } from '../../../../../common/constants/enum/form-validate';

export interface LoginFormValue {
  username: string;
  password: string;
  rememberDevice: boolean;
}

@Component({
  selector: 'app-login-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, TranslateModule, TrimOnBlurDirective, DropdownComponent],
  templateUrl: './login-form.component.html',
  styleUrls: ['./login-form.component.scss'],
})
export class LoginFormComponent implements OnInit, AfterViewInit {
  @Input() isRememberLogin: boolean = false;
  @Input() savedUsername: string = '';
  @Input() isSubmitting: boolean = false;
  @Input() currentLang: string = 'vi';
  @Input() currentLangIcon: string = '';

  @Output() submitLogin = new EventEmitter<LoginFormValue>();
  @Output() forgotPassword = new EventEmitter<void>();
  @Output() register = new EventEmitter<void>();
  @Output() loginAnotherAccount = new EventEmitter<void>();
  @Output() languageChange = new EventEmitter<string>();

  @ViewChild('emailInput') emailInput!: ElementRef<HTMLInputElement>;
  @ViewChild('passwordInput') passwordInput!: ElementRef<HTMLInputElement>;

  loginForm!: FormGroup;
  isPasswordVisible = false;

  icon_logo = ImageResource.logo;
  icon_lang_vn = ImageResource.icon_lang_vn;
  icon_lang_en = ImageResource.icon_lang_en;

  icon_eye = ImageResource.icon_eye;
  icon_hide_eye = ImageResource.icon_hide_eye;

  triggerLanguage$: Subject<void> = new Subject();
  FormValidate = FormValidate;

  constructor(private fb: FormBuilder) {}

  ngOnInit() {
    this.loginForm = this.fb.group({
      username: [
        this.isRememberLogin ? this.savedUsername : '',
        [Validators.required, PhoneValidator.validate()],
      ],
      password: ['', Validators.required],
      rememberDevice: [false],
    });
  }

  ngAfterViewInit() {
    setTimeout(() => {
      if (this.isRememberLogin) {
        this.passwordInput?.nativeElement.focus();
      } else {
        this.emailInput?.nativeElement.focus();
      }
    });
  }

  togglePasswordVisibility() {
    this.isPasswordVisible = !this.isPasswordVisible;
  }

  onSubmit() {
    if (this.loginForm.invalid) {
      console.log(this.loginForm.get('username')?.value)
      console.log(this.loginForm.get('username')?.errors)
      this.loginForm.markAllAsTouched();
      return;
    }
    this.submitLogin.emit(this.loginForm.value);
  }

  strictEmailValidator(control: AbstractControl): ValidationErrors | null {
    const email = control.value?.toString();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (email && !emailRegex.test(email.trim())) {
      return { strictEmail: true };
    }
    return null;
  }

  changeLanguage(lang: string) {
    this.languageChange.emit(lang)
    this.triggerLanguage$?.next();
  }
}