import { Injectable } from '@angular/core';
import { ApiClient } from './api-client.service';
import { Account, Answer, Area, Credentials, Level } from '../../../common/models/learning-api.model';
import { AdminBulkResult, AdminContent, AdminDraft, AdminEvent, AdminLesson, AdminLessonContent, AdminMedia, AdminPage, AdminPreview, AdminTemplate, AdminUsedSource, DraftStatus, SourceKind, VocabularyWord } from '../../../common/models/admin-authoring.model';

@Injectable({ providedIn: 'root' })
export class AdminApi {
    constructor(private api: ApiClient) { }
    templates() { return this.api.request<AdminTemplate[]>('GET', '/api/admin/question-templates'); }
    words(q: string, level?: Level, page = 0) { return this.api.request<VocabularyWord[]>('GET', '/api/admin/vocabulary', undefined, { q, level, page }); }
    alternatives(id: string) { return this.api.request<VocabularyWord[]>('GET', `/api/admin/vocabulary/${id}/alternatives`); }
    questions(query: { area?: Area; level?: Level; status?: DraftStatus; q?: string; page?: number; size?: number } = {}) { return this.api.request<AdminPage<AdminDraft>>('GET', '/api/admin/questions', undefined, query); }
    question(id: string) { return this.api.request<AdminDraft>('GET', `/api/admin/questions/${id}`); }
    save(content: AdminContent, draft?: AdminDraft) { return draft ? this.api.request<AdminDraft>('PUT', `/api/admin/questions/${draft.id}`, { version: draft.version, content }) : this.api.request<AdminDraft>('POST', '/api/admin/questions', content); }
    submit(draft: AdminDraft) { return this.api.request<AdminDraft>('POST', `/api/admin/questions/${draft.id}/submit`, { version: draft.version }); }
    review(draft: AdminDraft, approve: boolean, note: string) { return this.api.request<AdminDraft>('POST', `/api/admin/questions/${draft.id}/${approve ? 'approve' : 'reject'}`, { version: draft.version, note }); }
    copy(id: string, revision: boolean) { return this.api.request<AdminDraft>('POST', `/api/admin/questions/${id}/copy`, { revision }); }
    events(id: string) { return this.api.request<AdminEvent[]>('GET', `/api/admin/questions/${id}/events`); }
    preview(content: AdminContent, answer?: Answer) { return this.api.request<AdminPreview>('POST', '/api/admin/questions/preview', { content, answer }); }
    upload(title: string, sourceCredit: string, audio: Blob) { const form = new FormData(); form.set('title', title); form.set('sourceCredit', sourceCredit); form.set('audio', audio, 'model.wav'); return this.api.request<AdminMedia>('POST', '/api/admin/media', form); }
    media(id: string) { return this.api.request<AdminMedia>('GET', `/api/admin/media/${id}`); }
    async audio(id: string) {
        if (!/^[a-f0-9-]{36}$/.test(id)) throw new Error('Invalid media ID');
        return this.api.blob(`/api/admin/media/${id}/audio`);
    }
    questionIds(query: { area?: Area; level?: Level; status?: DraftStatus; q?: string }) { return this.api.request<string[]>('GET', '/api/admin/questions/ids', undefined, query); }
    approveAll(ids: string[]) { return this.api.request<AdminBulkResult>('POST', '/api/admin/questions/bulk-approve', { ids }); }
    lessonIds(query: { area?: Area; level?: Level; status?: AdminLesson['status'] }) { return this.api.request<string[]>('GET', '/api/admin/lessons/ids', undefined, query); }
    publishAll(ids: string[]) { return this.api.request<AdminBulkResult>('POST', '/api/admin/lessons/bulk-publish', { ids }); }
    sources(kind?: SourceKind, q?: string, page = 0) { return this.api.request<AdminPage<AdminUsedSource>>('GET', '/api/admin/content-sources', undefined, { kind, q, page, size: 20 }); }
    lessons(page = 0, filter: { area?: Area; level?: Level; status?: AdminLesson['status'] } = {}) { return this.api.request<AdminPage<AdminLesson>>('GET', '/api/admin/lessons', undefined, { ...filter, page, size: 20 }); }
    lesson(id: string) { return this.api.request<AdminLesson>('GET', `/api/admin/lessons/${id}`); }
    saveLesson(content: AdminLessonContent, lesson?: AdminLesson) { return this.api.request<AdminLesson>(lesson ? 'PUT' : 'POST', lesson ? `/api/admin/lessons/${lesson.id}` : '/api/admin/lessons', { version: lesson?.version || 0, content }); }
    publishLesson(lesson: AdminLesson) { return this.api.request<AdminLesson>('POST', `/api/admin/lessons/${lesson.id}/publish`, { version: lesson.version }); }
    createAdmin(credentials: Credentials) { return this.api.request<Account>('POST', '/api/admin/accounts', credentials); }
}
