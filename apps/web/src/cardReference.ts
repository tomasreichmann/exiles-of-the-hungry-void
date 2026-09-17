type CatalogCard = {
  family: string;
  type: string;
  slug: string;
};

const familiesByLegacyType: Record<string, string[]> = {
  OutcomeCard: ["outcome"],
  EffectCard: ["effect"],
  StuntCard: ["stunt"],
  ActorCard: ["actor-base", "actor-role", "actor-special"],
  AssetCard: ["asset-base", "asset-modifier"],
  CounterCard: ["counter"],
};

const imagePath = (card: CatalogCard): string =>
  `/mighty-decks/generated/png/en/${card.family}/${card.slug}/full/1024.png`;

export const resolveCardReference = (
  cards: readonly CatalogCard[],
  type?: string,
  slug?: string,
  modifierSlug?: string,
): { images: string[]; diagnostic?: string } => {
  if (!type || !slug) return { images: [], diagnostic: "A card type and slug are required." };
  const candidates = cards.filter(
    (card) => card.slug === slug && familiesByLegacyType[type]?.includes(card.family),
  );
  if (candidates.length !== 1) return { images: [], diagnostic: `Unknown or ambiguous card: ${type}:${slug}.` };
  const images = [imagePath(candidates[0])];
  if (modifierSlug) {
    const modifier = cards.find((card) => card.family === "asset-modifier" && card.slug === modifierSlug);
    if (!modifier) return { images, diagnostic: `Unknown asset modifier: ${modifierSlug}.` };
    images.push(imagePath(modifier));
  }
  return { images, diagnostic: undefined };
};
