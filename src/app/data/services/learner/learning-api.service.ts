import { Injectable } from '@angular/core';
import { Area, Attempt, Catalog, LearningQuestion, Lesson, LessonResult, Level, Submission, SubmitRequest } from '../../../common/models/learning-api.model';
import { ApiClient } from './api-client.service';
@Injectable({ providedIn: 'root' })
export class LearningApi {
    constructor(private api: ApiClient) { }
    catalog(area: Area, level?: Level, topic?: string, page = 0) { return this.api.request<Catalog>('GET', '/api/learning/lessons', undefined, { area, level, topic, page, size: 12 }); }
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
