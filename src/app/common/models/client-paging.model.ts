export class ClientPagingModel {
    numPage: number;
    size: number;
    totalRecords: number;
    totalPages: number;

    constructor(
        numPage?: number,
        size?: number,
        totalRecords?: number,
        totalPages?: number
    ) {
        this.numPage = numPage ?? 1;
        this.size = size ?? 10;
        this.totalRecords = totalRecords ?? 0;
        this.totalPages = totalPages ?? 1;
    }

    static fromJson(data: any): ClientPagingModel {
        return new ClientPagingModel(
            data.cur_page ?? 1,
            data.record_per_page ?? 10,
            data.total_records ?? 0,
            data.total_page ?? 1
        );
    }
}
