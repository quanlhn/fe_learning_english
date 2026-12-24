import { Area, Level, Part, Prompt, QuestionType, Answer } from './learning-api.model';
export interface AdminTemplate { key: string; area: Area; type: QuestionType; title: string; instruction: string; help: string; }
export interface AdminRules { acceptedText: string[]; correctOptionIds: string[]; acceptedOrders: string[][]; correctEvidenceIds: string[]; errorSegmentId: string | null; caseSensitive: boolean; ignoreTerminalPunctuation: boolean; }
export interface AdminDefinition { type: QuestionType; prompt: Prompt; rules: AdminRules | null; explanation: string | null; example: string | null; transcript: string | null; hint: string | null; }
export interface AdminSegment { startMs: number; endMs: number; text: string; focusNote: string | null; }
export interface AdminContent { area: Area; level: Level; templateKey: string; title: string; knowledgeKey: string; knowledgeTitle: string; definition: AdminDefinition; mediaId: string | null; locale: string; segments: AdminSegment[]; vocabularySenseId: string | null; }
export type DraftStatus = 'DRAFT' | 'PENDING_REVIEW' | 'APPROVED' | 'REJECTED';
export interface AdminDraft { id: string; questionKey: string; status: DraftStatus; version: number; content: AdminContent; createdBy: string; updatedBy: string; createdAt: string; updatedAt: string; reviewNote: string | null; reviewedBy: string | null; reviewedAt: string | null; publishedVersionId: string | null; }
export interface AdminPage<T> { items: T[]; page: number; size: number; totalElements: number; }
export interface AdminEvent { id: string; actorId: string; action: string; version: number; note: string | null; createdAt: string; }
export interface VocabularyWord { senseId: string; entryId: string; term: string; meaning: string; partOfSpeech: string; ipa: string; reviewStatus: string; }
export interface AdminMedia { id: string; title: string; sourceCredit: string; durationMs: number; sizeBytes: number; }
export interface AdminLessonContent { title: string; objective: string; area: Area; level: Level; topicKey: string; topicTitle: string; questionIds: string[]; }
export interface AdminLesson { id: string; version: number; status: 'DRAFT' | 'PUBLISHED'; content: AdminLessonContent; publishedLessonId: string | null; updatedAt: string; }
/** code is null on success. */
export interface AdminBulkItem { id: string; title: string | null; success: boolean; code: string | null; }
export interface AdminBulkResult { succeeded: number; failed: number; items: AdminBulkItem[]; }
export type SourceKind = 'WORD' | 'AUDIO' | 'TEXT';
export interface AdminUsedSource { kind: SourceKind; key: string; title: string; credit: string | null; url: string | null; lessonId: string; lessonTitle: string; area: Area; level: Level; usedAt: string; }
export const SOURCE_LABELS: Record<SourceKind, string> = { WORD: 'Từ', AUDIO: 'Bài nghe', TEXT: 'Bài đọc' };
export interface AdminPreview { definition: AdminDefinition; grade: { graded: boolean; correct: boolean | null } | null; }
export const DRAFT_LABELS: Record<DraftStatus, string> = { DRAFT: 'Nháp', PENDING_REVIEW: 'Chờ duyệt', APPROVED: 'Đã duyệt', REJECTED: 'Cần chỉnh sửa' };
