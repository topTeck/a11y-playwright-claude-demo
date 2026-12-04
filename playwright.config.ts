import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  // Folder where your test files will live
  testDir: './tests',

  // Produce an HTML report you can open in your browser after a run
  reporter: 'html',

  // Give each test up to 2 minutes, because slow motion, scrolling and the
  // 10-second pause at the end take longer than the default 30 seconds
  timeout: 120_000,

  use: {
    // Keep a trace (step-by-step recording) when a test fails and is retried
    trace: 'on-first-retry',

    // Headless (no visible browser) by default, so everyday runs are fast.
    // To WATCH the test like in the video, run:  npm run test:headed
    // Set SLOWMO=500 to slow every browser action down by half a second.
    launchOptions: {
      slowMo: Number(process.env.SLOWMO ?? 0),
    },
  },

  // Run tests in Chromium only
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});
