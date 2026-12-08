import {defineConfig} from 'cypress'

export default defineConfig({
    viewportWidth: 1280,
    viewportHeight: 900,
    video: false,
    e2e: {
        // `yarn e2e` serves the production build here (`yarn preview`, vite.config.ts preview.port).
        baseUrl: 'http://localhost:3000',
        specPattern: 'cypress/e2e/**/*.cy.ts',
    },
})
