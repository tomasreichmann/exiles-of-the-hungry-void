import { expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";

const fixture = readFileSync(new URL("./fixtures/card-layout.md", import.meta.url), "utf8");

test("premise references and authoring panels render and survive rich editing", async ({ page }) => {
  await page.goto("/documents/card-layout");
  await page.getByRole("button", { name: "Source", exact: true }).click();
  const source = page.getByRole("textbox", { name: "Markdown source" });
  await source.fill('---\ntitle: Authoring notes\nprompt: "Rescue the stranded crew <safely>."\n---\n\n# Authoring notes\n\n**💡 {prompt}**\n\n> [info]: Keep the **crew** together.\n\n> [warning]: TODO — establish a reason to care.\n>\n> - A visible consequence\n> - A meaningful reward\n\n> [error]: Conflicting geography.\n\n> [success]: Verified\n\n> An ordinary quotation.\n\nLiteral `{prompt}`.\n\nEditable ending.\n');
  for (const mode of ["Run", "Edit"]) {
    await page.getByRole("button", { name: mode, exact: true }).click();
    await expect(page.locator(".encounter-prompt")).toHaveText("Rescue the stranded crew <safely>.");
    await expect(page.locator(".encounter-panel")).toHaveCount(4);
    for (const editable of await page.locator(".encounter-panel__editable").all()) {
      await expect(editable).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
    }
    await expect(page.locator(".encounter-panel--warning li")).toHaveCount(2);
    await expect(page.locator(".encounter-panel--success")).toContainText("Verified");
    await expect(page.locator("blockquote")).toContainText("An ordinary quotation.");
    await expect(page.locator("code").filter({ hasText: "{prompt}" })).toBeVisible();
    await page.screenshot({ path: `../../.cache/authoring-${mode.toLowerCase()}.png`, fullPage: true });
  }
  const note = page.locator(".encounter-panel--info [contenteditable=true]");
  await note.click();
  await page.keyboard.press("End");
  await page.keyboard.type(" Updated in place.");
  await page.getByRole("button", { name: "Source", exact: true }).click();
  const saved = await source.inputValue();
  expect(saved).toContain("{prompt}");
  expect(saved).toMatch(/^> \[warning\]:/m);
  expect(saved).toContain("Updated in place.");
  expect(saved).not.toContain("EncounterNote");
  expect(saved).not.toContain("EncounterPrompt");
  expect(saved.match(/Rescue the stranded crew/g)).toHaveLength(1);
  await source.fill(saved.replace("Rescue the stranded crew <safely>.", "An updated premise."));
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.locator(".status")).toHaveText("Saved");
  await page.reload();
  await page.getByRole("button", { name: "Run", exact: true }).click();
  await expect(page.locator(".encounter-prompt")).toHaveText("An updated premise.");
  await expect(page.locator(".encounter-panel--info")).toContainText("Updated in place.");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: "../../.cache/authoring-mobile.png", fullPage: true });
  const panel = await page.locator(".encounter-panel--warning").boundingBox();
  expect(panel!.x + panel!.width).toBeLessThanOrEqual(390);
  await page.getByRole("button", { name: "Source", exact: true }).click();
  await source.fill('# Missing premise\n\n{prompt}\n\n> [warning]: **Review** this.\n\n> [custom]: An ordinary custom quotation.\n\n```text\n{prompt}\n```\n');
  await page.getByRole("button", { name: "Run", exact: true }).click();
  await expect(page.locator(".encounter-prompt--missing")).toContainText("missing frontmatter prompt");
  await expect(page.locator(".encounter-panel")).toHaveCount(1);
  await expect(page.locator("blockquote")).toContainText("[custom]:");
  await expect(page.locator(".encounter-panel [contenteditable=true]")).toHaveCount(0);
});

test.beforeEach(async ({ request }) => {
  const document = await request.get("/api/documents/card-layout");
  expect(document.ok()).toBe(true);
  const { version } = await document.json();
  const reset = await request.put("/api/documents/card-layout", {
    data: { source: fixture, expectedVersion: version },
  });
  expect(reset.ok()).toBe(true);
});

