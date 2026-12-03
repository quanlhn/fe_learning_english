import { Component } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { LearnerSession } from '../../../../core/auth/learner-session.service';
import { AuthManagement } from '../../../../data/management/auth-management';
import { errorMessage } from '../../../../data/services/learner/api-client.service';
@Component({ selector: 'app-header', standalone: true, imports: [RouterLink], templateUrl: './header.component.html', styleUrl: './header.component.scss' })
export class HeaderComponent {
    busy = false;
    error = '';
    constructor(public session: LearnerSession, private api: AuthManagement, private router: Router) { }
    async logout() {
        this.busy = true;
        this.error = '';
        try {
            await this.api.logout();
        }
        catch (e) {
            this.error = errorMessage(e);
        }
        finally {
            await this.router.navigate(['/auth/login']);
            this.busy = false;
        }
    }
}
