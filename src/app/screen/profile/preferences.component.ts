import { Component, inject, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Account, Area, LearningOptions, Level } from '../../common/models/learning-api.model';
import { LearnerSession, internalDestination } from '../../core/auth/learner-session.service';
import { AccountManagement } from '../../data/management/account-management';
import { UI } from '../../lib/components/learner/shared-ui';
import { PageController } from '../../lib/components/learner/page-controller';
@Component({ standalone: true, imports: [...UI], templateUrl: './preferences.component.html' })
export class PreferencesComponent extends PageController implements OnInit {
    private readonly route = inject(ActivatedRoute);
    readonly setup = !!this.route.snapshot.data['setup'];
    account?: Account;
    options?: LearningOptions;
    defaultLevel: Level = 'B1';
    overrides: Partial<Record<Area, Level | ''>> = {};
    saved = false;
    constructor(private router: Router, private api: AccountManagement, private session: LearnerSession) { super(); }
    ngOnInit() { void this.load(); }
    load() { return this.loadTask(async () => { [this.account, this.options] = await Promise.all([this.api.profile(), this.api.options()]); this.session.account = this.account; this.defaultLevel = this.account.defaultLevel || 'B1'; this.overrides = { ...this.account.areaLevels }; }); }
    save() {
        return this.action(async () => {
            const areaLevels: Partial<Record<Area, Level>> = {};
            for (const area of this.options?.studyAreas || []) {
                const level = this.overrides[area];
                if (level)
                    areaLevels[area] = level;
            }
            this.account = await this.api.preferences({ defaultLevel: this.defaultLevel, areaLevels });
            this.session.account = this.account;
            this.saved = true;
            this.notice = 'Đã lưu cấp độ học tập.';
        });
    }
    continue() { return this.router.navigateByUrl(internalDestination(this.route.snapshot.queryParamMap.get('returnUrl'))); }
}
