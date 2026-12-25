import { NgZone } from '@angular/core';
import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { SpeechEngineService } from '../../../core/speech/speech-engine.service';
import { LearnerSession } from '../../../core/auth/learner-session.service';
import { SpeechPermissionService } from '../../../core/speech/speech-permission.service';
import { SpeechCapabilities } from '../../../common/models/listening.model';
import { ListeningManagement } from '../../../data/management/listening-management';
import { AppConfig } from '../../../core/config/app.config';
import { ShadowingManagement } from '../../../data/management/shadowing-management';
import { ApiFailure } from '../../../data/services/learner/api-client.service';
import { ShadowingExercise, ShadowingTake, SpeechAssessment } from '../../../common/models/shadowing.model';
import { AudioRecorder, encodePcmWav } from './audio-recorder.service';
import { AzureCheckService, AzureFailure } from './azure-check.service';
import { ShadowingActivityComponent } from './shadowing-activity.component';
import { RecordingListComponent } from './recording-list.component';
import { SpeechConsentComponent } from './speech-consent.component';
import { VoicePracticeComponent, VoiceSentence } from './voice-practice.component';

const segment = { id: '11111111-1111-4111-8111-111111111111', position: 1, startMs: 0, endMs: 1000, text: 'Good morning.', focusNote: null };
const exercise: ShadowingExercise = { questionVersionId: 'version', text: 'Good morning.', locale: 'en-US', audioUrl: '/api/shadowing/exercises/11111111-1111-4111-8111-111111111111/audio', sourceCredit: 'Test', segments: [segment], assessmentEnabled: false, maxDurationSeconds: 30, maxBytes: 2097152, retentionDays: 7 };
const take: ShadowingTake = { id: '22222222-2222-4222-8222-222222222222', attemptId: 1, questionPosition: 1, questionVersionId: 'version', segmentId: segment.id, listeningSentenceId: null, referenceText: segment.text, mode: 'SHADOWING', playbackRate: 1, durationMs: 1000, createdAt: '2030-01-01T00:00:00Z', expiresAt: '2030-01-08T00:00:00Z', available: true, assessment: null };

describe('Shadowing audio encoding and transport', () => {
    beforeEach(() => TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting(), { provide: AppConfig, useValue: { getDomain: () => 'https://api.example.test' } }] }));
    afterEach(() => TestBed.inject(HttpTestingController).verify());
    it('encodes clipped samples as actual little-endian 16 kHz mono PCM WAV', async () => {
        const blob = encodePcmWav(new Float32Array([-2, 0, 2])); const data = new DataView(await blob.arrayBuffer());
        expect(blob.type).toBe('audio/wav'); expect(data.byteLength).toBe(50);
        expect(data.getUint32(24, true)).toBe(16000); expect(data.getUint16(22, true)).toBe(1);
        expect(data.getUint16(34, true)).toBe(16); expect(data.getInt16(44, true)).toBe(-32768); expect(data.getInt16(48, true)).toBe(32767);
    });
    it('uploads FormData without manually setting a multipart boundary and preserves request ID', async () => {
        const api = TestBed.inject(ShadowingManagement); const pending = api.upload({ attemptId: '1', position: 1, segmentId: segment.id, requestId: 'same-request', mode: 'SHADOWING', playbackRate: 0.75, audio: new Blob(['test']) });
        const request = TestBed.inject(HttpTestingController).expectOne('https://api.example.test/api/shadowing/takes');
        expect(request.request.body instanceof FormData).toBeTrue(); expect(request.request.body.get('requestId')).toBe('same-request');
        expect(request.request.headers.has('Content-Type')).toBeFalse(); request.flush(take); expect(await pending).toEqual(take);
    });
    it('refuses external URLs before issuing an authenticated audio request', async () => {
        await expectAsync(TestBed.inject(ShadowingManagement).audio('https://evil.example/voice.wav')).toBeRejected();
        TestBed.inject(HttpTestingController).expectNone('https://evil.example/voice.wav');
    });
});

