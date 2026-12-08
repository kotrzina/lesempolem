import {render} from '@testing-library/react';
import {RaceDate} from './RaceDate';
import {edition} from '../../config/edition';
import {formatRaceDate} from '../../utils/date';

describe('RaceDate', () => {
    test('renders the race date of the current edition in short format', () => {
        const {container} = render(<RaceDate format="short"/>);
        expect(container.textContent).toBe(formatRaceDate(edition.raceDate, 'short'));
        expect(container.textContent).toContain(String(edition.year));
    });

    test('renders the race date of the current edition in long format with month name', () => {
        const {container} = render(<RaceDate format="long"/>);
        expect(container.textContent).toBe(formatRaceDate(edition.raceDate, 'long'));
        expect(container.textContent).toMatch(/\p{L}+/u);
        expect(container.textContent).toContain(String(edition.year));
    });
});
