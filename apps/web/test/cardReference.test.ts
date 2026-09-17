import assert from "node:assert/strict";
import test from "node:test";
import { resolveCardReference } from "../src/cardReference.js";

const cards = [
  { id: "stunt:senseDanger", family: "stunt", locale: "en", type: "StuntCard", slug: "senseDanger", title: "Sense danger" },
  { id: "asset-base:base_tools", family: "asset-base", locale: "en", type: "AssetCard", slug: "base_tools", title: "Tools" },
  { id: "asset-modifier:base_hidden", family: "asset-modifier", locale: "en", type: "AssetCard", slug: "base_hidden", title: "Hidden" },
] as const;

test("resolves case-sensitive package cards to fixed PNG paths", () => {
  assert.deepEqual(resolveCardReference(cards, "StuntCard", "senseDanger"), {
    images: ["/mighty-decks/generated/png/en/stunt/senseDanger/full/1024.png"],
    diagnostic: undefined,
  });
});

test("renders asset base and modifier as their separate published card faces", () => {
  assert.deepEqual(resolveCardReference(cards, "AssetCard", "base_tools", "base_hidden"), {
    images: [
      "/mighty-decks/generated/png/en/asset-base/base_tools/full/1024.png",
      "/mighty-decks/generated/png/en/asset-modifier/base_hidden/full/1024.png",
    ],
    diagnostic: undefined,
  });
});
