import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { catchError, debounceTime, from, map, merge, of, Subject, switchMap, tap } from 'rxjs';
import { DictionaryEntry, DictionaryItem, DictionaryKind, DictionaryRelated, DictionarySense } from '../../common/models/dictionary-api.model';
import { DictionaryManagement } from '../../data/management/dictionary-management';
import { errorMessage } from '../../data/services/learner/api-client.service';
import { PageController } from '../../lib/components/learner/page-controller';
import { SpeakButtonComponent } from '../../lib/components/learner/speak-button.component';
import { UI } from '../../lib/components/learner/shared-ui';
import { WordClassPipe, wordClass } from '../../lib/pipes/learner-label.pipe';
export const SEARCH_DELAY = 200;
interface SenseGroup { label: string; senses: DictionarySense[]; }
@Component({ standalone: true, imports: [...UI, WordClassPipe, SpeakButtonComponent], templateUrl: './dictionary.component.html' })
export class DictionaryComponent extends PageController implements OnInit {
    private readonly destroyRef = inject(DestroyRef);
    private readonly route = inject(ActivatedRoute);
    readonly kinds: { value: DictionaryKind; label: string }[] = [{ value: 'ALL', label: 'Tất cả' }, { value: 'WORD', label: 'Từ vựng' }, { value: 'IDIOM', label: 'Thành ngữ' }, { value: 'COLLOCATION', label: 'Kết hợp từ' }];
    text = '';
    kind: DictionaryKind = 'ALL';
    items: DictionaryItem[] = [];
    /** The query the list belongs to; empty before the first search. */
    searched = '';
    /** The phrase has no entry; the list holds its single words. */
    byWord = false;
    searching = false;
    searchError = '';
    entry?: DictionaryEntry;
    groups: SenseGroup[] = [];
    related: { label: string; items: DictionaryRelated[] }[] = [];
    entryId = '';
    /** The search in the address bar; a different one closes the open word, which would cover the results on a phone. */
    private address = '';
    readonly typed = new Subject<void>();
    readonly now = new Subject<void>();
    constructor(private router: Router, private api: DictionaryManagement) { super(); }
    ngOnInit() {
        // Typing waits for a pause; a button or a link searches at once. A newer search cancels the older answer.
        merge(this.typed.pipe(debounceTime(SEARCH_DELAY)), this.now).pipe(
            map(() => ({ q: this.text.trim(), kind: this.kind })),
            tap(({ q }) => { this.searchError = ''; this.searching = !!q; void this.navigate({ q: q || null, kind: this.kind === 'ALL' ? null : this.kind, ...(`${this.kind} ${q}` === this.address ? {} : { entry: null }) }, true); }),
            switchMap(({ q, kind }) => q ? from(this.api.search(q, kind)).pipe(map(result => ({ q, items: result.items, byWord: !!result.byWord })), catchError(error => { this.searchError = errorMessage(error); return of({ q: '', items: [], byWord: false }); })) : of({ q: '', items: [], byWord: false })),
            takeUntilDestroyed(this.destroyRef),
        ).subscribe(({ q, items, byWord }) => { this.byWord = byWord; this.searching = false; this.searched = q; this.items = items; });
        this.route.queryParamMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(params => {
            const q = params.get('q') || '', kind = this.kinds.find(item => item.value === params.get('kind'))?.value || 'ALL', id = params.get('entry') || '';
            this.address = `${kind} ${q}`;
            if (q !== this.text.trim() || kind !== this.kind) { this.text = q; this.kind = kind; this.now.next(); }
            if (id !== this.entryId) { this.entryId = id; void this.show(); }
        });
    }
    choose(kind: DictionaryKind) { this.kind = kind; this.now.next(); }
    open(id: string) { return this.navigate({ entry: id }).then(() => window.scrollTo({ top: 0 })); }
    close() { return this.navigate({ entry: null }); }
    async show() {
        const id = this.entryId;
        this.entry = undefined;
        this.error = '';
        if (!id) return;
        await this.loadTask(async () => {
            const entry = await this.api.entry(id);
            // Another word may have been chosen while this one was loading.
            if (id !== this.entryId) return;
            this.groups = [];
            for (const sense of entry.senses) {
                const label = wordClass(sense.type, sense.partOfSpeech);
                const last = this.groups.find(group => group.label === label);
                if (last) last.senses.push(sense); else this.groups.push({ label, senses: [sense] });
            }
            this.related = [{ type: 'phrasal_verb', label: 'Cụm động từ' }, { type: 'idiom', label: 'Thành ngữ' }, { type: 'collocation', label: 'Kết hợp từ' }]
                .map(group => ({ label: group.label, items: entry.related.filter(item => item.type === group.type) })).filter(group => group.items.length);
            this.entry = entry;
        });
    }
    private navigate(change: Record<string, string | null>, replaceUrl = false) { return this.router.navigate([], { relativeTo: this.route, queryParams: change, queryParamsHandling: 'merge', replaceUrl }); }
}
