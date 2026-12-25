import { Component, Input, OnChanges } from '@angular/core';
/** Keyed by the address name of a vocabulary group. */
const DRAWINGS: Record<string, string> = {
    'an-uong': 'M5 4v4a2.500 2.500 0 0 0 5 0V4M7.500 4v16M17 20V4c-2.500 1.500-3.500 4.500-3.500 9H17',
    'chinh-tri-va-xa-hoi': 'M4 9l8-5 8 5zM6 12v5M10 12v5M14 12v5M18 12v5M4 20h16',
    'chuc-nang-giao-tiep': 'M4 5h16v11h-8l-4 4v-4H4zM8.500 10.500l2.500 2.500 4.500-5',
    'con-nguoi': 'M12 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7zM5 20c0-3.500 3-6 7-6s7 2.500 7 6',
    'cong-viec-va-kinh-doanh': 'M4 8h16v11H4zM9 8V5h6v3M4 13h16M12 12v2',
    'du-lich': 'M12 21s-6.500-6-6.500-11a6.500 6.500 0 0 1 13 0c0 5-6.500 11-6.500 11zM12 12.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5z',
    'dong-vat': 'M12 12c-2.400 0-4.500 2.300-4.500 4.500 0 1.500 1 2.500 2.300 2.500.9 0 1.400-.5 2.200-.5s1.300.5 2.200.5c1.300 0 2.300-1 2.300-2.500 0-2.200-2.100-4.500-4.500-4.500zM4 11a1.300 1.300 0 1 0 2.600 0 1.300 1.300 0 1 0-2.600 0M7.700 6.500a1.300 1.300 0 1 0 2.600 0 1.300 1.300 0 1 0-2.600 0M13.700 6.500a1.300 1.300 0 1 0 2.600 0 1.300 1.300 0 1 0-2.600 0M17.400 11a1.300 1.300 0 1 0 2.600 0 1.300 1.300 0 1 0-2.600 0',
    'giai-tri': 'M4 7h16v3.500a1.800 1.800 0 0 0 0 3.500v3.500H4V14a1.800 1.800 0 0 0 0-3.500zM14 7v1.500M14 11.500v1.500M14 16v1.500',
    'giao-tiep': 'M4 4.500h11v8H9l-3 3v-3H4zM18 9h2v7.500h-2v3l-3-3h-4',
    'khai-niem': 'M9 16.500a6.500 6.500 0 1 1 6 0V18H9zM10 21h4',
    'khoa-hoc-va-cong-nghe': 'M10 4v6l-5 8a1.500 1.500 0 0 0 1.300 2.200h11.400A1.500 1.500 0 0 0 19 18l-5-8V4M8.500 4h7M7.500 15h9',
    'ngoai-hinh': 'M8.500 4L4 6.500l1.500 4L8 9.500V20h8V9.500l2.500 1 1.500-4L15.500 4a3.500 3 0 0 1-7 0z',
    'nha-cua-va-cong-trinh': 'M4 11l8-7 8 7M6 9.500V20h12V9.500M10 20v-6h4v6',
    'suc-khoe': 'M12 20s-8-5-8-10.700A4.300 4.300 0 0 1 12 7a4.300 4.300 0 0 1 8 2.300C20 15 12 20 12 20zM12 10v5M9.500 12.500h5',
    'the-gioi-tu-nhien': 'M6.500 17.500C4 9.500 11 4.500 20 4.500c0 9-5 16-13.500 13zM4 20.500c2-5 5.500-8 10-10',
    'the-thao': 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM4.500 9.500C10 9.500 14.500 14 14.500 19.500M9.500 4.500C9.500 10 14 14.500 19.500 14.500',
    'thoi-gian-va-khong-gian': 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM12 8v4.500l3 2',
    'van-hoa': 'M9 17.500V6l10-2v11.500M9 9.500l10-2M6.500 20a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5zM16.500 18a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5z',
    khac: 'M4 5h7v6H4zM13 5h7v6h-7zM4 13h7v6H4zM13 13h7v6h-7z',
};
const BOOK = 'M12 6.500C10 5 7 4.500 4 5v13c3-.5 6 0 8 1.500 2-1.500 5-2 8-1.500V5c-3-.5-6 0-8 1.500zM12 6.500v13';
/** A drawing for each vocabulary group, in the style of the skill marks; a new group gets a book. */
@Component({ selector: 'app-group-icon', standalone: true, template: `
<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path [attr.d]="drawing" /></svg>`, styles: [':host{display:inline-flex}svg{width:1.5em;height:1.5em}'] })
export class GroupIconComponent implements OnChanges {
    @Input({ required: true })
    group = '';
    drawing = BOOK;
    ngOnChanges() { this.drawing = DRAWINGS[this.group] || BOOK; }
}
