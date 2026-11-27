/**
 * POST /api/contact — validates the form, checks Cloudflare Turnstile, sends the message to the
 * team through Resend (free plan) and answers JSON (fetch from ContactForm.astro) or, for a plain
 * form post without JavaScript, redirects back to the page. Personal data is never logged.
 */
import { locales } from '../src/i18n/config';
import { buildContactEmail, parseContact, validateContact } from '../src/lib/contact';
import type { Env } from './env';

const SITEVERIFY = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';
const RESEND = 'https://api.resend.com/emails';
const MAX_BODY = 32_000;

export type ContactResult =
  | { ok: true }
  | {
      ok: false;
      error: 'invalid' | 'captcha' | 'unavailable' | 'send' | 'forbidden' | 'tooLarge';
      fields?: Record<string, string>;
    };

const json = (body: ContactResult, status: number): Response =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  });

async function verifyTurnstile(token: string, secret: string, ip: string | null) {
  if (!token) return false;
  const body = new FormData();
  body.set('secret', secret);
  body.set('response', token);
  if (ip) body.set('remoteip', ip);
  try {
    const res = await fetch(SITEVERIFY, { method: 'POST', body });
    const data = (await res.json()) as { success?: boolean };
    return data.success === true;
  } catch {
    return false;
  }
}

export async function handleContact(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url);
  if (request.method !== 'POST') {
    return new Response(null, { status: 405, headers: { Allow: 'POST' } });
  }
  const wantsJson = (request.headers.get('Accept') ?? '').includes('application/json');
  const back = (() => {
    const referer = request.headers.get('Referer');
    try {
      const ref = referer ? new URL(referer) : null;
      return ref && ref.origin === url.origin ? ref.pathname : '/';
    } catch {
      return '/';
    }
  })();
  const reply = (body: ContactResult, status: number): Response =>
    wantsJson
      ? json(body, status)
      : new Response(null, {
          status: 303,
          headers: { Location: back, 'Cache-Control': 'no-store' },
        });

  // Only accept posts from our own pages.
  if (request.headers.get('Origin') !== url.origin) {
    return reply({ ok: false, error: 'forbidden' }, 403);
  }
  if (Number(request.headers.get('Content-Length') ?? 0) > MAX_BODY) {
    return reply({ ok: false, error: 'tooLarge' }, 413);
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return reply({ ok: false, error: 'invalid' }, 400);
  }
  const input = parseContact(form);

  // Bots fill the hidden field: pretend it worked, send nothing.
  if (input.website) return reply({ ok: true }, 200);

  const errors = validateContact(input);
  if (Object.keys(errors).length > 0) {
    return reply({ ok: false, error: 'invalid', fields: errors }, 422);
  }

  if (!env.RESEND_API_KEY || !env.TURNSTILE_SECRET_KEY || !env.CONTACT_TO || !env.CONTACT_FROM) {
    return reply({ ok: false, error: 'unavailable' }, 503);
  }

  const human = await verifyTurnstile(
    input.token,
    env.TURNSTILE_SECRET_KEY,
    request.headers.get('CF-Connecting-IP'),
  );
  if (!human) return reply({ ok: false, error: 'captcha' }, 403);

  const { subject, text } = buildContactEmail(input, { locales });
  try {
    const res = await fetch(RESEND, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: env.CONTACT_FROM,
        to: [env.CONTACT_TO],
        reply_to: input.email,
        subject,
        text,
      }),
    });
    if (!res.ok) {
      console.error(`contact: Resend answered ${res.status}`);
      return reply({ ok: false, error: 'send' }, 502);
    }
  } catch {
    console.error('contact: Resend unreachable');
    return reply({ ok: false, error: 'send' }, 502);
  }
  return reply({ ok: true }, 200);
}
