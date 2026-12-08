import {render} from '@testing-library/react';
import {CategoryTable} from './CategoryTable';

const props = {
    registration: {
        note: 'Prezence min. 15 min před startem závodu',
        timetable: [{day: 'pá', from: '18:00', to: '20:00'}],
    },
    races: [
        {start: '11:00', name: 'Kolo', distance: '14 km', categories: [{name: 'Muži', gender: 'm'}, {name: 'Ženy', gender: 'f'}]},
    ],
};

describe('CategoryTable', () => {
    test('only the column header row is in thead, data rows are in tbody', () => {
        const {container} = render(<CategoryTable {...props}/>);
        const headRows = container.querySelectorAll('thead tr');
        expect(headRows).toHaveLength(1);
        expect(headRows[0]).toHaveTextContent('#KategorieStartZávodTrať');

        const bodyText = container.querySelector('tbody')?.textContent ?? '';
        expect(bodyText).toContain('Muži');
        expect(bodyText).toContain('Ženy');
        expect(bodyText).toContain('Prezence');
        expect(bodyText).toContain('Prezence min. 15 min před startem závodu');
    });
});
