/** Browser contracts from be_learning_english/docs/swagger.json. IDs are server-owned. */
export type Level = 'B1' | 'B2' | 'C1' | 'C2';
export type Area = 'VOCABULARY' | 'GRAMMAR' | 'PRONUNCIATION' | 'READING' | 'LISTENING';
export type QuestionType = 'WORD_ASSEMBLY' | 'SINGLE_CHOICE' | 'TEXT_INPUT' | 'SENTENCE_ORDER' | 'ERROR_CORRECTION' | 'READING_EVIDENCE' | 'SELF_RECORDING' | 'MATCHING';
export type AvatarKey = 'FOX' | 'OWL' | 'CAT' | 'BEAR' | 'FROG' | 'RABBIT' | 'PENGUIN' | 'WHALE';
export interface Account {
    id: string;
    email: string;
    defaultLevel: Level | null;
    areaLevels: Partial<Record<Area, Level>>;
    effectiveLevels: Partial<Record<Area, Level>>;
    levelConfigured: boolean;
    roles?: ('LEARNER' | 'ADMIN')[];
    /** Null or absent until the learner picks one of the built-in avatars. */
    avatar?: AvatarKey | null;
}
export interface Preferences {
    defaultLevel: Level;
    areaLevels: Partial<Record<Area, Level>>;
}
export interface LearningOptions {
    learningLevels: Level[];
    studyAreas: Area[];
}
export interface Authentication {
    account: Account;
    nextStep: string;
    accessToken: string;
    tokenType: string;
    expiresIn: number;
    expiresAt: string;
}
export interface Credentials {
    email: string;
    password: string;
}
export interface Problem {
    title?: string;
    detail?: string;
    status?: number;
    code?: string;
    errors?: {
        field: string;
        message: string;
    }[];
}
export interface Page<T> {
    items: T[];
    page: number;
    size: number;
    totalElements: number;
    totalPages?: number;
}
export interface Part {
    id: string;
    text: string;
}
export interface Prompt {
    instruction: string;
    text: string;
    context?: string | null;
    options: Part[];
    tiles: Part[];
    sentences: Part[];
    errorSegments: Part[];
    audioUrl?: string | null;
}
export interface Question {
    position: number;
    questionVersionId: string;
    type: QuestionType;
    prompt: Prompt;
}
export interface Answer {
    optionId?: string;
    text?: string;
    tileIds?: string[];
    segmentId?: string;
    evidenceId?: string;
    activityStatus?: 'COMPLETED' | 'SKIPPED';
}
export interface SubmitRequest {
    requestId: string;
    answer: Answer;
}
export interface Feedback {
    correctOptionIds: string[];
    acceptedText: string[];
    acceptedOrders: string[][];
    correctEvidenceIds: string[];
    errorSegmentId: string | null;
    explanation: string | null;
    example: string | null;
    transcript: string | null;
}
export interface Progress {
    status: 'IN_PROGRESS' | 'COMPLETED';
    answeredQuestions: number;
    totalQuestions: number;
    currentPosition: number | null;
}
export interface Lesson {
    id: string;
    title: string;
    objective: string;
    example: string;
    topicKey: string;
    area: Area;
    level: Level;
    questionCount: number;
    status: string;
    latestAttemptId: number | null;
    estimatedMinutes?: number | null;
    hasTheory?: boolean;
    topicTitle?: string | null;
    parentTopicTitle?: string | null;
}
export interface TheoryWord { term: string; ipa: string | null; meaning: string; partOfSpeech?: string; example?: string; }
export type LessonKind = 'WORD' | 'IDIOM' | 'COLLOCATION';
export interface VocabularyCategory { key: string; title: string; lessons: number; completedLessons: number; }
export interface VocabularyTopic extends VocabularyCategory { categories: VocabularyCategory[]; }
/** title is empty for lessons that belong to no topic group. */
export interface VocabularyGroup { title: string; topics: VocabularyTopic[]; }
export interface VocabularyOutline { kind: LessonKind; level: Level | null; levels: { level: Level; lessons: number }[]; groups: VocabularyGroup[]; }
export interface VocabularyFilter { kind: LessonKind; level?: Level; topic?: string; category?: string; q?: string; page?: number; }
export interface Theory {
    points: { title: string; body: string }[];
    examples: { english: string; vietnamese: string }[];
    pitfalls: { wrong: string; right: string; reason: string }[];
    words: TheoryWord[];
}
export interface LessonTheory {
    lessonId: string;
    theory: Theory | null;
    sources: { title: string; credit: string; url: string | null }[];
}
export interface LessonNote {
    lessonId: string;
    body: string;
    updatedAt: string | null;
}
export interface TopicProgress {
    key: string;
    title: string;
    lessons: number;
    completedLessons: number;
    inProgress: boolean;
    gradedAnswers: number;
    correctAnswers: number;
}
export interface TopicOutline {
    area: Area;
    selectedLevel: Level;
    topics: TopicProgress[];
}
/** Only the fields that explain this kind are filled in. */
export interface Recommendation {
    kind: 'CONTINUE' | 'REVIEW' | 'PRACTISE_AGAIN' | 'NEXT';
    area: Area | null;
    level: Level | null;
    lessonId: string | null;
    lessonTitle: string | null;
    topicTitle: string | null;
    attemptId: number | null;
    answeredQuestions: number | null;
    totalQuestions: number | null;
    gradedAnswers: number | null;
    correctAnswers: number | null;
    dueItems: number | null;
    lastPractisedAt: string | null;
}
export interface Catalog extends Page<Lesson> {
    area: Area;
    selectedLevel: Level;
    topics: {
        key: string;
        title: string;
    }[];
}
export interface Submission {
    requestId: string;
    attemptId: number;
    position: number;
    questionVersionId: string;
    answer: Answer;
    submittedAt: string;
    graded: boolean;
    correct: boolean | null;
    answerCorrect: boolean | null;
    evidenceCorrect: boolean | null;
    segmentCorrect: boolean | null;
    feedback: Feedback | null;
    reviewQueued: boolean;
    progress: Progress;
}
export interface LearningQuestion extends Question {
    submission: Submission | null;
}
export interface Attempt {
    id: number;
    lessonId: string;
    lessonTitle: string;
    area: Area;
    level: Level;
    startedAt: string;
    progress: Progress;
    currentQuestion: LearningQuestion | null;
    answers: Submission[];
}
export interface LevelOverview {
    area: Area;
    level: Level;
    lessons: number;
    completedLessons: number;
}
export interface LearningOverview {
    levels: LevelOverview[];
}
export interface AttemptSummary {
    id: number;
    lessonId: string;
    lessonTitle: string;
    area: Area;
    level: Level;
    startedAt: string;
    status: 'IN_PROGRESS' | 'COMPLETED';
    answeredQuestions: number;
    totalQuestions: number;
    gradedQuestions: number;
    correctAnswers: number;
}
export interface LessonResult {
    attemptId: number;
    lessonId: string;
    lessonTitle: string;
    totalQuestions: number;
    gradedQuestions: number;
    correctAnswers: number;
    mistakes: Submission[];
    activities: Submission[];
    answers: Submission[];
}
export interface DueSummary {
    totalItems: number;
    dueItems: number;
    nextDueAt: string | null;
    state: 'NO_HISTORY' | 'NOT_DUE' | 'DUE';
    serverTime: string;
}
export interface ReviewItem {
    id: string;
    knowledgeKey: string;
    knowledgeTitle: string;
    area: Area;
    level: Level;
    lessonId: string | null;
    dueAt: string;
    source: string;
    due: boolean;
    wrongCount: number;
    correctStreak: number;
}
export interface ReviewHistory {
    id: string;
    source: string;
    occurredAt: string;
    outcome: string;
    hintUsed: boolean;
    nextDueAt: string;
    answer: Answer;
    feedback: Feedback | null;
    lessonId: string | null;
    /** Null when that question version is no longer visible. */
    prompt?: Prompt | null;
}
export interface ReviewQuestion extends Question {
    reviewItemId: string;
    lessonId: string | null;
    hintAvailable: boolean;
    hintUsed: boolean;
    hint: string | null;
}
export interface ReviewResponse {
    requestId: string;
    sessionId: number;
    position: number;
    reviewItemId: string;
    lessonId: string | null;
    answer: Answer;
    submittedAt: string;
    correct: boolean;
    hintUsed: boolean;
    outcome: string;
    feedback: Feedback;
    nextDueAt: string;
    answeredCount: number;
    sessionStatus: string;
}
export interface ReviewSession {
    id: number;
    startedAt: string;
    totalCount: number;
    answeredCount: number;
    status: string;
    currentQuestion: ReviewQuestion | null;
    answers: ReviewResponse[];
}
export interface ReviewResult {
    sessionId: number;
    reviewedItems: number;
    independentCorrect: number;
    assistedCorrect: number;
    wrong: number;
    answers: ReviewResponse[];
    prompts?: { position: number; prompt: Prompt | null }[];
}
export interface MatchConfig {
    area: Area;
    level: Level;
    questionCount: number;
    secondsPerQuestion: number;
    maxPlayers: number;
}
export interface Player {
    playerId: string;
    displayName: string;
    ready: boolean;
    host: boolean;
}
export interface Receipt {
    requestId: string;
    roomId: string;
    position: number;
    acceptedAt: string;
    submitted: boolean;
}
export interface Room {
    id: string;
    code: string;
    status: 'WAITING' | 'RUNNING' | 'FINISHED';
    config: MatchConfig;
    players: Player[];
    selfPlayerId: string;
    host: boolean;
    serverTime: string;
    questionOpenedAt: string | null;
    deadline: string | null;
    currentQuestion: Question | null;
    ownSubmission: Receipt | null;
    /** How many players answered the current question. */
    answeredPlayers?: number | null;
}
export interface LeaderboardRow {
    rank: number;
    displayName: string;
    score: number;
    correctAnswers: number;
    correctTimeMillis: number;
}
export interface Leaderboard {
    roomId: string;
    leaderboard: LeaderboardRow[];
}
export interface MatchMistake extends Question {
    status: string;
    answer: Answer | null;
    feedback: Feedback;
}
export interface MyMatchResult {
    roomId: string;
    rank: number;
    score: number;
    correctTimeMillis: number;
    mistakes: MatchMistake[];
}
export type Weekday = 'MONDAY' | 'TUESDAY' | 'WEDNESDAY' | 'THURSDAY' | 'FRIDAY' | 'SATURDAY' | 'SUNDAY';
export interface TelegramSchedule {
    daysOfWeek: Weekday[];
    /** First of times; the only one a server without several times a day knows. */
    time: string;
    times?: string[];
    timezone: string;
    area: Area;
    level: Level;
    purpose: 'NEW_LEARNING' | 'REVIEW';
    questionCount: number;
    enabled: boolean;
    /** Minutes until one reminder about unanswered questions; null turns it off. */
    reminderMinutes?: number | null;
    /** Hours without lessons or reminders, may cross midnight; null turns them off. */
    quietFrom?: string | null;
    quietTo?: string | null;
    nextRunAt?: string | null;
}
export interface TelegramSettings {
    available: boolean;
    linked: boolean;
    botUsername: string | null;
    telegramUsername: string | null;
    linkedAt: string | null;
    schedule: TelegramSchedule | null;
}
export interface TelegramLink {
    deepLink: string;
    expiresAt: string;
}
export interface TelegramStatistics {
    timezone: string;
    gradedDeliveries: number;
    answeredQuestions: number;
    correctAnswers: number;
    currentStreakDays: number;
    longestStreakDays: number;
    practisedToday: boolean;
    lastSevenDays: {
        date: string;
        questions: number;
        correct: number;
    }[];
}
export interface TelegramAnswer {
    position: number;
    questionVersionId: string;
    answer: Answer;
    correct: boolean;
    feedback: Feedback;
    expectedAnswer: string;
    nextDueAt: string | null;
}
export interface TelegramDelivery {
    id: string;
    purpose: string;
    status: string;
    reason: string | null;
    scheduledAt: string;
    createdAt: string;
    gradedAt: string | null;
    result: {
        totalQuestions: number;
        correctAnswers: number;
        submittedAt: string;
        answers: TelegramAnswer[];
    } | null;
}
