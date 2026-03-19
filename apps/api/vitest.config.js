import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globalSetup: './src/test/globalSetup.js',
    setupFiles:  ['./src/test/setup.js'],
    testTimeout: 30000,
  },
});
