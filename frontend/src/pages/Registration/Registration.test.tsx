import {act, render, screen, waitFor, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {forwardRef, useEffect, useImperativeHandle, useRef} from 'react';
import {MemoryRouter} from 'react-router-dom';
import type {RegistrationList} from '../../api/registration';
import {Registration} from './Registration';

// Turnstile replaced by a stub: reports `turnstile.token` on mount and again after every reset (like the real widget
// with the test site key solving itself). `token: null` = the challenge never gets solved.
const turnstile = vi.hoisted(() => ({token: 'tok' as string | null, reset: vi.fn()}));

vi.mock('../../components/Turnstile/Turnstile', () => ({
    Turnstile: forwardRef<{reset(): void}, {siteKey: string; onToken(token: string | null): void}>(
        function TurnstileStub({onToken}, ref) {
            // Like the real widget: report once on mount, not on every new onToken identity.
            const onTokenRef = useRef(onToken);
            onTokenRef.current = onToken;
            useEffect(() => {
                if (turnstile.token !== null) {
                    onTokenRef.current(turnstile.token);
                }
            }, []);
            useImperativeHandle(ref, () => ({
                reset() {
                    turnstile.reset();
                    onToken(null);
                    if (turnstile.token !== null) {
                        onToken(turnstile.token);
                    }
                },
            }));
            return null;
        },
    ),
}));

const fetchMock = vi.fn<typeof fetch>();

function jsonResponse(status: number, body: unknown, headers: Record<string, string> = {}): Response {
    return new Response(JSON.stringify(body), {status, headers: {'Content-Type': 'application/json', ...headers}});
}

const openList: RegistrationList = {
    year: 2027,
    open: true,
    races: ['42km', '84km', '14km'],
    registrations: [
        {firstName: 'Jana', lastName: 'Nováková', club: 'AK Brno', gender: 'f', race: '42km'},
        {firstName: 'Petr', lastName: 'Svoboda', club: '', gender: 'm', race: '84km'},
    ],
};

type PostHandler = () => Response | Promise<Response>;

/** Routes the mocked fetch: GETs return the given lists in turn (the last one repeats), POSTs call `post`. */
function mockBackend(lists: (RegistrationList | Response)[], post: PostHandler = () => jsonResponse(201, {status: 'registered'})) {
    let served = 0;
    fetchMock.mockImplementation(async (_url, init) => {
        if (init?.method === 'POST') {
            return post();
        }
        const item = lists[Math.min(served, lists.length - 1)];
        served++;
        return item instanceof Response ? item : jsonResponse(200, item);
    });
}

function getCalls() {
    return fetchMock.mock.calls.filter(([, init]) => init?.method === 'GET');
}

function postCalls() {
    return fetchMock.mock.calls.filter(([, init]) => init?.method === 'POST');
}

function renderPage() {
    return render(
        <MemoryRouter>
            <Registration/>
        </MemoryRouter>,
    );
}

/** Renders the page and waits until the list is loaded and the form enabled. */
async function renderOpen() {
    renderPage();
    await waitFor(() => expect(screen.getByLabelText('Jméno')).toBeEnabled());
}

const submitButton = () => screen.getByRole('button', {name: /Provést registraci|Odesílám…/});

async function fillValid() {
    const user = userEvent.setup();
    await user.type(screen.getByLabelText('Jméno'), '  Jana ');
    await user.type(screen.getByLabelText('Příjmení'), 'Nová  Dvořáková');
    await user.type(screen.getByLabelText('E-mail'), 'Jana.Nova@Example.CZ');
    await user.type(screen.getByLabelText('Klub'), 'AK Brno');
    await user.type(screen.getByLabelText('Datum narození'), '1990-05-17');
    await user.selectOptions(screen.getByLabelText('Pohlaví'), 'f');
    await user.selectOptions(screen.getByLabelText('Závod'), '84km');
    await user.click(screen.getByRole('checkbox', {name: 'Souhlasím s podmínkami registrace'}));
    return user;
}

beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal('fetch', fetchMock);
    turnstile.token = 'tok';
    turnstile.reset.mockReset();
});

