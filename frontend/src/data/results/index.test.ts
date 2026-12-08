import {findResultsEdition, resultsEditions} from './index';

describe('results manifest', () => {
    test('slugs are unique', () => {
        const slugs = resultsEditions.map((e) => e.slug);
        expect(new Set(slugs).size).toBe(slugs.length);
    });

    test('findResultsEdition finds known slugs and rejects unknown ones', () => {
        expect(findResultsEdition('2024-borak')?.label).toBe('Borák 2024');
        expect(findResultsEdition('2020')).toBeUndefined();
    });

    test.each(resultsEditions.map((e) => [e.slug, e] as const))('edition %s loads its data', async (_slug, e) => {
        const data = await e.load();
        expect(data.title).toBeTruthy();
        expect(data.races.length).toBeGreaterThan(0);
    });
});
