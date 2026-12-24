import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Area, DueSummary, Level, Page, ReviewItem, ReviewSession } from '../../common/models/learning-api.model';
import { PendingOperation } from '../../core/state/pending-operation';
import { ReviewManagement } from '../../data/management/review-management';
import { optionalResource } from '../../data/services/learner/api-client.service';
import { UI } from '../../lib/components/learner/shared-ui';
import { PageController } from '../../lib/components/learner/page-controller';
import { AREAS, LEVELS } from '../../lib/pipes/learner-label.pipe';
@Component({ standalone: true, imports: [...UI], templateUrl: './review.component.html' })
export class ReviewComponent extends PageController implements OnInit {
    summary?: DueSummary;
    inbox?: Page<ReviewItem>;
    resume: ReviewSession | null = null;
    minutes = 0;
    readonly areas = AREAS;
    readonly levels = LEVELS;
    area?: Area;
    level?: Level;
    readonly pending = new PendingOperation<{
        requestId: string;
        area?: Area;
        level?: Level;
    }>();
    constructor(private api: ReviewManagement, private router: Router, private route: ActivatedRoute) { super(); }
    async ngOnInit() { await this.load(); if (this.route.snapshot.queryParamMap.get('start') && this.summary?.dueItems)
        await this.start(true); }
    load(page = 0) { return this.loadTask(async () => { [this.summary, this.inbox, this.resume] = await Promise.all([this.api.summary(), this.api.items(page), optionalResource(this.api.resume())]); this.minutes = Math.max(1, Math.round(Math.min(this.summary.dueItems, 20) / 2)); }); }
    /** Opened from Today: replace that history entry, otherwise Back would start another session. */
    start(replaceUrl = false) { return this.action(async () => { const request = this.pending.obtain(() => ({ requestId: crypto.randomUUID(), area: this.area, level: this.level })); const session = await this.api.start(request.requestId, request.area, request.level); this.pending.clear(); await this.router.navigate(['/review/sessions', session.id], { replaceUrl }); }, error => this.pending.reject(error)); }
}
