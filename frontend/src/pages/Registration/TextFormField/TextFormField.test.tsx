import {render, screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {TextFormField} from './TextFormField';

describe('TextFormField', () => {
    const props = {
        id: 'firstName',
        type: 'text' as const,
        label: 'Jméno',
        value: '',
        placeholder: 'Zadej své jméno',
        disabled: false,
        onChange: vi.fn(),
    };

    beforeEach(() => {
        vi.clearAllMocks();
    });

    test('input is labelled by its label and has the placeholder', () => {
        render(<TextFormField {...props}/>);
        const input = screen.getByLabelText('Jméno');
        expect(input).toHaveAttribute('id', 'firstName');
        expect(input).toHaveAttribute('placeholder', 'Zadej své jméno');
    });

    test('is controlled: shows the value prop and reports changes without keeping its own copy', async () => {
        const {rerender} = render(<TextFormField {...props} value="Jana"/>);
        const input = screen.getByLabelText('Jméno');
        expect(input).toHaveValue('Jana');

        await userEvent.type(input, 'x');
        expect(props.onChange).toHaveBeenLastCalledWith('Janax');
        // The parent did not update the value, so the input still shows it.
        expect(input).toHaveValue('Jana');

        rerender(<TextFormField {...props} value="Petr"/>);
        expect(input).toHaveValue('Petr');
    });

    test('passes type, required, autoComplete, min and max', () => {
        render(<TextFormField {...props} id="born" type="date" label="Datum narození" required autoComplete="bday"
                              min="1920-01-01" max="2027-05-15"/>);
        const input = screen.getByLabelText('Datum narození');
        expect(input).toHaveAttribute('type', 'date');
        expect(input).toBeRequired();
        expect(input).toHaveAttribute('autocomplete', 'bday');
        expect(input).toHaveAttribute('min', '1920-01-01');
        expect(input).toHaveAttribute('max', '2027-05-15');
    });

    test('disabled', () => {
        render(<TextFormField {...props} disabled/>);
        expect(screen.getByLabelText('Jméno')).toBeDisabled();
    });

    test('an error marks the input invalid and shows the text', () => {
        const {rerender} = render(<TextFormField {...props}/>);
        expect(screen.getByLabelText('Jméno')).not.toHaveClass('is-invalid');

        rerender(<TextFormField {...props} error="Povinné pole"/>);
        const input = screen.getByLabelText('Jméno');
        expect(input).toHaveClass('is-invalid');
        expect(input).toHaveAccessibleDescription('Povinné pole');
    });
});
