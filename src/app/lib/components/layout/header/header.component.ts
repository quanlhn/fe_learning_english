import { Component } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { LearnerSession } from '../../../../core/auth/learner-session.service';
import { AccountApi } from '../../../../data/services/learner/account-api.service';
import { errorMessage } from '../../../../data/services/learner/api-client.service';
@Component({ selector: 'app-header', standalone: true, imports: [RouterLink], templateUrl: './header.component.html', styleUrl: './header.component.scss' })
export class HeaderComponent {
    busy = false;
    error = '';
    constructor(public session: LearnerSession, private api: AccountApi, private router: Router) { }
    async logout() {
        this.busy = true;
        this.error = '';
        try {
            await this.api.logout();
            this.session.clear();
            await this.router.navigate(['/auth/login']);
        }
        catch (e) {
            this.error = errorMessage(e);
        }
        finally {
            this.busy = false;
        }
    }
}
