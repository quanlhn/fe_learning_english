import { CommonModule } from "@angular/common";
import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from "@angular/core";
import {NgxPaginationModule} from 'ngx-pagination';

@Component({
    standalone: true,
    selector: "table_pagination",
    templateUrl: "./table_pagination.component.html",
    styleUrl: "./table_pagination.component.scss",
    imports: [
        CommonModule,
        NgxPaginationModule
    ]
})
export class TablePagination implements OnInit, OnChanges {
    @Input() page: number = 1;
    @Input() id: string = "Paginate";
    @Output() pageChange = new EventEmitter<number>();

    constructor(

    ) {}

    ngOnInit(): void {
        
    }

    ngOnChanges(changes: SimpleChanges): void {
        
    }

    onChange(page: number) {
        this.pageChange.emit(page);
    }
}