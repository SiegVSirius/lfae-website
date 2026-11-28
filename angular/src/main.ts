/**
 * Browser entry. Required by the Angular builder, but its output is REMOVED from every page by
 * scripts/ng-postbuild.mjs: Angular renders the pages at build time only (DECISIONS §21.7).
 */
import { bootstrapApplication } from '@angular/platform-browser';
import { App } from './app/app';
import { appConfig } from './app/app.config';

bootstrapApplication(App, appConfig).catch((error: unknown) => console.error(error));
