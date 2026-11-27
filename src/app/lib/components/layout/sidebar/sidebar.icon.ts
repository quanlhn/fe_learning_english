import { CommonModule } from "@angular/common";
import { Component, Input, OnChanges, OnInit } from "@angular/core";
import { IconType } from "../../../../common/models/menu-item.type";
import { DomSanitizer, SafeHtml } from "@angular/platform-browser";

@Component({
  selector: 'app-menu-icon',
  standalone: true,
  imports: [CommonModule],
  template: `
    @if (iconConfig) {
      @switch (iconConfig.type) {
        @case ('feather') {
          <i [attr.data-feather]="iconConfig.name"></i>
        }
        @case ('svg') {
          <img [src]="iconConfig.src" class="menu-svg-icon" alt="" />
        }
        @case ('svg-inline') {
          <span class="menu-svg-icon" [innerHTML]="safeInlineContent"></span>
        }
        @case ('img') {
          <img [src]="iconConfig.src" class="menu-svg-icon" alt="" />
        }
      }
    } @else if (featherIcon) {
      <i [attr.data-feather]="featherIcon"></i>
    }
  `,
  styles: [`
    .menu-svg-icon {
      display: inline-block;
      vertical-align: middle;
      margin-right: 3px;
    }
    .menu-svg-icon svg {
      width: 100%;
      height: 100%;
    }
  `]
})
export class MenuIconComponent implements OnInit, OnChanges {
  @Input() iconConfig?: IconType;
  @Input() featherIcon?: string; // fallback cho icon string cũ
  safeInlineContent!: SafeHtml;
  constructor(
    private sanitizer: DomSanitizer
  ) {}

  ngOnInit(): void {
    this.updateIcon();
  }

  ngOnChanges() {
    this.updateIcon();
  }

  private updateIcon() {
    if (this.iconConfig?.type === 'svg-inline') {
      this.safeInlineContent = this.sanitizer.bypassSecurityTrustHtml(
        this.iconConfig.content
      );
    }
  }
}