import { roomStateSchema, type RoomState } from "@exiles/spec";
import { HttpError } from "./http.js";

export interface RoomRow { id: string; name: string; revision: number; schema_version: number; state_json: string; created_at: string; updated_at: string }
const columns = "id, name, revision, schema_version, state_json, created_at, updated_at";
export function readState(row: RoomRow): RoomState {
  if (row.schema_version !== 1) throw new Error("Unsupported persisted schema");
  const state = roomStateSchema.parse(JSON.parse(row.state_json));
  if (state.name !== row.name) throw new Error("Invalid persisted room name");
  return state;
}
function serialize(state: RoomState): string {
  const text = JSON.stringify(roomStateSchema.parse(state));
  if (new TextEncoder().encode(text).byteLength > 256 * 1024) throw new HttpError(413, "room_too_large", "Room exceeds the saved-state limit.");
  return text;
}
export class RoomStore {
  private db: D1DatabaseSession;
  constructor(db: Env["ROOMS_DB"]) { this.db = db.withSession("first-primary"); }
  get(id: string): Promise<RoomRow | null> { return this.db.prepare(`SELECT ${columns} FROM rooms WHERE id = ?`).bind(id).first<RoomRow>(); }
  async require(id: string): Promise<RoomRow> {
    const row = await this.get(id);
    if (!row) throw new HttpError(404, "room_not_found", "Room deleted or not found.");
    return row;
  }
  async create(id: string, state: RoomState): Promise<RoomRow> {
    const now = new Date().toISOString();
    const row = await this.db.prepare(`INSERT INTO rooms (id, name, state_json, created_at, updated_at) VALUES (?, ?, ?, ?, ?) RETURNING ${columns}`).bind(id, state.name, serialize(state), now, now).first<RoomRow>();
    if (!row) throw new Error("Insert failed"); return row;
  }
  async list(limit: number, cursor?: { updatedAt: string; id: string }): Promise<RoomRow[]> {
    const statement = cursor
      ? this.db.prepare(`SELECT ${columns} FROM rooms WHERE (updated_at, id) < (?, ?) ORDER BY updated_at DESC, id DESC LIMIT ?`).bind(cursor.updatedAt, cursor.id, limit + 1)
      : this.db.prepare(`SELECT ${columns} FROM rooms ORDER BY updated_at DESC, id DESC LIMIT ?`).bind(limit + 1);
    return (await statement.all<RoomRow>()).results;
  }
  async update(row: RoomRow, state: RoomState): Promise<RoomRow> {
    const now = new Date(Math.max(Date.now(), Date.parse(row.updated_at) + 1)).toISOString();
    const updated = await this.db.prepare(`UPDATE rooms SET name = ?, state_json = ?, revision = revision + 1, updated_at = ? WHERE id = ? AND revision = ? RETURNING ${columns}`).bind(state.name, serialize(state), now, row.id, row.revision).first<RoomRow>();
    if (!updated) { await this.require(row.id); throw new HttpError(409, "revision_conflict", "Room changed. Refresh and try again."); }
    return updated;
  }
  async delete(id: string, revision: number): Promise<void> {
    const deleted = await this.db.prepare("DELETE FROM rooms WHERE id = ? AND revision = ? RETURNING id").bind(id, revision).first();
    if (!deleted) { await this.require(id); throw new HttpError(409, "revision_conflict", "Room changed. Refresh before deleting."); }
  }
}
