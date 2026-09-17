import { expect, test } from "@playwright/test";

test("loads the outline without a browser exception", async ({ page }) => {
  const errors: Error[] = [];
  page.on("pageerror", (error) => errors.push(error));

  await page.goto("/");
  await expect(page.getByRole("navigation", { name: "On this page" })).toBeVisible();

  expect(errors).toEqual([]);
});

test("keeps controls visible and navigates unique outline destinations", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  await expect(page.getByRole("navigation", { name: "On this page" })).toBeVisible();
  await page.getByRole("link", { name: "Duplicate heading", exact: true }).nth(1).click();
  await expect(page.locator(".encounter-content h2").nth(1)).toBeInViewport();
  await page.evaluate(() => {
    window.scrollTo(0, document.body.scrollHeight);
    window.dispatchEvent(new Event("scroll"));
  });
  for (const label of ["Run", "Edit", "Source", "Save"]) {
    await expect(page.getByRole("button", { name: label })).toBeInViewport();
  }
  await expect(page.getByRole("link", { name: "Resolution" })).toBeInViewport();
  await expect(page.getByRole("link", { name: "Resolution" })).toHaveAttribute("aria-current", "location");
});

test("uses the outline to locate a source heading without changing the draft", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Source" }).click();
  const source = page.getByRole("textbox", { name: "Markdown source" });
  await page.getByRole("link", { name: "Formatted subheading" }).click();
  await expect(source).toBeFocused();
  await expect(source).toHaveJSProperty("selectionStart", await source.evaluate((node) => (node as HTMLTextAreaElement).value.indexOf("### Formatted")));
  await expect(page.getByRole("button", { name: "Save" })).toBeDisabled();
});
