import {formatRaceDate} from './date';

const NBSP = ' ';

describe('formatRaceDate', () => {
    test('short format uses numbers and no-break spaces', () => {
        expect(formatRaceDate('2027-05-15', 'short')).toBe(`15.${NBSP}5.${NBSP}2027`);
    });

    test('long format uses the Czech genitive month name', () => {
        expect(formatRaceDate('2027-05-15', 'long')).toBe(`15.${NBSP}května${NBSP}2027`);
    });

    test('dayMonth format drops the year', () => {
        expect(formatRaceDate('2027-05-15', 'dayMonth')).toBe(`15.${NBSP}května`);
    });

    test('weekday format prefixes the Czech weekday', () => {
        expect(formatRaceDate('2027-05-15', 'weekday')).toBe(`sobota 15.${NBSP}května${NBSP}2027`);
        expect(formatRaceDate('2026-05-16', 'weekday')).toBe(`sobota 16.${NBSP}května${NBSP}2026`);
        expect(formatRaceDate('2026-12-13', 'weekday')).toBe(`neděle 13.${NBSP}prosince${NBSP}2026`);
        expect(formatRaceDate('2027-03-01', 'weekday')).toBe(`pondělí 1.${NBSP}března${NBSP}2027`);
    });

    test('leading zeros are dropped', () => {
        expect(formatRaceDate('2027-01-05', 'short')).toBe(`5.${NBSP}1.${NBSP}2027`);
        expect(formatRaceDate('2027-01-05', 'long')).toBe(`5.${NBSP}ledna${NBSP}2027`);
    });

    test('contains no ordinary spaces', () => {
        expect(formatRaceDate('2026-05-16', 'short')).not.toContain(' ');
        expect(formatRaceDate('2026-05-16', 'long')).not.toContain(' ');
    });

    test.each([
        ['01', 'ledna'], ['02', 'února'], ['03', 'března'], ['04', 'dubna'],
        ['05', 'května'], ['06', 'června'], ['07', 'července'], ['08', 'srpna'],
        ['09', 'září'], ['10', 'října'], ['11', 'listopadu'], ['12', 'prosince'],
    ])('month %s is %s', (month, name) => {
        expect(formatRaceDate(`2026-${month}-10`, 'long')).toBe(`10.${NBSP}${name}${NBSP}2026`);
        expect(formatRaceDate(`2026-${month}-10`, 'short')).toBe(`10.${NBSP}${Number(month)}.${NBSP}2026`);
    });

    test('rejects malformed dates', () => {
        expect(() => formatRaceDate('16. 5. 2026', 'short')).toThrow();
        expect(() => formatRaceDate('2026-13-01', 'short')).toThrow();
    });
});
