import { expect, test } from "@playwright/test";

test("document links preserve browser Back and Forward", async ({ page }) => {
  await page.goto("/documents/npc-encounter");
  await expect(page.locator(".encounter-content h1")).toHaveText("NPC Encounter");
  await page.locator('.encounter-content a[href="/documents/npc-profile"]').first().click();
  await expect(page).toHaveURL(/\/documents\/npc-profile$/);
  await expect(page.locator(".encounter-content h1")).toHaveText("NPC Profile");
  await expect(page.locator('.document-link[aria-current="page"]')).toContainText("NPC Profile");
  await page.goBack();
  await expect(page).toHaveURL(/\/documents\/npc-encounter$/);
  await expect(page.locator(".encounter-content h1")).toHaveText("NPC Encounter");
  await page.goForward();
  await expect(page).toHaveURL(/\/documents\/npc-profile$/);
  await expect(page.locator(".encounter-content h1")).toHaveText("NPC Profile");
});

test("rendered local links can open their canonical route in a new tab", async ({ page, context }) => {
  await page.goto("/documents/npc-encounter");
  const link = page.locator('.encounter-content a[href="/documents/npc-profile"]').first();
  const [opened] = await Promise.all([context.waitForEvent("page"), link.click({ modifiers: ["Control"] })]);
  await opened.waitForLoadState();
  await expect(opened).toHaveURL(/\/documents\/npc-profile$/);
  await expect(opened.locator(".encounter-content h1")).toHaveText("NPC Profile");
});

