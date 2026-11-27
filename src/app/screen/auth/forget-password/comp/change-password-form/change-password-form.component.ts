import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  AbstractControl,
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { InputPasswordComponent } from '../../../../../lib/ui/input-password/input-password.component';
import { PasswordValidator } from '../../../../../lib/validators/password.validator';
import { ImageResource } from '../../../../../common/constants/image_resource';
import { FormValidate } from '../../../../../common/constants/enum/form-validate';

@Component({
  selector: 'app-change-password-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, TranslateModule, InputPasswordComponent],
  templateUrl: './change-password-form.component.html',
  styleUrl: './change-password-form.component.scss',
})
export class ChangePasswordFormComponent implements OnInit {
  @Output() submitPassword = new EventEmitter<string>();
  @Output() back = new EventEmitter<void>();

  @Input() isSubmitting = false;
  passwordForm!: FormGroup;

  icon_logo = ImageResource.logo;
  icon_back = ImageResource.icons_arrow_line;
  isFormSubmitted = false;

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

  constructor(private fb: FormBuilder) {}

  ngOnInit() {
    this.passwordForm = this.fb.group({
      newPassword: ['', [Validators.required, PasswordValidator.passwordStrengthValidator()]],
      confirmPassword: ['', [Validators.required, this.matchPasswords.bind(this)]],
    });

    this.passwordForm.get('newPassword')?.valueChanges.subscribe(() => {
      this.passwordForm.get('confirmPassword')?.updateValueAndValidity();
    });
  }

  matchPasswords(control: AbstractControl): { [key: string]: boolean } | null {
    if (
      this.passwordForm &&
      control.value &&
      control.value !== this.passwordForm.get('newPassword')?.value
    ) {
      return { mismatch: true };
    }
    return null;
  }

  onSubmit() {
    this.isFormSubmitted = true;
    if (this.passwordForm.invalid) {
      console.log(this.passwordForm.value);
      this.passwordForm.markAllAsTouched();
      return;
    }
    this.submitPassword.emit(this.passwordForm.get('newPassword')?.value);
  }
}