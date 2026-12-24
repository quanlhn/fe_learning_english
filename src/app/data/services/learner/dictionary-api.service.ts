import { Injectable } from '@angular/core';
import { DictionaryEntry, DictionaryKind, DictionarySearch } from '../../../common/models/dictionary-api.model';
import { ApiClient } from './api-client.service';
@Injectable({ providedIn: 'root' })
export class DictionaryApi {
    constructor(private api: ApiClient) { }
    search(q: string, kind: DictionaryKind = 'ALL') { return this.api.request<DictionarySearch>('GET', '/api/dictionary/search', undefined, { q, kind }); }
    entry(id: string) { return this.api.request<DictionaryEntry>('GET', `/api/dictionary/entries/${encodeURIComponent(id)}`); }
}
