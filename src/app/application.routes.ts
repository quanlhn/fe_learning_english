import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ScreenRouting } from './screen/screen.routing';
export const routes: Routes = [
    { path: '', pathMatch: 'full', loadComponent: () => import('./screen/welcome/welcome.component').then(m => m.WelcomeComponent) },
    { path: 'auth/login', title: 'Đăng nhập', loadComponent: () => import('./screen/auth/access/access.component').then(m => m.AccessComponent), data: { register: false } },
    { path: 'auth/register', title: 'Đăng ký', loadComponent: () => import('./screen/auth/access/access.component').then(m => m.AccessComponent), data: { register: true } },
    ...ScreenRouting,
    { path: '**', title: 'Không tìm thấy trang', loadComponent: () => import('./screen/welcome/not-found.component').then(m => m.NotFoundComponent) },
];
@NgModule({ imports: [RouterModule.forRoot(routes, { useHash: false, scrollPositionRestoration: 'enabled' })], exports: [RouterModule] })
export class ApplicationRouting {
}
