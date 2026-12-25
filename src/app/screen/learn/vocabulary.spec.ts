import { fakeAsync, flush, TestBed, tick } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter, Router } from '@angular/router';
import { BehaviorSubject } from 'rxjs';
import { Account, Feedback, Level, Question, VocabularyOutline } from '../../common/models/learning-api.model';
import { LearnerSession } from '../../core/auth/learner-session.service';
import { RecentActivityService } from '../../core/state/recent-activity.service';
import { LearningManagement } from '../../data/management/learning-management';
import { FlashcardsComponent } from '../../lib/components/learner/flashcards.component';
import { QuestionComponent, answerValid } from '../../lib/components/learner/question.component';
import { AnswerTextPipe, ExpectedAnswerPipe, matchedPairs } from '../../lib/pipes/learner-label.pipe';
import { VocabularyBrowserComponent } from './vocabulary-browser.component';

const outline: VocabularyOutline = {
    kind: 'WORD', level: null, levels: [{ level: 'B1', lessons: 3 }, { level: 'C1', lessons: 2 }],
    groups: [
        { title: '', topics: [{ key: 'work', title: 'Công việc', lessons: 1, completedLessons: 0, categories: [] }] },
        { title: 'Thiên nhiên', topics: [{ key: 'animals', title: 'Động vật', lessons: 4, completedLessons: 1, categories: [{ key: 'birds', title: 'Chim', lessons: 3, completedLessons: 1 }, { key: 'fish', title: 'Cá', lessons: 1, completedLessons: 0 }] }, { key: 'plants', title: 'Cây cối', lessons: 2, completedLessons: 0, categories: [] }] },
    ],
};
const lesson = { id: 'l1', title: 'Chim · 1', objective: 'Nắm 8 từ.', example: '', topicKey: 'birds', area: 'VOCABULARY' as const, level: 'B1' as const, questionCount: 10, status: 'NOT_STARTED', latestAttemptId: null, topicTitle: 'Chim', parentTopicTitle: 'Động vật' };

