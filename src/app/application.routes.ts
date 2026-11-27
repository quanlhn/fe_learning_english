import { NgModule } from '@angular/core';
import { ExtraOptions, RouterModule, Routes } from '@angular/router';
import { ScreenRouting } from './screen/screen.routing';
import { AuthRouting } from './screen/auth/auth.routing';
import { AuthGuard } from './core/guards/auth.guard';
import { WebRoutes } from './common/constants/enum/web-routes';

export const routes: Routes = [
	{
		path: '',
		canActivate: [AuthGuard],
		children: ScreenRouting,
	},
	{
		path: WebRoutes.Auth,
		canActivate: [AuthGuard],
		children: AuthRouting,
	},
];

const config: ExtraOptions = {
	useHash: false,
};
@NgModule({
	imports: [RouterModule.forRoot(routes, config)],
	exports: [RouterModule],
})
export class ApplicationRouting {}