afterEach(() => {
    vi.unstubAllGlobals();
});

describe('Registration page states', () => {
    test('shows a spinner with the form disabled, then enables the form for an open registration', async () => {
        mockBackend([openList]);
        renderPage();

        expect(screen.getByText('Načítám registraci…')).toBeInTheDocument();
        expect(screen.getByLabelText('Jméno')).toBeDisabled();
        expect(submitButton()).toBeDisabled();

        await waitFor(() => expect(screen.getByLabelText('Jméno')).toBeEnabled());
        expect(screen.queryByText('Načítám registraci…')).not.toBeInTheDocument();
        expect(submitButton()).toBeEnabled();
        expect(screen.queryByRole('alert')).not.toBeInTheDocument();
        expect(screen.getByRole('heading', {level: 1, name: 'Registrace'})).toBeInTheDocument();
    });

    test('closed registration: secondary alert, disabled fields, list still shown', async () => {
        mockBackend([{...openList, open: false}]);
        renderPage();

        const alert = await screen.findByText('Registrace je momentálně uzavřená.');
        expect(alert).toHaveClass('alert-secondary');
        for (const label of ['Jméno', 'Příjmení', 'E-mail', 'Klub', 'Datum narození', 'Pohlaví', 'Závod']) {
            expect(screen.getByLabelText(label)).toBeDisabled();
        }
        expect(screen.getByRole('checkbox')).toBeDisabled();
        expect(submitButton()).toBeDisabled();
        expect(screen.getByRole('heading', {name: 'Registrovaní (2):'})).toBeInTheDocument();
    });

    test('a failed GET shows a warning and keeps the form disabled', async () => {
        vi.spyOn(console, 'error').mockImplementation(() => {});
        mockBackend([jsonResponse(500, {error: 'internal'})]);
        renderPage();

        const alert = await screen.findByText('Registraci se teď nepodařilo načíst. Zkus to prosím později.');
        expect(alert).toHaveClass('alert-warning');
        expect(screen.getByLabelText('Jméno')).toBeDisabled();
        expect(submitButton()).toBeDisabled();
        expect(screen.queryByRole('heading', {name: /Registrovaní/})).not.toBeInTheDocument();
    });

    test('the GET is aborted on unmount', async () => {
        mockBackend([openList]);
        const {unmount} = renderPage();
        const signal = fetchMock.mock.calls[0]?.[1]?.signal;
        expect(signal).toBeInstanceOf(AbortSignal);
        unmount();
        expect(signal?.aborted).toBe(true);
    });
});

