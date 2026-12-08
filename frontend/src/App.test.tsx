import {render, screen} from '@testing-library/react';
import {MemoryRouter} from 'react-router-dom';
import App from './App';

describe('App routing', () => {
    test('unknown URL renders the 404 page', async () => {
        render(
            <MemoryRouter initialEntries={['/neexistuje.html']}>
                <App/>
            </MemoryRouter>
        );
        expect(await screen.findByRole('heading', {level: 1, name: 'Stránka nenalezena'})).toBeInTheDocument();
        expect(screen.getByText('Tahle stránka neexistuje.')).toBeInTheDocument();
        expect(screen.getByRole('link', {name: 'Zpět na úvodní stránku'})).toHaveAttribute('href', '/');
        expect(document.title).toBe('Stránka nenalezena | Lesempolem');
    });

    test('known URL does not render the 404 page', () => {
        render(
            <MemoryRouter initialEntries={['/podminky.html']}>
                <App/>
            </MemoryRouter>
        );
        expect(screen.getByRole('heading', {level: 1, name: 'Podmínky registrace'})).toBeInTheDocument();
        expect(screen.queryByText('Stránka nenalezena')).not.toBeInTheDocument();
    });
});
