import { Component, OnInit } from '@angular/core';
import { formatDate } from '@angular/common';
import { Area, DueSummary, Level, Recommendation, ReviewSession } from '../../common/models/learning-api.model';
import { LearnerSession } from '../../core/auth/learner-session.service';
import { LearningManagement } from '../../data/management/learning-management';
import { ReviewManagement } from '../../data/management/review-management';
import { AccountManagement } from '../../data/management/account-management';
import { optionalResource } from '../../data/services/learner/api-client.service';
import { UI } from '../../lib/components/learner/shared-ui';
import { PageController } from '../../lib/components/learner/page-controller';
import { AREAS, LABELS, lessonTitle } from '../../lib/pipes/learner-label.pipe';
interface SkillRow {
    value: Area;
    label: string;
    description: string;
    level: Level | null;
    lessons: number;
    completed: number;
    /** A level that has lessons when the learner's own level has none. */
    alternative: Level | null;
}
/** One suggestion with the reason it was chosen. */
export interface Suggestion {
    title: string;
    reason: string;
    action: string;
    link: (string | number)[];
    query?: Record<string, number>;
    progress?: { value: number; max: number };
}
const REVIEW_BATCH = 20;
export function suggestion(item: Recommendation): Suggestion {
    const title = lessonTitle(item.lessonTitle);
    const skill = item.area ? LABELS[item.area] : '';
    switch (item.kind) {
        case 'REVIEW': {
            const due = item.dueItems || 0;
            const minutes = Math.max(1, Math.round(Math.min(due, REVIEW_BATCH) / 2));
            return { title: `Ôn ${due} mục đến hạn`, reason: `Đây là những câu bạn từng làm sai. ${due > REVIEW_BATCH ? `Mỗi lượt ${REVIEW_BATCH} câu, khoảng` : 'Mất khoảng'} ${minutes} phút.`, action: 'Ôn ngay', link: ['/review'], query: { start: 1 } };
        }
        case 'CONTINUE':
            return { title, reason: `Bài ${skill} ${item.level} bạn đang làm dở, đã xong ${item.answeredQuestions}/${item.totalQuestions} câu.`, action: 'Làm tiếp', link: ['/learn/attempts', item.attemptId!], progress: { value: item.answeredQuestions || 0, max: item.totalQuestions || 1 } };
        case 'PRACTISE_AGAIN':
            return { title, reason: `Bạn mới đúng ${item.correctAnswers}/${item.gradedAnswers} câu ở chủ đề ${skill} “${lessonTitle(item.topicTitle)}”, nên luyện thêm.`, action: 'Luyện thêm', link: ['/learn/lessons', item.lessonId!] };
        case 'NEXT':
            return { title, reason: item.lastPractisedAt ? `Bài ${skill} mới. Lần gần nhất bạn luyện ${skill} là ngày ${formatDate(item.lastPractisedAt, 'dd/MM', 'en-US')}.` : `Bạn chưa luyện ${skill} lần nào.`, action: 'Xem bài', link: ['/learn/lessons', item.lessonId!] };
    }
}
@Component({ standalone: true, imports: [...UI], templateUrl: './today.component.html' })
export class TodayComponent extends PageController implements OnInit {
    summary?: DueSummary;
    /** The one thing worth doing first; everything else is listed below it. */
    main?: Suggestion;
    others: Suggestion[] = [];
    skills: SkillRow[] = [];
    subtitle = '';
    constructor(public session: LearnerSession, private learning: LearningManagement, private reviews: ReviewManagement, private accounts: AccountManagement) { super(); }
    ngOnInit() { void this.load(); }
    load() {
        return this.loadTask(async () => {
            const [account, recommendations, summary, review, overview] = await Promise.all([this.accounts.profile(), this.learning.recommendations(), this.reviews.summary(), optionalResource(this.reviews.resume()), this.learning.overview()]);
            this.session.account = account;
            this.summary = summary;
            // An open review session already covers the items that are due.
            const items = recommendations.items.filter(item => !review || item.kind !== 'REVIEW').map(suggestion);
            [this.main, ...this.others] = review ? [this.openReview(review), ...items] : items;
            this.subtitle = summary.dueItems ? `${summary.dueItems} mục cần ôn.` : 'Không có mục nào đến hạn ôn.';
            this.skills = AREAS.map(area => {
                const level = account.effectiveLevels[area.value] || account.defaultLevel;
                const levels = overview.levels.filter(item => item.area === area.value);
                const own = levels.find(item => item.level === level);
                return { ...area, level, lessons: own?.lessons || 0, completed: own?.completedLessons || 0, alternative: own ? null : levels[0]?.level || null };
            });
        });
    }
    private openReview(review: ReviewSession): Suggestion {
        return { title: 'Lượt ôn đang làm dở', reason: `Bạn đã trả lời ${review.answeredCount}/${review.totalCount} câu.`, action: 'Ôn tiếp', link: ['/review/sessions', review.id], progress: { value: review.answeredCount, max: review.totalCount } };
    }
}
