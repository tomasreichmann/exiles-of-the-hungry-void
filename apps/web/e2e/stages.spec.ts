import { expect, test } from "@playwright/test";

test("filters stages, keeps shared encounters available, and follows onward links", async ({ page }) => {
  await page.goto("/?document=last-stop-exchange");
  await page.getByLabel("Filter by stage").selectOption("1 — The First System");
  await expect(page.locator(".document-link").filter({ hasText: "Last Stop Exchange" })).toBeVisible();
  await expect(page.locator(".document-link").filter({ hasText: "Fuel for the Freezing" })).toBeVisible();
  await expect(page.locator(".document-link").filter({ hasText: "Patchwork Yard" })).toHaveCount(0);
  await page.getByRole("link", { name: "On Vector", exact: true }).last().click();
  await expect(page.locator(".encounter-content h1")).toHaveText("On Vector");
  await page.getByRole("link", { name: "Patchwork Yard", exact: true }).last().click();
  await expect(page.locator(".encounter-content h1")).toHaveText("Patchwork Yard");

  await page.getByLabel("Filter by stage").selectOption("2 — Khepri-Null");
  await page.getByPlaceholder("Search encounters").fill("spin");
  await expect(page.locator(".document-link").filter({ hasText: "Spin Cycle" })).toBeVisible();
  await page.getByPlaceholder("Search encounters").fill("no-such-encounter");
  await expect(page.getByText("No encounters match these filters.")).toBeVisible();
});

test("sorts the sidebar by stage or title", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Sort encounters").selectOption("stage");
  const labels = await page.locator(".sidebar section").first().locator(".document-link small").allTextContents();
  const firstStage2 = labels.findIndex((label) => label.startsWith("2 —"));
  const firstStage3 = labels.findIndex((label) => label.startsWith("3 —"));
  expect(firstStage2).toBeGreaterThan(0);
  expect(firstStage3).toBeGreaterThan(firstStage2);
  await page.getByLabel("Sort encounters").selectOption("title");
  const titles = await page.locator(".sidebar section").first().locator(".document-link strong").allTextContents();
  expect(titles).toEqual([...titles].sort((a, b) => a.localeCompare(b)));
});
