import assert from "node:assert/strict";
import { mkdtemp, mkdir, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { buildApp } from "../src/app.js";

test("serves Mighty Decks resources independently of the adventure workspace", async () => {
  const root = await mkdtemp(join(tmpdir(), "exiles-package-resources-"));
  await mkdir(join(root, "encounters"));
  await mkdir(join(root, "assets"));

  const app = await buildApp({ adventureRoot: root });
  const artworkPaths = [
    "/mighty-decks/generated/png/en/outcome/success/full/1024.png",
    "/mighty-decks/generated/png/en/effect/injury/full/1024.png",
    "/mighty-decks/generated/png/en/stunt/senseDanger/full/1024.png",
    "/mighty-decks/generated/png/en/actor-base/beast/full/1024.png",
    "/mighty-decks/generated/png/en/actor-role/pawn/full/1024.png",
    "/mighty-decks/generated/png/en/actor-special/tough/full/1024.png",
    "/mighty-decks/generated/png/en/asset-base/base_tools/full/1024.png",
    "/mighty-decks/generated/png/en/asset-modifier/base_hidden/full/1024.png",
    "/mighty-decks/generated/png/en/counter/danger/full/1024.png",
    "/mighty-decks/generated/png/en/asset-base/medieval_gambeson/full/1024.png",
  ];
  const artwork = await Promise.all(artworkPaths.map((url) => app.inject({ method: "GET", url })));
  const guide = await app.inject({ method: "GET", url: "/mighty-decks/docs/en/mighty-decks-rulebook.md" });
  const catalog = await app.inject({ method: "GET", url: "/mighty-decks/generated/csv/stunt.csv" });
  const font = await app.inject({ method: "GET", url: "/mighty-decks/assets/fonts/mighty-decks-kalam-400.ttf" });
  const missing = await app.inject({ method: "GET", url: "/mighty-decks/generated/png/en/stunt/not-a-card/full/1024.png" });
  const escaped = await app.inject({ method: "GET", url: "/mighty-decks/../package.json" });

  for (const [index, response] of artwork.entries()) {
    assert.equal(response.statusCode, 200, artworkPaths[index]);
    assert.match(response.headers["content-type"] ?? "", /^image\/png/);
  }
  assert.equal(guide.statusCode, 200);
  assert.match(guide.body, /Mighty Decks/);
  assert.equal(catalog.statusCode, 200);
  assert.match(catalog.headers["content-type"] ?? "", /^text\/csv/);
  assert.match(catalog.body, /senseDanger/);
  assert.equal(font.statusCode, 200);
  assert.match(font.headers["content-type"] ?? "", /font|octet-stream/);
  assert.equal(missing.statusCode, 404);
  assert.doesNotMatch(missing.body, /<!doctype html/i);
  assert.equal(escaped.statusCode, 404);
  await app.close();
});
