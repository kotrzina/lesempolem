import {FormValues, normalize, todayIso, validate} from './validation';

const races = ['84km', '42km', '14km'];
const today = '2026-12-08';

const valid: FormValues = {
    firstName: 'Jana',
    lastName: 'Nováková',
    email: 'jana@example.com',
    club: 'AK Brno',
    born: '1990-05-17',
    gender: 'f',
    race: '42km',
    consent: true,
};

/** Validates `valid` with the given fields overridden. */
function check(overrides: Partial<FormValues>) {
    return validate({...valid, ...overrides}, races, today);
}

describe('normalize', () => {
    test('trims and collapses inner whitespace of text fields, lower-cases the e-mail', () => {
        expect(normalize({
            firstName: '  Jana \t Marie ',
            lastName: 'Nováková\n',
            email: ' Jana.Novakova+lp@Seznam.CZ ',
            club: ' AK   Brno ',
            born: ' 1990-05-17 ',
            gender: 'f',
            race: ' 42km',
            consent: false,
        })).toEqual({
            firstName: 'Jana Marie',
            lastName: 'Nováková',
            email: 'jana.novakova+lp@seznam.cz',
            club: 'AK Brno',
            born: '1990-05-17',
            gender: 'f',
            race: '42km',
            consent: false,
        });
    });

    test('collapses Unicode whitespace (no-break space, ideographic space)', () => {
        expect(normalize({...valid, firstName: ' Jana　 Marie '}).firstName).toBe('Jana Marie');
    });

    test('does not mutate its input', () => {
        const input = {...valid, firstName: ' Jana '};
        normalize(input);
        expect(input.firstName).toBe(' Jana ');
    });
});

