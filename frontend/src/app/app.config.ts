import { registerLocaleData } from '@angular/common';
import localePt from '@angular/common/locales/pt';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { ApplicationConfig, LOCALE_ID, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { provideEnvironmentNgxMask } from 'ngx-mask';
import { routes } from './app.routes';
import { erroInterceptor } from './nucleo/interceptors/erro.interceptor';
import { tokenInterceptor } from './nucleo/interceptors/token.interceptor';

registerLocaleData(localePt);

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withComponentInputBinding()),
    provideHttpClient(withInterceptors([tokenInterceptor, erroInterceptor])),
    provideEnvironmentNgxMask({ dropSpecialCharacters: true, thousandSeparator: '.', decimalMarker: ',' }),
    { provide: LOCALE_ID, useValue: 'pt-BR' },
  ],
};
