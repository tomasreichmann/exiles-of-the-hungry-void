import { expect, test } from "@playwright/test";

test("browses an encounter and renders embedded cards", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByRole("heading", { name: "Exiles of the Hungry Void" })).toBeVisible();
  await page.getByRole("button", { name: /The Damaged Relay/i }).click();
  await expect(page.getByText("The Damaged Relay", { exact: true }).first()).toBeVisible();
  await page.getByRole("button", { name: "Source" }).click();
  await expect(page.getByRole("textbox", { name: "Markdown source" })).toContainText("# The Damaged Relay");
  await page.getByRole("button", { name: "Run" }).click();
  await expect(page.locator(".encounter-content h1")).toHaveText("The Damaged Relay");
  const packageCard = page.locator(".game-card .package-card-images img").first();
  await expect(packageCard).toBeVisible();
  await expect(packageCard).toHaveAttribute("src", /\/mighty-decks\/generated\/png\/en\//);
  await expect(page.getByLabel("Jump to heading")).toBeVisible();

  await page.getByRole("button", { name: "Edit" }).click();
  const editor = page.getByRole("textbox", { name: "editable markdown" });
  await expect(editor).toBeVisible();
  await expect(page.getByLabel("Insert card")).toBeVisible();

  const properties = page.locator(".card-properties").first();
  await expect(properties).toBeVisible();
  await properties.locator("summary").click();
  await properties.getByLabel("Card title").fill("Browser-only card title");
  await page.getByLabel("Insert card").selectOption("counter:danger");
  await page.getByRole("button", { name: "Add card" }).click();
  await page.getByRole("button", { name: "Source" }).click();
  await expect(page.getByRole("textbox", { name: "Markdown source" })).toContainText('title="Browser-only card title"');
  await expect(page.getByRole("textbox", { name: "Markdown source" })).toContainText('<GameCard type="CounterCard" slug="danger" />');
});
