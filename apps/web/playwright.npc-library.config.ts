import { defineConfig } from "@playwright/test";
import { copyFileSync, mkdirSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const adventureRoot = mkdtempSync(join(tmpdir(), "exiles-npc-library-"));
mkdirSync(join(adventureRoot, "encounters"));
mkdirSync(join(adventureRoot, "npcs"));
const fixtures = join(import.meta.dirname, "e2e", "fixtures");
copyFileSync(join(fixtures, "npc-encounter.md"), join(adventureRoot, "encounters", "npc-encounter.md"));
copyFileSync(join(fixtures, "npc-profile.md"), join(adventureRoot, "npcs", "npc-profile.md"));
process.env.NPC_LIBRARY_E2E_ROOT = adventureRoot;

export default defineConfig({
  testDir: "./e2e",
  testMatch: "npc-library.spec.ts",
  use: { baseURL: "http://127.0.0.1:43322" },
  globalTeardown: "./e2e/npcLibraryTeardown.ts",
  webServer: [
    { command: "pnpm --filter @exiles/server dev", env: { PORT: "43321", ADVENTURE_ROOT: adventureRoot }, cwd: "../..", url: "http://127.0.0.1:43321/api/documents", reuseExistingServer: false },
    { command: "pnpm --filter @exiles/web exec vite --port 43322", env: { EXILES_API_URL: "http://127.0.0.1:43321" }, cwd: "../..", url: "http://127.0.0.1:43322", reuseExistingServer: false },
  ],
});
