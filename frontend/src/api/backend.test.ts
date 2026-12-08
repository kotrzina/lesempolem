import {formatDateToApi, fetchRegisteredRacers, registerRacer, Racer} from './backend';

describe('formatDateToApi', () => {
    test('formats date with single digit day and month', () => {
        const date = new Date(2026, 0, 5); // January 5, 2026
        expect(formatDateToApi(date)).toBe('2026/01/05');
    });

    test('formats date with double digit day and month', () => {
        const date = new Date(2026, 11, 25); // December 25, 2026
        expect(formatDateToApi(date)).toBe('2026/12/25');
    });

    test('formats competition date correctly', () => {
        const date = new Date(2026, 4, 16); // May 16, 2026
        expect(formatDateToApi(date)).toBe('2026/05/16');
    });
});

describe('fetchRegisteredRacers', () => {
    const mockRacers = [
        {
            id: '1',
            created: '2026-01-01T10:00:00Z',
            payload: {
                firstname: 'Jan',
                lastname: 'Novák',
                email: 'jan@example.com',
                club: 'SK Běžci',
                born: '1990-05-15',
                gender: 'm',
                race: '42km',
            }
        }
    ];

    beforeEach(() => {
        globalThis.fetch = vi.fn();
    });

    afterEach(() => {
        vi.resetAllMocks();
    });

    test('fetches and maps racers correctly', async () => {
        vi.mocked(globalThis.fetch).mockResolvedValue({
            status: 200,
            json: async () => mockRacers,
        } as Response);

        const racers = await fetchRegisteredRacers();

        expect(racers).toHaveLength(1);
        expect(racers[0]?.firstname).toBe('Jan');
        expect(racers[0]?.lastname).toBe('Novák');
        expect(racers[0]?.gender).toBe('m');
        expect(racers[0]?.race).toBe('42km');
    });

    test('throws error on non-200 status', async () => {
        vi.mocked(globalThis.fetch).mockResolvedValue({
            status: 500,
        } as Response);

        await expect(fetchRegisteredRacers()).rejects.toThrow('API ERROR');
    });

    test('throws error on invalid gender', async () => {
        const invalidRacers = [{
            ...mockRacers[0],
            payload: {...mockRacers[0]!.payload, gender: 'x'}
        }];

        vi.mocked(globalThis.fetch).mockResolvedValue({
            status: 200,
            json: async () => invalidRacers,
        } as Response);

        await expect(fetchRegisteredRacers()).rejects.toThrow('unknown gender type');
    });
});

describe('registerRacer', () => {
    const mockRacer: Racer = {
        firstname: 'Jana',
        lastname: 'Nováková',
        email: 'jana@example.com',
        club: 'SK Běžkyně',
        born: new Date(1995, 2, 10),
        gender: 'f',
        race: '14km',
    };

    beforeEach(() => {
        globalThis.fetch = vi.fn();
    });

    afterEach(() => {
        vi.resetAllMocks();
    });

    test('registers racer successfully', async () => {
        vi.mocked(globalThis.fetch).mockResolvedValue({
            status: 204,
        } as Response);

        await expect(registerRacer(mockRacer)).resolves.toBeUndefined();

        expect(globalThis.fetch).toHaveBeenCalledWith(
            expect.any(String),
            expect.objectContaining({
                method: 'PUT',
                body: expect.stringContaining('"firstname":"Jana"'),
            })
        );
    });

    test('throws error on non-204 status', async () => {
        vi.mocked(globalThis.fetch).mockResolvedValue({
            status: 400,
        } as Response);

        await expect(registerRacer(mockRacer)).rejects.toThrow('API ERROR');
    });

    test('sends correctly formatted date', async () => {
        vi.mocked(globalThis.fetch).mockResolvedValue({
            status: 204,
        } as Response);

        await registerRacer(mockRacer);

        const callArgs = vi.mocked(globalThis.fetch).mock.calls[0]?.[1];
        const body = JSON.parse(callArgs?.body as string);
        expect(body.born).toBe('1995/03/10');
    });
});
