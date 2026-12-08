import {forwardRef, useEffect, useImperativeHandle, useRef, useState} from 'react';
import {Alert} from 'react-bootstrap';
import type {Turnstile as TurnstileApi} from '../../types/turnstile';
import {loadTurnstile} from './loadTurnstile';

type Props = {
    /** Turnstile site key; `''` = widget off (renders nothing and reports the token `''`). */
    siteKey: string;
    /**
     * Receives the current token: a string once the challenge is solved, `null` while there is no valid token
     * (not solved yet, expired, error, after `reset()`), `''` when the widget is off.
     */
    onToken(token: string | null): void;
};

/** Imperative handle of the `Turnstile` component. */
export type TurnstileHandle = {
    /** Discards the current token and starts a new challenge (call after every submit — a token is single-use). */
    reset(): void;
};

/**
 * Cloudflare Turnstile widget ("Ověření, že nejsi robot") in explicit rendering mode, no npm library.
 *
 * Loads the Turnstile script once per page, renders the widget with Czech texts and reports tokens through
 * `onToken`. The widget is removed on unmount. If the script cannot be loaded a warning is shown and `onToken(null)`
 * is called.
 */
export const Turnstile = forwardRef<TurnstileHandle, Props>(function Turnstile({siteKey, onToken}, ref) {
    const containerRef = useRef<HTMLDivElement>(null);
    const widgetRef = useRef<{api: TurnstileApi; id: string} | null>(null);
    const emptyReportedRef = useRef(false);
    const [loadFailed, setLoadFailed] = useState(false);

    // Callbacks given to Turnstile live as long as the widget; read the latest onToken through a ref.
    const onTokenRef = useRef(onToken);
    useEffect(() => {
        onTokenRef.current = onToken;
    });

    useEffect(() => {
        if (siteKey === '') {
            // Report once, also across StrictMode's effect re-run (refs survive it).
            if (!emptyReportedRef.current) {
                emptyReportedRef.current = true;
                onTokenRef.current('');
            }
            return;
        }
        emptyReportedRef.current = false;

        let cancelled = false;
        const fail = () => {
            setLoadFailed(true);
            onTokenRef.current(null);
        };

        loadTurnstile().then(
            (api) => {
                const container = containerRef.current;
                if (cancelled || !container) {
                    return;
                }
                try {
                    const id = api.render(container, {
                        sitekey: siteKey,
                        language: 'cs',
                        theme: 'light',
                        callback: (token) => onTokenRef.current(token),
                        'expired-callback': () => onTokenRef.current(null),
                        'error-callback': () => onTokenRef.current(null),
                    });
                    if (id !== undefined) {
                        widgetRef.current = {api, id};
                    }
                } catch {
                    fail();
                }
            },
            () => {
                if (!cancelled) {
                    fail();
                }
            },
        );

        return () => {
            cancelled = true;
            const widget = widgetRef.current;
            if (widget) {
                widgetRef.current = null;
                widget.api.remove(widget.id);
            }
        };
    }, [siteKey]);

    useImperativeHandle(ref, () => ({
        reset() {
            // Widget off: the token stays '' (nothing to solve, the backend does not check it).
            if (siteKey === '') {
                return;
            }
            const widget = widgetRef.current;
            if (widget) {
                widget.api.reset(widget.id);
            }
            onTokenRef.current(null);
        },
    }), [siteKey]);

    if (siteKey === '') {
        return null;
    }
    if (loadFailed) {
        return (
            <Alert variant="warning" className="my-3">
                Ověření, že nejsi robot, se nepodařilo načíst. Zkus obnovit stránku.
            </Alert>
        );
    }
    return <div className="my-3" ref={containerRef}/>;
});
