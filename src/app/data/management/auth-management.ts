import { Injectable } from '@angular/core';
import { AuthService } from '../services/auth/auth.service';
import { Credentials } from '../../common/models/learning-api.model';
import { LearnerSession } from '../../core/auth/learner-session.service';
import { ApiFailure } from '../services/learner/api-client.service';
import { TokenModel } from '../../common/models/token.model';

@Injectable({ providedIn: 'root' })
export class AuthManagement {
    constructor(private service: AuthService, private session: LearnerSession) { }
    async login(value: Credentials) {
        const auth = await this.service.login(value);
        this.session.establish(auth);
        return auth;
    }
    async register(value: Credentials) {
        const auth = await this.service.register(value);
        this.session.establish(auth);
        return auth;
    }
    async logout() {
        const token = this.session.token;
        try { await this.service.logout(); }
        // The login page is already open, so never clear a session created meanwhile.
        finally { if (this.session.token === token) this.session.clear(); }
    }
    // Unrouted sample reset screens still compile. The current API has no OTP/reset contract.
    requestResetPassword(_phone: string): Promise<TokenModel> { return this.unsupportedReset(); }
    verifyOtpResetPassword(_otp: string, _token: string, _userId: string): Promise<TokenModel> { return this.unsupportedReset(); }
    changePassword(_password: string, _token: string, _userId: string): Promise<TokenModel> { return this.unsupportedReset(); }
    private unsupportedReset(): Promise<never> {
        return Promise.reject(new ApiFailure(501, { detail: 'API hiện tại chưa hỗ trợ đặt lại mật khẩu.' }));
    }
}
