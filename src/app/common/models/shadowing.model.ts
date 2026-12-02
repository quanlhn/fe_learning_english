export type ShadowingMode = 'LISTEN_REPEAT' | 'SHADOWING';
export interface ShadowingSegment { id: string; position: number; startMs: number; endMs: number; text: string; focusNote: string | null; }
export interface ShadowingExercise {
    questionVersionId: string; text: string; locale: string; audioUrl: string; sourceCredit: string;
    segments: ShadowingSegment[]; assessmentEnabled: boolean; maxDurationSeconds: number; maxBytes: number; retentionDays: number;
}
export interface SpeechWord { word: string; accuracy: number | null; errorType: string; offsetMs: number; durationMs: number; phonemes: { phoneme: string; accuracy: number | null }[]; }
export interface SpeechScores { overall: number | null; accuracy: number | null; fluency: number | null; completeness: number | null; prosody: number | null; recognizedText: string; words: SpeechWord[]; }
export interface SpeechAssessment { id: string; takeId: string; status: 'QUEUED' | 'PROCESSING' | 'SUCCEEDED' | 'FAILED' | 'CANCELLED'; errorCode: string | null; scores: SpeechScores | null; updatedAt: string; }
export interface ShadowingTake {
    id: string; attemptId: number; questionPosition: number; questionVersionId: string; segmentId: string; referenceText: string;
    mode: ShadowingMode; playbackRate: number; durationMs: number; createdAt: string; expiresAt: string; available: boolean; assessment: SpeechAssessment | null;
}
export interface ShadowingTakePage { items: ShadowingTake[]; page: number; size: number; totalElements: number; assessmentEnabled?: boolean; }
export interface RecordingUpload { attemptId: string; position: number; segmentId: string; requestId: string; mode: ShadowingMode; playbackRate: number; audio: Blob; }
