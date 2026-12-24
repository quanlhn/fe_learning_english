import { Component, OnInit } from '@angular/core';
import { Area, Level } from '../../common/models/learning-api.model';
import { AdminDraft, AdminLesson, AdminLessonContent } from '../../common/models/admin-authoring.model';
import { AdminManagement } from '../../data/management/admin-management';
import { PageController } from '../../lib/components/learner/page-controller';
import { BulkBarComponent, BulkSelection } from '../../lib/components/learner/bulk-selection';
import { UI } from '../../lib/components/learner/shared-ui';
import { AREAS, LEVELS } from '../../lib/pipes/learner-label.pipe';

@Component({ standalone: true, imports: [...UI, BulkBarComponent], template: `
<app-page-header title="Ghép & xuất bản bài học" subtitle="Chọn câu đã duyệt, sắp thứ tự rồi xuất bản cho người học."><a routerLink="/admin/questions" class="btn btn-outline-primary">Ngân hàng câu hỏi</a><a routerLink="/admin/sources" class="btn btn-outline-primary">Nguồn đã dùng</a></app-page-header>
<app-page-state [loading]="loading" [error]="error" [retryable]="false" />@if (notice) { <p class="alert alert-success">{{ notice }}</p> }
<section class="surface mb-4"><h2>{{ editing ? 'Bài học: '+editing.content.title : 'Bài học mới' }}</h2>
<fieldset [disabled]="busy || editing?.status === 'PUBLISHED'" (input)="dirty=true" (change)="dirty=true">
<div class="filters"><label>Kỹ năng<select class="form-select" [(ngModel)]="content.area" (ngModelChange)="changeFilter()">@for (area of areas; track area.value) { <option [value]="area.value">{{ area.label }}</option> }</select></label><label>Cấp độ<select class="form-select" [(ngModel)]="content.level" (ngModelChange)="changeFilter()">@for (level of levels; track level) { <option [value]="level">{{ level }}</option> }</select></label></div>
<label class="d-block my-3">Tên bài<input class="form-control" [(ngModel)]="content.title" maxlength="160"></label><label class="d-block mb-3">Mục tiêu<textarea class="form-control" [(ngModel)]="content.objective" rows="2" maxlength="2000"></textarea></label>
<label class="d-block mb-3">Chủ đề<input class="form-control" [ngModel]="content.topicTitle" (ngModelChange)="topicTitleChanged($event)" maxlength="160" placeholder="Ví dụ: Daily life"></label>
<h3 class="mt-3">Câu đã duyệt</h3><div class="actions"><input class="form-control" [(ngModel)]="searchText" maxlength="80" placeholder="Tìm tên câu hỏi" (keyup.enter)="search()"><button class="btn btn-outline-primary" (click)="search()">Tìm câu</button></div>
@for (question of available; track question.id) { <div class="d-flex justify-content-between gap-2 py-2"><span>{{ question.content.title }}</span><button class="btn btn-outline-primary" [disabled]="selectedIds[question.id] || content.questionIds.length>=50" (click)="add(question)">Thêm vào bài</button></div> }
<div class="actions"><button class="btn btn-link" [disabled]="questionPage===0" (click)="search(questionPage-1)">Trang trước</button><span>{{ questionPage+1 }}</span><button class="btn btn-link" [disabled]="!hasMoreQuestions" (click)="search(questionPage+1)">Trang sau</button></div>
<h3 class="mt-3">Thứ tự trong bài ({{ selected.length }}/50)</h3>@for (question of selected; track question.id; let index=$index) { <div class="surface p-2 mb-2 d-flex justify-content-between gap-2"><span>{{ index+1 }}. {{ question.content.title }}</span><div><button class="btn btn-link" [disabled]="index===0" (click)="move(index,-1)">Lên</button><button class="btn btn-link" [disabled]="index===selected.length-1" (click)="move(index,1)">Xuống</button><button class="btn btn-link text-danger" (click)="remove(index)">Bỏ</button></div></div> }
</fieldset>
<div class="actions mt-3">@if (editing?.status!=='PUBLISHED') { <button class="btn btn-outline-primary" [disabled]="busy || !selected.length" (click)="save(false)">Lưu bài nháp</button><button class="btn btn-primary" [disabled]="busy || !selected.length" (click)="save(true)">Lưu & xuất bản</button> }<button class="btn btn-link" [disabled]="busy" (click)="newLesson()">Tạo bài khác</button></div>
@if (editing?.publishedLessonId) { <a [routerLink]="['/learn/lessons',editing?.publishedLessonId]" class="text-link">Mở bài đã xuất bản</a> }
</section>
<h2>Các bài đã tạo</h2>
<div class="filters">
<app-field label="Kỹ năng" inputId="list-area"><select id="list-area" class="form-select" [(ngModel)]="listArea" (ngModelChange)="load()"><option [ngValue]="undefined">Tất cả kỹ năng</option>@for (item of areas; track item.value) { <option [value]="item.value">{{ item.label }}</option> }</select></app-field>
<app-field label="Cấp độ" inputId="list-level"><select id="list-level" class="form-select" [(ngModel)]="listLevel" (ngModelChange)="load()"><option [ngValue]="undefined">Tất cả cấp độ</option>@for (item of levels; track item) { <option [value]="item">{{ item }}</option> }</select></app-field>
<app-field label="Trạng thái" inputId="list-status"><select id="list-status" class="form-select" [(ngModel)]="listStatus" (ngModelChange)="load()"><option [ngValue]="undefined">Tất cả trạng thái</option><option value="DRAFT">Nháp</option><option value="PUBLISHED">Đã xuất bản</option></select></app-field>
</div>
<app-bulk-bar [bulk]="bulk" [matching]="lessonTotal" [busy]="busy" action="Xuất bản" (selectPage)="selectPage()" (selectAll)="selectAll()" (run)="publishAll()" />
@for (lesson of lessons; track lesson.id) { <article class="surface mb-2 d-flex justify-content-between gap-3"><div><label class="select-item"><input type="checkbox" [checked]="!!bulk.selected[lesson.id]" [disabled]="bulk.running" (change)="toggle(lesson.id, $event)"><strong>{{ lesson.content.title }}</strong></label><p>{{ lesson.content.area | learnerLabel }} · {{ lesson.content.level }} · {{ lesson.status==='PUBLISHED' ? 'Đã xuất bản' : 'Nháp' }}</p></div><button class="btn btn-outline-primary" [disabled]="busy" (click)="open(lesson)">Mở bài</button></article> }
<div class="actions"><button class="btn btn-link" [disabled]="lessonPage===0" (click)="load(lessonPage-1)">Trang trước</button><span>{{ lessonPage+1 }}</span><button class="btn btn-link" [disabled]="!hasMoreLessons" (click)="load(lessonPage+1)">Trang sau</button></div>
` })
export class AdminLessonsComponent extends PageController implements OnInit {
    readonly areas = AREAS; readonly levels = LEVELS; content = this.blank(); available: AdminDraft[] = []; selected: AdminDraft[] = [];
    selectedIds: Record<string, boolean> = {}; lessons: AdminLesson[] = []; editing?: AdminLesson; searchText = ''; dirty = false;
    questionPage = 0; lessonPage = 0; hasMoreQuestions = false; hasMoreLessons = false; private generation = 0;
    readonly bulk = new BulkSelection(); listArea?: Area; listLevel?: Level; listStatus?: AdminLesson['status']; lessonTotal = 0;
    constructor(private api: AdminManagement) { super(); }
    ngOnInit() { void this.load(); void this.search(); }
    private blank(): AdminLessonContent { return { title: '', objective: '', area: 'VOCABULARY', level: 'B1', topicKey: 'daily-life', topicTitle: 'Daily life', questionIds: [] }; }
    load(page = 0) { return this.loadTask(async () => { const data = await this.api.lessons(page, this.filter()); this.lessons = data.items; this.lessonTotal = data.totalElements; this.lessonPage = page; this.hasMoreLessons = (page+1)*data.size<data.totalElements; }); }
    private filter() { return { area: this.listArea, level: this.listLevel, status: this.listStatus }; }
    toggle(id: string, event: Event) { this.bulk.set(id, (event.target as HTMLInputElement).checked); }
    selectPage() { this.bulk.add(this.lessons.map(lesson => lesson.id)); }
    selectAll() { return this.action(async () => { this.bulk.clear(); this.bulk.add(await this.api.lessonIds(this.filter())); }); }
    async publishAll() {
        if (!window.confirm(`Xuất bản ${this.bulk.count} bài học cho người học?`)) return;
        await this.bulk.run(ids => this.api.publishAll(ids), 'xuất bản');
        await this.load(this.lessonPage);
    }
    async search(page = 0) { const generation = ++this.generation; try { const data = await this.api.questions({ area: this.content.area, level: this.content.level, status: 'APPROVED', q: this.searchText || undefined, page }); if (generation!==this.generation) return; this.available = data.items; this.questionPage = page; this.hasMoreQuestions = (page+1)*data.size<data.totalElements; } catch { this.error = 'Chưa tải được câu đã duyệt. Hãy thử tìm lại.'; } }
    changeFilter() { this.selected = []; this.sync(); void this.search(); }
    add(question: AdminDraft) { if (!this.selectedIds[question.id]) { this.selected.push(question); this.sync(); } }
    remove(index: number) { this.selected.splice(index,1); this.sync(); }
    move(index: number, delta: number) { const next = index+delta; if (next<0 || next>=this.selected.length) return; [this.selected[index],this.selected[next]]=[this.selected[next],this.selected[index]];this.sync(); }
    private sync() { this.content.questionIds=this.selected.map(question=>question.id);this.selectedIds=Object.fromEntries(this.selected.map(question=>[question.id,true]));this.dirty=true; }
    topicTitleChanged(title: string) { this.content.topicTitle=title;this.content.topicKey=title.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[đĐ]/g,'d').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,80) || 'topic';this.dirty=true; }
    save(publish: boolean) { return this.action(async () => {
        if (this.editing && !this.dirty) this.editing=await this.api.lesson(this.editing.id);
        if (this.editing?.status==='PUBLISHED') { this.notice='Bài học đã được xuất bản.';return; }
        if (!this.editing || this.dirty) { this.editing=await this.api.saveLesson(this.content,this.editing);this.content=structuredClone(this.editing.content);this.dirty=false; }
        if (publish) this.editing=await this.api.publishLesson(this.editing);
        this.notice=publish?'Đã xuất bản bài học cho người học.':'Đã lưu bài nháp.';await this.load(this.lessonPage);
    }); }
    open(lesson: AdminLesson) { if (this.dirty && !window.confirm('Bỏ thay đổi chưa lưu để mở bài khác?')) return; return this.action(async()=>{this.editing=lesson;this.content=structuredClone(lesson.content);this.selected=await Promise.all(lesson.content.questionIds.map(id=>this.api.question(id)));this.sync();this.dirty=false;await this.search();}); }
    newLesson() { if (this.dirty && !window.confirm('Bỏ thay đổi chưa lưu để tạo bài khác?')) return; this.editing=undefined;this.content=this.blank();this.selected=[];this.sync();this.dirty=false;void this.search(); }
    canLeave() { return !this.dirty || window.confirm('Bài học còn thay đổi chưa lưu. Rời trang?'); }
}
