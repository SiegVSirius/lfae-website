/**
 * Components with a small vanilla script (in angular/src/client/, inlined by the post-build only
 * on pages that use them) — same markup as their Astro counterparts: FilterGroup, CopyButton,
 * Video, ContactForm (src/components/ui/…).
 */
import {
  type AfterViewInit,
  Component,
  computed,
  ElementRef,
  inject,
  input,
  Renderer2,
} from '@angular/core';
import { localeMeta, locales, type Locale } from '../../../../src/i18n/config';
import { pathTo, useTranslations } from '../../../../src/i18n/utils';
import { contactEndpoint, contactLimits, turnstileTestSiteKey } from '../../../../src/lib/contact';
import type { ChurchData } from '../../../../src/lib/contentSchema';
import { site } from '../../../../src/lib/site';
import { youtubeEmbedUrl, youtubeId, youtubeWatchUrl } from '../../../../src/lib/video';
import type { Entry } from '../content';
import { Icon } from './icon';
import { SvgAsset } from './svg-asset';

/**
 * Filter chips that work WITHOUT JavaScript: a radio group + CSS `:has()` rules (a per-page
 * <style> right after the fieldset, as Astro's `<style is:inline>`). Script: client/filter.ts
 * only announces the number of visible results.
 */
@Component({
  selector: 'lfae-filter-group',
  styleUrl: './filter-group.css',
  template: `<fieldset class="filter" [attr.data-filter-group]="name()">
    <legend class="filter__legend">{{ legend() }}</legend>
    <div class="filter__chips">
      <label class="chip">
        <input type="radio" [name]="groupId()" value="" checked />
        <span>{{ allLabel() }}</span>
      </label>
      @for (o of options(); track o.value) {
        <label class="chip">
          <input type="radio" [name]="groupId()" [value]="o.value" />
          <span>{{ o.label }}</span>
        </label>
      }
    </div>
    <p class="sr-only" aria-live="polite" data-filter-status></p>
  </fieldset>`,
})
export class FilterGroup implements AfterViewInit {
  /** Attribute name and radio group name, e.g. "country" → data-country. Letters only. */
  readonly name = input.required<string>();
  readonly legend = input.required<string>();
  readonly allLabel = input.required<string>();
  readonly options = input.required<{ value: string; label: string }[]>();
  protected readonly groupId = computed(() => `filter-${this.name()}`);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly renderer = inject(Renderer2);

  /** One rule per value: when that chip is checked, hide items with a different value. */
  ngAfterViewInit(): void {
    const name = this.name();
    const css = this.options()
      .map(
        (o) =>
          `[data-filter-scope="${name}"]:has(input[name="${this.groupId()}"][value="${o.value}"]:checked) [data-filter-item]:not([data-${name}~="${o.value}"]){display:none}`,
      )
      .join('\n');
    const style = this.renderer.createElement('style') as HTMLStyleElement;
    this.renderer.appendChild(style, this.renderer.createText(css));
    this.renderer.appendChild(this.host.nativeElement, style);
  }
}

/** "Copy" button for a value (IBAN, phone). Hidden until the script finds clipboard access. */
@Component({
  selector: 'lfae-copy-button',
  styleUrl: './copy-button.css',
  imports: [Icon],
  template: `<span class="copy">
    <button
      type="button"
      class="copy__btn"
      [attr.data-copy]="value()"
      [attr.data-copied]="t()('copy.done', { label: label() })"
      [attr.data-failed]="t()('copy.failed')"
      hidden
    >
      <lfae-icon name="copy" />
      <span>{{ t()('copy.action', { label: inline() }) }}</span>
    </button>
    <span class="copy__status" role="status" aria-live="polite"></span>
  </span>`,
})
export class CopyButton {
  readonly locale = input.required<Locale>();
  readonly value = input.required<string>();
  /** What is copied, for the accessible name and confirmation (e.g. "IBAN"). */
  readonly label = input.required<string>();
  protected readonly t = computed(() => useTranslations(this.locale()));
  /** Mid-sentence form: "Copiar número" (acronyms such as IBAN stay as they are). */
  protected readonly inline = computed(() =>
    this.label() === this.label().toUpperCase() ? this.label() : this.label().toLowerCase(),
  );
}

