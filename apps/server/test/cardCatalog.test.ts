import assert from "node:assert/strict";
import { mkdtemp, mkdir, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { cardCatalogSchema } from "@exiles/spec";
import { loadCardCatalog } from "../src/cards/loadCatalog.js";

test("includes validated adventure Stunts when present", async () => {
  const root = await createFixture();
  await writeFile(join(root, "reference/mighty-decks/character-stunts.json"), JSON.stringify([
    { id: "exiles-stunt:machine_speaker", family: "exiles-stunt", locale: "en", type: "StuntCard", slug: "machine_speaker", title: "Machine Speaker", description: "Talk to machines.", imageUri: "/assets/stunts/machine_speaker.png" },
  ]));
  const catalog = await loadCardCatalog(root);
  assert.equal(catalog.cards.find((card) => card.slug === "machine_speaker")?.description, "Talk to machines.");
});

const createFixture = async (): Promise<string> => {
  const root = await mkdtemp(join(tmpdir(), "exiles-cards-"));
  await mkdir(join(root, "reference", "mighty-decks"), { recursive: true });
  await writeFile(join(root, "reference", "mighty-decks", "outcomes-en.csv"), "slug,title\npoisoned,Not a package card\n");
  return root;
};

test("uses the versioned package catalog instead of adventure-local CSVs", async () => {
  const catalog = await loadCardCatalog(await createFixture());

  assert.equal(catalog.contentVersion, "2026-09-18");
  assert.equal(catalog.cards.length, 353);
  assert.doesNotThrow(() => cardCatalogSchema.parse(catalog));
  assert.equal(catalog.cards.find((card) => card.id === "location:medieval_dungeon")?.type, "LocationCard");
  assert.equal(catalog.cards.some((card) => card.slug === "poisoned"), false);
  assert.deepEqual(catalog.cards.find((card) => card.id === "actor-role:pawn"), {
    id: "actor-role:pawn",
    family: "actor-role",
    locale: "en",
    type: "ActorCard",
    slug: "pawn",
    title: "Pawn",
    description: "Toughness 1. Move 1 zone. Melee: 1 Injury. Ranged: 1 Injury, range 1.",
    imageUri: "/types/actor.png",
  });
});
