// Minimal typing of the Cloudflare Turnstile client API (`window.turnstile`), only what the app uses.
// Loaded from https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit, no npm package.
// Docs: https://developers.cloudflare.com/turnstile/get-started/client-side-rendering/

/** Options of `turnstile.render()` used by the `Turnstile` component. */
export type TurnstileRenderOptions = {
    sitekey: string;
    /** Widget language (ISO code, e.g. `cs`) or `auto`. */
    language?: string;
    theme?: 'light' | 'dark' | 'auto';
    /** Called with the token once the challenge is solved. */
    callback?: (token: string) => void;
    /** Called when the token expires (after ~300 s); the widget refreshes itself. */
    'expired-callback'?: () => void;
    /** Called on a client-side error (network, invalid site key, …). */
    'error-callback'?: (errorCode?: string) => void;
};

/** The global `window.turnstile` object. Widget ids are returned by `render()`. */
export type Turnstile = {
    /** Renders a widget into the element (or a CSS selector) and returns its widget id. */
    render(container: HTMLElement | string, options: TurnstileRenderOptions): string | undefined;
    /** Resets the widget (a new challenge, the old token is discarded). */
    reset(widgetId?: string): void;
    /** Removes the widget from the page. */
    remove(widgetId: string): void;
    /** The current token of the widget, if any. */
    getResponse(widgetId?: string): string | undefined;
};

declare global {
    interface Window {
        turnstile?: Turnstile;
    }
}
