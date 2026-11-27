import { Routes } from '@angular/router';
import { WebRoutes } from '../../common/constants/enum/web-routes';
import { LoginComponent } from './login/login.component';
import { AuthGuard } from '../../core/guards/auth.guard';
import { SignupComponent } from './signup/signup.component';
import { ForgetPasswordComponent } from './forget-password/forget-password.component';
import { AuthComponent } from './auth.component';

export const AuthRouting: Routes = [
	{
		path: '',
		component: AuthComponent,
		children: [
			{
				path: '',
				redirectTo: WebRoutes.Login,
				pathMatch: 'full',
			},
			{
				path: WebRoutes.Login,
				component: LoginComponent,
			},
			{
				path: WebRoutes.Register,
				component: SignupComponent,
			},
			{
				path: WebRoutes.ForgotPassword,
				component: ForgetPasswordComponent,
			},
		],
	},
];