test("broken images expose and copy the original prompt in Run and Edit", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/documents/card-layout");
  await page.getByRole("button", { name: "Source", exact: true }).click();
  const source = page.getByRole("textbox", { name: "Markdown source" });
  const prompt = 'Full-body portrait of a weary navigator, boots visible, holding a brass compass. Muted amber light, dark background, no lettering.';
  const markup = `<img src="../assets/future-navigator.png" alt="${prompt}" width="100" height="150" />`;
  await source.fill(`${await source.inputValue()}\n${markup}\n`);
  for (const mode of ["Run", "Edit"]) {
    await page.getByRole("button", { name: mode, exact: true }).click();
    const placeholder = page.locator(".missing-image-placeholder").filter({ hasText: prompt });
    await expect(placeholder).toBeVisible();
    await expect(placeholder.locator(".missing-image-prompt")).toContainText(prompt);
    await placeholder.getByRole("button", { name: "Copy image prompt" }).click();
    await expect(placeholder.locator(".missing-image-prompt").getByRole("status")).toHaveText("Copied");
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(prompt);
    await expect(placeholder.locator(".missing-image-path code")).toHaveText("../assets/future-navigator.png");
    await placeholder.getByRole("button", { name: "Copy image path" }).click();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("../assets/future-navigator.png");
    await expect(placeholder.locator(".missing-image-path").getByRole("status")).toHaveText("Copied");
    const host = placeholder.locator("..");
    await expect(host.locator(".image-size-controls, .run-image-controls")).not.toBeVisible();
  }
  const placeholder = page.locator(".missing-image-placeholder").filter({ hasText: prompt });
  await page.evaluate(() => {
    Object.defineProperty(navigator.clipboard, "writeText", { configurable: true, value: async () => { throw new Error("Clipboard denied"); } });
  });
  await placeholder.getByRole("button", { name: "Copy image prompt" }).focus();
  await page.keyboard.press("Enter");
  await expect(placeholder.locator(".missing-image-prompt").getByRole("status")).toHaveText("Could not copy. Select the text and copy it manually.");
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.locator(".status")).toHaveText("Saved");
  await page.reload();
  await expect(page.locator(".missing-image-prompt").filter({ hasText: prompt })).toContainText(prompt);
  await page.getByRole("button", { name: "Source", exact: true }).click();
  expect(await source.inputValue()).toContain(markup);
});

test("image size buttons resize proportionally and persist with auto reset", async ({ page }) => {
  await page.route("**/size-test-wide.svg", (route) => route.fulfill({ contentType: "image/svg+xml", body: '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="400"><rect width="1200" height="400" fill="#806a54" /></svg>' }));
  await page.goto("/documents/card-layout");
  await page.getByRole("button", { name: "Source", exact: true }).click();
  const source = page.getByRole("textbox", { name: "Markdown source" });
  await source.fill(`${await source.inputValue()}\n![Size test](/mighty-decks/generated/png/en/stunt/senseDanger/full/1024.png)\n\n![Wide size test](/size-test-wide.svg)\n`);
  await page.getByRole("button", { name: "Edit", exact: true }).click();
  const image = page.getByRole("img", { name: "Size test", exact: true });
  const host = page.locator('[data-editor-block-type="image"]').filter({ has: image });
  await expect(host.getByRole("button", { name: "Image size: Auto" })).toHaveAttribute("aria-pressed", "true");
  await expect.poll(() => image.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
  let previous = 0;
  for (const size of ["Small", "Medium", "Large"]) {
    await host.getByRole("button", { name: `Image size: ${size}` }).click();
    await expect(host.getByRole("button", { name: `Image size: ${size}` })).toHaveAttribute("aria-pressed", "true");
    await expect.poll(async () => (await image.boundingBox())!.height).toBeGreaterThan(previous);
    const bounds = (await image.boundingBox())!;
    previous = bounds.height;
    expect(bounds.width / bounds.height).toBeCloseTo(await image.evaluate((img: HTMLImageElement) => img.naturalWidth / img.naturalHeight), 2);
  }
  const wide = page.getByRole("img", { name: "Wide size test", exact: true });
  await expect.poll(() => wide.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
  const wideHost = page.locator('[data-editor-block-type="image"]').filter({ has: wide });
  const wideOriginalWidth = (await wide.boundingBox())!.width;
  await wideHost.getByRole("button", { name: "Image size: Small" }).click();
  await expect.poll(async () => (await wide.boundingBox())!.width).toBeLessThan(wideOriginalWidth);
  const wideBounds = (await wide.boundingBox())!;
  expect(wideBounds.width / wideBounds.height).toBeCloseTo(3, 1);
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.locator(".status")).toHaveText("Saved");
  await page.reload();
  await expect.poll(async () => (await image.boundingBox())?.height).toBeCloseTo(previous, 0);
  await page.getByRole("button", { name: "Edit", exact: true }).click();
  await host.getByRole("button", { name: "Image size: Auto" }).click();
  await expect(host.getByRole("button", { name: "Image size: Auto" })).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Source", exact: true }).click();
  expect(await source.inputValue()).toContain("![Size test]");
});

test("card edits preserve focus and scroll, and sizes survive saving", async ({ page, request }) => {
  await page.goto("/documents/card-layout");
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
  await expect.poll(() => assetLayers.evaluateAll((images) => images.every((image) => image.complete && image.naturalWidth > 0))).toBe(true);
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
