import {render, screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {MemoryRouter, Route, Routes} from 'react-router-dom';
import {Track} from './Track';

describe('Track', () => {
    test('video link is a router link that navigates to the video page', async () => {
        render(
            <MemoryRouter initialEntries={['/trat.html']}>
                <Routes>
                    <Route path="/trat.html" element={<Track/>}/>
                    <Route path="/video.html" element={<p>video page</p>}/>
                </Routes>
            </MemoryRouter>
        );
        const link = screen.getByRole('link', {name: 'VIDEO.'});
        expect(link).toHaveAttribute('href', '/video.html');
        await userEvent.click(link);
        expect(screen.getByText('video page')).toBeInTheDocument();
    });

    test('map iframe has a title and loads lazily', () => {
        render(<MemoryRouter><Track/></MemoryRouter>);
        const iframe = screen.getByTitle('Mapa trati');
        expect(iframe).toHaveAttribute('loading', 'lazy');
        expect(iframe).not.toHaveAttribute('frameborder');
    });
});
