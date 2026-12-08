import {render, screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {CheckboxFormField} from './CheckboxFormField';

describe('CheckboxFormField', () => {
    const props = {
        id: 'consent',
        label: <>Souhlasím s <a href="/podminky.html">podmínkami registrace</a></>,
        checked: false,
        disabled: false,
        onChange: vi.fn(),
    };

    beforeEach(() => {
        vi.clearAllMocks();
    });

    test('checkbox is labelled by the label content', () => {
        render(<CheckboxFormField {...props}/>);
        expect(screen.getByRole('checkbox', {name: 'Souhlasím s podmínkami registrace'}))
            .toHaveAttribute('id', 'consent');
        expect(screen.getByRole('link', {name: 'podmínkami registrace'})).toBeInTheDocument();
    });

    test('is controlled by the checked prop', async () => {
        const {rerender} = render(<CheckboxFormField {...props}/>);
        const checkbox = screen.getByRole('checkbox');
        expect(checkbox).not.toBeChecked();

        await userEvent.click(checkbox);
        expect(props.onChange).toHaveBeenCalledWith(true);
        expect(checkbox).not.toBeChecked();

        rerender(<CheckboxFormField {...props} checked/>);
        expect(checkbox).toBeChecked();

        await userEvent.click(checkbox);
        expect(props.onChange).toHaveBeenLastCalledWith(false);
    });

    test('required and disabled', () => {
        render(<CheckboxFormField {...props} required disabled/>);
        const checkbox = screen.getByRole('checkbox');
        expect(checkbox).toBeRequired();
        expect(checkbox).toBeDisabled();
    });

    test('no error → valid; an error marks it invalid and shows the text', () => {
        const {rerender} = render(<CheckboxFormField {...props}/>);
        expect(screen.getByRole('checkbox')).not.toHaveClass('is-invalid');

        rerender(<CheckboxFormField {...props} error="Bez souhlasu s podmínkami se nelze registrovat."/>);
        const checkbox = screen.getByRole('checkbox');
        expect(checkbox).toHaveClass('is-invalid');
        expect(checkbox).toHaveAccessibleDescription('Bez souhlasu s podmínkami se nelze registrovat.');
    });
});
