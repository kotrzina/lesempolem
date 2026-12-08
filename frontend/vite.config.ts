/// <reference types="vitest/config" />
import {defineConfig} from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
    plugins: [react()],
    server: {
        // Same port as the old CRA dev server; Cypress expects it (cypress.config.ts baseUrl).
        port: 3000,
        strictPort: true,
    },
    preview: {
        port: 3000,
    },
    build: {
        // Cloudflare Pages is configured to publish frontend/build.
        outDir: 'build',
        sourcemap: false,
    },
    test: {
        environment: 'jsdom',
        globals: true,
        setupFiles: ['./src/test/setup.ts'],
        css: false,
    },
})
