import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { Area, Catalog, LearningOverview, Lesson, Level, TopicOutline } from '../../common/models/learning-api.model';
import { LearningManagement } from '../../data/management/learning-management';
import { PendingOperation } from '../../core/state/pending-operation';
import { RecentActivityService } from '../../core/state/recent-activity.service';
import { UI } from '../../lib/components/learner/shared-ui';
import { PageController } from '../../lib/components/learner/page-controller';
import { AREAS, LABELS, LEVELS, lessonTitle } from '../../lib/pipes/learner-label.pipe';
import { VocabularyBrowserComponent } from './vocabulary-browser.component';
interface TopicRow { key: string; title: string; summary: string; lessons: number; completed: number; inProgress: boolean; suggested: boolean; }
@Component({ standalone: true, imports: [...UI, VocabularyBrowserComponent], templateUrl: './catalog.component.html' })
export class CatalogComponent extends PageController implements OnInit {
    private readonly destroyRef = inject(DestroyRef);
    readonly areas = AREAS;
    area: Area = 'GRAMMAR';
    areaLabel = '';
    level: Level | undefined;
    selectedLevel?: Level;
    topic = '';
    topicTitle = '';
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
    constructor(private route: ActivatedRoute, private router: Router, private api: LearningManagement, private recent: RecentActivityService) { super(); }
    ngOnInit() {
        // The URL owns the filters, so Back, reload and shared links all show the same list.
        this.route.queryParamMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(params => { this.read(params); if (this.area !== 'VOCABULARY') void this.load(); });
    }
    private read(params: ParamMap) {
        this.area = AREAS.find(item => item.value === params.get('area'))?.value || 'GRAMMAR';
        this.areaLabel = LABELS[this.area];
        // Vocabulary has its own filters and keeps them in the URL itself.
        if (this.area === 'VOCABULARY') { ++this.generation; this.catalog = undefined; this.topics = []; this.loading = false; this.error = ''; return; }
        this.level = LEVELS.find(item => item === params.get('level'));
        this.topic = params.get('topic') || '';
        this.page = Math.max(0, Number.parseInt(params.get('page') || '1', 10) - 1 || 0);
        this.recent.catalogParams = { area: this.area, level: this.level || null, topic: this.topic || null, page: this.page ? this.page + 1 : null };
    }
    async load() {
        const generation = ++this.generation;
        this.catalog = undefined;
        this.topics = [];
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
            this.topicTitle = lessonTitle(outline.topics.find(topic => topic.key === this.topic)?.title);
            this.catalog = catalog;
            if (catalog) this.suggestedId = (catalog.items.find(item => item.status === 'IN_PROGRESS') || catalog.items.find(item => item.status === 'NOT_STARTED'))?.id || '';
            else this.topics = this.rows(outline);
        });
    }
    private rows(outline: TopicOutline): TopicRow[] {
        const next = outline.topics.find(topic => topic.inProgress) || outline.topics.find(topic => topic.completedLessons < topic.lessons);
        return outline.topics.map(topic => ({
            key: topic.key, title: lessonTitle(topic.title), lessons: topic.lessons, completed: topic.completedLessons, inProgress: topic.inProgress, suggested: topic === next,
            summary: `${topic.lessons} bài` + (topic.completedLessons ? `, xong ${topic.completedLessons}` : '') + (topic.gradedAnswers ? `, đúng ${Math.round(topic.correctAnswers / topic.gradedAnswers * 100)}%` : ''),
        }));
    }
    go(change: Record<string, string | number | null>) { return this.router.navigate([], { relativeTo: this.route, queryParams: { area: this.area, level: this.level || null, topic: this.topic || null, page: null, ...change }, replaceUrl: true }); }
    changePage(page: number) { return this.go({ page: page ? page + 1 : null }).then(() => window.scrollTo({ top: 0 })); }
    open(lesson: Lesson) {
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
