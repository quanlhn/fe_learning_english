import { HttpErrorResponse, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { HttpCore } from '../../../core/services/http-core.service';
import { AppConfig } from '../../../core/config/app.config';
import { Problem } from '../../../common/models/learning-api.model';
export class ApiFailure extends Error {
    constructor(public readonly status: number, public readonly problem: Problem) { super(problem.detail || problem.title || 'Không thể kết nối. Vui lòng thử lại.'); }
}
export function errorMessage(error: unknown): string {
    if (error instanceof ApiFailure) {
        const messages: Record<string, string> = {
            INVALID_CREDENTIALS: 'Email hoặc mật khẩu không đúng.', EMAIL_ALREADY_REGISTERED: 'Email này đã được đăng ký.',
            ACCESS_DENIED: 'Tài khoản của bạn không có quyền thực hiện thao tác này.',
            DRAFT_CHANGED: 'Nội dung đã thay đổi hoặc không còn cho sửa. Hãy tải lại trước khi tiếp tục.',
            AUTHENTICATION_REQUIRED: 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.', NO_DUE_ITEMS: 'Chưa có mục phù hợp đến hạn ôn.',
            ASSESSMENT_DISABLED: 'Chấm phát âm chưa sẵn sàng. Bản thu của bạn đã được lưu.',
            INVALID_AUDIO: 'Bản thu không hợp lệ, quá ngắn, quá dài hoặc quá nhỏ. Hãy kiểm tra microphone và thu lại.',
            AUDIO_TOO_LARGE: 'Bản thu vượt quá dung lượng cho phép. Hãy thu một đoạn ngắn hơn.',
            RECORDING_EXPIRED: 'Bản thu đã hết hạn lưu hoặc đã được xóa.',
            SHADOWING_NOT_FOUND: 'Không tìm thấy bài luyện hoặc bản thu của bạn.',
            SHADOWING_QUOTA: 'Bạn đã đạt giới hạn lưu hoặc chấm bản thu hôm nay. Hãy tiếp tục vào ngày mai.',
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
    constructor(private http: HttpCore, private config: AppConfig) { }
    async request<T>(method: string, path: string, body?: unknown, query: Record<string, string | number | boolean | undefined> = {}): Promise<T> {
        let params = new HttpParams();
        for (const [key, value] of Object.entries(query))
            if (value !== undefined && value !== '')
                params = params.set(key, String(value));
        try {
            return await this.http.request<T>(method, this.config.getDomain() + path, body, params);
        }
        catch (e) {
            if (e instanceof HttpErrorResponse)
                throw new ApiFailure(e.status, e.error && typeof e.error === 'object' ? e.error as Problem : {});
            throw e;
        }
    }

    async blob(path: string): Promise<Blob> {
        try { return await this.http.blob(this.config.getDomain() + path); }
        catch (error) {
            if (error instanceof HttpErrorResponse) {
                let problem: Problem = {};
                if (error.error instanceof Blob) {
                    try { problem = JSON.parse(await error.error.text()); } catch { /* Use the generic error message. */ }
                } else if (error.error && typeof error.error === 'object') problem = error.error;
                throw new ApiFailure(error.status, problem);
            }
            throw error;
        }
    }
}
