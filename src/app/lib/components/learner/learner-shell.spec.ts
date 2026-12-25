import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter, Router } from '@angular/router';
import { BehaviorSubject } from 'rxjs';
import { Account, AvatarKey, Catalog, TopicOutline, Question } from '../../../common/models/learning-api.model';
import { LearnerSession } from '../../../core/auth/learner-session.service';
import { RecentActivityService } from '../../../core/state/recent-activity.service';
import { AccountManagement } from '../../../data/management/account-management';
import { AuthManagement } from '../../../data/management/auth-management';
import { LearningManagement } from '../../../data/management/learning-management';
import { MatchManagement } from '../../../data/management/match-management';
import { CatalogComponent } from '../../../screen/learn/catalog.component';
import { PlayComponent } from '../../../screen/play/play.component';
import { PreferencesComponent } from '../../../screen/profile/preferences.component';
import { Menu } from '../../../screen/screen.menu';
import { ScreenRouting } from '../../../screen/screen.routing';
import { lessonObjective, lessonTitle } from '../../pipes/learner-label.pipe';
import { HeaderComponent } from '../layout/header/header.component';
import { AVATARS, avatarFor } from './avatars';
import { QuestionComponent } from './question.component';

const account: Account = { id: 'learner-1', email: 'learner@example.test', defaultLevel: 'B2', areaLevels: {}, effectiveLevels: {}, levelConfigured: true, avatar: null };

