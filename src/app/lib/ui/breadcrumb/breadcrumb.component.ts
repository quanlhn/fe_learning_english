import { Component, Input } from '@angular/core'

@Component({
    selector: 'breadcrumb',
    imports: [],
    templateUrl: './breadcrumb.component.html',
    styleUrl: './breadcrumb.component.scss'
})
export class BreadcrumbComponent {
  @Input() title: string = ''
  @Input() subtitle: string = ''
}
