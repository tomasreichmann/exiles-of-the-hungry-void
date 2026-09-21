import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import test from "node:test";
import { fixture, catalog } from "./fixture.js";
import { mkdtemp, realpath, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, dirname, basename } from "node:path";

test("create/list/get/actions/delete operate on isolated D1 rooms", async t => {
  const f = await fixture(); t.after(() => f.mf.dispose());
  const response = await f.request("/api/rooms", "POST", { name: " Friday ", playerCount: 1 });
  assert.equal(response.status, 201);
  const a: any = await response.json();
  assert.equal(response.headers.get("Location"), `/api/rooms/${a.id}`);
  assert.equal(a.name, "Friday");
  const b = await f.create("Saturday", 4);
  assert.notEqual(a.id, b.id);
  const list: any = await (await f.request("/api/rooms?limit=1")).json();
  assert.equal(list.rooms.length, 1); assert.ok(list.nextCursor);
  const next: any = await (await f.request(`/api/rooms?limit=1&cursor=${encodeURIComponent(list.nextCursor)}`)).json();
  assert.equal(next.rooms.length, 1); assert.notEqual(next.rooms[0].id, list.rooms[0].id); assert.equal(next.nextCursor, null);
  const draw: any = await (await f.request(`/api/rooms/${a.id}/actions`, "POST", { expectedRevision: 1, action: { type: "draw", playerId: a.players[0].id } })).json();
  assert.equal(draw.revision, 2); assert.equal(draw.players[0].hand.length, 1);
  const unchanged: any = await (await f.request(`/api/rooms/${b.id}`)).json();
  assert.equal(unchanged.revision, 1); assert.equal(unchanged.players[0].hand.length, 0);
  assert.equal((await f.request(`/api/rooms/${a.id}`, "DELETE", { expectedRevision: 1 })).status, 409);
  assert.equal((await f.request(`/api/rooms/${a.id}`, "DELETE", { expectedRevision: 2 })).status, 204);
  assert.equal((await f.request(`/api/rooms/${a.id}`)).status, 404);
});
test("actual SQLite conditional writes allow exactly one concurrent draw and reject replay", async t => {
  const f = await fixture(); t.after(() => f.mf.dispose());
  const room = await f.create();
  const command = { expectedRevision: 1, action: { type: "draw", playerId: room.players[0].id } };
  const responses = await Promise.all([f.request(`/api/rooms/${room.id}/actions`, "POST", command), f.request(`/api/rooms/${room.id}/actions`, "POST", command)]);
  assert.deepEqual(responses.map(r => r.status).sort(), [200, 409]);
  assert.equal((await f.request(`/api/rooms/${room.id}/actions`, "POST", command)).status, 409);
  const fresh: any = await (await f.request(`/api/rooms/${room.id}`)).json();
  assert.equal(fresh.revision, 2); assert.equal(fresh.players[0].hand.length, 1); assert.equal(fresh.players[0].drawDeck.count, 11);
  const row = await f.db.prepare("SELECT state_json FROM rooms WHERE id = ?").bind(room.id).first<{ state_json: string }>();
  const p = JSON.parse(row!.state_json).players[0];
  assert.equal(new Set([...p.drawDeck, ...p.hand, ...p.discard].map(c => c.instanceId)).size, 12);
  const deletes = await Promise.all([f.request(`/api/rooms/${room.id}`, "DELETE", { expectedRevision: 2 }), f.request(`/api/rooms/${room.id}/actions`, "POST", { ...command, expectedRevision: 2 })]);
  assert.equal(deletes.filter(r => r.status === 200 || r.status === 204).length, 1);
  assert.ok(deletes.some(r => [404, 409].includes(r.status)));
});
test("validation, bounded bodies, origin checks and JSON errors", async t => {
  const f = await fixture(); t.after(() => f.mf.dispose());
  const room = await f.create();
  const cases: [string, string, unknown, number][] = [
    ["/api/rooms", "POST", { name: " ", playerCount: 1 }, 400],
    ["/api/rooms", "POST", { name: "Crew", playerCount: 5 }, 400],
    ["/api/rooms", "POST", { name: "x".repeat(17000), playerCount: 1 }, 413],
    ["/api/rooms/bad", "GET", undefined, 400],
    [`/api/rooms/${randomUUID()}`, "GET", undefined, 404],
    ["/api/rooms?limit=0", "GET", undefined, 400],
    ["/api/rooms?cursor=bad", "GET", undefined, 400],
    [`/api/rooms/${room.id}/actions`, "POST", { expectedRevision: 1, action: { type: "addOwnedCard", playerId: room.players[0].id, card: { definitionId: "missing:card" } } }, 400],
    [`/api/rooms/${room.id}/actions`, "POST", { expectedRevision: 1, action: { type: "draw", playerId: randomUUID() } }, 400],
    ["/api/rooms/extra/unknown", "GET", undefined, 404],
    ["/api/rooms", "PUT", {}, 405],
  ];
  for (const [path, method, body, status] of cases) {
    const response = await f.request(path, method, body);
    assert.equal(response.status, status, path);
    assert.equal(response.headers.get("content-type"), "application/json; charset=utf-8");
    assert.equal(response.headers.get("cache-control"), "no-store");
    assert.ok((await response.json() as any).error.code);
  }
  assert.equal((await f.request("/api/rooms", "POST", { name: "Crew", playerCount: 1 }, { Origin: "https://other.example" })).status, 400);
  assert.equal((await f.request("/api/rooms", "POST", { name: "Crew", playerCount: 1 }, { Origin: "https://table.example" })).status, 201);
  const malformed = await f.mf.dispatchFetch("https://table.example/api/rooms", { method: "POST", body: "{", headers: { "content-type": "application/json" } });
  assert.equal(malformed.status, 400);
});
test("missing saved definitions survive catalog upgrades and unavailable D1 is sanitized", async t => {
  const f = await fixture(); t.after(() => f.mf.dispose());
  const room = await f.create();
  const row = await f.db.prepare("SELECT state_json FROM rooms WHERE id = ?").bind(room.id).first<{ state_json: string }>();
  const state = JSON.parse(row!.state_json);
  state.players[0].ownedCards.push({ instanceId: randomUUID(), definitionId: "removed:card" });
  await f.db.prepare("UPDATE rooms SET state_json = ? WHERE id = ?").bind(JSON.stringify(state), room.id).run();
  const response: any = await (await f.request(`/api/rooms/${room.id}`)).json();
  assert.equal(response.cardDefinitions["removed:card"].unresolved, true);
  assert.equal(response.players[0].ownedCards.length, 1);
  assert.equal(response.cardContentVersion, catalog.contentVersion);
  await f.db.exec("DROP TABLE rooms");
  const failed = await f.request("/api/rooms");
  assert.equal(failed.status, 503);
  const text = await failed.text(); assert.doesNotMatch(text, /SELECT|sqlite|stack|no such table/i);
});

