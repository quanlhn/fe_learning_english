import { Injectable } from '@angular/core';
import { ReviewApi } from '../services/learner/review-api.service';

@Injectable({ providedIn: 'root' })
export class ReviewManagement {
    constructor(private service: ReviewApi) { }
    summary(...args: Parameters<ReviewApi['summary']>): ReturnType<ReviewApi['summary']> { return this.service.summary(...args); }
    items(...args: Parameters<ReviewApi['items']>): ReturnType<ReviewApi['items']> { return this.service.items(...args); }
    history(...args: Parameters<ReviewApi['history']>): ReturnType<ReviewApi['history']> { return this.service.history(...args); }
    start(...args: Parameters<ReviewApi['start']>): ReturnType<ReviewApi['start']> { return this.service.start(...args); }
    resume(...args: Parameters<ReviewApi['resume']>): ReturnType<ReviewApi['resume']> { return this.service.resume(...args); }
    session(...args: Parameters<ReviewApi['session']>): ReturnType<ReviewApi['session']> { return this.service.session(...args); }
    hint(...args: Parameters<ReviewApi['hint']>): ReturnType<ReviewApi['hint']> { return this.service.hint(...args); }
    submit(...args: Parameters<ReviewApi['submit']>): ReturnType<ReviewApi['submit']> { return this.service.submit(...args); }
    result(...args: Parameters<ReviewApi['result']>): ReturnType<ReviewApi['result']> { return this.service.result(...args); }
}
