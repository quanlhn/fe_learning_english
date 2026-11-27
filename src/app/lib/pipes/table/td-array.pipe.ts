import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  standalone: true,
  name: 'tdArray'
})
export class TdArrayPipe implements PipeTransform {
  transform(
    value: string[],
    maxItems: number = 3,
    maxLength: number = 17,
    type: 'comma' | 'line' = 'comma',
    prefix?: string,
  ): string {
    if (value.length === 0) {
      return '';
    }

    let content = '';
    const separator = type === 'comma' ? ', ' : '\n';
    const addPrefix = (item: string) => prefix ? `${prefix} ${item}` : item;

    if (value.length > maxItems) {
      let part1 = value[0].length > maxLength ? value[0].substring(0, maxLength - 3) + '...' : value[0];
      part1 = addPrefix(part1);
      
      let part2 = '';
      if(value[1].length > maxLength){
        part2 = type === 'comma' ? value[1] : addPrefix(value[1].substring(0, maxLength - 3) + '...\n...');
      }else{
        part2 = type === 'comma' ? value[1] : `${addPrefix(value[1])}\n...`;
      }

      content = `${part1}${separator}${part2}`;
    } else {
      content = value
        .map((item, index) => {
            let contentItem = item.length > maxLength ? item.substring(0, maxLength - 3) + '...' : item;
            if(type === 'comma' && index > 0){
                return contentItem;
            }
            return addPrefix(contentItem);
        })
        .join(separator);
    }

    if(type === 'comma' && content.length > maxLength){
      content = content.substring(0, maxLength - 3) + '...'
    }

    return content;
  }
}