describe('Voice practice', () => {
    let api: jasmine.SpyObj<ShadowingManagement>, listening: jasmine.SpyObj<ListeningManagement>, permission: SpeechPermissionService, fixture: ComponentFixture<VoicePracticeComponent>, component: VoicePracticeComponent;
    const wav = () => encodePcmWav(new Float32Array(16000).map((_, index) => Math.sin(index / 8) * 0.4));
    const sentence = (id = segment.id): VoiceSentence => ({ id, text: 'Good morning.', note: null, locale: 'en-US', practised: false, progress: null, source: { kind: 'file', url: 'blob:model', startMs: 0, endMs: 1000 }, owner: { segmentId: id } });
    /** Recording ends as soon as it starts, with this sound. */
    const recordOnce = async (sound = wav()) => { spyOn(component.recorder, 'start').and.callFake(async (_, complete) => complete(sound)); await component.record(); fixture.detectChanges(); };
    beforeEach(() => {
        api = jasmine.createSpyObj('ShadowingManagement', ['upload', 'takes']); listening = jasmine.createSpyObj('ListeningManagement', ['practise', 'capabilities', 'agree']);
        TestBed.configureTestingModule({ imports: [VoicePracticeComponent], providers: [provideRouter([]), { provide: ShadowingManagement, useValue: api }, { provide: ListeningManagement, useValue: listening }, { provide: LearnerSession, useValue: { account: { id: 'spec' } } }] });
        permission = TestBed.inject(SpeechPermissionService); permission.set('word-check', undefined);
        fixture = TestBed.createComponent(VoicePracticeComponent); component = fixture.componentInstance;
        fixture.componentRef.setInput('sentence', sentence()); fixture.componentRef.setInput('limits', exercise); fixture.componentRef.setInput('hasNext', true); fixture.detectChanges();
    });
    afterEach(() => permission.set('word-check', undefined));
    it('compares a recording without saving it and uploads the same request again after a lost answer', async () => {
        const practised = spyOn(component.practised, 'emit'); await recordOnce();
        expect(practised).toHaveBeenCalled(); expect(api.upload).not.toHaveBeenCalled(); expect(component.unsaved).toBeTrue();
        api.upload.and.rejectWith(new ApiFailure(0, {})); await component.save(); expect(component.unsaved).toBeTrue();
        api.upload.and.resolveTo(take); await component.save();
        expect(api.upload.calls.argsFor(0)[0]).toBe(api.upload.calls.argsFor(1)[0]); expect(component.unsaved).toBeFalse();
    });
    it('keeps the recording of a sentence while the learner visits another one', async () => {
        await recordOnce(); const mine = component.recording;
        fixture.componentRef.setInput('sentence', sentence('other')); fixture.detectChanges(); expect(component.recording).toBeUndefined(); expect(component.unsaved).toBeTrue();
        fixture.componentRef.setInput('sentence', sentence()); fixture.detectChanges(); expect(component.recording).toBe(mine);
    });
    it('drops a recording that ends after the learner moved to another sentence', async () => {
        let complete!: (blob: Blob) => void; spyOn(component.recorder, 'start').and.callFake(async (_, done) => { complete = done; });
        await component.record(); fixture.componentRef.setInput('sentence', sentence('other')); fixture.detectChanges(); complete(wav());
        expect(component.recording).toBeUndefined(); expect(component.unsaved).toBeFalse();
    });
    it('explains a refused microphone and leaves listening usable', async () => {
        spyOn(component.recorder, 'start').and.rejectWith(new Error('denied')); await component.record(); fixture.detectChanges();
        expect(fixture.nativeElement.querySelector('[role=alert]').textContent).toContain('micro'); expect(component.busy).toBeFalse();
        expect(fixture.nativeElement.querySelector('.voice-main button').disabled).toBeFalse();
    });
    it('does not let the browser listen before the learner agrees', async () => {
        await recordOnce(); const check = spyOn(component.checker, 'check').and.resolveTo(['good morning']);
        const ask = spyOn(component.consent!, 'ask').and.resolveTo(false); await component.checkWords(); fixture.detectChanges();
        expect(ask).toHaveBeenCalledOnceWith('word-check'); expect(check).not.toHaveBeenCalled(); expect(component.refused).toBeTrue();
        ask.and.resolveTo(true); await component.checkWords(); fixture.detectChanges();
        expect(check).toHaveBeenCalledTimes(1); const text = fixture.nativeElement.querySelector('app-word-check-result').textContent;
        expect(text).toContain('nghe rõ'); expect(text).not.toMatch(/\d|%/);
        await component.checkWords(); expect(ask).toHaveBeenCalledTimes(2);
    });
    it('still checks words on this device after the learner refused to send the voice', async () => {
        (component.checker as { way: string }).way = 'recording'; await recordOnce();
        const button = () => [...fixture.nativeElement.querySelectorAll('button')].find((item: HTMLElement) => item.textContent!.includes('Kiểm tra từ'));
        component.refused = true; component.local = false; fixture.detectChanges(); expect(button()).toBeUndefined();
        component.local = true; fixture.detectChanges(); expect(button()).toBeDefined(); expect(fixture.nativeElement.textContent).toContain('Nghe ngay trên máy này');
    });
    it('hides the sentence while writing by ear and stores the result', async () => {
        fixture.componentRef.setInput('dictation', true); fixture.detectChanges(); expect(fixture.nativeElement.textContent).not.toContain('Good morning.');
        listening.practise.and.resolveTo(); await component.dictated({ dictationCorrect: 1, dictationTotal: 2 });
        expect(listening.practise).toHaveBeenCalledOnceWith({ segmentId: segment.id }, { dictationCorrect: 1, dictationTotal: 2 });
    });
    it('uses the keys for listening, recording and moving, but not inside a text box', () => {
        const listen = spyOn(component, 'listen'), record = spyOn(component, 'record'), step = spyOn(component.step, 'emit');
        const press = (key: string, target: EventTarget = document.body) => target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
        press(' '); press('r'); press('ArrowRight'); expect(listen).toHaveBeenCalledTimes(1); expect(record).toHaveBeenCalledTimes(1); expect(step).toHaveBeenCalledOnceWith(1);
        const box = document.body.appendChild(document.createElement('input')); press('r', box); press(' ', box); box.remove();
        expect(listen).toHaveBeenCalledTimes(1); expect(record).toHaveBeenCalledTimes(1);
    });
});

