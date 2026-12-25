import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter, Router } from '@angular/router';
import { BehaviorSubject } from 'rxjs';
import { LearnerSession } from '../../core/auth/learner-session.service';
import { BrowserVoicesService } from '../../core/speech/browser-voices.service';
import { SpeechPermissionService } from '../../core/speech/speech-permission.service';
import { ListeningManagement } from '../../data/management/listening-management';
import { ShadowingManagement } from '../../data/management/shadowing-management';
import { ApiFailure } from '../../data/services/learner/api-client.service';
import { DictationComponent } from '../../lib/components/learner/dictation.component';
import { SpeechConsentComponent } from '../../lib/components/learner/speech-consent.component';
import { SentencePracticeComponent } from './sentence-practice.component';
import { SetEditorComponent } from './set-editor.component';

const progress = { lastShadowedAt: '2030-01-01T00:00:00Z', dictationCorrect: null, dictationTotal: null, dictationAt: null };
const set = { id: 'set-1', title: 'My text', locale: 'en-US', voiceName: null, playbackRate: 0.9, createdAt: '2030-01-01T00:00:00Z', sentences: [{ id: 'a', position: 1, text: 'First one.', progress }, { id: 'b', position: 2, text: 'Second one.', progress: null }] };
const remote = { name: 'Network voice', lang: 'en-US', localService: false, voiceURI: 'n', default: false } as SpeechSynthesisVoice;
const params = new BehaviorSubject(convertToParamMap({}));
let api: jasmine.SpyObj<ListeningManagement>, voices: SpeechSynthesisVoice[], navigate: jasmine.Spy;
function setup(copy: Record<string, string> = {}) {
    api = jasmine.createSpyObj('ListeningManagement', ['set', 'create', 'capabilities', 'practise', 'delete']); voices = []; params.next(convertToParamMap({}));
    api.set.and.resolveTo(set); api.capabilities.and.resolveTo({ assessmentEnabled: false, provider: null, region: null, noticeVersion: 1, consented: false, maxDurationSeconds: 30, maxBytes: 2000000, retentionDays: 7, maxStoredMb: 60 });
    TestBed.configureTestingModule({ providers: [provideRouter([]), { provide: ListeningManagement, useValue: api }, { provide: ShadowingManagement, useValue: {} }, { provide: LearnerSession, useValue: { account: { id: 'spec' } } },
        { provide: ActivatedRoute, useValue: { snapshot: { data: { library: false }, paramMap: convertToParamMap({ id: 'set-1' }), queryParamMap: convertToParamMap(copy) }, queryParamMap: params } }] });
    spyOn(TestBed.inject(BrowserVoicesService), 'list').and.callFake(async () => voices);
    navigate = spyOn(TestBed.inject(Router), 'navigate').and.resolveTo(true);
}
async function settle(fixture: ComponentFixture<unknown>) { fixture.detectChanges(); await fixture.whenStable(); fixture.detectChanges(); }

