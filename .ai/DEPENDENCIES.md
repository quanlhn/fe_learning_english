# Critical dependencies

Verified 2026-11-27 at `e42bf7f17cdf3d6399c9f04eea9aa74f6d4096d8` using package.json, package-lock.json and selected local node_modules package metadata (only version fields). Versions below match lockfile and installed metadata.

| Library | Installed / locked | Verified use or caveat |
|---|---|---|
| @angular/core | 19.2.20 | NgModule bootstrap plus standalone screens/controls |
| @angular/cli | 19.2.22 | Workspace application builder and Karma target |
| typescript | 5.7.3 | Strict compiler configuration; package range ~5.7.2 |
| rxjs | 7.8.2 | firstValueFrom, Subjects, interval and subscription cleanup |
| bootstrap | 5.3.8 | SCSS imported by lib/styles/styles.scss |
| @ng-bootstrap/ng-bootstrap | 18.0.0 | Dropdown, collapse and modal integrations |
| @angular/material | 19.2.19 | Datepicker and azure-blue global theme |
| @ngx-translate/core | 15.0.0 | TranslateModule/TranslateService; HTTP loader configured separately |
| crypto-js | 4.2.0 | EncryptionService imported by auth token handling |
| ngx-indexed-db | 19.4.3 | IndexedDbCore wrapper exists; no module setup found in app TS |
| @nebular/theme | 15.0.0 | Declared dependency; no theme initialization in ApplicationModule |

Other declarations include CDK, Nebular auth/date-fns/icons, ngx-pagination, simplebar-angular, feather-icons, date-fns, xlsx, Jasmine/Karma. Declaration alone is not proof that a feature is initialized or exercised.
No dependency upgrade, peer-compatibility audit or installation was part of onboarding.
