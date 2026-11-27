import { CommonModule } from '@angular/common';
import {
	AfterViewInit,
	Component,
	ElementRef,
	EventEmitter,
	Input,
	OnDestroy,
	OnInit,
	Output,
	Renderer2,
	ViewChild,
} from '@angular/core';
import { NgbDropdown, NgbDropdownModule } from '@ng-bootstrap/ng-bootstrap';
import { Subject, takeUntil } from 'rxjs';

@Component({
	selector: 'app-dropdown',
	imports: [CommonModule, NgbDropdownModule],
	templateUrl: './dropdown.component.html',
	styleUrl: './dropdown.component.scss',
})
export class DropdownComponent implements AfterViewInit, OnDestroy {
	@Input() disabled: boolean = false;

	/** component cha truyền vào một trigger$ và gọi trigger$.next() để gọi toggleMenu() */
	@Input() trigger$?: Subject<void>;
	@Input() hideArrowIcon = true;
	@Input() placement:
		| 'bottom-start'
		| 'bottom-end'
		| 'top-start'
		| 'top-end'
		| 'end'
		| 'start' = 'bottom-start';
	@Input() container: null | 'body' = null;
	@Input() display: 'dynamic' | 'static' = 'dynamic';
	@Output() openChange = new EventEmitter<boolean>();

	@Output() clicked = new EventEmitter();
	@ViewChild('dropdown') dropdown!: NgbDropdown;
	private clickListener: (() => void) | null = null;
	private destroy$ = new Subject<void>();

	constructor(private renderer: Renderer2) {}
	ngAfterViewInit(): void {
		this.trigger$
			?.pipe(takeUntil(this.destroy$))
			.subscribe(() => this.toggleMenu());
	}

	ngOnDestroy(): void {
		this.destroy$.next();
		this.destroy$.complete();
	}

	async toggleMenu() {
		if (!this.dropdown) return;
		if (this.dropdown.isOpen()) {
			this.dropdown.close();
		} else {
			this.dropdown.open();
		}
	}
}