describe('validate', () => {
    test('valid values have no errors', () => {
        expect(validate(valid, races, today)).toEqual({});
    });

    test('an empty club is fine', () => {
        expect(check({club: '   '})).toEqual({});
    });

    test('validates the normalized values (surrounding whitespace is not an error)', () => {
        expect(check({firstName: '  Jana  ', email: ' JANA@EXAMPLE.COM '})).toEqual({});
    });

    test('reports every invalid field at once', () => {
        expect(validate({
            firstName: '', lastName: '', email: '', club: '', born: '', gender: '', race: '', consent: false,
        }, races, today)).toEqual({
            firstName: 'required',
            lastName: 'required',
            email: 'required',
            born: 'required',
            gender: 'required',
            race: 'required',
            consent: 'consent',
        });
    });

    describe.each(['firstName', 'lastName'] as const)('%s', (field) => {
        test('is required (whitespace only counts as empty)', () => {
            expect(check({[field]: ''})).toEqual({[field]: 'required'});
            expect(check({[field]: ' \t '})).toEqual({[field]: 'required'});
        });

        test('100 runes are ok, 101 are too long', () => {
            expect(check({[field]: 'a'.repeat(100)})).toEqual({});
            expect(check({[field]: 'a'.repeat(101)})).toEqual({[field]: 'too_long'});
        });

        test('control characters are invalid', () => {
            expect(check({[field]: 'Ja\u0000na'})).toEqual({[field]: 'invalid'});
            expect(check({[field]: 'Ja\u007fna'})).toEqual({[field]: 'invalid'});
        });
    });

    test('Czech diacritics count as one rune each', () => {
        expect([...'Žluťoučký'].length).toBe(9);
        // 'Žluťoučký' × 11 + 'a' = 100 runes.
        expect(check({lastName: 'Žluťoučký'.repeat(11) + 'a'})).toEqual({});
        expect(check({lastName: 'Žluťoučký'.repeat(11) + 'ab'})).toEqual({lastName: 'too_long'});
    });

    test('characters outside the BMP count as one rune', () => {
        expect(check({firstName: '🏃'.repeat(100)})).toEqual({});
        expect(check({firstName: '🏃'.repeat(101)})).toEqual({firstName: 'too_long'});
    });

    describe('club', () => {
        test('100 runes are ok, 101 are too long', () => {
            expect(check({club: 'č'.repeat(100)})).toEqual({});
            expect(check({club: 'č'.repeat(101)})).toEqual({club: 'too_long'});
        });

        test('control characters are invalid', () => {
            expect(check({club: 'AK\u0007Brno'})).toEqual({club: 'invalid'});
        });
    });

    describe('email', () => {
        test('is required', () => {
            expect(check({email: ''})).toEqual({email: 'required'});
        });

        test.each([
            'jana@example.com',
            'Jana.Novakova+lp@seznam.cz',
            'a@b.c',
        ])('%s is valid', (email) => {
            expect(check({email})).toEqual({});
        });

        test.each([
            ['a@b', 'no dot in the domain'],
            ['a b@c.cz', 'a space'],
            ['a@@c.cz', 'two @'],
            ['a@b@c.cz', 'two @ apart'],
            ['@c.cz', 'empty local part'],
            ['jana.example.com', 'no @'],
            ['jana@', 'empty domain'],
        ])('%s is invalid (%s)', (email) => {
            expect(check({email})).toEqual({email: 'invalid'});
        });

        test('control characters are invalid', () => {
            expect(check({email: 'ja\u0001na@example.com'})).toEqual({email: 'invalid'});
        });

        test('254 runes are ok, 255 are too long', () => {
            const domain = '@example.cz'; // 11 runes
            expect(check({email: 'a'.repeat(243) + domain})).toEqual({});
            expect(check({email: 'a'.repeat(244) + domain})).toEqual({email: 'too_long'});
        });

        test('normalize lower-cases a valid address', () => {
            expect(normalize({...valid, email: 'Jana.Novakova+lp@seznam.cz'}).email).toBe('jana.novakova+lp@seznam.cz');
        });
    });

    describe('born', () => {
        test('is required', () => {
            expect(check({born: ''})).toEqual({born: 'required'});
        });

        test('today is ok, tomorrow is invalid', () => {
            expect(check({born: today})).toEqual({});
            expect(check({born: '2026-12-09'})).toEqual({born: 'invalid'});
        });

        test('1920-01-01 is ok, 1919-12-31 is invalid', () => {
            expect(check({born: '1920-01-01'})).toEqual({});
            expect(check({born: '1919-12-31'})).toEqual({born: 'invalid'});
        });

        test.each([
            '17. 5. 1990',
            '1990/05/17',
            '1990-5-17',
            '19900517',
            '1990-02-30',
            '1990-13-01',
            '1990-00-10',
        ])('%s is invalid', (born) => {
            expect(check({born})).toEqual({born: 'invalid'});
        });

        test('a leap day is ok', () => {
            expect(check({born: '2000-02-29'})).toEqual({});
            expect(check({born: '2001-02-29'})).toEqual({born: 'invalid'});
        });
    });

    describe('gender', () => {
        test.each(['m', 'f'])('%s is valid', (gender) => {
            expect(check({gender})).toEqual({});
        });

        test('is required', () => {
            expect(check({gender: ''})).toEqual({gender: 'required'});
        });

        test('anything else is invalid', () => {
            expect(check({gender: 'x'})).toEqual({gender: 'invalid'});
        });
    });

    describe('race', () => {
        test.each(races)('%s is valid', (race) => {
            expect(check({race})).toEqual({});
        });

        test('is required', () => {
            expect(check({race: ''})).toEqual({race: 'required'});
        });

        test('a race not offered by the API is invalid', () => {
            expect(check({race: '21km'})).toEqual({race: 'invalid'});
            expect(validate(valid, ['84km'], today)).toEqual({race: 'invalid'});
        });
    });

    describe('consent', () => {
        test('must be checked', () => {
            expect(check({consent: false})).toEqual({consent: 'consent'});
            expect(check({consent: true})).toEqual({});
        });
    });
});

describe('todayIso', () => {
    test('formats the local date with zero padding', () => {
        expect(todayIso(new Date(2027, 0, 5))).toBe('2027-01-05');
        expect(todayIso(new Date(2027, 4, 15))).toBe('2027-05-15');
    });

    test('uses the local date, not UTC, around midnight', () => {
        // 00:30 local on 1 Jan is still 31 Dec in UTC for any timezone east of UTC (CET in production).
        expect(todayIso(new Date(2027, 0, 1, 0, 30))).toBe('2027-01-01');
        expect(todayIso(new Date(2026, 11, 31, 23, 30))).toBe('2026-12-31');
    });

    test('defaults to now', () => {
        vi.useFakeTimers();
        try {
            vi.setSystemTime(new Date(2027, 4, 15, 12, 0));
            expect(todayIso()).toBe('2027-05-15');
        } finally {
            vi.useRealTimers();
        }
    });
});
