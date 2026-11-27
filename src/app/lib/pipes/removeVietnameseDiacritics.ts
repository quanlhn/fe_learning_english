import { Pipe, PipeTransform } from "@angular/core";

@Pipe({
    standalone: true,
    name: 'removeVietnameseDiacritics'
})
export class RemoveVietnameseDiacritics implements PipeTransform {

    transform(str: string) {
      return str
            .normalize('NFD')           // Tách các ký tự có dấu thành ký tự gốc và dấu
            .replace(/[\u0300-\u036f]/g, '') // Loại bỏ các ký tự dấu
            .replace(/đ/g, 'd')          // Thay thế chữ đ
            .replace(/Đ/g, 'D');         // Thay thế chữ Đ
    }
}