describe('Checking with Azure or with this device', () => {
    let api: jasmine.SpyObj<ShadowingManagement>, listening: jasmine.SpyObj<ListeningManagement>, engines: SpeechEngineService, permission: SpeechPermissionService, fixture: ComponentFixture<VoicePracticeComponent>, component: VoicePracticeComponent, check: jasmine.Spy;
    const job = (value: Partial<SpeechAssessment>): SpeechAssessment => ({ id: 'job', takeId: take.id, status: 'QUEUED', errorCode: null, scores: null, updatedAt: take.createdAt, ...value });
    const scores = { overall: 78, accuracy: 74, fluency: 85, completeness: 100, prosody: null, recognizedText: 'good morning', words: [] };
    const text = () => { fixture.detectChanges(); return fixture.nativeElement.textContent as string; };
    beforeEach(async () => {
        api = jasmine.createSpyObj('ShadowingManagement', ['upload', 'takes', 'assess', 'assessment']); listening = jasmine.createSpyObj('ListeningManagement', ['practise', 'capabilities', 'agree']);
        api.upload.and.resolveTo(take); listening.capabilities.and.resolveTo({ consented: true, region: 'southeastasia', noticeVersion: 1 } as SpeechCapabilities); listening.agree.and.resolveTo();
        TestBed.configureTestingModule({ imports: [VoicePracticeComponent], providers: [provideRouter([]), { provide: ShadowingManagement, useValue: api }, { provide: ListeningManagement, useValue: listening }, { provide: LearnerSession, useValue: { account: { id: 'spec' } } }] });
        engines = TestBed.inject(SpeechEngineService); engines.choose('azure'); permission = TestBed.inject(SpeechPermissionService); permission.set('word-check', true);
        fixture = TestBed.createComponent(VoicePracticeComponent); component = fixture.componentInstance;
        (component.checker as { way: string }).way = 'recording'; check = spyOn(component.checker, 'check').and.resolveTo(['good morning']);
        fixture.componentRef.setInput('sentence', { id: segment.id, text: 'Good morning.', note: null, locale: 'en-US', practised: false, progress: null, source: null, owner: { segmentId: segment.id } });
        fixture.componentRef.setInput('limits', { ...exercise, assessmentEnabled: true }); fixture.detectChanges();
        spyOn(component.recorder, 'start').and.callFake(async (_, complete) => complete(encodePcmWav(new Float32Array(16000).map((_, index) => Math.sin(index / 8) * 0.4))));
        await component.record(); fixture.detectChanges();
    });
    afterEach(() => { localStorage.removeItem('speech-engine:spec'); permission.set('word-check', undefined); });
    it('saves the recording once and shows the scores of Azure', async () => {
        api.assess.and.resolveTo(job({ status: 'SUCCEEDED', scores })); await component.score();
        expect(text()).toContain('78'); expect(component.recording!.saved).toBeTrue(); expect(check).not.toHaveBeenCalled();
        await component.save(); expect(api.upload).toHaveBeenCalledTimes(1);
    });
    it('sends nothing when the learner says no to Azure, and does not change over behind their back', async () => {
        listening.capabilities.and.resolveTo({ consented: false, region: 'southeastasia', noticeVersion: 1 } as SpeechCapabilities);
        const ask = spyOn(component.consent!, 'ask').and.resolveTo(false); await component.score();
        expect(ask).toHaveBeenCalledOnceWith('assessment', 'southeastasia'); expect(api.upload).not.toHaveBeenCalled(); expect(check).not.toHaveBeenCalled();
    });
    it('changes over to this device for every reason Azure cannot answer', async () => {
        const reasons: [string, () => void][] = [
            ['Không kết nối được', () => api.upload.and.rejectWith(new ApiFailure(0, {}))],
            ['hết lượt chấm', () => api.assess.and.rejectWith(new ApiFailure(429, { code: 'SHADOWING_QUOTA' }))],
            ['hết chỗ lưu', () => api.upload.and.rejectWith(new ApiFailure(409, { code: 'SHADOWING_STORAGE_TOTAL' }))],
            ['hết hạn mức', () => api.assess.and.resolveTo(job({ status: 'FAILED', errorCode: 'PROVIDER_CONFIGURATION' }))],
            ['hết hạn mức', () => api.assess.and.resolveTo(job({ status: 'QUEUED', errorCode: 'PROVIDER_BUSY' }))],
            ['đang không dùng được', () => api.assess.and.resolveTo(job({ status: 'FAILED', errorCode: 'PROVIDER_UNAVAILABLE' }))],
            ['đang không dùng được', () => api.assess.and.rejectWith(new ApiFailure(503, { code: 'ASSESSMENT_DISABLED' }))],
        ];
        for (const [reason, arrange] of reasons) {
            engines.choose('azure'); component.recording!.take = undefined; component.recording!.heard = undefined; check.calls.reset();
            api.upload.and.resolveTo(take); api.assess.and.resolveTo(job({})); arrange(); await component.score();
            expect(component.recording!.notice).withContext(reason).toContain(reason); expect(check).withContext(reason).toHaveBeenCalledTimes(1);
            expect(text()).withContext(reason).toContain('nghe rõ'); expect(component.engine).withContext(reason).toBe('device');
        }
        component.choose('azure'); expect(component.engine).toBe('azure');
    });
    it('reports a recording without a voice instead of changing over', async () => {
        api.assess.and.resolveTo(job({ status: 'FAILED', errorCode: 'SPEECH_NOT_RECOGNIZED' })); await component.score();
        expect(text()).toContain('Chưa nhận ra giọng nói'); expect(check).not.toHaveBeenCalled(); expect(component.engine).toBe('azure');
    });
    it('does not open the microphone or send the voice elsewhere by itself when changing over', async () => {
        api.upload.and.rejectWith(new ApiFailure(0, {})); (component.checker as { way: string }).way = 'again'; await component.score();
        expect(check).not.toHaveBeenCalled(); expect(text()).toContain('Đọc lại để máy nghe');
        (component.checker as { way: string }).way = 'recording'; component.refused = true; component.local = false; engines.choose('azure'); const ask = spyOn(component.consent!, 'ask');
        await component.score(); expect(check).not.toHaveBeenCalled(); expect(ask).not.toHaveBeenCalled();
    });
    it('uses this device from the start when the learner chose it', async () => {
        component.choose('device'); expect(text()).toContain('Kiểm tra từ'); expect(text()).not.toContain('Chấm phát âm');
        await component.checkWords(); expect(api.upload).not.toHaveBeenCalled(); expect(check).toHaveBeenCalledTimes(1);
    });
    it('stops waiting for a slow answer', fakeAsync(() => {
        api.assess.and.resolveTo(job({})); api.assessment.and.resolveTo(job({ status: 'PROCESSING' })); let failure: unknown;
        TestBed.inject(AzureCheckService).score(async () => take, () => true).catch(error => failure = error); tick(24000); expect(failure).toBeUndefined();
        tick(2000); expect((failure as AzureFailure).problem).toBe('slow'); tick(3000); const calls = api.assessment.calls.count(); tick(10000); expect(api.assessment).toHaveBeenCalledTimes(calls);
    }));
});

