import { Component, OnInit } from '@angular/core';
import { Area, Level } from '../../common/models/learning-api.model';
import { AdminDraft, AdminPage, DraftStatus, DRAFT_LABELS } from '../../common/models/admin-authoring.model';
import { AdminManagement } from '../../data/management/admin-management';
import { PageController } from '../../lib/components/learner/page-controller';
import { BulkBarComponent, BulkSelection } from '../../lib/components/learner/bulk-selection';
import { UI } from '../../lib/components/learner/shared-ui';
import { AREAS, LEVELS } from '../../lib/pipes/learner-label.pipe';

@Component({ standalone: true, imports: [...UI, BulkBarComponent], template: `
<app-page-header title="Ngân hàng câu hỏi" subtitle="Tạo nhanh theo mẫu, xem trước và duyệt nội dung trước khi đưa vào bài học.">
    <a routerLink="/admin/questions/new" [queryParams]="{area:area}" class="btn btn-primary">Tạo câu hỏi</a>
    <a routerLink="/admin/lessons" class="btn btn-outline-primary">Ghép bài học</a>
    <a routerLink="/admin/sources" class="btn btn-outline-primary">Nguồn đã dùng</a>
</app-page-header>
<section class="surface mb-3"><div class="filters">
<label>Kỹ năng<select class="form-select" [(ngModel)]="area" (ngModelChange)="load()"><option [ngValue]="undefined">Tất cả kỹ năng</option>@for (item of areas; track item.value) { <option [value]="item.value">{{ item.label }}</option> }</select></label>
<label>Cấp độ<select class="form-select" [(ngModel)]="level" (ngModelChange)="load()"><option [ngValue]="undefined">Tất cả cấp độ</option>@for (item of levels; track item) { <option [value]="item">{{ item }}</option> }</select></label>
<label>Trạng thái<select class="form-select" [(ngModel)]="status" (ngModelChange)="load()"><option [ngValue]="undefined">Tất cả trạng thái</option><option value="DRAFT">Nháp</option><option value="PENDING_REVIEW">Chờ duyệt</option><option value="APPROVED">Đã duyệt</option><option value="REJECTED">Cần chỉnh sửa</option></select></label>
<label>Tìm câu hỏi<input class="form-control" [(ngModel)]="query" maxlength="80" (keyup.enter)="load()" placeholder="Nhập tên câu hỏi"></label>
<button class="btn btn-outline-primary align-self-end" (click)="load()">Tìm</button></div></section>
<app-page-state [loading]="loading" [error]="error" (retry)="load(page)" />
@if (data) { <app-bulk-bar [bulk]="bulk" [matching]="data.totalElements" [busy]="busy" (selectPage)="selectPage()" (selectAll)="selectAll()" (run)="approve()" /> }
@if (data && !loading) {
<div class="lesson-grid">@for (draft of data.items; track draft.id) { <article class="surface lesson-card">
    <label class="select-item"><input type="checkbox" [checked]="!!bulk.selected[draft.id]" [disabled]="bulk.running" (change)="toggle(draft.id, $event)"><span class="visually-hidden">Chọn {{ draft.content.title }}</span><span class="status-tag">{{ labels[draft.status] }}</span></label><h2>{{ draft.content.title }}</h2>
    <p>{{ draft.content.area | learnerLabel }} · {{ draft.content.level }}</p><p class="muted">{{ draft.content.knowledgeTitle }}</p>
    @if (draft.reviewNote) { <p>{{ draft.reviewNote }}</p> }
    <a [routerLink]="['/admin/questions',draft.id]" class="btn btn-outline-primary">{{ draft.status === 'PENDING_REVIEW' ? 'Xem & duyệt' : 'Mở câu hỏi' }}</a>
</article> } @empty { <div class="empty-state"><h2>Chưa có câu hỏi phù hợp</h2><p>Tạo câu hỏi mới hoặc đổi bộ lọc để xem nội dung.</p></div> }</div>
<div class="actions mt-3"><button class="btn btn-outline-primary" [disabled]="page === 0" (click)="load(page-1)">Trang trước</button><span>{{ data.totalElements }} câu hỏi · Trang {{ page+1 }}</span><button class="btn btn-outline-primary" [disabled]="(page+1)*data.size>=data.totalElements" (click)="load(page+1)">Trang sau</button></div>
}` })
export class AdminQuestionsComponent extends PageController implements OnInit {
    readonly areas = AREAS; readonly levels = LEVELS; readonly labels = DRAFT_LABELS;
    area?: Area; level?: Level; status?: DraftStatus; query = ''; page = 0; data?: AdminPage<AdminDraft>; private generation = 0;
    readonly bulk = new BulkSelection();
    constructor(private api: AdminManagement) { super(); }
    ngOnInit() { void this.load(); }
    private filter() { return { area: this.area, level: this.level, status: this.status, q: this.query.trim() || undefined }; }
    toggle(id: string, event: Event) { this.bulk.set(id, (event.target as HTMLInputElement).checked); }
    selectPage() { this.bulk.add(this.data?.items.map(item => item.id) || []); }
    selectAll() { return this.action(async () => { this.bulk.clear(); this.bulk.add(await this.api.questionIds(this.filter())); }); }
    async approve() {
        if (!window.confirm(`Duyệt ${this.bulk.count} câu hỏi? Câu đã duyệt không sửa trực tiếp được, chỉ tạo được bản mới.`)) return;
        await this.bulk.run(ids => this.api.approveAll(ids), 'duyệt');
        await this.load(this.page);
    }
    load(page = 0) { const generation = ++this.generation; return this.loadTask(async () => { const data = await this.api.questions({ ...this.filter(), page }); if (generation === this.generation) { this.page = page; this.data = data; } }); }
}
