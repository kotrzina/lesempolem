import {backendUrl} from '../config/env';
import {
    fetchRegistrations,
    NewRegistration,
    raceLabel,
    raceShortLabel,
    RegistrationError,
    registerRacer,
} from './registration';

const fetchMock = vi.fn<typeof fetch>();

function jsonResponse(status: number, body: unknown, headers: Record<string, string> = {}): Response {
    return new Response(JSON.stringify(body), {status, headers: {'Content-Type': 'application/json', ...headers}});
}

/** Runs the promise and returns its RegistrationError (fails the test when it resolves or rejects otherwise). */
async function catchError(promise: Promise<unknown>): Promise<RegistrationError> {
    try {
        await promise;
    } catch (err) {
        expect(err).toBeInstanceOf(RegistrationError);
        return err as RegistrationError;
    }
    throw new Error('expected the promise to reject');
}

const newRegistration: NewRegistration = {
    firstName: 'Jana',
    lastName: 'Nováková',
    email: 'jana@example.com',
    club: 'AK Brno',
    born: '1990-05-17',
    gender: 'f',
    race: '42km',
    consent: true,
    turnstileToken: 'token-123',
    website: '',
};

beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
    vi.unstubAllGlobals();
});

describe('fetchRegistrations', () => {
    const list = {
        year: 2027,
        open: true,
        races: ['84km', '42km', '14km'],
        registrations: [
            {firstName: 'Jana', lastName: 'Nováková', club: 'AK Brno', gender: 'f', race: '42km'},
            {firstName: 'Petr', lastName: 'Svoboda', club: '', gender: 'm', race: '84km'},
        ],
    };

    test('GETs /v1/registrations on the backend', async () => {
        fetchMock.mockResolvedValue(jsonResponse(200, list));
        const controller = new AbortController();

        await fetchRegistrations(controller.signal);

        expect(fetchMock).toHaveBeenCalledTimes(1);
        const [url, init] = fetchMock.mock.calls[0]!;
        expect(url).toBe(`${backendUrl}/v1/registrations`);
        expect(init?.method).toBe('GET');
        expect(init?.signal).toBe(controller.signal);
        expect(init?.credentials).toBe('omit');
    });

    test('uses the HTTP cache by default', async () => {
        fetchMock.mockResolvedValue(jsonResponse(200, list));

        await fetchRegistrations();

        expect(fetchMock.mock.calls[0]![1]?.cache).toBeUndefined();
    });

    test('fresh bypasses the HTTP cache', async () => {
        fetchMock.mockResolvedValue(jsonResponse(200, list));

        await fetchRegistrations(undefined, {fresh: true});

        expect(fetchMock.mock.calls[0]![1]?.cache).toBe('reload');
    });

    test('200 maps the body', async () => {
        fetchMock.mockResolvedValue(jsonResponse(200, list));

        await expect(fetchRegistrations()).resolves.toEqual(list);
    });

    test('keeps only the public fields and defaults a missing club to an empty string', async () => {
        fetchMock.mockResolvedValue(jsonResponse(200, {
            ...list,
            registrations: [{firstName: 'Jana', lastName: 'Nováková', gender: 'f', race: '14km', email: 'x@y.cz'}],
        }));

        const result = await fetchRegistrations();

        expect(result.registrations).toEqual([
            {firstName: 'Jana', lastName: 'Nováková', club: '', gender: 'f', race: '14km'},
        ]);
    });

    test('drops entries with an unknown gender or a malformed shape instead of throwing', async () => {
        fetchMock.mockResolvedValue(jsonResponse(200, {
            ...list,
            races: ['42km', 7],
            registrations: [
                {firstName: 'Alex', lastName: 'Dvořák', club: '', gender: 'x', race: '42km'},
                {firstName: 'Petr', lastName: 'Svoboda', club: '', gender: 'm', race: '42km'},
                {firstName: 'Bez', club: '', gender: 'm', race: '42km'},
                'garbage',
                null,
            ],
        }));

        const result = await fetchRegistrations();

        expect(result.races).toEqual(['42km']);
        expect(result.registrations).toEqual([
            {firstName: 'Petr', lastName: 'Svoboda', club: '', gender: 'm', race: '42km'},
        ]);
    });

    test('non-200 throws a RegistrationError with the status and the error code', async () => {
        fetchMock.mockResolvedValue(jsonResponse(500, {error: 'internal'}));

        const err = await catchError(fetchRegistrations());

        expect(err.status).toBe(500);
        expect(err.code).toBe('internal');
    });

    test('a 200 with a malformed body throws code unknown', async () => {
        fetchMock.mockResolvedValue(jsonResponse(200, {year: '2027', open: true, races: [], registrations: []}));

        const err = await catchError(fetchRegistrations());

        expect(err.status).toBe(200);
        expect(err.code).toBe('unknown');
    });

    test('a 200 with a non-JSON body throws code unknown', async () => {
        fetchMock.mockResolvedValue(new Response('<html>', {status: 200}));

        expect((await catchError(fetchRegistrations())).code).toBe('unknown');
    });

    test('fetch rejecting → status 0, code network', async () => {
        fetchMock.mockRejectedValue(new TypeError('Failed to fetch'));

        const err = await catchError(fetchRegistrations());

        expect(err.status).toBe(0);
        expect(err.code).toBe('network');
    });

    test('an aborted request rejects with the AbortError itself', async () => {
        const abort = new DOMException('The operation was aborted.', 'AbortError');
        fetchMock.mockRejectedValue(abort);

        await expect(fetchRegistrations()).rejects.toBe(abort);
    });
});

