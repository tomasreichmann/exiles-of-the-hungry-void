import { defineConfig } from "@playwright/test";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

process.env.PLAYER_TABLE_E2E_ROOT ??= mkdtempSync(join(tmpdir(), "exiles-player-table-e2e-"));
export default defineConfig({
  testDir: "./e2e", testMatch: "player-table.spec.ts", workers: 1, timeout: 45_000,
  outputDir: "./test-results/player-table",
  use: { baseURL: "http://127.0.0.1:43176", trace: "retain-on-failure" },
  globalTeardown: "./e2e/playerTableTeardown.ts",
  webServer: [{
    command: "node apps/web/e2e/playerTableServer.mjs", cwd: "../..",
    env: { PLAYER_TABLE_E2E_ROOT: process.env.PLAYER_TABLE_E2E_ROOT },
    url: "http://127.0.0.1:43176/api/rooms", reuseExistingServer: false, timeout: 60_000,
  }, {
    command: "pnpm --filter @exiles/web exec vite --port 43178", cwd: "../..",
    env: { EXILES_ROOMS_URL: "http://127.0.0.1:43176", EXILES_API_URL: "http://127.0.0.1:43176" },
    url: "http://127.0.0.1:43178/player-table", reuseExistingServer: false,
  }],
});
