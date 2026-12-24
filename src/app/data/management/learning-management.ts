import { Injectable } from '@angular/core';
import { LearningApi } from '../services/learner/learning-api.service';

@Injectable({ providedIn: 'root' })
export class LearningManagement {
    constructor(private service: LearningApi) { }
    catalog(...args: Parameters<LearningApi['catalog']>): ReturnType<LearningApi['catalog']> { return this.service.catalog(...args); }
    overview(...args: Parameters<LearningApi['overview']>): ReturnType<LearningApi['overview']> { return this.service.overview(...args); }
    topics(...args: Parameters<LearningApi['topics']>): ReturnType<LearningApi['topics']> { return this.service.topics(...args); }
    vocabularyTopics(...args: Parameters<LearningApi['vocabularyTopics']>): ReturnType<LearningApi['vocabularyTopics']> { return this.service.vocabularyTopics(...args); }
    vocabularyLessons(...args: Parameters<LearningApi['vocabularyLessons']>): ReturnType<LearningApi['vocabularyLessons']> { return this.service.vocabularyLessons(...args); }
    recommendations(...args: Parameters<LearningApi['recommendations']>): ReturnType<LearningApi['recommendations']> { return this.service.recommendations(...args); }
    theory(...args: Parameters<LearningApi['theory']>): ReturnType<LearningApi['theory']> { return this.service.theory(...args); }
    note(...args: Parameters<LearningApi['note']>): ReturnType<LearningApi['note']> { return this.service.note(...args); }
    saveNote(...args: Parameters<LearningApi['saveNote']>): ReturnType<LearningApi['saveNote']> { return this.service.saveNote(...args); }
    history(...args: Parameters<LearningApi['history']>): ReturnType<LearningApi['history']> { return this.service.history(...args); }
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
