const { defineConfig } = require('@playwright/test');

module.exports = defineConfig({
  testDir: './tests/e2e',
  // The server keeps one list in memory, so the tests run one at a time.
  workers: 1,
  use: { baseURL: 'http://localhost:3100' },
  webServer: {
    command: 'node src/server.js',
    url: 'http://localhost:3100',
    reuseExistingServer: !process.env.CI,
  },
});
