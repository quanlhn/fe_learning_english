import { Injectable } from '@angular/core';
import { MatchApi } from '../services/learner/match-api.service';

@Injectable({ providedIn: 'root' })
export class MatchManagement {
    constructor(private service: MatchApi) { }
    create(...args: Parameters<MatchApi['create']>): ReturnType<MatchApi['create']> { return this.service.create(...args); }
    join(...args: Parameters<MatchApi['join']>): ReturnType<MatchApi['join']> { return this.service.join(...args); }
    room(...args: Parameters<MatchApi['room']>): ReturnType<MatchApi['room']> { return this.service.room(...args); }
    configure(...args: Parameters<MatchApi['configure']>): ReturnType<MatchApi['configure']> { return this.service.configure(...args); }
    ready(...args: Parameters<MatchApi['ready']>): ReturnType<MatchApi['ready']> { return this.service.ready(...args); }
    leave(...args: Parameters<MatchApi['leave']>): ReturnType<MatchApi['leave']> { return this.service.leave(...args); }
    start(...args: Parameters<MatchApi['start']>): ReturnType<MatchApi['start']> { return this.service.start(...args); }
    submit(...args: Parameters<MatchApi['submit']>): ReturnType<MatchApi['submit']> { return this.service.submit(...args); }
    leaderboard(...args: Parameters<MatchApi['leaderboard']>): ReturnType<MatchApi['leaderboard']> { return this.service.leaderboard(...args); }
    mistakes(...args: Parameters<MatchApi['mistakes']>): ReturnType<MatchApi['mistakes']> { return this.service.mistakes(...args); }
}
