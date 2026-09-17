import assert from "node:assert/strict";
import test from "node:test";
import release from "./mighty-decks-release.json" with { type: "json" };
import { validateRelease } from "./prepare-mighty-decks.mjs";

test("accepts both version-matched PNG archives", () => {
  assert.doesNotThrow(() => validateRelease(release));
  assert.equal(release.archives.length, 2);
});
