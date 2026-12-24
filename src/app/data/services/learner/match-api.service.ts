import { Injectable } from '@angular/core';
import { Leaderboard, MatchConfig, MyMatchResult, Receipt, Room, SubmitRequest } from '../../../common/models/learning-api.model';
import { ApiClient } from './api-client.service';
@Injectable({ providedIn: 'root' })
export class MatchApi {
    constructor(private api: ApiClient) { }
    create(requestId: string, displayName: string, config: MatchConfig) { return this.api.request<Room>('POST', '/api/matches/rooms', { requestId, displayName, config }); }
    join(code: string, displayName: string) { return this.api.request<Room>('POST', '/api/matches/rooms/join', { code, displayName }); }
    room(id: string) { return this.api.request<Room>('GET', `/api/matches/rooms/${id}`); }
    configure(id: string, config: MatchConfig) { return this.api.request<Room>('PUT', `/api/matches/rooms/${id}/configuration`, config); }
    ready(id: string, ready: boolean) { return this.api.request<Room>('PUT', `/api/matches/rooms/${id}/ready`, { ready }); }
    leave(id: string) { return this.api.request<void>('POST', `/api/matches/rooms/${id}/leave`); }
    start(id: string) { return this.api.request<Room>('POST', `/api/matches/rooms/${id}/start`); }
    submit(id: string, position: number, value: SubmitRequest) { return this.api.request<Receipt>('POST', `/api/matches/rooms/${id}/questions/${position}/answers`, value); }
    leaderboard(id: string) { return this.api.request<Leaderboard>('GET', `/api/matches/rooms/${id}/leaderboard`); }
    mistakes(id: string) { return this.api.request<MyMatchResult>('GET', `/api/matches/rooms/${id}/me/mistakes`); }
}
