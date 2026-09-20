import { expect, test } from "@playwright/test";

test("broken images expose and copy the original prompt in Run and Edit", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/?document=card-layout");
  await page.getByRole("button", { name: "Source", exact: true }).click();
  const source = page.getByRole("textbox", { name: "Markdown source" });
  const prompt = 'Full-body portrait of a weary navigator, boots visible, holding a brass compass. Muted amber light, dark background, no lettering.';
  const markup = `<img src="../assets/future-navigator.png" alt="${prompt}" width="100" height="150" />`;
  await source.fill(`${await source.inputValue()}\n${markup}\n`);
  for (const mode of ["Run", "Edit"]) {
    await page.getByRole("button", { name: mode, exact: true }).click();
    const placeholder = page.locator(".missing-image-placeholder").filter({ hasText: prompt });
    await expect(placeholder).toBeVisible();
    await expect(placeholder.locator(".missing-image-prompt")).toHaveText(prompt);
    await placeholder.getByRole("button", { name: "Copy image prompt" }).click();
    await expect(placeholder.getByRole("status")).toHaveText("Copied");
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(prompt);
    const host = placeholder.locator("..");
    await expect(host.locator(".image-size-controls, .run-image-controls")).not.toBeVisible();
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator(".missing-image-placeholder").last().scrollIntoViewIfNeeded();
  expect((await page.locator(".missing-image-placeholder").last().boundingBox())!.width).toBeGreaterThan(300);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
  await page.screenshot({ path: "test-results/missing-image-mobile.png" });
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.locator(".status")).toHaveText("Saved");
  await page.reload();
  await expect(page.locator(".missing-image-prompt").filter({ hasText: prompt })).toHaveText(prompt);
  await page.getByRole("button", { name: "Source", exact: true }).click();
  expect(await source.inputValue()).toContain(markup);
});

test("image size buttons fit card-height bounds and persist with auto reset", async ({ page }) => {
  await page.route("**/size-test-wide.svg", (route) => route.fulfill({ contentType: "image/svg+xml", body: '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="400"><rect width="1200" height="400" fill="#806a54" /></svg>' }));
  await page.goto("/?document=card-layout");
  await page.getByRole("button", { name: "Source", exact: true }).click();
  const source = page.getByRole("textbox", { name: "Markdown source" });
  await source.fill(`${await source.inputValue()}\n![Size test](/mighty-decks/generated/png/en/stunt/senseDanger/full/1024.png)\n\n![Wide size test](/size-test-wide.svg)\n`);
  await page.getByRole("button", { name: "Edit", exact: true }).click();
  const image = page.getByRole("img", { name: "Size test", exact: true });
  const host = page.locator('[data-editor-block-type="image"]').filter({ has: image });
  await expect(host.getByRole("button", { name: "Image size: Auto" })).toHaveAttribute("aria-pressed", "true");
  expect((await image.boundingBox())!.height).toBeLessThanOrEqual(720);
  let previous = 0;
  for (const [size, edge] of [["Small", 208], ["Medium", 332], ["Large", 469]] as const) {
    await host.getByRole("button", { name: `Image size: ${size}` }).click();
    await expect(host.getByRole("button", { name: `Image size: ${size}` })).toHaveAttribute("aria-pressed", "true");
    const bounds = (await image.boundingBox())!;
    expect(bounds.height).toBeGreaterThan(previous);
    expect(bounds.height).toBeCloseTo(edge, 0);
    previous = bounds.height;
    expect(bounds.width / bounds.height).toBeCloseTo(await image.evaluate((img: HTMLImageElement) => img.naturalWidth / img.naturalHeight), 2);
  }
  const wide = page.getByRole("img", { name: "Wide size test", exact: true });
  const wideHost = page.locator('[data-editor-block-type="image"]').filter({ has: wide });
  await wideHost.getByRole("button", { name: "Image size: Small" }).click();
  const wideBounds = (await wide.boundingBox())!;
  expect(wideBounds.width).toBeCloseTo(208, 0);
  expect(wideBounds.width / wideBounds.height).toBeCloseTo(3, 1);
  await image.scrollIntoViewIfNeeded();
  await page.screenshot({ path: "test-results/image-sizes-desktop.png" });
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.locator(".status")).toHaveText("Saved");
  await page.reload();
  await expect(image).toHaveJSProperty("complete", true);
  expect((await image.boundingBox())!.height).toBeCloseTo(previous, 0);
  await page.getByRole("button", { name: "Edit", exact: true }).click();
  await host.getByRole("button", { name: "Image size: Auto" }).click();
  await expect(host.getByRole("button", { name: "Image size: Auto" })).toHaveAttribute("aria-pressed", "true");
  await page.setViewportSize({ width: 390, height: 844 });
  await image.scrollIntoViewIfNeeded();
  const mobile = (await image.boundingBox())!;
  expect(mobile.height).toBeLessThanOrEqual(844);
  expect(mobile.x + mobile.width).toBeLessThanOrEqual(390);
  await page.screenshot({ path: "test-results/image-sizes-mobile.png" });
  await page.getByRole("button", { name: "Source", exact: true }).click();
  expect(await source.inputValue()).toContain("![Size test]");
});

