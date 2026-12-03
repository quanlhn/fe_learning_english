import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { TelegramLink, TelegramSchedule, TelegramSettings, Weekday } from '../../common/models/learning-api.model';
import { TelegramManagement } from '../../data/management/telegram-management';
import { LearnerSession } from '../../core/auth/learner-session.service';
import { UI } from '../../lib/components/learner/shared-ui';
import { PageController } from '../../lib/components/learner/page-controller';
import { AREAS, LEVELS } from '../../lib/pipes/learner-label.pipe';
export function scheduleValid(s: TelegramSchedule): boolean {
    if (!s.daysOfWeek.length || ![1, 3, 4, 5].includes(s.questionCount) || !/^([01]\d|2[0-3]):[0-5]\d(:00)?$/.test(s.time))
        return false;
    try {
        new Intl.DateTimeFormat('vi', { timeZone: s.timezone });
    }
    catch {
        return false;
    }
    return s.timezone.length <= 80;
}
@Component({ standalone: true, imports: [...UI], templateUrl: './telegram.component.html' })
export class TelegramComponent extends PageController implements OnInit, OnDestroy {
    private readonly session = inject(LearnerSession);
    settings?: TelegramSettings;
    challenge?: TelegramLink;
    linkExpired = false;
    confirmDisconnect = false;
    readonly areas = AREAS;
    readonly levels = LEVELS;
    readonly counts = [1, 3, 4, 5];
    days: {
        value: Weekday;
        selected: boolean;
    }[] = (['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY'] as Weekday[]).map(value => ({ value, selected: false }));
    schedule: TelegramSchedule = { daysOfWeek: ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY'], time: '20:30', timezone: 'Asia/Ho_Chi_Minh', area: 'VOCABULARY', level: this.session.account?.defaultLevel || 'B1', purpose: 'NEW_LEARNING', questionCount: 1, enabled: true };
    valid = true;
    private timer?: ReturnType<typeof setTimeout>;
    private disposed = false;
    constructor(private api: TelegramManagement) { super(); }
    ngOnInit() { void this.load(); }
    load() { return this.loadTask(async () => { const settings = await this.api.settings(); if (this.disposed)
        return; this.settings = settings; if (settings.schedule)
        this.schedule = { ...structuredClone(settings.schedule), time: settings.schedule.time.slice(0, 5) }; this.syncDays(); }); }
    private syncDays() { this.days = this.days.map(day => ({ ...day, selected: this.schedule.daysOfWeek.includes(day.value) })); this.changed(); }
    changed() { this.valid = scheduleValid(this.schedule); }
    toggleDay(value: Weekday, selected: boolean) { this.days = this.days.map(day => day.value === value ? { ...day, selected } : day); this.schedule.daysOfWeek = this.days.filter(day => day.selected).map(day => day.value); this.changed(); }
    link() {
        return this.action(async () => {
            const challenge = await this.api.link();
            const url = new URL(challenge.deepLink);
            if (url.protocol !== 'https:' || url.hostname !== 't.me')
                throw new Error('Invalid Telegram link');
            this.challenge = challenge;
            this.linkExpired = false;
            this.pollLink();
        });
    }
    private pollLink() {
        clearTimeout(this.timer);
        this.timer = setTimeout(async () => {
            if (this.disposed || !this.challenge)
                return;
            if (Date.parse(this.challenge.expiresAt) <= Date.now()) {
                this.linkExpired = true;
                this.challenge = undefined;
                return;
            }
            try {
                const settings = await this.api.settings();
                if (this.disposed)
                    return;
                this.settings = settings;
                if (settings.linked) {
                    this.challenge = undefined;
                    this.notice = 'Đã liên kết Telegram thành công.';
                    return;
                }
            }
            catch { /* Manual refresh remains available; do not discard the issued link. */ }
            if (!this.disposed)
                this.pollLink();
        }, 3000);
    }
    save() { if (!this.valid)
        return Promise.resolve(); return this.action(async () => { const value = { ...this.schedule, time: this.schedule.time.slice(0, 5) + ':00' }; this.settings = await this.api.save(value); this.notice = 'Đã lưu lịch Telegram.'; }); }
    pause() { return this.action(async () => { this.settings = await this.api.pause(); this.schedule.enabled = false; this.notice = 'Đã tạm dừng lịch gửi mới.'; }); }
    disconnect() { return this.action(async () => { await this.api.disconnect(); this.challenge = undefined; clearTimeout(this.timer); this.confirmDisconnect = false; this.settings = await this.api.settings(); this.notice = 'Đã ngắt liên kết. Lịch sử đã chấm vẫn được giữ.'; }); }
    ngOnDestroy() { this.disposed = true; clearTimeout(this.timer); }
}
