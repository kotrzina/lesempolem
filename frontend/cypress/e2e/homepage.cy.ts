describe('homepage', () => {
    it('promotes the registration and the previous results (mobile)', () => {
        cy.viewport(390, 844)
        cy.visit('/')

        cy.contains('h1', 'Běžecké závody LESEMPOLEM').should('be.visible')
        cy.contains('a', 'Registrace 15. 5. 2027').should('be.visible')
            .and('have.attr', 'href', '/registrace.html')
        cy.contains('a', 'Výsledky 2026').should('be.visible')
            .and('have.attr', 'href', '/vysledky-2026.html')
        cy.contains('a', 'Fotky od').should('be.visible')
            .and('have.attr', 'target', '_blank')
            .and('have.attr', 'rel').and('contain', 'noopener')

        cy.contains('a', 'Registrace 15. 5. 2027').click()
        cy.location('pathname').should('eq', '/registrace.html')
        cy.contains('h1', 'Registrace').should('be.visible')
    })

    it('shows the big REGISTRACE button over the picture (desktop)', () => {
        cy.visit('/')

        cy.get('#bb').should('be.visible').within(() => {
            cy.contains('a', 'Výsledky 2026').should('be.visible')
                .and('have.attr', 'href', '/vysledky-2026.html')
            cy.contains('a', 'Fotky od').should('be.visible')
                .and('have.attr', 'target', '_blank')
                .and('have.attr', 'rel').and('contain', 'noopener')
            // The date uses no-break spaces; `\s` matches them, a plain ' ' in contain.text would not.
            cy.contains('a', /^REGISTRACE\s*15\.\s5\.\s2027$/).should('be.visible')
                .and('have.attr', 'href', '/registrace.html').click()
        })
        cy.location('pathname').should('eq', '/registrace.html')
    })

    it('the previous results link opens the results of 2026', () => {
        cy.visit('/')
        cy.get('#bb').contains('a', 'Výsledky 2026').click()
        cy.location('pathname').should('eq', '/vysledky-2026.html')
        cy.get('table tbody tr').should('have.length.greaterThan', 0)
    })
})
