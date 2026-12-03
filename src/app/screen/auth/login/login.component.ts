import { Component } from '@angular/core';
import { NgComponentOutlet } from '@angular/common';
import { AccessComponent } from '../access/access.component';

@Component({
    selector: 'ngx-login',
    standalone: true,
    imports: [NgComponentOutlet],
    template: '<ng-component *ngComponentOutlet="access" />',
})
export class LoginComponent { readonly access = AccessComponent; }