describe('Registration form', () => {
    test('races come from the API in API order with long labels; the first race is preselected', async () => {
        mockBackend([openList]);
        await renderOpen();

        const race = screen.getByLabelText('Závod');
        expect(within(race).getAllByRole('option').map((o) => [o.getAttribute('value'), o.textContent])).toEqual([
            ['42km', 'Maraton - 42 km'],
            ['84km', 'Ultramaraton - 84 km'],
            ['14km', 'Kolo - 14 km'],
        ]);
        expect(race).toHaveValue('42km');
        expect(screen.getByLabelText('Pohlaví')).toHaveValue('m');
    });

    test('fields have labels, autocomplete, required and the date bounds', async () => {
        mockBackend([openList]);
        await renderOpen();

        expect(screen.getByLabelText('Jméno')).toHaveAttribute('autocomplete', 'given-name');
        expect(screen.getByLabelText('Příjmení')).toHaveAttribute('autocomplete', 'family-name');
        expect(screen.getByLabelText('E-mail')).toHaveAttribute('autocomplete', 'email');
        expect(screen.getByLabelText('E-mail')).toHaveAttribute('type', 'email');
        expect(screen.getByLabelText('Klub')).not.toBeRequired();
        const born = screen.getByLabelText('Datum narození');
        expect(born).toBeRequired();
        expect(born).toHaveAttribute('min', '1920-01-01');
        expect(born).toHaveAttribute('max', expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/));
        expect(screen.getByRole('link', {name: 'podmínkami registrace'})).toHaveAttribute('href', '/podminky.html');
        expect(screen.getByRole('link', {name: 'podmínkami registrace'})).toHaveAttribute('target', '_blank');
        expect(screen.getByRole('link', {name: 'podmínkami registrace'}))
            .toHaveAttribute('rel', expect.stringContaining('noreferrer'));
    });

    test('the honeypot is hidden, out of the tab order and empty', async () => {
        mockBackend([openList]);
        await renderOpen();

        const honeypot = document.getElementById('website');
        expect(honeypot).toHaveValue('');
        expect(honeypot).toHaveAttribute('tabindex', '-1');
        expect(honeypot).toHaveAttribute('autocomplete', 'off');
        const wrapper = honeypot?.parentElement;
        expect(wrapper).toHaveClass('visually-hidden');
        expect(wrapper).toHaveAttribute('aria-hidden', 'true');
    });

    test('consent is unchecked by default; submitting without it shows the consent error and sends nothing', async () => {
        mockBackend([openList]);
        await renderOpen();
        const user = await fillValid();
        // fillValid checked it; uncheck again.
        await user.click(screen.getByRole('checkbox'));
        expect(screen.getByRole('checkbox')).not.toBeChecked();

        await user.click(submitButton());
        expect(screen.getByRole('checkbox')).toHaveAccessibleDescription('Bez souhlasu s podmínkami se nelze registrovat.');
        expect(screen.getByText('Zkontroluj prosím označená pole.')).toBeInTheDocument();
        expect(postCalls()).toHaveLength(0);
    });

    test('an empty form shows Povinné pole on the required fields, focuses the alert and sends nothing', async () => {
        mockBackend([openList]);
        await renderOpen();
        expect(screen.getByRole('checkbox')).not.toBeChecked();

        await userEvent.click(submitButton());

        for (const label of ['Jméno', 'Příjmení', 'E-mail', 'Datum narození']) {
            expect(screen.getByLabelText(label)).toHaveClass('is-invalid');
            expect(screen.getByLabelText(label)).toHaveAccessibleDescription('Povinné pole');
        }
        expect(screen.getByLabelText('Klub')).not.toHaveClass('is-invalid');
        const alert = screen.getByText('Zkontroluj prosím označená pole.').closest('.alert');
        expect(alert).toHaveClass('alert-danger');
        expect(alert).toHaveFocus();
        expect(postCalls()).toHaveLength(0);

        // Typing into a field clears its error.
        await userEvent.type(screen.getByLabelText('Jméno'), 'J');
        expect(screen.getByLabelText('Jméno')).not.toHaveClass('is-invalid');
        expect(screen.getByLabelText('Příjmení')).toHaveClass('is-invalid');
    });

    test('happy path: exact POST body, success alert, form cleared, list re-fetched, Turnstile reset', async () => {
        const after = {
            ...openList,
            registrations: [...openList.registrations,
                {firstName: 'Jana', lastName: 'Nová Dvořáková', club: 'AK Brno', gender: 'f' as const, race: '84km'}],
        };
        mockBackend([openList, after]);
        await renderOpen();
        const user = await fillValid();

        await user.click(submitButton());

        const success = await screen.findByText('🏃🏃🏃 Jana Nová Dvořáková je zaregistrován(a). Budeme se těšit!');
        expect(success.closest('.alert')).toHaveClass('alert-success');
        expect(success.closest('.alert')).toHaveFocus();

        expect(postCalls()).toHaveLength(1);
        const [, init] = postCalls()[0]!;
        expect(init?.headers).toEqual({'Content-Type': 'application/json'});
        expect(JSON.parse(init?.body as string)).toStrictEqual({
            firstName: 'Jana',
            lastName: 'Nová Dvořáková',
            email: 'jana.nova@example.cz',
            club: 'AK Brno',
            born: '1990-05-17',
            gender: 'f',
            race: '84km',
            consent: true,
            turnstileToken: 'tok',
            website: '',
        });

        // Everything reset, the race back to the first one, consent unchecked.
        expect(screen.getByLabelText('Jméno')).toHaveValue('');
        expect(screen.getByLabelText('Příjmení')).toHaveValue('');
        expect(screen.getByLabelText('E-mail')).toHaveValue('');
        expect(screen.getByLabelText('Klub')).toHaveValue('');
        expect(screen.getByLabelText('Datum narození')).toHaveValue('');
        expect(screen.getByLabelText('Pohlaví')).toHaveValue('m');
        expect(screen.getByLabelText('Závod')).toHaveValue('42km');
        expect(screen.getByRole('checkbox')).not.toBeChecked();

        expect(turnstile.reset).toHaveBeenCalledTimes(1);
        await waitFor(() => expect(screen.getByRole('heading', {name: 'Registrovaní (3):'})).toBeInTheDocument());
        expect(getCalls()).toHaveLength(2);
        // The initial load may use the HTTP cache (max-age=30); the re-fetch must bypass it, or the new runner
        // shows up only after the cached list expires.
        expect(getCalls()[0]![1]?.cache).toBeUndefined();
        expect(getCalls()[1]![1]?.cache).toBe('reload');
        expect(submitButton()).toHaveTextContent('Provést registraci');
        expect(submitButton()).toBeEnabled();
    });

    test('a filled honeypot is sent as is', async () => {
        mockBackend([openList]);
        await renderOpen();
        const user = await fillValid();
        await user.type(document.getElementById('website')!, 'http://spam.example');

        await user.click(submitButton());
        await screen.findByText(/je zaregistrován\(a\)/);
        expect(JSON.parse(postCalls()[0]![1]?.body as string).website).toBe('http://spam.example');
    });

    test('the button shows Odesílám… and is disabled while the request is pending', async () => {
        let respond: ((res: Response) => void) | undefined;
        mockBackend([openList], () => new Promise<Response>((resolve) => {
            respond = resolve;
        }));
        await renderOpen();
        const user = await fillValid();

        await user.click(submitButton());
        expect(submitButton()).toHaveTextContent('Odesílám…');
        expect(submitButton()).toBeDisabled();
        expect(screen.getByLabelText('Jméno')).toBeDisabled();

        await act(async () => respond?.(jsonResponse(201, {status: 'registered'})));
        expect(submitButton()).toHaveTextContent('Provést registraci');
        expect(submitButton()).toBeEnabled();
    });

    test('the button is disabled while there is no Turnstile token', async () => {
        turnstile.token = null;
        mockBackend([openList]);
        await renderOpen();
        expect(submitButton()).toBeDisabled();
    });
});

