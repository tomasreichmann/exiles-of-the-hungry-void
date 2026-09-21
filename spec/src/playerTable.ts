import { z } from "zod";
import type { CardCatalog } from "./cards.js";

export const standardOutcomes: Readonly<Record<string, number>> = {
  "special-action": 1, success: 3, "partial-success": 3, fumble: 4, chaos: 1,
};
export const roomIdSchema = z.string().uuid();
const definitionId = z.string().min(1).max(160).regex(/^[a-zA-Z0-9][a-zA-Z0-9:._-]*$/);
const roomName = z.string().trim().min(1).max(80);
const playerName = z.string().trim().min(1).max(40);
const playerCount = z.number().int().min(1).max(4);
export const cardSizeSchema = z.enum(["small", "medium", "large"]);
export const ownedReferenceSchema = z.object({
  definitionId,
  modifierDefinitionId: definitionId.optional(),
  roleDefinitionId: definitionId.optional(),
  specialDefinitionId: definitionId.optional(),
}).strict();
export const cardInstanceSchema = ownedReferenceSchema.extend({ instanceId: roomIdSchema });
export type CardInstance = z.infer<typeof cardInstanceSchema>;
export type OwnedReference = z.infer<typeof ownedReferenceSchema>;
const playerSchema = z.object({
  id: roomIdSchema, name: playerName,
  drawDeck: z.array(cardInstanceSchema).max(12),
  hand: z.array(cardInstanceSchema).max(12),
  discard: z.array(cardInstanceSchema).max(12),
  ownedCards: z.array(cardInstanceSchema).max(100),
}).strict();
export const roomStateSchema = z.object({
  schemaVersion: z.literal(1), name: roomName, cardSize: cardSizeSchema,
  players: z.array(playerSchema).min(1).max(4),
}).strict().superRefine((state, ctx) => {
  const ids = new Set<string>();
  const addId = (id: string) => {
    if (ids.has(id)) ctx.addIssue({ code: "custom", message: "Duplicate instance or player ID." });
    ids.add(id);
  };
  for (const player of state.players) {
    addId(player.id);
    const outcomes = [...player.drawDeck, ...player.hand, ...player.discard];
    for (const card of [...outcomes, ...player.ownedCards]) addId(card.instanceId);
    if (outcomes.length !== 12 || outcomes.some(c => c.modifierDefinitionId || c.roleDefinitionId || c.specialDefinitionId) ||
      Object.entries(standardOutcomes).some(([slug, count]) => outcomes.filter(c => c.definitionId === `outcome:${slug}`).length !== count)) {
      ctx.addIssue({ code: "custom", message: "Each player must retain the 12 standard outcome instances." });
    }
  }
});
export type RoomState = z.infer<typeof roomStateSchema>;
export const createRoomSchema = z.object({ name: roomName, playerCount }).strict();
const playerId = roomIdSchema;
export const roomActionSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("renameRoom"), name: roomName }).strict(),
  z.object({ type: z.literal("setPlayerCount"), playerCount }).strict(),
  z.object({ type: z.literal("renamePlayer"), playerId, name: playerName }).strict(),
  z.object({ type: z.literal("draw"), playerId }).strict(),
  z.object({ type: z.literal("shuffle"), playerId }).strict(),
  z.object({ type: z.literal("play"), playerId, instanceIds: z.array(roomIdSchema).min(1).max(12).refine(ids => new Set(ids).size === ids.length, "Repeated card ID.") }).strict(),
  z.object({ type: z.literal("addOwnedCard"), playerId, card: ownedReferenceSchema }).strict(),
  z.object({ type: z.literal("removeOwnedCard"), playerId, instanceId: roomIdSchema }).strict(),
  z.object({ type: z.literal("setCardSize"), cardSize: cardSizeSchema }).strict(),
]);
export type RoomAction = z.infer<typeof roomActionSchema>;
export const revisionSchema = z.number().int().min(1).max(Number.MAX_SAFE_INTEGER);
export const roomCommandSchema = z.object({ expectedRevision: revisionSchema, action: roomActionSchema }).strict();
export const deleteRoomSchema = z.object({ expectedRevision: revisionSchema }).strict();
export class RoomActionError extends Error {}
export interface RoomDependencies { id(): string; shuffle<T>(cards: T[]): T[] }

