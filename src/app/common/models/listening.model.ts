import { Level } from './learning-api.model';
export interface SentenceProgress { lastShadowedAt: string | null; dictationCorrect: number | null; dictationTotal: number | null; dictationAt: string | null; }
export interface LibraryLesson { id: string; title: string; level: Level; segments: number; practised: number; durationMs: number; lastPractisedAt: string | null; }
export interface ShadowingLibrary { levels: Level[]; lessons: LibraryLesson[]; resume: LibraryLesson | null; }
export interface LibrarySegment { id: string; position: number; startMs: number; endMs: number; text: string; focusNote: string | null; progress: SentenceProgress | null; }
export interface LibraryDetail { id: string; title: string; objective: string; level: Level; parts: { questionVersionId: string; locale: string; audioUrl: string; sourceCredit: string; segments: LibrarySegment[] }[]; }
export interface ListeningSetSummary { id: string; title: string; locale: string; voiceName: string | null; playbackRate: number; createdAt: string; sentences: number; practised: number; lastPractisedAt: string | null; }
export interface ListeningSetPage { items: ListeningSetSummary[]; page: number; size: number; totalElements: number; maxSets: number; }
export interface ListeningSet { id: string; title: string; locale: string; voiceName: string | null; playbackRate: number; createdAt: string; sentences: { id: string; position: number; text: string; progress: SentenceProgress | null }[]; }
export interface NewListeningSet { requestId: string; title: string; locale: string; voiceName: string | null; playbackRate: number; sentences: string[]; }
export type SentenceRef = { segmentId: string } | { sentenceId: string };
export interface SpeechCapabilities { assessmentEnabled: boolean; provider: string | null; region: string | null; noticeVersion: number; consented: boolean; maxDurationSeconds: number; maxBytes: number; retentionDays: number; maxStoredMb: number; }
