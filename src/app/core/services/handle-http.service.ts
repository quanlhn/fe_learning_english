import { Injectable } from '@angular/core';
import { CacheService } from './cache.service';
import { Router } from '@angular/router';
import { WriteErrorLoggerService } from './error-logger.service';
import { WebRoutes } from '../../common/constants/enum/web-routes';
import { ErrorModel } from '../../common/models/error.model';
import { HttpCode } from '../../common/constants/enum/http-code';

@Injectable({ providedIn: 'root' })
export class HandleHttp {
  constructor(
    private cacheService: CacheService, 
    private router: Router,
    private errorLogger: WriteErrorLoggerService,
  ) { }

  success(result: any) {
    return result;
  }

  async exception(result: any) {
    await this.errorLogger.writeErrorLogger(result);
    if (result?.status === HttpCode.UNAUTHORIZED) {
      this.cacheService.clear();
      this.router.navigate([WebRoutes.Auth, WebRoutes.Login]);
      return new ErrorModel(HttpCode.UNAUTHORIZED, 'Unauthorized');
    }

    if (result?.error?.code) {
      return new ErrorModel(
        result?.error?.code,
        result?.error?.msg,
      )
    }

    console.log(result?.status)
    return new ErrorModel(
      result?.status,
      result?.message
    )
  }
}
