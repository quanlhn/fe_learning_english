import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  Output,
} from '@angular/core';

@Component({
  selector: 'app-toggle',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule],
  templateUrl: './toggle.component.html',
  styleUrl: './toggle.component.scss',
})
export class ToggleComponent {
  @Input() checked: boolean = false;
  @Input() disabled: boolean = false;
  @Output() checkedChange = new EventEmitter<boolean>();
  @Output() toggled = new EventEmitter<boolean>();

  onToggle(event: MouseEvent): void {
    event.stopPropagation();
    if (this.disabled) return;

    this.checked = !this.checked;
    this.checkedChange.emit(this.checked);
    this.toggled.emit(this.checked);
  }
}