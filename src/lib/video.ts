/** YouTube helpers for the click-to-load video (DECISIONS §19). Pure functions. */

const ID = /^[\w-]{11}$/;

/** Video ID from the usual YouTube link forms, or null. */
export function youtubeId(url: string): string | null {
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    return null;
  }
  const host = u.hostname.replace(/^(www\.|m\.)/, '');
  let id: string | null = null;
  if (host === 'youtu.be') id = u.pathname.slice(1);
  else if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
    if (u.pathname === '/watch') id = u.searchParams.get('v');
    else id = /^\/(?:embed|shorts|live)\/([^/]+)/.exec(u.pathname)?.[1] ?? null;
  }
  return id && ID.test(id) ? id : null;
}

/** Privacy-enhanced embed URL (no cookies until the visitor plays). */
export const youtubeEmbedUrl = (id: string, lang: string): string =>
  `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&hl=${encodeURIComponent(lang)}`;

export const youtubeWatchUrl = (id: string): string => `https://www.youtube.com/watch?v=${id}`;
