import { Injectable } from '@angular/core';
import { DictionaryApi } from '../services/learner/dictionary-api.service';

@Injectable({ providedIn: 'root' })
export class DictionaryManagement {
    constructor(private service: DictionaryApi) { }
    search(...args: Parameters<DictionaryApi['search']>): ReturnType<DictionaryApi['search']> { return this.service.search(...args); }
    entry(...args: Parameters<DictionaryApi['entry']>): ReturnType<DictionaryApi['entry']> { return this.service.entry(...args); }
}
