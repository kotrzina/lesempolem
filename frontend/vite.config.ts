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
        // `yarn e2e` waits for this port: never fall back to another one and test a foreign server.
        strictPort: true,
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
        // `yarn coverage` (text summary + HTML report in coverage/).
        coverage: {
            provider: 'v8',
            include: ['src/**/*.{ts,tsx}'],
            exclude: ['src/**/*.test.{ts,tsx}', 'src/test/**', 'src/**/*.d.ts'],
            reporter: ['text-summary', 'text', 'html'],
            // The registration client and its validation are pure logic; keep them fully tested.
            thresholds: {
                'src/api/registration.ts': {lines: 95},
                'src/pages/Registration/validation.ts': {lines: 95},
            },
        },
    },
})
