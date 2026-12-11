import {render, within} from '@testing-library/react';
import {MemoryRouter} from 'react-router-dom';
import type {Edition} from '../../config/edition';

const NBSP = ' ';
const album = {author: 'Dan Orálek', url: 'https://www.rajce.idnes.cz/dao/album/lesempolem-2026'};

// Mutable copy of the edition config; each test sets the phase it needs before rendering.
const mockEdition = vi.hoisted(() => ({value: {} as Edition}));
vi.mock('../../config/edition', () => ({
    get edition() {
        return mockEdition.value;
    },
}));

const {HomepagePage} = await import('./Homepage');

function renderHomepage(edition: Edition) {
    mockEdition.value = edition;
    return render(
        <MemoryRouter>
            <HomepagePage/>
        </MemoryRouter>
    );
}

/** The mobile part of the page (hidden on lg+) and the desktop part (#bb, visible on lg+). */
function parts(container: HTMLElement) {
    const mobile = container.querySelector<HTMLElement>('.d-lg-none');
    const desktop = container.querySelector<HTMLElement>('#bb');
    if (!mobile || !desktop) {
        throw new Error('homepage layout changed');
    }
    return {mobile: within(mobile), desktop: within(desktop)};
}

describe('Homepage', () => {
    test('post-race promotes the results and photos of the finished edition', () => {
        const {container} = renderHomepage({
            year: 2026, raceDate: '2026-05-16', phase: 'post-race', previousResultsSlug: '2025', photoAlbums: [album],
        });
        const {mobile, desktop} = parts(container);

        expect(mobile.getByRole('link', {name: `Výsledky 16.${NBSP}5.${NBSP}2026`}))
            .toHaveAttribute('href', '/vysledky-2026.html');
        // react-bootstrap renders a Button with href as <a role="button">.
        expect(mobile.getByRole('button', {name: 'Fotky od Dan Orálek'})).toHaveAttribute('href', album.url);
        expect(mobile.queryByRole('link', {name: /Registrace/})).not.toBeInTheDocument();
        expect(mobile.queryByRole('link', {name: 'Výsledky 2025'})).not.toBeInTheDocument();

        const big = desktop.getByRole('link', {name: new RegExp(`^VÝSLEDKY\\s*16.${NBSP}5.${NBSP}2026$`)});
        expect(big).toHaveAttribute('href', '/vysledky-2026.html');
        expect(big).toHaveClass('btn-big');
        expect(desktop.getByRole('link', {name: 'Fotky od Dan Orálek →'})).toHaveAttribute('href', album.url);
        expect(desktop.getAllByRole('link')).toHaveLength(2);
    });

    test('pre-race promotes the registration, previous results stay as a secondary link', () => {
        const {container} = renderHomepage({
            year: 2027, raceDate: '2027-05-15', phase: 'pre-race', previousResultsSlug: '2026', photoAlbums: [album],
        });
        const {mobile, desktop} = parts(container);

        expect(mobile.getByRole('link', {name: `Registrace 15.${NBSP}5.${NBSP}2027`}))
            .toHaveAttribute('href', '/registrace.html');
        expect(mobile.getByRole('link', {name: 'Výsledky 2026'})).toHaveAttribute('href', '/vysledky-2026.html');
        // react-bootstrap renders a Button with href as <a role="button">.
        expect(mobile.getByRole('button', {name: 'Fotky od Dan Orálek'})).toHaveAttribute('href', album.url);

        const big = desktop.getByRole('link', {name: new RegExp(`^REGISTRACE\\s*15.${NBSP}5.${NBSP}2027$`)});
        expect(big).toHaveAttribute('href', '/registrace.html');
        expect(big).toHaveClass('btn-big');
        expect(desktop.getByRole('link', {name: 'Výsledky 2026 →'})).toHaveAttribute('href', '/vysledky-2026.html');
        expect(desktop.getByRole('link', {name: 'Fotky od Dan Orálek →'})).toHaveAttribute('href', album.url);
    });

    test('the mobile part shows the invitation intro with a link to the Info page', () => {
        const {container} = renderHomepage({
            year: 2027, raceDate: '2027-05-15', phase: 'pre-race', previousResultsSlug: '2026', photoAlbums: [album],
        });
        const {mobile} = parts(container);

        expect(mobile.getByText(/^Veselice, Moravský kras/).textContent)
            .toBe(`Veselice, Moravský kras – sobota 15.${NBSP}května${NBSP}2027`);
        expect(mobile.getByText(/Každý si tak může zvolit míru svého sobotního utrpení/)).toBeInTheDocument();
        expect(mobile.getByRole('link', {name: 'Víc o závodě, trati a občerstvení'}))
            .toHaveAttribute('href', '/informace.html');
    });
});

