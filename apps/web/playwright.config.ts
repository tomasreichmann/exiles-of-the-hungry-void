import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  testIgnore: ["card-layout.spec.ts", "navigation-layout.spec.ts", "cloudflare.spec.ts", "player-table.spec.ts"],
  use: { baseURL: "http://127.0.0.1:43174" },
  webServer: [
    {
      command: "pnpm --filter @exiles/server dev",
      env: { PORT: "43173" },
      cwd: "../..",
      url: "http://127.0.0.1:43173/api/documents",
      reuseExistingServer: false,
    },
    {
      command: "pnpm --filter @exiles/web exec vite --port 43174",
      env: { EXILES_API_URL: "http://127.0.0.1:43173" },
      cwd: "../..",
      url: "http://127.0.0.1:43174",
      reuseExistingServer: false,
    },
  ],
});
