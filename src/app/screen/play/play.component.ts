import { Component, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { MatchConfig } from '../../common/models/learning-api.model';
import { MatchManagement } from '../../data/management/match-management';
import { PendingOperation } from '../../core/state/pending-operation';
import { LearnerSession } from '../../core/auth/learner-session.service';
import { UI } from '../../lib/components/learner/shared-ui';
import { PageController } from '../../lib/components/learner/page-controller';
import { MatchConfigComponent } from '../../lib/components/learner/match-config.component';
@Component({ standalone: true, imports: [...UI, MatchConfigComponent], templateUrl: './play.component.html' })
export class PlayComponent extends PageController {
    private readonly session = inject(LearnerSession);
    config: MatchConfig = { area: 'VOCABULARY', level: this.session.account?.defaultLevel || 'B1', questionCount: 5, secondsPerQuestion: 20, maxPlayers: 4 };
    displayName = '';
    joinName = '';
    code = '';
    codeValid = false;
    valid = true;
    readonly pending = new PendingOperation<{
        requestId: string;
        displayName: string;
        config: MatchConfig;
    }>();
    constructor(private api: MatchManagement, private route: ActivatedRoute, private router: Router) { super(); this.code = this.route.snapshot.queryParamMap.get('code') || ''; this.normalizeCode(); }
    normalizeCode() { this.code = this.code.trim().toUpperCase(); this.codeValid = /^[A-F0-9]{16}$/.test(this.code); }
    create() { return this.action(async () => { const p = this.pending.obtain(() => ({ requestId: crypto.randomUUID(), displayName: this.displayName.trim(), config: this.config })); const room = await this.api.create(p.requestId, p.displayName, p.config); this.pending.clear(); await this.router.navigate(['/play/rooms', room.id]); }, error => this.pending.reject(error)); }
    join() { return this.action(async () => { const room = await this.api.join(this.code, this.joinName.trim()); await this.router.navigate(['/play/rooms', room.id]); }); }
}
