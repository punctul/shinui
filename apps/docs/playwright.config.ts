import { defineConfig, devices } from "@playwright/test";

const isCI = !!process.env.CI;
const port = isCI ? 3210 : 3000;
const runVisual = process.env.VISUAL === "1";
// Opt-in: needs `bunx playwright install firefox webkit`, which CI does not do.
const otherBrowsers =
  process.env.ALL_BROWSERS === "1"
    ? [
        { name: "desktop-firefox", use: { ...devices["Desktop Firefox"] } },
        { name: "desktop-webkit", use: { ...devices["Desktop Safari"] } },
      ]
    : [];

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  ...(isCI ? { workers: 2 } : {}),
  timeout: 60_000,
  expect: { timeout: 10_000 },
  reporter: isCI
    ? [["github"], ["html", { open: "never" }]]
    : [["list"], ["html", { open: "never" }]],
  // Visual regression is opt-in (VISUAL=1) until platform-matched baselines are committed.
  testIgnore: runVisual ? [] : ["**/visual.spec.ts"],
  use: {
    baseURL: `http://localhost:${port}`,
    trace: "on-first-retry",
    reducedMotion: "reduce",
  },
  projects: [
    {
      name: "desktop-chromium",
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 1440, height: 900 },
      },
    },
    {
      name: "mobile-chromium",
      use: { ...devices["Pixel 7"] },
      testMatch: /smoke\.spec\.ts/,
    },
    ...otherBrowsers,
  ],
  webServer: {
    command: isCI ? "bun run start" : "bun run dev",
    env: isCI ? { PORT: String(port) } : {},
    url: `http://localhost:${port}`,
    reuseExistingServer: !isCI,
    timeout: 120_000,
  },
});
