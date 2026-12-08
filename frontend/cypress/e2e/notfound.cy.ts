describe('not found page', () => {
    it('an unknown URL shows the 404 page with a working link home', () => {
        cy.visit('/tahle-stranka-neexistuje.html')

        cy.contains('h1', 'Stránka nenalezena').should('be.visible')
        cy.title().should('contain', 'Stránka nenalezena')

        cy.contains('a', 'Zpět na úvodní stránku').click()
        cy.location('pathname').should('eq', '/')
        cy.contains('h1', 'Běžecké závody LESEMPOLEM').should('exist')
    })
})
