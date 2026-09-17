import assert from "node:assert/strict";
import test from "node:test";
import { findGameCardReferences } from "./audit-mighty-decks.mjs";

test("findGameCardReferences preserves case-sensitive composition attributes inside rows", () => {
  const references = findGameCardReferences(
    '<CardRow>\n<GameCard type="StuntCard" slug="senseDanger" />\n' +
      '<GameCard type="AssetCard" slug="base_tools" modifierSlug="base_hidden" />\n' +
      '<GameCard type="ActorCard" slug="guard_blue" roleSlug="assassin" specialSlug="armoured" />\n</CardRow>',
    "encounters/example.md",
  );

  assert.deepEqual(references, [
    {
      path: "encounters/example.md",
      type: "StuntCard",
      slug: "senseDanger",
      modifierSlug: undefined,
      roleSlug: undefined,
      specialSlug: undefined,
    },
    {
      path: "encounters/example.md",
      type: "AssetCard",
      slug: "base_tools",
      modifierSlug: "base_hidden",
      roleSlug: undefined,
      specialSlug: undefined,
    },
    {
      path: "encounters/example.md",
      type: "ActorCard",
      slug: "guard_blue",
      modifierSlug: undefined,
      roleSlug: "assassin",
      specialSlug: "armoured",
    },
  ]);
});
