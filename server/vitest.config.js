import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

// Keep the test MongoDB in one place. By default the library chooses a folder based on where
// npm was started, so "npm --prefix server test" would not find a copy that already exists.
process.env.MONGOMS_DOWNLOAD_DIR ??= fileURLToPath(new URL('.cache/mongodb', import.meta.url));

export default defineConfig({
  test: {
    environment: 'node',
    globalSetup: './tests/globalSetup.js',
    // Starting MongoDB can be slow on a busy machine. tests/helpers/mongo.js allows for it too.
    testTimeout: 30_000,
    hookTimeout: 60_000,
  },
});
