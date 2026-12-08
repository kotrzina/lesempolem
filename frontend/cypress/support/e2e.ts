// Loaded before every spec. Keeps the suite hermetic: no test may reach the real registration backend (or any
// third-party embed), whatever the build's VITE_BACKEND_URL is.

/** Every lesempolem-backend public API URL, on any host (`registrationsApi` in the registration spec is narrower). */
const BACKEND_API = /\/v1\/registrations(?:\?.*)?$/

beforeEach(() => {
    // Fallback for requests a spec did not mock. Intercepts defined later (in the specs) take precedence, so this only
    // answers what nobody else handled: CORS preflights get an empty 204, anything else a 503 the page shows as an
    // error, and the request never leaves the browser.
    cy.intercept({url: BACKEND_API}, (req) => {
        if (req.method === 'OPTIONS') {
            req.reply({
                statusCode: 204,
                headers: {
                    'access-control-allow-origin': '*',
                    'access-control-allow-methods': 'GET, POST, OPTIONS',
                    'access-control-allow-headers': 'Content-Type',
                },
            })
            return
        }
        req.reply({statusCode: 503, body: {error: 'not_mocked_in_e2e'}})
    }).as('unmockedBackend')

    // Third-party embeds and map tiles: empty responses, so a slow or offline network cannot fail or slow a test.
    for (const host of [
        'https://www.youtube-nocookie.com/**',
        'https://*.mapy.cz/**',
        'https://mapy.com/**',
        'https://*.mapy.com/**',
        'https://challenges.cloudflare.com/**',
        'https://static.cloudflareinsights.com/**',
    ]) {
        cy.intercept(host, {statusCode: 200, body: ''})
    }
})
