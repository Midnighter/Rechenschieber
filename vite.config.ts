import { defineConfig } from 'vitest/config'

export default defineConfig({
  // Relative asset URLs, so the build works under any path, such as
  // https://midnighter.github.io/Rechenschieber/.
  base: './',
  server: { host: true, allowedHosts: true },
  preview: { host: true, allowedHosts: true },
  test: { include: ['src/**/*.test.ts'] },
})
