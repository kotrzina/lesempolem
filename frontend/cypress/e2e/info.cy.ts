describe('info page', () => {
    it('shows the race date and links to the track page', () => {
        cy.visit('/informace.html')

        cy.contains('h1', 'běháme srdcem, nejen nohama').should('be.visible')
        for (const section of ['Kategorie a harmonogram', 'Propozice', 'Startovné', 'Popis tratě']) {
            cy.contains(section).should('be.visible')
        }
        cy.contains('li', 'Datum: 15. 5. 2027').should('be.visible')

        cy.contains('a', 'Detailní informace o trati včetně videa').click()
        cy.location('pathname').should('eq', '/trat.html')
        cy.contains('h1', 'Trať').should('be.visible')
    })
})
