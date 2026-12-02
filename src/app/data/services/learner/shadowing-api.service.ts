import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { AppConfig } from '../../../core/config/app.config';
import { ApiClient, ApiFailure } from './api-client.service';
import { RecordingUpload, ShadowingExercise, ShadowingTake, ShadowingTakePage, SpeechAssessment } from '../../../common/models/shadowing.model';

@Injectable({ providedIn: 'root' })
export class ShadowingApi {
    constructor(private api: ApiClient, private http: HttpClient, private config: AppConfig) { }
    exercise(attemptId: string, position: number) { return this.api.request<ShadowingExercise>('GET', `/api/shadowing/attempts/${attemptId}/questions/${position}`); }
    takes(attemptId?: string, page = 0) { return this.api.request<ShadowingTakePage>('GET', '/api/shadowing/takes', undefined, { attemptId, page, size: 20 }); }
    upload(value: RecordingUpload) {
        const form = new FormData();
        form.set('attemptId', value.attemptId); form.set('position', String(value.position)); form.set('segmentId', value.segmentId);
        form.set('requestId', value.requestId); form.set('mode', value.mode); form.set('playbackRate', String(value.playbackRate));
        form.set('audio', value.audio, 'recording.wav');
        return this.api.request<ShadowingTake>('POST', '/api/shadowing/takes', form);
    }
    delete(id: string) { return this.api.request<void>('DELETE', `/api/shadowing/takes/${id}`); }
    assess(id: string) { return this.api.request<SpeechAssessment>('POST', `/api/shadowing/takes/${id}/assessments`); }
    assessment(id: string) { return this.api.request<SpeechAssessment>('GET', `/api/shadowing/assessments/${id}`); }
    async audio(path: string): Promise<Blob> {
        // Limit credentials to this API; never accept a URL returned by an untrusted media origin.
        if (!/^\/api\/shadowing\/(?:exercises|takes)\/[0-9a-f-]{36}\/audio$/.test(path)) throw new Error('Invalid private audio path');
        try { return await firstValueFrom(this.http.get(this.config.getDomain() + path, { responseType: 'blob' })); }
        catch (failure) {
            if (failure instanceof HttpErrorResponse) {
                let problem = {};
                if (failure.error instanceof Blob) { try { problem = JSON.parse(await failure.error.text()); } catch { /* generic safe message */ } }
                throw new ApiFailure(failure.status, problem);
            }
            throw failure;
        }
    }
}
