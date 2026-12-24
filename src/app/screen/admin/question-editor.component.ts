import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { Answer, Area, Question } from '../../common/models/learning-api.model';
import { AdminDraft, AdminEvent, AdminMedia, AdminTemplate, VocabularyWord, DRAFT_LABELS } from '../../common/models/admin-authoring.model';
import { AdminManagement } from '../../data/management/admin-management';
import { errorMessage } from '../../data/services/learner/api-client.service';
import { UI } from '../../lib/components/learner/shared-ui';
import { QuestionComponent } from '../../lib/components/learner/question.component';
import { normalizeRecording } from '../../lib/components/learner/audio-recorder.service';
import { AREAS, LEVELS } from '../../lib/pipes/learner-label.pipe';
import { applyVocabulary, buildQuestion, EditorState, loadEditor, newEditor } from './question-builder';

@Component({ standalone: true, imports: [...UI, QuestionComponent], templateUrl: './question-editor.component.html',
    styles: [':host{display:block}.authoring-grid{display:grid;grid-template-columns:minmax(0,2fr) minmax(260px,1fr);gap:1.25rem}.authoring-option{display:flex;align-items:center;gap:.75rem;margin-bottom:.5rem}.authoring-option textarea{flex:1}.word-results{max-height:30rem;overflow:auto}.word-card{padding:1rem;border-bottom:1px solid #dee2e6}audio{width:100%}@media(max-width:900px){.authoring-grid{grid-template-columns:1fr}}'] })
