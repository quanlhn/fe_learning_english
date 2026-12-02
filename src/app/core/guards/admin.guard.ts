import { Injectable } from '@angular/core';
import { CanActivate, Router, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { LearnerSession } from '../auth/learner-session.service';

@Injectable({ providedIn: 'root' })
export class AdminGuard implements CanActivate {
    constructor(private session: LearnerSession, private router: Router) { }
    canActivate(_route: ActivatedRouteSnapshot, state: RouterStateSnapshot) {
        if (!this.session.authenticated) return this.router.createUrlTree(['/auth/login'], { queryParams: { returnUrl: state.url } });
        return this.session.isAdmin || this.router.createUrlTree(['/today']);
    }
}
