import { expect, test } from "@playwright/test";

test("keeps the workspace beside the tablet navigation", async ({ page }) => {
  await page.setViewportSize({ width: 900, height: 800 });
  await page.goto("/?document=the-damaged-relay");

  await expect(page.locator(".workspace-header")).toBeVisible();
  await expect(
    page.locator(".workspace-header").evaluate((element) =>
      Math.round(element.getBoundingClientRect().top),
    ),
  ).resolves.toBe(0);
  await expect(page.getByRole("tablist", { name: "Document navigation" })).toBeVisible();
});

test("shows one accessible navigation panel at a time on a narrow screen", async ({ page }) => {
  await page.setViewportSize({ width: 720, height: 800 });
  await page.goto("/?document=the-damaged-relay");
  await expect(page.getByRole("tab", { name: "Encounters" })).toHaveAttribute("aria-selected", "true");
  await expect(page.getByRole("navigation", { name: "Adventure documents" })).toBeVisible();
  await page.getByRole("tab", { name: "On this page" }).focus();
  await page.keyboard.press("ArrowLeft");
  await expect(page.getByRole("tab", { name: "Encounters" })).toBeFocused();
  await page.keyboard.press("End");
  await expect(page.getByRole("tab", { name: "On this page" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("tab", { name: "On this page" })).toHaveAttribute("aria-selected", "true");
  await expect(page.getByRole("navigation", { name: "On this page" })).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Adventure documents" })).toBeHidden();
});

test("starts phone navigation compact and keeps filters reachable when opened", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto("/?document=the-damaged-relay");

  const disclosure = page.getByRole("button", { name: "Show navigation" });
  await expect(disclosure).toHaveAttribute("aria-expanded", "false");
  await disclosure.click();
  await expect(page.getByLabel("Filter by stage")).toBeVisible();
  await page.getByLabel("Filter by stage").selectOption({ index: 1 });
  await expect(page.getByLabel("Filter by stage")).not.toHaveValue("");
  await page.getByRole("button", { name: "Hide navigation" }).click();
  await expect(disclosure).toHaveAttribute("aria-expanded", "false");
});
