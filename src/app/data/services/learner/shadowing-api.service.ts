import { Injectable } from '@angular/core';
import { ApiClient } from './api-client.service';
import { SentenceRef } from '../../../common/models/listening.model';
import { RecordingUpload, ShadowingExercise, ShadowingTake, ShadowingTakePage, SpeechAssessment } from '../../../common/models/shadowing.model';

@Injectable({ providedIn: 'root' })
export class ShadowingApi {
    constructor(private api: ApiClient) { }
    exercise(attemptId: string, position: number) { return this.api.request<ShadowingExercise>('GET', `/api/shadowing/attempts/${attemptId}/questions/${position}`); }
    takes(attemptId?: string, page = 0, sentence?: SentenceRef) { return this.api.request<ShadowingTakePage>('GET', '/api/shadowing/takes', undefined, { attemptId, ...sentence, page, size: 20 }); }
    upload(value: RecordingUpload) {
        const form = new FormData();
        const { audio, ...fields } = value;
        for (const [name, field] of Object.entries(fields)) form.set(name, String(field));
        form.set('audio', audio, 'recording.wav');
        return this.api.request<ShadowingTake>('POST', '/api/shadowing/takes', form);
    }
    delete(id: string) { return this.api.request<void>('DELETE', `/api/shadowing/takes/${id}`); }
    assess(id: string) { return this.api.request<SpeechAssessment>('POST', `/api/shadowing/takes/${id}/assessments`); }
    assessment(id: string) { return this.api.request<SpeechAssessment>('GET', `/api/shadowing/assessments/${id}`); }
    async audio(path: string): Promise<Blob> {
        // Limit credentials to this API; never accept a URL returned by an untrusted media origin.
        if (!/^\/api\/shadowing\/(?:exercises|takes)\/[0-9a-f-]{36}\/audio$/.test(path)) throw new Error('Invalid private audio path');
        return this.api.blob(path);
    }
}
