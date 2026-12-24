import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TelegramSettings, TelegramStatistics, Weekday } from '../../common/models/learning-api.model';
import { TelegramManagement } from '../../data/management/telegram-management';
import { ApiFailure } from '../../data/services/learner/api-client.service';
import { ScheduleForm, scheduleProblem, TelegramComponent } from './telegram.component';
describe('Telegram page', () => {
    const settings: TelegramSettings = { available: true, linked: true, botUsername: 'learn_test_bot', telegramUsername: 'mai', linkedAt: '2030-01-01T00:00:00Z', schedule: null };
    const day = (date: string, questions: number, correct: number) => ({ date, questions, correct });
    const statistics: TelegramStatistics = { timezone: 'Asia/Ho_Chi_Minh', gradedDeliveries: 2, answeredQuestions: 6, correctAnswers: 4, currentStreakDays: 3, longestStreakDays: 5, practisedToday: false, lastSevenDays: [day('2030-01-01', 0, 0), day('2030-01-02', 6, 4)] };
    const compact = (text: string) => text.replace(/\s+/g, '');
    let api: jasmine.SpyObj<TelegramManagement>;
    let fixture: ComponentFixture<TelegramComponent>;
    async function open(): Promise<HTMLElement> {
        fixture = TestBed.createComponent(TelegramComponent);
        fixture.detectChanges();
        await fixture.whenStable();
        fixture.detectChanges();
        return fixture.nativeElement;
    }
    beforeEach(() => {
        api = jasmine.createSpyObj<TelegramManagement>('TelegramManagement', ['settings', 'statistics', 'save', 'pause', 'disconnect', 'link']);
        api.settings.and.resolveTo(settings);
        api.statistics.and.resolveTo(statistics);
        TestBed.configureTestingModule({ providers: [provideRouter([]), { provide: TelegramManagement, useValue: api }] });
    });
    it('shows how to answer, every bot command and the statistics', async () => {
        const page = await open();
        const text = compact(page.textContent!);
        for (const command of ['/hoc', '/on', '/de', '/thongke', '/lich', '/tamdung', '/tieptuc', '/help'])
            expect([...page.querySelectorAll('.command-list code')].some(item => item.textContent === command)).withContext(command).toBeTrue();
        expect(text).toContain(compact('Không cần Reply'));
        expect(text).toContain(compact('Chuỗi ngày học 3 ngày'));
        expect(text).toContain(compact('Câu đúng 4/6'));
        expect(text).toContain(compact('Làm một đề để giữ chuỗi'));
        expect(text).toContain(compact('01/01 Không làm'));
        expect(page.querySelector<HTMLAnchorElement>('a[href^="https://t.me/"]')!.href).toBe('https://t.me/learn_test_bot');
    });
    it('warns about web-only skills without blocking the schedule', async () => {
        api.settings.and.resolveTo({ ...settings, schedule: { daysOfWeek: ['MONDAY'], time: '20:30:00', timezone: 'Asia/Ho_Chi_Minh', area: 'LISTENING', level: 'B2', purpose: 'NEW_LEARNING', questionCount: 3, enabled: true } });
        api.save.and.resolveTo(settings);
        const page = await open();
        expect(page.querySelector('form .alert-warning')?.textContent).toContain('chỉ học được trên web');
        expect(page.querySelector<HTMLButtonElement>('form .btn-primary')!.disabled).toBeFalse();
        await fixture.componentInstance.save();
        expect(api.save).toHaveBeenCalled();
        fixture.componentInstance.schedule.area = 'GRAMMAR';
        fixture.detectChanges();
        expect(page.querySelector('form .alert-warning')).toBeNull();
    });
    it('invites a new learner instead of showing zeros', async () => {
        api.statistics.and.resolveTo({ ...statistics, gradedDeliveries: 0 });
        const page = await open();
        expect(page.textContent).toContain('Chưa có đề nào được chấm');
        expect(page.querySelector('.metric-row')).toBeNull();
    });
    it('keeps the schedule usable when statistics are missing or fail', async () => {
        api.statistics.and.rejectWith(new ApiFailure(404, { title: 'Không tìm thấy.' }));
        let page = await open();
        expect(page.querySelector('.alert-danger')).toBeNull();
        expect(page.querySelector('#telegram-time-0')).not.toBeNull();
        api.statistics.and.rejectWith(new ApiFailure(500, { title: 'Máy chủ lỗi.' }));
        page = await open();
        expect(page.querySelector('.alert-danger')?.textContent).toContain('Thử lại');
        expect(page.querySelector('#telegram-time-0')).not.toBeNull();
    });
    const saved = { daysOfWeek: ['MONDAY'] as Weekday[], time: '07:00:00', times: ['07:00:00', '20:30:00'], timezone: 'Asia/Ho_Chi_Minh', area: 'GRAMMAR' as const, level: 'B2' as const, purpose: 'REVIEW' as const, questionCount: 7, enabled: true, reminderMinutes: 90, quietFrom: '22:00:00', quietTo: '06:30:00' };
    it('shows and saves several times, the reminder and quiet hours', async () => {
        api.settings.and.resolveTo({ ...settings, schedule: saved });
        api.save.and.resolveTo(settings);
        const page = await open();
        const values = (selector: string) => [...page.querySelectorAll<HTMLInputElement>(selector)].map(input => input.value);
        expect(values('.time-list input')).toEqual(['07:00', '20:30']);
        expect(page.querySelector<HTMLSelectElement>('#telegram-reminder')!.selectedOptions[0].textContent).toContain('1 giờ 30 phút');
        expect(page.querySelector<HTMLSelectElement>('#telegram-count')!.selectedOptions[0].textContent).toContain('7 câu');
        expect([...values('#telegram-quiet-from'), ...values('#telegram-quiet-to')]).toEqual(['22:00', '06:30']);
        page.querySelector<HTMLButtonElement>('.time-list li:last-child button')!.click();
        fixture.componentInstance.setTime(2, '06:45');
        await fixture.componentInstance.save();
        expect(api.save).toHaveBeenCalledWith(jasmine.objectContaining({ time: '06:45', times: ['06:45', '07:00', '20:30'], reminderMinutes: 90, quietFrom: '22:00', quietTo: '06:30' }));
    });
    it('reads a schedule from a server that knows one time only', async () => {
        const { times, reminderMinutes, quietFrom, quietTo, ...old } = saved;
        api.settings.and.resolveTo({ ...settings, schedule: old });
        const page = await open();
        expect([...page.querySelectorAll<HTMLInputElement>('.time-list input')].map(input => input.value)).toEqual(['07:00']);
        expect(page.querySelector('#telegram-quiet-from')).toBeNull();
        expect(fixture.componentInstance.valid).toBeTrue();
    });
    it('explains what blocks saving', () => {
        const problem = (change: Partial<ScheduleForm>) => scheduleProblem({ ...saved, times: ['07:00', '20:30'], quietFrom: '22:00', quietTo: '06:30', ...change });
        expect(problem({})).toBe('');
        expect(problem({ times: ['06:30', '21:59'] })).toBe('');
        expect(problem({ quietFrom: null, quietTo: null, times: ['23:00'] })).toBe('');
        expect(problem({ daysOfWeek: [] })).toContain('một ngày');
        expect(problem({ times: [] })).toContain('giờ gửi');
        expect(problem({ times: ['07:00', ''] })).toContain('để trống');
        expect(problem({ times: ['07:00', '07:00'] })).toContain('trùng');
        expect(problem({ times: ['07:00', '22:00', '03:00'] })).toContain('22:00, 03:00 nằm trong giờ yên lặng');
        expect(problem({ quietFrom: '12:00', quietTo: '13:00', times: ['12:30'] })).toContain('12:30');
        expect(problem({ quietTo: '' })).toContain('bắt đầu và kết thúc');
        expect(problem({ quietTo: '22:00' })).toContain('khác nhau');
        expect(problem({ questionCount: 11 })).not.toBe('');
        expect(problem({ timezone: 'bad/zone' })).toContain('Múi giờ');
    });
});
