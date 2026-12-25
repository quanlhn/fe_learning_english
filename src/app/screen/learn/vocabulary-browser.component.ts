import { Component, DestroyRef, ElementRef, inject, OnInit, ViewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { debounceTime, Subject } from 'rxjs';
import { Lesson, LessonKind, Level, Page, VocabularyCategory, VocabularyOutline } from '../../common/models/learning-api.model';
import { LearnerSession } from '../../core/auth/learner-session.service';
import { RecentActivityService } from '../../core/state/recent-activity.service';
import { LearningManagement } from '../../data/management/learning-management';
import { FilterChange, LessonFilterComponent } from '../../lib/components/learner/lesson-filter.component';
import { GroupIconComponent } from '../../lib/components/learner/group-icon.component';
import { PageController } from '../../lib/components/learner/page-controller';
import { UI } from '../../lib/components/learner/shared-ui';
import { LEVELS, lessonTitle } from '../../lib/pipes/learner-label.pipe';
import { RemoveVietnameseDiacritics } from '../../lib/pipes/removeVietnameseDiacritics';
export const LESSON_KINDS: { value: LessonKind; label: string }[] = [{ value: 'WORD', label: 'Từ theo chủ đề' }, { value: 'IDIOM', label: 'Thành ngữ' }, { value: 'COLLOCATION', label: 'Kết hợp từ' }];
interface TopicRow { key: string; title: string; summary: string; preview: string; lessons: number; completed: number; categories: VocabularyCategory[]; }
interface GroupRow { key: string; title: string; summary: string; preview: string; lessons: number; completed: number; topics: TopicRow[]; }
/** What the list shows, with its title and where "back" leads. */
interface View { title: string; summary: string; icon?: string; back?: FilterChange; cards: Card[]; }
/** A group or a topic; the whole card opens it. */
interface Card { icon?: string; key: string; title: string; summary: string; preview: string; lessons: number; completed: number; opens: FilterChange; }
/** Lessons that belong to no group. */
const GENERAL_KEY = 'khac';
export const ALL_LEVELS = 'all';
const diacritics = new RemoveVietnameseDiacritics();
function groupKey(title: string): string { return title ? diacritics.transform(title).toLowerCase().replace(/[^a-z0-9]+/g, '-') : GENERAL_KEY; }
function count(lessons: number, completed: number): string { return `${lessons} bài` + (completed ? `, xong ${completed}` : ''); }
/** Vocabulary lessons in three steps: group, topic, lessons. Search and filters skip the steps. */
@Component({ selector: 'app-vocabulary-browser', standalone: true, imports: [...UI, GroupIconComponent, LessonFilterComponent], templateUrl: './vocabulary-browser.component.html' })
export class VocabularyBrowserComponent extends PageController implements OnInit {
    private readonly destroyRef = inject(DestroyRef);
    private readonly session = inject(LearnerSession);
    @ViewChild('listTitle')
    listTitle?: ElementRef<HTMLElement>;
    readonly kinds = LESSON_KINDS;
    kind: LessonKind = 'WORD';
    /** Set when the list is not the default kind. */
    otherKind = '';
    /** The learner's own level unless the address names one; ALL_LEVELS in the address lists every level. */
    level?: Level;
    ownLevel?: Level;
    category = '';
    search = '';
    searchHint = '';
    levels: { level: Level; lessons: number }[] = [];
    allLessons = 0;
    active = 0;
    groups: GroupRow[] = [];
    group?: GroupRow;
    topic?: TopicRow;
    topicKey = '';
    lessons?: Page<Lesson>;
    view?: View;
    /** null drops what was typed but not searched yet. */
    readonly typed = new Subject<string | null>();
    private groupParam = '';
    private query = '';
    private page = 0;
    private generation = 0;
    private outline?: VocabularyOutline;
    private focusList = false;
    constructor(private route: ActivatedRoute, private router: Router, private api: LearningManagement, private recent: RecentActivityService) { super(); }
    ngOnInit() {
        this.typed.pipe(debounceTime(300), takeUntilDestroyed(this.destroyRef)).subscribe(text => { if (text !== null && text.trim() !== this.query) void this.go({ q: text.trim() || null }); });
        this.route.queryParamMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(params => { if (this.recent.area(params) === 'VOCABULARY') { this.read(params); void this.load(); } });
    }
    private read(params: ParamMap) {
        this.kind = LESSON_KINDS.find(item => item.value === params.get('kind'))?.value || 'WORD';
        this.otherKind = this.kind === 'WORD' ? '' : LESSON_KINDS.find(item => item.value === this.kind)!.label;
        const level = params.get('level'), chosen = level === ALL_LEVELS ? ALL_LEVELS : LEVELS.find(item => item === level);
        this.ownLevel = this.session.account?.effectiveLevels.VOCABULARY;
        this.level = chosen === ALL_LEVELS ? undefined : chosen || this.ownLevel;
        this.groupParam = params.get('group') || '';
        this.topicKey = params.get('topic') || '';
        this.category = params.get('category') || '';
        const query = params.get('q') || '';
        if (query !== this.query) this.search = query;
        this.query = query;
        this.page = Math.max(0, Number.parseInt(params.get('page') || '1', 10) - 1 || 0);
        this.active = [this.otherKind, this.level !== this.ownLevel].filter(Boolean).length;
        this.recent.catalogParams = { area: 'VOCABULARY', kind: this.kind, level: chosen || null, group: this.groupParam || null, topic: this.topicKey || null, category: this.category || null, q: this.query || null, page: this.page ? this.page + 1 : null };
    }
    async load() {
        const generation = ++this.generation;
        await this.loadTask(async () => {
            const same = this.outline?.kind === this.kind && (this.outline.level || undefined) === this.level;
            const filter = { kind: this.kind, level: this.level, topic: this.topicKey || undefined, category: this.category || undefined, q: this.query || undefined, page: this.page };
            const [outline, lessons] = await Promise.all([same ? this.outline! : this.api.vocabularyTopics(this.kind, this.level), this.topicKey || this.query ? this.api.vocabularyLessons(filter) : undefined]);
            if (generation !== this.generation) return;
            this.outline = outline;
            this.levels = LEVELS.map(level => ({ level, lessons: outline.levels.find(item => item.level === level)?.lessons || 0 }));
            this.allLessons = outline.levels.reduce((sum, item) => sum + item.lessons, 0);
            const groups = this.rows(outline);
            this.groups = [...groups.filter(group => group.key !== GENERAL_KEY), ...groups.filter(group => group.key === GENERAL_KEY)];
            const previous = this.topic;
            const topic = this.groups.flatMap(group => group.topics).find(item => item.key === this.topicKey);
            this.group = this.groups.find(group => group.key === this.groupParam) || this.groups.find(group => topic && group.topics.includes(topic)) || (this.groups.length === 1 ? this.groups[0] : undefined);
            // A topic without lessons at this level is missing from the outline but keeps its name on the page.
            this.topic = topic || (previous?.key === this.topicKey ? { ...previous, lessons: 0, categories: [], summary: count(0, 0) } : undefined);
            this.lessons = lessons;
            this.searchHint = this.topic ? `Tìm trong ${this.topic.title}` : 'Tìm chủ đề, bài hoặc từ tiếng Anh';
            this.view = this.describe();
            if (this.focusList) setTimeout(() => { window.scrollTo({ top: 0 }); this.listTitle?.nativeElement.focus({ preventScroll: true }); });
        });
        if (generation === this.generation) this.focusList = false;
    }
    private rows(outline: VocabularyOutline): GroupRow[] {
        return outline.groups.map(group => {
            const topics = group.topics.map(topic => ({
                key: topic.key, title: lessonTitle(topic.title), lessons: topic.lessons, completed: topic.completedLessons, categories: topic.categories,
                summary: `${topic.categories.length > 1 ? topic.categories.length + ' danh mục, ' : ''}${count(topic.lessons, topic.completedLessons)}`,
                preview: topic.categories.length > 1 ? topic.categories.map(item => item.title).join(', ') : '',
            }));
            const lessons = topics.reduce((sum, topic) => sum + topic.lessons, 0), completed = topics.reduce((sum, topic) => sum + topic.completed, 0);
            const single = topics.length === 1 ? topics[0] : undefined;
            return {
                key: groupKey(group.title), title: group.title || 'Bài tổng hợp', topics, lessons, completed,
                summary: single ? single.summary : `${topics.length} chủ đề, ${count(lessons, completed)}`,
                preview: single ? single.preview : topics.map(topic => topic.title).join(', '),
            };
        });
    }
    private describe(): View {
        const lessons = this.lessons, several = this.groups.length > 1, icon = several ? this.group?.key : undefined;
        if (lessons && this.topicKey) {
            const group = several && this.group && this.group.topics.length > 1 ? this.group.key : null;
            return { cards: [], icon, title: this.topic?.title || 'Chủ đề', summary: this.query ? `${lessons.totalElements} bài khớp “${this.query}”` : this.topic?.summary || `${lessons.totalElements} bài`, back: { group, topic: null, category: null, q: null } };
        }
        if (lessons) return { cards: [], title: `Kết quả cho “${this.query}”`, summary: `${lessons.totalElements} bài`, back: { q: null } };
        const kind = LESSON_KINDS.find(item => item.value === this.kind)!.label;
        const group = this.group;
        if (group) return { icon, cards: group.topics.map(topic => ({ ...topic, opens: { group: several ? group.key : null, topic: topic.key, category: null } })), title: several ? group.title : kind, summary: `${group.topics.length} chủ đề, ${count(group.lessons, group.completed)}`, back: several ? { group: null } : undefined };
        // A group with one topic would only repeat it, so its card opens the topic.
        const cards = this.groups.map(item => ({ ...item, icon: item.key, opens: item.topics.length === 1 ? { group: null, topic: item.topics[0].key, category: null } : { group: item.key, topic: null, category: null } }));
        return { cards, title: kind, summary: `${this.groups.length} nhóm, ${count(this.groups.reduce((sum, group) => sum + group.lessons, 0), this.groups.reduce((sum, group) => sum + group.completed, 0))}` };
    }
    /** Opening or leaving a group or topic is a step Back returns from; the other filters only refine the page. */
    go(change: FilterChange) { return this.router.navigate([], { relativeTo: this.route, queryParams: { ...this.recent.catalogParams, page: null, ...change }, replaceUrl: !('topic' in change || 'group' in change) }); }
    /** The pressed card or button leaves the page, so the keyboard continues from the list title. */
    open(change: FilterChange) {
        this.focusList = true;
        this.search = this.query;
        this.typed.next(null);
        return this.go(change);
    }
    filter(change: FilterChange) {
        if ('level' in change) change = { ...change, level: change['level'] ?? ALL_LEVELS };
        if ('kind' in change) return this.go({ ...change, group: null, topic: null, category: null });
        if (!('topic' in change)) return this.go(change);
        const group = this.groups.find(item => item.topics.some(topic => topic.key === change['topic']));
        return this.go({ ...change, category: null, group: group && group.topics.length > 1 ? group.key : null });
    }
    changePage(page: number) { return this.go({ page: page ? page + 1 : null }).then(() => window.scrollTo({ top: 0 })); }
}
