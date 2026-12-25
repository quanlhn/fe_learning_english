import { Component, Input } from '@angular/core';
@Component({ selector: 'app-nav-icon', standalone: true, template: `
<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
@switch (name) {
    @case ('today') { <rect x="4" y="5" width="16" height="15" rx="2" /><path d="M4 10h16M8.500 3v4M15.500 3v4M9 15l2 2 4-4" /> }
    @case ('learn') { <path d="M12 6.500C10 5 7 4.500 4 5v13c3-.5 6 0 8 1.500 2-1.500 5-2 8-1.500V5c-3-.5-6 0-8 1.500zM12 6.500v13" /> }
    @case ('speaking') { <rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11.500a7 7 0 0 0 14 0M12 18.500V21M9 21h6" /> }
    @case ('dictionary') { <circle cx="11" cy="11" r="6.500" /><path d="M16 16l4.500 4.500M8.800 13.500 11 8l2.200 5.500M9.500 11.800h3" /> }
    @case ('review') { <path d="M5 12a7 7 0 1 0 2.300-5.200" /><path d="M7.500 3v4h4M12 8.500V12l2.500 2" /> }
    @case ('play') { <circle cx="8.500" cy="9" r="3" /><path d="M3 19c0-3 2.500-5 5.500-5s5.500 2 5.500 5M15 6.300a3 3 0 0 1 0 5.400M17 14.500c2.500.5 4 2.300 4 4.500" /> }
}
</svg>`, styles: [':host{display:inline-flex}'] })
export class NavIconComponent {
    @Input({ required: true })
    name = '';
}
