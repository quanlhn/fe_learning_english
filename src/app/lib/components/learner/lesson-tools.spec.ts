import { fakeAsync, flushMicrotasks, TestBed, tick } from '@angular/core/testing';
import { Recommendation } from '../../../common/models/learning-api.model';
import { AdminBulkResult } from '../../../common/models/admin-authoring.model';
import { LearningManagement } from '../../../data/management/learning-management';
import { suggestion } from '../../../screen/today/today.component';
import { EvidencePipe, TextLanguagePipe } from '../../pipes/learner-label.pipe';
import { AudioPlayerComponent } from './audio-player.component';
import { BulkSelection } from './bulk-selection';
import { LessonNoteComponent } from './lesson-note.component';

describe('Lesson tools', () => {
    it('changes speed from buttons and the slider only for long clips', () => {
        const fixture = TestBed.createComponent(AudioPlayerComponent);
        fixture.componentRef.setInput('src', ''); fixture.detectChanges();
        const player = fixture.componentInstance, audio = player.audio.nativeElement;
        expect(fixture.nativeElement.querySelector('.audio-tools')).toBeNull();
        spyOnProperty(audio, 'duration').and.returnValue(90);
        player.sync(); fixture.detectChanges();
        const buttons: HTMLButtonElement[] = [...fixture.nativeElement.querySelectorAll('.audio-speeds button')];
        expect(buttons.map(button => button.textContent)).toEqual(['0.5×', '0.75×', '1×', '1.25×', '1.5×']);
        buttons[0].click(); expect(audio.playbackRate).toBe(0.5);
        const slider: HTMLInputElement = fixture.nativeElement.querySelector('.audio-slider input');
        slider.value = '1.35'; slider.dispatchEvent(new Event('input')); fixture.detectChanges();
        expect(audio.playbackRate).toBe(1.35); expect(audio.preservesPitch).toBeTrue();
        expect(fixture.nativeElement.querySelector('[aria-pressed="true"]')).toBeNull();
    });
    it('saves notes after typing stops, keeps text on failure and saves again', fakeAsync(() => {
        const api = jasmine.createSpyObj<LearningManagement>('api', ['note', 'saveNote']);
        api.note.and.resolveTo({ lessonId: 'l', body: 'old', updatedAt: null });
        api.saveNote.and.rejectWith(new Error('offline'));
        const note = new LessonNoteComponent(api); note.lessonId = 'l'; note.ngOnChanges(); flushMicrotasks();
        expect(note.body).toBe('old');
        note.body = 'n'; note.changed(); tick(300); note.body = 'new'; note.changed(); tick(799);
        expect(api.saveNote).not.toHaveBeenCalled(); tick(1);
        expect(api.saveNote.calls.allArgs()).toEqual([['l', 'new']]); expect(note.state).toBe('save-failed'); expect(note.body).toBe('new');
        api.saveNote.and.resolveTo({ lessonId: 'l', body: 'new', updatedAt: 'now' });
        note.ngOnDestroy(); flushMicrotasks();
        expect(api.saveNote).toHaveBeenCalledTimes(2); expect(note.state).toBe('saved');
    }));
    it('sends large selections in batches and keeps unsent items selected', async () => {
        const bulk = new BulkSelection(); bulk.add(Array.from({ length: 230 }, (_, i) => 'id' + i));
        const sizes: number[] = [];
        await bulk.run(async ids => {
            sizes.push(ids.length);
            if (sizes.length === 3) throw new Error('offline');
            return { succeeded: 99, failed: 1, items: ids.map((id, i) => ({ id, title: id, success: i > 0, code: i ? null : 'ALREADY_APPROVED' })) } as AdminBulkResult;
        }, 'duyệt');
        expect(sizes).toEqual([100, 100, 30]); expect(bulk.count).toBe(30);
        expect(bulk.message).toContain('Đã duyệt 198 mục. Bỏ qua 2 mục'); expect(bulk.failures.length).toBe(20);
    });
    it('explains every suggestion with the learner’s own numbers', () => {
        const base: Recommendation = { kind: 'NEXT', area: 'READING', level: 'B2', lessonId: 'l', lessonTitle: 'Desert', topicTitle: 'Địa điểm', attemptId: null, answeredQuestions: null, totalQuestions: null, gradedAnswers: null, correctAnswers: null, dueItems: null, lastPractisedAt: null };
        expect(suggestion(base).reason).toBe('Bạn chưa luyện Đọc lần nào.');
        expect(suggestion({ ...base, kind: 'PRACTISE_AGAIN', gradedAnswers: 8, correctAnswers: 3 }).reason).toContain('3/8 câu ở chủ đề Đọc “Địa điểm”');
        expect(suggestion({ ...base, kind: 'REVIEW', dueItems: 30 }).reason).toContain('Mỗi lượt 20 câu, khoảng 10 phút');
        expect(suggestion({ ...base, kind: 'CONTINUE', attemptId: 9, answeredQuestions: 2, totalQuestions: 8 }).link).toEqual(['/learn/attempts', 9]);
    });
    it('marks the evidence sentence and picks the question language', () => {
        expect(new EvidencePipe().transform('One. Two. Three.', 'Two.')).toEqual({ before: 'One. ', match: 'Two.', after: ' Three.' });
        expect(new EvidencePipe().transform('One.', 'Missing.').before).toBe('One.');
        expect(new TextLanguagePipe().transform('Trọng âm rơi vào đâu?')).toBe('vi'); expect(new TextLanguagePipe().transform('What is it?')).toBe('en');
    });
});
