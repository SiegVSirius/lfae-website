import { expect, test } from '@playwright/test';
import { buildContactEmail, parseContact, validateContact } from '../../src/lib/contact';
import worker from '../../worker/index';
import type { Env } from '../../worker/env';
import { isGone } from '../../worker/gone';

const ORIGIN = 'https://lifeforall-europe.org';

const form = (fields: Record<string, string>) => {
  const data = new FormData();
  for (const [k, v] of Object.entries(fields)) data.set(k, v);
  return data;
};
const valid = {
  name: 'Ana',
  email: 'ana@exemplo.pt',
  message: 'Olá!',
  consent: 'on',
  language: 'pt',
  church: 'lisboa',
  'cf-turnstile-response': 'token',
};

const assets: Env['ASSETS'] = {
  fetch: async (req) =>
    new Response(`<html>${new URL(req.url).pathname}</html>`, {
      headers: { 'Content-Type': 'text/html' },
    }),
};
const env = (extra: Partial<Env> = {}): Env => ({
  ASSETS: assets,
  CONTACT_TO: 'staff@lifeforall-europe.org',
  CONTACT_FROM: 'Site <site@lifeforall-europe.org>',
  ...extra,
});
const post = (body: FormData, headers: Record<string, string> = {}) =>
  new Request(`${ORIGIN}/api/contact`, {
    method: 'POST',
    body,
    headers: { Origin: ORIGIN, Accept: 'application/json', ...headers },
  });

/** Replaces global fetch (Turnstile + Resend) for one test. */
const mockFetch = (handler: (url: string, init?: RequestInit) => Response) => {
  const calls: { url: string; init?: RequestInit }[] = [];
  const original = globalThis.fetch;
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input instanceof Request ? input.url : input);
    calls.push({ url, ...(init ? { init } : {}) });
    return handler(url, init);
  }) as typeof fetch;
  return { calls, restore: () => (globalThis.fetch = original) };
};

test.describe('contact rules (shared by browser and Worker)', () => {
  test('validation', () => {
    expect(validateContact(parseContact(form(valid)))).toEqual({});
    expect(validateContact(parseContact(form({})))).toEqual({
      name: 'required',
      email: 'required',
      message: 'required',
      consent: 'consent',
    });
    expect(validateContact(parseContact(form({ ...valid, email: 'ana@' }))).email).toBe('email');
    expect(
      validateContact(parseContact(form({ ...valid, message: 'x'.repeat(4001) }))).message,
    ).toBe('tooLong');
  });

  test('email text drops unknown values and header line breaks', () => {
    const input = parseContact(
      form({ ...valid, name: 'Ana\r\nBcc: x@y.z', church: '../etc', language: 'xx' }),
    );
    const { subject, text } = buildContactEmail(input, { locales: ['pt', 'es'] });
    expect(subject).toBe('[Site] Mensagem de Ana Bcc: x@y.z');
    expect(text).toContain('Igreja mais próxima: ainda não sabe');
    expect(text).toContain('Língua para a resposta: —');
  });
});

test.describe('Worker', () => {
  test('410 for removed old URLs, never for our own sitemaps', () => {
    for (const p of ['/frota-code/', '/es/frota-code/', '/author/ivenyyqszj66/', '/sitemap-3.xml'])
      expect(isGone(p), p).toBe(true);
    for (const p of [
      '/',
      '/sitemap-index.xml',
      '/sitemap-pt-0.xml',
      '/sitemap-es-0.xml',
      '/autor/',
    ])
      expect(isGone(p), p).toBe(false);
  });

  test('410 page uses the matching language', async () => {
    const res = await worker.fetch(new Request(`${ORIGIN}/es/frota-code/`), env());
    expect(res.status).toBe(410);
    expect(await res.text()).toBe('<html>/es/404</html>');
  });

  test('rejects other origins and GET', async () => {
    expect(
      (await worker.fetch(post(form(valid), { Origin: 'https://evil.example' }), env())).status,
    ).toBe(403);
    expect((await worker.fetch(new Request(`${ORIGIN}/api/contact`), env())).status).toBe(405);
  });

  test('field errors come back as 422 JSON', async () => {
    const res = await worker.fetch(post(form({ ...valid, email: 'x' })), env());
    expect(res.status).toBe(422);
    expect(await res.json()).toEqual({ ok: false, error: 'invalid', fields: { email: 'email' } });
  });

  test('without secrets: 503 unavailable, nothing sent', async () => {
    const m = mockFetch(() => new Response('{}'));
    try {
      const res = await worker.fetch(post(form(valid)), env());
      expect(res.status).toBe(503);
      expect(m.calls).toHaveLength(0);
    } finally {
      m.restore();
    }
  });

  test('honeypot: pretends success, sends nothing', async () => {
    const m = mockFetch(() => new Response('{}'));
    try {
      const res = await worker.fetch(post(form({ ...valid, website: 'spam' })), env());
      expect(await res.json()).toEqual({ ok: true });
      expect(m.calls).toHaveLength(0);
    } finally {
      m.restore();
    }
  });

  test('failed Turnstile check: 403 captcha, no email', async () => {
    const m = mockFetch(() => Response.json({ success: false }));
    try {
      const res = await worker.fetch(
        post(form(valid)),
        env({ RESEND_API_KEY: 're_test', TURNSTILE_SECRET_KEY: 'secret' }),
      );
      expect(res.status).toBe(403);
      expect(await res.json()).toEqual({ ok: false, error: 'captcha' });
      expect(m.calls.map((c) => c.url)).toEqual([
        'https://challenges.cloudflare.com/turnstile/v0/siteverify',
      ]);
    } finally {
      m.restore();
    }
  });

  test('valid message: verified, emailed to the team with reply-to', async () => {
    const m = mockFetch((url) =>
      url.includes('siteverify') ? Response.json({ success: true }) : Response.json({ id: '1' }),
    );
    try {
      const res = await worker.fetch(
        post(form(valid)),
        env({ RESEND_API_KEY: 're_test', TURNSTILE_SECRET_KEY: 'secret' }),
      );
      expect(await res.json()).toEqual({ ok: true });
      const email = m.calls.find((c) => c.url === 'https://api.resend.com/emails');
      const payload = JSON.parse(String(email?.init?.body));
      expect(payload.to).toEqual(['staff@lifeforall-europe.org']);
      expect(payload.reply_to).toBe('ana@exemplo.pt');
      expect(payload.subject).toBe('[Site] Mensagem de Ana (lisboa)');
    } finally {
      m.restore();
    }
  });

  test('plain form post (no JS) is redirected back to the page', async () => {
    const req = new Request(`${ORIGIN}/api/contact`, {
      method: 'POST',
      body: form(valid),
      headers: { Origin: ORIGIN, Referer: `${ORIGIN}/contacto/` },
    });
    const res = await worker.fetch(req, env());
    expect(res.status).toBe(303);
    expect(res.headers.get('Location')).toBe('/contacto/');
  });
});
