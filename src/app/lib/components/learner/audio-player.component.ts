import { DecimalPipe } from '@angular/common';
import { Component, ElementRef, EventEmitter, Input, OnChanges, Output, ViewChild } from '@angular/core';
function clock(seconds: number): string {
    const whole = Number.isFinite(seconds) ? Math.floor(seconds) : 0;
    return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
}
const SPEEDS = [0.5, 0.75, 1, 1.25, 1.5];
/** Below this length a clip is a word or a short phrase; replaying it is quicker than adjusting it. */
const LONG_CLIP_SECONDS = 10;
/** Listening control shared by questions and recordings: play, seek and change speed. The pitch stays natural. */
@Component({ selector: 'app-audio-player', standalone: true, imports: [DecimalPipe], template: `
<div class="audio-player">
    <audio #audio preload="metadata" [src]="src" (loadedmetadata)="sync()" (durationchange)="sync()" (timeupdate)="sync()" (play)="playing = true" (pause)="playing = false" (ended)="finish()" (error)="failed.emit()"></audio>
    <button type="button" class="audio-play" (click)="toggle()" [attr.aria-label]="playing ? 'Tạm dừng' : 'Phát ' + label">
        <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">@if (playing) { <path d="M7 5h4v14H7zM13 5h4v14h-4z" /> } @else { <path d="M8 5v14l11-7z" /> }</svg>
    </button>
    <input type="range" min="0" step="0.1" [max]="duration || 1" [value]="current" (input)="seek($event)" [attr.aria-label]="'Vị trí phát ' + label" [attr.aria-valuetext]="elapsed" />
    <span class="audio-time">{{ elapsed }} / {{ total }}</span>
    @if (!long) { <button type="button" class="audio-rate" (click)="nextRate()" [attr.aria-label]="'Tốc độ ' + rate + ' lần, bấm để đổi'">{{ rate | number }}×</button> }
    @if (long) {
        <div class="audio-tools">
            <div class="audio-skip">
                <button type="button" class="audio-rate" (click)="skip(-5)" aria-label="Lùi 5 giây">−5 giây</button>
                <button type="button" class="audio-rate" (click)="skip(5)" aria-label="Tới 5 giây">+5 giây</button>
            </div>
            <div class="audio-speeds" role="group" aria-label="Tốc độ phát">
                @for (speed of speeds; track speed) { <button type="button" class="audio-rate" [attr.aria-pressed]="rate === speed" (click)="setRate(speed)">{{ speed | number }}×</button> }
            </div>
            <label class="audio-slider"><span>Tốc độ {{ rate | number: '1.0-2' }}×</span>
                <input type="range" min="0.5" max="2" step="0.05" [value]="rate" (input)="slideRate($event)" [attr.aria-valuetext]="rate + ' lần'" /></label>
        </div>
    }
</div>` })
export class AudioPlayerComponent implements OnChanges {
    @Input({ required: true })
    src = '';
    @Input()
    label = 'bản ghi';
    @Input()
    autoplay = false;
    @Output()
    failed = new EventEmitter<void>();
    @Output()
    ended = new EventEmitter<void>();
    @ViewChild('audio', { static: true })
    audio!: ElementRef<HTMLAudioElement>;
    playing = false;
    current = 0;
    duration = 0;
    readonly speeds = SPEEDS;
    rate = 1;
    long = false;
    elapsed = '0:00';
    total = '0:00';
    ngOnChanges() {
        this.playing = false;
        this.current = this.duration = 0;
        this.elapsed = this.total = '0:00';
        this.long = false;
        if (this.autoplay) setTimeout(() => void this.toggle());
    }
    sync() {
        const audio = this.audio.nativeElement;
        this.current = audio.currentTime;
        this.duration = Number.isFinite(audio.duration) ? audio.duration : 0;
        this.long = this.duration >= LONG_CLIP_SECONDS;
        this.elapsed = clock(this.current);
        this.total = clock(this.duration);
    }
    async toggle() {
        const audio = this.audio.nativeElement;
        if (!audio.paused) { audio.pause(); return; }
        audio.playbackRate = this.rate;
        try { await audio.play(); } catch { this.playing = false; }
    }
    seek(event: Event) { this.audio.nativeElement.currentTime = Number((event.target as HTMLInputElement).value); this.sync(); }
    skip(seconds: number) { const audio = this.audio.nativeElement; audio.currentTime = Math.min(this.duration, Math.max(0, audio.currentTime + seconds)); this.sync(); }
    setRate(rate: number) { this.rate = rate; this.audio.nativeElement.playbackRate = rate; }
    slideRate(event: Event) { this.setRate(Number((event.target as HTMLInputElement).value)); }
    nextRate() { this.setRate(this.rate === 1 ? 0.75 : this.rate === 0.75 ? 1.25 : 1); }
    finish() { this.playing = false; this.sync(); this.ended.emit(); }
    reload() { this.audio.nativeElement.load(); }
}
