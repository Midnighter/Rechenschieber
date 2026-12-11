import { defineConfig } from '@playwright/test'

// The accessibility check in e2e/. Vitest only collects src/**/*.test.ts, so the
// two runners never see each other's files.
export default defineConfig({
  testDir: 'e2e',
  // Every theme and language is its own test, so workers can split the matrix.
  fullyParallel: true,
  workers: '100%',
  forbidOnly: !!process.env.CI,
  reporter: 'list',
  use: {
    baseURL: 'http://localhost:4173',
    viewport: { width: 390, height: 844 },
    // Animations would make contrast checks depend on timing.
    reducedMotion: 'reduce',
    // CI keeps no screenshots, videos or traces.
    screenshot: 'off',
    video: 'off',
    trace: 'off',
  },
  projects: [{ name: 'chromium', use: { browserName: 'chromium' } }],
  // Serves the build in dist/; `npm run test:axe` builds it first.
  webServer: {
    command: 'npx vite preview --port 4173 --strictPort',
    url: 'http://localhost:4173',
    reuseExistingServer: !process.env.CI,
  },
})
