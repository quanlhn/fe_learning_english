import { Injectable } from '@angular/core';
import { ShadowingApi } from '../services/learner/shadowing-api.service';

@Injectable({ providedIn: 'root' })
export class ShadowingManagement {
    constructor(private service: ShadowingApi) { }
    exercise(...args: Parameters<ShadowingApi['exercise']>): ReturnType<ShadowingApi['exercise']> { return this.service.exercise(...args); }
    takes(...args: Parameters<ShadowingApi['takes']>): ReturnType<ShadowingApi['takes']> { return this.service.takes(...args); }
    upload(...args: Parameters<ShadowingApi['upload']>): ReturnType<ShadowingApi['upload']> { return this.service.upload(...args); }
    delete(...args: Parameters<ShadowingApi['delete']>): ReturnType<ShadowingApi['delete']> { return this.service.delete(...args); }
    assess(...args: Parameters<ShadowingApi['assess']>): ReturnType<ShadowingApi['assess']> { return this.service.assess(...args); }
    assessment(...args: Parameters<ShadowingApi['assessment']>): ReturnType<ShadowingApi['assessment']> { return this.service.assessment(...args); }
    audio(...args: Parameters<ShadowingApi['audio']>): ReturnType<ShadowingApi['audio']> { return this.service.audio(...args); }
}
