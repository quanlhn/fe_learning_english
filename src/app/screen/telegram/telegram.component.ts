import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { TelegramLink, TelegramSchedule, TelegramSettings, TelegramStatistics, Weekday } from '../../common/models/learning-api.model';
import { TelegramManagement } from '../../data/management/telegram-management';
import { errorMessage, isMissing } from '../../data/services/learner/api-client.service';
import { LearnerSession } from '../../core/auth/learner-session.service';
import { UI } from '../../lib/components/learner/shared-ui';
import { PageController } from '../../lib/components/learner/page-controller';
import { AREAS, LEVELS } from '../../lib/pipes/learner-label.pipe';
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;
export const MAX_TIMES = 6;
/** The form edits times as HH:mm. */
export type ScheduleForm = TelegramSchedule & { times: string[] };
/** From the start up to but not including the end, same rule as the server. */
function quiet(time: string, from: string, to: string): boolean { return from < to ? time >= from && time < to : time >= from || time < to; }
/** What to fix before saving; empty when the schedule can be saved. */
export function scheduleProblem(s: ScheduleForm): string {
    if (!s.daysOfWeek.length)
        return 'Hãy chọn ít nhất một ngày.';
    if (!s.times.length || s.times.length > MAX_TIMES || !s.times.every(time => TIME.test(time)))
        return 'Hãy nhập đủ giờ gửi, hoặc bỏ giờ để trống.';
    if (new Set(s.times).size < s.times.length)
        return 'Có hai giờ gửi trùng nhau.';
    if (s.quietFrom != null || s.quietTo != null) {
        const from = s.quietFrom || '', to = s.quietTo || '';
        if (!TIME.test(from) || !TIME.test(to))
            return 'Hãy nhập giờ bắt đầu và kết thúc của giờ yên lặng.';
        if (from === to)
            return 'Giờ yên lặng phải bắt đầu và kết thúc khác nhau.';
        const inside = s.times.filter(time => quiet(time, from, to));
        if (inside.length)
            return `Giờ gửi ${inside.join(', ')} nằm trong giờ yên lặng. Hãy đổi một trong hai.`;
    }
    try {
        new Intl.DateTimeFormat('vi', { timeZone: s.timezone });
    }
    catch {
        return 'Múi giờ không hợp lệ.';
    }
    return s.timezone.length <= 80 && Number.isInteger(s.questionCount) && s.questionCount >= 1 && s.questionCount <= 10 ? '' : 'Lịch chưa hợp lệ.';
}
const short = (time?: string | null) => time ? time.slice(0, 5) : null;
function durationLabel(minutes: number): string { const hours = Math.floor(minutes / 60), rest = minutes % 60; return [hours && `${hours} giờ`, rest && `${rest} phút`].filter(Boolean).join(' '); }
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
/** Same commands and meaning as the bot's /help message. */
const COMMANDS = [
    { command: '/hoc', description: 'Lấy đề mới ngay, kể cả khi lịch đang tạm dừng. Chọn thêm được, ví dụ /hoc ngữ pháp C1 3.' },
    { command: '/on', description: 'Ôn các mục đến hạn.' },
    { command: '/de', description: 'Gửi lại câu chưa trả lời.' },
    { command: '/thongke', description: 'Xem kết quả và chuỗi ngày học.' },
    { command: '/lich', description: 'Xem lịch gửi bài.' },
    { command: '/tamdung', description: 'Tạm dừng lịch.' },
    { command: '/tieptuc', description: 'Bật lại lịch.' },
    { command: '/help', description: 'Xem hướng dẫn trong bot.' },
];
@Component({ standalone: true, imports: [...UI], templateUrl: './telegram.component.html' })
export class TelegramComponent extends PageController implements OnInit, OnDestroy {
    private readonly session = inject(LearnerSession);
    settings?: TelegramSettings;
    statistics?: TelegramStatistics;
    statisticsError = '';
    botLink = '';
    readonly commands = COMMANDS;
    challenge?: TelegramLink;
    linkExpired = false;
    confirmDisconnect = false;
    readonly sample = '1=B\n2=made\n3=C';
    zones = ZONES;
    readonly areas = AREAS;
    readonly levels = LEVELS;
    readonly counts = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    readonly maxTimes = MAX_TIMES;
    reminders = [30, 60, 120, 180, 240, 360, 720].map(value => ({ value, label: 'Sau ' + durationLabel(value) }));
    days: {
        value: Weekday;
        selected: boolean;
    }[] = (['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY'] as Weekday[]).map(value => ({ value, selected: false }));
    schedule: ScheduleForm = { daysOfWeek: ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY'], time: '20:30', times: ['20:30'], timezone: 'Asia/Ho_Chi_Minh', area: 'VOCABULARY', level: this.session.account?.defaultLevel || 'B1', purpose: 'NEW_LEARNING', questionCount: 1, enabled: true, reminderMinutes: null, quietFrom: null, quietTo: null };
    problem = '';
    get valid(): boolean { return !this.problem; }
    /** The bot cannot send the private recordings these two skills need. */
    get webOnly(): boolean { return this.schedule.area === 'LISTENING' || this.schedule.area === 'PRONUNCIATION'; }
    private timer?: ReturnType<typeof setTimeout>;
    private disposed = false;
    constructor(private api: TelegramManagement) { super(); }
    ngOnInit() { void this.load(); void this.loadStatistics(); }
    load() { return this.loadTask(async () => { const settings = await this.api.settings(); if (this.disposed)
        return; this.show(settings); if (settings.schedule)
        this.edit(settings.schedule); this.syncZones(); this.syncDays(); }); }
    /** A server without the newer options sends only time. */
    private edit(saved: TelegramSchedule) {
        const times = (saved.times?.length ? saved.times : [saved.time]).map(time => time.slice(0, 5));
        this.schedule = { ...structuredClone(saved), time: times[0], times, reminderMinutes: saved.reminderMinutes ?? null, quietFrom: short(saved.quietFrom), quietTo: short(saved.quietTo) };
        const reminder = this.schedule.reminderMinutes;
        if (reminder && !this.reminders.some(item => item.value === reminder))
            this.reminders = [...this.reminders, { value: reminder, label: 'Sau ' + durationLabel(reminder) }].sort((a, b) => a.value - b.value);
    }
    private show(settings: TelegramSettings) { this.settings = settings; this.botLink = /^\w{5,32}$/.test(settings.botUsername || '') ? 'https://t.me/' + settings.botUsername : ''; }
    /** Kept apart from the form: the page still works with a server that has no statistics yet. */
    async loadStatistics() {
        this.statisticsError = '';
        try { this.statistics = await this.api.statistics(); }
        catch (error) { this.statisticsError = isMissing(error) ? '' : errorMessage(error); }
    }
    private syncDays() { this.days = this.days.map(day => ({ ...day, selected: this.schedule.daysOfWeek.includes(day.value) })); this.changed(); }
    /** Keep a stored or device time zone that is not in the short list. */
    private syncZones() { this.zones = [...ZONES, ...[...new Set([this.schedule.timezone, Intl.DateTimeFormat().resolvedOptions().timeZone])].filter(zone => zone && !ZONES.some(item => item.value === zone)).map(value => ({ value, label: value.replace(/_/g, ' ') }))]; }
    changed() { this.problem = scheduleProblem(this.schedule); }
    setTime(index: number, value: string) { this.schedule.times = this.schedule.times.map((time, i) => i === index ? value : time); this.changed(); }
    /** Offers the first usual study time that is still free. */
    addTime() {
        const { times, quietFrom, quietTo } = this.schedule;
        const free = ['07:00', '12:30', '20:30', '17:30', '10:00', '15:00', '08:30'].find(time => !times.includes(time) && !(quietFrom && quietTo && quiet(time, quietFrom, quietTo)));
        this.schedule.times = [...times, free ?? ''];
        this.changed();
    }
    removeTime(index: number) { this.schedule.times = this.schedule.times.filter((_, i) => i !== index); this.changed(); }
    toggleQuiet(on: boolean) { this.schedule.quietFrom = on ? '22:00' : null; this.schedule.quietTo = on ? '06:30' : null; this.changed(); }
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
                this.show(settings);
                if (settings.linked) {
                    this.challenge = undefined;
                    this.notice = 'Đã liên kết Telegram. Giờ bạn có thể đặt lịch, hoặc gõ /hoc trong bot để học ngay.';
                    return;
                }
            }
            catch { /* Manual refresh remains available; do not discard the issued link. */ }
            if (!this.disposed)
                this.pollLink();
        }, 3000);
    }
    save() { if (!this.valid)
        return Promise.resolve(); return this.action(async () => { const times = [...this.schedule.times].sort(); this.schedule.times = times; this.show(await this.api.save({ ...this.schedule, time: times[0], times })); this.notice = 'Đã lưu lịch.'; }); }
    pause() { return this.action(async () => { this.show(await this.api.pause()); this.schedule.enabled = false; this.notice = 'Đã tạm dừng gửi bài.'; }); }
    disconnect() { return this.action(async () => { await this.api.disconnect(); this.challenge = undefined; clearTimeout(this.timer); this.confirmDisconnect = false; this.show(await this.api.settings()); this.notice = 'Đã ngắt liên kết. Kết quả cũ vẫn được giữ.'; }); }
    ngOnDestroy() { this.disposed = true; clearTimeout(this.timer); }
}
