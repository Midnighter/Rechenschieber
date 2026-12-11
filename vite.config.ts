import { defineConfig } from 'vitest/config'

export default defineConfig({
  server: { host: true, allowedHosts: true },
  preview: { host: true, allowedHosts: true },
  test: { include: ['src/**/*.test.ts'] },
})
