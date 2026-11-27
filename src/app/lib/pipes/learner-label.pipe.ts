import { Pipe, PipeTransform } from '@angular/core';
import { Answer, Feedback, Prompt } from '../../common/models/learning-api.model';
export const AREAS = [{ value: 'VOCABULARY', label: 'Từ vựng', symbol: 'Aa', description: 'Tích lũy từ, dùng đúng ngữ cảnh.' }, { value: 'GRAMMAR', label: 'Ngữ pháp', symbol: '{}', description: 'Xây nền tảng, diễn đạt rõ ràng.' }, { value: 'PRONUNCIATION', label: 'Phát âm', symbol: '♫', description: 'Nghe và luyện từng âm chuẩn.' }, { value: 'READING', label: 'Reading', symbol: '≡', description: 'Đọc hiểu và tìm bằng chứng.' }, { value: 'LISTENING', label: 'Listening', symbol: '◉', description: 'Lắng nghe và nắm ý chính.' }] as const;
export const LEVELS = ['B1', 'B2', 'C1', 'C2'] as const;
export const LABELS: Record<string, string> = {
    ...Object.fromEntries(AREAS.map(x => [x.value, x.label])),
    NOT_STARTED: 'Chưa học', IN_PROGRESS: 'Đang học', COMPLETED: 'Đã hoàn thành', WAITING: 'Phòng chờ', RUNNING: 'Đang đấu', FINISHED: 'Kết thúc',
    WEB_LESSON: 'Bài học web', QUICK_MATCH: 'Đấu nhanh', REVIEW: 'Ôn tập', TELEGRAM: 'Telegram', NEW_LEARNING: 'Học mới',
    INDEPENDENT_CORRECT: 'Đúng độc lập', ASSISTED_CORRECT: 'Đúng có gợi ý', WRONG: 'Sai', SKIPPED: 'Bỏ qua',
    GRADED: 'Đã chấm', SENT: 'Đã gửi', FAILED: 'Gửi thất bại', UNCERTAIN: 'Chưa xác nhận gửi', PENDING: 'Đang chờ', CANCELLED: 'Đã hủy',
    MONDAY: 'Thứ Hai', TUESDAY: 'Thứ Ba', WEDNESDAY: 'Thứ Tư', THURSDAY: 'Thứ Năm', FRIDAY: 'Thứ Sáu', SATURDAY: 'Thứ Bảy', SUNDAY: 'Chủ nhật',
};
@Pipe({ name: 'learnerLabel', standalone: true })
export class LearnerLabelPipe implements PipeTransform {
    transform(value: string | null | undefined): string { return value ? LABELS[value] || value : '—'; }
}
@Pipe({ name: 'hasText', standalone: true })
export class HasTextPipe implements PipeTransform {
    transform(value: string | null | undefined): boolean { return !!value?.trim(); }
}
@Pipe({ name: 'acceptedPart', standalone: true })
export class AcceptedPartPipe implements PipeTransform {
    transform(id: string, accepted: string[] | null | undefined): boolean { return !!accepted?.includes(id); }
}
function part(id: string, prompt?: Prompt | null): string { return [...(prompt?.options || []), ...(prompt?.tiles || []), ...(prompt?.sentences || []), ...(prompt?.errorSegments || [])].find(p => p.id === id)?.text || id; }
@Pipe({ name: 'answerText', standalone: true })
export class AnswerTextPipe implements PipeTransform {
    transform(answer: Answer | null | undefined, prompt?: Prompt | null): string {
        if (!answer)
            return 'Chưa trả lời';
        if (answer.activityStatus)
            return LABELS[answer.activityStatus] || answer.activityStatus;
        return [answer.optionId ? part(answer.optionId, prompt) : '', answer.tileIds?.map(id => part(id, prompt)).join(' '), answer.segmentId ? part(answer.segmentId, prompt) + ' →' : '', answer.text, answer.evidenceId ? 'Bằng chứng: ' + part(answer.evidenceId, prompt) : ''].filter(Boolean).join(' · ');
    }
}
@Pipe({ name: 'expectedAnswer', standalone: true })
export class ExpectedAnswerPipe implements PipeTransform {
    transform(feedback: Feedback | null | undefined, prompt?: Prompt | null): string {
        if (!feedback)
            return '';
        return [...(feedback.correctOptionIds || []).map(id => part(id, prompt)), ...(feedback.acceptedText || []), ...(feedback.acceptedOrders || []).map(ids => ids.map(id => part(id, prompt)).join(' ')), ...(feedback.correctEvidenceIds || []).map(id => 'Bằng chứng: ' + part(id, prompt)), ...(feedback.errorSegmentId ? ['Phần cần sửa: ' + part(feedback.errorSegmentId, prompt)] : [])].join(' / ');
    }
}
@Pipe({ name: 'fieldError', standalone: true })
export class FieldErrorPipe implements PipeTransform {
    transform(errors: Record<string, unknown> | null, show = false): string {
        if (!show || !errors)
            return '';
        if (errors['required'])
            return 'Vui lòng điền thông tin này.';
        if (errors['email'])
            return 'Email không đúng định dạng.';
        if (errors['minlength'])
            return 'Thông tin chưa đủ độ dài yêu cầu.';
        if (errors['maxlength'])
            return 'Thông tin vượt quá độ dài cho phép.';
        if (errors['mismatch'])
            return 'Mật khẩu xác nhận chưa khớp.';
        if (errors['min'] || errors['max'])
            return 'Giá trị nằm ngoài giới hạn cho phép.';
        return 'Vui lòng kiểm tra lại giá trị.';
    }
}
