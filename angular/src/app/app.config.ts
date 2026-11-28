import type { ApplicationConfig } from '@angular/core';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';

// Zoneless is the default since Angular 21; no hydration: nothing runs in the browser.
export const appConfig: ApplicationConfig = {
  providers: [provideRouter(routes)],
};
