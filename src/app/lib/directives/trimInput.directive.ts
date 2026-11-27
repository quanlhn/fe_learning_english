import { Directive, ElementRef, HostListener } from '@angular/core';
import { NgControl } from '@angular/forms';

@Directive({
  selector: '[appTrimOnBlur]',
  standalone: true,
})
export class TrimOnBlurDirective {

  constructor(
    private el: ElementRef,
    private control: NgControl
  ) {}

  @HostListener('blur', ['$event'])
  onBlur(event: Event) {
    const value = this.el.nativeElement.value;
    if (value && typeof value === 'string') {
      const trimmedValue = value.trim().replace(/\u200E/g, '');
      if (this.control && this.control.control) {
        this.control.control.setValue(trimmedValue);
      }
    }
  }
}