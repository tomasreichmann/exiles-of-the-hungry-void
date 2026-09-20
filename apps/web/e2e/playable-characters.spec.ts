import { expect, test } from "@playwright/test";

test.use({ channel: "chrome" });

test("portrait pairs share a row in Run and Edit on narrow screens", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const id of ["playable-characters", "machinist-priest-heretic"]) {
    await page.goto(`/?document=${id}`);
    for (const mode of ["Run", "Edit"]) {
      await page.getByRole("button", { name: mode, exact: true }).click();
      const portraits = page.locator('.encounter-content img[alt*=" portrait"]');
      await expect(portraits.first()).toBeVisible();
      const first = (await portraits.nth(0).boundingBox())!;
      const second = (await portraits.nth(1).boundingBox())!;
      expect(Math.abs(first.y - second.y)).toBeLessThan(2);
      expect(second.x).toBeGreaterThanOrEqual(first.x + first.width);
      expect(second.x + second.width).toBeLessThanOrEqual(390);
    }
  }
});

test("Run images offer a modal and new tab instead of resize handles", async ({ page }) => {
  await page.goto("/?document=playable-characters");
  const portrait = page.locator('.encounter-content img[alt*=" portrait"]').first();
  await portrait.click();
  await expect(page.locator('[class*="imageResizer"]')).toHaveCount(0);
  const expand = page.getByRole("button", { name: "View image full screen" }).first();
  await expand.click();
  const viewer = page.getByRole("dialog", { name: "Image viewer" });
  await expect(viewer).toBeVisible();
  await expect(viewer.locator("img")).toHaveAttribute("src", await portrait.evaluate((image) => (image as HTMLImageElement).src));
  await page.screenshot({ path: "test-results/image-viewer-desktop.png" });
  await page.keyboard.press("Escape");
  await expect(viewer).toHaveCount(0);
  await expect(expand).toBeFocused();
  const popupPromise = page.waitForEvent("popup");
  await page.getByRole("link", { name: "Open image in new tab" }).first().click();
  const popup = await popupPromise;
  await popup.waitForLoadState();
  expect(popup.url()).toContain("/api/assets?path=");
  await popup.close();
  await page.setViewportSize({ width: 390, height: 844 });
  await expand.click();
  await expect(viewer).toBeVisible();
  await page.screenshot({ path: "test-results/image-viewer-mobile.png" });
  await page.getByRole("button", { name: "Close image viewer" }).click();
  await expect(viewer).toHaveCount(0);
  await page.getByRole("button", { name: "Edit", exact: true }).click();
  await expect(page.getByRole("button", { name: "View image full screen" })).toHaveCount(0);
  await portrait.click();
  await expect(page.locator('[class*="imageResizerSe_"]')).toBeVisible();
});

test("each individual profile displays both portraits", async ({ page }) => {
  for (const id of ["machinist-priest-heretic", "crimson-witch-warlock", "augmented-veteran", "noble-empath", "void-seer", "synthetic-medic"]) {
    await page.goto(`/?document=${id}`);
    const portraits = page.locator('.encounter-content img[alt*=" portrait"]');
    await expect(portraits).toHaveCount(2);
    await expect.poll(() => portraits.evaluateAll((images) => images.every((image) => (image as HTMLImageElement).naturalWidth > 0))).toBe(true);
  }
});

test("portrait drag dimensions survive saving and reloading", async ({ page, request }) => {
  // Simulate storage in memory; never write browser-test changes to the adventure.
  let document = await (await request.get("/api/documents/playable-characters")).json();
  await page.route("**/api/documents/playable-characters", async (route) => {
    if (route.request().method() === "PUT") {
      document = { ...document, source: route.request().postDataJSON().source, version: "resized" };
    }
    await route.fulfill({ json: document });
  });
  await page.goto("/?document=playable-characters");
  await page.getByRole("button", { name: "Edit", exact: true }).click();
  const portrait = page.locator('.encounter-content img[alt*=" portrait"]').first();
  await portrait.click();
  const handle = page.locator('[class*="imageResizerSe_"]');
  await expect(handle).toBeVisible();
  const start = (await handle.boundingBox())!;
  await page.mouse.move(start.x + start.width / 2, start.y + start.height / 2);
  await page.mouse.down();
  await page.mouse.move(start.x + 65, start.y + 95, { steps: 10 });
  await page.mouse.up();
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByText("Saved", { exact: true })).toBeVisible();
  expect(document.source).toMatch(/<img[^>]*width="2\d\d"/);
  await page.reload();
  await expect(portrait).toBeVisible();
  await expect.poll(async () => (await portrait.boundingBox())?.width ?? 0).toBeGreaterThan(200);
});

for (const width of [1280, 390]) {
  test(`character reference renders portraits, Stunts, and profile navigation at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/?document=playable-characters");
    await expect(page.locator(".encounter-content h1")).toHaveText("Playable Characters");
    const portraits = page.locator('.encounter-content img[alt*=" portrait"]');
    await expect(portraits).toHaveCount(12);
    await expect(page.locator(".character-stunt")).toHaveCount(18);
    await expect(page.locator(".game-card--unknown")).toHaveCount(0);
    await expect.poll(() => portraits.evaluateAll((images) => images.every((image) => (image as HTMLImageElement).naturalWidth > 0))).toBe(true);
    const bounds = await portraits.first().boundingBox();
    expect(bounds?.width).toBeLessThanOrEqual(160);
    expect(bounds?.height).toBeLessThanOrEqual(240);
    await page.screenshot({ path: `test-results/characters-${width}.png`, fullPage: true });
    await page.getByRole("link", { name: "Detailed character profile" }).first().click();
    await expect(page.locator(".encounter-content h1")).toHaveText("Machinist-Priest Heretic");
  });
}
