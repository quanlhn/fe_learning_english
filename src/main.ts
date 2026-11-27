import { enableProdMode } from '@angular/core';
import { ApplicationModule } from './app/application.module'; // ← đường dẫn tới module của bạn
import { environment } from './environments/environment';
import { platformBrowserDynamic } from '@angular/platform-browser-dynamic';

if (environment.production) {
  enableProdMode();
  // window.console.log = function () {};
}

platformBrowserDynamic()
  .bootstrapModule(ApplicationModule)
  .catch((err) => console.error(err));
