import type { Routes } from '@angular/router';
import { Page } from './page';

/** One catch-all route: the page resolves its URL through the route map (src/i18n/routes.ts). */
export const routes: Routes = [
  { path: '', component: Page },
  { path: '**', component: Page },
];