test("D1 survives a stopped Worker and redeployment with a changed catalog", async () => {
  const temporary = await mkdtemp(join(tmpdir(), "exiles-room-restart-"));
  let running: Awaited<ReturnType<typeof fixture>> | undefined;
  try {
    running = await fixture({ persistTo: temporary });
    const room = await running.create("Persistent crew", 1);
    const command = { expectedRevision: 1, action: { type: "draw", playerId: room.players[0].id } };
    const saved = await (await running.request(`/api/rooms/${room.id}/actions`, "POST", command)).json();
    await running.mf.dispose(); running = undefined;
    running = await fixture({ persistTo: temporary, migrate: false, currentCatalog: { ...catalog, contentVersion: "upgraded", cards: catalog.cards.filter(c => c.family !== "outcome") } });
    const restored: any = await (await running.request(`/api/rooms/${room.id}`)).json();
    assert.equal(restored.revision, 2); assert.deepEqual(restored.players, (saved as any).players);
    assert.equal(restored.cardContentVersion, "upgraded");
    assert.equal(restored.cardDefinitions[restored.players[0].hand[0].definitionId].unresolved, true);
  } finally {
    await running?.mf.dispose();
    const resolved = await realpath(temporary);
    if (dirname(resolved).toLowerCase() !== (await realpath(tmpdir())).toLowerCase() || !basename(resolved).startsWith("exiles-room-restart-")) throw new Error("Invalid temporary directory");
    await rm(resolved, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
  }
});

test("invalid composition, malformed saved state and oversized aggregates cannot be saved", async t => {
  const f = await fixture(); t.after(() => f.mf.dispose());
  const room = await f.create("Limits", 4);
  const action = (card: unknown) => f.request(`/api/rooms/${room.id}/actions`, "POST", { expectedRevision: 1, action: { type: "addOwnedCard", playerId: room.players[0].id, card } });
  const asset = catalog.cards.find(c => c.family === "asset-base")!;
  const role = catalog.cards.find(c => c.family === "actor-role")!;
  assert.equal((await action({ definitionId: asset.id, roleDefinitionId: role.id })).status, 400);
  assert.equal((await action({ definitionId: "stunt:dontGiveUp" })).status, 200);
  const row = await f.db.prepare("SELECT state_json FROM rooms WHERE id = ?").bind(room.id).first<{ state_json: string }>();
  const state = JSON.parse(row!.state_json);
  for (const player of state.players) player.ownedCards = Array.from({ length: 100 }, () => ({ instanceId: randomUUID(), definitionId: "x".repeat(160), modifierDefinitionId: "m".repeat(160), roleDefinitionId: "r".repeat(160), specialDefinitionId: "s".repeat(160) }));
  await f.db.prepare("UPDATE rooms SET state_json = ? WHERE id = ?").bind(JSON.stringify(state), room.id).run();
  assert.equal((await f.request(`/api/rooms/${room.id}/actions`, "POST", { expectedRevision: 2, action: { type: "setCardSize", cardSize: "large" } })).status, 413);
  state.players[0].drawDeck.pop();
  await f.db.prepare("UPDATE rooms SET state_json = ? WHERE id = ?").bind(JSON.stringify(state), room.id).run();
  assert.equal((await f.request(`/api/rooms/${room.id}`)).status, 503);
});
