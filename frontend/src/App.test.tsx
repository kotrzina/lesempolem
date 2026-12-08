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

    test('the page content is the one main landmark', () => {
        render(
            <MemoryRouter initialEntries={['/podminky.html']}>
                <App/>
            </MemoryRouter>
        );
        expect(screen.getByRole('main')).toContainElement(
            screen.getByRole('heading', {level: 1, name: 'Podmínky registrace'}));
    });

    test('results page of a known edition is generated from the manifest', async () => {
        render(
            <MemoryRouter initialEntries={['/vysledky-2024-borak.html']}>
                <App/>
            </MemoryRouter>
        );
        expect(await screen.findByRole('heading', {level: 1, name: 'Výsledky závodu Borák za tvarůžkem v roce 2024'}))
            .toBeInTheDocument();
    });

    test('results URL of an unknown year renders the 404 page', async () => {
        render(
            <MemoryRouter initialEntries={['/vysledky-2020.html']}>
                <App/>
            </MemoryRouter>
        );
        expect(await screen.findByRole('heading', {level: 1, name: 'Stránka nenalezena'})).toBeInTheDocument();
    });

    test('homepage of the current edition promotes the 2027 registration', () => {
        const NBSP = '\u00a0';
        render(
            <MemoryRouter initialEntries={['/']}>
                <App/>
            </MemoryRouter>
        );
        // Both layouts are in the DOM (CSS hides one): the mobile button and the big desktop button.
        expect(screen.getByRole('link', {name: `Registrace 15.${NBSP}5.${NBSP}2027`}))
            .toHaveAttribute('href', '/registrace.html');
        expect(screen.getByRole('link', {name: new RegExp(`^REGISTRACE\\s*15.${NBSP}5.${NBSP}2027$`)}))
            .toHaveAttribute('href', '/registrace.html');
        for (const link of screen.getAllByRole('link', {name: /^Výsledky 2026/})) {
            expect(link).toHaveAttribute('href', '/vysledky-2026.html');
        }
        expect(screen.getAllByRole('link', {name: /^Výsledky 2026/})).toHaveLength(2);
    });
});
