// Vitest's settings, in the file the fleet standard names (UPS-QA-12). It
// stands apart from vite.config.ts on purpose: a test run compiles no content
// and a build never loads Vitest. Tests sit beside the module they test and
// run in plain Node unless a file asks for a DOM in its first line
// (`// @vitest-environment jsdom`).
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['app/**/*.test.ts', 'scripts/site/**/*.test.mjs'],
    environment: 'node',
    unstubEnvs: true,
    unstubGlobals: true,
    restoreMocks: true,
    testTimeout: 30_000,
  },
});
