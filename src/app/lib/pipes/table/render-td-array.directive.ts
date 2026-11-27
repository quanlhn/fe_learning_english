import { Directive, Input, ElementRef, OnChanges, Renderer2, SimpleChanges } from '@angular/core';

@Directive({
  selector: '[renderTdArray]',
  standalone: true,
})
export class RenderTdArrayDirective implements OnChanges {
  @Input('renderTdArray') items: string[] = [];
  @Input() maxItems: number = 2;
  @Input() totalItems: number = 0;
  @Input() itemClass: string = '';
  @Input() itemStyle: { [key: string]: string } = {};

  constructor(
    private el: ElementRef,
    private renderer: Renderer2
  ) { }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['items'] || changes['maxItems'] || changes['totalItems']) {
      this.render();
    }
  }

  private render() {
    const host = this.el.nativeElement;
    host.innerHTML = '';

    this.items.forEach((item, index) => {
      const div = this.renderer.createElement('div');
      const text = this.renderer.createText(item);

      if (this.itemClass) {
        this.renderer.addClass(div, this.itemClass);
      }

      if (this.itemStyle) {
        Object.entries(this.itemStyle).forEach(([prop, value]) => {
          this.renderer.setStyle(div, prop, value);
        });
      }

      if (this.totalItems > this.maxItems && index === this.maxItems - 1) {
        this.renderer.setStyle(div, 'color', '#1890FF');
      }

      this.renderer.appendChild(div, text);
      this.renderer.appendChild(host, div);
    });
  }
}
