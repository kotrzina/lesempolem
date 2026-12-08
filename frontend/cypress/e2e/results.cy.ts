import {resultsEditions} from '../../src/data/results'

describe('results', () => {
    it('the list offers every edition from the results manifest, newest first', () => {
        cy.visit('/vysledky.html')

        cy.contains('h1', 'Výsledky závodů Lesempolem').should('be.visible')
        cy.get('#resultList button').should('have.length', resultsEditions.length)
            .then(($buttons) => {
                const labels = [...$buttons].map((button) => button.innerText.trim())
                expect(labels).to.deep.equal(resultsEditions.map((edition) => edition.label))
            })
    })

    for (const year of ['2026', '2014']) {
        it(`opens the results of ${year} from the list`, () => {
            cy.visit('/vysledky.html')
            cy.get('#resultList').contains('button', new RegExp(`^${year}$`)).click()

            cy.location('pathname').should('eq', `/vysledky-${year}.html`)
            cy.contains('h1', year).should('be.visible')
            cy.contains('th', 'Jméno').should('be.visible')
            cy.get('table tbody tr').should('have.length.greaterThan', 0)
            cy.get('table tbody tr').first().find('td').should('have.length.greaterThan', 2)
        })
    }

    it('a year without results is a 404', () => {
        cy.visit('/vysledky-2020.html')
        cy.contains('h1', 'Stránka nenalezena').should('be.visible')
    })
})
