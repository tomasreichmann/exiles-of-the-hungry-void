import assert from "node:assert/strict";
import test from "node:test";
import { findGameCardReferences } from "./audit-mighty-decks.mjs";

test("findGameCardReferences preserves a case-sensitive slug and modifier", () => {
  const references = findGameCardReferences(
    '<GameCard type="StuntCard" slug="senseDanger" />\n' +
      '<GameCard type="AssetCard" slug="base_tools" modifierSlug="base_hidden" />',
    "encounters/example.md",
  );

  assert.deepEqual(references, [
    {
      path: "encounters/example.md",
      type: "StuntCard",
      slug: "senseDanger",
      modifierSlug: undefined,
    },
    {
      path: "encounters/example.md",
      type: "AssetCard",
      slug: "base_tools",
      modifierSlug: "base_hidden",
    },
  ]);
});