describe('Shadowing lesson activity', () => {
    it('does not create Blob URLs when loading finishes after navigation', async () => {
        const api = jasmine.createSpyObj<ShadowingManagement>('ShadowingManagement', ['exercise', 'takes', 'audio']); let resolve!: (value: ShadowingExercise) => void;
        api.exercise.and.returnValue(new Promise(value => resolve = value)); api.audio.and.resolveTo(new Blob(['model'])); api.takes.and.resolveTo({ items: [], page: 0, size: 20, totalElements: 0 });
        const component = new ShadowingActivityComponent(api); component.attemptId = '1'; component.position = 1;
        const create = spyOn(URL, 'createObjectURL').and.returnValue('blob:model'), loading = component.load();
        component.ngOnDestroy(); resolve(exercise); await loading; expect(create).not.toHaveBeenCalled();
    });
    it('can be finished after one recorded sentence, or skipped', async () => {
        const api = jasmine.createSpyObj<ShadowingManagement>('ShadowingManagement', ['exercise', 'takes', 'audio']);
        api.exercise.and.resolveTo(exercise); api.audio.and.resolveTo(new Blob(['model'])); api.takes.and.resolveTo({ items: [], page: 0, size: 20, totalElements: 0 });
        const component = new ShadowingActivityComponent(api); component.attemptId = '1'; component.position = 1; await component.load();
        const answer = spyOn(component.answerSubmit, 'emit'); component.complete('COMPLETED'); expect(answer).not.toHaveBeenCalled();
        component.sentences[0].practised = true; component.complete('COMPLETED'); expect(answer).toHaveBeenCalledOnceWith({ activityStatus: 'COMPLETED' }); component.ngOnDestroy();
    });
    it('asks before finishing or skipping drops a recording that was not saved', async () => {
        const api = jasmine.createSpyObj<ShadowingManagement>('ShadowingManagement', ['exercise', 'takes', 'audio']);
        api.exercise.and.resolveTo(exercise); api.audio.and.resolveTo(new Blob(['model'])); api.takes.and.resolveTo({ items: [], page: 0, size: 20, totalElements: 0 });
        const component = new ShadowingActivityComponent(api); component.attemptId = '1'; component.position = 1; await component.load(); component.sentences[0].practised = true;
        const practice = { unsaved: true, busy: false, stopSound: () => undefined }; component.practice = practice as unknown as VoicePracticeComponent;
        const answer = spyOn(component.answerSubmit, 'emit'), confirm = spyOn(window, 'confirm').and.returnValue(false);
        component.complete('COMPLETED'); component.complete('SKIPPED'); expect(confirm).toHaveBeenCalledTimes(2); expect(answer).not.toHaveBeenCalled();
        confirm.and.returnValue(true); component.complete('SKIPPED'); expect(answer).toHaveBeenCalledOnceWith({ activityStatus: 'SKIPPED' });
        practice.unsaved = false; confirm.calls.reset(); component.complete('COMPLETED'); expect(confirm).not.toHaveBeenCalled(); expect(answer).toHaveBeenCalledTimes(2); component.ngOnDestroy();
    });
    it('cleans up an already granted microphone if permission resolves after cancellation', async () => {
        const recorder = new AudioRecorder(new NgZone({})); let resolve!: (value: MediaStream) => void; const stopped = jasmine.createSpy('stop');
        spyOn(navigator.mediaDevices, 'getUserMedia').and.returnValue(new Promise(value => resolve = value));
        const start = recorder.start(30, () => undefined, () => undefined); recorder.cancel();
        resolve({ getTracks: () => [{ stop: stopped }] } as unknown as MediaStream); await start; expect(stopped).toHaveBeenCalled();
    });
});

