// env.ts reads import.meta.env at module load, so every test stubs the variables and imports a fresh copy.
async function loadEnv() {
    vi.resetModules();
    return import('./env');
}

describe('env', () => {
    afterEach(() => {
        vi.unstubAllEnvs();
    });

    test('backendUrl defaults to the production backend', async () => {
        vi.stubEnv('VITE_BACKEND_URL', '');
        expect((await loadEnv()).backendUrl).toBe('https://api.lesempolem.cz');
    });

    test('backendUrl comes from VITE_BACKEND_URL', async () => {
        vi.stubEnv('VITE_BACKEND_URL', 'http://localhost:8080');
        expect((await loadEnv()).backendUrl).toBe('http://localhost:8080');
    });

    test('backendUrl strips trailing slashes', async () => {
        vi.stubEnv('VITE_BACKEND_URL', 'http://localhost:8080/');
        expect((await loadEnv()).backendUrl).toBe('http://localhost:8080');

        vi.stubEnv('VITE_BACKEND_URL', 'https://api.example.cz//');
        expect((await loadEnv()).backendUrl).toBe('https://api.example.cz');
    });

    test('turnstileSiteKey comes from VITE_TURNSTILE_SITEKEY', async () => {
        vi.stubEnv('VITE_TURNSTILE_SITEKEY', '0x4AAAAAAAtest');
        expect((await loadEnv()).turnstileSiteKey).toBe('0x4AAAAAAAtest');
    });

    test('turnstileSiteKey is empty when unset', async () => {
        vi.stubEnv('VITE_TURNSTILE_SITEKEY', undefined);
        expect((await loadEnv()).turnstileSiteKey).toBe('');
    });
});
