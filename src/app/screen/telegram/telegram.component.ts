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
const ZONES = [
    { value: 'Asia/Ho_Chi_Minh', label: 'Việt Nam (GMT+7)' },
    { value: 'Asia/Bangkok', label: 'Thái Lan (GMT+7)' },
    { value: 'Asia/Singapore', label: 'Singapore (GMT+8)' },
    { value: 'Asia/Taipei', label: 'Đài Loan (GMT+8)' },
    { value: 'Asia/Tokyo', label: 'Nhật Bản (GMT+9)' },
    { value: 'Asia/Seoul', label: 'Hàn Quốc (GMT+9)' },
    { value: 'Australia/Sydney', label: 'Úc, Sydney' },
    { value: 'Europe/London', label: 'Anh' },
    { value: 'Europe/Berlin', label: 'Đức' },
    { value: 'America/New_York', label: 'Mỹ, bờ Đông' },
    { value: 'America/Los_Angeles', label: 'Mỹ, bờ Tây' },
];
@Component({ standalone: true, imports: [...UI], templateUrl: './telegram.component.html' })
export class TelegramComponent extends PageController implements OnInit, OnDestroy {
    private readonly session = inject(LearnerSession);
    settings?: TelegramSettings;
    challenge?: TelegramLink;
    linkExpired = false;
    confirmDisconnect = false;
    readonly sample = '1=B\n2=made\n3=C';
    zones = ZONES;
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
        this.schedule = { ...structuredClone(settings.schedule), time: settings.schedule.time.slice(0, 5) }; this.syncZones(); this.syncDays(); }); }
    private syncDays() { this.days = this.days.map(day => ({ ...day, selected: this.schedule.daysOfWeek.includes(day.value) })); this.changed(); }
    /** Keep a stored or device time zone that is not in the short list. */
    private syncZones() { this.zones = [...ZONES, ...[...new Set([this.schedule.timezone, Intl.DateTimeFormat().resolvedOptions().timeZone])].filter(zone => zone && !ZONES.some(item => item.value === zone)).map(value => ({ value, label: value.replace(/_/g, ' ') }))]; }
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
                    this.notice = 'Đã liên kết Telegram. Giờ bạn có thể đặt lịch.';
                    return;
                }
            }
            catch { /* Manual refresh remains available; do not discard the issued link. */ }
            if (!this.disposed)
                this.pollLink();
        }, 3000);
    }
    save() { if (!this.valid)
        return Promise.resolve(); return this.action(async () => { const value = { ...this.schedule, time: this.schedule.time.slice(0, 5) + ':00' }; this.settings = await this.api.save(value); this.notice = 'Đã lưu lịch.'; }); }
    pause() { return this.action(async () => { this.settings = await this.api.pause(); this.schedule.enabled = false; this.notice = 'Đã tạm dừng gửi bài.'; }); }
    disconnect() { return this.action(async () => { await this.api.disconnect(); this.challenge = undefined; clearTimeout(this.timer); this.confirmDisconnect = false; this.settings = await this.api.settings(); this.notice = 'Đã ngắt liên kết. Kết quả cũ vẫn được giữ.'; }); }
    ngOnDestroy() { this.disposed = true; clearTimeout(this.timer); }
}
