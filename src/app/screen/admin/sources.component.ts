import { Component, OnInit } from '@angular/core';
import { AdminPage, AdminUsedSource, SourceKind, SOURCE_LABELS } from '../../common/models/admin-authoring.model';
import { AdminManagement } from '../../data/management/admin-management';
import { PageController } from '../../lib/components/learner/page-controller';
import { UI } from '../../lib/components/learner/shared-ui';

@Component({ standalone: true, imports: [...UI], template: `
<app-page-header title="Nguồn đã dùng" subtitle="Từ, bài nghe và bài đọc đã có trong bài học. Tra ở đây trước khi soạn bài mới để tránh dùng lại.">
    <a routerLink="/admin/lessons" class="btn btn-outline-primary">Bài học</a>
</app-page-header>
<div class="filters">
    <app-field label="Loại" inputId="source-kind"><select id="source-kind" class="form-select" [(ngModel)]="kind" (ngModelChange)="load()"><option [ngValue]="undefined">Tất cả</option><option value="AUDIO">Bài nghe</option><option value="TEXT">Bài đọc</option><option value="WORD">Từ</option></select></app-field>
    <app-field label="Tìm tên hoặc mã nguồn" inputId="source-query"><input id="source-query" class="form-control" maxlength="80" [(ngModel)]="query" (keyup.enter)="load()"></app-field>
    <button type="button" class="btn btn-outline-primary" (click)="load()">Tìm</button>
</div>
<app-page-state [loading]="loading" [error]="error" (retry)="load(page)" />
@if (data && !loading) {
    <div class="surface table-scroll"><table class="data-table">
        <thead><tr><th scope="col">Nguồn</th><th scope="col">Loại</th><th scope="col">Dùng trong bài</th><th scope="col">Ngày dùng</th></tr></thead>
        <tbody>@for (item of data.items; track item.kind + item.key + item.lessonId) {
            <tr><td><span lang="en">{{ item.title }}</span>@if (item.kind !== 'WORD') { <br><span class="muted">{{ item.key }}</span> }</td><td>{{ labels[item.kind] }}</td>
                <td><a [routerLink]="['/learn/lessons', item.lessonId]">{{ item.lessonTitle }}</a><br><span class="muted">{{ item.area | learnerLabel }} {{ item.level }}</span></td><td>{{ item.usedAt | date: 'dd/MM/yyyy' }}</td></tr>
        } @empty { <tr><td colspan="4">Chưa có nguồn nào khớp. Nguồn này có thể dùng để soạn bài mới.</td></tr> }</tbody>
    </table></div>
    <app-paginator [page]="page" [size]="data.size" [total]="data.totalElements" [busy]="loading" (pageChange)="load($event)" />
}` })
export class AdminSourcesComponent extends PageController implements OnInit {
    readonly labels = SOURCE_LABELS;
    kind?: SourceKind;
    query = '';
    page = 0;
    data?: AdminPage<AdminUsedSource>;
    private generation = 0;
    constructor(private api: AdminManagement) { super(); }
    ngOnInit() { void this.load(); }
    load(page = 0) { const generation = ++this.generation; return this.loadTask(async () => { const data = await this.api.sources(this.kind, this.query.trim() || undefined, page); if (generation === this.generation) { this.page = page; this.data = data; } }); }
}
