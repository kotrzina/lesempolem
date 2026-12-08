// The registration page against a mocked lesempolem-backend: every request is answered by cy.intercept (plus the
// fallback in support/e2e.ts), nothing reaches a real backend. The build must not set VITE_TURNSTILE_SITEKEY, so the
// Turnstile widget is absent and the form submits with turnstileToken ''.

/** GET and POST /v1/registrations on whatever backend URL the build uses. */
const registrationsApi = '**/v1/registrations'

/** A valid registration as typed into the form (inner whitespace is collapsed on submit). */
const RUNNER = {
    firstName: 'Petra',
    lastName: 'Svobodová',
    email: 'petra@example.cz',
    club: 'Běžci  Brno',
    born: '1990-04-23',
    gender: 'f',
    race: '42km',
}

function mockList(fixture: string, alias = 'list') {
    cy.intercept({method: 'GET', url: registrationsApi}, {fixture}).as(alias)
}

function mockPost(response: {statusCode: number; body?: object; headers?: Record<string, string>}) {
    cy.intercept({method: 'POST', url: registrationsApi}, response).as('register')
}

function visitRegistration(fixture = 'registrations-open.json') {
    mockList(fixture)
    cy.visit('/registrace.html')
    cy.wait('@list')
}

function fillValidForm() {
    cy.get('input#firstName').type(RUNNER.firstName)
    cy.get('input#lastName').type(RUNNER.lastName)
    cy.get('input#email').type(RUNNER.email)
    cy.get('input#club').type(RUNNER.club)
    cy.get('input#born').type(RUNNER.born)
    cy.get('select#gender').select(RUNNER.gender)
    cy.get('select#race').select(RUNNER.race)
    cy.get('input#consent').check()
}

function submit() {
    cy.contains('button', 'Provést registraci').click()
}

function dangerAlert() {
    return cy.get('.alert-danger')
}

function expectInvalid(fields: string[]) {
    for (const field of ['firstName', 'lastName', 'email', 'club', 'born']) {
        cy.get(`input#${field}`).should(fields.includes(field) ? 'have.class' : 'not.have.class', 'is-invalid')
    }
}

