import { DecimalPipe } from '@angular/common';
import { Component, ElementRef, EventEmitter, HostListener, Input, OnChanges, OnInit, Output, ViewChild } from '@angular/core';
function clock(seconds: number): string {
    const whole = Number.isFinite(seconds) ? Math.floor(seconds) : 0;
    return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
}
const SPEEDS = [0.5, 0.75, 1, 1.25, 1.5];
const MIN_RATE = 0.5, MAX_RATE = 2, RATE_KEY = 'learner-audio-rate';
/** Below this length a clip is a word or a short phrase; replaying it is quicker than adjusting it. */
const LONG_CLIP_SECONDS = 10;
/** Space between the player and its speed panel. */
const PANEL_GAP = 6;
let nextPanel = 0;
function rateFill(rate: number): string { return (rate - MIN_RATE) / (MAX_RATE - MIN_RATE) * 100 + '%'; }
function savedRate(): number {
    try {
        const rate = Number(localStorage.getItem(RATE_KEY));
        return rate >= MIN_RATE && rate <= MAX_RATE ? rate : 1;
    } catch { return 1; }
}
/** Listening control shared by questions and recordings: play, seek and change speed. The pitch stays natural. */
@Component({ selector: 'app-audio-player', standalone: true, imports: [DecimalPipe], template: `
<div class="audio-player" [class.is-long]="long">
    <audio #audio preload="metadata" [src]="src" (loadedmetadata)="sync()" (durationchange)="sync()" (timeupdate)="sync()" (play)="playing = true" (pause)="playing = false" (ended)="finish()" (error)="failed.emit()"></audio>
    <div class="audio-controls" (keydown.arrowleft)="jump($event, -1)" (keydown.arrowright)="jump($event, 1)">
        @if (long) {
            <button type="button" class="audio-skip" (click)="skip(-5)" aria-label="Lùi 5 giây" title="Lùi 5 giây (phím ←)">
                <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 6l-6 6 6 6M19 6l-6 6 6 6" /></svg>
            </button>
        }
        <button type="button" class="audio-play" (click)="toggle()" [attr.aria-label]="playing ? 'Tạm dừng' : 'Phát ' + label">
            <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">@if (playing) { <path d="M7 5h4v14H7zM13 5h4v14h-4z" /> } @else { <path d="M8 5v14l11-7z" /> }</svg>
        </button>
        @if (long) {
            <button type="button" class="audio-skip" (click)="skip(5)" aria-label="Tới 5 giây" title="Tới 5 giây (phím →)">
                <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 6l6 6-6 6M13 6l6 6-6 6" /></svg>
            </button>
        }
    </div>
    <div class="audio-track">
        <span class="audio-time">{{ elapsed }} / {{ total }}</span>
        <input type="range" min="0" step="0.1" [max]="duration || 1" [value]="current" [style.--fill]="playedFill" (input)="seek($event)" (keydown.arrowleft)="jump($event, -1)" (keydown.arrowright)="jump($event, 1)" [attr.aria-label]="'Vị trí phát ' + label" [attr.aria-valuetext]="elapsed" />
    </div>
    <div #speed class="audio-speed" (keydown.escape)="closeSpeed(true)">
        <button #speedButton type="button" class="audio-rate" [attr.aria-expanded]="speedOpen" [attr.aria-controls]="panelId" [attr.aria-label]="'Tốc độ phát, ' + rate + ' lần'" (click)="speedOpen = !speedOpen">{{ rate | number: '1.0-2' }}×</button>
        @if (speedOpen) {
            <div #panel class="speed-panel" role="group" aria-label="Tốc độ phát" [id]="panelId">
                <p class="speed-value" aria-live="polite">{{ rate | number: '1.0-2' }}×</p>
                <div class="speed-slider">
                    <button type="button" class="speed-step" aria-label="Chậm hơn 0.05" [attr.aria-disabled]="rate <= 0.5" (click)="setRate(rate - 0.05)">−</button>
                    <input type="range" min="0.5" max="2" step="0.05" aria-label="Tốc độ" [value]="rate" [style.--fill]="rateFill" [attr.aria-valuetext]="rate + ' lần'" (input)="slideRate($event)" />
                    <button type="button" class="speed-step" aria-label="Nhanh hơn 0.05" [attr.aria-disabled]="rate >= 2" (click)="setRate(rate + 0.05)">+</button>
                </div>
                <div class="speed-presets" role="group" aria-label="Tốc độ có sẵn">
                    @for (speed of speeds; track speed) { <button type="button" [attr.aria-pressed]="rate === speed" (click)="setRate(speed)">{{ speed | number }}×</button> }
                </div>
            </div>
        }
    </div>
</div>` })
export class AudioPlayerComponent implements OnInit, OnChanges {
    @Input({ required: true })
    src = '';
    @Input()
    label = 'bản ghi';
    @Input()
    autoplay = false;
    /** Listening practice keeps the chosen speed; the learner's own recordings always start at normal speed. */
    @Input()
    rememberRate = false;
    @Output()
    failed = new EventEmitter<void>();
    @Output()
    ended = new EventEmitter<void>();
    @ViewChild('audio', { static: true })
    audio!: ElementRef<HTMLAudioElement>;
    @ViewChild('speed')
    speed?: ElementRef<HTMLElement>;
    @ViewChild('speedButton')
    speedButton?: ElementRef<HTMLButtonElement>;
    /** Next to the player, never over its buttons: below it, or above when there is more room there. */
    @ViewChild('panel')
    set panel(panel: ElementRef<HTMLElement> | undefined) {
        if (!panel) return;
        const element = panel.nativeElement, margins = getComputedStyle(element), player = this.audio.nativeElement.parentElement!.getBoundingClientRect();
        const below = window.innerHeight - parseFloat(margins.scrollMarginBottom) - player.bottom, above = player.top - parseFloat(margins.scrollMarginTop);
        element.classList.toggle('above', element.offsetHeight + PANEL_GAP > below && above > below);
        element.scrollIntoView({ block: 'nearest' });
    }
    readonly panelId = 'audio-speed-' + nextPanel++;
    speedOpen = false;
    playing = false;
    current = 0;
    duration = 0;
    readonly speeds = SPEEDS;
    rate = 1;
    /** How far the sliders are filled. */
    playedFill = '0%';
    rateFill = rateFill(1);
    long = false;
    elapsed = '0:00';
    total = '0:00';
    ngOnInit() { if (this.rememberRate) { this.rate = savedRate(); this.rateFill = rateFill(this.rate); } }
    ngOnChanges() {
        this.playing = false;
        this.current = this.duration = 0;
        this.elapsed = this.total = '0:00';
        this.playedFill = '0%';
        this.long = false;
        this.speedOpen = false;
        if (this.autoplay) setTimeout(() => void this.toggle());
    }
    sync() {
        const audio = this.audio.nativeElement;
        this.current = audio.currentTime;
        this.duration = Number.isFinite(audio.duration) ? audio.duration : 0;
        this.long = this.duration >= LONG_CLIP_SECONDS;
        this.elapsed = clock(this.current);
        this.playedFill = this.duration ? this.current / this.duration * 100 + '%' : '0%';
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
    /** Arrow keys on the play button and on the timeline. */
    jump(event: Event, direction: number) { event.preventDefault(); this.skip(direction * (this.long ? 5 : 1)); }
    setRate(rate: number) {
        // Steps of 0.05 add up to values such as 0.8500000000000001.
        this.rate = Math.min(MAX_RATE, Math.max(MIN_RATE, Math.round(rate * 20) / 20));
        this.rateFill = rateFill(this.rate);
        this.audio.nativeElement.playbackRate = this.rate;
        if (this.rememberRate) try { localStorage.setItem(RATE_KEY, String(this.rate)); } catch { /* Private mode: the choice lasts for this clip. */ }
    }
    slideRate(event: Event) { this.setRate(Number((event.target as HTMLInputElement).value)); }
    closeSpeed(restoreFocus = false) {
        if (restoreFocus && this.speedOpen) this.speedButton?.nativeElement.focus();
        this.speedOpen = false;
    }
    @HostListener('document:click', ['$event'])
    @HostListener('document:focusin', ['$event'])
    outside(event: Event) { if (this.speedOpen && !this.speed?.nativeElement.contains(event.target as Node)) this.speedOpen = false; }
    finish() { this.playing = false; this.sync(); this.ended.emit(); }
    reload() { this.audio.nativeElement.load(); }
}
