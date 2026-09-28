import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdtemp, mkdir, readFile, symlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { DocumentNotFoundError, DocumentStore, StaleDocumentError } from "../src/files/documentStore.js";

const version = (source: string): string =>
  createHash("sha256").update(source).digest("hex");

test("lists, opens, and saves a character profile at its original path", async () => {
  const { root, store } = await createFixture();
  await mkdir(join(root, "docs/player-characters"), { recursive: true });
  const path = join(root, "docs/player-characters/synthetic-medic.md");
  await writeFile(path, "# Synthetic Medic\n");
  assert.equal((await store.list()).find((doc) => doc.id === "synthetic-medic")?.kind, "reference");
  const loaded = await store.load("synthetic-medic");
  await store.save("synthetic-medic", { expectedVersion: loaded.version, source: "# Synthetic Medic\nUpdated\n" });
  assert.match(await readFile(path, "utf8"), /Updated/);
});

const createFixture = async (): Promise<{ root: string; store: DocumentStore }> => {
  const root = await mkdtemp(join(tmpdir(), "exiles-editor-"));
  await mkdir(join(root, "encounters"));
  await writeFile(
    join(root, "encounters", "relay.md"),
    "---\ntitle: Relay\nsize: M\nduration: 30 minutes\n---\n\n# Relay\n",
    "utf8",
  );
  await writeFile(join(root, "encounters", "AGENTS.md"), "guide", "utf8");
  await writeFile(join(root, "encounters", "notes.md"), "# Notes\n", "utf8");
  return { root, store: new DocumentStore(root) };
};

test("lists encounter metadata and groups metadata-free Markdown as reference", async () => {
  const { store } = await createFixture();

  const documents = await store.list();

  assert.deepEqual(documents.map((document) => [document.id, document.kind]), [
    ["relay", "encounter"],
    ["notes", "reference"],
  ]);
  assert.equal(documents[0]?.title, "Relay");
  assert.equal(documents[0]?.size, "M");
  assert.equal(documents[1]?.title, "notes");
});

test("rejects path traversal and returns source with a stable version", async () => {
  const { store } = await createFixture();

  const relay = await store.load("relay");

  assert.equal(relay.version, version(relay.source));
  await assert.rejects(() => store.load("../AGENTS"), /Invalid document id/);
});

test("writes only when the caller has the current version", async () => {
  const { root, store } = await createFixture();
  const relay = await store.load("relay");

  const saved = await store.save("relay", {
    source: relay.source.replace("# Relay", "# Changed"),
    expectedVersion: relay.version,
  });

  assert.match(await readFile(join(root, "encounters", "relay.md"), "utf8"), /# Changed/);
  assert.notEqual(saved.version, relay.version);
  await assert.rejects(
    () => store.save("relay", { source: "# stale", expectedVersion: relay.version }),
    (error: unknown) => error instanceof Error && error.name === "StaleDocumentError",
  );
});

test("discovers NPC pages with consistent titles and safe saves", async () => {
  const { root, store } = await createFixture();
  await mkdir(join(root, "npcs"));
  const path = join(root, "npcs", "carl-day.md");
  await writeFile(path, '---\ntitle: "Carl Day"\n---\n\n# Carl Day\n');
  await writeFile(join(root, "npcs", "README.md"), "# Index\n");
  await writeFile(join(root, "npcs", "AGENTS.md"), "# Guide\n");
  await writeFile(join(root, "npcs", "Not-Kebab.md"), "# Invalid\n");
  const listed = await store.list();
  assert.deepEqual(listed.filter((entry) => entry.kind === "reference").map((entry) => entry.id), ["carl-day", "notes"]);
  const loaded = await store.load("carl-day");
  assert.equal(loaded.summary.title, "Carl Day");
  const saved = await store.save("carl-day", { source: loaded.source + "Changed\n", expectedVersion: loaded.version });
  assert.equal(saved.summary.title, "Carl Day");
  assert.match(await readFile(path, "utf8"), /Changed/);
  await assert.rejects(() => store.save("carl-day", { source: "stale", expectedVersion: loaded.version }), StaleDocumentError);
  await assert.rejects(() => store.load("README"), /Invalid document id/);
});

test("rejects duplicate stems across document groups", async () => {
  const { root, store } = await createFixture();
  await mkdir(join(root, "npcs"));
  await writeFile(join(root, "npcs", "relay.md"), "---\ntitle: Rival\n---\n");
  await assert.rejects(() => store.list(), /Duplicate document id 'relay'.*encounters.*npcs/s);
  await assert.rejects(() => store.load("relay"), /Duplicate document id 'relay'/);
});

test("does not expose an NPC symlink outside the workspace", async (t) => {
  const { root, store } = await createFixture();
  await mkdir(join(root, "npcs"));
  const outside = join(await mkdtemp(join(tmpdir(), "exiles-outside-")), "secret.md");
  await writeFile(outside, "secret");
  try {
    await symlink(outside, join(root, "npcs", "escape.md"));
  } catch {
    t.skip("Creating symlinks is unavailable on this platform");
    return;
  }
  assert.equal((await store.list()).some((doc) => doc.id === "escape"), false);
  await assert.rejects(() => store.load("escape"), DocumentNotFoundError);
});
