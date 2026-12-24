import { Component } from '@angular/core';
import { Answer, Feedback, Question } from '../../common/models/learning-api.model';
import { UI } from '../../lib/components/learner/shared-ui';
import { QuestionComponent } from '../../lib/components/learner/question.component';
import { AREAS } from '../../lib/pipes/learner-label.pipe';
import { LearnerSession } from '../../core/auth/learner-session.service';
/** A fixed example that runs in the browser only; the real question component shows what practice looks like. */
const SAMPLE: Question = {
    position: 1, questionVersionId: 'sample', type: 'SINGLE_CHOICE',
    prompt: { instruction: 'Chọn từ đúng để điền vào chỗ trống', text: 'She ___ a decision yesterday.', options: [{ id: 'did', text: 'did' }, { id: 'made', text: 'made' }, { id: 'had', text: 'had' }], tiles: [], sentences: [], errorSegments: [] },
};
const SAMPLE_FEEDBACK: Feedback = { correctOptionIds: ['made'], acceptedText: [], acceptedOrders: [], correctEvidenceIds: [], errorSegmentId: null, explanation: 'Tiếng Anh dùng “make a decision” cho “ra quyết định”. “Yesterday” cần thì quá khứ, nên chọn “made”.', example: null, transcript: null };
@Component({ standalone: true, imports: [...UI, QuestionComponent], templateUrl: './welcome.component.html' })
export class WelcomeComponent {
    readonly areas = AREAS;
    readonly sample = SAMPLE;
    feedback: Feedback | null = null;
    answer: Answer | null = null;
    correct = false;
    constructor(public session: LearnerSession) { }
    check(answer: Answer) { this.answer = answer; this.correct = answer.optionId === 'made'; this.feedback = SAMPLE_FEEDBACK; }
}
