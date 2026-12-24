import { Component, OnInit } from '@angular/core';
import { AttemptSummary, Page, TelegramDelivery } from '../../common/models/learning-api.model';
import { LearningManagement } from '../../data/management/learning-management';
import { TelegramManagement } from '../../data/management/telegram-management';
import { errorMessage } from '../../data/services/learner/api-client.service';
import { UI } from '../../lib/components/learner/shared-ui';
import { PageController } from '../../lib/components/learner/page-controller';
const WEEK = 7 * 24 * 60 * 60 * 1000;
@Component({ standalone: true, imports: [...UI], templateUrl: './history.component.html' })
export class HistoryComponent extends PageController implements OnInit {
    attempts?: Page<AttemptSummary>;
    week = '';
    deliveries?: Page<TelegramDelivery>;
    deliveryError = '';
    constructor(private learning: LearningManagement, private telegram: TelegramManagement) { super(); }
    ngOnInit() { void this.load(); void this.loadWeek(); void this.loadDeliveries(); }
    load(page = 0) { return this.loadTask(async () => { this.attempts = await this.learning.history(page); }); }
    private async loadWeek() {
        try {
            const recent = await this.learning.history(0, 50);
            const items = recent.items.filter(item => Date.now() - Date.parse(item.startedAt) < WEEK);
            // Only state a total when every attempt of the week is on this page.
            if (!items.length || (items.length === recent.items.length && recent.totalElements > items.length)) return;
            const sum = (pick: (item: AttemptSummary) => number) => items.reduce((total, item) => total + pick(item), 0);
            this.week = `7 ngày qua: ${items.length} lượt làm bài, trả lời ${sum(item => item.answeredQuestions)} câu, đúng ${sum(item => item.correctAnswers)} câu.`;
        }
        catch { /* The list below reports connection problems. */ }
    }
    async loadDeliveries(page = 0) {
        this.deliveryError = '';
        try { this.deliveries = await this.telegram.history(page); }
        catch (error) { this.deliveryError = errorMessage(error); }
    }
}
