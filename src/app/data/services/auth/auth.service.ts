import { Inject, Injectable } from '@angular/core';
import { AppConfig } from '../../../core/config/app.config';
import { HttpCore } from '../../../core/services/http-core.service';
import { getEndpoint } from '../../../common/utils/api-endpoint.util';
import { WebEndPoints } from '../../../common/constants/enum/api-endpoin';
import { HttpHeaders } from '@angular/common/http';
import { CacheService } from '../../../core/services/cache.service';

@Injectable()
export class AuthService {
	constructor(
		private appConfig: AppConfig,
    private cacheService: CacheService,
		private httpCore: HttpCore,
	) {}

	async login(phone_number: string, password: string) {
		try {
			let DOMAIN = this.appConfig.getDomain() ?? '';
			const endpoint = getEndpoint(WebEndPoints.auth.login);
			return await this.httpCore.POST(DOMAIN, endpoint, {
				phone_number,
				password,
			});
		} catch (error) {
			throw error;
		}
	}

	async verifyOtpLogin(
		phone_number: string,
		otp: string,
		token: string,
		userId: string,
	): Promise<any> {
		try {
			let DOMAIN = this.appConfig.getDomain() ?? '';
			const endpoint = getEndpoint(WebEndPoints.auth.verifyOtpLogin, { userId });
			let options = {
				headers: new HttpHeaders({
					Authorization: token,
				}),
			};
			return await this.httpCore.POST(
				DOMAIN,
				endpoint,
				{ phone_number, otp },
				options,
			);
		} catch (error) {
			throw error;
		}
	}

	async requestResetPassword(phone_number: string) {
		try {
			let DOMAIN = this.appConfig.getDomain() ?? '';
			const endpoint = getEndpoint(WebEndPoints.auth.requestResetPassword);
			return await this.httpCore.POST(DOMAIN, endpoint, { phone_number });
		} catch (error) {
			throw error;
		}
	}

	async verifyOtpResetPassword(otp: string, token: string, userId: string) {
		try {
			let DOMAIN = this.appConfig.getDomain() ?? '';
			const endpoint = getEndpoint(WebEndPoints.auth.verifyOtpReset, { userId });
			let options = {
				headers: new HttpHeaders({
					Authorization: token,
				}),
			};
			return await this.httpCore.POST(DOMAIN, endpoint, { otp }, options);
		} catch (error) {
			throw error;
		}
	}

	async changePassword(password: string, token: string, userId: string) {
    try {
      let DOMAIN = this.appConfig.getDomain() ?? '';
			const endpoint = getEndpoint(WebEndPoints.auth.resetPassword, { userId });
			let options = {
				headers: new HttpHeaders({
					Authorization: token,
				}),
			};
			return await this.httpCore.POST(DOMAIN, endpoint, { password }, options);
    } catch (error) {
      throw error
    }
  }

	async logOut() {
    try {
      let DOMAIN = this.appConfig.getDomain() ?? '';
      const userId = this.cacheService.getUserId();
			const endpoint = getEndpoint(WebEndPoints.auth.logout, { userId });
      await this.httpCore.POST(DOMAIN, endpoint, {});
    } catch (error) {
      throw error;
    }
  }
}
