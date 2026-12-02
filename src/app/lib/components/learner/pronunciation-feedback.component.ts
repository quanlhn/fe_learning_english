import { Component, Input } from '@angular/core';
import { SpeechAssessment } from '../../../common/models/shadowing.model';
import { UI } from './shared-ui';

@Component({ selector: 'app-pronunciation-feedback', standalone: true, imports: [...UI], template: `
@if (assessment; as result) {
    @if (result.status === 'QUEUED' || result.status === 'PROCESSING') { <p role="status">Đang phân tích phát âm. Bạn có thể tiếp tục học và xem lại trong Bản thu của tôi.</p> }
    @if (result.status === 'FAILED') { <p class="field-error" role="alert">{{ result.errorCode === 'SPEECH_NOT_RECOGNIZED' ? 'Chưa nhận ra giọng nói. Hãy thử thu lại ở nơi yên tĩnh.' : 'Chưa chấm được bản thu. Bản thu vẫn được giữ để nghe lại.' }}</p> }
    @if (result.status === 'CANCELLED') { <p class="muted">Đánh giá đã được hủy.</p> }
    @if (result.scores; as scores) {
        <p class="muted">Điểm tham khảo cho luyện tập, hiển thị riêng với điểm bài học.</p>
        <div class="metric-row">
            <div><strong>{{ scores.overall | number:'1.0-1' }}</strong><br>Tổng quan /100</div>
            <div><strong>{{ scores.accuracy | number:'1.0-1' }}</strong><br>Phát âm</div>
            <div><strong>{{ scores.fluency | number:'1.0-1' }}</strong><br>Trôi chảy</div>
            <div><strong>{{ scores.completeness | number:'1.0-1' }}</strong><br>Đọc đủ</div>
            @if (scores.prosody !== null) { <div><strong>{{ scores.prosody | number:'1.0-1' }}</strong><br>Nhịp và ngữ điệu</div> }
        </div>
        <p>Hệ thống nghe được: {{ scores.recognizedText }}</p>
        <div class="d-flex flex-wrap gap-2">@for (word of scores.words; track $index) {
            <details class="surface p-2" [class.border-danger]="word.errorType !== 'None'">
                <summary>{{ word.word }} · {{ word.accuracy === null ? 'Chưa có điểm' : (word.accuracy | number:'1.0-0') }}</summary>
                <p>{{ word.errorType === 'Omission' ? 'Thiếu từ' : word.errorType === 'Insertion' ? 'Thừa từ' : word.errorType === 'Mispronunciation' ? 'Cần luyện thêm cách phát âm' : word.errorType === 'None' ? 'Đã nhận dạng' : 'Cần chú ý nhịp và ngắt nghỉ' }}</p>
                @for (phoneme of word.phonemes; track $index) { <span class="me-2">/{{ phoneme.phoneme }}/ {{ phoneme.accuracy | number:'1.0-0' }}</span> }
            </details>
        }</div>
    }
}` })
export class PronunciationFeedbackComponent { @Input() assessment: SpeechAssessment | null = null; }
