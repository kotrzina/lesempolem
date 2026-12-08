import {edition} from './edition';
import {registration} from '../pages/Info/infoData';

describe('edition', () => {
    test('is the 2027 edition before the race', () => {
        expect(edition).toEqual({
            year: 2027,
            raceDate: '2027-05-15',
            phase: 'pre-race',
            previousResultsSlug: '2026',
            photoAlbums: [{author: 'Dan Orálek', url: 'https://www.rajce.idnes.cz/dao/album/lesempolem-2026'}],
        });
    });

    test('race day is a Saturday, so the Info timetable (pá / so) stays valid', () => {
        expect(new Date(2027, 4, 15).getDay()).toBe(6);

        // The same check on the config itself, parsed as a local date (not `new Date(iso)`, which is UTC).
        const [year, month, day] = edition.raceDate.split('-').map(Number) as [number, number, number];
        expect(new Date(year, month - 1, day).getDay()).toBe(6);
        expect(registration.timetable.map((slot) => slot.day)).toEqual(['pá', 'so']);
    });
});
