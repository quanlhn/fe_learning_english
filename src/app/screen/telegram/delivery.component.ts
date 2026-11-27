import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { TelegramDelivery } from '../../common/models/learning-api.model';
import { TelegramApi } from '../../data/services/learner/telegram-api.service';
import { UI } from '../../lib/components/learner/shared-ui';
import { PageController } from '../../lib/components/learner/page-controller';
@Component({ standalone: true, imports: [...UI], templateUrl: './delivery.component.html' })
export class DeliveryComponent extends PageController implements OnInit {
    delivery?: TelegramDelivery;
    constructor(private route: ActivatedRoute, private api: TelegramApi) { super(); }
    ngOnInit() { void this.load(); }
    load() { return this.loadTask(async () => { this.delivery = await this.api.delivery(this.route.snapshot.paramMap.get('id')!); }); }
}
