import {render, screen} from '@testing-library/react';
import {Results} from './Results';
import {findResultsEdition, ResultsEdition} from '../../data/results';

function edition(slug: string): ResultsEdition {
    const found = findResultsEdition(slug);
    if (!found) {
        throw new Error(`unknown results edition ${slug}`);
    }
    return found;
}

describe('Results', () => {
    test('shows the heading right away and the data once loaded', async () => {
        render(<Results edition={edition('2026')}/>);
        // Heading is never empty while the JSON chunk is loading.
        expect(screen.getByRole('heading', {level: 1})).toHaveTextContent('Výsledky 2026');
        expect(await screen.findByRole('heading', {level: 1, name: 'Výsledky závodu v roce 2026'})).toBeInTheDocument();
        expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    });

    test('label of the Borák results while loading', () => {
        render(<Results edition={edition('2024-borak')}/>);
        expect(screen.getByRole('heading', {level: 1})).toHaveTextContent('Výsledky Borák 2024');
    });

    test('shows an inline error when the results cannot be loaded', async () => {
        const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
        const broken: ResultsEdition = {
            slug: '1900',
            label: '1900',
            load: () => Promise.reject(new Error('chunk failed')),
        };
        render(<Results edition={broken}/>);
        expect(await screen.findByText('Výsledky se nepodařilo načíst.')).toBeInTheDocument();
        expect(screen.getByRole('heading', {level: 1})).toHaveTextContent('Výsledky 1900');
        consoleError.mockRestore();
    });

    test('switching the edition drops the previous edition data', async () => {
        const {rerender} = render(<Results edition={edition('2026')}/>);
        await screen.findByRole('heading', {level: 1, name: 'Výsledky závodu v roce 2026'});

        rerender(<Results edition={edition('2013')}/>);
        // The 2026 data is gone immediately, before 2013 has loaded.
        expect(screen.getByRole('heading', {level: 1})).toHaveTextContent('Výsledky 2013');
        expect(await screen.findByRole('heading', {level: 1, name: 'Výsledky závodu v roce 2013'})).toBeInTheDocument();
    });
});
