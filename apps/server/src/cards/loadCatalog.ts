import { cardCatalog, contentVersion } from "@mighty-decks/components";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { cardRecordSchema } from "@exiles/spec";
import type { CardCatalog, CardRecord, CardType } from "@exiles/spec";

const legacyTypeByFamily: Record<string, CardType> = {
  outcome: "OutcomeCard",
  effect: "EffectCard",
  stunt: "StuntCard",
  "actor-base": "ActorCard",
  "actor-role": "ActorCard",
  "actor-special": "ActorCard",
  "asset-base": "AssetCard",
  "asset-modifier": "AssetCard",
  counter: "CounterCard",
  location: "LocationCard",
};

const toRecord = (card: (typeof cardCatalog)[number]): CardRecord => ({
  id: card.id,
  family: card.family,
  locale: card.locale,
  type: legacyTypeByFamily[card.family],
  slug: card.slug,
  title: card.title,
  ...(card.description ? { description: card.description } : {}),
  ...(card.artworkPath ? { imageUri: card.artworkPath } : {}),
});

const records = cardCatalog.map(toRecord);
const diagnostics = (() => {
  const seen = new Set<string>();
  const entries: string[] = [];
  for (const record of records) {
    if (seen.has(record.id)) entries.push(`Duplicate package card catalog entry: ${record.id}.`);
    seen.add(record.id);
  }
  return entries;
})();

export const loadCardCatalog = async (root: string): Promise<CardCatalog> => {
  let local: CardRecord[] = [];
  try {
    const source = await readFile(join(root, "reference/mighty-decks/character-stunts.json"), "utf8");
    local = cardRecordSchema.array().parse(JSON.parse(source));
    if (local.some((card) => card.family !== "exiles-stunt" || card.type !== "StuntCard")) {
      throw new Error("Character Stunts must use the exiles-stunt family and StuntCard type.");
    }
    const slugs = new Set(records.filter((card) => card.type === "StuntCard").map((card) => card.slug));
    for (const card of local) {
      if (slugs.has(card.slug)) throw new Error(`Duplicate character Stunt: ${card.slug}`);
      slugs.add(card.slug);
    }
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
  }
  return { contentVersion, cards: [...records, ...local], diagnostics };
};
