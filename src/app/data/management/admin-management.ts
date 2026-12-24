import { Injectable } from '@angular/core';
import { AdminApi } from '../services/learner/admin-api.service';

@Injectable({ providedIn: 'root' })
export class AdminManagement {
    constructor(private service: AdminApi) { }
    templates(...args: Parameters<AdminApi['templates']>): ReturnType<AdminApi['templates']> { return this.service.templates(...args); }
    words(...args: Parameters<AdminApi['words']>): ReturnType<AdminApi['words']> { return this.service.words(...args); }
    alternatives(...args: Parameters<AdminApi['alternatives']>): ReturnType<AdminApi['alternatives']> { return this.service.alternatives(...args); }
    questions(...args: Parameters<AdminApi['questions']>): ReturnType<AdminApi['questions']> { return this.service.questions(...args); }
    question(...args: Parameters<AdminApi['question']>): ReturnType<AdminApi['question']> { return this.service.question(...args); }
    save(...args: Parameters<AdminApi['save']>): ReturnType<AdminApi['save']> { return this.service.save(...args); }
    submit(...args: Parameters<AdminApi['submit']>): ReturnType<AdminApi['submit']> { return this.service.submit(...args); }
    review(...args: Parameters<AdminApi['review']>): ReturnType<AdminApi['review']> { return this.service.review(...args); }
    copy(...args: Parameters<AdminApi['copy']>): ReturnType<AdminApi['copy']> { return this.service.copy(...args); }
    events(...args: Parameters<AdminApi['events']>): ReturnType<AdminApi['events']> { return this.service.events(...args); }
    preview(...args: Parameters<AdminApi['preview']>): ReturnType<AdminApi['preview']> { return this.service.preview(...args); }
    upload(...args: Parameters<AdminApi['upload']>): ReturnType<AdminApi['upload']> { return this.service.upload(...args); }
    media(...args: Parameters<AdminApi['media']>): ReturnType<AdminApi['media']> { return this.service.media(...args); }
    audio(...args: Parameters<AdminApi['audio']>): ReturnType<AdminApi['audio']> { return this.service.audio(...args); }
    questionIds(...args: Parameters<AdminApi['questionIds']>): ReturnType<AdminApi['questionIds']> { return this.service.questionIds(...args); }
    approveAll(...args: Parameters<AdminApi['approveAll']>): ReturnType<AdminApi['approveAll']> { return this.service.approveAll(...args); }
    lessonIds(...args: Parameters<AdminApi['lessonIds']>): ReturnType<AdminApi['lessonIds']> { return this.service.lessonIds(...args); }
    publishAll(...args: Parameters<AdminApi['publishAll']>): ReturnType<AdminApi['publishAll']> { return this.service.publishAll(...args); }
    sources(...args: Parameters<AdminApi['sources']>): ReturnType<AdminApi['sources']> { return this.service.sources(...args); }
    lessons(...args: Parameters<AdminApi['lessons']>): ReturnType<AdminApi['lessons']> { return this.service.lessons(...args); }
    lesson(...args: Parameters<AdminApi['lesson']>): ReturnType<AdminApi['lesson']> { return this.service.lesson(...args); }
    saveLesson(...args: Parameters<AdminApi['saveLesson']>): ReturnType<AdminApi['saveLesson']> { return this.service.saveLesson(...args); }
    publishLesson(...args: Parameters<AdminApi['publishLesson']>): ReturnType<AdminApi['publishLesson']> { return this.service.publishLesson(...args); }
    createAdmin(...args: Parameters<AdminApi['createAdmin']>): ReturnType<AdminApi['createAdmin']> { return this.service.createAdmin(...args); }
}
