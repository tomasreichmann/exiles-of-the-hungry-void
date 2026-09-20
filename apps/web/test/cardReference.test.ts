import assert from "node:assert/strict";
import test from "node:test";
import { resolveCardReference } from "../src/cardReference.js";

const cards = [
  { id: "stunt:senseDanger", family: "stunt", locale: "en", type: "StuntCard", slug: "senseDanger", title: "Sense danger" },
  { id: "asset-base:base_tools", family: "asset-base", locale: "en", type: "AssetCard", slug: "base_tools", title: "Tools" },
  { id: "asset-modifier:base_hidden", family: "asset-modifier", locale: "en", type: "AssetCard", slug: "base_hidden", title: "Hidden" },
  { id: "actor-base:guard_blue", family: "actor-base", locale: "en", type: "ActorCard", slug: "guard_blue", title: "Blue guard" },
  { id: "actor-role:assassin", family: "actor-role", locale: "en", type: "ActorCard", slug: "assassin", title: "Assassin" },
  { id: "actor-special:armoured", family: "actor-special", locale: "en", type: "ActorCard", slug: "armoured", title: "Armoured" },
  { id: "location:medieval_dungeon", family: "location", locale: "en", type: "LocationCard", slug: "medieval_dungeon", title: "Dungeon" },
] as const;

test("resolves case-sensitive package cards to fixed PNG paths", () => {
  assert.deepEqual(resolveCardReference(cards, { type: "StuntCard", slug: "senseDanger" }), {
    layers: [{ family: "stunt", slug: "senseDanger", title: "Sense danger", src: "/mighty-decks/generated/png/en/stunt/senseDanger/full/1024.png" }],
    diagnostics: [],
  });
});

test("resolves ordered Asset and Actor composition layers", () => {
  assert.deepEqual(resolveCardReference(cards, { type: "AssetCard", slug: "base_tools", modifierSlug: "base_hidden" }).layers.map(({ family, slug }) => `${family}:${slug}`), ["asset-base:base_tools", "asset-modifier:base_hidden"]);
  assert.deepEqual(resolveCardReference(cards, { type: "ActorCard", slug: "guard_blue", roleSlug: "assassin", specialSlug: "armoured" }).layers.map(({ family, slug }) => `${family}:${slug}`), ["actor-base:guard_blue", "actor-role:assassin", "actor-special:armoured"]);
});

test("resolves Location cards to their packaged artwork", () => {
  assert.deepEqual(resolveCardReference(cards, { type: "LocationCard", slug: "medieval_dungeon" }), {
    layers: [{ family: "location", slug: "medieval_dungeon", title: "Dungeon", src: "/mighty-decks/generated/png/en/location/medieval_dungeon/full/1024.png" }],
    diagnostics: [],
  });
});

test("keeps valid layers while reporting invalid composition references", () => {
  const resolved = resolveCardReference(cards, { type: "AssetCard", slug: "base_tools", modifierSlug: "missing", roleSlug: "assassin" });
  assert.deepEqual(resolved.layers.map(({ family, slug }) => `${family}:${slug}`), ["asset-base:base_tools"]);
  assert.deepEqual(resolved.diagnostics, ["roleSlug is only valid for ActorCard.", "Unknown asset modifier: missing."]);
});

test("requires composition primary references to be base cards", () => {
  const resolved = resolveCardReference(cards, { type: "ActorCard", slug: "assassin", roleSlug: "assassin" });
  assert.deepEqual(resolved.layers, []);
  assert.deepEqual(resolved.diagnostics, ["Actor compositions require an actor-base primary card."]);
});

test("reports ambiguous primary references", () => {
  const resolved = resolveCardReference([...cards, { ...cards[0], id: "stunt:senseDanger:duplicate" }], { type: "StuntCard", slug: "senseDanger" });
  assert.deepEqual(resolved.layers, []);
  assert.deepEqual(resolved.diagnostics, ["Unknown or ambiguous card: StuntCard:senseDanger."]);
});
