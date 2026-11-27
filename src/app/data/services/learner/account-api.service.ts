import { Injectable } from '@angular/core';
import { Account, Authentication, Credentials, LearningOptions, Preferences } from '../../../common/models/learning-api.model';
import { ApiClient } from './api-client.service';
@Injectable({ providedIn: 'root' })
export class AccountApi {
    constructor(private api: ApiClient) { }
    login(value: Credentials) { return this.api.request<Authentication>('POST', '/api/auth/login', value); }
    register(value: Credentials) { return this.api.request<Authentication>('POST', '/api/auth/register', value); }
    logout() { return this.api.request<void>('POST', '/api/auth/logout'); }
    profile() { return this.api.request<Account>('GET', '/api/accounts/me'); }
    options() { return this.api.request<LearningOptions>('GET', '/api/accounts/learning-options'); }
    preferences(value: Preferences) { return this.api.request<Account>('PUT', '/api/accounts/me/learning-preferences', value); }
}
