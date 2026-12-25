import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globalSetup: ['./vitest.global-setup.js'],
    setupFiles: ['./vitest.worker-setup.js'],
  },
});