export class AdminQuestionEditorComponent implements OnInit, OnDestroy {
    readonly areas = AREAS; readonly levels = LEVELS; readonly labels = DRAFT_LABELS;
    templates: AdminTemplate[] = []; skillTemplates: AdminTemplate[] = []; area: Area = 'VOCABULARY'; template?: AdminTemplate;
    state?: EditorState; draft?: AdminDraft; events: AdminEvent[] = []; media?: AdminMedia;
    loading = false; busy = false; previewing = false; dirty = false; editable = true; error = ''; notice = ''; reviewNote = '';
    searchText = ''; words: VocabularyWord[] = []; searching = false; searchError = ''; selectedWord?: VocabularyWord;
    audioTitle = ''; audioCredit = ''; audioUrl = ''; previewQuestion?: Question; previewMessage = '';
    private previewUrl = ''; private destroyed = false; private generation = 0; private searchGeneration = 0; private previewGeneration = 0;
    private timer?: ReturnType<typeof setTimeout>; private subscription?: Subscription;
    constructor(private api: AdminManagement, private route: ActivatedRoute, private router: Router) { }
    async ngOnInit() {
        this.loading = true;
        try { this.templates = await this.api.templates(); if (this.destroyed) return; this.subscription = this.route.paramMap.subscribe(params => void this.load(params.get('id'))); }
        catch (error) { this.error = errorMessage(error); this.loading = false; }
    }
    async load(id: string | null) {
        const generation = ++this.generation; this.loading = true; this.error = ''; this.notice = ''; this.clearPreview(); this.clearAudio();
        try {
            const draft = id ? await this.api.question(id) : undefined;
            if (this.destroyed || generation !== this.generation) return;
            const requestedArea = this.route.snapshot.queryParamMap.get('area');
            this.draft = draft; this.area = draft?.content.area || (this.areas.some(area => area.value === requestedArea) ? requestedArea as Area : 'VOCABULARY');
            this.skillTemplates = this.templates.filter(template => template.area === this.area); this.template = this.templates.find(template => template.key === draft?.content.templateKey) || this.skillTemplates[0];
            this.state = draft ? loadEditor(draft.content) : newEditor(this.template); this.editable = !draft || draft.status === 'DRAFT' || draft.status === 'REJECTED'; this.dirty = false; this.reviewNote = ''; this.events = []; this.media = undefined;
            if (draft && this.template?.key !== draft.content.templateKey) { this.state = undefined; this.editable = false; this.notice = 'Dạng câu hỏi này được tạo từ gói bài học và không sửa được bằng mẫu. Hãy sửa trong gói rồi nhập lại.'; return; }
            if (draft) { const events = await this.api.events(draft.id); if (this.destroyed || generation !== this.generation) return; this.events = events; }
            if (this.state.mediaId) {
                const media = await this.api.media(this.state.mediaId); const blob = await this.api.audio(media.id);
                if (this.destroyed || generation !== this.generation) return; this.media = media; this.audioCredit = media.sourceCredit; this.audioTitle = media.title; this.audioUrl = URL.createObjectURL(blob);
            }
        } catch (error) { if (!this.destroyed && generation === this.generation) this.error = errorMessage(error); }
        finally { if (generation === this.generation) this.loading = false; }
    }
    markDirty() { if (this.editable) this.dirty = true; }
    changeArea(area: Area) {
        if (!this.editable || this.dirty && !window.confirm('Đổi kỹ năng sẽ thay form đang nhập. Tiếp tục?')) return;
        this.area = area; this.skillTemplates = this.templates.filter(template => template.area === area); this.chooseTemplate(this.skillTemplates[0]);
    }
    changeTemplate(key: string) {
        if (!this.editable || this.dirty && !window.confirm('Đổi mẫu sẽ thay nội dung form đang nhập. Tiếp tục?')) return;
        const template = this.templates.find(item => item.key === key); if (template) this.chooseTemplate(template);
    }
    private chooseTemplate(template: AdminTemplate) { this.template = template; this.state = newEditor(template, this.state?.level); this.dirty = true; this.clearPreview(); this.clearAudio(); this.media = undefined; this.selectedWord = undefined; }
    searchWords() {
        clearTimeout(this.timer); const generation = ++this.searchGeneration; this.searchError = '';
        if (this.searchText.trim().length < 2) { this.words = []; this.searching = false; return; }
        this.searching = true;
        this.timer = setTimeout(async () => {
            try { const words = await this.api.words(this.searchText.trim()); if (!this.destroyed && generation === this.searchGeneration) this.words = words; }
            catch (error) { if (!this.destroyed && generation === this.searchGeneration) this.searchError = errorMessage(error); }
            finally { if (generation === this.searchGeneration) this.searching = false; }
        }, 250);
    }
    async useWord(word: VocabularyWord) {
        if (!this.state || !this.template || !this.editable || this.busy) return;
        const template = this.template, generation = this.generation; this.selectedWord = word;
        const before = this.state; this.state = applyVocabulary(template, before, word, []); this.dirty = true;
        try {
            const alternatives = await this.api.alternatives(word.senseId);
            if (this.destroyed || generation !== this.generation || this.selectedWord?.senseId !== word.senseId || this.template?.key !== template.key) return;
            const filled = applyVocabulary(template, before, word, alternatives);
            if (JSON.stringify(this.state?.options) === JSON.stringify(applyVocabulary(template, before, word, []).options)) this.state!.options = filled.options;
        } catch { this.searchError = 'Đã chọn từ. Chưa lấy được phương án gợi ý; bạn có thể điền các phương án còn lại.'; }
    }
    async uploadAudio(event: Event) {
        const input = event.target as HTMLInputElement, file = input.files?.[0]; input.value = '';
        if (!file || !this.state || !this.editable || this.busy) return;
        if (!this.audioTitle.trim() || !this.audioCredit.trim()) { this.error = 'Nhập tên audio và nguồn/quyền sử dụng trước khi chọn file.'; return; }
        if (file.size > 25 * 1024 * 1024) { this.error = 'Chọn file audio nhỏ hơn 25 MB, tối đa 5 phút.'; return; }
        const generation = this.generation; this.busy = true; this.error = '';
        try {
            // Decode on the device; upload a canonical WAV that BE can validate without FFmpeg.
            const wav = await normalizeRecording(file, 300, true);
            if (this.destroyed || generation !== this.generation) return;
            const media = await this.api.upload(this.audioTitle.trim(), this.audioCredit.trim(), wav);
            if (this.destroyed || generation !== this.generation) return;
            this.clearAudio(); this.clearPreview(); this.media = media; this.state.mediaId = media.id; this.audioUrl = URL.createObjectURL(wav); this.dirty = true;
            if (this.template?.type === 'SELF_RECORDING' && !this.state.segments.length) this.addSegment();
        } catch (error) { if (!this.destroyed && generation === this.generation) this.error = error instanceof Error && !(error as { status?: number }).status ? error.message : errorMessage(error); }
        finally { if (generation === this.generation) this.busy = false; }
    }
    splitEvidence() { if (this.state) { this.state.evidence = (this.state.context.match(/[^.!?]+[.!?]+|[^.!?]+$/g) || []).map(text => text.trim()).filter(Boolean); this.state.evidenceIndex = 0; this.dirty = true; } }
    addSegment() {
        if (!this.state) return; const start = this.state.segments.at(-1)?.endMs || 0;
        this.state.segments.push({ startMs: start, endMs: Math.min(start + 10000, this.media?.durationMs || start + 10000), text: this.state.segments.length ? '' : this.state.text, focusNote: '' }); this.dirty = true;
    }
    segmentTime(index: number, key: 'startMs' | 'endMs', seconds: number) { if (this.state) { this.state.segments[index][key] = Math.round(seconds * 1000); this.dirty = true; } }
    removeOption(index: number) { if (this.state && this.state.options.length > 2) { this.state.options.splice(index, 1); this.state.correctIndex = 0; this.dirty = true; } }
    async save(submit = false) {
        if (this.busy || !this.state || !this.template || !this.editable) return;
        const generation = this.generation;
        this.busy = true; this.error = ''; this.notice = '';
        try {
            const content = buildQuestion(this.template, this.state, submit); const result = await this.api.save(content, this.draft);
            if (this.destroyed || generation !== this.generation) return;
            this.draft = result; this.dirty = false;
            if (submit) this.draft = await this.api.submit(result);
            if (this.destroyed || generation !== this.generation) return;
            this.state = loadEditor(this.draft.content); this.dirty = false;
            this.editable = this.draft.status === 'DRAFT' || this.draft.status === 'REJECTED'; this.notice = submit ? 'Đã gửi vào hàng chờ duyệt.' : 'Đã lưu nháp.';
            if (!this.route.snapshot.paramMap.get('id')) await this.router.navigate(['/admin/questions', this.draft.id]);
            this.events = await this.api.events(this.draft.id);
        } catch (error) { if (!this.destroyed && generation === this.generation) this.error = error instanceof Error && !(error as { status?: number }).status ? error.message : errorMessage(error); }
        finally { if (generation === this.generation) this.busy = false; }
    }
    async preview(answer?: Answer) {
        if (!this.state || !this.template || this.previewing) return; this.previewing = true; this.error = '';
        const generation = this.generation, previewGeneration = ++this.previewGeneration;
        try {
            const content = buildQuestion(this.template, this.state);
            const result = await this.api.preview(content, answer);
            if (this.destroyed || generation !== this.generation || previewGeneration !== this.previewGeneration) return;
            const prompt = structuredClone(result.definition.prompt);
            if (content.mediaId && !this.previewUrl) {
                const audio = await this.api.audio(content.mediaId);
                if (this.destroyed || generation !== this.generation || previewGeneration !== this.previewGeneration) return;
                this.previewUrl = URL.createObjectURL(audio);
            }
            if (this.previewUrl) prompt.audioUrl = this.previewUrl;
            this.previewQuestion = { position: 1, questionVersionId: answer && this.previewQuestion ? this.previewQuestion.questionVersionId : crypto.randomUUID(), type: result.definition.type, prompt };
            this.previewMessage = result.grade ? result.grade.graded ? result.grade.correct ? 'Câu trả lời được chấm đúng.' : 'Câu trả lời được chấm sai.' : 'Hoạt động tự thu không tính điểm đúng/sai.' : '';
        } catch (error) { if (!this.destroyed && generation === this.generation && previewGeneration === this.previewGeneration) this.error = error instanceof Error && !(error as { status?: number }).status ? error.message : errorMessage(error); }
        finally { if (previewGeneration === this.previewGeneration) this.previewing = false; }
    }
    async review(approve: boolean) {
        if (!this.draft || this.draft.status !== 'PENDING_REVIEW' || this.busy) return;
        if (!approve && !this.reviewNote.trim()) { this.error = 'Nhập lý do cần chỉnh sửa để người tạo biết cách sửa.'; return; }
        this.busy = true; this.error = '';
        try { this.draft = await this.api.review(this.draft, approve, this.reviewNote.trim()); this.editable = !approve; this.dirty = false; this.notice = approve ? 'Đã duyệt. Có thể chọn câu hỏi này khi ghép bài học.' : 'Đã trả lại để chỉnh sửa.'; this.events = await this.api.events(this.draft.id); }
        catch (error) { this.error = errorMessage(error); } finally { this.busy = false; }
    }
    async copy(revision: boolean) {
        if (!this.draft || this.busy) return; this.busy = true; this.error = '';
        if (this.dirty) { this.busy = false; this.error = 'Lưu nháp trước khi nhân bản hoặc tạo phiên bản mới.'; return; }
        try { const copy = await this.api.copy(this.draft.id, revision); this.dirty = false; await this.router.navigate(['/admin/questions', copy.id]); }
        catch (error) { this.error = errorMessage(error); } finally { this.busy = false; }
    }
    canLeave() { return !this.dirty || window.confirm('Còn thay đổi chưa lưu. Rời trang và bỏ các thay đổi này?'); }
    private clearPreview() { this.previewGeneration++; this.previewing = false; if (this.previewUrl) URL.revokeObjectURL(this.previewUrl); this.previewUrl = ''; this.previewQuestion = undefined; this.previewMessage = ''; }
    private clearAudio() { if (this.audioUrl) URL.revokeObjectURL(this.audioUrl); this.audioUrl = ''; }
    ngOnDestroy() { this.destroyed = true; this.generation++; this.searchGeneration++; clearTimeout(this.timer); this.subscription?.unsubscribe(); this.clearAudio(); this.clearPreview(); }
}
