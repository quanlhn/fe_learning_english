import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Answer, MatchConfig, Room, SubmitRequest } from '../../common/models/learning-api.model';
import { MatchManagement } from '../../data/management/match-management';
import { PendingOperation } from '../../core/state/pending-operation';
import { UI } from '../../lib/components/learner/shared-ui';
import { PageController } from '../../lib/components/learner/page-controller';
import { QuestionComponent } from '../../lib/components/learner/question.component';
import { MatchConfigComponent } from '../../lib/components/learner/match-config.component';
import { errorMessage, isMissing } from '../../data/services/learner/api-client.service';
export function deadlineRemaining(deadline: string | null, serverTime: string, receivedAt: number, now: number): number { return deadline ? Math.max(0, Math.ceil((Date.parse(deadline) - Date.parse(serverTime) - (now - receivedAt)) / 1000)) : 0; }
@Component({ standalone: true, imports: [...UI, QuestionComponent, MatchConfigComponent], templateUrl: './room.component.html' })
export class RoomComponent extends PageController implements OnInit, OnDestroy {
    private readonly route = inject(ActivatedRoute);
    readonly id = this.route.snapshot.paramMap.get('id')!;
    room?: Room;
    config?: MatchConfig;
    valid = true;
    ready = false;
    canStart = false;
    seconds = 0;
    invite = '';
    copied = false;
    confirmLeave = false;
    private pollTimer?: ReturnType<typeof setTimeout>;
    private clock?: ReturnType<typeof setInterval>;
    private disposed = false;
    private polling = false;
    private receivedAt = 0;
    private ended = '';
    readonly pending = new PendingOperation<{
        position: number;
        request: SubmitRequest;
    }>();
    constructor(private router: Router, private api: MatchManagement) { super(); }
    ngOnInit() { void this.load(); this.clock = setInterval(() => this.tick(), 200); }
    async load() {
        if (this.polling || this.disposed)
            return;
        clearTimeout(this.pollTimer);
        this.polling = true;
        if (!this.room)
            this.loading = true;
        try {
            const room = await this.api.room(this.id);
            if (!this.disposed) {
                this.apply(room);
                this.error = '';
            }
        }
        catch (e) {
            if (!this.disposed)
            {
                this.error = errorMessage(e);
                // The room is gone for this player; asking again cannot bring it back.
                this.missing = isMissing(e);
                if (this.missing) this.room = undefined;
            }
        }
        finally {
            this.polling = false;
            this.loading = false;
            if (!this.disposed && !this.missing && this.room?.status !== 'FINISHED')
                this.pollTimer = setTimeout(() => { if (!this.busy)
                    void this.load();
                else
                    this.pollTimer = setTimeout(() => void this.load(), 500); }, this.room?.ownSubmission ? 1000 : 2000);
        }
    }
    private apply(room: Room) {
        this.room = room;
        this.receivedAt = Date.now();
        this.tick();
        this.ready = !!room.players.find(p => p.playerId === room.selfPlayerId)?.ready;
        this.canStart = room.host && room.players.length >= 2 && room.players.every(p => p.ready);
        if (!this.config)
            this.config = structuredClone(room.config);
        this.invite = window.location.origin + '/play?code=' + room.code;
        if (room.status === 'FINISHED' && !this.pending.pending)
            void this.router.navigate(['/play/rooms', this.id, 'result']);
    }
    private tick() { if (this.room)
        this.seconds = deadlineRemaining(this.room.deadline, this.room.serverTime, this.receivedAt, Date.now());
        // Ask for the next question as soon as this one ends, once, instead of waiting for the next poll.
        if (this.room?.deadline && !this.seconds && this.room.deadline !== this.ended && !this.busy && !this.polling) { this.ended = this.room.deadline; void this.load(); } }
    toggleReady() { return this.action(async () => this.apply(await this.api.ready(this.id, !this.ready))); }
    saveConfig() { return this.action(async () => { this.apply(await this.api.configure(this.id, this.config!)); this.notice = 'Đã đổi cài đặt. Mọi người cần bấm sẵn sàng lại.'; }); }
    leave() { return this.action(async () => { await this.api.leave(this.id); this.disposed = true; clearTimeout(this.pollTimer); await this.router.navigate(['/play']); }); }
    start() { return this.action(async () => this.apply(await this.api.start(this.id))); }
    submit(answer: Answer) { if (!this.room?.currentQuestion || this.seconds <= 0 || this.room.ownSubmission)
        return Promise.resolve(); this.pending.obtain(() => ({ position: this.room!.currentQuestion!.position, request: { requestId: crypto.randomUUID(), answer } })); return this.retryAnswer(); }
    retryAnswer() {
        return this.action(async () => {
            const pending = this.pending.obtain(() => { throw new Error('No pending answer'); });
            await this.api.submit(this.id, pending.position, pending.request);
            this.pending.clear();
            this.apply(await this.api.room(this.id));
            this.notice = 'Đã gửi đáp án. Chờ câu tiếp theo.';
        }, error => this.pending.reject(error));
    }
    async copyInvite() { try {
        await navigator.clipboard.writeText(this.invite);
        this.copied = true;
    }
    catch {
        this.notice = 'Không tự sao chép được. Hãy chọn đường dẫn trong ô và chép bằng tay.';
    } }
    ngOnDestroy() { this.disposed = true; clearTimeout(this.pollTimer); clearInterval(this.clock); }
}
