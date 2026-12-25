import { Component, EventEmitter, Input, OnChanges, OnDestroy, Output, SimpleChanges, ViewChild } from '@angular/core';
import { Answer } from '../../../common/models/learning-api.model';
import { ShadowingExercise } from '../../../common/models/shadowing.model';
import { ShadowingManagement } from '../../../data/management/shadowing-management';
import { errorMessage } from '../../../data/services/learner/api-client.service';
import { SentenceStepsComponent } from './sentence-steps.component';
import { UI } from './shared-ui';
import { VoicePracticeComponent, VoiceSentence } from './voice-practice.component';

/** The recording activity of a lesson. One recorded sentence is enough to finish it; saving is the learner's choice. */
@Component({ selector: 'app-shadowing-activity', standalone: true, imports: [...UI, SentenceStepsComponent, VoicePracticeComponent], templateUrl: './shadowing-activity.component.html',
    styles: [':host{display:block}.activity-title{margin-bottom:12px;font-size:16px;font-weight:500;color:var(--muted)}.activity-end{margin-top:24px;padding-top:20px;border-top:1px solid var(--line)}.activity-end p{margin:12px 0 0;font-size:15px}'] })
export class ShadowingActivityComponent implements OnChanges, OnDestroy {
    @Input({ required: true }) attemptId!: string;
    @Input({ required: true }) position!: number;
    @Input() disabled = false;
    @Input() retryPending = false;
    @Output() answerSubmit = new EventEmitter<Answer>();
    @ViewChild(VoicePracticeComponent) practice?: VoicePracticeComponent;
    exercise?: ShadowingExercise; sentences: VoiceSentence[] = []; current = 0;
    loading = false; error = '';
    private modelUrl = ''; private generation = 0;
    constructor(private api: ShadowingManagement) { }
    ngOnChanges(changes: SimpleChanges) { if (changes['attemptId'] || changes['position']) void this.load(); }
    /** Leaving now would lose a recording. */
    get unsaved() { return !!this.practice?.unsaved; }
    get recorded() { return this.sentences.some(sentence => sentence.practised); }
    async load() {
        this.clear(); const generation = this.generation; this.loading = true; this.error = '';
        try {
            const exercise = await this.api.exercise(this.attemptId, this.position);
            const [audio, takes] = await Promise.all([this.api.audio(exercise.audioUrl), this.api.takes(this.attemptId)]);
            if (generation !== this.generation) return;
            const url = this.modelUrl = URL.createObjectURL(audio);
            const saved = new Set(takes.items.filter(take => take.questionPosition === this.position && take.available).map(take => take.segmentId));
            this.exercise = exercise;
            this.sentences = exercise.segments.map(segment => ({
                id: segment.id, text: segment.text, note: segment.focusNote, locale: exercise.locale, audio, practised: saved.has(segment.id), progress: null,
                source: { kind: 'file', url, startMs: segment.startMs, endMs: segment.endMs }, owner: { attemptId: this.attemptId, position: this.position, segmentId: segment.id },
            }));
        } catch (error) { if (generation === this.generation) this.error = errorMessage(error); }
        finally { if (generation === this.generation) this.loading = false; }
    }
    go(index: number) { if (!this.practice?.busy && this.sentences[index]) this.current = index; }
    complete(status: 'COMPLETED' | 'SKIPPED') {
        if (this.disabled || this.practice?.busy || status === 'COMPLETED' && !this.recorded) return;
        // The next question replaces this screen, and with it every recording that was not saved.
        if (this.unsaved && !window.confirm('Có bản thu chưa lưu. Bỏ các bản thu này và đi tiếp?')) return;
        this.practice?.stopSound(); this.answerSubmit.emit({ activityStatus: status });
    }
    private clear() { this.generation++; if (this.modelUrl) URL.revokeObjectURL(this.modelUrl); this.modelUrl = ''; this.exercise = undefined; this.sentences = []; this.current = 0; }
    ngOnDestroy() { this.clear(); }
}
