/**
 * Worker in front of the static site (DECISIONS §19). It only runs for the paths listed in
 * wrangler.toml `run_worker_first`; every other request is served straight from dist/ (free,
 * unlimited static asset requests).
 */
import { handleContact } from './contact';
import type { Env } from './env';
import { goneLocalePage, isGone } from './gone';
import { contactEndpoint } from '../src/lib/contact';

async function gone(url: URL, env: Env): Promise<Response> {
  // Show the normal 404 page (right language) with a 410 status.
  const page = await env.ASSETS.fetch(new Request(new URL(goneLocalePage(url.pathname), url)));
  const headers = new Headers(page.headers);
  headers.set('X-Robots-Tag', 'noindex');
  return new Response(page.ok ? page.body : 'Gone', { status: 410, headers });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname === contactEndpoint) return handleContact(request, env);
    if (isGone(url.pathname)) return gone(url, env);
    return env.ASSETS.fetch(request);
  },
};