/** Programme video: YouTube click-to-load facade (script: client/video.ts) or placeholder. */
@Component({
  selector: 'lfae-video',
  styleUrl: './video.css',
  imports: [Icon, SvgAsset],
  template: `<div
    class="video surface-inverse"
    [attr.data-video]="id() ? '' : null"
    [attr.data-video-placeholder]="id() ? null : ''"
    [attr.data-embed]="embed()"
    [attr.data-frame-title]="t()('video.frameTitle').replace('{title}', title())"
  >
    <lfae-svg-asset name="crown-watermark" cls="video__crown" />
    @if (id(); as id) {
      <a class="video__label video__play" [href]="watch()" rel="noopener" data-video-play>
        <span class="video__icon" aria-hidden="true"><lfae-icon name="play" /></span>
        <span class="video__title">{{ t()('video.play') }}</span>
        <span class="video__note">{{ t()('video.note') }}</span>
        <span class="sr-only">{{ t()('a11y.externalSite') }}</span>
      </a>
    } @else {
      <div class="video__label">
        <span class="video__icon" aria-hidden="true"><lfae-icon name="play" /></span>
        <p class="video__title">{{ t()('video.placeholder') }}</p>
      </div>
    }
  </div>`,
})
export class Video {
  readonly locale = input.required<Locale>();
  /** YouTube link; omit for the placeholder. */
  readonly url = input<string | undefined>();
  /** Name of what the video presents (for the player's accessible title). */
  readonly title = input.required<string>();
  protected readonly t = computed(() => useTranslations(this.locale()));
  protected readonly id = computed(() => {
    const url = this.url();
    return url ? youtubeId(url) : null;
  });
  protected readonly embed = computed(() => {
    const id = this.id();
    return id ? youtubeEmbedUrl(id, localeMeta[this.locale()].htmlLang) : null;
  });
  protected readonly watch = computed(() => {
    const id = this.id();
    return id ? youtubeWatchUrl(id) : '';
  });
}

