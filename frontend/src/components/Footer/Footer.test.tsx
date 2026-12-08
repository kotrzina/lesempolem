import {render, screen} from '@testing-library/react';
import {Footer} from './Footer';

describe('Footer', () => {
    test('every sponsor link opens safely in a new tab', () => {
        const {container} = render(<Footer/>);
        const links = container.querySelectorAll('a');
        expect(links.length).toBeGreaterThan(0);
        links.forEach((link) => {
            expect(link).toHaveAttribute('target', '_blank');
            expect(link).toHaveAttribute('rel', 'noopener noreferrer');
            expect(link.getAttribute('href')).not.toBe('#');
        });
    });

    test('every logo has an alt naming the sponsor', () => {
        render(<Footer/>);
        const logos = screen.getAllByRole('img');
        logos.forEach((logo) => expect(logo.getAttribute('alt')).toBeTruthy());
        expect(screen.getByAltText(/Kola Novák/)).toBeInTheDocument();
    });

    test('Kotržina logo is shown without a link', () => {
        render(<Footer/>);
        const logo = screen.getByAltText('Společenství přátel Kotržiny');
        expect(logo.closest('a')).toBeNull();
    });
});
