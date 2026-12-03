import { Component, OnInit } from '@angular/core';
import { Page, TelegramDelivery } from '../../common/models/learning-api.model';
import { TelegramManagement } from '../../data/management/telegram-management';
import { RecentActivityService } from '../../core/state/recent-activity.service';
import { UI } from '../../lib/components/learner/shared-ui';
import { PageController } from '../../lib/components/learner/page-controller';
@Component({ standalone: true, imports: [...UI], templateUrl: './history.component.html' })
export class HistoryComponent extends PageController implements OnInit {
    history?: Page<TelegramDelivery>;
    constructor(private api: TelegramManagement, public recent: RecentActivityService) { super(); }
    ngOnInit() { void this.load(); }
    load(page = 0) { return this.loadTask(async () => { this.history = await this.api.history(page); }); }
}
