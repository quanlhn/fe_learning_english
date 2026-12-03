import { Component, inject, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Leaderboard, MyMatchResult } from '../../common/models/learning-api.model';
import { MatchManagement } from '../../data/management/match-management';
import { UI } from '../../lib/components/learner/shared-ui';
import { PageController } from '../../lib/components/learner/page-controller';
import { RecentActivityService } from '../../core/state/recent-activity.service';
@Component({ standalone: true, imports: [...UI], templateUrl: './match-result.component.html' })
export class MatchResultComponent extends PageController implements OnInit {
    private readonly route = inject(ActivatedRoute);
    board?: Leaderboard;
    mine?: MyMatchResult;
    readonly id = this.route.snapshot.paramMap.get('id')!;
    constructor(private api: MatchManagement, private recent: RecentActivityService) { super(); }
    ngOnInit() { void this.load(); }
    load() { return this.loadTask(async () => { [this.board, this.mine] = await Promise.all([this.api.leaderboard(this.id), this.api.mistakes(this.id)]); this.recent.remember('/play/rooms/' + this.id + '/result', 'Kết quả đấu nhanh'); }); }
}
