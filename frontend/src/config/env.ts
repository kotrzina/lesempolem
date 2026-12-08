// Build-time configuration from Vite env variables (documented in `.env.example`).

/** Production registration backend (lesempolem-backend, public API). */
export const DEFAULT_BACKEND_URL = 'https://api.lesempolem.cz';

/**
 * Base URL of the registration backend without a trailing slash, from `VITE_BACKEND_URL`;
 * `https://api.lesempolem.cz` when the variable is unset or empty.
 */
export const backendUrl: string = (import.meta.env.VITE_BACKEND_URL || DEFAULT_BACKEND_URL).replace(/\/+$/, '');

/**
 * Cloudflare Turnstile site key from `VITE_TURNSTILE_SITEKEY`; `''` disables the widget (dev, or Turnstile switched
 * off in the backend).
 */
export const turnstileSiteKey: string = import.meta.env.VITE_TURNSTILE_SITEKEY ?? '';
