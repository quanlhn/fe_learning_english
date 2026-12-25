import { DecimalPipe } from '@angular/common';
import { Component, Input, OnChanges } from '@angular/core';
import { VoiceShape } from '../../../core/speech/voice-analysis';
interface Row { label: string; seconds: number; path: string; mine: boolean; }
const WIDTH = 600, MIDDLE = 22, POINTS = 200;
/** Two loudness curves on one time scale. It shows rhythm and pauses, not how good the pronunciation is. */
@Component({ selector: 'app-voice-compare', standalone: true, imports: [DecimalPipe], template: `
@for (row of rows; track row.label) {
    <div class="voice-row">
        <span>{{ row.label }}</span>
        <svg viewBox="0 0 600 44" preserveAspectRatio="none" aria-hidden="true"><path [attr.d]="row.path" [class.mine]="row.mine" /></svg>
        <span class="voice-time">{{ row.seconds | number: '1.1-1' }} giây</span>
    </div>
}
<p class="muted">{{ summary }}</p>`, styles: [':host{display:block}.voice-row{display:grid;grid-template-columns:36px minmax(0,1fr) 64px;align-items:center;gap:12px}.voice-row svg{width:100%;height:44px}.voice-row path{fill:#7c8b9c}.voice-row .mine{fill:var(--brand)}.voice-time{text-align:right;font-size:15px;font-variant-numeric:tabular-nums;white-space:nowrap}p{margin:4px 0 0;font-size:15px}'] })
export class VoiceCompareComponent implements OnChanges {
    @Input()
    model: VoiceShape | null = null;
    @Input({ required: true })
    mine!: VoiceShape;
    /** The browser reads the sentence itself and gives no sound data to draw. */
    @Input()
    browserVoice = false;
    rows: Row[] = [];
    summary = '';
    ngOnChanges() {
        const longest = Math.max(this.mine.seconds, this.model?.seconds || 0);
        const row = (label: string, shape: VoiceShape, mine: boolean): Row => ({ label, seconds: shape.seconds, path: outline(shape, longest), mine });
        this.rows = [...(this.model ? [row('Mẫu', this.model, false)] : []), row('Bạn', this.mine, true)];
        const pauses = (count: number) => count ? `ngừng ${count} chỗ` : 'không ngừng chỗ nào';
        this.summary = this.model ? `Mẫu ${pauses(this.model.pauses)}, bạn ${pauses(this.mine.pauses)}.`
            : `Bạn ${pauses(this.mine.pauses)}.${this.browserVoice ? ' Giọng đọc của trình duyệt không cho lấy sóng âm nên chỉ có hàng của bạn.' : ''}`;
    }
}
function outline(shape: VoiceShape, longest: number): string {
    const width = WIDTH * shape.seconds / longest, count = Math.min(POINTS, shape.levels.length), size = shape.levels.length / count;
    const top = Array.from({ length: count }, (_, index) => {
        const from = Math.floor(index * size), part = shape.levels.slice(from, Math.max(from + 1, Math.floor((index + 1) * size)));
        return { x: count > 1 ? index / (count - 1) * width : 0, height: Math.max(1, Math.max(...part) * (MIDDLE - 2)) };
    });
    const point = (x: number, y: number) => `${x.toFixed(1)} ${y.toFixed(1)}`;
    return 'M' + [...top.map(item => point(item.x, MIDDLE - item.height)), ...[...top].reverse().map(item => point(item.x, MIDDLE + item.height))].join('L') + 'Z';
}
