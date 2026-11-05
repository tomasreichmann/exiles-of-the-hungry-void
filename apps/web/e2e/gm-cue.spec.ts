import { expect, test, type Page } from "@playwright/test";
import { copyFile, mkdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { DocumentStore } from "../../server/src/files/documentStore.js";

const hatchId = "last-stop-hatch-release";
const collarId = "last-passenger-collar-crack";

// Intercept all player traffic, including unexpected paths: running these tests
// on the GM's PC must never reach their real speakers or adapter.
async function localPlayer(page: Page) {
  const player = {
    online: false, port: null as string | null, ids: [] as string[],
    plays: [] as string[], reads: 0,
  };
  await page.route("http://127.0.0.1:47831/**", async route => {
    const path = new URL(route.request().url()).pathname;
    const method = route.request().method();
    if (method === "GET" && path === "/api/state") {
      player.reads++;
      if (!player.online) return route.abort("connectionrefused");
      return route.fulfill({ json: { port: player.port, cues: player.ids.map(id => ({ id })) } });
    }
    if (method === "POST" && path.startsWith("/api/play/")) {
      player.plays.push(path.slice("/api/play/".length));
      if (!player.port) return route.fulfill({ status: 400, json: { error: "Connect the ENTTEC USB PRO to play this lighting cue" } });
      return route.fulfill({ json: { ok: true } });
    }
    throw new Error(`Unexpected Cue Forge request: ${method} ${path}`);
  });
  return player;
}

test("the GM can retry after startup and trigger exactly one cue from the script", async ({ page }) => {
  const player = await localPlayer(page);
  await page.goto("/documents/last-stop-exchange");
  const enable = page.getByRole("checkbox", { name: "GM cues" });
  const play = page.getByRole("button", { name: "Play hatch release" });
  await expect(enable).not.toBeChecked();
  await expect(play).toHaveCount(0);
  expect(player.reads).toBe(0);
  await enable.check();
  await expect(page.getByText("Player unreachable.", { exact: true })).toBeVisible();
  await expect(play).toBeDisabled();
  await expect(page.locator(".encounter-content")).toContainText("The Empire has finished with you.");

  player.online = true;
  await page.getByRole("button", { name: "Retry connection" }).click();
  await expect(page.getByText("Player online · DMX disconnected")).toBeVisible();
  await expect(page.getByText("Cue missing from player.")).toBeVisible();
  await expect(play).toBeDisabled();

  player.ids.push(hatchId);
  await page.getByRole("button", { name: "Retry connection" }).click();
  await expect(play).toBeEnabled();
  expect(player.plays).toEqual([]);
  await play.click();
  await expect(page.getByText(/Connect the ENTTEC USB PRO to play this lighting cue/)).toBeVisible();
  expect(player.plays).toEqual([hatchId]);
  player.port = "COM4";
  await page.getByRole("button", { name: "Check player" }).click();
  await expect(page.getByText("Player online · DMX on COM4")).toBeVisible();
  await play.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByText("Played.", { exact: true })).toBeVisible();
  expect(player.plays).toEqual([hatchId, hatchId]);

  await page.getByRole("button", { name: "Edit", exact: true }).click();
  await expect(page.getByText("GM cue: Play hatch release", { exact: true })).toBeVisible();
  await expect(play).toHaveCount(0);
  await page.getByRole("button", { name: "Run", exact: true }).click();
  await expect(play).toBeEnabled();
  await page.getByRole("navigation", { name: "Adventure documents" }).getByRole("link", { name: /The Last Passenger/ }).click();
  await expect(page.locator(".encounter-content h1")).toHaveText("The Last Passenger");
  await page.goBack();
  await expect(play).toBeEnabled();
  await page.getByRole("link", { name: "Player table", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Player table", exact: true })).toBeVisible();
  await expect(enable).toHaveCount(0);
  await expect(play).toHaveCount(0);
  expect(player.plays).toEqual([hatchId, hatchId]);
});

test("a rich edit and save preserve the cue in the 2/4 branch", async ({ page }, info) => {
  const player = await localPlayer(page);
  player.online = true;
  player.port = "COM4";
  player.ids.push(collarId);

  const id = "the-last-passenger";
  const root = info.outputPath("adventure");
  const copy = join(root, "encounters", id + ".md");
  await mkdir(join(root, "encounters"), { recursive: true });
  await copyFile(join(import.meta.dirname, "../../../encounters", id + ".md"), copy);
  const store = new DocumentStore(root);
  // All loads and saves for the subject go through the real store on the copy.
  await page.route("**/api/documents/" + id, async route => {
    const request = route.request();
    const result = request.method() === "PUT"
      ? await store.save(id, request.postDataJSON())
      : await store.load(id);
    await route.fulfill({ json: result });
  });
  await page.goto("/documents/" + id);
  await page.getByRole("checkbox", { name: "GM cues" }).check();
  const warningRow = page.getByRole("row").filter({ hasText: "The collar bends with an audible crack." });
  const play = warningRow.getByRole("button", { name: "Play collar crack" });
  await expect(warningRow).toContainText("2/4");
  await expect(play).toBeEnabled();
  await page.getByRole("button", { name: "Edit", exact: true }).click();
  await expect(play).toHaveCount(0);
  await expect(warningRow).toContainText("GM cue: Play collar crack");
  const editor = page.getByRole("textbox", { name: "editable markdown", exact: true }).first();
  await editor.press("Control+End");
  await page.keyboard.press("Enter");
  await page.keyboard.insertText("Rehearsal note on this copy.");
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByText("Saved", { exact: true })).toBeVisible();
  const saved = await readFile(copy, "utf8");
  expect(saved).toContain("Rehearsal note on this copy.");
  expect(saved.split(/\r?\n/).find(line => line.includes("The collar bends with an audible crack.")))
    .toMatch(/2\/4.*Its load lamps turn red\. <GmCue id="last-passenger-collar-crack" label="Play collar crack" \/>.*Further work/);
  await page.reload();
  await expect(play).toBeEnabled();
  expect(player.plays).toEqual([]);
});
