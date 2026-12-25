import { Pipe, PipeTransform } from '@angular/core';
import { Answer, Feedback, Prompt } from '../../common/models/learning-api.model';
export const AREAS = [
    { value: 'VOCABULARY', label: 'Từ vựng', description: 'Nghĩa của từ và cụm từ trong câu' },
    { value: 'GRAMMAR', label: 'Ngữ pháp', description: 'Chọn cấu trúc đúng cho câu' },
    { value: 'PRONUNCIATION', label: 'Phát âm', description: 'Trọng âm và cách đọc' },
    { value: 'READING', label: 'Đọc', description: 'Đọc đoạn văn, tìm ý và bằng chứng' },
    { value: 'LISTENING', label: 'Nghe', description: 'Nghe bản ghi, nắm ý chính' },
] as const;
export const LEVELS = ['B1', 'B2', 'C1', 'C2'] as const;
export const LABELS: Record<string, string> = {
    ...Object.fromEntries(AREAS.map(x => [x.value, x.label])),
    NOT_STARTED: 'Chưa học', IN_PROGRESS: 'Đang học', COMPLETED: 'Đã xong', WAITING: 'Phòng chờ', RUNNING: 'Đang đấu', FINISHED: 'Kết thúc',
    WEB_LESSON: 'Bài học', QUICK_MATCH: 'Trận đấu', REVIEW: 'Ôn tập', TELEGRAM: 'Telegram', NEW_LEARNING: 'Học mới',
    INDEPENDENT_CORRECT: 'Tự làm đúng', ASSISTED_CORRECT: 'Đúng nhờ gợi ý', WRONG: 'Sai', SKIPPED: 'Bỏ qua',
    GRADED: 'Đã chấm', SENT: 'Đã gửi', FAILED: 'Gửi thất bại', UNCERTAIN: 'Chưa xác nhận gửi', PENDING: 'Đang chờ', CANCELLED: 'Đã hủy',
    ACKNOWLEDGEMENT_UNKNOWN: 'Chưa rõ Telegram đã nhận tin hay chưa', DELIVERY_STOPPED: 'Lượt gửi đã dừng', INSUFFICIENT_NEW_CONTENT: 'Hết bài mới phù hợp',
    NO_MATCHING_DUE_ITEMS: 'Không có mục nào đến hạn ôn', PAUSED_OR_UNLINKED: 'Lịch đang tạm dừng hoặc đã ngắt liên kết', PROVIDER_REJECTED: 'Telegram từ chối tin nhắn', SCHEDULE_CHANGED: 'Lịch đã được đổi trước giờ gửi',
    CONTENT_UNAVAILABLE: 'Không có câu phù hợp để gửi qua Telegram', AUDIO_UNAVAILABLE: 'Không gửi được phần nghe', PARTLY_SENT: 'Một số câu không gửi được', PROVIDER_UNREACHABLE: 'Mất kết nối tới Telegram quá 12 giờ', PREPARED: 'Đang gửi',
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
const WORD_TYPES: Record<string, string> = { phrasal_verb: 'cụm động từ', idiom: 'thành ngữ', collocation: 'kết hợp từ', phrase: 'cụm từ', proverb: 'tục ngữ' };
const PARTS_OF_SPEECH: Record<string, string> = {
    noun: 'danh từ', verb: 'động từ', adjective: 'tính từ', adverb: 'trạng từ', preposition: 'giới từ', conjunction: 'liên từ', pronoun: 'đại từ', determiner: 'từ hạn định',
    interjection: 'thán từ', exclamation: 'thán từ', unknown: '',
};
/** The type names a phrase; a single word is described by its part of speech. */
export function wordClass(type: string, partOfSpeech = ''): string { return WORD_TYPES[type] ?? PARTS_OF_SPEECH[partOfSpeech] ?? partOfSpeech.replaceAll('_', ' '); }
@Pipe({ name: 'wordClass', standalone: true })
export class WordClassPipe implements PipeTransform {
    transform(type: string, partOfSpeech = ''): string { return wordClass(type, partOfSpeech); }
}
/** Matching answers list one option for each tile, in tile order. */
function pairs(ids: string[], prompt?: Prompt | null): string | null {
    if (!prompt?.tiles?.length || !prompt.options?.length || !ids.length || !ids.every(id => prompt.options.some(option => option.id === id))) return null;
    return ids.map((id, index) => `${prompt.tiles[index]?.text} = ${part(id, prompt)}`).join('; ');
}
/** Letters join into a word; words of a sentence keep their spaces. */
function joined(ids: string[], prompt?: Prompt | null): string {
    const texts = ids.map(id => part(id, prompt));
    return texts.join(texts.length > 1 && texts.every(text => [...text.trim()].length === 1) ? '' : ' ');
}
export interface MatchedPair { word: string; chosen: string; expected: string; right: boolean; }
/** One row for each word of a matching question; null for every other type. */
export function matchedPairs(answer: Answer | null | undefined, feedback: Feedback | null | undefined, prompt?: Prompt | null): MatchedPair[] | null {
    const expected = feedback?.acceptedOrders?.[0], ids = answer?.tileIds;
    if (!prompt || !ids || !expected || pairs(ids, prompt) === null || pairs(expected, prompt) === null) return null;
    return prompt.tiles.map((tile, index) => ({ word: tile.text, chosen: ids[index] ? part(ids[index], prompt) : 'Chưa nối', expected: part(expected[index], prompt), right: ids[index] === expected[index] }));
}
function part(id: string, prompt?: Prompt | null): string { return [...(prompt?.options || []), ...(prompt?.tiles || []), ...(prompt?.sentences || []), ...(prompt?.errorSegments || [])].find(p => p.id === id)?.text || id; }
@Pipe({ name: 'answerText', standalone: true })
export class AnswerTextPipe implements PipeTransform {
    transform(answer: Answer | null | undefined, prompt?: Prompt | null): string {
        if (!answer)
            return 'Chưa trả lời';
        if (answer.activityStatus)
            return LABELS[answer.activityStatus] || answer.activityStatus;
        return [answer.optionId ? part(answer.optionId, prompt) : '', answer.tileIds ? pairs(answer.tileIds, prompt) ?? joined(answer.tileIds, prompt) : '', answer.segmentId ? part(answer.segmentId, prompt) + ' đổi thành' : '', answer.text, answer.evidenceId ? '(bằng chứng: ' + part(answer.evidenceId, prompt) + ')' : ''].filter(Boolean).join(' ');
    }
}
@Pipe({ name: 'expectedAnswer', standalone: true })
export class ExpectedAnswerPipe implements PipeTransform {
    transform(feedback: Feedback | null | undefined, prompt?: Prompt | null): string {
        if (!feedback)
            return '';
        return [...(feedback.correctOptionIds || []).map(id => part(id, prompt)), ...(feedback.acceptedOrders?.length ? [] : feedback.acceptedText || []), ...(feedback.acceptedOrders || []).map(ids => pairs(ids, prompt) ?? joined(ids, prompt)), ...(feedback.correctEvidenceIds || []).map(id => 'Bằng chứng: ' + part(id, prompt)), ...(feedback.errorSegmentId ? ['Phần cần sửa: ' + part(feedback.errorSegmentId, prompt)] : [])].join(' / ');
    }
}
/** Splits a transcript around the sentence that proves the answer. */
@Pipe({ name: 'evidence', standalone: true })
export class EvidencePipe implements PipeTransform {
    transform(text: string, sentence: string | null | undefined): { before: string; match: string; after: string } {
        const at = sentence ? text.indexOf(sentence) : -1;
        return at < 0 ? { before: text, match: '', after: '' } : { before: text.slice(0, at), match: sentence!, after: text.slice(at + sentence!.length) };
    }
}
/** Some questions are asked in Vietnamese; screen readers need the right voice. */
@Pipe({ name: 'textLanguage', standalone: true })
export class TextLanguagePipe implements PipeTransform {
    transform(value: string | null | undefined): 'vi' | 'en' { return /[ăâđêôơư\u1ea0-\u1ef9]/i.test(value || '') ? 'vi' : 'en'; }
}
@Pipe({ name: 'fieldError', standalone: true })
export class FieldErrorPipe implements PipeTransform {
    transform(errors: Record<string, unknown> | null, show = false): string {
        if (!show || !errors)
            return '';
        if (errors['required'])
            return 'Hãy điền ô này.';
        if (errors['email'])
            return 'Email chưa đúng, ví dụ: ten@gmail.com.';
        if (errors['minlength'])
            return `Cần ít nhất ${(errors['minlength'] as { requiredLength: number }).requiredLength} ký tự.`;
        if (errors['maxlength'])
            return `Tối đa ${(errors['maxlength'] as { requiredLength: number }).requiredLength} ký tự.`;
        if (errors['mismatch'])
            return 'Hai mật khẩu chưa giống nhau.';
        if (errors['min'] || errors['max'])
            return 'Giá trị nằm ngoài giới hạn cho phép.';
        return 'Vui lòng kiểm tra lại giá trị.';
    }
}

const GENERATED_LESSON = /^(?:B1|B2|C1|C2) (Vocabulary|Grammar|Pronunciation|Reading|Listening) Mix 0*(\d+) \[(.+)\]$/;
const GENERATED_TOPIC = /^(B1|B2|C1|C2) Mixed (Vocabulary|Grammar|Pronunciation|Reading|Listening)$/;
/** Topic names of the first import that were never translated. */
const IMPORTED_TITLES: Record<string, string> = { 'Technological advances, communication and the media': 'Tiến bộ công nghệ, liên lạc và truyền thông' };
/** Older generated lessons carry a run code and seed in their stored text; show learner wording instead. */
export function lessonTitle(value: string | null | undefined): string {
    if (!value) return '';
    const lesson = GENERATED_LESSON.exec(value);
    if (lesson) return `${LABELS[lesson[1].toUpperCase()]} ${lesson[3].endsWith('v1') ? 'luyện nhanh' : 'tổng hợp'} ${lesson[2]}`;
    const topic = GENERATED_TOPIC.exec(value);
    if (topic) return `${LABELS[topic[2].toUpperCase()]} tổng hợp`;
    return IMPORTED_TITLES[value] || value.replace(/ · (\d+)$/, ', phần $1');
}
export function lessonObjective(value: string | null | undefined): string {
    return /^Mixed .+ practice; seed /.test(value || '') ? '' : value || '';
}
@Pipe({ name: 'lessonTitle', standalone: true })
export class LessonTitlePipe implements PipeTransform {
    transform(value: string | null | undefined): string { return lessonTitle(value); }
}
@Pipe({ name: 'lessonObjective', standalone: true })
export class LessonObjectivePipe implements PipeTransform {
    transform(value: string | null | undefined): string { return lessonObjective(value); }
}
/** ABCDEF0123456789 -> ABCD EF01 2345 6789, easier to read aloud and to type. */
@Pipe({ name: 'roomCode', standalone: true })
export class RoomCodePipe implements PipeTransform {
    transform(value: string | null | undefined): string { return value?.match(/.{1,4}/g)?.join(' ') || ''; }
}
