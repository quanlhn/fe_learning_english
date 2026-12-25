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
            LEVEL_REQUIRED: 'Hãy chọn cấp độ học trước khi bắt đầu.',
            CONCURRENT_UPDATE: 'Hồ sơ vừa được thay đổi ở nơi khác. Hãy tải lại trang rồi thử lại.',
            CONTENT_UNAVAILABLE: 'Bài này đang thiếu nội dung nên chưa mở được. Hãy chọn bài khác.',
            INSUFFICIENT_CONTENT: 'Chưa đủ câu hỏi cho kỹ năng và cấp độ này. Hãy giảm số câu hoặc đổi cấp độ.',
            REQUEST_ID_REUSED: 'Lần gửi này không khớp với lần gửi trước. Hãy tải lại trang rồi làm tiếp.',
            QUESTION_ALREADY_ANSWERED: 'Câu này đã có đáp án được lưu. Hãy tải lại trang để làm câu tiếp theo.',
            QUESTION_NOT_CURRENT: 'Bạn đã sang câu khác, có thể ở một tab khác. Hãy tải lại trang để tiếp tục.',
            ATTEMPT_NOT_FINISHED: 'Bạn chưa làm hết bài nên chưa có kết quả.',
            SESSION_NOT_FINISHED: 'Bạn chưa làm hết lượt ôn nên chưa có kết quả.',
            INVALID_ANSWER: 'Đáp án chưa hợp lệ. Hãy chọn lại.',
            HINT_UNAVAILABLE: 'Câu này không có gợi ý.',
            ROOM_FULL: 'Phòng đã đủ người.',
            ROOM_STARTED: 'Trận đã bắt đầu nên không thực hiện được thao tác này.',
            ROOM_CAPACITY: 'Số người tối đa không được nhỏ hơn số người đang ở trong phòng.',
            PLAYERS_NOT_READY: 'Cần ít nhất 2 người và tất cả đều sẵn sàng.',
            HOST_REQUIRED: 'Chỉ chủ phòng mới làm được việc này.',
            MATCH_NOT_FINISHED: 'Trận chưa kết thúc nên chưa có kết quả.',
            MATCH_NOT_RUNNING: 'Trận này không còn nhận đáp án.',
            ANSWER_DEADLINE_PASSED: 'Đã hết giờ cho câu này.',
            TELEGRAM_NOT_LINKED: 'Hãy liên kết Telegram trước khi đặt lịch.',
            TELEGRAM_ALREADY_LINKED: 'Tài khoản đã liên kết Telegram. Hãy ngắt liên kết cũ trước.',
            ACCESS_DENIED: 'Tài khoản của bạn không có quyền thực hiện thao tác này.',
            DRAFT_CHANGED: 'Nội dung đã thay đổi hoặc không còn cho sửa. Hãy tải lại trước khi tiếp tục.',
            AUTHENTICATION_REQUIRED: 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.', NO_DUE_ITEMS: 'Chưa có mục phù hợp đến hạn ôn.',
            ASSESSMENT_DISABLED: 'Chấm phát âm chưa sẵn sàng. Bản thu của bạn đã được lưu.',
            INVALID_AUDIO: 'Bản thu không hợp lệ, quá ngắn, quá dài hoặc quá nhỏ. Hãy kiểm tra microphone và thu lại.',
            AUDIO_TOO_LARGE: 'Bản thu vượt quá dung lượng cho phép. Hãy thu một đoạn ngắn hơn.',
            RECORDING_EXPIRED: 'Bản thu đã hết hạn lưu hoặc đã được xóa.',
            SHADOWING_NOT_FOUND: 'Không tìm thấy bài luyện hoặc bản thu của bạn.',
            SHADOWING_QUOTA: 'Bạn đã đạt giới hạn lưu hoặc chấm bản thu hôm nay. Hãy tiếp tục vào ngày mai.',
            SHADOWING_STORAGE_FULL: 'Bản thu đã lưu của bạn đầy chỗ. Hãy xóa bớt trong Bản thu của tôi rồi lưu lại. Bản thu này vẫn còn trên máy.',
            SHADOWING_STORAGE_TOTAL: 'Máy chủ tạm hết chỗ lưu bản thu. Bản thu này vẫn còn trên máy, bạn nghe lại và so sánh được.',
            CONSENT_REQUIRED: 'Cần bạn đồng ý trước khi gửi bản thu đi chấm.',
            CONSENT_OUTDATED: 'Thông báo gửi bản thu vừa thay đổi. Hãy tải lại trang rồi đọc lại.',
            INVALID_LISTENING_SET: 'Bài nghe cần có tên, từ 1 đến 40 câu, mỗi câu tối đa 400 ký tự và cả bài tối đa 3000 ký tự.',
            LISTENING_SET_LIMIT: 'Bạn đã có 50 bài nghe. Hãy xóa bớt một bài trước khi tạo bài mới.',
            LISTENING_SET_DELETED: 'Bài nghe này đã bị xóa.',
            LISTENING_SET_QUOTA: 'Hôm nay bạn đã tạo quá nhiều bài nghe. Hãy quay lại vào ngày mai.',
            TELEGRAM_UNAVAILABLE: 'Tính năng Telegram hiện chưa được bật.', LEVEL_NOT_CONFIGURED: 'Hãy chọn cấp độ trước khi bắt đầu.',
        };
        const known = messages[error.problem.code || ''];
        if (known) return known;
        // Server details are written in English; keep them only where no plain explanation exists.
        if (error.status === 0) return 'Không kết nối được. Hãy kiểm tra mạng rồi thử lại.';
        if (error.status === 404) return 'Không tìm thấy nội dung này. Có thể đường dẫn sai hoặc nội dung đã bị gỡ.';
        if (error.status === 429) return 'Bạn thao tác quá nhanh. Hãy chờ một lát rồi thử lại.';
        if (error.status >= 500 && error.status !== 501) return 'Hệ thống đang gặp sự cố. Hãy thử lại sau ít phút.';
        if (error.status === 400 && !error.problem.code) return 'Thông tin gửi đi chưa hợp lệ. Hãy kiểm tra lại các ô đã nhập.';
        return error.message;
    }
    return 'Không thể hoàn thành thao tác. Vui lòng thử lại.';
}
export function isMissing(error: unknown): boolean { return error instanceof ApiFailure && error.status === 404; }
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
export const ANSWER_LIMIT = 20_000, UPLOAD_LIMIT = 120_000;
/** A server that accepts a request and never answers counts as a lost connection, so the learner can send again. */
function answered<T>(request: Promise<T>, limit: number): Promise<T> {
    let timer: ReturnType<typeof setTimeout>;
    return Promise.race([request, new Promise<never>((_, reject) => { timer = setTimeout(() => reject(new ApiFailure(0, {})), limit); })]).finally(() => clearTimeout(timer));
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
            return await answered(this.http.request<T>(method, this.config.getDomain() + path, body, params), body instanceof FormData ? UPLOAD_LIMIT : ANSWER_LIMIT);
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