describe('Registration errors', () => {
    const contactsMessage = 'Registrace teď nefunguje. Zkus to prosím později nebo nám napiš (kontakty).';

    test.each([
        ['409 duplicate', () => jsonResponse(409, {error: 'duplicate'}), 'Tento závodník už je registrovaný.'],
        ['403 captcha_failed', () => jsonResponse(403, {error: 'captcha_failed'}),
            'Ověření, že nejsi robot, se nepovedlo. Zkus to prosím znovu.'],
        ['503 captcha_unavailable', () => jsonResponse(503, {error: 'captcha_unavailable'}),
            'Ověření, že nejsi robot, je teď nedostupné. Zkus to prosím za chvíli.'],
        ['429 with Retry-After: 90', () => jsonResponse(429, {error: 'rate_limited'}, {'Retry-After': '90'}),
            'Příliš mnoho registrací za krátkou dobu. Zkus to prosím za 2 min.'],
        ['429 without Retry-After', () => jsonResponse(429, {error: 'rate_limited'}),
            'Příliš mnoho registrací za krátkou dobu. Zkus to prosím za 10 min.'],
        ['403 forbidden', () => jsonResponse(403, {error: 'forbidden'}), contactsMessage],
        ['413 too_large', () => jsonResponse(413, {error: 'too_large'}), contactsMessage],
        ['415 unsupported_media_type', () => jsonResponse(415, {error: 'unsupported_media_type'}), contactsMessage],
        ['400 bad_request', () => jsonResponse(400, {error: 'bad_request'}), contactsMessage],
        ['500 internal', () => jsonResponse(500, {error: 'internal'}), contactsMessage],
        ['502 with an HTML body', () => new Response('<html>Bad gateway</html>', {status: 502}), contactsMessage],
        ['network error', () => Promise.reject(new TypeError('Failed to fetch')), contactsMessage],
    ])('%s → the message, Turnstile reset, form kept', async (_name, post, message) => {
        mockBackend([openList], post);
        await renderOpen();
        const user = await fillValid();

        await user.click(submitButton());

        const alertText = await screen.findByText((_content, el) =>
            el?.tagName === 'STRONG' && el.textContent === message);
        const alert = alertText.closest('.alert');
        expect(alert).toHaveClass('alert-danger');
        expect(alert).toHaveFocus();
        expect(turnstile.reset).toHaveBeenCalledTimes(1);
        expect(submitButton()).toHaveTextContent('Provést registraci');
        expect(submitButton()).toBeEnabled();
        // The values stay so the runner can fix or resend them.
        expect(screen.getByLabelText('Jméno')).toHaveValue('  Jana ');
        expect(getCalls()).toHaveLength(1);
        if (message === contactsMessage) {
            expect(within(alert as HTMLElement).getByRole('link', {name: 'kontakty'}))
                .toHaveAttribute('href', '/kontakty.html');
        }
    });

    test('400 validation marks the fields from `fields` and shows the check alert', async () => {
        mockBackend([openList], () => jsonResponse(400, {
            error: 'validation',
            fields: {email: 'invalid', lastName: 'too_long', consent: 'required', turnstileToken: 'required'},
        }));
        await renderOpen();
        const user = await fillValid();

        await user.click(submitButton());

        const alert = await screen.findByText('Zkontroluj prosím označená pole.');
        expect(alert.closest('.alert')).toHaveClass('alert-danger');
        expect(screen.getByLabelText('E-mail')).toHaveAccessibleDescription('Neplatná hodnota');
        expect(screen.getByLabelText('Příjmení')).toHaveAccessibleDescription('Příliš dlouhé');
        expect(screen.getByRole('checkbox')).toHaveAccessibleDescription('Bez souhlasu s podmínkami se nelze registrovat.');
        expect(screen.getByLabelText('Jméno')).not.toHaveClass('is-invalid');
        expect(turnstile.reset).toHaveBeenCalledTimes(1);
    });

    test('403 registration_closed shows the message and switches the page to the closed state', async () => {
        mockBackend([openList], () => jsonResponse(403, {error: 'registration_closed'}));
        await renderOpen();
        const user = await fillValid();

        await user.click(submitButton());

        expect(await screen.findByText('Registrace je uzavřená.')).toBeInTheDocument();
        expect(screen.getByText('Registrace je momentálně uzavřená.')).toHaveClass('alert-secondary');
        expect(screen.getByLabelText('Jméno')).toBeDisabled();
        expect(submitButton()).toBeDisabled();
        expect(turnstile.reset).toHaveBeenCalledTimes(1);
    });
});

