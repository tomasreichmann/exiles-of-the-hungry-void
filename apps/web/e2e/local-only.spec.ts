import { expect, test } from "@playwright/test";

test("uses only loopback requests while reading an encounter", async ({ page }) => {
  const externalRequests: string[] = [];
  page.on("request", (request) => {
    const url = new URL(request.url());
    if (url.hostname !== "127.0.0.1" && url.hostname !== "localhost") externalRequests.push(request.url());
  });
  await page.goto("/?document=the-damaged-relay");
  await expect(page.locator(".game-card").first()).toBeVisible();
  await page.getByRole("button", { name: "Edit" }).click();
  await expect(page.getByLabel("Insert card")).toBeVisible();
  expect(externalRequests).toEqual([]);
});

test("keeps an intentional missing image path and prompt recoverable in Source mode", async ({ page }) => {
  await page.goto("/?document=the-damaged-relay");
  await page.getByRole("button", { name: "Source" }).click();
  await expect(page.getByRole("textbox", { name: "Markdown source" })).toContainText("damaged_utility_drone.png");
  await expect(page.getByRole("textbox", { name: "Markdown source" })).toContainText("compact battered utility maintenance drone");
});
