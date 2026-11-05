import { expect, test } from "@playwright/test";

test("a read-only snapshot includes inline cues for an opted-in GM", async ({ page }) => {
  const requests: string[] = [];
  await page.route("http://127.0.0.1:47831/**", async route => {
    requests.push(route.request().method() + " " + new URL(route.request().url()).pathname);
    await route.fulfill({ json: { port: "COM4", cues: [{ id: "last-stop-hatch-release" }] } });
  });
  await page.goto("/documents/last-stop-exchange");
  await expect(page.getByText("Read-only adventure viewer")).toBeVisible();
  const play = page.getByRole("button", { name: "Play hatch release" });
  await expect(play).toHaveCount(0);
  await page.getByRole("checkbox", { name: "GM cues" }).check();
  await expect(play).toBeEnabled();
  expect(requests.length).toBeGreaterThan(0);
  expect(requests.every(r => r === "GET /api/state")).toBe(true);
});

test("deployed encounter resolves its premise and colocated design notes", async ({ page }) => {
  await page.goto("/documents/eleven-minutes-khepri-null");
  await expect(page.locator(".encounter-prompt")).toContainText("navigation relay");
  await expect(page.locator(".encounter-panel--warning")).toContainText("tracking has not yet caused an established problem");
  await expect(page.locator(".encounter-panel--info")).toContainText("optional observation opportunity");
  await page.screenshot({ path: "../../.cache/eleven-minutes-authoring.png" });
});

for (const path of ["/", "/ui/"]) {
  test(`read-only deployment loads at ${path}`, async ({ page, request }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto(`${path}?document=the-damaged-relay`);
    await expect(page).toHaveURL(/\/documents\/the-damaged-relay$/);
    await expect(page.locator(".encounter-content h1")).toHaveText("The Damaged Relay");
    await expect(page.getByText("Read-only adventure viewer", { exact: true })).toBeVisible();
    for (const name of ["Edit", "Source", "Save"]) {
      await expect(page.getByRole("button", { name, exact: true })).toHaveCount(0);
    }
    const card = page.locator(".package-card-images img").first();
    await expect(card).toBeVisible();
    await expect.poll(() => card.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
    const image = page.locator('.encounter-content img[src^="/assets/"]').first();
    await expect(image).toBeVisible();
    await expect.poll(() => image.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
    expect((await request.get("/data/documents/missing.json")).status()).toBe(404);
    expect((await request.put("/api/documents/the-damaged-relay", { data: {} })).ok()).toBe(false);
    expect(errors).toEqual([]);
  });
}

test("published encounter opens its NPC page without editing controls", async ({ page, request }) => {
  const npc = await request.get("/data/documents/carl-day.json");
  expect(npc.ok()).toBe(true);
  await page.goto("/documents/last-stop-exchange");
  await page.locator('.encounter-content a[href="/documents/carl-day"]').first().click();
  await expect(page.locator(".encounter-content h1")).toHaveText("Carl Day");
  await expect(page.getByRole("button", { name: "Edit", exact: true })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Save", exact: true })).toHaveCount(0);
});

test("clean document routes refresh and missing assets remain 404", async ({ page, request }) => {
  for (const path of ["/documents/carl-day", "/ui/documents/carl-day"]) {
    const response = await request.get(path);
    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toContain("text/html");
    await page.goto(path);
    await expect(page).toHaveURL(/\/documents\/carl-day$/);
    await page.reload();
    await expect(page.locator(".encounter-content h1")).toHaveText("Carl Day");
  }
  expect((await request.get("/ui/assets/missing.js")).status()).toBe(404);
  expect((await request.get("/assets/missing.png")).status()).toBe(404);
});
