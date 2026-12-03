import { Authentication } from '../../common/models/learning-api.model';
import { RecentActivityService } from '../state/recent-activity.service';
import { LEARNER_SESSION_KEY, LearnerSession } from './learner-session.service';

describe('Persistent learner session', () => {
    const auth: Authentication = {
        accessToken: 'session-token', tokenType: 'Bearer', expiresIn: 3600,
        expiresAt: '2099-01-01T00:00:00Z', nextStep: 'TODAY',
        account: { id: 'self', email: 'self@example.test', defaultLevel: 'B2', areaLevels: {}, effectiveLevels: {}, levelConfigured: true, roles: ['LEARNER'] },
    };
    const create = () => new LearnerSession(new RecentActivityService(), document);
    beforeEach(() => localStorage.removeItem(LEARNER_SESSION_KEY));
    afterEach(() => localStorage.removeItem(LEARNER_SESSION_KEY));

    it('restores token and user information synchronously after a reload', () => {
        create().establish(auth);
        const reloaded = create();
        expect(reloaded.token).toBe(auth.accessToken);
        expect(reloaded.account).toEqual(auth.account);
        expect(reloaded.authenticated).toBeTrue();
        const saved = JSON.parse(localStorage.getItem(LEARNER_SESSION_KEY)!);
        expect(Object.keys(saved).sort()).toEqual(['accessToken', 'account', 'expiresAt']);
    });
    it('persists updated preferences and roles with the original expiry', () => {
        const session = create(); session.establish(auth);
        session.account = { ...auth.account, defaultLevel: 'C1', roles: ['ADMIN'] };
        expect(create().account?.defaultLevel).toBe('C1');
        expect(create().isAdmin).toBeTrue();
        expect(JSON.parse(localStorage.getItem(LEARNER_SESSION_KEY)!).expiresAt).toBe(Date.parse(auth.expiresAt));
    });
    it('removes malformed, expired or incomplete saved sessions', () => {
        const saved = { accessToken: auth.accessToken, expiresAt: Date.parse(auth.expiresAt), account: auth.account };
        for (const raw of ['{', 'null', '[]', JSON.stringify({ ...saved, expiresAt: 0 }), JSON.stringify({ ...saved, accessToken: '' }), JSON.stringify({ ...saved, expiresAt: '2099' }), JSON.stringify({ ...saved, account: { id: 'self' } }), JSON.stringify({ ...saved, account: { ...auth.account, roles: ['UNKNOWN'] } })]) {
            localStorage.setItem(LEARNER_SESSION_KEY, raw);
            expect(create().authenticated).toBeFalse();
            expect(localStorage.getItem(LEARNER_SESSION_KEY)).toBeNull();
        }
    });
    it('clears memory, stored state and recent activity when the server expiry is reached', () => {
        const recent = new RecentActivityService();
        const session = new LearnerSession(recent, document);
        session.establish(auth); recent.remember('/learn/attempts/1', 'Lesson');
        spyOn(Date, 'now').and.returnValue(Date.parse(auth.expiresAt));
        expect(session.token).toBe('');
        expect(session.account).toBeNull();
        expect(recent.items).toEqual([]);
        expect(localStorage.getItem(LEARNER_SESSION_KEY)).toBeNull();
    });
    it('keeps login usable when storage reads or writes are blocked', () => {
        spyOn(Storage.prototype, 'getItem').and.throwError('Storage disabled');
        spyOn(Storage.prototype, 'setItem').and.throwError('Storage disabled');
        const session = create(); session.establish(auth);
        expect(session.authenticated).toBeTrue();
        expect(session.account).toEqual(auth.account);
        session.clear(); expect(session.authenticated).toBeFalse();
    });
});
