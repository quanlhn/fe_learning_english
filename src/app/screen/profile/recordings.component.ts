import { Component, OnInit } from '@angular/core';
import { ShadowingTakePage } from '../../common/models/shadowing.model';
import { ShadowingManagement } from '../../data/management/shadowing-management';
import { UI } from '../../lib/components/learner/shared-ui';
import { PageController } from '../../lib/components/learner/page-controller';
import { RecordingListComponent } from '../../lib/components/learner/recording-list.component';

@Component({ standalone: true, imports: [...UI, RecordingListComponent], template: `
<app-page-header title="Bản thu của tôi" subtitle="Chỉ mình bạn nghe được các bản thu này.">
    <a routerLink="/learn" [queryParams]="{area:'PRONUNCIATION'}" class="btn btn-outline-primary">Luyện phát âm</a>
</app-page-header>
<p class="muted">Mỗi bản thu được giữ đến ngày ghi bên dưới. Hết hạn thì vẫn còn điểm chấm; nếu bạn tự xóa thì mất cả điểm.</p>
<app-page-state [loading]="loading" [error]="error" (retry)="load(page)" />
@if (data && !loading) {
    @if (!data.assessmentEnabled) { <p class="muted">Hiện chưa chấm phát âm tự động được. Bạn vẫn nghe lại và tự so sánh với mẫu.</p> }
    <app-recording-list [takes]="data.items" [assessmentEnabled]="data.assessmentEnabled ?? false" (changed)="load(page)" />
    <app-paginator [page]="page" [size]="data.size" [total]="data.totalElements" [busy]="loading" (pageChange)="load($event)" />
}` })
export class RecordingsComponent extends PageController implements OnInit {
    data?: ShadowingTakePage; page = 0;
    constructor(private api: ShadowingManagement) { super(); }
    ngOnInit() { void this.load(); }
    load(page = 0) { return this.loadTask(async () => { const data = await this.api.takes(undefined, page); this.page = page; this.data = data; }); }
}
