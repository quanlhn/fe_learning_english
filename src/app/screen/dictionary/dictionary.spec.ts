import { fakeAsync, flush, TestBed, tick } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter, Router } from '@angular/router';
import { BehaviorSubject } from 'rxjs';
import { DictionaryEntry, DictionaryItem, DictionarySense } from '../../common/models/dictionary-api.model';
import { DictionaryManagement } from '../../data/management/dictionary-management';
import { DictionaryComponent, SEARCH_DELAY } from './dictionary.component';

const item = (headword: string): DictionaryItem => ({ id: headword, headword, type: 'word', partsOfSpeech: ['noun'], ipa: null, level: 'B1', meaning: 'quán rượu', definition: 'a place' });
const sense: DictionarySense = { id: 's1', type: 'word', partOfSpeech: 'noun', level: 'A1', ipaUk: null, ipaUs: null, meaning: 'quán rượu', definition: 'a place where drinks are sold', example: 'We met in a bar.', exampleMeaning: null, patterns: [], labels: ['formal'], synonyms: ['pub'], antonyms: [], topics: [{ title: 'Đồ uống', parentTitle: 'Ẩm thực' }], sourceUrl: null };
const entry: DictionaryEntry = { id: 'bar', headword: 'bar', ipaUk: '/bɑː(r)/', ipaUs: null, senses: [sense, { ...sense, id: 's2', partOfSpeech: 'verb', meaning: null }], related: [{ id: 'raise the bar', headword: 'raise the bar', type: 'idiom', meaning: 'nâng tiêu chuẩn' }] };

describe('Dictionary page', () => {
    function create(query: Record<string, string> = {}) {
        const params = new BehaviorSubject(convertToParamMap(query));
        const api = jasmine.createSpyObj<DictionaryManagement>('api', ['search', 'entry']);
        api.search.and.callFake(q => Promise.resolve({ query: q, items: q === 'zzz' ? [] : [item(q)] }));
        api.entry.and.resolveTo(entry);
        TestBed.configureTestingModule({ imports: [DictionaryComponent], providers: [provideRouter([]), { provide: ActivatedRoute, useValue: { queryParamMap: params } }, { provide: DictionaryManagement, useValue: api }] });
        const navigate = spyOn(TestBed.inject(Router), 'navigate').and.resolveTo(true);
        const fixture = TestBed.createComponent(DictionaryComponent);
        fixture.detectChanges();
        return { fixture, page: fixture.componentInstance, api, params, navigate, element: fixture.nativeElement as HTMLElement };
    }
    function type(element: HTMLElement, text: string) {
        const input = element.querySelector<HTMLInputElement>('#dictionary-query')!;
        input.value = text; input.dispatchEvent(new Event('input'));
    }
    it('waits 200 ms after the last key and searches once', fakeAsync(() => {
        const { fixture, api, element } = create(); flush();
        expect(SEARCH_DELAY).toBe(200);
        type(element, 'b'); tick(150); type(element, 'ba'); tick(150); type(element, 'bar'); tick(199);
        expect(api.search).not.toHaveBeenCalled();
        tick(1); flush(); fixture.detectChanges();
        expect(api.search).toHaveBeenCalledOnceWith('bar', 'ALL');
        expect(element.querySelector('.word-row')?.textContent).toContain('quán rượu');
    }));
    it('drops an older answer that arrives after a newer search', fakeAsync(() => {
        const { page, api } = create();
        let late!: (value: { query: string; items: DictionaryItem[] }) => void;
        api.search.and.returnValues(new Promise(resolve => late = resolve), Promise.resolve({ query: 'bark', items: [item('bark')] }));
        page.text = 'bar'; page.now.next(); page.text = 'bark'; page.now.next(); flush();
        late({ query: 'bar', items: [item('bar')] }); flush();
        expect(page.items.map(row => row.headword)).toEqual(['bark']);
    }));
    it('keeps working after a failed search and says when nothing matches', fakeAsync(() => {
        const { fixture, page, api, element } = create();
        api.search.and.returnValue(Promise.reject(new Error('down')));
        page.text = 'bar'; page.now.next(); flush(); fixture.detectChanges();
        expect(element.querySelector('[role=alert]')).not.toBeNull();
        api.search.and.resolveTo({ query: 'zzz', items: [] });
        page.text = 'zzz'; page.now.next(); flush(); fixture.detectChanges();
        expect(element.querySelector('[role=alert]')).toBeNull();
        expect(element.textContent).toContain('Không tìm thấy “zzz”');
    }));
    it('opens the word named in the URL, grouped by part of speech', fakeAsync(() => {
        const { fixture, page, api, element } = create({ q: 'bar', entry: 'bar' }); flush(); fixture.detectChanges();
        expect(api.search).toHaveBeenCalledOnceWith('bar', 'ALL');
        expect(api.entry).toHaveBeenCalledOnceWith('bar');
        expect(page.groups.map(group => group.label)).toEqual(['danh từ', 'động từ']);
        const text = element.querySelector('.dictionary-entry')!.textContent!;
        for (const part of ['/bɑː(r)/', 'A1', 'We met in a bar.', 'pub', 'Ẩm thực › Đồ uống', 'Chưa có nghĩa tiếng Việt', 'raise the bar']) expect(text).toContain(part);
    }));
    it('closes the open word when the search changes, not when the page opens on both', fakeAsync(() => {
        const { element, navigate } = create({ q: 'bar', entry: 'bar' }); flush();
        expect(navigate.calls.mostRecent().args[1]?.queryParams).toEqual({ q: 'bar', kind: null });
        type(element, 'cat'); tick(200); flush();
        expect(navigate.calls.mostRecent().args[1]?.queryParams).toEqual({ q: 'cat', kind: null, entry: null });
    }));
    it('puts a chosen word in the URL so Back returns to the list', fakeAsync(() => {
        const { page, navigate } = create();
        void page.open('bar'); flush();
        expect(navigate.calls.mostRecent().args[1]).toEqual(jasmine.objectContaining({ queryParams: { entry: 'bar' }, queryParamsHandling: 'merge', replaceUrl: false }));
    }));
});
