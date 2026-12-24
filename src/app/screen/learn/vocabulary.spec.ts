import { fakeAsync, flush, TestBed, tick } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter, Router } from '@angular/router';
import { BehaviorSubject } from 'rxjs';
import { Feedback, Question, VocabularyOutline } from '../../common/models/learning-api.model';
import { RecentActivityService } from '../../core/state/recent-activity.service';
import { LearningManagement } from '../../data/management/learning-management';
import { FlashcardsComponent } from '../../lib/components/learner/flashcards.component';
import { QuestionComponent, answerValid } from '../../lib/components/learner/question.component';
import { AnswerTextPipe, ExpectedAnswerPipe } from '../../lib/pipes/learner-label.pipe';
import { VocabularyBrowserComponent } from './vocabulary-browser.component';

const outline: VocabularyOutline = {
    kind: 'WORD', level: null, levels: [{ level: 'B1', lessons: 3 }, { level: 'C1', lessons: 2 }],
    groups: [
        { title: '', topics: [{ key: 'work', title: 'Công việc', lessons: 1, completedLessons: 0, categories: [] }] },
        { title: 'Thiên nhiên', topics: [{ key: 'animals', title: 'Động vật', lessons: 4, completedLessons: 1, categories: [{ key: 'birds', title: 'Chim', lessons: 3, completedLessons: 1 }, { key: 'fish', title: 'Cá', lessons: 1, completedLessons: 0 }] }] },
    ],
};
const lesson = { id: 'l1', title: 'Chim · 1', objective: 'Nắm 8 từ.', example: '', topicKey: 'birds', area: 'VOCABULARY' as const, level: 'B1' as const, questionCount: 10, status: 'NOT_STARTED', latestAttemptId: null, topicTitle: 'Chim', parentTopicTitle: 'Động vật' };

describe('Vocabulary lessons by topic', () => {
    function create(query: Record<string, string>) {
        const params = new BehaviorSubject(convertToParamMap({ area: 'VOCABULARY', ...query }));
        const api = jasmine.createSpyObj<LearningManagement>('api', ['vocabularyTopics', 'vocabularyLessons']);
        api.vocabularyTopics.and.resolveTo(outline);
        api.vocabularyLessons.and.resolveTo({ items: [lesson], page: 0, size: 12, totalElements: 1 });
        TestBed.configureTestingModule({ imports: [VocabularyBrowserComponent], providers: [provideRouter([]), { provide: ActivatedRoute, useValue: { queryParamMap: params } }, { provide: LearningManagement, useValue: api }] });
        const navigate = spyOn(TestBed.inject(Router), 'navigate').and.resolveTo(true);
        const fixture = TestBed.createComponent(VocabularyBrowserComponent);
        fixture.detectChanges(); flush(); fixture.detectChanges();
        return { fixture, api, params, navigate, element: fixture.nativeElement as HTMLElement };
    }
    it('lists every topic under its group, general lessons last, at all levels', fakeAsync(() => {
        const { api, element, navigate } = create({});
        expect(api.vocabularyTopics).toHaveBeenCalledOnceWith('WORD', undefined);
        expect(api.vocabularyLessons).not.toHaveBeenCalled();
        expect([...element.querySelectorAll('h2')].map(title => title.textContent)).toEqual(['Thiên nhiên', 'Bài tổng hợp']);
        expect(element.textContent).toContain('2 danh mục, 4 bài, xong 1');
        element.querySelector<HTMLButtonElement>('.topic-row')!.click(); flush();
        expect(navigate.calls.mostRecent().args[1]?.replaceUrl).toBeFalse();
    }));
    it('filters by category and keeps the filters for the way back', fakeAsync(() => {
        const { fixture, api, params, element } = create({ topic: 'animals', category: 'birds', level: 'B1' });
        expect(api.vocabularyLessons).toHaveBeenCalledWith({ kind: 'WORD', level: 'B1', topic: 'animals', category: 'birds', q: undefined, page: 0 });
        expect(element.querySelector('.chips [aria-pressed=true]')?.textContent).toContain('Chim');
        expect(TestBed.inject(RecentActivityService).catalogParams).toEqual({ area: 'VOCABULARY', kind: 'WORD', level: 'B1', topic: 'animals', category: 'birds', q: null, page: null });
        params.next(convertToParamMap({ area: 'VOCABULARY', kind: 'IDIOM' })); flush(); fixture.detectChanges();
        expect(api.vocabularyTopics).toHaveBeenCalledWith('IDIOM', undefined);
    }));
    it('starts another kind without the filters of the previous one', fakeAsync(() => {
        const { element, navigate } = create({ topic: 'animals', category: 'birds', level: 'B1' });
        element.querySelectorAll<HTMLButtonElement>('.segments button')[2].click(); flush();
        expect(navigate.calls.mostRecent().args[1]?.queryParams).toEqual(jasmine.objectContaining({ kind: 'COLLOCATION', topic: null, category: null, level: null }));
    }));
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
