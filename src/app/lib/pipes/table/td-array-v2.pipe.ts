import { Pipe, PipeTransform } from '@angular/core';
import { CoreMACService } from '../../../utils/map-mac/core-mac.service';

@Pipe({
  standalone: true,
  name: 'tdArray',
})
export class TdArrayPipeV2 implements PipeTransform {
  constructor(private coreMAC: CoreMACService) { }

  transform(
    value: string[],
    maxItems: number = 3,
    maxLength: number = 17,
    type: 'macs' | 'comma' | 'line' = 'comma',
    prefix?: string
  ): string[] {
    if (!value?.length) return [];

    let items: string[] = [];

    switch (type) {
      case 'line': {
        items = value.slice(0, maxItems).map((item) =>
          this.formatItem(item, maxLength, prefix)
        );
        break;
      }

      case 'comma': {
        let result = value.slice(0, maxItems).join(', ');
        result = this.formatItem(result, maxLength, prefix);
        items = [result];
        break;
      }

      case 'macs': {
        const macsName = value.map((mac) => this.coreMAC.getNameByMac(mac));
        items = macsName.slice(0, maxItems).map((item, index) =>
          item.toLowerCase() == value[index].toLowerCase() ? item : `${this.formatItem(item, maxLength, prefix)} (${value[index].toUpperCase()})`
        );
        break;
      }
    }

    // Thêm "...." nếu còn dư item
    if (value.length > maxItems && items.length > 0) {
      items[items.length - 1] += '....';
    }

    return items;
  }

  private formatItem(item: string, maxLength: number, prefix?: string): string {
    let content = item;
    if (content.length > maxLength) {
      content = content.substring(0, maxLength - 3) + '...';
    }
    return prefix ? `${prefix} ${content}` : content;
  }
}