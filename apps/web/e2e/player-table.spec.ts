import { expect, test } from "@playwright/test";

test("combined Worker serves clean document links and preserves JSON errors", async ({ page, request }) => {
  for (const path of ["/documents/carl-day", "/ui/documents/carl-day/"]) {
    const response = await request.get(path);
    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toContain("text/html");
    await page.goto(path);
    await expect(page).toHaveURL(/\/documents\/carl-day$/);
    await expect(page.locator(".encounter-content h1")).toHaveText("Carl Day");
  }
  const missingRoom = await request.get("/api/rooms/invalid");
  expect(missingRoom.status()).toBe(400);
  expect(missingRoom.headers()["content-type"]).toContain("application/json");
  expect((await request.get("/ui/assets/missing.js")).status()).toBe(404);
});

test("lobby and room support two browsers, card actions, accessible controls and persistent state", async ({ page, browser, request }) => {
  await page.goto("/player-table");
  await expect(page.getByRole("heading", { name: "Player table", exact: true })).toBeVisible();
  await page.getByLabel("Room name", { exact: true }).fill("Friday crew");
  await page.getByLabel("Initial players").selectOption("1");
  await page.getByRole("button", { name: "Create room", exact: true }).click();
  await expect(page).toHaveURL(/\/player-table\/rooms\/[\w-]+$/);
  const roomUrl = page.url(); const roomId = roomUrl.split("/").at(-1);
  const otherContext = await browser.newContext(); const other = await otherContext.newPage();
  try {
    await other.goto(roomUrl);
    const player = page.getByRole("region", { name: "Player 1", exact: true });
    await expect(player.getByRole("button", { name: "Play selected" })).toBeDisabled();
    await player.getByRole("button", { name: "Draw one card" }).click();
    await expect(player.locator(".hand-card")).toHaveCount(1);
    await expect(other.locator(".hand-card")).toHaveCount(1, { timeout: 10_000 });
    await player.locator(".hand-card").first().focus(); await page.keyboard.press("Space");
    await expect(player.locator(".hand-card").first()).toHaveAttribute("aria-pressed", "true");
    await player.getByRole("button", { name: "Play selected" }).click();
    await expect(player.locator(".hand-card")).toHaveCount(0);
    await expect(player.getByText("Discard / 1", { exact: true })).toBeVisible();
    await player.getByRole("button", { name: "Shuffle discard + deck" }).click();
    await expect(player.getByText("Draw deck / 12", { exact: true })).toBeVisible();
    await player.getByLabel("Add owned card").selectOption("outcome:success");
    await player.getByRole("button", { name: "Add card", exact: true }).click();
    await expect(player.getByRole("button", { name: "Remove Success" })).toHaveCount(1);
    await player.getByRole("button", { name: "Add card", exact: true }).click();
    await expect(player.getByRole("button", { name: "Remove Success" })).toHaveCount(2);
    await player.getByRole("button", { name: "Remove Success" }).first().click();
    await expect(player.getByRole("button", { name: "Remove Success" })).toHaveCount(1);
    for (const size of ["Small", "Medium", "Large"]) {
      await page.getByRole("button", { name: `${size} cards`, exact: true }).click();
      await expect(page.locator(".room-table")).toHaveAttribute("data-card-size", size.toLowerCase());
    }
    await page.getByRole("button", { name: "4 players", exact: true }).click();
    await expect(page.locator(".player-panel")).toHaveCount(4);
    await page.getByRole("button", { name: "1 player", exact: true }).click();
    await expect(page.getByRole("alertdialog")).toContainText("Player 2, Player 3, Player 4");
    await page.getByRole("button", { name: "Cancel", exact: true }).click();
    await expect(page.locator(".player-panel")).toHaveCount(4);
    await page.getByRole("button", { name: "1 player", exact: true }).click();
    await page.getByRole("button", { name: "Remove players", exact: true }).click();
    await expect(page.locator(".player-panel")).toHaveCount(1);
    await player.getByRole("button", { name: "Draw one card" }).click();
    await expect(player.locator(".hand-card")).toHaveCount(1);
    const snapshot = await (await request.get(`/api/rooms/${roomId}`)).json();
    expect(snapshot.players[0].hand[0].instanceId).toBe(await player.locator(".hand-card").getAttribute("data-instance-id"));
    expect(snapshot.players[0].ownedCards).toHaveLength(1); expect(snapshot.players[0].discard).toHaveLength(0);
    await page.evaluate(() => { localStorage.clear(); sessionStorage.clear(); }); await page.reload();
    await expect(page.locator(".hand-card")).toHaveCount(1);
    await expect(page.getByRole("button", { name: "Remove Success" })).toHaveCount(1);
    await page.setViewportSize({ width: 390, height: 844 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    await expect(page.getByRole("button", { name: "Draw one card" })).toBeVisible();
    await page.getByRole("link", { name: "Back to lobby" }).click();
    await page.getByRole("button", { name: "Delete Friday crew", exact: true }).click();
    await expect(page.getByRole("alertdialog")).toContainText("Friday crew");
    await page.getByRole("button", { name: "Delete room", exact: true }).click();
    await expect(other.getByRole("heading", { name: "Room deleted or not found" })).toBeVisible({ timeout: 10_000 });
  } finally { await otherContext.close(); }
});

test("package cards, compositions and custom stunts load artwork and fonts at every size", async ({ page, request }) => {
  const catalog = await (await request.get("/data/cards.json")).json();
  let room = await (await request.post("/api/rooms", { data: { name: "Artwork crew", playerCount: 2 } })).json();
  const failures: string[] = []; const errors: string[] = [];
  page.on("response", response => { if (response.status() >= 400) failures.push(response.url()); });
  page.on("pageerror", error => errors.push(error.message));
  await page.goto(room.urls.ui.replace(new URL(room.urls.ui).origin, ""));
  const player = page.locator(".player-panel").first();
  const find = (family: string) => catalog.cards.find((c: { family: string }) => c.family === family);
  for (const family of ["outcome", "stunt", "asset-base", "actor-base", "exiles-stunt"]) {
    await player.getByLabel("Add owned card").selectOption(find(family).id);
    if (family === "asset-base") {
      await player.getByRole("button", { name: "Add card", exact: true }).click();
      await expect(player.locator(".owned-card")).toHaveCount(3);
      await player.getByLabel("Modifier", { exact: true }).selectOption(find("asset-modifier").id);
    }
    if (family === "actor-base") {
      await player.getByLabel("Role", { exact: true }).selectOption(find("actor-role").id);
      await player.getByLabel("Special", { exact: true }).selectOption(find("actor-special").id);
    }
    await player.getByRole("button", { name: "Add card", exact: true }).click();
    await expect(page.getByRole("status")).toHaveText("Saved · All changes synced");
  }
  await expect(player.locator(".owned-card")).toHaveCount(6);
  await player.getByRole("button", { name: "Draw one card" }).click();
  await expect(player.locator(".hand-card")).toHaveCount(1);
  const assets = await page.locator(".table-card svg image").evaluateAll(images => images.map(image => image.getAttribute("href")).filter((url): url is string => !!url));
  expect(assets.length).toBeGreaterThan(10);
  for (const path of new Set(assets)) expect((await request.get(path)).status(), path).toBe(200);
  await page.evaluate(() => document.fonts.ready);
  expect(await page.evaluate(() => document.fonts.check('700 16px "MightyDecksKalam"'))).toBe(true);
  expect(await page.evaluate(() => document.fonts.check('700 16px "MightyDecksShantell"'))).toBe(true);
  await page.getByRole("button", { name: "Small cards", exact: true }).click();
  await expect(player.locator(".owned-card").first()).toHaveCSS("width", "128px");
  await page.screenshot({ path: "../../.wrangler/player-table-desktop.png", fullPage: true });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole("button", { name: "Large cards", exact: true }).click();
  await expect(player.locator(".owned-card").first()).toHaveCSS("width", "288px");
  await expect(player.locator(".owned-card article").first()).toHaveCSS("width", "288px");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: "../../.wrangler/player-table-mobile.png", fullPage: true });
  room = await (await request.get(`/api/rooms/${room.id}`)).json();
  expect(room.players[0].ownedCards[3].modifierDefinitionId).toBe(find("asset-modifier").id);
  expect(room.players[0].ownedCards[4].roleDefinitionId).toBe(find("actor-role").id);
  expect(room.players[0].ownedCards[4].specialDefinitionId).toBe(find("actor-special").id);
  expect(failures).toEqual([]); expect(errors).toEqual([]);
});

