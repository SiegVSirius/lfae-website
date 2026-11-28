/**
 * Contact form rules shared by the browser script (angular/src/client/contact-form.ts) and the Worker
 * (worker/contact.ts), so both sides validate the same way. Pure functions, no I/O.
 */

/** Endpoint handled by the Worker (wrangler.toml `run_worker_first`). Not a page route. */
export const contactEndpoint = '/api/contact';

/**
 * Cloudflare Turnstile site key. The real key comes from the build variable
 * `PUBLIC_TURNSTILE_SITE_KEY` (Workers Builds → Variables); without it, Cloudflare's public
 * "always passes" test key is used and the Worker answers "unavailable" until its secrets exist.
 */
export const turnstileTestSiteKey = '1x00000000000000000000AA';

export const contactLimits = { name: 120, email: 200, message: 4000 } as const;

export type ContactField = 'name' | 'email' | 'message' | 'consent';
export type ContactErrorCode = 'required' | 'email' | 'consent' | 'tooLong';
export type ContactErrors = Partial<Record<ContactField, ContactErrorCode>>;

export interface ContactInput {
  name: string;
  email: string;
  message: string;
  consent: boolean;
  /** Preferred reply language (a locale code). */
  language: string;
  /** Church entry ID, or '' for "not sure yet". */
  church: string;
  /** Honeypot: hidden from people, filled in only by bots. */
  website: string;
  /** Turnstile response token. */
  token: string;
}

/** Same rule as `<input type="email">` in practice: something@something.tld, no spaces. */
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ID = /^[a-z0-9-]{1,60}$/;

const text = (form: FormData, key: string): string => {
  const value = form.get(key);
  return typeof value === 'string' ? value : '';
};

/** Reads the form fields (names match the contact form, angular/src/app/components/interactive.ts). */
export function parseContact(form: FormData): ContactInput {
  return {
    name: text(form, 'name').trim(),
    email: text(form, 'email').trim(),
    message: text(form, 'message').trim(),
    consent: form.get('consent') !== null,
    language: text(form, 'language'),
    church: text(form, 'church'),
    website: text(form, 'website'),
    token: text(form, 'cf-turnstile-response'),
  };
}

/** Returns the errors per field; an empty object means the input is valid. */
export function validateContact(input: ContactInput): ContactErrors {
  const errors: ContactErrors = {};
  if (!input.name) errors.name = 'required';
  else if (input.name.length > contactLimits.name) errors.name = 'tooLong';
  if (!input.email) errors.email = 'required';
  else if (input.email.length > contactLimits.email || !EMAIL.test(input.email))
    errors.email = 'email';
  if (!input.message) errors.message = 'required';
  else if (input.message.length > contactLimits.message) errors.message = 'tooLong';
  if (!input.consent) errors.consent = 'consent';
  return errors;
}

const oneLine = (value: string): string => value.replace(/[\r\n]+/g, ' ').trim();

/**
 * Builds the plain-text email sent to the team (in Portuguese: the team reads PT).
 * Unknown language / church values are dropped rather than echoed.
 */
export function buildContactEmail(
  input: ContactInput,
  known: { locales: readonly string[] },
): { subject: string; text: string } {
  const language = known.locales.includes(input.language) ? input.language : '';
  const church = ID.test(input.church) ? input.church : '';
  const subject = `[Site] Mensagem de ${oneLine(input.name)}${church ? ` (${church})` : ''}`;
  const lines = [
    `Nome: ${oneLine(input.name)}`,
    `Email: ${oneLine(input.email)}`,
    `Língua para a resposta: ${language || '—'}`,
    `Igreja mais próxima: ${church || 'ainda não sabe'}`,
    '',
    input.message,
    '',
    '—',
    'Enviado pelo formulário de contacto do site. Responda diretamente a este email.',
  ];
  return { subject: subject.slice(0, 200), text: lines.join('\n') };
}
