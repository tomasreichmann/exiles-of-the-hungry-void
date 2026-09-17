import assert from "node:assert/strict";
import { mkdtemp, mkdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import test from "node:test";
import { verifyComponents } from "./verify-mighty-decks.mjs";

const requiredFiles = [
  "LICENSE",
  "NOTICE",
  "LICENSES/CC-BY-4.0.md",
  "docs/en/README.md",
  "docs/en/mighty-decks-rulebook.md",
  "docs/en/mighty-decks-fast-session-storyteller-system-prompt.md",
  "assets/fonts/mighty-decks-kalam-400.ttf",
  "assets/fonts/mighty-decks-shantell-400.ttf",
  "generated/csv/outcome.csv",
  "generated/csv/stunt.csv",
];

const createFixture = async (t) => {
  const root = await mkdtemp(join(tmpdir(), "exiles-components-verify-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  await Promise.all(requiredFiles.map(async (path) => {
    await mkdir(dirname(join(root, path)), { recursive: true });
    await writeFile(join(root, path), path);
  }));
  await mkdir(join(root, "generated", "png", "en", "stunt", "senseDanger", "full"), { recursive: true });
  await writeFile(join(root, "generated", "manifest.json"), JSON.stringify({ cards: [{ family: "stunt", slug: "senseDanger" }] }));
  await writeFile(join(root, "generated", "png", "en", "stunt", "senseDanger", "full", "1024.png"), Buffer.from([137, 80, 78, 71]));
  return root;
};

test("verifies a complete installed package fixture", async (t) => {
  const root = await createFixture(t);
  const result = await verifyComponents({ root });
  assert.deepEqual(result, { cards: 1 });
});

test("reports a missing catalog PNG and required resource", async (t) => {
  const root = await createFixture(t);
  await rm(join(root, "generated", "png", "en", "stunt", "senseDanger", "full", "1024.png"));
  await rm(join(root, "docs", "en", "mighty-decks-rulebook.md"));
  await assert.rejects(
    verifyComponents({ root }),
    (error) => {
      assert.match(error.message, /generated\/png\/en\/stunt\/senseDanger\/full\/1024\.png/);
      assert.match(error.message, /docs\/en\/mighty-decks-rulebook\.md/);
      return true;
    },
  );
});
