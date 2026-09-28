import assert from "node:assert/strict";
import test from "node:test";
import { findGameCardReferences, validateCardComposition } from "./audit-mighty-decks.mjs";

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

test("authored Actor cards require a base and Role, with an optional Special", () => {
  const reference = (path, slug, roleSlug, specialSlug) => ({ path, type: "ActorCard", slug, roleSlug, specialSlug });
  assert.deepEqual(validateCardComposition(reference("npcs/test.md", "commander", "minion")), []);
  assert.deepEqual(validateCardComposition(reference("encounters/test.md", "commander", "minion", "armoured")), []);
  assert.match(validateCardComposition(reference("npcs/test.md", "commander", undefined, "armoured")).join(), /require roleSlug/);
  assert.match(validateCardComposition(reference("encounters/test.md", "minion", "minion")).join(), /actor-base/);
  assert.match(validateCardComposition(reference("npcs/test.md", "commander", "not-a-role")).join(), /Unknown actor role/);
  assert.match(validateCardComposition(reference("npcs/test.md", "commander", "minion", "not-a-special")).join(), /Unknown actor special/);
});
