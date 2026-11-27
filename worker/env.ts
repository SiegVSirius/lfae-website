/** Bindings and settings of the Worker (wrangler.toml + secrets set in the Cloudflare dashboard). */
export interface Env {
  /** Static assets in dist/ (wrangler.toml [assets] binding). */
  ASSETS: { fetch(request: Request): Promise<Response> };
  /** [vars] in wrangler.toml. */
  CONTACT_TO?: string;
  CONTACT_FROM?: string;
  /** Secrets (Cloudflare dashboard → Worker → Settings → Variables and Secrets). */
  RESEND_API_KEY?: string;
  TURNSTILE_SECRET_KEY?: string;
}
