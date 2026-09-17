import { expect, test } from "@playwright/test";

test("collapses and restores the encounter sidebar on a narrow screen", async ({ page }) => {
  await page.setViewportSize({ width: 600, height: 800 });
  await page.goto("/?document=the-damaged-relay");
  const toggle = page.getByRole("button", { name: "Hide encounters" });
  await expect(toggle).toBeVisible();
  await toggle.click();
  await expect(page.locator("#adventure-sidebar")).toBeHidden();
  await page.getByRole("button", { name: "Show encounters" }).click();
  await expect(page.locator("#adventure-sidebar")).toBeVisible();
});
