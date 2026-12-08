import {resultsEditions} from './index';
import type {Lap, PhotoAlbum, Race, Result, ResultsFile} from '../../types/results';

// Shape check of every results file. TypeScript already checks the JSON against `ResultsFile` at compile time
// (see `asResultsFile` in ./index.ts), but it cannot reject unknown keys or check what depends on the race
// (lap counts, lap numbering, unique starting numbers) — this test does, at runtime, without a schema library.

type Problems = string[];
type Obj = Record<string, unknown>;

function isObject(v: unknown): v is Obj {
    return typeof v === 'object' && v !== null && !Array.isArray(v);
}

const isString = (v: unknown): v is string => typeof v === 'string';
const isNumber = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const isPositiveInteger = (v: unknown): v is number => Number.isInteger(v) && (v as number) >= 1;
const isPlace = (v: unknown): boolean => v === null || isString(v) || isNumber(v);

/**
 * Checks that `obj` has exactly the keys of `spec` (optional ones may be missing) and that every present value
 * passes its check. Keeps the types in `src/types/results.ts` honest: a new key in the data fails here.
 */
function checkFields(
    obj: Obj,
    where: string,
    required: Record<string, (v: unknown) => boolean>,
    optional: Record<string, (v: unknown) => boolean>,
    problems: Problems,
): void {
    for (const [key, check] of Object.entries(required)) {
        if (!(key in obj)) {
            problems.push(`${where}: missing ${key}`);
        } else if (!check(obj[key])) {
            problems.push(`${where}: bad ${key} ${JSON.stringify(obj[key])}`);
        }
    }
    for (const [key, value] of Object.entries(obj)) {
        const check = required[key] ?? optional[key];
        if (!check) {
            problems.push(`${where}: unknown key ${key}`);
        } else if (key in optional && !check(value)) {
            problems.push(`${where}: bad ${key} ${JSON.stringify(value)}`);
        }
    }
}

function checkLap(lap: unknown, index: number, where: string, problems: Problems): lap is Lap {
    if (!isObject(lap)) {
        problems.push(`${where}: lap is not an object`);
        return false;
    }
    const before = problems.length;
    checkFields(lap, where, {lap: isPositiveInteger, time: isString}, {diff: isString, position: isPlace, lapTime: isString}, problems);
    if (lap.lap !== index + 1) {
        problems.push(`${where}: lap number ${String(lap.lap)} at position ${index + 1}`);
    }
    return problems.length === before;
}

function checkResult(result: unknown, race: Obj, where: string, problems: Problems): result is Result {
    if (!isObject(result)) {
        problems.push(`${where}: result is not an object`);
        return false;
    }
    const before = problems.length;
    checkFields(
        result,
        where,
        {sn: (v) => isString(v) && v !== '', name: (v) => isString(v) && v.trim() !== '', laps: Array.isArray},
        {
            place: isPlace,
            category_place: isPlace,
            club: isString,
            category: isString,
            discipline: isString,
            dnf: (v) => typeof v === 'boolean',
        },
        problems,
    );
    if (Array.isArray(result.laps) && isPositiveInteger(race.laps)) {
        result.laps.forEach((lap, i) => checkLap(lap, i, `${where} lap ${i + 1}`, problems));
        // Finishers have a time for every lap of the race; DNF runners have no laps at all.
        const expected = result.dnf === true ? 0 : race.laps;
        if (result.laps.length !== expected) {
            problems.push(`${where}: ${result.laps.length} laps, expected ${expected}`);
        }
    }
    return problems.length === before;
}

function checkRace(race: unknown, where: string, problems: Problems): race is Race {
    if (!isObject(race)) {
        problems.push(`${where}: race is not an object`);
        return false;
    }
    const before = problems.length;
    checkFields(
        race,
        where,
        {
            distance: (v) => isNumber(v) && v >= 0,
            laps: isPositiveInteger,
            lapDistance: (v) => isNumber(v) && v >= 0,
            results: (v) => Array.isArray(v) && v.length > 0,
        },
        {title: (v) => isString(v) && v !== ''},
        problems,
    );
    if (Array.isArray(race.results)) {
        race.results.forEach((r, i) => checkResult(r, race, `${where} result ${i + 1}`, problems));
        // The results table uses the starting number as the row key.
        const sns = race.results.map((r) => (isObject(r) ? r.sn : undefined));
        const duplicates = sns.filter((sn, i) => sns.indexOf(sn) !== i);
        if (duplicates.length > 0) {
            problems.push(`${where}: duplicate starting numbers ${duplicates.join(', ')}`);
        }
    }
    return problems.length === before;
}

function checkPhotoAlbum(album: unknown, where: string, problems: Problems): album is PhotoAlbum {
    if (!isObject(album)) {
        problems.push(`${where}: photo album is not an object`);
        return false;
    }
    const before = problems.length;
    checkFields(album, where, {author: isString, url: (v) => isString(v) && v.startsWith('https://')}, {}, problems);
    return problems.length === before;
}

/** Collects every shape problem of one results file; an empty list means the data is a valid `ResultsFile`. */
function checkResultsFile(data: unknown, problems: Problems): data is ResultsFile {
    if (!isObject(data)) {
        problems.push('file is not an object');
        return false;
    }
    const before = problems.length;
    checkFields(
        data,
        'file',
        {title: (v) => isString(v) && v !== '', year: isPositiveInteger, races: (v) => Array.isArray(v) && v.length > 0},
        {photoAlbums: Array.isArray},
        problems,
    );
    if (Array.isArray(data.races)) {
        data.races.forEach((race, i) => checkRace(race, `race ${i + 1}`, problems));
    }
    if (Array.isArray(data.photoAlbums)) {
        data.photoAlbums.forEach((album, i) => checkPhotoAlbum(album, `photo album ${i + 1}`, problems));
    }
    return problems.length === before;
}

describe('results data', () => {
    test.each(resultsEditions.map((e) => [e.slug, e] as const))('%s has the shape of ResultsFile', async (slug, edition) => {
        const data: unknown = await edition.load();
        const problems: Problems = [];
        expect(checkResultsFile(data, problems)).toBe(true);
        expect(problems).toEqual([]);
        // The year in the data matches the slug (`2024-borak` → 2024).
        expect(String((data as ResultsFile).year)).toBe(slug.slice(0, 4));
    });

    test('the guard reports broken data', () => {
        const problems: Problems = [];
        const broken = {
            title: 'Výsledky',
            year: 2030,
            races: [{
                distance: 21000,
                laps: 2,
                lapDistance: 10500,
                results: [
                    {sn: 7, name: 'Novák Jan', laps: [{lap: 1, time: '00:50:00'}]},
                    {sn: '8', name: 'Nová Jana', laps: [{lap: 2, time: '00:50:00'}, {lap: 1, time: '01:40:00'}]},
                    {sn: '8', name: 'Kos Petr', dnf: true, laps: [], extra: 1},
                ],
            }],
        };
        expect(checkResultsFile(broken, problems)).toBe(false);
        expect(problems).toEqual([
            'race 1 result 1: bad sn 7',
            'race 1 result 1: 1 laps, expected 2',
            'race 1 result 2 lap 1: lap number 2 at position 1',
            'race 1 result 2 lap 2: lap number 1 at position 2',
            'race 1 result 3: unknown key extra',
            'race 1: duplicate starting numbers 8',
        ]);
    });
});
