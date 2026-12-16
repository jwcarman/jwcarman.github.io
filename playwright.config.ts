import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: 'tests/e2e',
  projects: [
    {
      name: 'site',
      testIgnore: /schedule\.spec\.ts/,
      use: { ...devices['Desktop Chrome'], baseURL: 'http://localhost:4321' },
    },
    {
      name: 'without-future-posts',
      testMatch: /schedule\.spec\.ts/,
      use: { ...devices['Desktop Chrome'], baseURL: 'http://localhost:4322' },
    },
  ],
  webServer: [
    {
      command: 'astro check && node tests/e2e/serve-fixture-site.mjs 4321 true',
      url: 'http://localhost:4321',
      reuseExistingServer: false,
      timeout: 240_000,
    },
    {
      command: 'node tests/e2e/serve-fixture-site.mjs 4322 false',
      url: 'http://localhost:4322',
      reuseExistingServer: false,
      timeout: 240_000,
    },
  ],
});
