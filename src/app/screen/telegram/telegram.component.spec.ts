import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TelegramSettings, TelegramStatistics } from '../../common/models/learning-api.model';
import { TelegramManagement } from '../../data/management/telegram-management';
import { ApiFailure } from '../../data/services/learner/api-client.service';
import { TelegramComponent } from './telegram.component';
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
        expect(page.querySelector('#telegram-time')).not.toBeNull();
        api.statistics.and.rejectWith(new ApiFailure(500, { title: 'Máy chủ lỗi.' }));
        page = await open();
        expect(page.querySelector('.alert-danger')?.textContent).toContain('Thử lại');
        expect(page.querySelector('#telegram-time')).not.toBeNull();
    });
});