test("legacy links replace the entry and preserve fragments", async ({ page }) => {
  await page.goto("/ui/?document=npc-profile#character-development-prompt");
  await expect(page).toHaveURL(/\/documents\/npc-profile#character-development-prompt$/);
  await expect(page.locator(".encounter-content h1")).toHaveText("NPC Profile");
});

test("unknown document keeps its requested URL", async ({ page }) => {
  await page.goto("/documents/unknown-document");
  await expect(page).toHaveURL(/\/documents\/unknown-document$/);
  await expect(page.locator(".status")).toContainText("Document not found");
  await expect(page.locator(".document-frame")).toHaveCount(0);
});

test("late document response cannot overwrite the current route", async ({ page }) => {
  await page.goto("/documents/npc-encounter");
  await page.route("**/api/documents/npc-profile", async route => {
    await new Promise(resolve => setTimeout(resolve, 500));
    await route.continue();
  });
  await page.locator('.encounter-content a[href="/documents/npc-profile"]').first().click();
  await page.getByRole("link", { name: "NPC Encounter" }).first().click();
  await expect(page).toHaveURL(/\/documents\/npc-encounter$/);
  await expect(page.locator(".encounter-content h1")).toHaveText("NPC Encounter");
  await page.waitForTimeout(600);
  await expect(page.locator(".encounter-content h1")).toHaveText("NPC Encounter");
});

test("dirty Back can be cancelled or discarded without changing the destination", async ({ page }) => {
  await page.goto("/documents/npc-encounter");
  await page.locator('.encounter-content a[href="/documents/npc-profile"]').first().click();
  await page.getByRole("button", { name: "Source", exact: true }).click();
  const source = page.getByRole("textbox", { name: "Markdown source" });
  await source.fill(`${await source.inputValue()}\nDraft during Back.\n`);
  await page.goBack();
  const dialog = page.getByRole("dialog", { name: "Unsaved changes" });
  await expect(dialog).toBeVisible();
  await dialog.getByRole("button", { name: "Cancel" }).click();
  await expect(page).toHaveURL(/\/documents\/npc-profile$/);
  await expect(source).toContainText("Draft during Back.");
  await page.goBack();
  await dialog.getByRole("button", { name: "Discard changes" }).click();
  await expect(page).toHaveURL(/\/documents\/npc-encounter$/);
  await page.goForward();
  await expect(page).toHaveURL(/\/documents\/npc-profile$/);
});

test("failed route load shows Retry and never exposes the previous draft", async ({ page }) => {
  await page.goto("/documents/npc-encounter");
  let fail = true;
  await page.route("**/api/documents/npc-profile", async route => {
    if (fail) { fail = false; await route.fulfill({ status: 503, body: "unavailable" }); }
    else await route.continue();
  });
  await page.locator('.encounter-content a[href="/documents/npc-profile"]').first().click();
  await expect(page).toHaveURL(/\/documents\/npc-profile$/);
  await expect(page.locator(".status")).toContainText("Could not load this document");
  await expect(page.locator(".document-frame")).toHaveCount(0);
  await page.getByRole("button", { name: "Retry" }).click();
  await expect(page.locator(".encounter-content h1")).toHaveText("NPC Profile");
});

test("dirty navigation to the player table keeps the draft when cancelled", async ({ page }) => {
  await page.goto("/documents/npc-profile");
  await page.getByRole("button", { name: "Source", exact: true }).click();
  const source = page.getByRole("textbox", { name: "Markdown source" });
  await source.fill(`${await source.inputValue()}\nCrew note.\n`);
  await page.getByRole("link", { name: "Player table" }).click();
  const dialog = page.getByRole("dialog", { name: "Unsaved changes" });
  await expect(dialog).toBeVisible();
  await dialog.getByRole("button", { name: "Cancel" }).click();
  await expect(page).toHaveURL(/\/documents\/npc-profile$/);
  await expect(source).toContainText("Crew note.");
  await page.getByRole("link", { name: "Player table" }).click();
  await dialog.getByRole("button", { name: "Discard changes" }).click();
  await expect(page).toHaveURL(/\/player-table$/);
});

test("saving a blocked transition follows the original navigation", async ({ page }) => {
  await page.goto("/documents/npc-profile");
  await page.getByRole("button", { name: "Source", exact: true }).click();
  const source = page.getByRole("textbox", { name: "Markdown source" });
  await source.fill(`${await source.inputValue()}\nSaved before leaving.\n`);
  await page.getByRole("link", { name: "Player table" }).click();
  await page.getByRole("dialog", { name: "Unsaved changes" }).getByRole("button", { name: "Save changes" }).click();
  await expect(page).toHaveURL(/\/player-table$/);
  await page.goBack();
  await expect(page).toHaveURL(/\/documents\/npc-profile$/);
  await page.getByRole("button", { name: "Source", exact: true }).click();
  await expect(page.getByRole("textbox", { name: "Markdown source" })).toContainText("Saved before leaving.");
});

test("NPC pages remain reachable across stage filtering and expose missing portrait prompts", async ({ page }) => {
  await page.goto("/documents/npc-encounter");
  const link = page.locator('.encounter-content a[href="/documents/npc-profile"]').first();
  await expect(link).toBeVisible();
  await link.focus();
  await page.keyboard.press("Enter");
  await expect(page.locator(".encounter-content h1")).toHaveText("NPC Profile");
  await expect(page.locator(".missing-image-prompt")).toContainText("both boots visible");
  await expect(page.locator(".encounter-content")).toContainText("Character-development prompt");
  await expect(page.locator(".package-card-images img")).toHaveCount(3);
  await page.setViewportSize({ width: 390, height: 844 });
  const content = await page.locator(".encounter-content").boundingBox();
  expect(content!.x + content!.width).toBeLessThanOrEqual(390);
  await page.locator('.encounter-content a[href="/documents/npc-encounter"]').first().click();
  await expect(page.locator(".encounter-content h1")).toHaveText("NPC Encounter");
});

test("NPC source and metadata survive an isolated save", async ({ page }) => {
  await page.goto("/documents/npc-profile");
  await page.getByRole("button", { name: "Source", exact: true }).click();
  const source = page.getByRole("textbox", { name: "Markdown source" });
  const original = await source.inputValue();
  await source.fill(original.replace("safe route.", "difficult route."));
  await page.getByRole("button", { name: "Edit", exact: true }).click();
  await page.getByRole("button", { name: "Source", exact: true }).click();
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.locator(".status")).toHaveText("Saved");
  await page.reload();
  await page.getByRole("button", { name: "Source", exact: true }).click();
  const saved = await source.inputValue();
  expect(saved).toContain('title: "NPC Profile"');
  expect(saved).toContain('roleSlug="minion" specialSlug="armoured"');
  expect(saved).toContain("both boots visible");
  expect(saved).toContain("../encounters/npc-encounter.md");
  expect(saved).toContain("difficult route.");
});

test("an encounter link protects an unsaved NPC draft", async ({ page }) => {
  await page.goto("/documents/npc-profile");
  await page.getByRole("button", { name: "Source", exact: true }).click();
  const source = page.getByRole("textbox", { name: "Markdown source" });
  await source.fill(`${await source.inputValue()}\nUnsaved character note.\n`);
  await page.getByRole("button", { name: "Run", exact: true }).click();
  await page.locator('.encounter-content a[href="/documents/npc-encounter"]').first().click();
  const dialog = page.getByRole("dialog", { name: "Unsaved changes" });
  await expect(dialog).toBeVisible();
  await dialog.getByRole("button", { name: "Cancel" }).click();
  await expect(page.locator(".encounter-content h1")).toHaveText("NPC Profile");
  await page.locator('.encounter-content a[href="/documents/npc-encounter"]').first().click();
  await dialog.getByRole("button", { name: "Discard changes" }).click();
  await expect(page.locator(".encounter-content h1")).toHaveText("NPC Encounter");
});
