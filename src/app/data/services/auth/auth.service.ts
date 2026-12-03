import { Injectable } from '@angular/core';
import { Authentication, Credentials } from '../../../common/models/learning-api.model';
import { ApiClient } from '../learner/api-client.service';

@Injectable({ providedIn: 'root' })
export class AuthService {
    constructor(private api: ApiClient) { }
    login(value: Credentials) { return this.api.request<Authentication>('POST', '/api/auth/login', value); }
    register(value: Credentials) { return this.api.request<Authentication>('POST', '/api/auth/register', value); }
    logout() { return this.api.request<void>('POST', '/api/auth/logout'); }
}
