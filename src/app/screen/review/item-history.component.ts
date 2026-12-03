import { Component, inject, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Page, ReviewHistory } from '../../common/models/learning-api.model';
import { ReviewManagement } from '../../data/management/review-management';
import { UI } from '../../lib/components/learner/shared-ui';
import { PageController } from '../../lib/components/learner/page-controller';
@Component({ standalone: true, imports: [...UI], templateUrl: './item-history.component.html' })
export class ItemHistoryComponent extends PageController implements OnInit {
    private readonly route = inject(ActivatedRoute);
    history?: Page<ReviewHistory>;
    private id = this.route.snapshot.paramMap.get('id')!;
    constructor(private api: ReviewManagement) { super(); }
    ngOnInit() { void this.load(); }
    load(page = 0) { return this.loadTask(async () => { this.history = await this.api.history(this.id, page); }); }
}
