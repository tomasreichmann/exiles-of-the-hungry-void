import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  use: { baseURL: "http://127.0.0.1:43175" },
  webServer: {
    command: "pnpm --filter @exiles/server start",
    cwd: "../..",
    env: { PORT: "43175" },
    url: "http://127.0.0.1:43175/api/documents",
    reuseExistingServer: false,
  },
});
