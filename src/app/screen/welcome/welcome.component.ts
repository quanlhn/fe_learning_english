import { Component } from '@angular/core';
import { UI } from '../../lib/components/learner/shared-ui';
import { AREAS } from '../../lib/pipes/learner-label.pipe';
import { LearnerSession } from '../../core/auth/learner-session.service';
@Component({ standalone: true, imports: [...UI], templateUrl: './welcome.component.html' })
export class WelcomeComponent {
    readonly areas = AREAS;
    constructor(public session: LearnerSession) { }
}
