import { Injectable, Injector } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { map } from 'rxjs/operators';
import { AuthTokenService } from '../auth/auth-token.service';
import { HandleHttp } from './handle-http.service';
import { firstValueFrom } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class HttpCore {
	optionsConfig: any;

	constructor(
		private http: HttpClient,
		private injector: Injector,
	) {}

	// Legacy helpers are resolved only for legacy calls. Current API authentication
	// and 401 handling belong to ServiceInterceptor; callers retain HTTP errors.
	private get authTokenService() { return this.injector.get(AuthTokenService); }
	private get handleHttp() { return this.injector.get(HandleHttp); }

	request<T>(method: string, url: string, body?: unknown, params?: HttpParams): Promise<T> {
		return firstValueFrom(this.http.request<T>(method, url, { body, params }));
	}

	blob(url: string): Promise<Blob> {
		return firstValueFrom(this.http.get(url, { responseType: 'blob' }));
	}

	async GET_FIle(url: string, options?: any): Promise<any> {
		try {
			const headers = new HttpHeaders({
				Authorization: this.authTokenService.getTokenAccess(),
			});
			return firstValueFrom(this.http.get(url, { responseType: 'blob', headers }));
		} catch (error) {
			throw await this.handleHttp.exception(error);
		}
	}

	async GET(domain: string, url: string, options?: any): Promise<any> {
		try {
			let optionsConfig = {
				headers: new HttpHeaders({
					Authorization: this.authTokenService.getTokenAccess(),
				}),
			};
			const result = await firstValueFrom(
        this.http
				.get<any>(`${domain}/${url}`, options ?? optionsConfig)
				.pipe(
					map((response) => {
						return response;
					}),
				)
      );
			return this.handleHttp.success(result);
		} catch (error) {
			throw await this.handleHttp.exception(error);
		}
	}

	async GETFIXTOKEN(domain: string, url: string, options?: any): Promise<any> {
		try {
			let optionsConfig = {
				headers: new HttpHeaders({
					Authorization:
						'eyJraWQiOiIxLTNjOWZjZDI0LTVlMWUtNDgyYS1hYTcyLTk5ZjM4ZTRlOTQzZiIsImFsZyI6IlJTNTEyIiwidHlwIjoiSldUIn0.eyJpc3MiOiJTTyBDbG91ZCBBY2NvdW50IC0gMSIsInN1YiI6IlRva2VuIEFjY2VzcyIsImV4cCI6MTc2NTE4NTIzNSwibmJmIjoxNzQ5NjMzMjI1LCJpYXQiOjE3NDk2MzMyMjUsInNjb3BlcyI6eyJhcGlzIjpbIndyaXRlIiwicmVhZCIsImRlbGV0ZSJdfSwidXNlcklkIjoiNzU0NDQxODQzNDQ5MTMwODEiLCJ3b3Jrc3BhY2VJZCI6IjgwNTAxOTMxOTQ3MTIzNDMzIn0.SexcsfKQpqTqsTg6iLXenqbnxhvnPzuHL0nkEV1397R_vkUp2LkMBrSQai-tnQ02yOR8gWa0Ttm9KP8i6VvBtruMayD56y14wAd7JhP1ZgqG1M1VLvMqf789ZN5B5A2c714lwP9PixD7zDH3DXUv9W7tcnnX2vdLherBQGRsxIY',
				}),
			};
			const result = await firstValueFrom(
        this.http
				.get<any>(`${domain}/${url}`, options ?? optionsConfig)
				.pipe(
					map((response) => {
						return response;
					}),
				)
      );
			return this.handleHttp.success(result);
		} catch (error) {
			throw await this.handleHttp.exception(error);
		}
	}

	async POST(
		domain: string,
		url: string,
		body: any | null,
		options?: any,
	): Promise<any> {
		try {
			let optionsConfig = {
				headers: new HttpHeaders({
					Authorization: this.authTokenService.getTokenAccess(),
				}),
			};

			const result = await firstValueFrom(
        this.http
				.post<any>(`${domain}/${url}`, body, options ?? optionsConfig)
				.pipe(
					map((response) => {
						return response;
					}),
				)
      );
			return this.handleHttp.success(result);
		} catch (error) {
			throw await this.handleHttp.exception(error);
		}
	}

	async POST_IGNORE_EXPIRATION(
		domain: string,
		url: string,
		body: any | null,
		options?: any,
	): Promise<any> {
		try {
			let optionsConfig = {
				headers: new HttpHeaders({
					Authorization: this.authTokenService.getTokenAccess(),
				}),
			};

			const result = await firstValueFrom(
        this.http
          .post<any>(`${domain}/${url}`, body, options ?? optionsConfig)
          .pipe(
            map((response) => {
              return response;
            }),
          )
      );
			return this.handleHttp.success(result);
		} catch (error) {
			throw await this.handleHttp.exception(error);
		}
	}

	async PUT(
		domain: string,
		url: string,
		body?: any | null,
		options?: any,
	): Promise<any> {
		try {
			let optionsConfig = {
				headers: new HttpHeaders({
					Authorization: this.authTokenService.getTokenAccess(),
				}),
			};

			const result = await firstValueFrom(
        this.http
				.put<any>(`${domain}/${url}`, body, options ?? optionsConfig)
				.pipe(
					map((response) => {
						return response;
					}),
				)
      );
			return this.handleHttp.success(result);
		} catch (error) {
			throw await this.handleHttp.exception(error);
		}
	}

	async DETELE(domain: string, url: string, options?: any): Promise<any> {
		try {
			let optionsConfig = {
				headers: new HttpHeaders({
					Authorization: this.authTokenService.getTokenAccess(),
				}),
			};

			const result = await firstValueFrom(
        this.http
				.delete<any>(`${domain}/${url}`, options ?? optionsConfig)
				.pipe(
					map((response) => {
						return response;
					}),
				)
      );
			return this.handleHttp.success(result);
		} catch (error) {
			throw await this.handleHttp.exception(error);
		}
	}

	async PATCH(domain: string, url: string, body?: any | null, options?: any) {
		try {
			let optionsConfig = {
				headers: new HttpHeaders({
					Authorization: this.authTokenService.getTokenAccess(),
				}),
			};

			const result = await firstValueFrom(
        this.http
				.patch<any>(`${domain}/${url}`, body, options ?? optionsConfig)
				.pipe(
					map((response) => {
						return response;
					}),
				)
      );
			return this.handleHttp.success(result);
		} catch (error) {
			throw await this.handleHttp.exception(error);
		}
	}
}
