import { ApplicationConfig, inject, provideAppInitializer, provideBrowserGlobalErrorListeners } from '@angular/core';
import { ViewportScroller } from '@angular/common';
import { provideRouter, withInMemoryScrolling } from '@angular/router';

import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    // O cabeçalho é fixo: as âncoras precisam parar logo abaixo dele, senão o título da seção fica escondido.
    provideAppInitializer(() => {
      inject(ViewportScroller).setOffset(() => [0, document.querySelector('.site-header')?.getBoundingClientRect().height ?? 64]);
    }),
    provideRouter(routes, withInMemoryScrolling({ anchorScrolling: 'enabled', scrollPositionRestoration: 'enabled' }))
  ]
};