describe('Learner shell', () => {
    afterEach(() => localStorage.clear());
    it('keeps a stable built-in avatar before a choice and ignores unknown values', () => {
        expect(avatarFor(account)).toBe(avatarFor({ ...account }));
        expect(AVATARS).toContain(avatarFor({ ...account, avatar: 'DRAGON' as AvatarKey }));
        expect(avatarFor({ ...account, avatar: 'OWL' }).key).toBe('OWL');
    });
    it('shows learner wording for generated lesson names', () => {
        expect(lessonTitle('C1 Grammar Mix 01 [c1-mix-v1]')).toBe('Ngữ pháp luyện nhanh 1');
        expect(lessonTitle('C1 Reading Mix 12 [c1-mix-v2]')).toBe('Đọc tổng hợp 12');
        expect(lessonTitle('Từ vựng B2: Công việc · 1')).toBe('Từ vựng B2: Công việc, phần 1');
        expect(lessonObjective('Mixed C1 Grammar practice; seed 20261203; 5 approved questions.')).not.toContain('seed');
        expect(lessonObjective('Dùng thì hiện tại hoàn thành')).toBe('Dùng thì hiện tại hoàn thành');
    });
    it('puts account pages and logout inside the avatar menu', () => {
        TestBed.configureTestingModule({ imports: [HeaderComponent], providers: [provideRouter([]), { provide: AuthManagement, useValue: {} }] });
        TestBed.inject(LearnerSession).account = account;
        const fixture = TestBed.createComponent(HeaderComponent);
        fixture.componentRef.setInput('menuItems', Menu);
        fixture.detectChanges();
        const element: HTMLElement = fixture.nativeElement;
        const button = element.querySelector<HTMLButtonElement>('.avatar-button')!;
        expect(element.querySelector('.main-nav')?.textContent).toMatch(/Hôm nay.*Học.*Tra cứu.*Ôn tập.*Chơi/);
        expect(element.textContent).not.toContain(account.email);
        button.click(); fixture.detectChanges();
        expect(button.getAttribute('aria-expanded')).toBe('true');
        const panel = element.querySelector('#account-panel')!;
        for (const label of [account.email, 'Hồ sơ và cấp độ', 'Lịch sử', 'Telegram', 'Đăng xuất']) expect(panel.textContent).toContain(label);
        expect(panel.textContent).not.toContain('Quản trị');
        panel.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); fixture.detectChanges();
        expect(element.querySelector('#account-panel')).toBeNull();
    });
    it('answers with number keys and Enter, labelled by display order', () => {
        const question: Question = { position: 1, questionVersionId: 'q', type: 'SINGLE_CHOICE', prompt: { instruction: 'Choose', text: 'x', options: [{ id: 'C', text: 'first' }, { id: 'A', text: 'second' }], tiles: [], sentences: [], errorSegments: [] } };
        const fixture = TestBed.createComponent(QuestionComponent);
        fixture.componentRef.setInput('question', question); fixture.componentRef.setInput('shortcuts', true); fixture.detectChanges();
        const sent: unknown[] = []; fixture.componentInstance.answerSubmit.subscribe(value => sent.push(value));
        expect([...fixture.nativeElement.querySelectorAll('.option-code')].map((item: HTMLElement) => item.textContent)).toEqual(['A', 'B']);
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' })); expect(sent).toEqual([]);
        document.dispatchEvent(new KeyboardEvent('keydown', { key: '2' }));
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
        expect(sent).toEqual([jasmine.objectContaining({ optionId: 'A' })]);
        const player = document.createElement('app-audio-player'), play = document.createElement('button');
        player.append(play); document.body.append(player);
        play.dispatchEvent(new KeyboardEvent('keydown', { key: '1', bubbles: true }));
        expect(fixture.componentInstance.answer.optionId).toBe('A');
        player.remove();
    });
    function catalog(query: Record<string, string>, topics: TopicOutline['topics']) {
        const params = new BehaviorSubject(convertToParamMap(query));
        const api = jasmine.createSpyObj<LearningManagement>('api', ['topics', 'catalog', 'overview']);
        api.topics.and.resolveTo({ area: 'GRAMMAR', selectedLevel: 'C1', topics });
        api.catalog.and.resolveTo({ items: [], page: 1, size: 20, totalElements: 0, area: 'GRAMMAR', selectedLevel: 'C1', topics: [] } as Catalog);
        api.overview.and.resolveTo({ levels: [{ area: 'GRAMMAR', level: 'C1', lessons: 4, completedLessons: 1 }] });
        const recent = new RecentActivityService();
        const page = TestBed.runInInjectionContext(() => new CatalogComponent({ queryParamMap: params } as unknown as ActivatedRoute, TestBed.inject(Router), api, recent));
        page.ngOnInit();
        return { page, api, params, recent, ready: new Promise(resolve => setTimeout(resolve)) };
    }
    const topicRow = (key: string, title: string, completedLessons = 0) => ({ key, title, lessons: 2, completedLessons, inProgress: false, gradedAnswers: completedLessons * 10, correctAnswers: completedLessons * 8 });
    it('reads catalog filters from the URL and lists lessons directly when topics share one name', async () => {
        const { page, api, recent, ready } = catalog({ area: 'GRAMMAR', level: 'C1', page: '2' }, [topicRow('1', 'Same'), topicRow('2', 'Same')]);
        await ready;
        expect(api.catalog).toHaveBeenCalledWith('GRAMMAR', 'C1', undefined, 1);
        expect(recent.catalogParams).toEqual({ area: 'GRAMMAR', level: 'C1', topic: null, page: 2 });
        expect(page.topics).toEqual([]);
        expect(page.levels.find(item => item.level === 'B1')?.lessons).toBe(0);
    });
    it('ignores a request that fails after a newer one has loaded, or after leaving for Vocabulary', async () => {
        const { page, api, params, ready } = catalog({ area: 'GRAMMAR', level: 'C1' }, [topicRow('1', 'One'), topicRow('2', 'Two')]);
        await ready;
        const settle = () => new Promise(resolve => setTimeout(resolve));
        let fail: (error: Error) => void = () => undefined;
        const slow = () => new Promise<TopicOutline>((_, reject) => { fail = reject; });
        api.topics.and.callFake((_, level) => level === 'B2' ? slow() : Promise.resolve({ area: 'GRAMMAR', selectedLevel: 'C1', topics: [topicRow('1', 'One'), topicRow('2', 'Two')] }));
        params.next(convertToParamMap({ area: 'GRAMMAR', level: 'B2' })); await settle(); expect(page.loading).toBeTrue();
        params.next(convertToParamMap({ area: 'GRAMMAR', level: 'C1' })); await settle(); expect(page.loading).toBeFalse();
        fail(new Error('late')); await settle();
        expect([page.error, page.loading, page.topics.length]).toEqual(['', false, 2]);
        params.next(convertToParamMap({ area: 'GRAMMAR', level: 'B2' })); await settle();
        params.next(convertToParamMap({ area: 'VOCABULARY' })); expect(page.loading).toBeFalse();
        fail(new Error('late')); await settle(); expect(page.error).toBe('');
        params.next(convertToParamMap({ area: 'GRAMMAR', level: 'B2' })); await settle();
        fail(new Error('current')); await settle(); expect(page.error).not.toBe(''); expect(page.loading).toBeFalse();
    });
    it('lists topics first and suggests the first unfinished one', async () => {
        const { page, api, ready } = catalog({ area: 'GRAMMAR' }, [topicRow('tenses', 'Thì', 2), topicRow('modals', 'Khuyết thiếu')]);
        await ready;
        expect(api.catalog).not.toHaveBeenCalled();
        expect(page.topics.map(topic => topic.suggested)).toEqual([false, true]);
        expect(page.topics[0].summary).toBe('2 bài, xong 2, đúng 80%');
    });
    it('opens the skill studied last, or Vocabulary for a new learner', async () => {
        const first = catalog({}, []); await first.ready;
        expect(first.page.area).toBe('VOCABULARY'); expect(first.api.topics).not.toHaveBeenCalled();
        const recent = new RecentActivityService(); recent.catalogParams = { area: 'GRAMMAR', level: 'C1' };
        expect(recent.area(convertToParamMap({}))).toBe('GRAMMAR');
        expect(recent.area(convertToParamMap({ area: 'READING' }))).toBe('READING');
    });
    it('keeps the menu inside lessons and hides it only for setup and matches', () => {
        const pages = ScreenRouting.flatMap(route => route.children || []);
        const page = (path: string) => pages.find(route => route.path === path)!;
        for (const path of ['learn/attempts/:id', 'review/sessions/:id']) { expect(page(path).data?.['focus']).toBeUndefined(); expect(page(path).canDeactivate?.length).toBe(1); }
        for (const path of ['setup', 'play/rooms/:id']) expect(page(path).data?.['focus']).toBeTrue();
    });
    it('warns before unsaved levels are lost and saves an avatar on its own', async () => {
        const api = jasmine.createSpyObj<AccountManagement>('api', ['profile', 'options', 'avatar', 'preferences']);
        api.profile.and.resolveTo(account); api.options.and.resolveTo({ learningLevels: ['B1', 'B2'], studyAreas: ['GRAMMAR'] });
        api.avatar.and.resolveTo({ ...account, avatar: 'CAT' });
        TestBed.configureTestingModule({ providers: [provideRouter([]), { provide: ActivatedRoute, useValue: { snapshot: { data: {} } } }, { provide: LearningManagement, useValue: { overview: () => Promise.resolve({ levels: [{ area: 'GRAMMAR', level: 'B2', lessons: 1, completedLessons: 0 }] }) } }] });
        const page = TestBed.runInInjectionContext(() => new PreferencesComponent(TestBed.inject(Router), api, TestBed.inject(LearnerSession)));
        await page.load(); await Promise.resolve(); expect(page.canLeave()).toBeTrue(); expect(page.emptyLevels).toEqual({ B1: true, B2: false });
        page.chooseLevel('B1');
        await page.chooseAvatar('CAT');
        expect(page.defaultLevel).toBe('B1'); expect(TestBed.inject(LearnerSession).account?.avatar).toBe('CAT'); expect(api.preferences).not.toHaveBeenCalled();
        const confirm = spyOn(window, 'confirm').and.returnValue(false);
        expect(page.canLeave()).toBeFalse(); expect(confirm).toHaveBeenCalled();
        page.chooseLevel('B2'); expect(page.dirty).toBeFalse();
    });
    it('accepts a grouped invite code and explains missing fields', async () => {
        const api = jasmine.createSpyObj<MatchManagement>('api', ['join', 'create']);
        const route = { snapshot: { queryParamMap: convertToParamMap({}) } } as ActivatedRoute;
        const page = TestBed.runInInjectionContext(() => new PlayComponent(api, route, TestBed.inject(Router)));
        page.setCode('abcd ef01-2345 6789'); expect(page.codeValid).toBeTrue();
        await page.join(); expect(page.nameError).not.toBe(''); expect(api.join).not.toHaveBeenCalled();
        page.displayName = 'Mai'; page.setCode('123');
        await page.join(); expect(page.codeError).not.toBe(''); expect(api.join).not.toHaveBeenCalled();
    });
});
