import { expect, test } from "@playwright/test";

test("renders explicit rows and retains composition attributes through source and save", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Card layout fixture" }).click();
  await expect(page.getByRole("button", { name: "Save" })).toBeDisabled();

  const row = page.locator(".card-row").first();
  await expect(row.locator(".game-card-item")).toHaveCount(3);
  const boxes = await row.locator(".game-card-item").evaluateAll((items) => items.slice(0, 2).map((item) => item.getBoundingClientRect().top));
  expect(Math.abs(boxes[0] - boxes[1])).toBeLessThanOrEqual(1);
  const layers = await row.locator(".package-card-images").nth(2).locator("img").evaluateAll((images) => images.map((image) => {
    const { x, y, width, height } = image.getBoundingClientRect();
    return { x, y, width, height };
  }));
  expect(layers).toHaveLength(3);
  expect(layers.every((layer) => Math.abs(layer.x - layers[0].x) <= 1 && Math.abs(layer.y - layers[0].y) <= 1 && Math.abs(layer.width - layers[0].width) <= 1 && Math.abs(layer.height - layers[0].height) <= 1)).toBe(true);
  const assetLayers = row.locator(".package-card-images").nth(1).locator("img");
  await expect(assetLayers).toHaveCount(2);
  expect(await assetLayers.evaluateAll((images) => images.every((image) => image.complete && image.naturalWidth > 0))).toBe(true);
  await expect(page.getByText("Unknown asset modifier: missing_overlay.")).toBeVisible();

  await page.getByRole("button", { name: "Edit" }).click();
  await page.getByRole("button", { name: "Source" }).click();
  const editor = page.getByRole("textbox", { name: "Markdown source" });
  await expect(editor).toContainText('roleSlug="assassin"');
  await expect(editor).toContainText('modifierSlug="base_hidden"');
  await editor.fill(`${await editor.inputValue()}\nEdited fixture note.`);
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.locator(".status")).toHaveText("Saved");
  await page.reload();
  await page.getByRole("button", { name: "Card layout fixture" }).click();
  await page.getByRole("button", { name: "Source" }).click();
  await expect(page.getByRole("textbox", { name: "Markdown source" })).toContainText("Edited fixture note.");
  await expect(page.getByRole("textbox", { name: "Markdown source" })).toContainText('specialSlug="armoured"');
});

test("wraps a mixed card row without horizontal page overflow", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await page.goto("/");
  await page.getByRole("button", { name: "Show navigation" }).click();
  await page.getByRole("button", { name: "Card layout fixture" }).click();
  const row = page.locator(".card-row").first();
  const tops = await row.locator(".game-card-item").evaluateAll((items) => items.map((item) => item.getBoundingClientRect().top));
  expect(new Set(tops.map((top) => Math.round(top))).size).toBeGreaterThan(1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
});
