import { Injectable } from '@angular/core';
import { LearningApi } from '../services/learner/learning-api.service';

@Injectable({ providedIn: 'root' })
export class LearningManagement {
    constructor(private service: LearningApi) { }
    catalog(...args: Parameters<LearningApi['catalog']>): ReturnType<LearningApi['catalog']> { return this.service.catalog(...args); }
    lesson(...args: Parameters<LearningApi['lesson']>): ReturnType<LearningApi['lesson']> { return this.service.lesson(...args); }
    start(...args: Parameters<LearningApi['start']>): ReturnType<LearningApi['start']> { return this.service.start(...args); }
    continueLesson(...args: Parameters<LearningApi['continueLesson']>): ReturnType<LearningApi['continueLesson']> { return this.service.continueLesson(...args); }
    resume(...args: Parameters<LearningApi['resume']>): ReturnType<LearningApi['resume']> { return this.service.resume(...args); }
    attempt(...args: Parameters<LearningApi['attempt']>): ReturnType<LearningApi['attempt']> { return this.service.attempt(...args); }
    question(...args: Parameters<LearningApi['question']>): ReturnType<LearningApi['question']> { return this.service.question(...args); }
    submit(...args: Parameters<LearningApi['submit']>): ReturnType<LearningApi['submit']> { return this.service.submit(...args); }
    result(...args: Parameters<LearningApi['result']>): ReturnType<LearningApi['result']> { return this.service.result(...args); }
    audio(path: string): Promise<Blob> { return this.service.audio(path); }
}
