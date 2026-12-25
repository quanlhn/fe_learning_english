import { fakeAsync, tick } from '@angular/core/testing';
import { Leaderboard, MyMatchResult } from '../../common/models/learning-api.model';
import { AppConfig } from '../../core/config/app.config';
import { HttpCore } from '../../core/services/http-core.service';
import { ANSWER_LIMIT, ApiClient, ApiFailure } from '../../data/services/learner/api-client.service';
import { matchTitle } from './match-result.component';

describe('Match result title', () => {
    const board = (...rows: [number, number][]) => ({ roomId: 'r', leaderboard: rows.map(([rank, score]) => ({ rank, score, displayName: 'A', correctAnswers: score, correctTimeMillis: 0 })) }) as Leaderboard;
    const mine = (rank: number) => ({ rank }) as MyMatchResult;
    it('names no winner without points and says when a rank is shared', () => {
        expect(matchTitle(board([1, 0], [1, 0]), mine(1))).toBe('Chưa ai ghi điểm');
        expect(matchTitle(board([1, 2], [1, 2], [3, 0]), mine(1))).toBe('Hòa, đồng hạng 1');
        expect(matchTitle(board([1, 2], [2, 1]), mine(2))).toBe('Bạn đứng thứ 2');
    });
});
describe('A server that never answers', () => {
    it('counts as a lost connection after the limit', fakeAsync(() => {
        const http = { request: () => new Promise(() => undefined) } as unknown as HttpCore, config = { getDomain: () => '' } as unknown as AppConfig;
        let failure: unknown; new ApiClient(http, config).request('POST', '/x', {}).catch(error => failure = error);
        tick(ANSWER_LIMIT - 1); expect(failure).toBeUndefined();
        tick(1); expect(failure instanceof ApiFailure && failure.status).toBe(0);
    }));
});
