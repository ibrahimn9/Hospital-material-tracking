import { defineConfig, devices } from "@playwright/test";

// E2E_BASE_URL points the journeys at an app already running; otherwise
// they start the API and a preview of the built web app themselves, against
// the database of the environment (migrated and seeded with --demo first).
const external = process.env.E2E_BASE_URL;
const API_PORT = process.env.E2E_API_PORT || "3000";
const WEB_PORT = process.env.E2E_WEB_PORT || "4173";

export default defineConfig({
  testDir: "tests",
  // The journeys share one database: one at a time.
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: external || `http://localhost:${WEB_PORT}`,
    locale: "fr-FR",
    trace: "retain-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: external
    ? undefined
    : [
        {
          command: "npm start -w backend",
          cwd: "..",
          url: `http://localhost:${API_PORT}/api/v1/health`,
          reuseExistingServer: !process.env.CI,
          // Every journey signs in again: lift the sign-in limit of this API.
          env: { PORT: API_PORT, CORS_ORIGINS: `http://localhost:${WEB_PORT}`, LOGIN_ATTEMPTS: "1000" },
        },
        {
          command: `npm run build -w frontend && npm run preview -w frontend -- --port ${WEB_PORT} --strictPort`,
          cwd: "..",
          url: `http://localhost:${WEB_PORT}`,
          reuseExistingServer: !process.env.CI,
          env: { VITE_API_URL: `http://localhost:${API_PORT}` },
          timeout: 180_000,
        },
      ],
});