test("pending clicks, conflicts and ambiguous network failures never replay a draw", async ({ page, request }) => {
  let room = await (await request.post("/api/rooms", { data: { name: "Racing crew", playerCount: 1 } })).json();
  const path = `/api/rooms/${room.id}`;
  await page.goto(`/player-table/rooms/${room.id}`);
  const draw = page.getByRole("button", { name: "Draw one card", exact: true });
  await expect(draw).toBeEnabled();
  let calls = 0; let release!: () => void;
  const gate = new Promise<void>(resolve => { release = resolve; });
  await page.route(`**${path}/actions`, async route => { calls++; const response = await route.fetch(); await gate; await route.fulfill({ response }); });
  await draw.evaluate((button: HTMLButtonElement) => { button.click(); button.click(); });
  await expect(draw).toBeDisabled(); await expect(page.getByRole("status")).toHaveText("Saving");
  expect(calls).toBe(1); release();
  await expect(page.locator(".hand-card")).toHaveCount(1); await page.unroute(`**${path}/actions`);
  await page.route(`**${path}/actions`, async route => {
    room = await (await request.get(path)).json();
    await request.post(`${path}/actions`, { data: { expectedRevision: room.revision, action: { type: "draw", playerId: room.players[0].id } } });
    await route.continue();
  }, { times: 1 });
  await draw.click();
  await expect(page.getByRole("alert")).toContainText("Your action was not applied");
  await expect(page.locator(".hand-card")).toHaveCount(2);
  await expect(draw).toBeEnabled();
  await page.route(`**${path}/actions`, async route => { await route.fetch(); await route.abort("connectionfailed"); }, { times: 1 });
  await draw.click();
  await expect(page.getByRole("alert")).toContainText("Save could not be confirmed");
  await expect(page.locator(".hand-card")).toHaveCount(3);
  await expect(draw).toBeEnabled();
  room = await (await request.get(path)).json(); expect(room.revision).toBe(4); expect(room.players[0].hand).toHaveLength(3);
});

