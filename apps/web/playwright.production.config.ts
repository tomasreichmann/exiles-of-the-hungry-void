import { defineConfig } from "@playwright/test";
import { cpSync, mkdirSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const projectRoot = join(import.meta.dirname, "..", "..");
const adventureRoot = mkdtempSync(join(tmpdir(), "exiles-production-e2e-"));
mkdirSync(join(adventureRoot, "encounters"));
cpSync(join(projectRoot, "encounters"), join(adventureRoot, "encounters"), { recursive: true });
cpSync(join(projectRoot, "assets"), join(adventureRoot, "assets"), { recursive: true });
process.env.PRODUCTION_E2E_ROOT = adventureRoot;

export default defineConfig({
  testDir: "./e2e",
  testIgnore: ["card-layout.spec.ts", "navigation-layout.spec.ts", "cloudflare.spec.ts", "player-table.spec.ts"],
  use: { baseURL: "http://127.0.0.1:43175" },
  globalTeardown: "./e2e/productionTeardown.ts",
  webServer: {
    command: "pnpm --filter @exiles/server start",
    cwd: "../..",
    env: { PORT: "43175", ADVENTURE_ROOT: adventureRoot },
    url: "http://127.0.0.1:43175/api/documents",
    reuseExistingServer: false,
  },
});
