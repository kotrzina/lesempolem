import {render, screen} from '@testing-library/react';
import {StrictMode} from 'react';
import {markFees, StartingFee} from './StartingFee';

const NBSP = ' ';

const fees = [
    {name: 'Ultramaraton', price: 1000, note: 'Pro členy ČAU sleva 200 Kč'},
    {name: 'Maraton', price: 500},
    {name: 'Kolo', price: 200, note: 'Děti zdarma'},
];

describe('StartingFee', () => {
    test('markFees numbers the notes in order and skips fees without a note', () => {
        expect(markFees(fees).map((fee) => fee.marker)).toEqual(['*', '', '**']);
    });

    test('footnote markers are *, ** in order, also under StrictMode double rendering', () => {
        const {container} = render(
            <StrictMode>
                <StartingFee fees={fees}/>
            </StrictMode>
        );

        const rows = container.querySelectorAll('#fees tbody tr');
        expect(rows[0]).toHaveTextContent('Ultramaraton1000 Kč *');
        expect(rows[1]).toHaveTextContent(/^Maraton500 Kč$/);
        expect(rows[2]).toHaveTextContent('Kolo200 Kč **');

        const notes = Array.from(container.querySelectorAll('p > i')).map((note) => note.textContent);
        expect(notes).toEqual([`*${NBSP}Pro členy ČAU sleva 200 Kč`, `**${NBSP}Děti zdarma`]);
        expect(screen.getByRole('heading', {name: 'Startovné'})).toBeInTheDocument();
    });
});
