import { cardCatalog, contentVersion } from "@mighty-decks/components";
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

export const loadCardCatalog = async (_root: string): Promise<CardCatalog> => ({
  contentVersion,
  cards: records,
  diagnostics,
});
