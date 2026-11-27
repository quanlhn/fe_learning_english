import { Component, EventEmitter, Input, Output } from '@angular/core';
import { MatchConfig } from '../../../common/models/learning-api.model';
import { UI } from './shared-ui';
import { AREAS, LEVELS } from '../../pipes/learner-label.pipe';
export function matchConfigValid(c: MatchConfig): boolean { return Number.isInteger(c.questionCount) && c.questionCount >= 1 && c.questionCount <= 20 && Number.isInteger(c.secondsPerQuestion) && c.secondsPerQuestion >= 5 && c.secondsPerQuestion <= 120 && Number.isInteger(c.maxPlayers) && c.maxPlayers >= 2 && c.maxPlayers <= 8; }
@Component({ selector: 'app-match-config', standalone: true, imports: [...UI], templateUrl: './match-config.component.html' })
export class MatchConfigComponent {
    @Input({ required: true })
    config!: MatchConfig;
    @Input()
    disabled = false;
    @Output()
    validChange = new EventEmitter<boolean>();
    readonly areas = AREAS;
    readonly levels = LEVELS;
    changed() { this.validChange.emit(matchConfigValid(this.config)); }
}
