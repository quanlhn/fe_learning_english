import { Injectable } from '@angular/core';
import {
	Account,
	Authentication,
	AvatarKey,
	Credentials,
	LearningOptions,
	Preferences,
} from '../../../common/models/learning-api.model';
import { ApiClient } from './api-client.service';
import { AuthService } from '../auth/auth.service';
@Injectable({ providedIn: 'root' })
export class AccountApi {
	constructor(private api: ApiClient, private auth: AuthService) {}
	login(value: Credentials): Promise<Authentication> { return this.auth.login(value); }
	register(value: Credentials): Promise<Authentication> { return this.auth.register(value); }
	logout() { return this.auth.logout(); }
	profile() {
		return this.api.request<Account>('GET', '/api/accounts/me');
	}
	options() {
		return this.api.request<LearningOptions>(
			'GET',
			'/api/accounts/learning-options',
		);
	}
	avatar(avatar: AvatarKey) {
		return this.api.request<Account>('PUT', '/api/accounts/me/avatar', { avatar });
	}
	preferences(value: Preferences) {
		return this.api.request<Account>(
			'PUT',
			'/api/accounts/me/learning-preferences',
			value,
		);
	}
}
