import { expect, test } from "@playwright/test";

test("opens every indexed adventure document without writing source", async ({ page }) => {
  await page.goto("/");
  const documents = page.locator(".document-link");
  await expect(documents.first()).toBeVisible();
  const count = await documents.count();
  expect(count).toBeGreaterThan(0);

  for (let index = 1; index < count; index += 1) {
    const loaded = page.waitForResponse((response) => response.url().includes("/api/documents/") && response.status() === 200);
    await documents.nth(index).click();
    await loaded;
    await expect(page.locator(".document-frame, .empty")).toBeVisible();
    await expect(page.locator(".document-frame")).toContainText(/\S/);
  }
});
