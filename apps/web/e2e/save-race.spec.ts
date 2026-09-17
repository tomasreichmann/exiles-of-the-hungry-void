import { expect, test } from "@playwright/test";

test("keeps edits made while an explicit save is in flight", async ({ page }) => {
  await page.goto("/?document=the-damaged-relay");
  await expect(page.locator(".document-link").first()).toBeVisible();
  await page.getByRole("button", { name: "Source" }).click();
  const source = page.getByRole("textbox", { name: "Markdown source" });
  const original = await source.inputValue();

  await page.route("**/api/documents/the-damaged-relay", async (route) => {
    if (route.request().method() !== "PUT") return route.continue();
    await new Promise((resolve) => setTimeout(resolve, 250));
    await route.fulfill({ contentType: "application/json", body: JSON.stringify({
      source: `${original}\nfirst save`, version: "saved-version", summary: { id: "the-damaged-relay", title: "The Damaged Relay", kind: "encounter", size: "M", duration: "30–40 minutes", diagnostics: [] },
    }) });
  });

  await source.fill(`${original}\nfirst save`);
  await page.getByRole("button", { name: "Save" }).click();
  await source.fill(`${original}\nfirst save\nnewer local edit`);
  await expect(page.locator(".status")).toContainText("newer changes remain unsaved");
  await expect(source).toHaveValue(new RegExp("newer local edit"));
  await expect(page.getByRole("button", { name: "Save" })).toBeEnabled();
});