test("card edits preserve focus and scroll, and sizes survive saving", async ({ page, request }) => {
  await page.goto("/?document=card-layout");
  await page.getByRole("button", { name: "Source", exact: true }).click();
  const source = page.getByRole("textbox", { name: "Markdown source" });
  await source.fill(`${await source.inputValue()}\n${"Paragraph before the card.\n\n".repeat(40)}<CardRow>\n<GameCard type="StuntCard" slug="senseDanger" />\n</CardRow>\n${"Paragraph after the card.\n\n".repeat(40)}`);
  // Windows files retain CRLF, while the rich editor emits LF.
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.locator(".status")).toHaveText("Saved");
  const saved = await (await request.get("/api/documents/card-layout")).json();
  const response = await request.put("/api/documents/card-layout", { data: { source: saved.source.replace(/\r?\n/g, "\r\n"), expectedVersion: saved.version } });
  expect(response.ok()).toBe(true);
  await page.reload();
  await page.getByRole("button", { name: "Edit", exact: true }).click();
  const card = page.locator(".game-card-item").last();
  await card.locator("summary").click();
  const title = card.getByLabel("Card title");
  await title.click();
  const scroll = await page.evaluate(() => window.scrollY);
  await title.pressSequentially("Updated title");
  await expect(title).toHaveValue("Updated title");
  await expect(title).toBeFocused();
  expect(Math.abs(await page.evaluate(() => window.scrollY) - scroll)).toBeLessThan(3);
  const originalWidth = (await card.boundingBox())!.width;
  await card.getByLabel("Card size").selectOption("large");
  await expect.poll(async () => (await card.boundingBox())!.width).toBeGreaterThan(originalWidth);
  await page.screenshot({ path: "test-results/card-size-desktop.png" });
  await page.setViewportSize({ width: 390, height: 844 });
  await card.getByLabel("Card size").scrollIntoViewIfNeeded();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
  await page.screenshot({ path: "test-results/card-size-mobile.png" });
  await page.setViewportSize({ width: 1280, height: 720 });
  await card.getByLabel("Card size").selectOption("medium");
  await expect.poll(async () => (await card.boundingBox())!.width).toBe(originalWidth);
  await card.getByLabel("Card size").selectOption("");
  await expect.poll(async () => (await card.boundingBox())!.width).toBe(originalWidth);
  await card.getByLabel("Card size").selectOption("small");
  await expect.poll(async () => (await card.boundingBox())!.width).toBeLessThan(originalWidth);
  await expect(card.locator("details")).toHaveAttribute("open", "");
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.locator(".status")).toHaveText("Saved");
  await page.reload();
  await page.getByRole("button", { name: "Source", exact: true }).click();
  await expect(source).toHaveValue(/size="small"/);
  await page.getByRole("button", { name: "Run", exact: true }).click();
  expect((await page.locator(".game-card-item").last().boundingBox())!.width).toBeLessThan(originalWidth);
});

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
