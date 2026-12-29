import { defineConfig } from 'playwright/test';

const baseURL = 'http://127.0.0.1:4322';

export default defineConfig({
  testDir: './tests/browser',
  outputDir: './.cache/playwright',
  // Avoid competing with several full-page 4K captures while interacting with the shelves.
  workers: 2,
  reporter: [['list'], ['./tests/browser/view-reporter.ts']],
  webServer: {
    command: 'npm run preview -- --host 127.0.0.1 --port 4322',
    url: baseURL,
    reuseExistingServer: false,
  },
  use: { baseURL, browserName: 'chromium', reducedMotion: 'reduce' },
  projects: [
    ...[
      { name: 'compact', width: 320, height: 568 },
      { name: 'phone', width: 360, height: 800 },
      { name: 'large-phone', width: 430, height: 932 },
      { name: 'tablet', width: 820, height: 1180 },
    ].map(({ name, width, height }) => ({
      name,
      use: { viewport: { width, height }, isMobile: true, hasTouch: true },
    })),
    ...[
      { name: 'desktop', width: 1440, height: 900 },
      { name: 'ultrawide', width: 3440, height: 1440 },
      { name: '4k', width: 3840, height: 2160 },
    ].map(({ name, width, height }) => ({ name, use: { viewport: { width, height } } })),
  ],
});
