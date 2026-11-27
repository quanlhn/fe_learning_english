import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, Router, RouterStateSnapshot } from '@angular/router';
import { LearnerSession } from '../auth/learner-session.service';
@Injectable({ providedIn: 'root' })
export class AuthGuard implements CanActivate {
    constructor(private session: LearnerSession, private router: Router) { }
    canActivate(_route: ActivatedRouteSnapshot, state: RouterStateSnapshot) {
        if (!this.session.authenticated)
            return this.router.createUrlTree(['/auth/login'], { queryParams: { returnUrl: state.url } });
        if (!this.session.account?.levelConfigured && !state.url.startsWith('/setup'))
            return this.router.createUrlTree(['/setup'], { queryParams: { returnUrl: state.url } });
        return true;
    }
}
