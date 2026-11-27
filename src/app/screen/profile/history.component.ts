import { Component, OnInit } from '@angular/core';
import { Page, TelegramDelivery } from '../../common/models/learning-api.model';
import { TelegramApi } from '../../data/services/learner/telegram-api.service';
import { RecentActivityService } from '../../core/state/recent-activity.service';
import { UI } from '../../lib/components/learner/shared-ui';
import { PageController } from '../../lib/components/learner/page-controller';
@Component({ standalone: true, imports: [...UI], templateUrl: './history.component.html' })
export class HistoryComponent extends PageController implements OnInit {
    history?: Page<TelegramDelivery>;
    constructor(private api: TelegramApi, public recent: RecentActivityService) { super(); }
    ngOnInit() { void this.load(); }
    load(page = 0) { return this.loadTask(async () => { this.history = await this.api.history(page); }); }
}
