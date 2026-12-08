// Client-side validation of the registration form. It mirrors the backend rules (lesempolem-backend
// `docs/design.md` §7.2) so most mistakes are reported before submitting; the backend stays the authority and its
// 400 `validation` response (`RegistrationError.fields`) is shown the same way.
import type {FieldErrorCode} from '../../api/registration';

/** Raw values of the registration form. */
export type FormValues = {
    firstName: string;
    lastName: string;
    email: string;
    club: string;
    born: string;
    gender: string;
    race: string;
    consent: boolean;
};

/** Validation result: an error code per invalid field; `consent: 'consent'` when the consent box is unchecked. */
export type FormErrors = Partial<Record<keyof FormValues, FieldErrorCode | 'consent'>>;

/** Length limits in runes (Unicode code points), counted after normalization — backend §7.2. */
export const MAX_NAME_LENGTH = 100;
export const MAX_EMAIL_LENGTH = 254;
export const MAX_CLUB_LENGTH = 100;

/** Earliest accepted date of birth (also the `min` of the date input). */
export const MIN_BORN = '1920-01-01';

// Whitespace as Go's strings.Fields sees it (unicode.IsSpace = the Unicode White_Space property).
const WHITESPACE = /\p{White_Space}+/gu;
// Control characters (Unicode category Cc, like Go's unicode.IsControl).
const CONTROL = /\p{Cc}/u;
const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

/** Trims the value and collapses every inner run of whitespace (tabs and newlines included) to one space. */
function collapse(value: string): string {
    return value.replace(WHITESPACE, ' ').trim();
}

/** Length in runes, so `Žluťoučký` is 9 regardless of how many UTF-16 units it takes. */
function runeLength(value: string): number {
    return [...value].length;
}

/**
 * Normalizes the form values the way the backend does before validating: every text value trimmed with inner
 * whitespace collapsed, the e-mail lower-cased. Called on submit, not on every keystroke.
 */
export function normalize(values: FormValues): FormValues {
    return {
        firstName: collapse(values.firstName),
        lastName: collapse(values.lastName),
        email: collapse(values.email).toLowerCase(),
        club: collapse(values.club),
        born: collapse(values.born),
        gender: collapse(values.gender),
        race: collapse(values.race),
        consent: values.consent,
    };
}

/** Checks a free-text field: required (when `required`), control characters → invalid, then the rune limit. */
function checkText(value: string, required: boolean, maxLength: number): FieldErrorCode | undefined {
    if (value === '') {
        return required ? 'required' : undefined;
    }
    if (CONTROL.test(value)) {
        return 'invalid';
    }
    return runeLength(value) > maxLength ? 'too_long' : undefined;
}

/** Structural e-mail rules of §7.2: exactly one `@`, non-empty local part, a dot in the domain, no whitespace. */
function isValidEmail(email: string): boolean {
    const parts = email.split('@');
    if (parts.length !== 2 || /\s/u.test(email)) {
        return false;
    }
    const [local = '', domain = ''] = parts;
    return local !== '' && domain.includes('.');
}

function checkEmail(email: string): FieldErrorCode | undefined {
    const textError = checkText(email, true, MAX_EMAIL_LENGTH);
    if (textError !== undefined) {
        return textError;
    }
    return isValidEmail(email) ? undefined : 'invalid';
}

/** True when `value` is `YYYY-MM-DD` and a real calendar date (no 2001-02-30). */
function isIsoDate(value: string): boolean {
    const match = ISO_DATE.exec(value);
    if (match === null) {
        return false;
    }
    const [year, month, day] = match.slice(1).map(Number) as [number, number, number];
    const date = new Date(Date.UTC(year, month - 1, day));
    return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

/** Date of birth: required, a valid `YYYY-MM-DD`, `MIN_BORN ≤ born ≤ today` (ISO dates compare as strings). */
function checkBorn(born: string, today: string): FieldErrorCode | undefined {
    if (born === '') {
        return 'required';
    }
    if (!isIsoDate(born) || born < MIN_BORN || born > today) {
        return 'invalid';
    }
    return undefined;
}

function checkChoice(value: string, allowed: readonly string[]): FieldErrorCode | undefined {
    if (value === '') {
        return 'required';
    }
    return allowed.includes(value) ? undefined : 'invalid';
}

/**
 * Validates the form against the backend rules (§7.2) plus the consent checkbox. The values are normalized first,
 * so lengths count the submitted text. `races` are the race codes from the API, `today` the local date
 * (`todayIso()`). Returns an empty object when everything is valid.
 */
export function validate(values: FormValues, races: readonly string[], today: string): FormErrors {
    const v = normalize(values);
    const errors: FormErrors = {
        firstName: checkText(v.firstName, true, MAX_NAME_LENGTH),
        lastName: checkText(v.lastName, true, MAX_NAME_LENGTH),
        email: checkEmail(v.email),
        club: checkText(v.club, false, MAX_CLUB_LENGTH),
        born: checkBorn(v.born, today),
        gender: checkChoice(v.gender, ['m', 'f']),
        race: checkChoice(v.race, races),
        consent: v.consent ? undefined : 'consent',
    };
    // Drop the fields without an error, so `Object.keys(errors).length === 0` means valid.
    for (const key of Object.keys(errors) as (keyof FormValues)[]) {
        if (errors[key] === undefined) {
            delete errors[key];
        }
    }
    return errors;
}

/** Today's local date as `YYYY-MM-DD` (built from local date parts — `toISOString()` would shift to UTC). */
export function todayIso(now: Date = new Date()): string {
    const year = String(now.getFullYear()).padStart(4, '0');
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}
