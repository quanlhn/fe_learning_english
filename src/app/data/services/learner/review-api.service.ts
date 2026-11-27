import { Injectable } from '@angular/core';
import { Area, DueSummary, Level, Page, ReviewHistory, ReviewItem, ReviewResponse, ReviewResult, ReviewSession, SubmitRequest } from '../../../common/models/learning-api.model';
import { ApiClient } from './api-client.service';
@Injectable({ providedIn: 'root' })
export class ReviewApi {
    constructor(private api: ApiClient) { }
    summary() { return this.api.request<DueSummary>('GET', '/api/review/summary'); }
    items(page = 0) { return this.api.request<Page<ReviewItem>>('GET', '/api/review/items', undefined, { page, size: 12 }); }
    history(id: string, page = 0) { return this.api.request<Page<ReviewHistory>>('GET', `/api/review/items/${id}/history`, undefined, { page, size: 12 }); }
    start(requestId: string, area?: Area, level?: Level) { return this.api.request<ReviewSession>('POST', '/api/review/sessions', { requestId, limit: 20, area, level }); }
    resume() { return this.api.request<ReviewSession>('GET', '/api/review/sessions/continue'); }
    session(id: string | number) { return this.api.request<ReviewSession>('GET', `/api/review/sessions/${id}`); }
    hint(id: string | number, position: number) { return this.api.request<{
        hint: string;
        hintUsed: boolean;
    }>('POST', `/api/review/sessions/${id}/questions/${position}/hint`); }
    submit(id: string | number, position: number, value: SubmitRequest) { return this.api.request<ReviewResponse>('POST', `/api/review/sessions/${id}/questions/${position}/responses`, value); }
    result(id: string | number) { return this.api.request<ReviewResult>('GET', `/api/review/sessions/${id}/result`); }
}
