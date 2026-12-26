import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    // Starting the in-memory MongoDB can be slow, especially on its first run.
    testTimeout: 30_000,
    hookTimeout: 60_000,
  },
});
