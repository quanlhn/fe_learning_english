import { Component, ElementRef, inject, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { MatchConfig } from '../../common/models/learning-api.model';
import { MatchManagement } from '../../data/management/match-management';
import { PendingOperation } from '../../core/state/pending-operation';
import { LearnerSession } from '../../core/auth/learner-session.service';
import { UI } from '../../lib/components/learner/shared-ui';
import { PageController } from '../../lib/components/learner/page-controller';
import { MatchConfigComponent } from '../../lib/components/learner/match-config.component';
const NAME_KEY = 'learning-english.player-name';
@Component({ standalone: true, imports: [...UI, MatchConfigComponent], templateUrl: './play.component.html' })
export class PlayComponent extends PageController {
    private readonly session = inject(LearnerSession);
    config: MatchConfig = { area: 'VOCABULARY', level: this.session.account?.defaultLevel || 'B1', questionCount: 5, secondsPerQuestion: 20, maxPlayers: 4 };
    displayName = this.savedName();
    code = '';
    nameError = '';
    codeError = '';
    @ViewChild('nameInput')
    nameInput?: ElementRef<HTMLInputElement>;
    @ViewChild('codeInput')
    codeInput?: ElementRef<HTMLInputElement>;
    codeValid = false;
    valid = true;
    readonly pending = new PendingOperation<{
        requestId: string;
        displayName: string;
        config: MatchConfig;
    }>();
    constructor(private api: MatchManagement, private route: ActivatedRoute, private router: Router) { super(); this.setCode(this.route.snapshot.queryParamMap.get('code') || ''); }
    /** The room shows the code in groups of four, so accept spaces and dashes. */
    setCode(value: string) { this.code = value.replace(/[\s-]/g, '').toUpperCase(); this.codeValid = /^[A-F0-9]{16}$/.test(this.code); this.codeError = ''; }
    private named() {
        if (this.displayName.trim()) { try { localStorage.setItem(NAME_KEY, this.displayName.trim()); } catch { /* Storage can be disabled. */ } return true; }
        this.nameError = 'Hãy nhập tên để bạn bè nhận ra bạn.';
        this.nameInput?.nativeElement.focus();
        return false;
    }
    private savedName() { try { return localStorage.getItem(NAME_KEY) || ''; } catch { return ''; } }
    create() { if (!this.named()) return Promise.resolve(); return this.action(async () => { const p = this.pending.obtain(() => ({ requestId: crypto.randomUUID(), displayName: this.displayName.trim(), config: this.config })); const room = await this.api.create(p.requestId, p.displayName, p.config); this.pending.clear(); await this.router.navigate(['/play/rooms', room.id]); }, error => this.pending.reject(error)); }
    join() {
        if (!this.named()) return Promise.resolve();
        if (!this.codeValid) {
            this.codeError = 'Mã mời gồm 16 ký tự, chỉ có số và chữ A đến F.';
            this.codeInput?.nativeElement.focus();
            return Promise.resolve();
        }
        return this.action(async () => { const room = await this.api.join(this.code, this.displayName.trim()); await this.router.navigate(['/play/rooms', room.id]); });
    }
}