/** Contact form → /api/contact (Turnstile + Resend). Script: client/contact-form.ts. */
@Component({
  selector: 'lfae-contact-form',
  styleUrl: './contact-form.css',
  template: `<form
    class="form"
    method="post"
    [attr.action]="endpoint"
    id="contact-form"
    data-contact-form
    [attr.data-sitekey]="siteKey"
    [attr.data-lang]="htmlLang()"
    [attr.data-messages]="messages()"
  >
    <div class="form__summary" data-error-summary tabindex="-1" hidden>
      <h2 class="form__summary-title" data-error-summary-title></h2>
      <ul data-error-list></ul>
    </div>

    <p class="form__note">{{ t()('form.requiredNote') }}</p>

    <div class="field">
      <label for="cf-name">{{ t()('form.name') }} <span aria-hidden="true">*</span></label>
      <input
        id="cf-name"
        name="name"
        type="text"
        autocomplete="name"
        required
        [attr.maxlength]="limits.name"
      />
      <p class="field__error" id="cf-name-error" hidden></p>
    </div>

    <div class="field">
      <label for="cf-email">{{ t()('form.email') }} <span aria-hidden="true">*</span></label>
      <input
        id="cf-email"
        name="email"
        type="email"
        autocomplete="email"
        required
        [attr.maxlength]="limits.email"
        spellcheck="false"
      />
      <p class="field__error" id="cf-email-error" hidden></p>
    </div>

    <div class="field">
      <label for="cf-language">{{ t()('form.language') }}</label>
      <select id="cf-language" name="language">
        @for (l of languages(); track l.value) {
          <option
            [attr.value]="l.value"
            [attr.selected]="l.selected ? '' : null"
            [attr.lang]="l.lang"
          >
            {{ l.label }}
          </option>
        }
      </select>
    </div>

    <div class="field">
      <label for="cf-church">{{ t()('form.church') }}</label>
      <select id="cf-church" name="church">
        <option value="">{{ t()('form.churchNone') }}</option>
        @for (c of churchOptions(); track c.value) {
          <option [attr.value]="c.value">{{ c.label }}</option>
        }
      </select>
    </div>

    <div class="field">
      <label for="cf-message">{{ t()('form.message') }} <span aria-hidden="true">*</span></label>
      <textarea
        id="cf-message"
        name="message"
        rows="6"
        required
        [attr.maxlength]="limits.message"
      ></textarea>
      <p class="field__error" id="cf-message-error" hidden></p>
    </div>

    <div class="field field--check">
      <input id="cf-consent" name="consent" type="checkbox" required />
      <label for="cf-consent"
        >{{ t()('form.consentBefore') }} <a [href]="privacy()">{{ t()('nav.privacy') }}</a>
        {{ t()('form.consentAfter') }} <span aria-hidden="true">*</span></label
      >
      <p class="field__error" id="cf-consent-error" hidden></p>
    </div>

    <!-- Honeypot: hidden from people and assistive technology; bots fill it in. -->
    <div class="form__hp" aria-hidden="true">
      <label for="cf-website">{{ t()('form.honeypot') }}</label>
      <input id="cf-website" name="website" type="text" tabindex="-1" autocomplete="off" />
    </div>

    <div class="form__turnstile" data-turnstile></div>

    <noscript>
      <p class="form__noscript">
        {{ t()('form.noscript') }} <a [href]="'mailto:' + email">{{ email }}</a>.
      </p>
    </noscript>

    <button type="submit" class="form__submit" data-submit>{{ t()('form.submit') }}</button>

    <div class="form__status" role="status" data-form-status hidden>
      <p>
        <span data-status-text></span>
        <span data-status-mail hidden
          ><a [href]="'mailto:' + email">{{ email }}</a
          >.</span
        >
      </p>
    </div>
  </form>`,
})
export class ContactForm {
  readonly locale = input.required<Locale>();
  readonly churches = input.required<Entry<ChurchData>[]>();
  protected readonly endpoint = contactEndpoint;
  protected readonly limits = contactLimits;
  protected readonly email = site.email;
  /** Public Turnstile site key from the build variable (test key when unset), as Astro. */
  protected readonly siteKey =
    globalThis.process?.env['PUBLIC_TURNSTILE_SITE_KEY'] || turnstileTestSiteKey;
  protected readonly t = computed(() => useTranslations(this.locale()));
  protected readonly htmlLang = computed(() => localeMeta[this.locale()].htmlLang);
  protected readonly privacy = computed(() => pathTo('privacy', this.locale()));
  protected readonly messages = computed(() => {
    const t = this.t();
    return JSON.stringify({
      required: t('form.error.required'),
      email: t('form.error.email'),
      consent: t('form.error.consent'),
      tooLong: t('form.error.tooLong'),
      summary: t('form.error.summary'),
      summaryOne: t('form.error.summaryOne'),
      sending: t('form.sending'),
      sent: t('form.sent'),
      failed: t('form.failed'),
      captcha: t('form.captcha'),
      notActive: t('form.notActive'),
    });
  });
  protected readonly languages = computed(() =>
    locales.map((l) => ({
      value: l,
      selected: l === this.locale(),
      lang: localeMeta[l].htmlLang,
      label: localeMeta[l].label,
    })),
  );
  protected readonly churchOptions = computed(() =>
    this.churches().map((c) => ({
      value: c.id,
      label: `${c.data.name[this.locale()] ?? c.data.name.pt} (${c.data.city})`,
    })),
  );
}
