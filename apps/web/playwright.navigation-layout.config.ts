import { defineConfig } from "@playwright/test";
import { copyFileSync, mkdirSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const adventureRoot = mkdtempSync(join(tmpdir(), "exiles-navigation-layout-"));
mkdirSync(join(adventureRoot, "encounters"));
copyFileSync(join(import.meta.dirname, "e2e", "fixtures", "navigation-layout.md"), join(adventureRoot, "encounters", "navigation-layout.md"));
copyFileSync(join(import.meta.dirname, "e2e", "fixtures", "navigation-layout-second.md"), join(adventureRoot, "encounters", "navigation-layout-second.md"));
process.env.NAVIGATION_LAYOUT_ROOT = adventureRoot;

export default defineConfig({
  testDir: "./e2e",
  testMatch: /(?:navigation-layout|narrow-layout)\.spec\.ts/,
  use: { baseURL: "http://127.0.0.1:43374" },
  globalTeardown: "./e2e/navigationLayoutTeardown.ts",
  webServer: [
    { command: "pnpm --filter @exiles/server dev", env: { PORT: "43373", ADVENTURE_ROOT: adventureRoot }, cwd: "../..", url: "http://127.0.0.1:43373/api/documents", reuseExistingServer: false },
    { command: "pnpm --filter @exiles/web exec vite --port 43374", env: { EXILES_API_URL: "http://127.0.0.1:43373" }, cwd: "../..", url: "http://127.0.0.1:43374", reuseExistingServer: false },
  ],
});
