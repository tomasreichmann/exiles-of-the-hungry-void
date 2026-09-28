import assert from "node:assert/strict";
import { readFile, readdir, stat } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const output = resolve(root, "dist/cloudflare");
const json = async (path) => JSON.parse(await readFile(resolve(output, path), "utf8"));

test("deployment includes every listed document with the original Markdown", async () => {
  const documents = await json("data/documents.json");
  assert.ok(documents.length > 0);
  for (const { id } of documents) {
    const document = await json(`data/documents/${id}.json`);
    assert.equal(document.summary.id, id);
    const source = await readFile(resolve(root, `encounters/${id}.md`), "utf8")
      .catch(() => readFile(resolve(root, `docs/player-characters/${id}.md`), "utf8"))
      .catch(() => readFile(resolve(root, `npcs/${id}.md`), "utf8"));
    assert.equal(document.source, source);
    assert.match(document.version, /^[a-f0-9]{64}$/);
  }
});

test("published data includes linked NPC references", async () => {
  const documents = await json("data/documents.json");
  assert.equal(documents.find((entry) => entry.id === "carl-day")?.title, "Carl Day");
  assert.equal(documents.find((entry) => entry.id === "carl-day")?.kind, "reference");
  const carl = await json("data/documents/carl-day.json");
  assert.match(carl.source, /# Carl Day/);
  const encounter = await json("data/documents/last-stop-exchange.json");
  assert.match(encounter.source, /\.\.\/npcs\/carl-day\.md/);
});

test("root and /ui entry points resolve their deployed JS and CSS", async () => {
  const html = await readFile(resolve(output, "index.html"), "utf8");
  assert.equal(html, await readFile(resolve(output, "ui/index.html"), "utf8"));
  const paths = [...html.matchAll(/(?:src|href)="(\/ui\/[^\"]+)"/g)].map((match) => match[1]);
  assert.ok(paths.some((path) => path.endsWith(".js")));
  assert.ok(paths.some((path) => path.endsWith(".css")));
  for (const path of paths) assert.ok((await stat(resolve(output, `.${path}`))).isFile());
});

test("card catalog artwork and notices are included", async () => {
  const catalog = await json("data/cards.json");
  assert.ok(catalog.cards.length > 0);
  for (const card of catalog.cards) {
    if (card.family === "exiles-stunt" && !card.imageUri) continue;
    const path = card.family === "exiles-stunt" ? `.${card.imageUri}`
      : `mighty-decks/generated/png/en/${card.family}/${card.slug}/full/1024.png`;
    assert.ok((await stat(resolve(output, path))).isFile(), path);
  }
  assert.ok((await stat(resolve(output, "mighty-decks/NOTICE"))).isFile());
});

test("static files fit Cloudflare's per-file and free-plan file-count limits", async () => {
  const paths = await readdir(output, { recursive: true, withFileTypes: true });
  const files = paths.filter((entry) => entry.isFile());
  assert.ok(files.length <= 20000, `${files.length} deployment files`);
  for (const entry of files) {
    const path = resolve(entry.parentPath, entry.name);
    assert.ok((await stat(path)).size <= 25 * 1024 * 1024, `${path} exceeds 25 MiB`);
  }
});
