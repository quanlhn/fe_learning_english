import { Injectable } from '@angular/core';
import { ListeningApi } from '../services/learner/listening-api.service';

@Injectable({ providedIn: 'root' })
export class ListeningManagement {
    constructor(private service: ListeningApi) { }
    library(...args: Parameters<ListeningApi['library']>): ReturnType<ListeningApi['library']> { return this.service.library(...args); }
    lesson(...args: Parameters<ListeningApi['lesson']>): ReturnType<ListeningApi['lesson']> { return this.service.lesson(...args); }
    sets(...args: Parameters<ListeningApi['sets']>): ReturnType<ListeningApi['sets']> { return this.service.sets(...args); }
    set(...args: Parameters<ListeningApi['set']>): ReturnType<ListeningApi['set']> { return this.service.set(...args); }
    create(...args: Parameters<ListeningApi['create']>): ReturnType<ListeningApi['create']> { return this.service.create(...args); }
    delete(...args: Parameters<ListeningApi['delete']>): ReturnType<ListeningApi['delete']> { return this.service.delete(...args); }
    practise(...args: Parameters<ListeningApi['practise']>): ReturnType<ListeningApi['practise']> { return this.service.practise(...args); }
    capabilities(...args: Parameters<ListeningApi['capabilities']>): ReturnType<ListeningApi['capabilities']> { return this.service.capabilities(...args); }
    agree(...args: Parameters<ListeningApi['agree']>): ReturnType<ListeningApi['agree']> { return this.service.agree(...args); }
    withdraw(...args: Parameters<ListeningApi['withdraw']>): ReturnType<ListeningApi['withdraw']> { return this.service.withdraw(...args); }
}
