import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { debounceTime, Subject } from 'rxjs';
import { Lesson, LessonKind, Level, Page, VocabularyCategory, VocabularyOutline } from '../../common/models/learning-api.model';
import { RecentActivityService } from '../../core/state/recent-activity.service';
import { LearningManagement } from '../../data/management/learning-management';
import { PageController } from '../../lib/components/learner/page-controller';
import { UI } from '../../lib/components/learner/shared-ui';
import { LEVELS, lessonTitle } from '../../lib/pipes/learner-label.pipe';
export const LESSON_KINDS: { value: LessonKind; label: string }[] = [{ value: 'WORD', label: 'Từ theo chủ đề' }, { value: 'IDIOM', label: 'Thành ngữ' }, { value: 'COLLOCATION', label: 'Kết hợp từ' }];
interface TopicRow { key: string; title: string; summary: string; lessons: number; completed: number; categories: VocabularyCategory[]; }
/** Vocabulary lessons by topic and category; the level only narrows the list. */
@Component({ selector: 'app-vocabulary-browser', standalone: true, imports: [...UI], templateUrl: './vocabulary-browser.component.html' })
export class VocabularyBrowserComponent extends PageController implements OnInit {
    private readonly destroyRef = inject(DestroyRef);
    readonly kinds = LESSON_KINDS;
    kind: LessonKind = 'WORD';
    level?: Level;
    category = '';
    search = '';
    levels: { level: Level; lessons: number }[] = [];
    allLessons = 0;
    groups: { title: string; topics: TopicRow[] }[] = [];
    topic?: TopicRow;
    lessons?: Page<Lesson>;
    readonly typed = new Subject<string>();
    private topicKey = '';
    private query = '';
    private page = 0;
    private generation = 0;
    private outline?: VocabularyOutline;
    constructor(private route: ActivatedRoute, private router: Router, private api: LearningManagement, private recent: RecentActivityService) { super(); }
    ngOnInit() {
        this.typed.pipe(debounceTime(300), takeUntilDestroyed(this.destroyRef)).subscribe(text => { if (text.trim() !== this.query) void this.go({ q: text.trim() || null }); });
        this.route.queryParamMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(params => { if (params.get('area') === 'VOCABULARY') { this.read(params); void this.load(); } });
    }
    private read(params: ParamMap) {
        this.kind = LESSON_KINDS.find(item => item.value === params.get('kind'))?.value || 'WORD';
        this.level = LEVELS.find(item => item === params.get('level'));
        this.topicKey = params.get('topic') || '';
        this.category = params.get('category') || '';
        const query = params.get('q') || '';
        if (query !== this.query) this.search = query;
        this.query = query;
        this.page = Math.max(0, Number.parseInt(params.get('page') || '1', 10) - 1 || 0);
        this.recent.catalogParams = { area: 'VOCABULARY', kind: this.kind, level: this.level || null, topic: this.topicKey || null, category: this.category || null, q: this.query || null, page: this.page ? this.page + 1 : null };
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
            const groups = outline.groups.map(group => ({ title: group.title || 'Bài tổng hợp', general: !group.title, topics: group.topics.map(topic => ({
                key: topic.key, title: lessonTitle(topic.title), lessons: topic.lessons, completed: topic.completedLessons, categories: topic.categories,
                summary: `${topic.categories.length > 1 ? topic.categories.length + ' danh mục, ' : ''}${topic.lessons} bài` + (topic.completedLessons ? `, xong ${topic.completedLessons}` : ''),
            })) }));
            this.groups = [...groups.filter(group => !group.general), ...groups.filter(group => group.general)];
            this.topic = this.groups.flatMap(group => group.topics).find(topic => topic.key === this.topicKey);
            this.lessons = lessons;
        });
    }
    /** Opening or leaving a topic is a step Back returns from; the other filters only refine the page. */
    go(change: Record<string, string | number | null>) { return this.router.navigate([], { relativeTo: this.route, queryParams: { ...this.recent.catalogParams, page: null, ...change }, replaceUrl: !('topic' in change) }); }
    changePage(page: number) { return this.go({ page: page ? page + 1 : null }).then(() => window.scrollTo({ top: 0 })); }
}
