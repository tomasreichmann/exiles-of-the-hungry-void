import { getCard, type CardFamily } from "@mighty-decks/components";
import type { ActorCardProps, AssetCardProps, GameCardProps, LayeredCardProps } from "@mighty-decks/components/react";
import type { CardInstance, RoomView } from "@exiles/spec";

type Model = { kind: "game"; props: GameCardProps } | { kind: "asset"; props: AssetCardProps } | { kind: "actor"; props: ActorCardProps } | { kind: "custom"; props: LayeredCardProps } | { kind: "unknown"; title: string };
const families = new Set<string>(["outcome", "effect", "stunt", "asset-base", "asset-modifier", "actor-base", "actor-role", "actor-special", "counter", "location"]);
export function tableCardModel(card: CardInstance, definitions: RoomView["cardDefinitions"]): Model {
  const base = definitions[card.definitionId];
  const references = [card.definitionId, card.modifierDefinitionId, card.roleDefinitionId, card.specialDefinitionId].filter((id): id is string => !!id);
  const unknown = () => ({ kind: "unknown" as const, title: `Unresolved card: ${references.join(" + ")}` });
  if (references.some(id => !definitions[id] || definitions[id].unresolved)) return unknown();
  if (base.family === "exiles-stunt") return { kind: "custom", props: {
    assetBaseUrl: "", noun: base.title, nounDeck: "Character Stunt", nounCornerIcon: "/mighty-decks/assets/types/stunt.png",
    backgroundUri: "/mighty-decks/assets/backgrounds/paper-with-image-shadow.png",
    imageUri: base.imageUrl ? new URL(base.imageUrl, "https://local.invalid").pathname : undefined,
    nounEffect: base.description, adjectiveEffect: base.instructions,
  } };
  if (references.some(id => !families.has(definitions[id].family) || !getCard(definitions[id].family as CardFamily, definitions[id].slug))) return unknown();
  const assetBaseUrl = "/mighty-decks/assets";
  if (base.family === "asset-base") return { kind: "asset", props: { assetBaseUrl, baseAssetSlug: base.slug, modifierSlug: card.modifierDefinitionId ? definitions[card.modifierDefinitionId].slug : undefined } };
  if (base.family === "actor-base") return { kind: "actor", props: { assetBaseUrl, baseLayerSlug: base.slug, tacticalRoleSlug: card.roleDefinitionId ? definitions[card.roleDefinitionId].slug : undefined, tacticalSpecialSlug: card.specialDefinitionId ? definitions[card.specialDefinitionId].slug : undefined } };
  return { kind: "game", props: { assetBaseUrl, type: base.family as CardFamily, slug: base.slug } };
}
