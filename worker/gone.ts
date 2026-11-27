/**
 * Old URLs that are gone for good (DECISIONS §6 / §11 / §15.5): answered with 410 instead of 404.
 * Keep in sync with `run_worker_first` in wrangler.toml (only those paths reach the Worker).
 */
const GONE = [
  /^\/(es\/)?frota-code(\/.*)?$/,
  /^\/(es\/)?author(\/.*)?$/,
  // Old WordPress sitemaps. Our own are sitemap-index.xml and sitemap-<locale>-<n>.xml.
  /^\/sitemap-[1-5]\.xml$/,
];

export const isGone = (pathname: string): boolean => GONE.some((re) => re.test(pathname));

/** Locale of the 404 page to show with the 410 status. */
export const goneLocalePage = (pathname: string): string =>
  pathname.startsWith('/es/') ? '/es/404' : '/404';
