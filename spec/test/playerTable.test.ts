import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import test from "node:test";
import * as spec from "../src/index.js";
import type { CardCatalog } from "../src/cards.js";

const composition = { "special-action": 1, success: 3, "partial-success": 3, fumble: 4, chaos: 1 };
const catalog: CardCatalog = { contentVersion: "test", diagnostics: [], cards: [
  ...Object.keys(composition).map(slug => ({ id: `outcome:${slug}`, slug, title: slug, family: "outcome", type: "OutcomeCard" as const, locale: "en" })),
  { id: "stunt:brave", slug: "brave", title: "Brave", family: "stunt", type: "StuntCard", locale: "en" },
] };
const deps = { id: randomUUID, shuffle: <T>(cards: T[]): T[] => [...cards].reverse() };
const make = (count = 2) => spec.createRoomState({ name: " Crew ", playerCount: count }, catalog, deps);
const act = (state: ReturnType<typeof make>, action: unknown) => spec.applyRoomAction(state, spec.roomActionSchema.parse(action), catalog, deps);

test("room contract is exported", () => assert.equal(typeof spec.createRoomState, "function"));
test("independent decks have exactly the standard multiset and globally unique instances", () => {
  const state = make();
  assert.equal(state.name, "Crew");
  const ids = state.players.flatMap(p => p.drawDeck.map(c => c.instanceId));
  assert.equal(new Set(ids).size, 24);
  for (const player of state.players) {
    assert.equal(player.hand.length, 0);
    assert.equal(player.discard.length, 0);
    for (const [slug, count] of Object.entries(composition)) assert.equal(player.drawDeck.filter(c => c.definitionId === `outcome:${slug}`).length, count);
  }
});
test("bounded names/counts, strict actions, and persisted invariants", () => {
  for (const count of [0, 5, 1.5]) assert.throws(() => make(count));
  for (const name of [" ", "x".repeat(81)]) assert.throws(() => spec.createRoomState({ name, playerCount: 1 }, catalog, deps));
  const state = make();
  state.players[0].drawDeck[1].instanceId = state.players[0].drawDeck[0].instanceId;
  assert.equal(spec.roomStateSchema.safeParse(state).success, false);
  assert.equal(spec.roomActionSchema.safeParse({ type: "draw", playerId: "bad" }).success, false);
  assert.equal(spec.roomActionSchema.safeParse({ type: "draw", playerId: randomUUID(), extra: true }).success, false);
  assert.throws(() => act(make(), { type: "renamePlayer", playerId: randomUUID(), name: "x".repeat(41) }));
});
test("draw/play select exact instances, reject repeated IDs, preserve the original state", () => {
  const original = make();
  const playerId = original.players[0].id;
  let state = act(original, { type: "draw", playerId });
  state = act(state, { type: "draw", playerId });
  assert.equal(original.players[0].hand.length, 0);
  assert.equal(state.players[0].hand.length, 2);
  const id = state.players[0].hand[0].instanceId;
  assert.throws(() => act(state, { type: "play", playerId, instanceIds: [id, id] }));
  assert.throws(() => act(state, { type: "play", playerId, instanceIds: [randomUUID()] }));
  state = act(state, { type: "play", playerId, instanceIds: [id] });
  assert.deepEqual(state.players[0].discard.map(c => c.instanceId), [id]);
  assert.equal(state.players[0].hand.length, 1);
  assert.equal(state.players[1].drawDeck.length, 12);
});
test("shuffle leaves hand alone, empty deck recycles, and all-in-hand cannot draw", () => {
  let state = make(1);
  const playerId = state.players[0].id;
  for (let i = 0; i < 12; i++) state = act(state, { type: "draw", playerId });
  assert.throws(() => act(state, { type: "draw", playerId }));
  assert.throws(() => act(state, { type: "shuffle", playerId }));
  const selected = state.players[0].hand.slice(0, 2).map(c => c.instanceId);
  state = act(state, { type: "play", playerId, instanceIds: selected });
  state = act(state, { type: "draw", playerId });
  assert.equal(state.players[0].hand.length, 11);
  assert.equal(state.players[0].drawDeck.length, 1);
  assert.equal(state.players[0].discard.length, 0);
  const hand = state.players[0].hand;
  state = act(state, { type: "shuffle", playerId });
  assert.deepEqual(state.players[0].hand, hand);
});
test("owned copies are independent, references and capacity are validated", () => {
  let state = make(1);
  const playerId = state.players[0].id;
  assert.throws(() => act(state, { type: "addOwnedCard", playerId, card: { definitionId: "missing:card" } }));
  for (let i = 0; i < 100; i++) state = act(state, { type: "addOwnedCard", playerId, card: { definitionId: "stunt:brave" } });
  assert.throws(() => act(state, { type: "addOwnedCard", playerId, card: { definitionId: "stunt:brave" } }));
  const id = state.players[0].ownedCards[0].instanceId;
  state = act(state, { type: "removeOwnedCard", playerId, instanceId: id });
  assert.equal(state.players[0].ownedCards.length, 99);
  assert.equal(state.players[0].drawDeck.length, 12);
  state.players[0].ownedCards.push(...state.players[0].ownedCards);
  assert.equal(spec.roomStateSchema.safeParse(state).success, false);
});
test("size and count changes preserve surviving players; missing saved references remain", () => {
  let state = make(2);
  const survivor = state.players[0];
  state = act(state, { type: "setPlayerCount", playerCount: 4 });
  assert.equal(state.players.length, 4);
  state = act(state, { type: "setPlayerCount", playerCount: 1 });
  assert.deepEqual(state.players, [survivor]);
  state = act(state, { type: "setCardSize", cardSize: "large" });
  assert.equal(state.cardSize, "large");
  state.players[0].ownedCards.push({ instanceId: randomUUID(), definitionId: "removed:old" });
  assert.equal(spec.roomStateSchema.safeParse(state).success, true);
});

test("case-sensitive package IDs retain camelCase slugs", () => {
  assert.equal(spec.ownedReferenceSchema.parse({ definitionId: "stunt:dontGiveUp" }).definitionId, "stunt:dontGiveUp");
});
