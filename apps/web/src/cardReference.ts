type CatalogCard = {
  family: string;
  type: string;
  slug: string;
  title?: string;
};

export type CardReference = { type?: string; slug?: string; modifierSlug?: string; roleSlug?: string; specialSlug?: string };
export type CardLayer = { family: string; slug: string; title: string; src: string };

const familiesByLegacyType: Record<string, string[]> = {
  OutcomeCard: ["outcome"],
  EffectCard: ["effect"],
  StuntCard: ["stunt"],
  ActorCard: ["actor-base", "actor-role", "actor-special"],
  AssetCard: ["asset-base", "asset-modifier"],
  CounterCard: ["counter"],
  LocationCard: ["location"],
};

const imagePath = (card: CatalogCard): string =>
  `/mighty-decks/generated/png/en/${card.family}/${card.slug}/full/1024.png`;

const layer = (card: CatalogCard): CardLayer => ({ family: card.family, slug: card.slug, title: card.title ?? card.slug, src: imagePath(card) });
const exact = (cards: readonly CatalogCard[], family: string, slug: string): CatalogCard | undefined => {
  const matches = cards.filter((card) => card.family === family && card.slug === slug);
  return matches.length === 1 ? matches[0] : undefined;
};

export const resolveCardReference = (
  cards: readonly CatalogCard[],
  { type, slug, modifierSlug, roleSlug, specialSlug }: CardReference,
): { layers: CardLayer[]; diagnostics: string[] } => {
  const diagnostics: string[] = [];
  const layers: CardLayer[] = [];
  const hasComposition = Boolean(modifierSlug || roleSlug || specialSlug);
  if (!type || !slug) return { layers, diagnostics: ["A card type and slug are required."] };
  if (modifierSlug && type !== "AssetCard") diagnostics.push("modifierSlug is only valid for AssetCard.");
  if (roleSlug && type !== "ActorCard") diagnostics.push("roleSlug is only valid for ActorCard.");
  if (specialSlug && type !== "ActorCard") diagnostics.push("specialSlug is only valid for ActorCard.");
  const candidates = cards.filter((card) => card.slug === slug && familiesByLegacyType[type]?.includes(card.family));
  const primary = candidates.length === 1 ? candidates[0] : undefined;
  if (!primary) return { layers, diagnostics: [...diagnostics, `Unknown or ambiguous card: ${type}:${slug}.`] };
  const requiredBase = type === "AssetCard" && modifierSlug ? "asset-base" : type === "ActorCard" && hasComposition ? "actor-base" : undefined;
  if (requiredBase && primary.family !== requiredBase) return { layers, diagnostics: [...diagnostics, `${type.replace("Card", "")} compositions require an ${requiredBase} primary card.`] };
  layers.push(layer(primary));
  if (modifierSlug && type === "AssetCard") {
    const modifier = exact(cards, "asset-modifier", modifierSlug);
    if (modifier) layers.push(layer(modifier)); else diagnostics.push(`Unknown asset modifier: ${modifierSlug}.`);
  }
  if (roleSlug && type === "ActorCard") {
    const role = exact(cards, "actor-role", roleSlug);
    if (role) layers.push(layer(role)); else diagnostics.push(`Unknown actor role: ${roleSlug}.`);
  }
  if (specialSlug && type === "ActorCard") {
    const special = exact(cards, "actor-special", specialSlug);
    if (special) layers.push(layer(special)); else diagnostics.push(`Unknown actor special: ${specialSlug}.`);
  }
  return { layers, diagnostics };
};
