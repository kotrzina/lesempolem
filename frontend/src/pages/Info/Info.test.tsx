import {render, screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {MemoryRouter, Route, Routes} from 'react-router-dom';
import {Info} from './Info';
import {routes} from '../../routes';

function renderInfo() {
    return render(
        <MemoryRouter initialEntries={[routes.info]}>
            <Routes>
                <Route path={routes.info} element={<Info/>}/>
                <Route path={routes.track} element={<p>track page</p>}/>
            </Routes>
        </MemoryRouter>
    );
}

describe('Info', () => {
    test('the track detail item is a working internal link', async () => {
        renderInfo();
        const link = screen.getByRole('link', {name: 'Detailní informace o trati včetně videa'});
        expect(link).toHaveAttribute('href', routes.track);

        await userEvent.click(link);
        expect(screen.getByText('track page')).toBeInTheDocument();
    });

    test('the OBL link opens in a new tab without an opener', () => {
        renderInfo();
        const link = screen.getByRole('link', {name: 'Okresní běžecké ligy Blansko'});
        expect(link).toHaveAttribute('target', '_blank');
        expect(link).toHaveAttribute('rel', 'noopener noreferrer');
        expect(link.closest('li')).toHaveTextContent('Maraton je zařazen do Okresní běžecké ligy Blansko');
    });

    test('the Propozice list shows the race date of the 2027 edition', () => {
        renderInfo();
        // getByText collapses whitespace (including no-break spaces), so compare the raw text content.
        const item = screen.getAllByRole('listitem').find((li) => li.textContent?.startsWith('Datum:'));
        expect(item?.textContent).toBe('Datum: 15.\u00a05.\u00a02027');
    });
});
