import { defineConfig } from "@playwright/test";
import { copyFileSync, mkdirSync, mkdtempSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";

const adventureRoot = mkdtempSync(join(tmpdir(), "exiles-card-layout-"));
mkdirSync(join(adventureRoot, "encounters"));
copyFileSync(join(import.meta.dirname, "e2e", "fixtures", "card-layout.md"), join(adventureRoot, "encounters", "card-layout.md"));
process.env.CARD_LAYOUT_ROOT = adventureRoot;

export default defineConfig({
  testDir: "./e2e",
  testMatch: "card-layout.spec.ts",
  use: { baseURL: "http://127.0.0.1:43274" },
  globalTeardown: "./e2e/cardLayoutTeardown.ts",
  webServer: [
    { command: "pnpm --filter @exiles/server dev", env: { PORT: "43273", ADVENTURE_ROOT: adventureRoot }, cwd: "../..", url: "http://127.0.0.1:43273/api/documents", reuseExistingServer: false },
    { command: "pnpm --filter @exiles/web exec vite --port 43274", env: { EXILES_API_URL: "http://127.0.0.1:43273" }, cwd: "../..", url: "http://127.0.0.1:43274", reuseExistingServer: false },
  ],
});
