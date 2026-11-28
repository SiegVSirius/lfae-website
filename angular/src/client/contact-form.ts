/** Contact form validation, Turnstile and sending, same script as src/components/ui/ContactForm.astro. Inlined where the page has [data-contact-form]. */
type Messages = Record<
  | 'required'
  | 'email'
  | 'consent'
  | 'tooLong'
  | 'summary'
  | 'summaryOne'
  | 'sending'
  | 'sent'
  | 'failed'
  | 'captcha'
  | 'notActive',
  string
>;
type Field = HTMLInputElement | HTMLTextAreaElement;
type Result = { ok: boolean; error?: string; fields?: Record<string, string> };
interface Turnstile {
  render(el: HTMLElement, options: Record<string, unknown>): string;
  reset(id?: string): void;
}

const TURNSTILE_SRC = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
let turnstileLoader: Promise<Turnstile> | null = null;
const loadTurnstile = (): Promise<Turnstile> =>
  (turnstileLoader ??= new Promise<Turnstile>((resolve, reject) => {
    const ready = () => (window as unknown as { turnstile?: Turnstile }).turnstile;
    const existing = ready();
    if (existing) return resolve(existing);
    const script = document.createElement('script');
    script.src = TURNSTILE_SRC;
    script.async = true;
    script.onload = () => {
      const ts = ready();
      if (ts) resolve(ts);
      else reject(new Error('turnstile'));
    };
    script.onerror = () => {
      turnstileLoader = null;
      reject(new Error('turnstile'));
    };
    document.head.append(script);
  }));

