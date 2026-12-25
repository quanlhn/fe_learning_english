import { Injectable } from '@angular/core';
import { LibraryDetail, ListeningSet, ListeningSetPage, NewListeningSet, SentenceRef, ShadowingLibrary, SpeechCapabilities } from '../../../common/models/listening.model';
import { Level } from '../../../common/models/learning-api.model';
import { ApiClient } from './api-client.service';
@Injectable({ providedIn: 'root' })
export class ListeningApi {
    constructor(private api: ApiClient) { }
    library(level?: Level) { return this.api.request<ShadowingLibrary>('GET', '/api/shadowing/library', undefined, { level }); }
    lesson(id: string) { return this.api.request<LibraryDetail>('GET', `/api/shadowing/library/${encodeURIComponent(id)}`); }
    sets(page = 0) { return this.api.request<ListeningSetPage>('GET', '/api/listening/sets', undefined, { page, size: 20 }); }
    set(id: string) { return this.api.request<ListeningSet>('GET', `/api/listening/sets/${encodeURIComponent(id)}`); }
    create(value: NewListeningSet) { return this.api.request<ListeningSet>('POST', '/api/listening/sets', value); }
    delete(id: string) { return this.api.request<void>('DELETE', `/api/listening/sets/${encodeURIComponent(id)}`); }
    /** Without dictation counts it records speaking along. */
    practise(sentence: SentenceRef, dictation?: { dictationCorrect: number; dictationTotal: number }) { return this.api.request<void>('PUT', '/api/listening/practice', { ...sentence, ...dictation }); }
    capabilities() { return this.api.request<SpeechCapabilities>('GET', '/api/speech/capabilities'); }
    agree(noticeVersion: number) { return this.api.request<SpeechCapabilities>('PUT', '/api/speech/consents/ASSESSMENT', { noticeVersion }); }
    withdraw() { return this.api.request<void>('DELETE', '/api/speech/consents/ASSESSMENT'); }
}
