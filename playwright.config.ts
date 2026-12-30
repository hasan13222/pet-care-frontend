import { defineConfig, devices } from "@playwright/test";

const API_URL = "http://127.0.0.1:5055";
const APP_URL = "http://localhost:3210";

export default defineConfig({
  testDir: "tests/e2e",
  testMatch: "**/*.e2e.test.ts",
  // Tests share one mock API, so run them one at a time.
  workers: 1,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  use: { baseURL: APP_URL, trace: "retain-on-failure" },
  projects: [{ name: "chromium", use: devices["Desktop Chrome"] }],
  webServer: [
    { command: "node tests/helpers/mockApi.mjs", url: `${API_URL}/health` },
    {
      // The API address is fixed at build time, so build against the mock. CI
      // has already done that in its Build step. Never reuse a running server:
      // it could point at the live backend.
      command: `${process.env.CI ? "" : "npm run build && "}npm start -- -p 3210 2> .next/e2e-server.log`,
      url: `${APP_URL}/login`,
      timeout: 180_000,
      env: {
        NEXT_PUBLIC_VITE_BASEAPI: API_URL,
        NEXT_PUBLIC_VITE_PAYMENT_PK: "pk_test_dummy",
        NEXT_TELEMETRY_DISABLED: "1",
      },
    },
  ],
});