document.querySelectorAll<HTMLFormElement>('[data-contact-form]').forEach((form) => {
  const msg = JSON.parse(form.dataset['messages'] ?? '{}') as Messages;
  const summary = form.querySelector<HTMLElement>('[data-error-summary]');
  const summaryTitle = form.querySelector<HTMLElement>('[data-error-summary-title]');
  const list = form.querySelector<HTMLUListElement>('[data-error-list]');
  const status = form.querySelector<HTMLElement>('[data-form-status]');
  const statusText = form.querySelector<HTMLElement>('[data-status-text]');
  const statusMail = form.querySelector<HTMLElement>('[data-status-mail]');
  const submit = form.querySelector<HTMLButtonElement>('[data-submit]');
  const widgetBox = form.querySelector<HTMLElement>('[data-turnstile]');
  const fields = [...form.querySelectorAll<Field>('input[required], textarea[required]')];
  form.noValidate = true; // we show our own accessible messages

  // --- Turnstile: loaded on first interaction, token kept until used or expired. ---
  let token = '';
  let widgetId: string | undefined;
  let waiting: ((value: string) => void)[] = [];
  const startTurnstile = () => {
    if (widgetId !== undefined || !widgetBox) return;
    loadTurnstile()
      .then((ts) => {
        if (widgetId !== undefined) return;
        widgetId = ts.render(widgetBox, {
          sitekey: form.dataset['sitekey'],
          language: form.dataset['lang'],
          appearance: 'interaction-only',
          callback: (value: string) => {
            token = value;
            waiting.forEach((resolve) => resolve(value));
            waiting = [];
          },
          'expired-callback': () => (token = ''),
          'error-callback': () => (token = ''),
        });
      })
      .catch(() => undefined);
  };
  const resetTurnstile = () => {
    token = '';
    if (widgetId === undefined) return;
    void loadTurnstile().then((ts) => ts.reset(widgetId));
  };
  const getToken = (timeout = 20_000): Promise<string> =>
    token
      ? Promise.resolve(token)
      : new Promise((resolve) => {
          waiting.push(resolve);
          setTimeout(() => resolve(token), timeout);
        });
  form.addEventListener('focusin', startTurnstile, { once: true });

  const setStatus = (text: string, withMail: boolean, kind: 'info' | 'ok' | 'error') => {
    if (!status || !statusText || !statusMail) return;
    status.hidden = false;
    status.dataset['kind'] = kind;
    statusText.textContent = withMail ? `${text} ` : text;
    statusMail.hidden = !withMail;
  };

  const errorFor = (field: Field): string => {
    if (field.type === 'checkbox') return (field as HTMLInputElement).checked ? '' : msg.consent;
    if (!field.value.trim()) return msg.required;
    if (field.type === 'email' && !field.validity.valid) return msg.email;
    return '';
  };

  const show = (field: Field, error: string) => {
    const box = document.getElementById(`${field.id}-error`);
    if (!box) return;
    box.textContent = error;
    box.hidden = !error;
    if (error) {
      field.setAttribute('aria-invalid', 'true');
      field.setAttribute('aria-describedby', box.id);
    } else {
      field.removeAttribute('aria-invalid');
      field.removeAttribute('aria-describedby');
    }
  };

  // Re-check a field that already shows an error while it is being corrected — not on blur:
  // clearing the message on blur moves the submit button up under the pointer and the click
  // is lost.
  fields.forEach((field) =>
    field.addEventListener(field.type === 'checkbox' ? 'change' : 'input', () => {
      if (field.getAttribute('aria-invalid')) show(field, errorFor(field));
    }),
  );

  /** Fills and focuses the error summary; returns false when there is nothing to report. */
  const report = (errors: { field: Field; error: string }[]): boolean => {
    if (!summary || !list || !summaryTitle) return errors.length > 0;
    list.replaceChildren(
      ...errors.map(({ field, error }) => {
        const li = document.createElement('li');
        const a = document.createElement('a');
        const label = form.querySelector(`label[for="${field.id}"]`);
        a.href = `#${field.id}`;
        a.textContent = `${(label?.textContent ?? '').replace('*', '').trim()}: ${error}`;
        a.addEventListener('click', (e) => {
          e.preventDefault();
          field.focus();
        });
        li.append(a);
        return li;
      }),
    );
    if (errors.length > 0) {
      summaryTitle.textContent =
        errors.length === 1
          ? msg.summaryOne
          : msg.summary.replace('{count}', String(errors.length));
      summary.hidden = false;
      summary.focus();
      return true;
    }
    summary.hidden = true;
    return false;
  };

  let busy = false;
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (busy) return;
    if (status) status.hidden = true;
    const errors = fields
      .map((field) => ({ field, error: errorFor(field) }))
      .filter((e) => e.error);
    fields.forEach((field) => show(field, errorFor(field)));
    if (report(errors)) return;

    busy = true;
    submit?.setAttribute('aria-disabled', 'true');
    setStatus(msg.sending, false, 'info');
    startTurnstile();
    const data = new FormData(form);
    data.set('cf-turnstile-response', await getToken());

    let result: Result = { ok: false, error: 'send' };
    try {
      const res = await fetch(form.action, {
        method: 'POST',
        body: data,
        headers: { Accept: 'application/json' },
      });
      result = (await res.json()) as Result;
    } catch {
      // network error or non-JSON answer: keep the generic failure
    }
    busy = false;
    submit?.removeAttribute('aria-disabled');

    if (result.ok) {
      form.reset();
      resetTurnstile();
      setStatus(msg.sent, false, 'ok');
      return;
    }
    if (result.error === 'invalid' && result.fields) {
      if (status) status.hidden = true;
      const codes: Record<string, string> = {
        required: msg.required,
        email: msg.email,
        consent: msg.consent,
        tooLong: msg.tooLong,
      };
      const serverErrors = fields
        .map((field) => ({ field, error: codes[result.fields?.[field.name] ?? ''] ?? '' }))
        .filter((e) => e.error);
      serverErrors.forEach(({ field, error }) => show(field, error));
      report(serverErrors);
      return;
    }
    if (result.error === 'captcha') resetTurnstile();
    setStatus(
      result.error === 'unavailable'
        ? msg.notActive
        : result.error === 'captcha'
          ? msg.captcha
          : msg.failed,
      true,
      'error',
    );
  });
});
