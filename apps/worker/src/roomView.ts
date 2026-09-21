import type { CardCatalog, CardInstance, RoomView } from "@exiles/spec";
import { readState, type RoomRow } from "./roomStore.js";
export const roomUrls = (origin: string, id: string) => ({ ui: `${origin}/player-table/rooms/${id}`, data: `${origin}/api/rooms/${id}` });
export function roomView(row: RoomRow, catalog: CardCatalog, origin: string): RoomView {
  const state = readState(row);
  const references = new Set<string>();
  const reference = (card: CardInstance) => {
    for (const id of [card.definitionId, card.modifierDefinitionId, card.roleDefinitionId, card.specialDefinitionId]) if (id) references.add(id);
  };
  const players = state.players.map(p => {
    [...p.drawDeck, ...p.hand, ...p.discard, ...p.ownedCards].forEach(reference);
    const countsBySlug: Record<string, number> = {};
    for (const card of p.drawDeck) { const slug = card.definitionId.slice("outcome:".length); countsBySlug[slug] = (countsBySlug[slug] ?? 0) + 1; }
    return { ...p, drawDeck: { count: p.drawDeck.length, countsBySlug } };
  });
  const cardDefinitions: RoomView["cardDefinitions"] = Object.fromEntries([...references].map(id => {
    const card = catalog.cards.find(c => c.id === id);
    return [id, card ? {
      type: card.type, family: card.family, slug: card.slug, title: card.title,
      ...(card.description ? { description: card.description } : {}),
      ...(card.instructions ? { instructions: card.instructions } : {}),
      ...(card.imageUri ? { imageUrl: new URL(card.family === "exiles-stunt" ? card.imageUri : `/mighty-decks/assets/${card.imageUri.replace(/^\//, "")}`, origin).href } : {}),
    } : { type: "unknown", family: id.split(":")[0], slug: id.split(":").slice(1).join(":"), title: `Unresolved card: ${id}`, unresolved: true }];
  }));
  return { schemaVersion: 1, id: row.id, name: row.name, revision: row.revision, createdAt: row.created_at, updatedAt: row.updated_at, cardContentVersion: catalog.contentVersion, cardSize: state.cardSize, urls: roomUrls(origin, row.id), players, cardDefinitions };
}
