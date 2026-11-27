import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  OnChanges,
  Output,
  SimpleChanges,
} from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { DropdownComponent } from '../dropdown/dropdown.component';
import { Subject } from 'rxjs';

export interface TabItem {
  id: string;
  label: string;
}

@Component({
  selector: 'app-tab',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, TranslateModule, DropdownComponent],
  templateUrl: './tabs.component.html',
  styleUrl: './tabs.component.scss',
})
export class TabComponent implements OnChanges {
  @Input() tabs: TabItem[] = [];
  @Input() activeId: string = '';
  @Input() maxVisible: number = 5;

  @Output() activeIdChange = new EventEmitter<string>();
  @Output() tabChange = new EventEmitter<string>();

  visibleTabs: TabItem[] = [];
  isMoreDropdownOpen = false;
  triggerMoreDropdown$: Subject<void> = new Subject();

  private zoneAtMaxIndex!: TabItem;

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['tabs'] && this.tabs.length) {
      this.visibleTabs = [...this.tabs];
      if (this.visibleTabs.length > this.maxVisible) {
        this.zoneAtMaxIndex = this.visibleTabs[this.maxVisible - 1];
      }
    }
  }

  get visibleMain(): TabItem[] {
    return this.visibleTabs.slice(0, this.maxVisible);
  }

  get visibleMore(): TabItem[] {
    return this.visibleTabs.slice(this.maxVisible);
  }

  hasMore(): boolean {
    return this.visibleTabs.length > this.maxVisible;
  }

  changeTab(id: string): void {
    this.activeId = id;
    this.activeIdChange.emit(id);
    this.tabChange.emit(id);
  }

  swapTab(index: number): void {
    const realIndex = index + this.maxVisible;
    const fiveTabItem = this.visibleTabs[this.maxVisible - 1];
    const menuTabItem = this.visibleTabs[realIndex];

    const rootItemIndex = this.tabs.findIndex((t) => t.id === menuTabItem.id);

    if (rootItemIndex >= this.maxVisible) {
      if (fiveTabItem !== this.zoneAtMaxIndex) {
        const currAtMaxIndex = this.visibleTabs.findIndex(
          (t) => t.id === this.zoneAtMaxIndex.id
        );
        this.visibleTabs = [...this.visibleTabs];
        this.visibleTabs[this.maxVisible - 1] = menuTabItem;
        this.visibleTabs[realIndex] = this.zoneAtMaxIndex;
        this.visibleTabs[currAtMaxIndex] = fiveTabItem;
      } else {
        this.visibleTabs = [...this.visibleTabs];
        this.visibleTabs[this.maxVisible - 1] = menuTabItem;
        this.visibleTabs[realIndex] = fiveTabItem;
      }
    } else {
      this.visibleTabs = [...this.visibleTabs];
      this.visibleTabs[this.maxVisible - 1] = this.zoneAtMaxIndex;
      this.visibleTabs[realIndex] = menuTabItem;
    }

    this.triggerMoreDropdown$.next(); // đóng dropdown
    this.changeTab(menuTabItem.id);
  }

  onMoreDropdownOpenChange(isOpen: boolean): void {
    this.isMoreDropdownOpen = isOpen;
  }
}