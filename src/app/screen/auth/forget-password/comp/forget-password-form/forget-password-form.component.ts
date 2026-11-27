import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  AbstractControl,
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { TrimOnBlurDirective } from '../../../../../lib/directives/trimInput.directive';
import { FormValidate } from '../../../../../common/constants/enum/form-validate';
import { ImageResource } from '../../../../../common/constants/image_resource';
import { PhoneValidator } from '../../../../../lib/validators/phone.validator';

@Component({
  selector: 'app-forget-password-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, TranslateModule, TrimOnBlurDirective],
  templateUrl: './forget-password-form.component.html',
  styleUrl: './forget-password-form.component.scss',
})
export class ForgetPasswordFormComponent implements OnInit {
  @Output() submitContact = new EventEmitter<string>();
  @Output() back = new EventEmitter<void>();

  @Input() isSubmitting = false;
  contactForm!: FormGroup;
  FormValidator = FormValidate;
  
  icon_back = ImageResource.icons_arrow_line
  icon_logo = ImageResource.logo

  constructor(private fb: FormBuilder) {}

  ngOnInit() {
    this.contactForm = this.fb.group({
      contact: ['', [Validators.required, PhoneValidator.validate()]],
    });
  }

  onSubmit() {
    if (this.contactForm.invalid) {
      this.contactForm.markAllAsTouched();
      return;
    }
    this.submitContact.emit(this.contactForm.get('contact')?.value?.trim());
  }
}

function InputisSubmitting(target: ForgetPasswordFormComponent, propertyKey: ''): void {
  throw new Error('Function not implemented.');
}
