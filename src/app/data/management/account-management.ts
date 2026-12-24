import { Injectable } from '@angular/core';
import { AccountApi } from '../services/learner/account-api.service';

@Injectable({ providedIn: 'root' })
export class AccountManagement {
    constructor(private service: AccountApi) { }
    profile(...args: Parameters<AccountApi['profile']>): ReturnType<AccountApi['profile']> { return this.service.profile(...args); }
    options(...args: Parameters<AccountApi['options']>): ReturnType<AccountApi['options']> { return this.service.options(...args); }
    avatar(...args: Parameters<AccountApi['avatar']>): ReturnType<AccountApi['avatar']> { return this.service.avatar(...args); }
    preferences(...args: Parameters<AccountApi['preferences']>): ReturnType<AccountApi['preferences']> { return this.service.preferences(...args); }
}
