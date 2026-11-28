import { RenderMode, type ServerRoute } from '@angular/ssr';
import { allPaths } from './site-paths';

/** Every page is prerendered at build time (DECISIONS §21.4). No server at runtime. */
export const serverRoutes: ServerRoute[] = [
  { path: '', renderMode: RenderMode.Prerender },
  {
    path: '**',
    renderMode: RenderMode.Prerender,
    // '/es/eventos/' → { '**': 'es/eventos' }. The home page is the '' route above.
    async getPrerenderParams() {
      return allPaths()
        .filter((path) => path !== '/')
        .map((path) => ({ '**': path.replace(/^\/|\/$/g, '') }));
    },
  },
];
