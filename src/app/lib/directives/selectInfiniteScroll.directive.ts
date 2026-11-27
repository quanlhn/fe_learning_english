// nb-select-infinite-scroll.directive.ts
import {
  Directive,
  ElementRef,
  EventEmitter,
  Input,
  OnDestroy,
  OnInit,
  Output,
} from '@angular/core';

@Directive({
  selector: 'nb-select[appInfiniteScroll]',
  standalone: true,
})
export class NbSelectInfiniteScrollDirective implements OnInit, OnDestroy {
  @Input() scrollThreshold = 30; // px từ cuối dropdown
  @Output() scrolledToEnd = new EventEmitter<void>();

  private mutationObserver!: MutationObserver;
  private scrollListener!: () => void;
  private overlayContainer: HTMLElement | null = null;
  private isNearBottom = false;

  ngOnInit() {
    // Quan sát DOM để biết khi nào overlay panel xuất hiện
    this.mutationObserver = new MutationObserver(() => {
      this.tryAttachScrollListener();
    });

    this.mutationObserver.observe(document.body, {
      childList: true,
      subtree: true,
    });
  }

  ngOnDestroy() {
    this.mutationObserver?.disconnect();
    this.detachScrollListener();
  }

  private tryAttachScrollListener() {
    const panel = document.querySelector<HTMLElement>(
      'nb-option-list ul.option-list',
    );

    if (panel && panel !== this.overlayContainer) {
      this.detachScrollListener();
      this.overlayContainer = panel;

      this.scrollListener = () => this.onScroll(panel);
      panel.addEventListener('scroll', this.scrollListener);
    }

    if (!panel && this.overlayContainer) {
      this.detachScrollListener();
    }
  }

  private onScroll(panel: HTMLElement) {
    const { scrollTop, scrollHeight, clientHeight } = panel;
    const distanceFromBottom = scrollHeight - scrollTop - clientHeight;
    if (distanceFromBottom <= this.scrollThreshold && !this.isNearBottom) {
      this.isNearBottom = true;
      this.scrolledToEnd.emit();
    }

    if (distanceFromBottom > this.scrollThreshold) {
      this.isNearBottom = false;
    }
  }

  private detachScrollListener() {
    if (this.overlayContainer && this.scrollListener) {
      this.overlayContainer.removeEventListener('scroll', this.scrollListener);
    }
    this.overlayContainer = null;
  }
}
