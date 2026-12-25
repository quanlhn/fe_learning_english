import { fakeAsync, flushMicrotasks, TestBed, tick } from '@angular/core/testing';
import { Recommendation } from '../../../common/models/learning-api.model';
import { AdminBulkResult } from '../../../common/models/admin-authoring.model';
import { LearningManagement } from '../../../data/management/learning-management';
import { suggestion } from '../../../screen/today/today.component';
import { EvidencePipe, TextLanguagePipe } from '../../pipes/learner-label.pipe';
import { AudioPlayerComponent } from './audio-player.component';
import { BulkSelection } from './bulk-selection';
import { GroupIconComponent } from './group-icon.component';
import { LessonNoteComponent } from './lesson-note.component';

describe('Lesson tools', () => {
    afterEach(() => localStorage.removeItem('learner-audio-rate'));
    function player(seconds: number, remember = false) {
        const fixture = TestBed.createComponent(AudioPlayerComponent);
        document.body.appendChild(fixture.nativeElement);
        fixture.componentRef.setInput('src', ''); fixture.componentRef.setInput('rememberRate', remember); fixture.detectChanges();
        const audio = fixture.componentInstance.audio.nativeElement;
        spyOnProperty(audio, 'duration').and.returnValue(seconds);
        fixture.componentInstance.sync(); fixture.detectChanges();
        const find = <T extends HTMLElement>(selector: string) => fixture.nativeElement.querySelector(selector) as T;
        const press = (target: HTMLElement, key: string) => { target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true })); fixture.detectChanges(); };
        const click = (target: HTMLElement) => { target.click(); fixture.detectChanges(); };
        return { fixture, page: fixture.componentInstance, audio, find, press, click };
    }
    it('changes speed in a small panel, in steps of 0.05 between 0.5 and 2', () => {
        const { page, audio, find, press, click } = player(90);
        expect(find('.speed-panel')).toBeNull();
        click(find('.audio-rate')); expect(find('.audio-rate').getAttribute('aria-expanded')).toBe('true');
        const presets = [...find('.speed-presets').querySelectorAll('button')];
        expect(presets.map(button => button.textContent)).toEqual(['0.5×', '0.75×', '1×', '1.25×', '1.5×']);
        const [slower, faster] = [...find('.speed-slider').querySelectorAll('button')];
        page.setRate(0.8); click(faster); expect(audio.playbackRate).toBe(0.85); expect(page.rate).toBe(0.85);
        click(presets[0]); click(slower); expect(page.rate).toBe(0.5); expect(slower.getAttribute('aria-disabled')).toBe('true'); expect(slower.disabled).toBeFalse();
        page.setRate(2); click(faster); expect(page.rate).toBe(2); expect(faster.getAttribute('aria-disabled')).toBe('true');
        const slider = find<HTMLInputElement>('.speed-slider input');
        slider.value = '1.35'; slider.dispatchEvent(new Event('input'));
        expect(audio.playbackRate).toBe(1.35); expect(audio.preservesPitch).toBeTrue();
        press(find('.speed-panel'), 'Escape'); expect(find('.speed-panel')).toBeNull(); expect(document.activeElement).toBe(find('.audio-rate'));
        expect(find('.audio-rate').textContent).toBe('1.35×'); expect(find('[aria-pressed="true"]')).toBeNull();
        click(find('.audio-rate')); click(document.body); expect(find('.speed-panel')).toBeNull();
    });
    it('seeks with the arrow keys from the play button, by a shorter step in a short clip', () => {
        const { audio, find, press } = player(90);
        press(find('.audio-play'), 'ArrowRight'); expect(audio.currentTime).toBe(5);
        press(find('.audio-track input'), 'ArrowRight'); expect(audio.currentTime).toBe(10);
        press(find('.audio-play'), 'ArrowLeft'); expect(audio.currentTime).toBe(5);
        const word = player(4);
        expect(word.find('.audio-skip')).toBeNull(); expect(word.find('.audio-rate')).not.toBeNull();
        word.press(word.find('.audio-play'), 'ArrowRight'); expect(word.audio.currentTime).toBe(1);
    });
    it('opens the speed panel above the player when there is no room below, and shows how far both sliders are', () => {
        const { fixture, audio, find, press, click } = player(90);
        press(find('.audio-play'), 'ArrowRight'); expect(audio.currentTime).toBe(5);
        audio.dispatchEvent(new Event('timeupdate')); fixture.detectChanges();
        expect(parseFloat(find('.audio-track input').style.getPropertyValue('--fill'))).toBeCloseTo(100 / 18, 1);
        const box = find('.audio-player'); box.style.cssText = 'position:fixed;left:0;right:0;top:0';
        click(find('.audio-rate')); expect(find('.speed-panel').classList).not.toContain('above');
        expect(parseFloat(find('.speed-slider input').style.getPropertyValue('--fill'))).toBeCloseTo(100 / 3, 1);
        click(find('.audio-rate')); box.style.cssText = 'position:fixed;left:0;right:0;bottom:0';
        click(find('.audio-rate')); expect(find('.speed-panel').classList).toContain('above');
        fixture.nativeElement.remove();
    });
    it('has a drawing for known vocabulary groups and a neutral one for others', () => {
        const drawing = (group: string) => { const fixture = TestBed.createComponent(GroupIconComponent); fixture.componentRef.setInput('group', group); fixture.detectChanges(); return fixture.componentInstance.drawing; };
        const other = drawing('nhom-moi'), known = ['dong-vat', 'the-gioi-tu-nhien', 'khac'].map(drawing);
        expect(other).toBeTruthy(); expect(new Set([other, ...known]).size).toBe(4);
    });
    it('remembers the speed for listening clips only', () => {
        player(90).page.setRate(0.75); expect(localStorage.getItem('learner-audio-rate')).toBeNull();
        player(90, true).page.setRate(0.75); expect(localStorage.getItem('learner-audio-rate')).toBe('0.75');
        expect(player(90, true).page.rate).toBe(0.75); expect(player(90).page.rate).toBe(1);
        localStorage.setItem('learner-audio-rate', '9'); expect(player(90, true).page.rate).toBe(1);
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
