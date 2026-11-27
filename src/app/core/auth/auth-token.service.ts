import { Injectable } from '@angular/core';
import { EncryptionService } from '../services/encryption.service';
import { TokenModel } from '../../common/models/token.model';
import { Router } from '@angular/router';
import { ErrorModel } from '../../common/models/error.model';
import { WebRoutes } from '../../common/constants/enum/web-routes';
import { CacheService } from '../services/cache.service';
import { CookieKeys } from '../../common/constants/enum/cookie-keys';

@Injectable({
	providedIn: 'root',
})
export class AuthTokenService {
	private userPassword = '';
	private jwtToken?: string;

	constructor(
		private router: Router,
		private enc: EncryptionService,
		private cacheService: CacheService,
	) {}

	setPwdEncoded(pwd: string) {
		const encPwd = this.enc.md5Hash(pwd);
		this.userPassword = encPwd;

		this.cacheService.saveCache(CookieKeys.PWD, encPwd);
	}

	getPwdEncoded() {
		if (this.userPassword && this.userPassword !== '') {
			return this.userPassword;
		}
		this.userPassword = this.cacheService.getCache(CookieKeys.PWD);
		return this.userPassword;
	}

	setTokenAccess(token: TokenModel, expired?: string) {
		const expiryDate = new Date();
		expiryDate.setDate(expiryDate.getDate() + 30);
		this.jwtToken = token.token;
		const encToken = this.enc.encryptToken(
			this.getPwdEncoded() ?? '',
			this.jwtToken,
		);

		document.cookie = `${CookieKeys.SALT}=${encToken.s}; path=/; SameSite=Strict; Secure; Expires=${expiryDate.toUTCString()}`;
		document.cookie = `${CookieKeys.IV}=${encToken.iv}; path=/; SameSite=Strict; Secure; Expires=${expiryDate.toUTCString()}`;
		document.cookie = `${CookieKeys.CIPHER}=${encToken.ct}; path=/; SameSite=Strict; Secure; Expires=${expiryDate.toUTCString()}`;
		document.cookie = `${CookieKeys.TAG}=${encToken.tg}; path=/; SameSite=Strict; Secure; Expires=${expiryDate.toUTCString()}`;
	}

	getTokenAccess() {
		let token: string | undefined = undefined;

		if (this.jwtToken && this.jwtToken !== '') {
			token = this.jwtToken;
		} else {
			const allCookies = Object.fromEntries(
				document.cookie.split('; ').map((cookie) => {
					const index = cookie.indexOf('=');
					return [
						cookie.substring(0, index).trim(),
						cookie.substring(index + 1).trim(),
					];
				}),
			);
			const s = allCookies[CookieKeys.SALT];
			const iv = allCookies[CookieKeys.IV];
			const ct = allCookies[CookieKeys.CIPHER];
			const tg = allCookies[CookieKeys.TAG];
			try {
				if (s && iv && ct && tg) {
					const pwd = this.getPwdEncoded();
					if (!pwd || pwd === '') {
						console.warn('Password hash not found, cannot decode token');
						throw new ErrorModel(-1, 'Localstorage has no password');
					}

					const encodedToken = { s, iv, ct, tg, it: 1000 };
					token = this.enc.decryptToken(pwd, encodedToken);
					this.jwtToken = token;
				}
			} catch (error) {
				console.error('Token decryption failed:', error);
				// Xóa tất cả cookies không hợp lệ
				this.cacheService.clearAllCookies();
				token = '';
			}
		}

		if (
			!token &&
			!this.router.url.includes(WebRoutes.ForgotPassword) &&
			!this.router.url.includes(WebRoutes.Register)
		) {
			this.cacheService.clear();
			this.router.navigate(['/' + WebRoutes.Login]);
		}
		return token ?? '';
	}

	getTokenExpires() {
		try {
			const allCookies = Object.fromEntries(
				document.cookie.split('; ').map((cookie) => {
					const index = cookie.indexOf('=');
					return [
						cookie.substring(0, index).trim(),
						cookie.substring(index + 1).trim(),
					];
				}),
			);
			const s = allCookies[CookieKeys.SALT];
			const iv = allCookies[CookieKeys.IV];
			const ct = allCookies[CookieKeys.CIPHER];
			const tg = allCookies[CookieKeys.TAG];
			if (s && iv && ct && tg) {
				return true;
			}
		} catch (error) {}
		return false;
	}

	checkExpireTime(expire_time: string | number): boolean {
    const expireDate = new Date(Number(expire_time));
    const now = new Date();
    return expireDate.getTime() < now.getTime();
  }
}