describe('Private recording playback lifecycle', () => {
    it('does not create an audio URL after navigating away while downloading', async () => {
        const api = jasmine.createSpyObj<ShadowingManagement>('api', ['audio']); let resolve!: (blob: Blob) => void;
        api.audio.and.returnValue(new Promise(value => resolve = value)); const component = new RecordingListComponent(api, jasmine.createSpyObj<ListeningManagement>('speech', ['capabilities', 'agree']));
        const create = spyOn(URL, 'createObjectURL'); const play = component.play(take); component.ngOnDestroy(); resolve(new Blob(['voice'])); await play;
        expect(create).not.toHaveBeenCalled();
    });
    it('polls pending assessment results and stops polling after destruction', fakeAsync(() => {
        const api = jasmine.createSpyObj<ShadowingManagement>('api', ['assessment']); const component = new RecordingListComponent(api, jasmine.createSpyObj<ListeningManagement>('speech', ['capabilities', 'agree']));
        component.takes = [{ ...take, assessment: { id: 'job', takeId: take.id, status: 'QUEUED', errorCode: null, scores: null, updatedAt: take.createdAt } }];
        api.assessment.and.resolveTo({ ...component.takes[0].assessment!, status: 'SUCCEEDED' }); component.ngOnInit(); tick(2600);
        expect(component.takes[0].assessment?.status).toBe('SUCCEEDED'); component.ngOnDestroy(); tick(5000); expect(api.assessment).toHaveBeenCalledTimes(1);
    }));
});

