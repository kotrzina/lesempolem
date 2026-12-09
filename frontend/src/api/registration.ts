// Client for the public API of lesempolem-backend (contract: lesempolem-backend `docs/design.md` §5).
import {backendUrl} from '../config/env';

export type Gender = 'm' | 'f';

/** One runner in the public list — the backend never exposes more fields. */
export interface PublicRegistration {
    firstName: string;
    lastName: string;
    club: string;
    gender: Gender;
    race: string;
}

/** Response of `GET /v1/registrations`; `registrations` are ordered oldest first. */
export interface RegistrationList {
    year: number;
    open: boolean;
    races: string[];
    registrations: PublicRegistration[];
}

/** Body of `POST /v1/registrations`. */
export interface NewRegistration {
    firstName: string;
    lastName: string;
    email: string;
    club: string;
    /** YYYY-MM-DD, straight from `<input type="date">`. */
    born: string;
    gender: Gender;
    race: string;
    consent: boolean;
    turnstileToken: string;
    /** Honeypot, always `''` from the real form. */
    website: string;
}

export type FieldErrorCode = 'required' | 'too_long' | 'invalid';

/** A failed API call: an HTTP error response, a malformed body or a network failure. */
export class RegistrationError extends Error {
    /** HTTP status; 0 = network error (fetch rejected). */
    readonly status: number;
    /** `error` from the response body, `'network'` or `'unknown'` (no usable error body). */
    readonly code: string;
    /** Per-field codes of a 400 `validation` response; empty otherwise. */
    readonly fields: Partial<Record<keyof NewRegistration, FieldErrorCode>>;
    /** Whole seconds from the `Retry-After` header (429), or null. */
    readonly retryAfterSeconds: number | null;

    constructor(
        status: number,
        code: string,
        fields: Partial<Record<keyof NewRegistration, FieldErrorCode>> = {},
        retryAfterSeconds: number | null = null,
    ) {
        super(`registration API error: ${status} ${code}`);
        this.name = 'RegistrationError';
        this.status = status;
        this.code = code;
        this.fields = fields;
        this.retryAfterSeconds = retryAfterSeconds;
    }
}

const registrationsUrl = (): string => `${backendUrl}/v1/registrations`;

const FIELD_ERROR_CODES: readonly string[] = ['required', 'too_long', 'invalid'] satisfies FieldErrorCode[];

const FIELD_NAMES: readonly string[] = [
    'firstName', 'lastName', 'email', 'club', 'born', 'gender', 'race', 'consent', 'turnstileToken', 'website',
] satisfies (keyof NewRegistration)[];

// Maps, not object literals, so that a code like `toString` does not hit Object.prototype.
const RACE_LABELS = new Map<string, string>([
    ['84km', 'Ultramaraton - 84 km'],
    ['42km', 'Maraton - 42 km'],
    ['14km', 'Kolo - 14 km'],
]);

const RACE_SHORT_LABELS = new Map<string, string>([
    ['84km', '84 km'],
    ['42km', '42 km'],
    ['14km', '14 km'],
]);

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isAbortError(err: unknown): boolean {
    return typeof err === 'object' && err !== null && (err as {name?: unknown}).name === 'AbortError';
}

/** Calls fetch; a rejection becomes `RegistrationError(0, 'network')`, except an abort, which is rethrown as is. */
async function send(init: RequestInit): Promise<Response> {
    try {
        return await fetch(registrationsUrl(), init);
    } catch (err) {
        if (isAbortError(err)) {
            throw err;
        }
        throw new RegistrationError(0, 'network');
    }
}

/** Parses the body as JSON; null when it is empty or not JSON. */
async function readJson(res: Response): Promise<unknown> {
    try {
        return await res.json();
    } catch {
        return null;
    }
}

/** `Retry-After` as whole seconds; null when missing or not a plain number (HTTP dates are not used by the backend). */
function parseRetryAfter(header: string | null): number | null {
    if (header === null || !/^\s*\d+\s*$/.test(header)) {
        return null;
    }
    return Number.parseInt(header, 10);
}

