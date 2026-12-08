import {render, screen} from '@testing-library/react';
import {GenderIcon} from './GenderIcon';

describe('GenderIcon', () => {
    test('renders female icon with correct alt text', () => {
        render(<GenderIcon gender="f"/>);
        const icon = screen.getByTestId('gender-icon');
        expect(icon).toBeInTheDocument();
        expect(icon).toHaveAttribute('alt', 'Žena');
        expect(icon.getAttribute('src')).toBeTruthy();
    });

    test('renders male icon with correct alt text', () => {
        render(<GenderIcon gender="m"/>);
        const icon = screen.getByTestId('gender-icon');
        expect(icon).toBeInTheDocument();
        expect(icon).toHaveAttribute('alt', 'Muž');
        expect(icon.getAttribute('src')).toBeTruthy();
    });

    test('renders nothing for an unknown gender', () => {
        const {container} = render(<GenderIcon gender="unknown"/>);
        expect(screen.queryByTestId('gender-icon')).not.toBeInTheDocument();
        expect(container).toBeEmptyDOMElement();
    });
});
