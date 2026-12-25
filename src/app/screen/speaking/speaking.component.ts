import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Params, Router } from '@angular/router';
import { Level } from '../../common/models/learning-api.model';
import { LibraryLesson, ListeningSetPage, ShadowingLibrary } from '../../common/models/listening.model';
import { ListeningManagement } from '../../data/management/listening-management';
import { PageController } from '../../lib/components/learner/page-controller';
import { UI } from '../../lib/components/learner/shared-ui';
import { LEVELS } from '../../lib/pipes/learner-label.pipe';
type Row = LibraryLesson & { length: string; started: boolean; done: boolean };
function length(ms: number): string {
    const seconds = Math.round(ms / 1000), minutes = Math.floor(seconds / 60);
    return minutes ? `${minutes} phút${seconds % 60 ? ` ${seconds % 60} giây` : ''}` : `${seconds} giây`;
}
/** Shadowing lessons, and the listening sets the learner made. The URL holds the tab, level and page. */
@Component({ standalone: true, imports: [...UI], templateUrl: './speaking.component.html' })
export class SpeakingComponent extends PageController implements OnInit {
    private readonly destroyRef = inject(DestroyRef);
    mine = false;
    level?: Level;
    library?: ShadowingLibrary;
    rows: Row[] = [];
    sets?: ListeningSetPage;
    page = 0;
    private generation = 0;
    constructor(private route: ActivatedRoute, private router: Router, private api: ListeningManagement) { super(); }
    ngOnInit() {
        this.route.queryParamMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(params => {
            this.mine = params.get('tab') === 'mine';
            this.level = LEVELS.find(level => level === params.get('level'));
            this.page = Math.max(0, Number.parseInt(params.get('page') || '1', 10) - 1 || 0);
            void this.load();
        });
    }
    load() {
        const generation = ++this.generation;
        return this.loadTask(async () => {
            if (this.mine) {
                const sets = await this.api.sets(this.page);
                if (generation === this.generation) this.sets = sets;
                return;
            }
            const library = await this.api.library(this.level);
            if (generation !== this.generation) return;
            this.library = library;
            this.rows = library.lessons.map(lesson => ({ ...lesson, length: length(lesson.durationMs), started: lesson.practised > 0, done: lesson.practised === lesson.segments }));
        });
    }
    go(queryParams: Params) { return this.router.navigate([], { relativeTo: this.route, queryParams }); }
}
