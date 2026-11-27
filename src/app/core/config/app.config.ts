import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { RoleConfig } from './role.config';
import { AuthTokenService } from '../auth/auth-token.service';
import { HttpCore } from '../services/http-core.service';
import { HttpCode } from '../../common/constants/enum/http-code';
import { ErrorModel } from '../../common/models/error.model';
import { CookieKeys } from '../../common/constants/enum/cookie-keys';
import { WebEndPoints } from '../../common/constants/enum/api-endpoin';
import { CacheService } from '../services/cache.service';
import { getEndpoint } from '../../common/utils/api-endpoint.util';

@Injectable({
  providedIn: 'root',
})
export class AppConfig {
  private config: any;
  private domain: string = '';
  private cdn: string = '';

  constructor(
    private router: Router,
    private http: HttpClient,
    private roleConfig: RoleConfig,
    private auth: AuthTokenService,
    private httpCore: HttpCore,
    private cacheService: CacheService
  ) {}

  async loadConfig() {
    try {
      const config = await firstValueFrom(
        this.http.get<any>('assets/config.json'),
      );
      this.config = config;
      this.setDomain(config?.apis);
      this.setCDN(config?.cdn);
      if (this.getExpires()) {
         await this.getRoleUser();
      }
    } catch (error: any) {
      console.error('Error loading config:', error);
    }
  }

  async getRoleUser() {
    try {
      let options = {
        headers: new HttpHeaders({
          Authorization: this.auth.getTokenAccess(),
        }),
      };
      let endpoint = getEndpoint(WebEndPoints.auth.get_role);
      let result = await this.httpCore.GET(
        this.getDomain(),
        endpoint,
        options,
      );
      
      // let result: any = {
      //   keys: ['75437612132630450_SGF', '75437612132630450_SGO', '75437612132630450_SGFS'],
      //   roles: {
      //     '75437612132630450_SGO': {
      //       system: 'SGO',
      //       role: 'ADMIN',
      //     },
      //     '75437612132630450_SGF': {
      //       system: 'SGF',
      //       role: 'SALES',
      //     },
      //     '75437612132630450_SGFS': {
      //       system: 'SGS',
      //       role: 'ADMIN',
      //     },
      //   },
      // };
      this.roleConfig.setRole(result);
    } catch (error) {
      throw error;
    }
  }

  getExpires() {
    try {
      const allCookies = Object.fromEntries(
        document.cookie.split('; ').map((cookie) => {
          const index = cookie.indexOf('=');
          return [
            cookie.substring(0, index).trim(),
            cookie.substring(index + 1).trim(),
          ];
        }),
      );
      const s = allCookies[CookieKeys.SALT];
      const iv = allCookies[CookieKeys.IV];
      const ct = allCookies[CookieKeys.CIPHER];
      const tg = allCookies[CookieKeys.TAG];
      if (s && iv && ct && tg) {
        return true;
      }
    } catch (error) {}
    return false;
  }

  setDomain(domain: any) {
    this.domain = domain;
  }

  setCDN(cdn: any) {
    this.cdn = cdn;
  }

  getDomainNoSlash() {
    return this.domain.slice(0, -1);
  }

  getDomain() {
    return this.domain;
  }

  getCDN() {
    return this.cdn;
  }
}
