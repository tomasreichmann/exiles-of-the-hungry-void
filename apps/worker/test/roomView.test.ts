import assert from "node:assert/strict";
import test from "node:test";
import { roomViewSchema } from "@exiles/spec";
import { fixture, catalog } from "./fixture.js";

test("public JSON is complete and interpretable without exposing draw order", async t => {
  const f = await fixture(); t.after(() => f.mf.dispose());
  let room = await f.create();
  const path = `/api/rooms/${room.id}`;
  const command = async (action: unknown) => {
    const response = await f.request(`${path}/actions`, "POST", { expectedRevision: room.revision, action });
    assert.equal(response.status, 200);
    room = roomViewSchema.parse(await response.json());
  };
  const playerId = room.players[0].id;
  await command({ type: "draw", playerId });
  await command({ type: "draw", playerId });
  await command({ type: "play", playerId, instanceIds: [room.players[0].hand[0].instanceId] });
  const custom = catalog.cards.find(c => c.family === "exiles-stunt")!;
  await command({ type: "addOwnedCard", playerId, card: { definitionId: custom.id } });
  const response = await f.request(path); // No cookies, Origin, or Referer.
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("cache-control"), "no-store");
  assert.equal(response.headers.get("content-type"), "application/json; charset=utf-8");
  assert.equal(response.headers.get("location"), null);
  const snapshot = roomViewSchema.parse(await response.json());
  assert.deepEqual(snapshot, room);
  assert.equal(snapshot.urls.data, `https://table.example${path}`);
  assert.equal(snapshot.urls.ui, `https://table.example/player-table/rooms/${room.id}`);
  assert.equal(snapshot.players[0].drawDeck.count, 10);
  assert.equal(snapshot.players[0].hand.length, 1);
  assert.equal(snapshot.players[0].discard.length, 1);
  assert.deepEqual(Object.keys(snapshot.players[0].drawDeck).sort(), ["count", "countsBySlug"]);
  for (const slug of ["special-action", "success", "partial-success", "fumble", "chaos"]) assert.ok(snapshot.cardDefinitions[`outcome:${slug}`].description);
  assert.equal(snapshot.cardDefinitions[custom.id].description, custom.description);
  assert.equal(Object.keys(snapshot.cardDefinitions).length, 6);
});