export function validateOwnedReference(card: OwnedReference, catalog: CardCatalog): void {
  const base = catalog.cards.find(c => c.id === card.definitionId);
  if (!base) throw new RoomActionError("Unknown catalog card.");
  for (const [key, family, baseFamily] of [
    ["modifierDefinitionId", "asset-modifier", "asset-base"],
    ["roleDefinitionId", "actor-role", "actor-base"],
    ["specialDefinitionId", "actor-special", "actor-base"],
  ] as const) {
    if (card[key] && (base.family !== baseFamily || !catalog.cards.some(c => c.id === card[key] && c.family === family))) {
      throw new RoomActionError(`Invalid ${family} composition.`);
    }
  }
}
function newPlayer(index: number, catalog: CardCatalog, deps: RoomDependencies): RoomState["players"][number] {
  const drawDeck = Object.entries(standardOutcomes).flatMap(([slug, count]) => {
    const definitionId = `outcome:${slug}`;
    if (!catalog.cards.some(c => c.id === definitionId && c.family === "outcome" && c.slug === slug)) throw new RoomActionError("Standard outcome catalog is unavailable.");
    return Array.from({ length: count }, () => ({ instanceId: deps.id(), definitionId }));
  });
  return { id: deps.id(), name: `Player ${index + 1}`, drawDeck: deps.shuffle(drawDeck), hand: [], discard: [], ownedCards: [] };
}
export function createRoomState(input: z.input<typeof createRoomSchema>, catalog: CardCatalog, deps: RoomDependencies): RoomState {
  const { name, playerCount } = createRoomSchema.parse(input);
  return roomStateSchema.parse({ schemaVersion: 1, name, cardSize: "medium", players: Array.from({ length: playerCount }, (_, i) => newPlayer(i, catalog, deps)) });
}
export function applyRoomAction(saved: RoomState, input: RoomAction, catalog: CardCatalog, deps: RoomDependencies): RoomState {
  const state = roomStateSchema.parse(saved); // Zod creates an independent copy.
  const action = roomActionSchema.parse(input);
  if (action.type === "renameRoom") state.name = action.name;
  else if (action.type === "setCardSize") state.cardSize = action.cardSize;
  else if (action.type === "setPlayerCount") {
    state.players = state.players.slice(0, action.playerCount);
    while (state.players.length < action.playerCount) state.players.push(newPlayer(state.players.length, catalog, deps));
  } else {
    const player = state.players.find(p => p.id === action.playerId);
    if (!player) throw new RoomActionError("Player no longer exists.");
    switch (action.type) {
      case "renamePlayer": player.name = action.name; break;
      case "draw": {
        if (!player.drawDeck.length && !player.discard.length) throw new RoomActionError("All 12 outcome cards are in hand.");
        if (!player.drawDeck.length) { player.drawDeck = deps.shuffle(player.discard); player.discard = []; }
        player.hand.push(player.drawDeck.shift()!);
        break;
      }
      case "shuffle": {
        if (!player.drawDeck.length && !player.discard.length) throw new RoomActionError("No cards outside the hand to shuffle.");
        player.drawDeck = deps.shuffle([...player.drawDeck, ...player.discard]); player.discard = []; break;
      }
      case "play": {
        if (action.instanceIds.some(id => !player.hand.some(c => c.instanceId === id))) throw new RoomActionError("A selected card is no longer in the hand.");
        player.discard.push(...action.instanceIds.map(id => player.hand.find(c => c.instanceId === id)!));
        player.hand = player.hand.filter(c => !action.instanceIds.includes(c.instanceId)); break;
      }
      case "addOwnedCard": {
        if (player.ownedCards.length >= 100) throw new RoomActionError("A player can own at most 100 cards.");
        validateOwnedReference(action.card, catalog);
        player.ownedCards.push({ ...action.card, instanceId: deps.id() }); break;
      }
      case "removeOwnedCard": {
        if (!player.ownedCards.some(c => c.instanceId === action.instanceId)) throw new RoomActionError("Owned card no longer exists.");
        player.ownedCards = player.ownedCards.filter(c => c.instanceId !== action.instanceId); break;
      }
    }
  }
  return roomStateSchema.parse(state);
}

const urlsSchema = z.object({ ui: z.string().url(), data: z.string().url() });
const definitionSchema = z.object({ type: z.string(), family: z.string(), slug: z.string(), title: z.string(), description: z.string().optional(), instructions: z.string().optional(), imageUrl: z.string().optional(), unresolved: z.boolean().optional() });
export const roomViewSchema = z.object({
  schemaVersion: z.literal(1), id: roomIdSchema, name: roomName, revision: revisionSchema,
  createdAt: z.string().datetime(), updatedAt: z.string().datetime(), cardContentVersion: z.string(),
  cardSize: cardSizeSchema, urls: urlsSchema,
  players: z.array(playerSchema.omit({ drawDeck: true }).extend({ drawDeck: z.object({ count: z.number().int().min(0).max(12), countsBySlug: z.record(z.number().int().min(0)) }) })).min(1).max(4),
  cardDefinitions: z.record(definitionSchema),
});
export type RoomView = z.infer<typeof roomViewSchema>;
export const roomSummarySchema = z.object({ id: roomIdSchema, name: roomName, playerCount, revision: revisionSchema, updatedAt: z.string().datetime(), urls: urlsSchema });
export type RoomSummary = z.infer<typeof roomSummarySchema>;
export const roomListSchema = z.object({ rooms: z.array(roomSummarySchema), nextCursor: z.string().nullable() });
