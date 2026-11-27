import { Injectable } from '@angular/core';
import { AuthService } from '../services/auth/auth.service';
import { TokenModel } from '../../common/models/token.model';
import { AccountModel } from '../../common/models/account.model';
import { ErrorModel } from '../../common/models/error.model';
import { CacheService } from '../../core/services/cache.service';
import { AuthTokenService } from '../../core/auth/auth-token.service';
import { RoleConfig } from '../../core/config/role.config';

@Injectable({
	providedIn: 'root',
})
export class AuthManagement {
	constructor(
		private authService: AuthService,
		private cacheService: CacheService,
		private authTokenService: AuthTokenService,
		private roleConfig: RoleConfig,
	) {}

	async login(phone_number: string, password: string) {
		try {
			const result = await this.authService.login(phone_number, password);
			if (result.keys) {
				return new TokenModel().convertFromJson(
					result.keys[0],
					result.tokens[result.keys[0]],
				);
			}
			return new TokenModel();
		} catch (error) {
			throw error;
		}
	}

	async verifyOtpLogin(
		phone_number: string,
		otp: string,
		token: string,
		userId: string,
		password: string,
	): Promise<any> {
		try {
			const result = await this.authService.verifyOtpLogin(
				phone_number,
				otp,
				token,
				userId,
			);
			if (!result.keys) {
				return new TokenModel();
			}
			const tokenKeys = result.account_token[result.keys[0]][0];
			const accessToken = new TokenModel().convertFromJson(
				result.keys[0],
				result.tokens[tokenKeys],
			);
			const account = new AccountModel().convertFromJson(
				result.accounts[result.keys[0]],
			);

			if (!accessToken.token || accessToken.token === '') {
				throw new ErrorModel(-1, 'Access token not found');
			}

			this.saveUserCache(accessToken, account, password);
			return accessToken;
		} catch (error) {
			throw error;
		}
	}

	async requestResetPassword(phone_number: string) {
		try {
			const result = await this.authService.requestResetPassword(phone_number);
			if (result.keys) {
				return new TokenModel().convertFromJson(
					result.keys[0],
					result.tokens[result.keys[0]],
				);
			}
			return new TokenModel();
		} catch (error) {
			throw error;
		}
	}

	async verifyOtpResetPassword(otp: string, token: string, userId: string) {
		try {
			const result = await this.authService.verifyOtpResetPassword(
				otp,
				token,
				userId,
			);
			if (result.keys) {
				return new TokenModel().convertFromJson(
					result.keys[0],
					result.tokens[result.keys[0]],
				);
			}
			return new TokenModel();
		} catch (error) {
			throw error;
		}
	}

	async changePassword(password: string, token: string, userId: string) {
		try {
			const result = await this.authService.changePassword(
				password,
				token,
				userId,
			);
			if (!result.keys) {
				return new TokenModel();
			}
			const tokenKeys = result.account_token[result.keys[0]][0];
			const accessToken = new TokenModel().convertFromJson(
				result.keys[0],
				result.tokens[tokenKeys],
			);
			const account = new AccountModel().convertFromJson(
				result.accounts[result.keys[0]],
			);

			if (!accessToken.token || accessToken.token === '') {
				throw new ErrorModel(-1, 'Access token not found');
			}

			this.saveUserCache(accessToken, account, password);
			this.cacheService.setRememberLogin('; max-age=0', false);
			return accessToken;
		} catch (error) {
			throw error;
		}
	}

	async logOut() {
		try {
			await this.authService.logOut();
			this.cacheService.clear();
			return true;
		} catch (error) {
			throw error;
		}
	}

	saveUserCache(token: TokenModel, account: AccountModel, password: string) {
		this.cacheService.setUserId(account.account_id);
		this.authTokenService.setPwdEncoded(password);
		this.authTokenService.setTokenAccess(token);
		this.cacheService.setUsername(account.user_name);
		this.cacheService.setInProcess();
	}
}
