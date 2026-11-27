/**
 * Markdown → HTML for editable long text (pages, programs, churches, events).
 * Supported: headings (## and ###), paragraphs, bold/italic, lists, links, blockquotes.
 * Raw HTML in content is dropped. External links get rel="noopener" plus a visible ↗ and
 * screen-reader text (CLAUDE.md accessibility rules). `## ` headings get stable ids so pages can
 * build a table of contents. Later, Sanity Portable Text replaces this.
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

/** URL-safe id from heading text: "7. Durante quanto tempo…" → "7-durante-quanto-tempo". */
export function headingId(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/<[^>]+>/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
}

export interface Heading {
  id: string;
  text: string;
}

/** The `## ` headings of a Markdown text (for a table of contents). */
export function extractHeadings(source: string | undefined): Heading[] {
  if (!source) return [];
  return new Marked()
    .lexer(source)
    .filter((t): t is Tokens.Heading => t.type === 'heading' && t.depth === 2)
    .map((t) => ({ id: headingId(t.text), text: t.text.replace(/\*\*/g, '') }));
}

export interface Section {
  /** Heading text (Markdown inline), '' for text before the first `## `. */
  heading: string;
  /** Markdown of the section without its heading. */
  body: string;
}

/** Splits a Markdown text at its `## ` headings, so a template can lay sections out side by side. */
export function splitSections(source: string | undefined): Section[] {
  if (!source) return [];
  const sections: Section[] = [];
  let current: Section = { heading: '', body: '' };
  for (const line of source.split('\n')) {
    const match = /^## (.+)$/.exec(line);
    if (match) {
      if (current.heading || current.body.trim()) sections.push(current);
      current = { heading: match[1]?.trim() ?? '', body: '' };
    } else current.body += `${line}\n`;
  }
  if (current.heading || current.body.trim()) sections.push(current);
  return sections.map((s) => ({ ...s, body: s.body.trim() }));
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
      heading(
        this: { parser: { parseInline: (t: Tokens.Generic[]) => string } },
        token: Tokens.Heading,
      ) {
        const inner = this.parser.parseInline(token.tokens);
        const id = token.depth === 2 ? ` id="${headingId(token.text)}"` : '';
        return `<h${token.depth}${id}>${inner}</h${token.depth}>\n`;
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
