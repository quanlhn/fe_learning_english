import {
  Component, EventEmitter, Input, OnInit, OnDestroy,
  OnChanges, Output, SimpleChanges
} from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { distinctUntilChanged, interval, Subscription } from 'rxjs';
import { ImageResource } from '../../../common/constants/image_resource';
import { HideEmailPipe } from '../../pipes/hide-email.pipe';
import { CountdownTimerPipe } from '../../pipes/countdown-timer.pipe';
import { NumbersOnlyDirective } from '../../pipes/onlyNumber.directive';
import { VerifyType } from '../../../common/constants/enum/verify-type';

@Component({
  selector: 'app-otp-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    TranslateModule,
    CountdownTimerPipe,
    HideEmailPipe,
    NumbersOnlyDirective,
  ],
  templateUrl: './otp-form.component.html',
  styleUrls: ['./otp-form.component.scss'],
})
export class OtpFormComponent implements OnInit, OnDestroy, OnChanges {
  @Input() email: string = '';
  @Input() phoneNumber: string = '';
  @Input() isSubmitting: boolean = false;
  @Input() startTimer: boolean = false; // toggle to (re)start timer

  @Output() submitOtp = new EventEmitter<string>();
  @Output() resendOtp = new EventEmitter<number>();
  @Output() back = new EventEmitter<void>();

  VerifyType = VerifyType;
  icon_back = ImageResource.icons_arrow_line;

  otpForm!: FormGroup;
  otpTime: number = 5 * 60 - 1;
  hasResend = false;

  private timerSubscription!: Subscription;
  private startTimestamp: number = 0;
  private readonly DURATION = 5 * 60 - 1;

  constructor(private fb: FormBuilder) {}

  ngOnInit() {
    this.otpForm = this.fb.group({
      otp: ['', [Validators.required, Validators.pattern(/^\d{6}$/)]],
    });

    this.otpForm.get('otp')?.valueChanges
      .pipe(distinctUntilChanged())
      .subscribe((value: string) => {
        if (this.otpForm.get('otp')?.untouched && value?.length > 6) {
          this.otpForm.get('otp')?.markAsTouched();
          this.otpForm.get('otp')?.updateValueAndValidity();
        }
      });

    this.beginTimer();
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['startTimer'] && !changes['startTimer'].firstChange) {
      this.resetAndRestartTimer();
    }
  }

  get hasPhoneNumber() {
    return !!this.phoneNumber;
  }

  beginTimer() {
    this.stopTimer();
    this.startTimestamp = Date.now();
    this.timerSubscription = interval(500).subscribe(() => {
      const elapsed = Math.floor((Date.now() - this.startTimestamp) / 1000);
      this.otpTime = Math.max(this.DURATION - elapsed, -1);
      if (this.otpTime < 0) {
        this.stopTimer();
      }
    });
  }

  resetAndRestartTimer() {
    this.otpTime = this.DURATION;
    this.otpForm.patchValue({ otp: '' });
    this.otpForm.markAsUntouched();
    this.beginTimer();
  }

  stopTimer() {
    this.timerSubscription?.unsubscribe();
  }

  onSubmit() {
    if (this.otpForm.invalid) {
      this.otpForm.markAllAsTouched();
      return;
    }
    this.submitOtp.emit(this.otpForm.get('otp')?.value);
  }

  onResend(type: number) {
    this.hasResend = true;
    this.resendOtp.emit(type);
  }

  ngOnDestroy() {
    this.stopTimer();
  }
}