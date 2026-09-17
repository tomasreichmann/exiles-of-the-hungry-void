import { expect, test } from "@playwright/test";

test("offers save, discard, and cancel before navigating from a draft", async ({ page }) => {
  await page.goto("/?document=the-damaged-relay");
  await expect(page.locator(".document-link").first()).toBeVisible();
  await page.getByRole("button", { name: "Source" }).click();
  const source = page.getByRole("textbox", { name: "Markdown source" });
  await source.fill(`${await source.inputValue()}\nunsaved table note`);
  const destination = page.locator(".document-link").filter({ hasText: "Carl’s Very Convenient Emergency" });
  await expect(destination).toHaveCount(1);
  await destination.click();
  const dialog = page.getByRole("dialog", { name: "Unsaved changes" });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("button", { name: "Save changes" })).toBeVisible();
  await dialog.getByRole("button", { name: "Cancel" }).click();
  await expect(source).toContainText("unsaved table note");
  await destination.click();
  await dialog.getByRole("button", { name: "Discard changes" }).click();
  await expect(page.getByText("Carl’s Very Convenient Emergency", { exact: true }).first()).toBeVisible();
});
