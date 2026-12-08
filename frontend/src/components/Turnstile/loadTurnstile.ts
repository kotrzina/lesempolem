import type {Turnstile} from '../../types/turnstile';

/** Turnstile client script in explicit rendering mode (the widget is rendered by `turnstile.render()`). */
export const TURNSTILE_SCRIPT_URL = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';

let loading: Promise<Turnstile> | null = null;

/**
 * Loads the Turnstile client script once per page and resolves with `window.turnstile`.
 *
 * Every caller shares one module-level promise, so two mounted widgets append the script only once. Resolves
 * immediately when `window.turnstile` already exists. On a script `error` the promise rejects, the script element is
 * removed and the cached promise is dropped, so a later mount tries again.
 */
export function loadTurnstile(): Promise<Turnstile> {
    if (window.turnstile) {
        return Promise.resolve(window.turnstile);
    }
    if (loading) {
        return loading;
    }

    loading = new Promise<Turnstile>((resolve, reject) => {
        const script = document.createElement('script');
        script.src = TURNSTILE_SCRIPT_URL;
        script.async = true;
        script.defer = true;

        const fail = (message: string) => {
            script.remove();
            loading = null;
            reject(new Error(message));
        };

        script.addEventListener('load', () => {
            if (window.turnstile) {
                resolve(window.turnstile);
            } else {
                fail('Turnstile script loaded but window.turnstile is missing');
            }
        });
        script.addEventListener('error', () => fail('Turnstile script failed to load'));

        document.head.appendChild(script);
    });

    return loading;
}

/** Forgets the cached loader promise. Tests only — the page never needs to reload the script. */
export function resetTurnstileLoader(): void {
    loading = null;
}