describe('Sending a recording to be scored', () => {
    const consentNeeded = () => new ApiFailure(403, { code: 'CONSENT_REQUIRED' });
    it('asks once, names the region, and sends only after a yes', async () => {
        const api = jasmine.createSpyObj<ShadowingManagement>('api', ['assess']), speech = jasmine.createSpyObj<ListeningManagement>('speech', ['capabilities', 'agree']);
        speech.capabilities.and.resolveTo({ region: 'southeastasia', noticeVersion: 1 } as SpeechCapabilities); speech.agree.and.resolveTo();
        const component = new RecordingListComponent(api, speech), ask = jasmine.createSpy('ask').and.resolveTo(false), item = { ...take };
        component.consent = { ask } as unknown as SpeechConsentComponent; api.assess.and.rejectWith(consentNeeded());
        await component.assess(item); expect(ask).toHaveBeenCalledOnceWith('assessment', 'southeastasia'); expect(speech.agree).not.toHaveBeenCalled(); expect(component.error).toBe('');
        const job = { id: 'job', takeId: take.id, status: 'QUEUED' as const, errorCode: null, scores: null, updatedAt: take.createdAt };
        api.assess.and.returnValues(Promise.reject(consentNeeded()), Promise.resolve(job)); ask.and.resolveTo(true);
        await component.assess(item); expect(speech.agree).toHaveBeenCalledOnceWith(1); expect(item.assessment).toEqual(job);
    });
});
