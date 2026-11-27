import { Directive, ElementRef, HostListener } from '@angular/core';

@Directive({
  selector: '[numbersOnly]',
  standalone: true,
})
export class NumbersOnlyDirective {
  constructor(private el: ElementRef) {}

  @HostListener('input', ['$event']) onInputChange(event: Event) {
    const input = event.target as HTMLInputElement;
    const initialValue = input.value;
    
    // Loại bỏ tất cả các ký tự không phải số
    input.value = initialValue.replace(/[^0-9]/g, '');
    
    // Dispatch sự kiện input để Angular binding cập nhật giá trị
    if (initialValue !== input.value) {
      event.stopPropagation();
      input.dispatchEvent(new Event('input'));
    }
  }
}