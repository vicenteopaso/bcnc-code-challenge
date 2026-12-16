import { defineConfig, devices } from "@playwright/test";

const PORT = 3100;
const FIXTURE_PORT = 3101;

// Tests run against a production build, the mode graders use. The server builds with the fixture
// base URL because Next bakes the image settings (fixture artwork host) into the build.
export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "on-first-retry",
  },
  webServer: [
    {
      // Stands in for itunes.apple.com so tests are deterministic (ADR-0010).
      command: `node e2e/fixtures/server.mjs`,
      url: `http://localhost:${FIXTURE_PORT}/health`,
      reuseExistingServer: !process.env.CI,
    },
    {
      command: `pnpm exec next build && pnpm exec next start -p ${PORT}`,
      url: `http://localhost:${PORT}`,
      env: { ITUNES_API_BASE_URL: `http://localhost:${FIXTURE_PORT}` },
      reuseExistingServer: !process.env.CI,
      timeout: 180_000,
    },
  ],
  projects: [
    {
      name: "e2e",
      testMatch: "**/*.spec.ts",
      use: { ...devices["Desktop Chrome"] },
    },
    {
      name: "a11y",
      testMatch: "**/*.a11y.ts",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
});
