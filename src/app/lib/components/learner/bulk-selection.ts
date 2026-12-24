import { Component, EventEmitter, Input, Output } from '@angular/core';
import { AdminBulkItem, AdminBulkResult } from '../../../common/models/admin-authoring.model';

const BATCH = 100;
const REASONS: Record<string, string> = {
    NEEDS_CHANGES: 'đang chờ chỉnh sửa theo góp ý', NOT_FOUND: 'không còn tồn tại', INVALID_CONTENT: 'nội dung chưa hợp lệ',
    DRAFT_CHANGED: 'vừa được người khác sửa', CONNECTION: 'mất kết nối khi gửi, hãy thử lại',
};
export interface BulkFailure { id: string; title: string; reason: string; }
/** Selection that survives paging and filtering, sent to the server in batches. */
export class BulkSelection {
    selected: Record<string, boolean> = {};
    count = 0;
    done = 0;
    total = 0;
    running = false;
    message = '';
    failures: BulkFailure[] = [];
    set(id: string, on: boolean) { this.replace({ ...this.selected, [id]: on }); }
    add(ids: string[]) { this.replace({ ...this.selected, ...Object.fromEntries(ids.map(id => [id, true])) }); }
    clear() { this.replace({}); }
    private replace(value: Record<string, boolean>) { this.selected = Object.fromEntries(Object.entries(value).filter(([, on]) => on)); this.count = Object.keys(this.selected).length; }
    async run(send: (ids: string[]) => Promise<AdminBulkResult>, verb: string): Promise<void> {
        if (this.running || !this.count) return;
        const ids = Object.keys(this.selected);
        const items: AdminBulkItem[] = [];
        this.running = true; this.done = 0; this.total = ids.length; this.message = ''; this.failures = [];
        try {
            for (let start = 0; start < ids.length; start += BATCH) {
                const batch = ids.slice(start, start + BATCH);
                try { items.push(...(await send(batch)).items); }
                catch {
                    // Keep everything that was not confirmed selected, so one click tries it again.
                    items.push(...ids.slice(start).map(id => ({ id, title: null, success: false, code: 'CONNECTION' })));
                    break;
                }
                this.done = start + batch.length;
            }
        } finally { this.running = false; }
        const already = items.filter(item => item.code === 'ALREADY_APPROVED').length;
        const failed = items.filter(item => !item.success && item.code !== 'ALREADY_APPROVED');
        this.message = `Đã ${verb} ${items.filter(item => item.success).length} mục.` + (already ? ` Bỏ qua ${already} mục đã ${verb} từ trước.` : '') + (failed.length ? ` ${failed.length} mục chưa ${verb} được:` : '');
        this.failures = failed.slice(0, 20).map(item => ({ id: item.id, title: item.title || 'Không rõ tên', reason: REASONS[item.code || ''] || 'chưa đủ điều kiện, hãy mở ra kiểm tra' }));
        this.clear();
        this.add(failed.filter(item => item.code === 'CONNECTION').map(item => item.id));
    }
}
@Component({ selector: 'app-bulk-bar', standalone: true, template: `
<div class="bulk-bar" role="group" aria-label="Chọn hàng loạt">
    <span role="status">{{ bulk.running ? 'Đang xử lý ' + bulk.done + '/' + bulk.total + '…' : 'Đã chọn ' + bulk.count }}</span>
    <button type="button" class="btn btn-outline-primary" [disabled]="bulk.running || !matching" (click)="selectPage.emit()">Chọn cả trang</button>
    <button type="button" class="btn btn-outline-primary" [disabled]="bulk.running || busy || !matching" (click)="selectAll.emit()">Chọn tất cả {{ matching }} kết quả</button>
    @if (bulk.count) { <button type="button" class="btn btn-link" [disabled]="bulk.running" (click)="bulk.clear()">Bỏ chọn</button> }
    <button type="button" class="btn btn-primary" [disabled]="bulk.running || !bulk.count" (click)="run.emit()">{{ action }} {{ bulk.count || '' }} mục đã chọn</button>
</div>
@if (bulk.message) {
    <div class="alert bulk-result" [class.alert-success]="!bulk.failures.length" [class.alert-warning]="bulk.failures.length" role="status"><div>{{ bulk.message }}
        @if (bulk.failures.length) { <ul>@for (item of bulk.failures; track item.id) { <li>{{ item.title }}: {{ item.reason }}</li> }</ul> }
    </div></div>
}` })
export class BulkBarComponent {
    @Input({ required: true }) bulk!: BulkSelection;
    @Input() matching = 0;
    @Input() busy = false;
    @Input() action = 'Duyệt';
    @Output() selectPage = new EventEmitter<void>();
    @Output() selectAll = new EventEmitter<void>();
    @Output() run = new EventEmitter<void>();
}
