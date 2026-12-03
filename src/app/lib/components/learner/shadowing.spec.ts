import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { AppConfig } from '../../../core/config/app.config';
import { ShadowingManagement } from '../../../data/management/shadowing-management';
import { ApiFailure } from '../../../data/services/learner/api-client.service';
import { RecordingUpload, ShadowingExercise, ShadowingTake } from '../../../common/models/shadowing.model';
import { AudioRecorder, encodePcmWav } from './audio-recorder.service';
import { ShadowingActivityComponent } from './shadowing-activity.component';
import { RecordingListComponent } from './recording-list.component';

const segment = { id: '11111111-1111-4111-8111-111111111111', position: 1, startMs: 0, endMs: 1000, text: 'Good morning.', focusNote: null };
const exercise: ShadowingExercise = { questionVersionId: 'version', text: 'Good morning.', locale: 'en-US', audioUrl: '/api/shadowing/exercises/11111111-1111-4111-8111-111111111111/audio', sourceCredit: 'Test', segments: [segment], assessmentEnabled: false, maxDurationSeconds: 30, maxBytes: 2097152, retentionDays: 7 };
const take: ShadowingTake = { id: '22222222-2222-4222-8222-222222222222', attemptId: 1, questionPosition: 1, questionVersionId: 'version', segmentId: segment.id, referenceText: segment.text, mode: 'SHADOWING', playbackRate: 1, durationMs: 1000, createdAt: '2030-01-01T00:00:00Z', expiresAt: '2030-01-08T00:00:00Z', available: true, assessment: null };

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

describe('Shadowing lifecycle and replay integrity', () => {
    let api: jasmine.SpyObj<ShadowingManagement>; let recorder: AudioRecorder; let component: ShadowingActivityComponent;
    beforeEach(() => {
        api = jasmine.createSpyObj('ShadowingManagement', ['exercise', 'takes', 'audio', 'upload']); recorder = new AudioRecorder();
        component = new ShadowingActivityComponent(api, recorder); component.attemptId = '1'; component.position = 1;
        component.exercise = exercise; component.segment = segment;
    });
    afterEach(() => component.ngOnDestroy());
    it('keeps identical audio/context/request ID when an upload response is lost', async () => {
        const value: RecordingUpload = { attemptId: '1', position: 1, segmentId: segment.id, requestId: 'original', mode: 'SHADOWING', playbackRate: 1, audio: new Blob(['audio']) };
        component.pending = value; component.listened = true;
        api.upload.and.rejectWith(new ApiFailure(0, {})); await component.save();
        expect(component.pending).toBe(value); expect(component.saved).toBeFalse();
        api.upload.and.resolveTo(take); await component.save();
        expect(api.upload.calls.argsFor(0)[0]).toBe(value); expect(api.upload.calls.argsFor(1)[0]).toBe(value); expect(component.saved).toBeTrue();
    });
    it('does not silently discard an unsaved take when changing segments or skipping', () => {
        component.pending = { attemptId: '1', position: 1, segmentId: segment.id, requestId: 'id', mode: 'SHADOWING', playbackRate: 1, audio: new Blob(['audio']) };
        spyOn(component.answerSubmit, 'emit'); component.select({ ...segment, id: 'other' }); component.complete('SKIPPED');
        expect(component.segment?.id).toBe(segment.id); expect(component.answerSubmit.emit).not.toHaveBeenCalled();
    });
    it('does not reload or lose a pending upload when parent busy/disabled inputs change', () => {
        spyOn(component, 'load'); const value = {} as RecordingUpload; component.pending = value; component.disabled = true;
        component.ngOnChanges({ disabled: { previousValue: false, currentValue: true, firstChange: false, isFirstChange: () => false } });
        expect(component.load).not.toHaveBeenCalled(); expect(component.pending).toBe(value);
    });
    it('cancels the countdown without requesting microphone access after navigation', fakeAsync(() => {
        spyOn(recorder, 'start').and.resolveTo(); const recording = component.record();
        expect(component.countdown).toBe(3); tick(1000); expect(component.countdown).toBe(2);
        component.ngOnDestroy(); tick(4000); expect(recorder.start).not.toHaveBeenCalled();
        void recording;
    }));
    it('plays the whole reference without stopping at the first segment boundary', async () => {
        const audio = { currentTime: 0, playbackRate: 1, play: jasmine.createSpy('play').and.resolveTo(), pause: jasmine.createSpy('pause') };
        component.sample = { nativeElement: audio } as unknown as NonNullable<ShadowingActivityComponent['sample']>;
        await component.playAll(); audio.currentTime = 1.1; component.timeUpdate();
        expect(audio.pause).not.toHaveBeenCalled(); expect(component.playingAll).toBeTrue();
    });
    it('does not create Blob URLs when loading finishes after navigation', async () => {
        let resolve!: (value: ShadowingExercise) => void;
        api.exercise.and.returnValue(new Promise(value => resolve = value)); api.audio.and.resolveTo(new Blob(['model'])); api.takes.and.resolveTo({ items: [], page: 0, size: 20, totalElements: 0 });
        const create = spyOn(URL, 'createObjectURL').and.returnValue('blob:model'); const loading = component.load();
        component.ngOnDestroy(); resolve(exercise); await loading; expect(create).not.toHaveBeenCalled();
    });
    it('cleans up an already granted microphone if permission resolves after cancellation', async () => {
        let resolve!: (value: MediaStream) => void; const stopped = jasmine.createSpy('stop');
        spyOn(navigator.mediaDevices, 'getUserMedia').and.returnValue(new Promise(value => resolve = value));
        const start = recorder.start(30, () => undefined, () => undefined); recorder.cancel();
        resolve({ getTracks: () => [{ stop: stopped }] } as unknown as MediaStream); await start; expect(stopped).toHaveBeenCalled();
    });
});

describe('Private recording playback lifecycle', () => {
    it('does not create an audio URL after navigating away while downloading', async () => {
        const api = jasmine.createSpyObj<ShadowingManagement>('api', ['audio']); let resolve!: (blob: Blob) => void;
        api.audio.and.returnValue(new Promise(value => resolve = value)); const component = new RecordingListComponent(api);
        const create = spyOn(URL, 'createObjectURL'); const play = component.play(take); component.ngOnDestroy(); resolve(new Blob(['voice'])); await play;
        expect(create).not.toHaveBeenCalled();
    });
    it('polls pending assessment results and stops polling after destruction', fakeAsync(() => {
        const api = jasmine.createSpyObj<ShadowingManagement>('api', ['assessment']); const component = new RecordingListComponent(api);
        component.takes = [{ ...take, assessment: { id: 'job', takeId: take.id, status: 'QUEUED', errorCode: null, scores: null, updatedAt: take.createdAt } }];
        api.assessment.and.resolveTo({ ...component.takes[0].assessment!, status: 'SUCCEEDED' }); component.ngOnInit(); tick(2600);
        expect(component.takes[0].assessment?.status).toBe('SUCCEEDED'); component.ngOnDestroy(); tick(5000); expect(api.assessment).toHaveBeenCalledTimes(1);
    }));
});