describe('Registered list', () => {
    test('newest first, count in the heading, club badge hidden for an empty club', async () => {
        mockBackend([openList]);
        await renderOpen();

        expect(screen.getByRole('heading', {level: 2, name: 'Registrovaní (2):'})).toBeInTheDocument();
        // ListGroup renders plain divs (as on the old page), so query the item class.
        const items = [...document.querySelectorAll<HTMLElement>('.list-group-item')];
        expect(items).toHaveLength(2);

        // Petr registered last → first.
        expect(items[0]).toHaveTextContent(/^Petr Svoboda\s*84 km$/);
        expect(items[0]!.querySelectorAll('.badge')).toHaveLength(1);
        expect(within(items[0]!).getByText('84 km')).toHaveClass('bg-danger');

        expect(items[1]).toHaveTextContent(/^Jana Nováková\s*AK Brno\s*42 km$/);
        expect(within(items[1]!).getByText('AK Brno')).toHaveClass('bg-success');
        expect(within(items[1]!).getByText('42 km')).toHaveClass('bg-danger');
    });

    test('hidden when nobody is registered', async () => {
        mockBackend([{...openList, registrations: []}]);
        await renderOpen();
        expect(screen.queryByRole('heading', {name: /Registrovaní/})).not.toBeInTheDocument();
        expect(document.querySelector('.list-group-item')).toBeNull();
    });
});
