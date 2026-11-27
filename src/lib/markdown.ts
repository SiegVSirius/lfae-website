/**
 * Markdown → HTML for editable long text (pages, programs, churches, events).
 * Supported: headings (## and ###), paragraphs, bold/italic, lists, links, blockquotes.
 * Raw HTML in content is dropped. External links get rel="noopener" plus a visible ↗ and
 * screen-reader text (CLAUDE.md accessibility rules). Later, Sanity Portable Text replaces this.
 */
import { Marked, type Tokens } from 'marked';

const SITE_HOSTS = new Set(['lifeforall-europe.org', 'www.lifeforall-europe.org']);

const escapeAttr = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

function isExternal(href: string): boolean {
  if (!/^https?:\/\//i.test(href)) return false;
  try {
    return !SITE_HOSTS.has(new URL(href).hostname);
  } catch {
    return true;
  }
}

/** Renders Markdown. `externalLabel` is the localized sr-only text for external links. */
export function renderMarkdown(source: string | undefined, externalLabel: string): string {
  if (!source?.trim()) return '';
  const md = new Marked({
    gfm: true,
    breaks: false,
    renderer: {
      html() {
        return '';
      },
      link(this: { parser: { parseInline: (t: Tokens.Generic[]) => string } }, token: Tokens.Link) {
        const text = this.parser.parseInline(token.tokens);
        const href = escapeAttr(token.href);
        if (!isExternal(token.href)) return `<a href="${href}">${text}</a>`;
        return (
          `<a href="${href}" rel="noopener">${text}` +
          `<span aria-hidden="true"> ↗</span><span class="sr-only"> ${escapeAttr(externalLabel)}</span></a>`
        );
      },
    },
  });
  return md.parse(source, { async: false });
}
