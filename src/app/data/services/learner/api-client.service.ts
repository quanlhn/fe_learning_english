import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { AppConfig } from '../../../core/config/app.config';
import { Problem } from '../../../common/models/learning-api.model';
export class ApiFailure extends Error {
    constructor(public readonly status: number, public readonly problem: Problem) { super(problem.detail || problem.title || 'Không thể kết nối. Vui lòng thử lại.'); }
}
export function errorMessage(error: unknown): string {
    if (error instanceof ApiFailure) {
        const messages: Record<string, string> = {
            INVALID_CREDENTIALS: 'Email hoặc mật khẩu không đúng.', EMAIL_ALREADY_REGISTERED: 'Email này đã được đăng ký.',
            AUTHENTICATION_REQUIRED: 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.', NO_DUE_ITEMS: 'Chưa có mục phù hợp đến hạn ôn.',
            TELEGRAM_UNAVAILABLE: 'Telegram chưa được bật trên máy chủ.', LEVEL_NOT_CONFIGURED: 'Hãy chọn cấp độ trước khi bắt đầu.',
        };
        return messages[error.problem.code || ''] || error.message;
    }
    return 'Không thể hoàn thành thao tác. Vui lòng thử lại.';
}
export async function optionalResource<T>(request: Promise<T>): Promise<T | null> {
    try {
        return await request;
    }
    catch (e) {
        if (e instanceof ApiFailure && e.status === 404)
            return null;
        throw e;
    }
}
@Injectable({ providedIn: 'root' })
export class ApiClient {
    constructor(private http: HttpClient, private config: AppConfig) { }
    async request<T>(method: string, path: string, body?: unknown, query: Record<string, string | number | boolean | undefined> = {}): Promise<T> {
        let params = new HttpParams();
        for (const [key, value] of Object.entries(query))
            if (value !== undefined && value !== '')
                params = params.set(key, String(value));
        try {
            return await firstValueFrom(this.http.request<T>(method, this.config.getDomain() + path, { body, params }));
        }
        catch (e) {
            if (e instanceof HttpErrorResponse)
                throw new ApiFailure(e.status, e.error && typeof e.error === 'object' ? e.error as Problem : {});
            throw e;
        }
    }
}
