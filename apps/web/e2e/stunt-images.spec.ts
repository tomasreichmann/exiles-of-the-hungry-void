import { expect, test } from "@playwright/test";

const stunts = ["powerfulRhetoric", "readEmotions", "forger", "tinkerer", "senseDanger"];

for (const mode of ["Run", "Edit"]) {
  test(`loads Lost Shuttle Rescue stunt artwork in ${mode} mode`, async ({ page }) => {
    const failedImages: string[] = [];
    page.on("response", (response) => {
      if (response.status() >= 400 && response.url().includes("/mighty-decks/generated/png/")) failedImages.push(response.url());
    });
    await page.goto("/documents/lost-shuttle-rescue");
    if (mode === "Edit") await page.getByRole("button", { name: "Edit" }).click();

    const row = page.locator(".card-row").first();
    await expect(row.locator(".game-card-item")).toHaveCount(stunts.length);
    const positions = await row.locator(".game-card-item").evaluateAll((items) =>
      items.slice(0, 2).map((item) => ({
        left: Math.round(item.getBoundingClientRect().left),
        top: Math.round(item.getBoundingClientRect().top),
      })),
    );
    expect(positions[0]?.top).toBe(positions[1]?.top);
    expect(positions[1]?.left).toBeGreaterThan(positions[0]?.left ?? 0);

    for (const slug of stunts) {
      const image = page.locator(`img[src="/mighty-decks/generated/png/en/stunt/${slug}/full/1024.png"]`);
      await expect(image).toHaveCount(1);
      await expect(image).toBeVisible();
      await expect.poll(() => image.evaluate((element: HTMLImageElement) => element.complete && element.naturalWidth > 0)).toBe(true);
    }
    await expect(page.locator(".game-card__fallback")).toHaveCount(0);
    expect(failedImages).toEqual([]);
  });
}
