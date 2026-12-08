import {render, screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {SelectFormField} from './SelectFormField';

describe('SelectFormField', () => {
    const props = {
        id: 'gender',
        label: 'Pohlaví',
        value: 'm',
        options: [
            {value: 'm', label: 'Muž'},
            {value: 'f', label: 'Žena'},
        ],
        disabled: false,
        onChange: vi.fn(),
    };

    beforeEach(() => {
        vi.clearAllMocks();
    });

    test('renders the options in order, labelled', () => {
        render(<SelectFormField {...props}/>);
        const select = screen.getByLabelText('Pohlaví');
        expect(select).toHaveAttribute('id', 'gender');
        expect(screen.getAllByRole('option').map((o) => o.textContent)).toEqual(['Muž', 'Žena']);
    });

    test('is controlled by the value prop', async () => {
        const {rerender} = render(<SelectFormField {...props}/>);
        const select = screen.getByLabelText('Pohlaví');
        expect(select).toHaveValue('m');

        await userEvent.selectOptions(select, 'f');
        expect(props.onChange).toHaveBeenCalledWith('f');
        expect(select).toHaveValue('m');

        rerender(<SelectFormField {...props} value="f"/>);
        expect(select).toHaveValue('f');
    });

    test('disabled', () => {
        render(<SelectFormField {...props} disabled/>);
        expect(screen.getByLabelText('Pohlaví')).toBeDisabled();
    });

    test('an error marks the select invalid and shows the text', () => {
        render(<SelectFormField {...props} error="Neplatná hodnota"/>);
        const select = screen.getByLabelText('Pohlaví');
        expect(select).toHaveClass('is-invalid');
        expect(select).toHaveAccessibleDescription('Neplatná hodnota');
    });
});
