import { Injectable } from '@angular/core';
import { HttpErrorResponse, HttpEvent, HttpHandler, HttpInterceptor, HttpRequest } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, catchError, throwError } from 'rxjs';
import { AppConfig } from '../config/app.config';
import { LearnerSession } from '../auth/learner-session.service';
@Injectable()
export class ServiceInterceptor implements HttpInterceptor {
    constructor(private session: LearnerSession, private config: AppConfig, private router: Router) { }
    intercept(req: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
        const base = this.config.getDomain();
        const ownApi = req.url.startsWith(base + '/api/');
        const publicAuth = req.url === base + '/api/auth/login' || req.url === base + '/api/auth/register';
        const authenticatedRequest = ownApi && !publicAuth && !!this.session.token;
        const request = authenticatedRequest ? req.clone({ setHeaders: { Authorization: 'Bearer ' + this.session.token } }) : req;
        return next.handle(request).pipe(catchError((error: unknown) => {
            if (ownApi && !publicAuth && error instanceof HttpErrorResponse && error.status === 401) {
                const returnUrl = this.router.url;
                this.session.clear(true);
                if (!returnUrl.startsWith('/auth/'))
                    void this.router.navigate(['/auth/login'], { queryParams: { returnUrl } });
            }
            return throwError(() => error);
        }));
    }
}
