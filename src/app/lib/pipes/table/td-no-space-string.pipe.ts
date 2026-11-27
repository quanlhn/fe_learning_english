import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  standalone: true,
  name: 'tdNoSpaceString',
})
export class TdNoSpaceStringPipe implements PipeTransform {
  transform(value: string, cutoff: number = 10): string {
    let content = '';

    if(value.length === 0){
      return content;
    }

    if(value.length <= cutoff){
      return value;
    } 

    const lastCharBeforeCutoff = value.charAt(cutoff - 1);

    if(['.', ':', '-', '/', '@', '_'].includes(lastCharBeforeCutoff)){
      content = value.slice(0, cutoff - 1) + '...';
    } else {
      content = value.slice(0, cutoff) + '...';
    }

    return content;
  }
}
