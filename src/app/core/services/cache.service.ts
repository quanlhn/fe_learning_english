import { Injectable } from '@angular/core';
import { WebRoutes } from '../../common/constants/enum/web-routes';
import { Router } from '@angular/router';
import { RoleConfig } from '../config/role.config';

@Injectable({
	providedIn: 'root',
})
export class CacheService {
	returnUrl: string = '';

	constructor(
		private router: Router,
		private roleConfig: RoleConfig,
	) {}

	saveCache(key: string, value: string) {
		localStorage.setItem(key, JSON.stringify(value));
	}

	removeCache(key: string) {
		localStorage.removeItem(key);
	}

	getCache(key: string) {
		let value = JSON.parse(localStorage.getItem(key)!);
		return value;
	}

	async clear() {
		let current_lang: string =
			this.getCache('CurrentLang') != undefined
				? this.getCache('CurrentLang')
				: 'vi';
		sessionStorage.clear();
		localStorage.clear();
		this.clearAllCookies();
		this.setInProcess(0);
		this.saveCache('CurrentLang', current_lang);
		this.resetStore();
		localStorage.setItem('login', 'login');
		this.roleConfig.clear();
	}

	getCookie(name: string) {
		const allCookies = Object.fromEntries(
			document.cookie.split('; ').map((cookie) => {
				const [name, value] = cookie.split('=');
				return [name, value];
			}),
		);
		return allCookies[name];
	}

	clearAllCookies() {
		document.cookie.split(';').forEach((cookie) => {
			const eqPos = cookie.indexOf('=');
			const name = eqPos > -1 ? cookie.substr(0, eqPos).trim() : cookie.trim();
			document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`;
		});
	}

	async clearAndLogout() {
		this.clear();
		this.router.navigate([WebRoutes.Auth, WebRoutes.Login]);
	}

	resetStore() {}

	setInProcess(age?: number) {
		document.cookie = `in_process=true; ${age !== undefined ? `max-age=${age}; ` : ''}path=/`;
	}

	getInProcess() {
		return this.getCookie('in_process');
	}

	setUsername(userName: any) {
		localStorage.setItem('username', JSON.stringify(userName));
	}

	getUsername() {
		if (localStorage.getItem('username') !== null) {
			return JSON.parse(localStorage.getItem('username')!);
		}
		return '';
	}

	setRememberLogin(isSet: string, setExpire = true) {
		const expiryDate = new Date();
		expiryDate.setDate(expiryDate.getDate() + 30);
		document.cookie = `remember=${isSet}; path=/; SameSite=Strict; Secure${setExpire ? `;Expires=${expiryDate.toUTCString()}` : ''}`;
	}

	getRememberLogin() {
		return this.getCookie('remember');
	}

	setUserId(userId: any) {
		this.saveCache('userId', userId);
	}

	getUserId() {
		return JSON.parse(localStorage.getItem('userId')!);
	}

	setReturnUrl(url: string) {
		this.returnUrl = url;
	}

	getReturnUrl() {
		return decodeURIComponent(this.returnUrl);
	}

	setCurrentLang(CurrentLang: any) {
		this.saveCache('CurrentLang', CurrentLang);
	}

	getCurrentLang() {
		return this.getCache('CurrentLang');
	}
}
