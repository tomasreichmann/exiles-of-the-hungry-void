import { expect, test } from "@playwright/test";

test("keeps the workspace in the first tablet grid row", async ({ page }) => {
  await page.setViewportSize({ width: 900, height: 800 });
  await page.goto("/?document=the-damaged-relay");

  await expect(page.locator(".workspace-header")).toBeVisible();
  await expect(
    page.locator(".workspace-header").evaluate((element) =>
      Math.round(element.getBoundingClientRect().top),
    ),
  ).resolves.toBe(0);
  await expect(
    page.locator(".sidebar").evaluate((element) =>
      Math.round(element.getBoundingClientRect().top),
    ),
  ).resolves.toBe(0);
});

test("keeps encounter and outline navigation open on a narrow screen", async ({ page }) => {
  await page.setViewportSize({ width: 600, height: 800 });
  await page.goto("/?document=the-damaged-relay");
  await expect(page.locator("#adventure-sidebar")).toBeVisible();
  await expect(page.getByRole("navigation", { name: "On this page" })).toBeVisible();
});

test("stacks both navigation rails at phone widths", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto("/?document=the-damaged-relay");

  for (const selector of [".sidebar", ".outline-rail"]) {
    await expect(
      page.locator(selector).evaluate((element) =>
        Math.round(element.getBoundingClientRect().width),
      ),
    ).resolves.toBe(320);
  }
});