test("polling preserves name drafts and valid selections, ignores old snapshots and isolates rooms", async ({ page, request }) => {
  let room = await (await request.post("/api/rooms", { data: { name: "Draft crew", playerCount: 1 } })).json();
  const second = await (await request.post("/api/rooms", { data: { name: "Other crew", playerCount: 1 } })).json();
  const path = `/api/rooms/${room.id}`;
  const command = async (action: unknown) => { room = await (await request.post(`${path}/actions`, { data: { expectedRevision: room.revision, action } })).json(); };
  await command({ type: "draw", playerId: room.players[0].id });
  await page.goto(`/player-table/rooms/${room.id}`);
  await page.getByLabel("Player name", { exact: true }).fill("Unsubmitted draft");
  await page.locator(".hand-card").click();
  await command({ type: "draw", playerId: room.players[0].id });
  await expect(page.locator(".hand-card")).toHaveCount(2, { timeout: 10_000 });
  await expect(page.getByLabel("Player name", { exact: true })).toHaveValue("Unsubmitted draft");
  await expect(page.locator('.hand-card[aria-pressed="true"]')).toHaveCount(1);
  await command({ type: "play", playerId: room.players[0].id, instanceIds: [room.players[0].hand[0].instanceId] });
  await expect(page.locator('.hand-card[aria-pressed="true"]')).toHaveCount(0, { timeout: 10_000 });
  let release!: () => void; let readStarted!: () => void;
  const gate = new Promise<void>(resolve => { release = resolve; }); const started = new Promise<void>(resolve => { readStarted = resolve; });
  await page.route(`**${path}`, async route => { const response = await route.fetch(); readStarted(); await gate; await route.fulfill({ response }); }, { times: 1 });
  await page.evaluate(() => window.dispatchEvent(new Event("focus"))); await started;
  await page.getByRole("button", { name: "Draw one card" }).click();
  await expect(page.locator(".hand-card")).toHaveCount(2); release();
  await expect(page.getByLabel("Player name", { exact: true })).toHaveValue("Unsubmitted draft");
  await page.getByRole("button", { name: "Save name" }).click();
  await expect(page.getByText("Unsaved name", { exact: true })).toHaveCount(0);
  await page.reload(); await expect(page.getByLabel("Player name", { exact: true })).toHaveValue("Unsubmitted draft");
  const untouched = await (await request.get(`/api/rooms/${second.id}`)).json(); expect(untouched.revision).toBe(1); expect(untouched.players[0].hand).toEqual([]);
  await page.getByRole("link", { name: "Back to lobby" }).click();
  await expect(page.getByRole("heading", { name: "Player table", exact: true })).toBeVisible();
  await page.goBack(); await expect(page.locator(".hand-card")).toHaveCount(2);
});

test("slow successful reads are not starved by polling", async ({ page, request }) => {
  const room = await (await request.post("/api/rooms", { data: { name: "Slow crew", playerCount: 1 } })).json();
  let reads = 0;
  await page.route(`**/api/rooms/${room.id}`, async route => { reads++; const response = await route.fetch(); await new Promise(resolve => setTimeout(resolve, 3600)); await route.fulfill({ response }); });
  await page.goto(`/player-table/rooms/${room.id}`);
  await expect(page.getByRole("button", { name: "Draw one card" })).toBeEnabled({ timeout: 9000 });
  expect(reads).toBe(1);
});

