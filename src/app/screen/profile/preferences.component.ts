import { Component, inject, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Account, Area, AvatarKey, LearningOptions, Level } from '../../common/models/learning-api.model';
import { LearnerSession, internalDestination } from '../../core/auth/learner-session.service';
import { LearningManagement } from '../../data/management/learning-management';
import { AccountManagement } from '../../data/management/account-management';
import { UI } from '../../lib/components/learner/shared-ui';
import { PageController } from '../../lib/components/learner/page-controller';
import { AVATARS, avatarFor } from '../../lib/components/learner/avatars';
import { errorMessage } from '../../data/services/learner/api-client.service';
const LEVEL_NOTES: Record<Level, string> = {
    B1: 'Hiểu ý chính về chuyện quen thuộc, nói được câu đơn giản',
    B2: 'Trao đổi tự nhiên, đọc được bài viết về nhiều chủ đề',
    C1: 'Hiểu văn bản dài, diễn đạt linh hoạt trong học tập và công việc',
    C2: 'Hiểu gần như mọi thứ, phân biệt được sắc thái nhỏ',
};
@Component({ standalone: true, imports: [...UI], templateUrl: './preferences.component.html' })
export class PreferencesComponent extends PageController implements OnInit {
    private readonly route = inject(ActivatedRoute);
    private readonly learning = inject(LearningManagement);
    readonly setup = !!this.route.snapshot.data['setup'];
    readonly avatars = AVATARS;
    readonly notes = LEVEL_NOTES;
    account?: Account;
    options?: LearningOptions;
    defaultLevel: Level | null = null;
    overrides: Partial<Record<Area, Level | ''>> = {};
    /** Levels without any published lesson; empty when that could not be read. */
    emptyLevels: Partial<Record<Level, boolean>> = {};
    dirty = false;
    avatarKey: AvatarKey = 'FOX';
    avatarBusy = false;
    avatarStatus = '';
    avatarError = '';
    private saved = '';
    constructor(private router: Router, private api: AccountManagement, private session: LearnerSession) { super(); }
    ngOnInit() { void this.load(); }
    load() { return this.loadTask(async () => { [this.account, this.options] = await Promise.all([this.api.profile(), this.api.options()]); this.apply(this.account); void this.loadLessonCounts(); }); }
    private async loadLessonCounts() {
        try {
            const { levels } = await this.learning.overview();
            this.emptyLevels = Object.fromEntries((this.options?.learningLevels || []).map(level => [level, !levels.some(item => item.level === level)]));
        }
        catch { /* Only a hint; the level can still be chosen. */ }
    }
    private apply(account: Account) {
        this.account = account;
        this.session.account = account;
        this.avatarKey = avatarFor(account).key;
        this.defaultLevel = account.defaultLevel;
        this.overrides = { ...account.areaLevels };
        this.saved = this.snapshot();
        this.dirty = false;
    }
    private areaLevels() {
        const values: Partial<Record<Area, Level>> = {};
        for (const area of this.options?.studyAreas || []) {
            const level = this.overrides[area];
            if (level) values[area] = level;
        }
        return values;
    }
    private snapshot() { return JSON.stringify([this.defaultLevel, this.areaLevels()]); }
    changed() { this.notice = ''; this.dirty = this.snapshot() !== this.saved; }
    chooseLevel(level: Level) { this.defaultLevel = level; this.changed(); }
    canLeave() { return this.setup || !this.dirty || window.confirm('Cấp độ bạn vừa đổi chưa được lưu. Rời trang và bỏ thay đổi?'); }
    save() {
        const defaultLevel = this.defaultLevel;
        if (!defaultLevel) { this.error = 'Hãy chọn một cấp độ trước.'; return Promise.resolve(); }
        return this.action(async () => {
            this.apply(await this.api.preferences({ defaultLevel, areaLevels: this.areaLevels() }));
            if (this.setup) await this.router.navigateByUrl(internalDestination(this.route.snapshot.queryParamMap.get('returnUrl')));
            else this.notice = 'Đã lưu cấp độ.';
        });
    }
    /** Saved at once and separately, so it never touches unsaved level choices. */
    async chooseAvatar(key: AvatarKey) {
        if (this.avatarBusy || !this.account) return;
        const previous = this.avatarKey;
        this.avatarBusy = true;
        this.avatarKey = key;
        this.avatarStatus = this.avatarError = '';
        try {
            this.account = await this.api.avatar(key);
            this.session.account = this.account;
            this.avatarStatus = 'Đã đổi avatar.';
        }
        catch (error) { this.avatarKey = previous; this.avatarError = errorMessage(error); }
        finally { this.avatarBusy = false; }
    }
}