describe('Making a listening set', () => {
    beforeEach(() => setup());
    afterEach(() => localStorage.clear());
    it('saves without a voice, reuses the request after a lost answer and changes it with the text', async () => {
        const fixture = TestBed.createComponent(SetEditorComponent), page = fixture.componentInstance; await settle(fixture);
        expect(fixture.nativeElement.textContent).toContain('chưa có giọng đọc tiếng Anh');
        page.title = 'Mine'; page.text = 'One. Two.'; page.split(); expect(page.sentences).toEqual(['One.', 'Two.']);
        api.create.and.rejectWith(new ApiFailure(0, {})); await page.save(true); expect(page.error).not.toBe(''); await page.save(true);
        const [first, second] = api.create.calls.allArgs().map(args => args[0]); expect(second.requestId).toBe(first.requestId); expect(first.voiceName).toBeNull();
        page.lines = 'One. Two.'; page.recut(); api.create.and.resolveTo(set); await page.save(true);
        expect(api.create.calls.mostRecent().args[0].sentences).toEqual(['One. Two.']); expect(api.create.calls.mostRecent().args[0].requestId).not.toBe(first.requestId);
        expect(navigate).toHaveBeenCalledWith(['/speaking/sets', 'set-1'], {}); expect(page.canLeave()).toBeTrue();
    });
    it('refuses a text over the limits and asks before dropping work', () => {
        const page = TestBed.createComponent(SetEditorComponent).componentInstance; const confirm = spyOn(window, 'confirm').and.returnValue(false);
        page.title = 'Mine'; page.text = 'Go now. '.repeat(41); page.split(); expect(page.problem).toContain('41 câu'); void page.save(true); expect(api.create).not.toHaveBeenCalled();
        expect(page.canLeave()).toBeFalse(); expect(confirm).toHaveBeenCalled();
    });
    it('sends no text to a network voice without consent', async () => {
        voices = [remote]; const fixture = TestBed.createComponent(SetEditorComponent), page = fixture.componentInstance; await settle(fixture);
        const play = spyOn(page.player, 'play').and.resolveTo(true), ask = spyOn(page.consent!, 'ask').and.resolveTo(false);
        await page.preview(); expect(play).not.toHaveBeenCalled(); ask.and.resolveTo(true); await page.preview(); expect(play).toHaveBeenCalledTimes(1);
        expect(TestBed.inject(SpeechPermissionService).get('remote-voice')).toBeTrue();
    });
});
describe('Practising a set', () => {
    beforeEach(() => setup());
    it('continues at the first new sentence and says why there is no sample', async () => {
        const fixture = TestBed.createComponent(SentencePracticeComponent); await settle(fixture); const text = fixture.nativeElement.textContent;
        expect(fixture.componentInstance.current).toBe(1); expect(text).toContain('Second one.'); expect(text).toContain('không đọc mẫu được'); expect(text).toContain('1/2 câu');
    });
    it('keeps the sentence and mode in the URL and hides every text while writing by ear', async () => {
        const fixture = TestBed.createComponent(SentencePracticeComponent); await settle(fixture); fixture.componentInstance.go(0); fixture.componentInstance.switchMode(true); await settle(fixture);
        expect(navigate.calls.mostRecent().args[1]).toEqual(jasmine.objectContaining({ queryParams: { s: 1, mode: 'dictation' }, replaceUrl: true }));
        expect(fixture.nativeElement.textContent).not.toContain('First one.'); expect(fixture.nativeElement.textContent).not.toContain('Second one.');
    });
});
describe('Dictation and consent', () => {
    it('keeps the result only until the answer was shown', () => {
        const fixture = TestBed.createComponent(DictationComponent), page = fixture.componentInstance, sent = spyOn(page.checked, 'emit'); fixture.componentRef.setInput('text', 'We went home.'); fixture.detectChanges();
        expect(page.hint).toBe('W_ w___ h___.'); page.value = 'we go home'; page.check(); expect(sent).toHaveBeenCalledOnceWith({ dictationCorrect: 2, dictationTotal: 3 });
        fixture.detectChanges(); expect(fixture.nativeElement.textContent).not.toContain('went');
        page.revealed = true; page.value = 'We went home'; page.check(); expect(page.done).toBeTrue(); expect(sent).toHaveBeenCalledTimes(1);
    });
    it('treats a closed dialog as no', async () => {
        const fixture = TestBed.createComponent(SpeechConsentComponent); document.body.appendChild(fixture.nativeElement); fixture.detectChanges();
        const no = fixture.componentInstance.ask('word-check'); fixture.detectChanges(); expect(fixture.nativeElement.textContent).toContain('ví dụ Google với Chrome');
        fixture.componentInstance.dialog.nativeElement.close(); expect(await no).toBeFalse();
        const yes = fixture.componentInstance.ask('assessment', 'southeastasia'); fixture.detectChanges(); expect(fixture.nativeElement.textContent).toContain('Microsoft Azure, vùng southeastasia');
        fixture.nativeElement.querySelector('.btn-primary').click(); expect(await yes).toBeTrue();
    });
});
