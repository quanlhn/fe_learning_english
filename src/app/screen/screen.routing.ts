import { Routes } from '@angular/router';
import { ScreenComponent } from './screen.component';
import { DashboardComponent } from './dashboard/dashboard.component';
import { WebRoutes } from '../common/constants/enum/web-routes';

export const ScreenRouting: Routes = [
  {
    path: '',
    component: ScreenComponent,
    children: [
      {
        path: '',
        redirectTo: WebRoutes.Dashboard,
        pathMatch: 'full'        // ← redirect, không render component
      },
      {
        path: WebRoutes.Dashboard,
        loadComponent: () =>
          import('./dashboard/dashboard.component').then(m => m.DashboardComponent),
      },
    ]
  }
];
