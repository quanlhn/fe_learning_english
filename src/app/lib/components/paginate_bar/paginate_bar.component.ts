import { CommonModule } from "@angular/common";
import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from "@angular/core";
import { TranslateModule } from "@ngx-translate/core";
import { ImageResource } from "../../../common/constants/image_resource";

@Component({
    standalone: true, 
    selector: 'paginate_bar_component',
    templateUrl: './paginate_bar.component.html',
    styleUrl: './paginate_bar.component.scss',
    imports: [
        CommonModule,
        TranslateModule
    ]
})
export class PaginateBarComponent implements OnInit, OnChanges {
    protected icon_arrow_left: string = ImageResource.icon_arrow_previous_paging;
    protected icon_arrow_right: string = ImageResource.icon_arrow_next_paging;

    @Input() pagingOption!: { numPage: number; totalPage: number };
    @Output() pageChange = new EventEmitter<number>();

    protected pages: (number | '...')[] = [];

    constructor(

    ) {}

    ngOnInit(): void {
        
    }

    ngOnChanges(changes: SimpleChanges): void {
        this.buildPages();
    }

    private buildPages(){
        const current = this.pagingOption.numPage;
        const total = this.pagingOption.totalPage;

        if (total <= 5) {
            this.pages = Array.from({ length: total }, (_, i) => i + 1);
            return;
        }

        const pages = new Set<number>();
        pages.add(1);
        pages.add(total);
        pages.add(current);
        pages.add(current - 1);
        pages.add(current + 1);

        let valid = Array.from(pages)
            .filter(p => p >= 1 && p <= total)
            .sort((a, b) => a - b);

        const result: (number | '...')[] = [];

        for (let i = 0; i < valid.length; i++) {
            const curr = valid[i];
            const prev = valid[i - 1];

            if (i > 0 && curr - prev >= 2) {
                result.push('...');
            }
            result.push(curr);
        }

        this.pages = result;
    }

    onPrev() {
        if (this.pagingOption.numPage === 1) return;
        this.pageChange.emit(this.pagingOption.numPage - 1);
    }

    onNext() {
        if (this.pagingOption.numPage === this.pagingOption.totalPage) return;
        this.pageChange.emit(this.pagingOption.numPage + 1);
    }

    goTo(page: number | '...') {
        if (page === '...') return;
        this.pageChange.emit(page);
    }
}