/** Keeps only known field names with known error codes from the `fields` object of a 400 response. */
function parseFields(value: unknown): Partial<Record<keyof NewRegistration, FieldErrorCode>> {
    const fields: Partial<Record<keyof NewRegistration, FieldErrorCode>> = {};
    if (!isRecord(value)) {
        return fields;
    }
    for (const [key, code] of Object.entries(value)) {
        if (FIELD_NAMES.includes(key) && typeof code === 'string' && FIELD_ERROR_CODES.includes(code)) {
            fields[key as keyof NewRegistration] = code as FieldErrorCode;
        }
    }
    return fields;
}

/** Builds the error for a non-success response from its status, body and headers. */
async function errorFromResponse(res: Response): Promise<RegistrationError> {
    const body = await readJson(res);
    const code = isRecord(body) && typeof body.error === 'string' && body.error !== '' ? body.error : 'unknown';
    const fields = isRecord(body) ? parseFields(body.fields) : {};
    return new RegistrationError(res.status, code, fields, parseRetryAfter(res.headers.get('Retry-After')));
}

/** Maps one list entry; null when it is malformed or has a gender other than `m`/`f` (such entries are dropped). */
function toPublicRegistration(item: unknown): PublicRegistration | null {
    if (!isRecord(item)) {
        return null;
    }
    const {firstName, lastName, club, gender, race} = item;
    if (typeof firstName !== 'string' || typeof lastName !== 'string' || typeof race !== 'string') {
        return null;
    }
    if (gender !== 'm' && gender !== 'f') {
        return null;
    }
    return {firstName, lastName, club: typeof club === 'string' ? club : '', gender, race};
}

/** Options of `fetchRegistrations`. */
export interface FetchRegistrationsOptions {
    /**
     * Bypass the browser HTTP cache (the backend sends `Cache-Control: public, max-age=30`) and store the fresh
     * response in it. Use it right after a write, so the list includes the change.
     */
    fresh?: boolean;
}

/**
 * Fetches the public registration list (`GET /v1/registrations`). Throws `RegistrationError` on a non-200 response,
 * a malformed body (code `'unknown'`) or a network failure; an aborted request rejects with the fetch `AbortError`.
 */
export async function fetchRegistrations(
    signal?: AbortSignal,
    {fresh = false}: FetchRegistrationsOptions = {},
): Promise<RegistrationList> {
    const res = await send({method: 'GET', signal, credentials: 'omit', ...(fresh ? {cache: 'reload'} : {})});
    if (res.status !== 200) {
        throw await errorFromResponse(res);
    }

    const body = await readJson(res);
    if (
        !isRecord(body)
        || typeof body.year !== 'number'
        || typeof body.open !== 'boolean'
        || !Array.isArray(body.races)
        || !Array.isArray(body.registrations)
    ) {
        throw new RegistrationError(res.status, 'unknown');
    }

    return {
        year: body.year,
        open: body.open,
        races: body.races.filter((race): race is string => typeof race === 'string'),
        registrations: body.registrations
            .map(toPublicRegistration)
            .filter((r): r is PublicRegistration => r !== null),
    };
}

/**
 * Submits a registration (`POST /v1/registrations`). Resolves on 201; any other response or a network failure
 * rejects with `RegistrationError`.
 */
export async function registerRacer(body: NewRegistration): Promise<void> {
    const res = await send({
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(body),
        credentials: 'omit',
    });
    if (res.status !== 201) {
        throw await errorFromResponse(res);
    }
}

/** Long race name for the race select: `'42km'` → `'Maraton - 42 km'`; an unknown code is returned as is. */
export function raceLabel(race: string): string {
    return RACE_LABELS.get(race) ?? race;
}

/** Short race name for the list badge: `'42km'` → `'42 km'`; an unknown code is returned as is. */
export function raceShortLabel(race: string): string {
    return RACE_SHORT_LABELS.get(race) ?? race;
}
