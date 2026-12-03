import { Component, OnInit } from '@angular/core';
import { Attempt, DueSummary, ReviewSession } from '../../common/models/learning-api.model';
import { LearnerSession } from '../../core/auth/learner-session.service';
import { LearningManagement } from '../../data/management/learning-management';
import { ReviewManagement } from '../../data/management/review-management';
import { AccountManagement } from '../../data/management/account-management';
import { optionalResource } from '../../data/services/learner/api-client.service';
import { UI } from '../../lib/components/learner/shared-ui';
import { PageController } from '../../lib/components/learner/page-controller';
import { AREAS } from '../../lib/pipes/learner-label.pipe';
@Component({ standalone: true, imports: [...UI], templateUrl: './today.component.html' })
export class TodayComponent extends PageController implements OnInit {
    attempt: Attempt | null = null;
    summary?: DueSummary;
    review: ReviewSession | null = null;
    readonly areas = AREAS;
    constructor(public session: LearnerSession, private learning: LearningManagement, private reviews: ReviewManagement, private accounts: AccountManagement) { super(); }
    ngOnInit() { void this.load(); }
    load() {
        return this.loadTask(async () => {
            const [account, attempt, summary, review] = await Promise.all([this.accounts.profile(), optionalResource(this.learning.resume()), this.reviews.summary(), optionalResource(this.reviews.resume())]);
            this.session.account = account;
            this.attempt = attempt;
            this.summary = summary;
            this.review = review;
        });
    }
}
