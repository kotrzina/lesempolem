// Needs a registration backend with open registration: run the frontend with VITE_BACKEND_URL pointing at a local
// lesempolem-backend (REGISTRATION_OPEN=true, empty TURNSTILE_SECRET, the frontend origin in ALLOWED_ORIGINS).
const textFields = ["firstName", "lastName", "email", "club", "born"]

describe('registration tests', () => {
    beforeEach(() => {
        cy.visit("/registrace.html")
        cy.get("input#firstName").should("be.enabled")
    })

    it("invalid first name", () => {
        fillValidData()
        cy.get("input#firstName").clear()
        submitForm()
        testInvalid(["firstName"])
    })

    it("invalid last name", () => {
        fillValidData()
        cy.get("input#lastName").clear()
        submitForm()
        testInvalid(["lastName"])
    })

    it("invalid first and last name", () => {
        fillValidData()
        cy.get("input#firstName").clear()
        cy.get("input#lastName").clear()
        submitForm()
        testInvalid(["firstName", "lastName"])
    })

    it("invalid email", () => {
        fillValidData()
        cy.get("input#email").clear().type("john@doe")
        submitForm()
        testInvalid(["email"])
    })

    it("invalid date of birth", () => {
        fillValidData()
        cy.get("input#born").clear()
        submitForm()
        testInvalid(["born"])
    })

    it("empty fields (spaces); the club is optional", () => {
        fillValidData()
        cy.get("input#firstName").clear().type("    ")
        cy.get("input#lastName").clear().type("    ")
        cy.get("input#club").clear().type("    ")
        submitForm()
        testInvalid(["firstName", "lastName"])
    })

    it("consent is required", () => {
        fillValidData()
        cy.get("input#consent").uncheck()
        submitForm()
        cy.get("input#consent").should("have.class", "is-invalid")
        cy.contains("Bez souhlasu s podmínkami se nelze registrovat.")
    })

    it("valid registration", () => {
        fillValidData()

        const firstName = randomString(10)
        const lastName = randomString(15)
        const club = randomString(20)

        cy.get("input#firstName").clear().type(firstName)
        cy.get("input#lastName").clear().type(lastName)
        cy.get("input#club").clear().type(club)
        submitForm()

        cy.contains(`${firstName} ${lastName} je zaregistrován(a). Budeme se těšit!`)
        cy.contains(".list-group-item", `${firstName} ${lastName}`)
    })
})

function fillValidData() {
    cy.get("input#firstName").type("John")
    cy.get("input#lastName").type("Doe")
    cy.get("input#email").type("john@doe.com")
    cy.get("input#club").type("New York City")
    cy.get("input#born").type("1978-04-23")
    cy.get("select#gender").select("f")
    cy.get("select#race").select("42km")
    cy.get("input#consent").check()
}

function testInvalid(invalidFields) {
    textFields.forEach(f => {
        cy.get("input#" + f).should(invalidFields.includes(f) ? "have.class" : "not.have.class", "is-invalid")
    })
}

function submitForm() {
    cy.get("button").contains("Provést registraci").click()
}

/**
 * @source https://stackoverflow.com/questions/1349404/generate-random-string-characters-in-javascript
 */
function randomString(length) {
    let result = '';
    const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
    for (let i = 0; i < length; i++) {
        result += characters.charAt(Math.floor(Math.random() * characters.length));
    }
    return result;
}
