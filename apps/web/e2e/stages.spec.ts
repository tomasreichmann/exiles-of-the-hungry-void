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

test("groups the sidebar by stage with titles sorted within each group", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".stage-heading").first()).toBeVisible();
  await expect(page.getByLabel("Sort encounters")).toHaveCount(0);
  const stages = await page.locator(".stage-heading").allTextContents();
  expect(stages).toEqual([...stages].sort((a, b) => a.localeCompare(b, undefined, { numeric: true })));
  for (const group of await page.locator(".document-stage-group").all()) {
    const titles = await group.locator(".document-link strong").allTextContents();
    expect(titles).toEqual([...titles].sort((a, b) => a.localeCompare(b)));
  }
  const encounter = page.locator(".document-link").filter({ hasText: "Last Stop Exchange" });
  await expect(encounter.locator(".document-size")).toHaveText("M");
  await expect(encounter).toHaveAttribute("title", /25.*35 minutes/);
  await expect(encounter).not.toContainText("minutes");
});
