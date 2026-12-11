/** Menu items in their order, the route they lead to and the page heading. */
const NAV_ITEMS = [
    {title: 'Registrace', path: '/registrace.html', heading: 'Registrace'},
    {title: 'Informace', path: '/informace.html', heading: 'běháme srdcem, nejen nohama'},
    {title: 'Výsledky', path: '/vysledky.html', heading: 'Výsledky závodů Lesempolem'},
    {title: 'Video', path: '/video.html', heading: 'Video - jedno kolo'},
    {title: 'Trať', path: '/trat.html', heading: 'Trať'},
    {title: 'Kontakty', path: '/kontakty.html', heading: 'Kontakty na pořadatele'},
    {title: 'Lesempolem', path: '/', heading: 'Běžecké závody LESEMPOLEM'},
] as const

describe('navigation', () => {
    it('every menu item opens its page (desktop)', () => {
        cy.visit('/')
        cy.get('.navbar-toggler').should('not.be.visible')

        for (const item of NAV_ITEMS) {
            cy.get('.navbar-nav').contains('a', item.title).click()
            cy.location('pathname').should('eq', item.path)
            // The homepage heading is in the mobile-only block (d-lg-none), so check its presence, not visibility.
            cy.contains('h1', item.heading).should('exist')
            cy.get('.navbar-nav').contains('a', item.title).should('have.class', 'selected')
        }
    })

    it('every menu item opens its page and collapses the menu (mobile 390 px)', () => {
        cy.viewport(390, 844)
        cy.visit('/')

        for (const item of NAV_ITEMS) {
            cy.get('.navbar-nav').should('not.be.visible')
            cy.get('.navbar-toggler').click()
            cy.get('.navbar-nav').contains('a', item.title).should('be.visible').click()
            cy.location('pathname').should('eq', item.path)
            cy.contains('h1', item.heading).should('be.visible')
        }
        cy.get('.navbar-nav').should('not.be.visible')
    })
})
