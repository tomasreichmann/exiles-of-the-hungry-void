import { expect, test } from "@playwright/test";

test("loads the outline without a browser exception", async ({ page }) => {
  const errors: Error[] = [];
  page.on("pageerror", (error) => errors.push(error));

  await page.goto("/");
  await expect(page.getByRole("navigation", { name: "On this page" })).toBeVisible();
  await expect(page.locator(".outline-rail")).toHaveCount(0);

  expect(errors).toEqual([]);
});

test("keeps the outline in the left sidebar and toggles its links", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 600 });
  await page.goto("/");

  const sidebar = page.locator("#adventure-sidebar");
  const outline = page.getByRole("navigation", { name: "On this page" });
  await expect(outline).toBeVisible();
  await expect(outline.evaluate((node) => node.getBoundingClientRect().left)).resolves.toBeLessThan(
    await page.locator(".workspace").evaluate((node) => node.getBoundingClientRect().left),
  );

  const toggle = page.getByRole("button", { name: "On this page" });
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(outline.locator(".outline-list")).toBeHidden();
  await toggle.click();
  await expect(outline.getByRole("link", { name: "Resolution" })).toBeVisible();
  await expect(sidebar.locator("nav[aria-label='Adventure documents']")).toBeVisible();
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

test("retains an unsaved source draft while navigation is disclosed or switched", async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 700 });
  await page.goto("/");
  await page.getByRole("button", { name: "Source" }).click();
  const source = page.getByRole("textbox", { name: "Markdown source" });
  await source.fill(`${await source.inputValue()}\nDraft remains open.`);
  await page.getByRole("tab", { name: "On this page" }).click();
  await page.getByRole("tab", { name: "Encounters" }).click();
  await expect(source).toHaveValue(/Draft remains open\./);
  await expect(page.getByRole("button", { name: "Save" })).toBeEnabled();
});
