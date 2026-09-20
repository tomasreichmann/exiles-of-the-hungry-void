import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  testMatch: "cloudflare.spec.ts",
  use: { baseURL: "http://127.0.0.1:43175" },
  webServer: {
    command: "pnpm exec wrangler dev --ip 127.0.0.1 --port 43175 --local",
    cwd: "../..",
    url: "http://127.0.0.1:43175",
    reuseExistingServer: false,
  },
});
