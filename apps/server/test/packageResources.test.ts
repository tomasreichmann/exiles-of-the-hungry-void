import assert from "node:assert/strict";
import { readFile, mkdtemp, mkdir, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import { buildApp, componentResourceRoot } from "../src/app.js";

test("serves Mighty Decks resources independently of the adventure workspace", async () => {
  const root = await mkdtemp(join(tmpdir(), "exiles-package-resources-"));
  await mkdir(join(root, "encounters"));
  await mkdir(join(root, "assets"));

  const app = await buildApp({ adventureRoot: root });
  const componentRoot = dirname(fileURLToPath(import.meta.resolve("@mighty-decks/components/package.json")));
  assert.equal(componentResourceRoot(), componentRoot);
  const resources = [
    ["/mighty-decks/generated/png/en/outcome/success/full/1024.png", "generated/png/en/outcome/success/full/1024.png"],
    ["/mighty-decks/generated/png/en/effect/injury/full/1024.png", "generated/png/en/effect/injury/full/1024.png"],
    ["/mighty-decks/generated/png/en/stunt/senseDanger/full/1024.png", "generated/png/en/stunt/senseDanger/full/1024.png"],
    ["/mighty-decks/generated/png/en/actor-base/beast/full/1024.png", "generated/png/en/actor-base/beast/full/1024.png"],
    ["/mighty-decks/generated/png/en/actor-role/pawn/full/1024.png", "generated/png/en/actor-role/pawn/full/1024.png"],
    ["/mighty-decks/generated/png/en/actor-special/tough/full/1024.png", "generated/png/en/actor-special/tough/full/1024.png"],
    ["/mighty-decks/generated/png/en/asset-base/base_tools/full/1024.png", "generated/png/en/asset-base/base_tools/full/1024.png"],
    ["/mighty-decks/generated/png/en/asset-modifier/base_hidden/full/1024.png", "generated/png/en/asset-modifier/base_hidden/full/1024.png"],
    ["/mighty-decks/generated/png/en/counter/danger/full/1024.png", "generated/png/en/counter/danger/full/1024.png"],
    ["/mighty-decks/generated/png/en/asset-base/medieval_gambeson/full/1024.png", "generated/png/en/asset-base/medieval_gambeson/full/1024.png"],
    ["/mighty-decks/docs/en/mighty-decks-rulebook.md", "docs/en/mighty-decks-rulebook.md"],
    ["/mighty-decks/docs/en/mighty-decks-fast-session-storyteller-system-prompt.md", "docs/en/mighty-decks-fast-session-storyteller-system-prompt.md"],
    ["/mighty-decks/generated/csv/stunt.csv", "generated/csv/stunt.csv"],
    ["/mighty-decks/assets/fonts/mighty-decks-kalam-400.ttf", "assets/fonts/mighty-decks-kalam-400.ttf"],
    ["/mighty-decks/LICENSE", "LICENSE"],
    ["/mighty-decks/NOTICE", "NOTICE"],
    ["/mighty-decks/LICENSES/CC-BY-4.0.md", "LICENSES/CC-BY-4.0.md"],
  ] as const;
  const responses = await Promise.all(resources.map(([url]) => app.inject({ method: "GET", url })));
  const missing = await app.inject({ method: "GET", url: "/mighty-decks/generated/png/en/stunt/not-a-card/full/1024.png" });
  const escaped = await app.inject({ method: "GET", url: "/mighty-decks/%2e%2e/package.json" });
  const internal = await app.inject({ method: "GET", url: "/mighty-decks/package.json" });

  for (const [index, response] of responses.entries()) {
    const [url, path] = resources[index];
    assert.equal(response.statusCode, 200, url);
    assert.deepEqual(response.rawPayload, await readFile(join(componentRoot, path)), url);
  }
  assert.equal(missing.statusCode, 404);
  assert.doesNotMatch(missing.body, /<!doctype html/i);
  assert.equal(escaped.statusCode, 404);
  assert.equal(internal.statusCode, 404);
  await app.close();
});
