import {act, render, screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {Person} from './Person';

const props = {
    name: 'Jirka Skoták',
    photoPath: '/jirka.jpg',
    description: 'Hlavní pořadatel',
    email: 'jirka@example.cz',
    phone: '777 250 164',
};

/** jsdom has no Clipboard API: install a stub (after userEvent.setup(), which installs its own). */
function mockClipboard() {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {value: {writeText}, configurable: true});
    return writeText;
}

describe('Person', () => {
    afterEach(() => {
        vi.useRealTimers();
        vi.restoreAllMocks();
    });

    test('the name is a level 2 heading (directly under the page h1)', () => {
        render(<Person {...props}/>);
        expect(screen.getByRole('heading', {level: 2, name: 'Jirka Skoták'})).toBeInTheDocument();
    });

    test('photo alt names the person', () => {
        render(<Person {...props}/>);
        expect(screen.getByAltText('Fotka – Jirka Skoták')).toBeInTheDocument();
    });

    test('e-mail and phone are real links', () => {
        render(<Person {...props}/>);
        expect(screen.getByRole('link', {name: 'jirka@example.cz'})).toHaveAttribute('href', 'mailto:jirka@example.cz');
        expect(screen.getByRole('link', {name: '777 250 164'})).toHaveAttribute('href', 'tel:+420777250164');
    });

    test('copy button writes the e-mail to the clipboard and shows feedback', async () => {
        const user = userEvent.setup();
        const writeText = mockClipboard();
        render(<Person {...props}/>);

        await user.click(screen.getByRole('button', {name: 'Zkopírovat e-mail'}));

        expect(writeText).toHaveBeenCalledWith('jirka@example.cz');
        expect(await screen.findByText('Zkopírováno!')).toBeInTheDocument();
    });

    test('copy button is keyboard accessible', async () => {
        const user = userEvent.setup();
        const writeText = mockClipboard();
        render(<Person {...props}/>);

        screen.getByRole('button', {name: 'Zkopírovat telefon'}).focus();
        await user.keyboard('{Enter}');

        expect(writeText).toHaveBeenCalledWith('777250164');
    });

    test('feedback disappears after the timeout and the timer is cleared on unmount', async () => {
        vi.useFakeTimers();
        mockClipboard();
        const clearTimeoutSpy = vi.spyOn(globalThis, 'clearTimeout');
        const {unmount} = render(<Person {...props}/>);

        await act(async () => {
            screen.getByRole('button', {name: 'Zkopírovat e-mail'}).click();
        });
        expect(screen.getByText('Zkopírováno!')).toBeInTheDocument();

        act(() => {
            vi.advanceTimersByTime(2000);
        });
        expect(screen.queryByText('Zkopírováno!')).not.toBeInTheDocument();

        await act(async () => {
            screen.getByRole('button', {name: 'Zkopírovat e-mail'}).click();
        });
        clearTimeoutSpy.mockClear();
        unmount();
        expect(clearTimeoutSpy).toHaveBeenCalled();
    });
});
