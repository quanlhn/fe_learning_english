import {
	NgModule,
	provideAppInitializer,
	inject,
	APP_INITIALIZER,
} from '@angular/core';
import { ApplicationComponent } from './application.component';
import { ApplicationRouting } from './application.routes';
import { TitleStrategy } from '@angular/router';
import { PageTitleStrategy } from './core/services/page-title.strategy';
import {
	HTTP_INTERCEPTORS,
	HttpClient,
	HttpClientModule,
	provideHttpClient,
	withInterceptorsFromDi,
} from '@angular/common/http';
import { ServiceInterceptor } from './core/interceptors/service.interceptor';
import { AppConfig } from './core/config/app.config';
import { AuthGuard } from './core/guards/auth.guard';
import { BrowserModule } from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { TranslateLoader, TranslateModule } from '@ngx-translate/core';
import { TranslateHttpLoader } from '@ngx-translate/http-loader';
import { NgbCollapseModule } from '@ng-bootstrap/ng-bootstrap';

export function HttpLoaderFactory(http: HttpClient) {
	const version = '1.0.0';
	return new TranslateHttpLoader(
		http,
		'./assets/i18n/',
		`.json?version=${version}`,
	);
}

export function initializeAppliance(appConfig: AppConfig) {
	return async () => await appConfig.loadConfig();
}

const ANGULAR_LIB = [
	BrowserModule,
	BrowserAnimationsModule,
	TranslateModule.forRoot({
		loader: {
			provide: TranslateLoader,
			useFactory: HttpLoaderFactory,
			deps: [HttpClient],
		},
	}),
];

@NgModule({
	declarations: [ApplicationComponent],
	imports: [
		...ANGULAR_LIB,
		ApplicationRouting,
		HttpClientModule,
		NgbCollapseModule,
	],
	bootstrap: [ApplicationComponent],
	providers: [
		AppConfig,
		AuthGuard,
		{ provide: TitleStrategy, useClass: PageTitleStrategy },
		{
			provide: APP_INITIALIZER, // ✅ dùng lại cách cũ
			useFactory: initializeAppliance,
			deps: [AppConfig],
			multi: true,
		},
		{ provide: HTTP_INTERCEPTORS, useClass: ServiceInterceptor, multi: true },
	],
})
export class ApplicationModule {}
