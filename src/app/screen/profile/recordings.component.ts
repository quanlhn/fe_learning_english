import { Component, OnInit } from '@angular/core';
import { ShadowingTakePage } from '../../common/models/shadowing.model';
import { ShadowingManagement } from '../../data/management/shadowing-management';
import { UI } from '../../lib/components/learner/shared-ui';
import { PageController } from '../../lib/components/learner/page-controller';
import { RecordingListComponent } from '../../lib/components/learner/recording-list.component';

@Component({ standalone: true, imports: [...UI, RecordingListComponent], template: `
<app-page-header title="Bản thu của tôi" subtitle="Nghe lại, theo dõi phát âm và quản lý bản thu riêng của bạn.">
    <a routerLink="/learn" [queryParams]="{area:'PRONUNCIATION'}" class="btn btn-outline-primary">Luyện phát âm</a>
</app-page-header>
<p class="muted">Audio được giữ đến ngày hiển thị trên từng bản thu. Kết quả đánh giá vẫn xem được sau khi audio hết hạn; xóa chủ động sẽ xóa cả kết quả đánh giá.</p>
<app-page-state [loading]="loading" [error]="error" (retry)="load(page)" />
@if (data && !loading) {
    @if (!data.assessmentEnabled) { <p class="muted">Chấm tự động chưa sẵn sàng. Bạn vẫn có thể nghe lại và tự so sánh bản thu.</p> }
    <app-recording-list [takes]="data.items" [assessmentEnabled]="data.assessmentEnabled ?? false" (changed)="load(page)" />
    <div class="actions"><button class="btn btn-outline-primary" [disabled]="page === 0" (click)="load(page - 1)">Trang trước</button>
    <span>Trang {{ page + 1 }} · {{ data.totalElements }} bản thu</span>
    <button class="btn btn-outline-primary" [disabled]="(page + 1) * data.size >= data.totalElements" (click)="load(page + 1)">Trang sau</button></div>
}` })
export class RecordingsComponent extends PageController implements OnInit {
    data?: ShadowingTakePage; page = 0;
    constructor(private api: ShadowingManagement) { super(); }
    ngOnInit() { void this.load(); }
    load(page = 0) { return this.loadTask(async () => { const data = await this.api.takes(undefined, page); this.page = page; this.data = data; }); }
}
