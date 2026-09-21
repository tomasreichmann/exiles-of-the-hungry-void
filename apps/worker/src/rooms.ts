import { z } from "zod";
import { applyRoomAction, createRoomSchema, createRoomState, deleteRoomSchema, RoomActionError, roomCommandSchema, roomIdSchema, type RoomDependencies } from "@exiles/spec";
import { loadCatalog } from "./catalog.js";
import { errorResponse, HttpError, json, parseInput, readInput } from "./http.js";
import { readState, RoomStore } from "./roomStore.js";
import { roomUrls, roomView } from "./roomView.js";

// Rejection sampling avoids modulo bias. Fisher–Yates uses one uniform index per swap.
export function randomBelow(bound: number): number {
  const range = 0x100000000; const ceiling = range - range % bound; const bytes = new Uint32Array(1);
  do { crypto.getRandomValues(bytes); } while (bytes[0] >= ceiling);
  return bytes[0] % bound;
}
const dependencies: RoomDependencies = {
  id: () => crypto.randomUUID(),
  shuffle: <T>(cards: T[]): T[] => {
    const result = [...cards];
    for (let i = result.length - 1; i > 0; i--) { const j = randomBelow(i + 1); [result[i], result[j]] = [result[j], result[i]]; }
    return result;
  },
};
const cursorSchema = z.object({ updatedAt: z.string().datetime(), id: roomIdSchema }).strict();
function cursorValue(value: string | null): z.infer<typeof cursorSchema> | undefined {
  if (value === null) return undefined;
  try { if (value.length > 300) throw new Error(); return cursorSchema.parse(JSON.parse(atob(value))); }
  catch { throw new HttpError(400, "invalid_cursor", "Invalid room-list cursor."); }
}
export async function handleRooms(request: Request, env: Env): Promise<Response> {
  try {
    const url = new URL(request.url);
    const collection = url.pathname === "/api/rooms";
    const match = /^\/api\/rooms\/([^/]+)(\/actions)?$/.exec(url.pathname);
    if (!collection && !match) throw new HttpError(404, "endpoint_not_found", "Unknown room API endpoint.");
    const methods = collection ? ["GET", "POST"] : match![2] ? ["POST"] : ["GET", "DELETE"];
    if (!methods.includes(request.method)) return json({ error: { code: "method_not_allowed", message: "Unsupported method." } }, 405, { Allow: methods.join(", ") });
    if (request.method !== "GET") {
      const origin = request.headers.get("origin");
      if ((origin !== null && origin !== url.origin) || request.headers.get("sec-fetch-site") === "cross-site") throw new HttpError(400, "invalid_origin", "Use the app's own origin for browser changes.");
    }
    const id = match ? parseInput(roomIdSchema, match[1]) : undefined;
    const store = new RoomStore(env.ROOMS_DB);
    if (collection && request.method === "GET") {
      const limit = parseInput(z.coerce.number().int().min(1).max(50), url.searchParams.get("limit") ?? 20);
      const rows = await store.list(limit, cursorValue(url.searchParams.get("cursor")));
      const visible = rows.slice(0, limit); const last = visible.at(-1);
      return json({ rooms: visible.map(row => ({ id: row.id, name: row.name, revision: row.revision, playerCount: readState(row).players.length, updatedAt: row.updated_at, urls: roomUrls(url.origin, row.id) })), nextCursor: rows.length > limit && last ? btoa(JSON.stringify({ updatedAt: last.updated_at, id: last.id })) : null });
    }
    if (collection) {
      const input = await readInput(request, createRoomSchema); const catalog = await loadCatalog(env.ASSETS);
      const row = await store.create(crypto.randomUUID(), createRoomState(input, catalog, dependencies));
      return json(roomView(row, catalog, url.origin), 201, { Location: `/api/rooms/${row.id}` });
    }
    if (request.method === "DELETE") {
      const input = await readInput(request, deleteRoomSchema); await store.delete(id!, input.expectedRevision);
      return new Response(null, { status: 204, headers: { "Cache-Control": "no-store" } });
    }
    if (request.method === "GET") {
      const row = await store.require(id!); return json(roomView(row, await loadCatalog(env.ASSETS), url.origin));
    }
    const input = await readInput(request, roomCommandSchema);
    const row = await store.require(id!);
    if (row.revision !== input.expectedRevision) throw new HttpError(409, "revision_conflict", "Room changed. Refresh and try again.");
    const state = readState(row); const catalog = await loadCatalog(env.ASSETS);
    const updated = await store.update(row, applyRoomAction(state, input.action, catalog, dependencies));
    return json(roomView(updated, catalog, url.origin));
  } catch (error) {
    if (error instanceof HttpError) return errorResponse(error);
    if (error instanceof RoomActionError) return errorResponse(new HttpError(400, "invalid_action", error.message));
    console.error(JSON.stringify({ event: "room_request_failed", error: error instanceof Error ? error.name : "UnknownError" }));
    return errorResponse(new HttpError(503, "service_unavailable", "Rooms are temporarily unavailable. Please retry."));
  }
}
