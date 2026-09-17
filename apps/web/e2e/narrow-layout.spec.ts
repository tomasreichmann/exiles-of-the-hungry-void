import { expect, test } from "@playwright/test";

test("keeps encounter and outline navigation open on a narrow screen", async ({ page }) => {
  await page.setViewportSize({ width: 600, height: 800 });
  await page.goto("/?document=the-damaged-relay");
  await expect(page.locator("#adventure-sidebar")).toBeVisible();
  await expect(page.getByRole("navigation", { name: "On this page" })).toBeVisible();
});