describe('registration', () => {
    it('is built without a Turnstile site key (widget absent)', () => {
        visitRegistration()
        cy.get('script[src*="challenges.cloudflare.com"]').should('not.exist')
        cy.contains('button', 'Provést registraci').should('be.enabled')
    })

    it('open registration: enabled form with the races from the API and the list newest first', () => {
        visitRegistration()

        cy.contains('h1', 'Registrace').should('be.visible')
        cy.contains('p', 'Předběžná registrace na Lesempolem, které se uskuteční 15. 5. 2027.')
        cy.get('.alert').should('not.exist')
        for (const field of ['firstName', 'lastName', 'email', 'club', 'born']) {
            cy.get(`input#${field}`).should('be.enabled')
        }
        cy.get('input#consent').should('not.be.checked')
        cy.get('select#race option').then(($options) => {
            expect([...$options].map((o) => o.textContent)).to.deep.equal([
                'Ultramaraton - 84 km', 'Maraton - 42 km', 'Kolo - 14 km',
            ])
        })
        cy.get('select#race').should('have.value', '84km')

        cy.contains('h2', 'Registrovaní (2):').should('be.visible')
        cy.get('.list-group-item').should('have.length', 2)
        cy.get('.list-group-item').eq(0).should('contain.text', 'Eva Dvořáková').and('contain.text', '14 km')
            .find('.bg-success').should('not.exist')
        cy.get('.list-group-item').eq(1).should('contain.text', 'Jan Novák')
            .and('contain.text', 'SK Veselice').and('contain.text', '84 km')
    })

    it('closed registration: disabled form, the list is still shown', () => {
        visitRegistration('registrations-closed.json')

        cy.get('.alert-secondary').should('have.text', 'Registrace je momentálně uzavřená.')
        cy.get('input#firstName').should('be.disabled')
        cy.get('input#consent').should('be.disabled')
        cy.contains('button', 'Provést registraci').should('be.disabled')
        cy.contains('h2', 'Registrovaní (2):').should('be.visible')
    })

    it('a failed list request shows a warning and keeps the form disabled', () => {
        cy.intercept({method: 'GET', url: registrationsApi}, {statusCode: 500, body: {error: 'internal'}}).as('list')
        cy.visit('/registrace.html')
        cy.wait('@list')

        cy.get('.alert-warning').should('have.text', 'Registraci se teď nepodařilo načíst. Zkus to prosím později.')
        cy.get('input#firstName').should('be.disabled')
        cy.contains('button', 'Provést registraci').should('be.disabled')
        cy.get('.list-group-item').should('not.exist')
    })

    describe('client validation (nothing is sent)', () => {
        beforeEach(() => {
            visitRegistration()
            cy.intercept({method: 'POST', url: registrationsApi}, cy.spy().as('post'))
        })

        afterEach(() => {
            cy.get('@post').should('not.have.been.called')
        })

        it('an empty form marks every required field', () => {
            submit()
            dangerAlert().should('have.text', 'Zkontroluj prosím označená pole.')
            expectInvalid(['firstName', 'lastName', 'email', 'born'])
            cy.get('#firstName-error').should('have.text', 'Povinné pole')
            cy.get('input#consent').should('have.class', 'is-invalid')
            cy.contains('Bez souhlasu s podmínkami se nelze registrovat.').should('be.visible')
        })

        it('names of spaces only are empty; the club is optional', () => {
            fillValidForm()
            cy.get('input#firstName').clear().type('    ')
            cy.get('input#lastName').clear().type('    ')
            cy.get('input#club').clear().type('    ')
            submit()
            expectInvalid(['firstName', 'lastName'])
        })

        it('an invalid e-mail and a too long name', () => {
            fillValidForm()
            cy.get('input#email').clear().type('petra@example')
            cy.get('input#lastName').clear().type('x'.repeat(101), {delay: 0})
            submit()
            expectInvalid(['email', 'lastName'])
            cy.get('#email-error').should('have.text', 'Neplatná hodnota')
            cy.get('#lastName-error').should('have.text', 'Příliš dlouhé')
        })

        it('the consent is required', () => {
            fillValidForm()
            cy.get('input#consent').uncheck()
            submit()
            expectInvalid([])
            cy.get('input#consent').should('have.class', 'is-invalid')
            cy.contains('Bez souhlasu s podmínkami se nelze registrovat.').should('be.visible')
        })

        it('editing a field clears its error', () => {
            submit()
            cy.get('input#firstName').should('have.class', 'is-invalid').type('P')
            cy.get('input#firstName').should('not.have.class', 'is-invalid')
            cy.get('input#lastName').should('have.class', 'is-invalid')
        })
    })

    it('happy path: posts the normalized registration, shows success and re-fetches the list', () => {
        visitRegistration()
        mockPost({statusCode: 201, body: {}})
        fillValidForm()
        mockList('registrations-after-signup.json', 'refetch')
        submit()

        cy.wait('@register').its('request.body').should('deep.equal', {
            firstName: 'Petra',
            lastName: 'Svobodová',
            email: 'petra@example.cz',
            club: 'Běžci Brno',
            born: '1990-04-23',
            gender: 'f',
            race: '42km',
            consent: true,
            turnstileToken: '',
            website: '',
        })
        cy.wait('@refetch')

        cy.get('.alert-success')
            .should('have.text', '🏃🏃🏃 Petra Svobodová je zaregistrován(a). Budeme se těšit!')
            .and('have.focus')
        cy.contains('h2', 'Registrovaní (3):').should('be.visible')
        cy.get('.list-group-item').first().should('contain.text', 'Petra Svobodová')
            .and('contain.text', 'Běžci Brno').and('contain.text', '42 km')

        // The form is reset, including the race and the consent.
        cy.get('input#firstName').should('have.value', '')
        cy.get('input#email').should('have.value', '')
        cy.get('select#gender').should('have.value', 'm')
        cy.get('select#race').should('have.value', '84km')
        cy.get('input#consent').should('not.be.checked')
        cy.contains('button', 'Provést registraci').should('be.enabled')
    })

    describe('backend errors', () => {
        beforeEach(() => {
            visitRegistration()
            fillValidForm()
        })

        afterEach(() => {
            // After every error the button is back to normal and the form keeps the values.
            cy.contains('button', 'Provést registraci').should('be.enabled')
            cy.get('input#firstName').should('have.value', RUNNER.firstName)
        })

        it('409 duplicate', () => {
            mockPost({statusCode: 409, body: {error: 'duplicate'}})
            submit()
            cy.wait('@register')
            dangerAlert().should('have.text', 'Tento závodník už je registrovaný.')
        })

        it('429 rate_limited with Retry-After: 600', () => {
            mockPost({statusCode: 429, body: {error: 'rate_limited'}, headers: {'Retry-After': '600'}})
            submit()
            cy.wait('@register')
            dangerAlert().should('have.text', 'Příliš mnoho registrací za krátkou dobu. Zkus to prosím za 10 min.')
        })

        it('403 captcha_failed', () => {
            mockPost({statusCode: 403, body: {error: 'captcha_failed'}})
            submit()
            cy.wait('@register')
            dangerAlert().should('have.text', 'Ověření, že nejsi robot, se nepovedlo. Zkus to prosím znovu.')
        })

        it('400 validation marks the fields from the response', () => {
            mockPost({statusCode: 400, body: {error: 'validation', fields: {email: 'invalid', club: 'too_long'}}})
            submit()
            cy.wait('@register')
            dangerAlert().should('have.text', 'Zkontroluj prosím označená pole.')
            expectInvalid(['email', 'club'])
            cy.get('#club-error').should('have.text', 'Příliš dlouhé')
        })

        it('network error', () => {
            cy.intercept({method: 'POST', url: registrationsApi}, {forceNetworkError: true}).as('register')
            submit()
            cy.wait('@register')
            dangerAlert()
                .should('have.text', 'Registrace teď nefunguje. Zkus to prosím později nebo nám napiš (kontakty).')
                .find('a').should('have.attr', 'href', '/kontakty.html')
        })
    })

    it('403 registration_closed switches the page to the closed state', () => {
        visitRegistration()
        fillValidForm()
        mockPost({statusCode: 403, body: {error: 'registration_closed'}})
        submit()
        cy.wait('@register')

        dangerAlert().should('have.text', 'Registrace je uzavřená.')
        cy.get('.alert-secondary').should('have.text', 'Registrace je momentálně uzavřená.')
        cy.contains('button', 'Provést registraci').should('be.disabled')
    })
})
