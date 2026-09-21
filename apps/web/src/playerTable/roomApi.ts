import { roomListSchema, roomViewSchema, type RoomAction } from "@exiles/spec";

export class RoomApiError extends Error {
  constructor(public status: number, message: string) { super(message); }
}
export async function roomRequest(path: string, method = "GET", body?: unknown, signal?: AbortSignal): Promise<unknown> {
  const response = await fetch(path, { method, cache: "no-store", signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(12_000)]) : AbortSignal.timeout(12_000),
    ...(body === undefined ? {} : { headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }),
  });
  const data = response.status === 204 ? undefined : await response.json();
  if (!response.ok) throw new RoomApiError(response.status, data?.error?.message ?? `Request failed (${response.status}).`);
  return data;
}
export const getRoom = async (id: string, signal?: AbortSignal) => roomViewSchema.parse(await roomRequest(`/api/rooms/${id}`, "GET", undefined, signal));
export const listRooms = async (cursor?: string, signal?: AbortSignal) => roomListSchema.parse(await roomRequest(`/api/rooms?limit=20${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ""}`, "GET", undefined, signal));
export const createRoom = async (name: string, playerCount: number) => roomViewSchema.parse(await roomRequest("/api/rooms", "POST", { name, playerCount }));
export const commandRoom = async (id: string, expectedRevision: number, action: RoomAction, signal?: AbortSignal) => roomViewSchema.parse(await roomRequest(`/api/rooms/${id}/actions`, "POST", { expectedRevision, action }, signal));
export const deleteRoom = (id: string, expectedRevision: number) => roomRequest(`/api/rooms/${id}`, "DELETE", { expectedRevision });