describe('Vocabulary lessons by topic', () => {
    function create(query: Record<string, string>, ownLevel?: Level) {
        const params = new BehaviorSubject(convertToParamMap({ area: 'VOCABULARY', ...query }));
        const api = jasmine.createSpyObj<LearningManagement>('api', ['vocabularyTopics', 'vocabularyLessons']);
        api.vocabularyTopics.and.resolveTo({ ...outline, level: ownLevel || null });
        api.vocabularyLessons.and.resolveTo({ items: [lesson], page: 0, size: 12, totalElements: 1 });
        TestBed.configureTestingModule({ imports: [VocabularyBrowserComponent], providers: [provideRouter([]), { provide: ActivatedRoute, useValue: { queryParamMap: params } }, { provide: LearningManagement, useValue: api }, { provide: LearnerSession, useValue: { account: (ownLevel ? { effectiveLevels: { VOCABULARY: ownLevel } } : null) as Account | null } }] });
        const navigate = spyOn(TestBed.inject(Router), 'navigate').and.resolveTo(true);
        const fixture = TestBed.createComponent(VocabularyBrowserComponent);
        fixture.detectChanges(); flush(); fixture.detectChanges();
        return { fixture, api, params, navigate, element: fixture.nativeElement as HTMLElement };
    }
    const cards = (element: HTMLElement) => [...element.querySelectorAll('.topic-card strong')].map(title => title.textContent);
    const opened = (navigate: jasmine.Spy) => navigate.calls.mostRecent().args[1];
    it('starts with one card per group, general lessons last, at all levels', fakeAsync(() => {
        const { api, element, navigate } = create({});
        expect(api.vocabularyTopics).toHaveBeenCalledOnceWith('WORD', undefined);
        expect(api.vocabularyLessons).not.toHaveBeenCalled();
        expect(cards(element)).toEqual(['Thiên nhiên', 'Bài tổng hợp']);
        expect(element.textContent).toContain('2 chủ đề, 6 bài, xong 1');
        expect(element.textContent).toContain('Động vật, Cây cối');
        element.querySelector<HTMLButtonElement>('.topic-card')!.click(); flush();
        expect(opened(navigate)).toEqual(jasmine.objectContaining({ replaceUrl: false, queryParams: jasmine.objectContaining({ group: 'thien-nhien', topic: null }) }));
    }));
    it('shows the level of the learner first and can show every level', fakeAsync(() => {
        const { fixture, api, params, element, navigate } = create({}, 'B1');
        expect(api.vocabularyTopics).toHaveBeenCalledOnceWith('WORD', 'B1'); expect(element.querySelector('.filter-count')).toBeNull();
        element.querySelectorAll<HTMLButtonElement>('.active-filters .segments button')[1].click(); flush();
        expect(opened(navigate).queryParams).toEqual(jasmine.objectContaining({ level: 'all' }));
        params.next(convertToParamMap({ area: 'VOCABULARY', level: 'all' })); flush(); fixture.detectChanges();
        expect(api.vocabularyTopics).toHaveBeenCalledWith('WORD', undefined); expect(TestBed.inject(RecentActivityService).catalogParams['level']).toBe('all');
        expect(element.querySelector('.active-filters [aria-pressed=true]')?.textContent).toBe('Mọi cấp độ');
    }));
    it('opens the only topic of a group at once', fakeAsync(() => {
        const { element, navigate } = create({});
        element.querySelectorAll<HTMLButtonElement>('.topic-card')[1].click(); flush();
        expect(opened(navigate).queryParams).toEqual(jasmine.objectContaining({ group: null, topic: 'work' }));
    }));
    it('lists the topics of the group in the URL and leads back to all groups', fakeAsync(() => {
        const { api, element, navigate } = create({ group: 'thien-nhien' });
        expect(api.vocabularyLessons).not.toHaveBeenCalled();
        expect(element.querySelector('h2')?.textContent).toBe('Thiên nhiên');
        expect(cards(element)).toEqual(['Động vật', 'Cây cối']);
        expect(element.textContent).toContain('2 danh mục, 4 bài, xong 1');
        element.querySelector<HTMLButtonElement>('.topic-card')!.click(); flush();
        expect(opened(navigate).queryParams).toEqual(jasmine.objectContaining({ group: 'thien-nhien', topic: 'animals' }));
        element.querySelector<HTMLButtonElement>('.back-button')!.click(); flush();
        expect(opened(navigate).queryParams).toEqual(jasmine.objectContaining({ group: null }));
    }));
    it('moves keyboard focus to the title of the opened list', fakeAsync(() => {
        const { fixture, params, element } = create({});
        document.body.appendChild(element); spyOn(window, 'scrollTo');
        element.querySelector<HTMLButtonElement>('.topic-card')!.click();
        params.next(convertToParamMap({ area: 'VOCABULARY', group: 'thien-nhien' })); tick(); fixture.detectChanges(); flush();
        expect(document.activeElement?.textContent).toBe('Thiên nhiên');
        element.remove();
    }));
    it('filters by category and keeps the filters for the way back', fakeAsync(() => {
        const { fixture, api, params, element } = create({ topic: 'animals', category: 'birds', level: 'B1' });
        expect(api.vocabularyLessons).toHaveBeenCalledWith({ kind: 'WORD', level: 'B1', topic: 'animals', category: 'birds', q: undefined, page: 0 });
        expect(element.querySelector('.chips [aria-pressed=true]')?.textContent).toContain('Chim');
        expect(TestBed.inject(RecentActivityService).catalogParams).toEqual({ area: 'VOCABULARY', kind: 'WORD', level: 'B1', group: null, topic: 'animals', category: 'birds', q: null, page: null });
        params.next(convertToParamMap({ area: 'VOCABULARY', kind: 'IDIOM' })); flush(); fixture.detectChanges();
        expect(api.vocabularyTopics).toHaveBeenCalledWith('IDIOM', undefined);
    }));
    it('starts another kind at the same level without the topic of the previous one', fakeAsync(() => {
        const { fixture, element, navigate } = create({ topic: 'animals', category: 'birds', level: 'B1' });
        element.querySelector<HTMLButtonElement>('.filter-button')!.click(); fixture.detectChanges();
        element.querySelectorAll<HTMLButtonElement>('.filter-panel .choices button')[2].click(); flush();
        expect(opened(navigate).queryParams).toEqual(jasmine.objectContaining({ kind: 'COLLOCATION', group: null, topic: null, category: null, level: 'B1' }));
    }));
    it('does not count a topic opened from its card as a filter', fakeAsync(() => {
        const { fixture, params, element } = create({ group: 'thien-nhien', topic: 'animals' });
        expect(element.querySelector('.filter-count')).toBeNull();
        params.next(convertToParamMap({ area: 'VOCABULARY', topic: 'animals', level: 'B1' })); flush(); fixture.detectChanges();
        expect(element.querySelector('.filter-count')?.textContent).toBe('1');
    }));
    it('does not search inside a topic for text typed just before opening it', fakeAsync(() => {
        const { fixture, element, navigate } = create({ group: 'thien-nhien' }), page = fixture.componentInstance;
        page.search = 'chim'; page.typed.next('chim'); tick(100);
        element.querySelector<HTMLButtonElement>('.topic-card')!.click(); tick(1000);
        expect(navigate).toHaveBeenCalledTimes(1); expect(page.search).toBe('');
        page.typed.next('chim'); tick(300); expect(opened(navigate).queryParams).toEqual(jasmine.objectContaining({ q: 'chim' }));
    }));
    it('can drop every filter when nothing matches', fakeAsync(() => {
        const { fixture, api, params, element, navigate } = create({});
        api.vocabularyLessons.and.resolveTo({ items: [], page: 0, size: 12, totalElements: 0 });
        params.next(convertToParamMap({ area: 'VOCABULARY', kind: 'IDIOM', level: 'C1', q: 'zzz' })); flush(); fixture.detectChanges();
        expect(element.querySelector('.empty-state a')?.getAttribute('href')).toBe('/dictionary?q=zzz');
        [...element.querySelectorAll<HTMLButtonElement>('.empty-state button')].find(button => button.textContent === 'Bỏ các bộ lọc')!.click(); flush();
        expect(opened(navigate).queryParams).toEqual(jasmine.objectContaining({ kind: 'IDIOM', level: 'all', group: null, topic: null, category: null, q: null }));
    }));
});
describe('Answering with the keyboard', () => {
    const prompt = { instruction: '', text: '', options: [], tiles: [], sentences: [], errorSegments: [] };
    const render = (question: Question) => {
        const fixture = TestBed.createComponent(QuestionComponent), sent: unknown[] = [];
        fixture.componentRef.setInput('question', question); fixture.componentRef.setInput('shortcuts', true); fixture.detectChanges();
        fixture.componentInstance.answerSubmit.subscribe(answer => sent.push(answer));
        return { fixture, page: fixture.componentInstance, sent, element: fixture.nativeElement as HTMLElement };
    };
    const press = (key: string, target: EventTarget = document.body, more: KeyboardEventInit = {}) => target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...more }));
    it('checks a typed answer with Enter, but not while a letter is being composed or the box is empty', () => {
        const { page, sent, element } = render({ position: 1, questionVersionId: 't', type: 'TEXT_INPUT', prompt });
        const box = element.querySelector<HTMLInputElement>('input#question-text-answer')!;
        press('Enter', box); expect(sent).toEqual([]);
        page.answer.text = 'went'; page.update(); press('Enter', box, { isComposing: true }); expect(sent).toEqual([]);
        press('Enter', box); expect(sent).toEqual([{ text: 'went' }]);
    });
    it('builds a word from typed letters and shows the verdict without remove signs', () => {
        const { fixture, page, sent, element } = render({ position: 1, questionVersionId: 'w', type: 'WORD_ASSEMBLY', prompt: { ...prompt, tiles: [{ id: '1', text: 'o' }, { id: '2', text: 'n' }, { id: '3', text: 'o' }] } });
        press('n'); press('x'); press('O'); press('Backspace'); press('Enter'); expect(sent).toEqual([]);
        press('o'); press('o'); press('Enter'); expect(sent).toEqual([{ tileIds: ['2', '1', '3'] }]);
        expect(new AnswerTextPipe().transform(page.answer, page.question.prompt)).toBe('noo');
        fixture.componentRef.setInput('answered', true); fixture.componentRef.setInput('correct', false); fixture.detectChanges();
        expect(element.querySelectorAll('.tile-answer .wrong-answer').length).toBe(3); expect(element.querySelector('.tile-answer')?.textContent).not.toContain('×');
    });
});
describe('Matching question', () => {
    const question: Question = { position: 1, questionVersionId: 'm', type: 'MATCHING', prompt: { instruction: 'Nối từ với nghĩa', text: '', options: [{ id: 'a', text: 'con mèo' }, { id: 'b', text: 'con chó' }], tiles: [{ id: '1', text: 'dog' }, { id: '2', text: 'cat' }], sentences: [], errorSegments: [] } };
    const feedback: Feedback = { correctOptionIds: [], acceptedText: [], acceptedOrders: [['b', 'a']], correctEvidenceIds: [], errorSegmentId: null, explanation: null, example: null, transcript: null };
    it('sends one meaning for each word, in word order, and lets a choice be changed', () => {
        const fixture = TestBed.createComponent(QuestionComponent);
        fixture.componentRef.setInput('question', question); fixture.detectChanges();
        const page = fixture.componentInstance, sent: unknown[] = [];
        page.answerSubmit.subscribe(value => sent.push(value));
        page.pickMeaning(question.prompt.options[0]); page.submit(); expect(sent).toEqual([]);
        page.pickMeaning(question.prompt.options[1]); expect(page.valid).toBeTrue();
        page.pickWord(page.matches[0]); expect(page.valid).toBeFalse();
        page.pickWord(page.matches[1]); page.pickMeaning(question.prompt.options[0]); page.pickMeaning(question.prompt.options[1]);
        page.submit(); expect(sent).toEqual([{ tileIds: ['b', 'a'] }]);
        page.pickWord(page.matches[1]); page.pickWord(page.matches[0]); page.pickMeaning(question.prompt.options[0]); page.pickMeaning(question.prompt.options[1]);
        fixture.componentRef.setInput('feedback', feedback); fixture.detectChanges();
        expect(fixture.nativeElement.querySelectorAll('.wrong-answer').length).toBe(2);
        expect(fixture.nativeElement.textContent).toContain('Đáp án đúng: con chó');
    });
    it('keeps keyboard focus on the next word after a meaning is chosen', fakeAsync(() => {
        const fixture = TestBed.createComponent(QuestionComponent);
        document.body.appendChild(fixture.nativeElement);
        fixture.componentRef.setInput('question', question); fixture.detectChanges();
        fixture.nativeElement.querySelector('.tile-bank button').click(); fixture.detectChanges(); tick();
        expect(document.activeElement?.textContent).toContain('cat');
        fixture.nativeElement.remove();
    }));
    it('rejects repeated or unknown meanings and reads pairs back', () => {
        expect(answerValid(question, { tileIds: ['a', 'a'] })).toBeFalse();
        expect(answerValid(question, { tileIds: ['a', 'x'] })).toBeFalse();
        expect(new AnswerTextPipe().transform({ tileIds: ['a', 'b'] }, question.prompt)).toBe('dog = con mèo; cat = con chó');
        expect(new ExpectedAnswerPipe().transform(feedback, question.prompt)).toBe('dog = con chó; cat = con mèo');
        expect(matchedPairs({ tileIds: ['b', 'a'] }, feedback, question.prompt)!.map(row => row.right)).toEqual([true, true]);
        expect(matchedPairs({ tileIds: ['a', 'b'] }, feedback, question.prompt)![0]).toEqual({ word: 'dog', chosen: 'con mèo', expected: 'con chó', right: false });
    });
});
describe('Flashcards', () => {
    it('hides the meaning until the card is turned, and again on the next card', () => {
        const fixture = TestBed.createComponent(FlashcardsComponent);
        fixture.componentRef.setInput('words', [{ term: 'dog', ipa: null, meaning: 'con chó' }, { term: 'cat', ipa: null, meaning: 'con mèo' }]); fixture.detectChanges();
        const element: HTMLElement = fixture.nativeElement;
        expect(element.textContent).not.toContain('con chó');
        element.querySelector<HTMLButtonElement>('.flashcard')!.click(); fixture.detectChanges();
        expect(element.textContent).toContain('con chó');
        element.querySelectorAll<HTMLButtonElement>('.actions button')[1].click(); fixture.detectChanges();
        expect(element.textContent).toContain('cat'); expect(element.textContent).not.toContain('con mèo');
    });
});
