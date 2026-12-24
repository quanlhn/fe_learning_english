import { Component, Input } from '@angular/core';
import { Area } from '../../../common/models/learning-api.model';
/** One drawing per skill: a word card, a gap in a sentence, stress marks, underlined evidence, a sound wave. */
@Component({ selector: 'app-skill-glyph', standalone: true, template: `
<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
@switch (area) {
    @case ('VOCABULARY') { <path d="M4 5.500h11a2 2 0 0 1 2 2V19H6a2 2 0 0 1-2-2z" /><path d="M8 5.500V3.500h10a2 2 0 0 1 2 2V16" /><path d="M7.500 14.500l2.500-5.500 2.500 5.500M8.400 12.700h3.200" /> }
    @case ('GRAMMAR') { <path d="M3 8h5M16 8h5M3 16h11M18 16h3" /><path d="M10 5.500v5h4v-5" /> }
    @case ('PRONUNCIATION') { <path d="M4 18v-4M9 18v-4M14 18V8M19 18v-4" stroke-width="2.600" /><path d="M14 3.500v1.500" stroke-width="2.200" /> }
    @case ('READING') { <path d="M4 5.500h16M4 10h16M4 14.500h10M4 19h7" /><path d="M4 12h16" stroke-width="2.600" opacity=".35" /> }
    @case ('LISTENING') { <path d="M3 11v2M7 8v8M11 4v16M15 7.500v9M19 10v4" stroke-width="2.200" /> }
}
</svg>`, styles: [':host{display:inline-flex}svg{width:1.5em;height:1.5em}'] })
export class SkillGlyphComponent {
    @Input({ required: true })
    area!: Area;
}
