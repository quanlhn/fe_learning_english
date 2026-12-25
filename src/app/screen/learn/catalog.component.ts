import { Component, DestroyRef, ElementRef, inject, OnInit, ViewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { Area, Catalog, LearningOverview, Lesson, Level, TopicOutline } from '../../common/models/learning-api.model';
import { LearningManagement } from '../../data/management/learning-management';
import { PendingOperation } from '../../core/state/pending-operation';
import { RecentActivityService } from '../../core/state/recent-activity.service';
import { FilterChange, FilterTopics, LessonFilterComponent } from '../../lib/components/learner/lesson-filter.component';
import { UI } from '../../lib/components/learner/shared-ui';
import { PageController } from '../../lib/components/learner/page-controller';
import { AREAS, LABELS, LEVELS, lessonTitle } from '../../lib/pipes/learner-label.pipe';
import { VocabularyBrowserComponent } from './vocabulary-browser.component';
interface TopicRow { key: string; title: string; summary: string; lessons: number; completed: number; inProgress: boolean; suggested: boolean; }
@Component({ standalone: true, imports: [...UI, LessonFilterComponent, VocabularyBrowserComponent], templateUrl: './catalog.component.html' })
export class CatalogComponent extends PageController implements OnInit {
    private readonly destroyRef = inject(DestroyRef);
    @ViewChild('listTitle')
    listTitle?: ElementRef<HTMLElement>;
    readonly areas = AREAS;
    area: Area = 'VOCABULARY';
    areaLabel = '';
    level: Level | undefined;
    selectedLevel?: Level;
    topic = '';
    title = '';
    summary = '';
    filterTopics: FilterTopics[] = [];
    /** Topics are listed first; a chosen topic shows its lessons. */
    topics: TopicRow[] = [];
    catalog?: Catalog;
    levels: { level: Level; lessons: number }[] = [];
    suggestedId = '';
    startingId = '';
    readonly pending = new PendingOperation<{ lessonId: string; requestId: string }>();
    private overview?: LearningOverview;
    private page = 0;
    private generation = 0;
    private listed?: Area;
    private focusList = false;
    constructor(private route: ActivatedRoute, private router: Router, private api: LearningManagement, private recent: RecentActivityService) { super(); }
    ngOnInit() {
        // The URL owns the filters, so Back, reload and shared links all show the same list.
        this.route.queryParamMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(params => { this.read(params); if (this.area !== 'VOCABULARY') void this.load(); });
    }
    private read(params: ParamMap) {
        this.area = AREAS.find(item => item.value === this.recent.area(params))?.value || 'VOCABULARY';
        this.areaLabel = LABELS[this.area];
        // Vocabulary has its own filters and keeps them in the URL itself.
        if (this.area === 'VOCABULARY') { ++this.generation; this.clear(); this.dropLoad(); return; }
        this.level = LEVELS.find(item => item === params.get('level'));
        this.topic = params.get('topic') || '';
        this.page = Math.max(0, Number.parseInt(params.get('page') || '1', 10) - 1 || 0);
        this.recent.catalogParams = { area: this.area, level: this.level || null, topic: this.topic || null, page: this.page ? this.page + 1 : null };
    }
    async load() {
        const generation = ++this.generation;
        // A changed filter keeps the old list until the new one arrives; another skill starts empty.
        if (this.listed !== this.area) this.clear();
        await this.loadTask(async () => {
            const [outline, overview] = await Promise.all([this.api.topics(this.area, this.level), this.overview || this.api.overview()]);
            // Older generated lessons share one topic name; identical rows help nobody, so list their lessons directly.
            const titles = outline.topics.map(topic => lessonTitle(topic.title));
            const grouped = titles.length > 1 && new Set(titles).size === titles.length;
            const catalog = this.topic || !grouped ? await this.api.catalog(this.area, this.level, this.topic || undefined, this.page) : undefined;
            if (generation !== this.generation) return;
            this.overview = overview;
            this.selectedLevel = outline.selectedLevel;
            this.levels = LEVELS.map(level => ({ level, lessons: overview.levels.find(item => item.area === this.area && item.level === level)?.lessons || 0 }));
            this.filterTopics = grouped ? [{ title: '', topics: outline.topics.map((topic, index) => ({ key: topic.key, title: titles[index] })) }] : [];
            this.title = this.topic ? lessonTitle(outline.topics.find(topic => topic.key === this.topic)?.title) || 'Chủ đề' : `${this.areaLabel} ${outline.selectedLevel}`;
            const lessons = outline.topics.reduce((sum, topic) => sum + topic.lessons, 0);
            this.summary = catalog ? `${catalog.totalElements} bài` : `${outline.topics.length} chủ đề, ${lessons} bài`;
            this.listed = this.area;
            this.catalog = catalog;
            this.topics = catalog ? [] : this.rows(outline);
            if (catalog) this.suggestedId = (catalog.items.find(item => item.status === 'IN_PROGRESS') || catalog.items.find(item => item.status === 'NOT_STARTED'))?.id || '';
            if (this.focusList) setTimeout(() => { window.scrollTo({ top: 0 }); this.listTitle?.nativeElement.focus({ preventScroll: true }); });
        });
        if (generation === this.generation) this.focusList = false;
    }
    private clear() { this.catalog = undefined; this.topics = []; this.filterTopics = []; this.levels = []; this.listed = this.selectedLevel = undefined; }
    private rows(outline: TopicOutline): TopicRow[] {
        const next = outline.topics.find(topic => topic.inProgress) || outline.topics.find(topic => topic.completedLessons < topic.lessons);
        return outline.topics.map(topic => ({
            key: topic.key, title: lessonTitle(topic.title), lessons: topic.lessons, completed: topic.completedLessons, inProgress: topic.inProgress, suggested: topic === next,
            summary: `${topic.lessons} bài` + (topic.completedLessons ? `, xong ${topic.completedLessons}` : '') + (topic.gradedAnswers ? `, đúng ${Math.round(topic.correctAnswers / topic.gradedAnswers * 100)}%` : ''),
        }));
    }
    /** Opening or leaving a topic is a step Back returns from; the other filters only refine the page. */
    go(change: FilterChange, step = false) { return this.router.navigate([], { relativeTo: this.route, queryParams: { area: this.area, level: this.level || null, topic: this.topic || null, page: null, ...change }, replaceUrl: !step }); }
    /** The pressed card or button leaves the page, so the keyboard continues from the list title. */
    open(change: FilterChange) { this.focusList = true; return this.go(change, true); }
    /** Every level has its own topics. */
    filter(change: FilterChange) { return 'topic' in change ? this.go(change, true) : this.go({ ...change, topic: null }); }
    changePage(page: number) { return this.go({ page: page ? page + 1 : null }).then(() => window.scrollTo({ top: 0 })); }
    start(lesson: Lesson) {
        this.startingId = lesson.id;
        return this.action(async () => {
            if (lesson.status === 'IN_PROGRESS') {
                const attempt = await this.api.continueLesson(lesson.id);
                await this.router.navigate(['/learn/attempts', attempt.id]);
                return;
            }
            // Read the theory first; practice starts from the lesson page.
            if (lesson.hasTheory) { await this.router.navigate(['/learn/lessons', lesson.id]); return; }
            // A retry of the same lesson reuses its request; another lesson needs its own.
            let request = this.pending.obtain(() => ({ lessonId: lesson.id, requestId: crypto.randomUUID() }));
            if (request.lessonId !== lesson.id) {
                this.pending.clear();
                request = this.pending.obtain(() => ({ lessonId: lesson.id, requestId: crypto.randomUUID() }));
            }
            const attempt = await this.api.start(lesson.id, request.requestId);
            this.pending.clear();
            await this.router.navigate(['/learn/attempts', attempt.id]);
        }, error => this.pending.reject(error));
    }
}
