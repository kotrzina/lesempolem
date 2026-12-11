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

    test('shows the invitation with the edition year and date', () => {
        renderInfo();
        expect(screen.getByRole('heading', {level: 1}).textContent).toBe('LESEMPOLEM 2027 – běháme srdcem, nejen nohama');
        // Raw text content: the date uses no-break spaces.
        expect(screen.getByText(/^Veselice, Moravský kras/).textContent)
            .toBe('Veselice, Moravský kras – sobota 15.\u00a0května\u00a02027');
        expect(screen.getByText(/^Tak na viděnou/).textContent).toBe('Tak na viděnou 15.\u00a0května ve Veselici!');
    });

    test('keeps the practical information: registration desk, parking, overnight stay, refreshments', () => {
        renderInfo();
        expect(screen.getByRole('heading', {level: 2, name: 'Zázemí, parkování a přespání'})).toBeInTheDocument();
        expect(screen.getByText(/Parkovat můžete na parkovištích 200\s+m od prezentace/)).toBeInTheDocument();
        expect(screen.getByText(/přespat v\s+kulturním domě/)).toBeInTheDocument();
        expect(screen.getByText(/vodu, čaj, iontový nápoj, sůl, Coca-Colu a\s+ovoce/)).toBeInTheDocument();
    });
});
