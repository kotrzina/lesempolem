import {act, render, screen, waitFor} from '@testing-library/react';
import {createRef, StrictMode} from 'react';
import type {Turnstile as TurnstileApi, TurnstileRenderOptions} from '../../types/turnstile';
import {Turnstile, type TurnstileHandle} from './Turnstile';
import {loadTurnstile, resetTurnstileLoader, TURNSTILE_SCRIPT_URL} from './loadTurnstile';

const WIDGET_ID = 'widget-1';

/** Fake `window.turnstile` recording render options; no network. */
function fakeTurnstile() {
    const rendered: {container: HTMLElement | string; options: TurnstileRenderOptions}[] = [];
    const api = {
        render: vi.fn((container: HTMLElement | string, options: TurnstileRenderOptions) => {
            rendered.push({container, options});
            return rendered.length === 1 ? WIDGET_ID : `widget-${rendered.length}`;
        }),
        reset: vi.fn(),
        remove: vi.fn(),
        getResponse: vi.fn(),
    } satisfies TurnstileApi;
    return {api, rendered};
}

function scripts() {
    return document.querySelectorAll(`script[src="${TURNSTILE_SCRIPT_URL}"]`);
}

afterEach(() => {
    delete window.turnstile;
    resetTurnstileLoader();
    scripts().forEach((s) => s.remove());
});

describe('Turnstile', () => {
    test('renders the widget with the site key, Czech language and light theme', async () => {
        const {api, rendered} = fakeTurnstile();
        window.turnstile = api;
        const {container} = render(<Turnstile siteKey="site-key" onToken={vi.fn()}/>);

        await waitFor(() => expect(api.render).toHaveBeenCalledTimes(1));
        const div = container.querySelector('div.my-3');
        expect(rendered[0]?.container).toBe(div);
        expect(rendered[0]?.options).toMatchObject({sitekey: 'site-key', language: 'cs', theme: 'light'});
    });

    test('reports the token from the callback and null on expiry and error', async () => {
        const {api, rendered} = fakeTurnstile();
        window.turnstile = api;
        const onToken = vi.fn();
        render(<Turnstile siteKey="site-key" onToken={onToken}/>);
        await waitFor(() => expect(api.render).toHaveBeenCalled());
        const options = rendered[0]!.options;

        act(() => options.callback?.('token-123'));
        expect(onToken).toHaveBeenLastCalledWith('token-123');

        act(() => options['expired-callback']?.());
        expect(onToken).toHaveBeenLastCalledWith(null);

        act(() => options.callback?.('token-456'));
        act(() => options['error-callback']?.('110200'));
        expect(onToken).toHaveBeenLastCalledWith(null);
    });

    test('uses the latest onToken prop in callbacks of an already rendered widget', async () => {
        const {api, rendered} = fakeTurnstile();
        window.turnstile = api;
        const first = vi.fn();
        const second = vi.fn();
        const {rerender} = render(<Turnstile siteKey="site-key" onToken={first}/>);
        await waitFor(() => expect(api.render).toHaveBeenCalled());

        rerender(<Turnstile siteKey="site-key" onToken={second}/>);
        act(() => rendered[0]!.options.callback?.('token'));

        expect(second).toHaveBeenCalledWith('token');
        expect(first).not.toHaveBeenCalled();
        expect(api.render).toHaveBeenCalledTimes(1);
    });

    test('reset() resets the widget and reports null', async () => {
        const {api} = fakeTurnstile();
        window.turnstile = api;
        const onToken = vi.fn();
        const ref = createRef<TurnstileHandle>();
        render(<Turnstile ref={ref} siteKey="site-key" onToken={onToken}/>);
        await waitFor(() => expect(api.render).toHaveBeenCalled());

        act(() => ref.current!.reset());

        expect(api.reset).toHaveBeenCalledWith(WIDGET_ID);
        expect(onToken).toHaveBeenLastCalledWith(null);
    });

    test('removes the widget on unmount', async () => {
        const {api} = fakeTurnstile();
        window.turnstile = api;
        const {unmount} = render(<Turnstile siteKey="site-key" onToken={vi.fn()}/>);
        await waitFor(() => expect(api.render).toHaveBeenCalled());

        unmount();

        expect(api.remove).toHaveBeenCalledWith(WIDGET_ID);
    });

    test('in StrictMode ends with exactly one live widget', async () => {
        const {api} = fakeTurnstile();
        window.turnstile = api;
        render(<StrictMode><Turnstile siteKey="site-key" onToken={vi.fn()}/></StrictMode>);

        await waitFor(() => expect(api.render).toHaveBeenCalled());
        expect(api.render.mock.calls.length - api.remove.mock.calls.length).toBe(1);
    });

    test('with an empty site key renders nothing and reports an empty token once', async () => {
        const onToken = vi.fn();
        const ref = createRef<TurnstileHandle>();
        const {container} = render(<StrictMode><Turnstile ref={ref} siteKey="" onToken={onToken}/></StrictMode>);

        expect(container).toBeEmptyDOMElement();
        expect(onToken).toHaveBeenCalledTimes(1);
        expect(onToken).toHaveBeenCalledWith('');
        expect(scripts()).toHaveLength(0);

        act(() => ref.current!.reset());
        expect(onToken).toHaveBeenCalledTimes(1);
    });

    test('loads the script once for two mounted widgets and renders both after it loads', async () => {
        const {api} = fakeTurnstile();
        render(<>
            <Turnstile siteKey="site-key" onToken={vi.fn()}/>
            <Turnstile siteKey="site-key" onToken={vi.fn()}/>
        </>);

        const appended = scripts();
        expect(appended).toHaveLength(1);
        expect((appended[0] as HTMLScriptElement).async).toBe(true);
        expect(api.render).not.toHaveBeenCalled();

        window.turnstile = api;
        act(() => {
            appended[0]!.dispatchEvent(new Event('load'));
        });

        await waitFor(() => expect(api.render).toHaveBeenCalledTimes(2));
    });

    test('shows a warning and reports null when the script fails to load', async () => {
        const onToken = vi.fn();
        render(<Turnstile siteKey="site-key" onToken={onToken}/>);

        act(() => {
            scripts()[0]!.dispatchEvent(new Event('error'));
        });

        expect(await screen.findByRole('alert')).toHaveTextContent(
            'Ověření, že nejsi robot, se nepodařilo načíst. Zkus obnovit stránku.');
        expect(onToken).toHaveBeenLastCalledWith(null);
    });
});

describe('loadTurnstile', () => {
    test('resolves immediately without a script when window.turnstile exists', async () => {
        const {api} = fakeTurnstile();
        window.turnstile = api;

        await expect(loadTurnstile()).resolves.toBe(api);
        expect(scripts()).toHaveLength(0);
    });

    test('drops the cached promise after a failure so the next call retries', async () => {
        const first = loadTurnstile();
        expect(loadTurnstile()).toBe(first);
        scripts()[0]!.dispatchEvent(new Event('error'));
        await expect(first).rejects.toThrow('failed to load');
        expect(scripts()).toHaveLength(0);

        const second = loadTurnstile();
        expect(second).not.toBe(first);
        expect(scripts()).toHaveLength(1);

        const {api} = fakeTurnstile();
        window.turnstile = api;
        scripts()[0]!.dispatchEvent(new Event('load'));
        await expect(second).resolves.toBe(api);
    });

    test('rejects when the script loads without defining window.turnstile', async () => {
        const promise = loadTurnstile();
        scripts()[0]!.dispatchEvent(new Event('load'));

        await expect(promise).rejects.toThrow('window.turnstile is missing');
    });
});
