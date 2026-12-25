import { Component, OnInit } from '@angular/core';
import { ShadowingTakePage } from '../../common/models/shadowing.model';
import { SpeechCapabilities } from '../../common/models/listening.model';
import { BrowserSharing, SpeechPermissionService } from '../../core/speech/speech-permission.service';
import { ListeningManagement } from '../../data/management/listening-management';
import { ShadowingManagement } from '../../data/management/shadowing-management';
import { UI } from '../../lib/components/learner/shared-ui';
import { PageController } from '../../lib/components/learner/page-controller';
import { RecordingListComponent } from '../../lib/components/learner/recording-list.component';

@Component({ standalone: true, imports: [...UI, RecordingListComponent], template: `
<app-page-header title="Bản thu của tôi" subtitle="Chỉ mình bạn nghe được các bản thu này.">
    <a routerLink="/speaking" class="btn btn-outline-primary">Luyện nghe nói</a>
</app-page-header>
<p class="muted">Mỗi bản thu được giữ đến ngày ghi bên dưới. Hết hạn thì vẫn còn điểm chấm; nếu bạn tự xóa thì mất cả điểm.</p>
<app-page-state [loading]="loading" [error]="error" (retry)="load(page)" />
@if (data && !loading) {
    @if (!data.assessmentEnabled) { <p class="muted">Hiện chưa chấm phát âm tự động được. Bạn vẫn nghe lại và tự so sánh với mẫu.</p> }
    <app-recording-list [takes]="data.items" [assessmentEnabled]="data.assessmentEnabled ?? false" (changed)="load(page)" />
    <app-paginator [page]="page" [size]="data.size" [total]="data.totalElements" [busy]="loading" (pageChange)="load($event)" />
}
<section class="surface sharing" aria-labelledby="sharing-title">
    <h2 id="sharing-title">Gửi dữ liệu ra ngoài</h2>
    <ul class="sharing-list">
        @if (speech?.assessmentEnabled || speech?.consented) {
            <li><div><strong>Chấm phát âm</strong><span class="muted">Bản thu bạn chọn chấm được gửi tới Microsoft Azure{{ speech?.region ? ', vùng ' + speech?.region : '' }}.</span></div>
                @if (speech?.consented) { <button type="button" class="btn btn-outline-primary" [disabled]="busy" (click)="withdraw()">Thôi cho phép</button> } @else { <span class="muted">Hỏi khi bạn bấm chấm</span> }</li>
        }
        @for (item of sharing; track item.kind) {
            <li><div><strong>{{ item.title }}</strong><span class="muted">{{ item.text }}</span></div>
                <button type="button" class="btn btn-outline-primary" [attr.aria-label]="(item.allowed ? 'Thôi cho phép ' : 'Cho phép ') + item.title" (click)="toggle(item)">{{ item.allowed ? 'Thôi cho phép' : 'Cho phép' }}</button></li>
        }
    </ul>
</section>` })
export class RecordingsComponent extends PageController implements OnInit {
    data?: ShadowingTakePage; page = 0;
    speech?: SpeechCapabilities;
    readonly sharing: { kind: BrowserSharing; title: string; text: string; allowed: boolean }[] = [
        { kind: 'word-check', title: 'Trình duyệt nghe từ', text: 'Trình duyệt có thể gửi giọng đọc của bạn tới nhà cung cấp trình duyệt để nhận dạng.', allowed: false },
        { kind: 'remote-voice', title: 'Giọng đọc qua mạng', text: 'Trình duyệt gửi câu cần đọc tới dịch vụ giọng đọc của nhà cung cấp trình duyệt.', allowed: false },
    ];
    constructor(private api: ShadowingManagement, private listening: ListeningManagement, private permission: SpeechPermissionService) { super(); }
    ngOnInit() {
        this.sharing.forEach(item => item.allowed = !!this.permission.get(item.kind));
        void this.load(); void this.listening.capabilities().then(value => this.speech = value, () => undefined);
    }
    toggle(item: { kind: BrowserSharing; allowed: boolean }) { item.allowed = !item.allowed; this.permission.set(item.kind, item.allowed); }
    /** Recordings still waiting to be scored are cancelled by the server. */
    withdraw() { return this.action(async () => { await this.listening.withdraw(); this.speech = await this.listening.capabilities(); await this.load(this.page); }); }
    load(page = 0) { return this.loadTask(async () => { const data = await this.api.takes(undefined, page); this.page = page; this.data = data; }); }
}
