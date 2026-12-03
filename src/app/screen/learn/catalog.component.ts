import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Area, Catalog, Level } from '../../common/models/learning-api.model';
import { LearningManagement } from '../../data/management/learning-management';
import { UI } from '../../lib/components/learner/shared-ui';
import { PageController } from '../../lib/components/learner/page-controller';
import { AREAS, LEVELS } from '../../lib/pipes/learner-label.pipe';
@Component({ standalone: true, imports: [...UI], templateUrl: './catalog.component.html' })
export class CatalogComponent extends PageController implements OnInit {
    readonly areas = AREAS;
    readonly levels = LEVELS;
    area: Area = 'VOCABULARY';
    level: Level | undefined;
    topic = '';
    catalog?: Catalog;
    private generation = 0;
    constructor(private route: ActivatedRoute, private router: Router, private api: LearningManagement) { super(); }
    ngOnInit() { const area = this.route.snapshot.queryParamMap.get('area'); if (AREAS.some(a => a.value === area))
        this.area = area as Area; void this.load(); }
    async load(page = 0) {
        const generation = ++this.generation;
        await this.loadTask(async () => { const data = await this.api.catalog(this.area, this.level, this.topic || undefined, page); if (generation === this.generation)
            this.catalog = data; });
    }
    changeArea(area: Area) { this.area = area; this.level = undefined; this.topic = ''; this.catalog = undefined; void this.router.navigate([], { queryParams: { area }, replaceUrl: true }); void this.load(); }
    filtersChanged() { this.catalog = undefined; void this.load(); }
}
