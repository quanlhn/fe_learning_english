import { Injectable } from '@angular/core';
import { Area, Attempt, AttemptSummary, Catalog, LearningOverview, LearningQuestion, Lesson, LessonNote, LessonResult, LessonTheory, Level, Page, Recommendation, Submission, SubmitRequest, TopicOutline, LessonKind, VocabularyFilter, VocabularyOutline } from '../../../common/models/learning-api.model';
import { ApiClient } from './api-client.service';
@Injectable({ providedIn: 'root' })
export class LearningApi {
    constructor(private api: ApiClient) { }
    catalog(area: Area, level?: Level, topic?: string, page = 0) { return this.api.request<Catalog>('GET', '/api/learning/lessons', undefined, { area, level, topic, page, size: 12 }); }
    overview() { return this.api.request<LearningOverview>('GET', '/api/learning/overview'); }
    topics(area: Area, level?: Level) { return this.api.request<TopicOutline>('GET', '/api/learning/topics', undefined, { area, level }); }
    vocabularyTopics(kind: LessonKind, level?: Level) { return this.api.request<VocabularyOutline>('GET', '/api/learning/vocabulary/topics', undefined, { kind, level }); }
    vocabularyLessons(filter: VocabularyFilter) { return this.api.request<Page<Lesson>>('GET', '/api/learning/vocabulary/lessons', undefined, { ...filter, size: 12 }); }
    recommendations() { return this.api.request<{ items: Recommendation[] }>('GET', '/api/learning/recommendations'); }
    theory(id: string) { return this.api.request<LessonTheory>('GET', `/api/learning/lessons/${id}/theory`); }
    note(id: string) { return this.api.request<LessonNote>('GET', `/api/learning/lessons/${id}/note`); }
    saveNote(id: string, body: string) { return this.api.request<LessonNote>('PUT', `/api/learning/lessons/${id}/note`, { body }); }
    history(page = 0, size = 10) { return this.api.request<Page<AttemptSummary>>('GET', '/api/learning/attempts', undefined, { page, size }); }
    lesson(id: string) { return this.api.request<Lesson>('GET', `/api/learning/lessons/${id}`); }
    start(id: string, requestId: string) { return this.api.request<Attempt>('POST', `/api/learning/lessons/${id}/attempts`, { requestId }); }
    continueLesson(id: string) { return this.api.request<Attempt>('GET', `/api/learning/lessons/${id}/continue`); }
    resume() { return this.api.request<Attempt>('GET', '/api/learning/continue'); }
    attempt(id: string | number) { return this.api.request<Attempt>('GET', `/api/learning/attempts/${id}`); }
    question(id: string | number, position: number) { return this.api.request<LearningQuestion>('GET', `/api/learning/attempts/${id}/questions/${position}`); }
    submit(id: string | number, position: number, value: SubmitRequest) { return this.api.request<Submission>('POST', `/api/learning/attempts/${id}/questions/${position}/submissions`, value); }
    result(id: string | number) { return this.api.request<LessonResult>('GET', `/api/learning/attempts/${id}/result`); }
    audio(path: string): Promise<Blob> {
        if (!/^\/api\/learning\/media\/[a-f0-9-]{36}$/.test(path)) return Promise.reject(new Error('Invalid media path'));
        return this.api.blob(path);
    }
}