describe('registerRacer', () => {
    test('POSTs the input as JSON', async () => {
        fetchMock.mockResolvedValue(jsonResponse(201, {status: 'registered'}));

        await registerRacer(newRegistration);

        expect(fetchMock).toHaveBeenCalledTimes(1);
        const [url, init] = fetchMock.mock.calls[0]!;
        expect(url).toBe(`${backendUrl}/v1/registrations`);
        expect(init?.method).toBe('POST');
        expect(init?.headers).toEqual({'Content-Type': 'application/json'});
        expect(init?.credentials).toBe('omit');
        expect(JSON.parse(init?.body as string)).toEqual(newRegistration);
    });

    test('201 resolves', async () => {
        fetchMock.mockResolvedValue(jsonResponse(201, {status: 'registered'}));

        await expect(registerRacer(newRegistration)).resolves.toBeUndefined();
    });

    test('400 validation → status 400, code validation, fields from the body', async () => {
        fetchMock.mockResolvedValue(jsonResponse(400, {
            error: 'validation',
            fields: {email: 'invalid', born: 'required', firstName: 'too_long'},
        }));

        const err = await catchError(registerRacer(newRegistration));

        expect(err.status).toBe(400);
        expect(err.code).toBe('validation');
        expect(err.fields).toEqual({email: 'invalid', born: 'required', firstName: 'too_long'});
        expect(err.retryAfterSeconds).toBeNull();
        expect(err.name).toBe('RegistrationError');
        expect(err.message).toBe('registration API error: 400 validation');
    });

    test('ignores unknown fields and unknown codes in a validation response', async () => {
        fetchMock.mockResolvedValue(jsonResponse(400, {
            error: 'validation',
            fields: {email: 'weird', note: 'too_long', race: 'invalid', consent: 7},
        }));

        expect((await catchError(registerRacer(newRegistration))).fields).toEqual({race: 'invalid'});
    });

    test('a validation response without fields has no field errors', async () => {
        fetchMock.mockResolvedValue(jsonResponse(400, {error: 'validation', fields: ['email']}));

        expect((await catchError(registerRacer(newRegistration))).fields).toEqual({});
    });

    test('409 → code duplicate', async () => {
        fetchMock.mockResolvedValue(jsonResponse(409, {error: 'duplicate'}));

        const err = await catchError(registerRacer(newRegistration));

        expect(err.status).toBe(409);
        expect(err.code).toBe('duplicate');
        expect(err.fields).toEqual({});
    });

    test('429 with Retry-After: 120 → retryAfterSeconds 120', async () => {
        fetchMock.mockResolvedValue(jsonResponse(429, {error: 'rate_limited'}, {'Retry-After': '120'}));

        const err = await catchError(registerRacer(newRegistration));

        expect(err.status).toBe(429);
        expect(err.code).toBe('rate_limited');
        expect(err.retryAfterSeconds).toBe(120);
    });

    test('a Retry-After that is not whole seconds is ignored', async () => {
        fetchMock.mockResolvedValue(jsonResponse(429, {error: 'rate_limited'}, {
            'Retry-After': 'Wed, 21 Oct 2026 07:28:00 GMT',
        }));

        expect((await catchError(registerRacer(newRegistration))).retryAfterSeconds).toBeNull();
    });

    test('503 captcha_unavailable', async () => {
        fetchMock.mockResolvedValue(jsonResponse(503, {error: 'captcha_unavailable'}));

        const err = await catchError(registerRacer(newRegistration));

        expect(err.status).toBe(503);
        expect(err.code).toBe('captcha_unavailable');
    });

    test('a non-JSON error body → code unknown', async () => {
        fetchMock.mockResolvedValue(new Response('<html>Bad gateway</html>', {status: 502}));

        const err = await catchError(registerRacer(newRegistration));

        expect(err.status).toBe(502);
        expect(err.code).toBe('unknown');
    });

    test('a JSON error body without an error string → code unknown', async () => {
        fetchMock.mockResolvedValue(jsonResponse(500, {error: 42}));

        expect((await catchError(registerRacer(newRegistration))).code).toBe('unknown');
    });

    test('a success status other than 201 is an error', async () => {
        fetchMock.mockResolvedValue(new Response(null, {status: 204}));

        const err = await catchError(registerRacer(newRegistration));

        expect(err.status).toBe(204);
        expect(err.code).toBe('unknown');
    });

    test('fetch rejecting → status 0, code network', async () => {
        fetchMock.mockRejectedValue(new TypeError('Failed to fetch'));

        const err = await catchError(registerRacer(newRegistration));

        expect(err.status).toBe(0);
        expect(err.code).toBe('network');
        expect(err.fields).toEqual({});
        expect(err.retryAfterSeconds).toBeNull();
    });
});

describe('raceLabel', () => {
    test.each([
        ['84km', 'Ultramaraton - 84 km'],
        ['42km', 'Maraton - 42 km'],
        ['14km', 'Kolo - 14 km'],
        ['21km', '21km'],
        ['toString', 'toString'],
    ])('%s → %s', (race, label) => {
        expect(raceLabel(race)).toBe(label);
    });
});

describe('raceShortLabel', () => {
    test.each([
        ['84km', '84 km'],
        ['42km', '42 km'],
        ['14km', '14 km'],
        ['21km', '21km'],
        ['constructor', 'constructor'],
    ])('%s → %s', (race, label) => {
        expect(raceShortLabel(race)).toBe(label);
    });
});
