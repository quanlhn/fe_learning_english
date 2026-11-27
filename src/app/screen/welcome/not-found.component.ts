import { Component } from '@angular/core';
import { UI } from '../../lib/components/learner/shared-ui';
@Component({ standalone: true, imports: [...UI], templateUrl: './not-found.component.html' })
export class NotFoundComponent {
}
