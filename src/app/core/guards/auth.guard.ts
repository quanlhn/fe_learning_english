import {
	ActivatedRouteSnapshot,
	CanActivate,
	GuardResult,
	MaybeAsync,
	Router,
	RouterStateSnapshot,
} from '@angular/router';
import { WebRoutes } from '../../common/constants/enum/web-routes';
import { Injectable } from '@angular/core';
import { AuthTokenService } from '../auth/auth-token.service';
import { CacheService } from '../services/cache.service';

@Injectable({ providedIn: 'root' })
export class AuthGuard implements CanActivate {
	constructor(
		private router: Router,
		private authTokenService: AuthTokenService,
		private cacheService: CacheService,
	) {}

	canActivate(
		route: ActivatedRouteSnapshot,
		state: RouterStateSnapshot,
	): MaybeAsync<GuardResult> {
		if (new RegExp(`/auth/*`).test(state.url)) {
			// if (state.url.includes(WebRoutes.SetupPassword)) {
			// 	return true;
			// }

			if (this.authTokenService.getTokenExpires()) {
				if (this.cacheService.getInProcess()) {
					this.router.navigate(['']);
					return false;
				} else {
					return true;
				}
			}
			return true;
		}

		if (this.authTokenService.getTokenExpires()) {
			if (!this.cacheService.getInProcess()) {
				this.router.navigate([WebRoutes.Auth, WebRoutes.Login]);
				return false;
			}
			return true;
		}

		this.router.navigate([WebRoutes.Auth, WebRoutes.Login]);
		this.cacheService.setReturnUrl(encodeURIComponent(state.url))
		return false;
	}
}
