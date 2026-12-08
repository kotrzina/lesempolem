import { createRequire } from 'node:module'
import { defineConfig } from 'cypress'

// package.json has "type": "module", so the config is ESM and has no global `require`.
const require = createRequire(import.meta.url)

export default defineConfig({
  viewportWidth: 1000,
  viewportHeight: 1200,
  e2e: {
    // We've imported your old cypress plugins here.
    // You may want to clean this up later by importing these.
    setupNodeEvents(on, config) {
      return require('./cypress/plugins/index.cjs')(on, config)
    },
    baseUrl: 'http://localhost:3000',
    excludeSpecPattern: ['registration.spec.js'],
  },
})