test("leaving a pending create keeps the chosen room and draft", async ({ page, request }) => {
  const existing = await (await request.post("/api/rooms", { data: { name: "Chosen crew", playerCount: 1 } })).json();
  await page.goto("/player-table");
  await expect(page.getByRole("link", { name: "Chosen crew", exact: true })).toBeVisible();
  let release!: () => void; let started!: () => void;
  const gate = new Promise<void>(resolve => { release = resolve; }); const creating = new Promise<void>(resolve => { started = resolve; });
  await page.route("**/api/rooms", async route => { const response = await route.fetch(); started(); await gate; await route.fulfill({ response }); }, { times: 1 });
  await page.getByLabel("Room name", { exact: true }).fill("Delayed creation");
  await page.getByRole("button", { name: "Create room", exact: true }).click(); await creating;
  await page.getByRole("link", { name: "Chosen crew", exact: true }).click();
  await page.getByLabel("Player name", { exact: true }).fill("Keep this draft");
  const completed = page.waitForResponse(response => response.request().method() === "POST" && new URL(response.url()).pathname === "/api/rooms");
  release(); await completed;
  await expect(page).toHaveURL(new RegExp(existing.id));
  await expect(page.getByLabel("Player name", { exact: true })).toHaveValue("Keep this draft");
});

test("all-in-hand blocks drawing until selected cards can be recycled", async ({ page, request }) => {
  let room = await (await request.post("/api/rooms", { data: { name: "Full hand", playerCount: 1 } })).json();
  for (let i = 0; i < 11; i++) room = await (await request.post(`/api/rooms/${room.id}/actions`, { data: { expectedRevision: room.revision, action: { type: "draw", playerId: room.players[0].id } } })).json();
  await page.goto(`/player-table/rooms/${room.id}`);
  await page.getByRole("button", { name: "Draw one card" }).click();
  await expect(page.locator(".hand-card")).toHaveCount(12);
  await expect(page.getByRole("button", { name: "Draw one card" })).toBeDisabled();
  await expect(page.getByRole("button", { name: "Shuffle discard + deck" })).toBeDisabled();
  await expect(page.getByText("All 12 cards are in hand. Play cards before drawing or shuffling.")).toBeVisible();
  const card = page.locator(".hand-card").first(); const id = await card.getAttribute("data-instance-id");
  await card.click(); await page.getByRole("button", { name: "Play selected" }).click();
  await expect(page.locator(".hand-card")).toHaveCount(11);
  await page.getByRole("button", { name: "Draw one card" }).click();
  await expect(page.locator(".hand-card")).toHaveCount(12);
  await expect(page.locator(`.hand-card[data-instance-id="${id}"]`)).toHaveCount(1);
  await expect(page.getByText("Discard / 0", { exact: true })).toBeVisible();
});

test("Vite serves the root table route and proxies room writes to the same local D1", async ({ page, request }) => {
  const catalog = await (await request.get("/data/cards.json")).json();
  // This suite has no document server; supply only its read-only card catalog.
  await page.route("**/api/cards", route => route.fulfill({ json: catalog }));
  const response = await page.goto("http://127.0.0.1:43178/player-table");
  expect(response!.status()).toBe(200);
  await page.getByLabel("Room name", { exact: true }).fill("Vite crew");
  await page.getByRole("button", { name: "Create room", exact: true }).click();
  await expect(page).toHaveURL(/127\.0\.0\.1:43178\/player-table\/rooms\//);
  const roomId = page.url().split("/").at(-1);
  const player = page.locator(".player-panel").first();
  await player.getByRole("button", { name: "Draw one card" }).click();
  await expect(player.locator(".hand-card")).toHaveCount(1);
  const snapshot = await (await request.get(`/api/rooms/${roomId}`)).json();
  expect(snapshot.players[0].hand).toHaveLength(1);
});

test("the /ui/player-table alias opens the table instead of the document editor", async ({ page, request }) => {
  await page.goto("http://127.0.0.1:43178/ui/player-table");
  await expect(page.getByRole("heading", { name: "Player table", exact: true })).toBeVisible();
  await expect(page).toHaveURL("http://127.0.0.1:43178/player-table");
  const room = await (await request.post("/api/rooms", { data: { name: "Alias crew", playerCount: 1 } })).json();
  await page.goto(`/ui/player-table/rooms/${room.id}`);
  await expect(page.getByRole("heading", { name: "Alias crew", exact: true })).toBeVisible();
  await expect(page).toHaveURL(new RegExp(`/player-table/rooms/${room.id}$`));
});
