import { Injectable } from '@angular/core';
import {
  HttpInterceptor,
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpResponse,
  HttpErrorResponse
} from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { Router } from '@angular/router';
import { CacheService } from '../services/cache.service';
import { HttpCode } from '../../common/constants/enum/http-code';
import { WebRoutes } from '../../common/constants/enum/web-routes';

@Injectable()
export class ServiceInterceptor implements HttpInterceptor {

  constructor(
    private router: Router,
    private cacheService: CacheService
  ) {}

  intercept(req: HttpRequest<any>, next: HttpHandler):
    Observable<HttpEvent<any>> {
    return next.handle(req).pipe(
      map(event => {
        if (event instanceof HttpResponse) {
          const contentType = (event.headers.get('content-type') || '').toLowerCase();

          if (contentType.includes('application/json')) {
            try {
              const clonedBody = deepUnescape(event.body);
              return event.clone({ body: clonedBody });
            } catch (e) {
              console.error('ServiceInterceptor unescape error', e);
              return event;
            }
          }
        }
        return event;
      }),

      catchError((error: HttpErrorResponse) => {
        if (error.status === HttpCode.UNAUTHORIZED) {
          this.cacheService.clear();
          this.router.navigate([WebRoutes.Auth, WebRoutes.Login]);
        }
        return throwError(() => error);
      })
    );
  }
}

function unescapeHtml(str: string): string {
  if (typeof str !== 'string') return str;
  let s = str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#x2F;/g, '/')
    .replace(/&#96;/g, '`')
    .replace(/&#x3D;/g, '=');

  s = s.replace(/&#(\d+);/g, (_match, dec) => {
    const code = parseInt(dec, 10);
    return isNaN(code) ? _match : String.fromCharCode(code);
  });

  s = s.replace(/&#x([0-9a-fA-F]+);/g, (_match, hex) => {
    const code = parseInt(hex, 16);
    return isNaN(code) ? _match : String.fromCharCode(code);
  });

  return s;
}

function deepUnescape(value: any): any {
  if (value === null || value === undefined) return value;

  const t = typeof value;
  if (t === 'string') return unescapeHtml(value);
  if (t === 'number' || t === 'boolean') return value;
  if (Array.isArray(value)) return value.map(v => deepUnescape(v));
  if (t === 'object') {
    if (value instanceof Date) return value;
    if (typeof (value as any).size === 'number' && typeof (value as any).type === 'string') {
      return value;
    }
    const out: any = {};
    for (const key of Object.keys(value)) {
      out[key] = deepUnescape(value[key]);
    }
    return out;
  }
  return value;
}