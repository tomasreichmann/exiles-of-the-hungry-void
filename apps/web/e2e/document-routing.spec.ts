import { expect, test } from "@playwright/test";

test("body and sidebar links form a three-document history chain", async ({ page }) => {
  await page.goto("/documents/last-stop-exchange");
  await expect(page.locator(".encounter-content h1")).toHaveText("Last Stop Exchange");
  await page.locator('.encounter-content a[href="/documents/carl-day"]').first().click();
  await expect(page.locator(".encounter-content h1")).toHaveText("Carl Day");
  await page.locator('.document-link[href="/documents/the-damaged-relay"]').click();
  await expect(page.locator(".encounter-content h1")).toHaveText("The Damaged Relay");
  await page.goBack();
  await expect(page).toHaveURL(/\/documents\/carl-day$/);
  await expect(page.locator(".encounter-content h1")).toHaveText("Carl Day");
  await page.goBack();
  await expect(page).toHaveURL(/\/documents\/last-stop-exchange$/);
  await expect(page.locator(".encounter-content h1")).toHaveText("Last Stop Exchange");
  await page.goForward();
  await expect(page).toHaveURL(/\/documents\/carl-day$/);
  await expect(page.locator('.document-link[aria-current="page"]')).toContainText("Carl Day");
});
