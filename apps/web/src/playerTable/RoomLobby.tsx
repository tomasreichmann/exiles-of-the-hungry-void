import { useCallback, useEffect, useRef, useState } from "react";
import type { RoomSummary } from "@exiles/spec";
import { createRoom, deleteRoom, listRooms, RoomApiError } from "./roomApi.js";
import { Link, useNavigate } from "react-router-dom";
import { Confirmation, CopyLink } from "./RoomControls.js";

export function RoomLobby() {
  const navigate = useNavigate();
  const [rooms, setRooms] = useState<RoomSummary[]>([]); const [cursor, setCursor] = useState<string | null>(null);
  const [loading, setLoading] = useState(true); const [error, setError] = useState("");
  const [name, setName] = useState(""); const [count, setCount] = useState(2);
  const [pending, setPending] = useState(false); const busy = useRef(false);
  const [deleting, setDeleting] = useState<RoomSummary>(); const sequence = useRef(0);
  const lifecycle = useRef(0);
  const load = useCallback(async (next?: string) => {
    const request = ++sequence.current; setLoading(true);
    try { const result = await listRooms(next); if (sequence.current !== request) return;
      setRooms(current => next ? [...current, ...result.rooms.filter(room => !current.some(existing => existing.id === room.id))] : result.rooms); setCursor(result.nextCursor);
    } catch { if (sequence.current === request) setError("Rooms could not be loaded. Try again."); }
    finally { if (sequence.current === request) setLoading(false); }
  }, []);
  useEffect(() => { void load(); return () => { ++sequence.current; ++lifecycle.current; }; }, [load]);
  const create = async () => {
    if (busy.current || !name.trim()) return; busy.current = true; setPending(true); setError("");
    const generation = lifecycle.current;
    try { const room = await createRoom(name.trim(), count); if (generation === lifecycle.current) navigate(`/player-table/rooms/${room.id}`); }
    catch (error) { if (generation !== lifecycle.current) return; await load(); if (generation === lifecycle.current) setError(error instanceof RoomApiError && error.status === 400 ? error.message : "Creation could not be confirmed. Check the refreshed room list before creating another room."); }
    finally { busy.current = false; if (generation === lifecycle.current) setPending(false); }
  };
  const remove = async () => {
    if (!deleting || busy.current) return; busy.current = true; setPending(true); setError("");
    const generation = lifecycle.current;
    try { await deleteRoom(deleting.id, deleting.revision); if (generation !== lifecycle.current) return; setDeleting(undefined); await load(); }
    catch (error) { if (generation !== lifecycle.current) return; setDeleting(undefined); await load(); if (generation === lifecycle.current) setError(error instanceof RoomApiError && error.status === 409 ? "That room changed. Review it before confirming deletion again." : "Deletion could not be confirmed. Check the refreshed room list."); }
    finally { busy.current = false; if (generation === lifecycle.current) setPending(false); }
  };
  return <>
    <div className="table-title"><div><h1>Player table</h1><p>Your crew’s cards, ready to play.</p></div><span>Shared rooms</span></div>
    <p className="public-notice">No accounts: anyone who can reach this app can see, change, and delete every room.</p>
    <form className="room-create" onSubmit={e => { e.preventDefault(); void create(); }}><label>Room name<input required maxLength={80} value={name} placeholder="Friday crew" disabled={pending} onChange={e => setName(e.target.value)} /></label><label>Initial players<select value={count} disabled={pending} onChange={e => setCount(Number(e.target.value))}>{[1, 2, 3, 4].map(n => <option key={n} value={n}>{n} {n === 1 ? "player" : "players"}</option>)}</select></label><button className="primary" disabled={pending || !name.trim()}>{pending ? "Working…" : "Create room"}</button></form>
    <div className="room-list-heading"><h2>Rooms</h2><button disabled={loading || pending} onClick={() => { setError(""); void load(); }}>Refresh rooms</button></div>
    {error ? <p className="table-error" role="alert">{error} <button disabled={pending} onClick={() => { setError(""); void load(); }}>Retry</button></p> : null}
    {loading ? <p role="status">Loading rooms…</p> : null}
    {!loading && !rooms.length && !error ? <div className="room-empty"><h3>A place for your crew</h3><p>Create a room, then share its link to play together. Each player starts with a fresh outcome deck.</p></div> : null}
    <ul className="room-list">{rooms.map(room => <li key={room.id}><div><h3><Link to={`/player-table/rooms/${room.id}`}>{room.name}</Link></h3><p>{room.playerCount} {room.playerCount === 1 ? "player" : "players"} · Updated <time dateTime={room.updatedAt}>{new Date(room.updatedAt).toLocaleString()}</time></p></div><div className="table-actions"><Link className="table-button primary" to={`/player-table/rooms/${room.id}`}>Open</Link><CopyLink url={room.urls.ui}>Copy link</CopyLink><button className="danger" aria-label={`Delete ${room.name}`} disabled={pending} onClick={() => setDeleting(room)}>Delete</button></div></li>)}</ul>
    {cursor ? <button disabled={loading || pending} onClick={() => void load(cursor)}>Load more rooms</button> : null}
    {deleting ? <Confirmation title={`Delete ${deleting.name}?`} confirm="Delete room" disabled={pending} onCancel={() => setDeleting(undefined)} onConfirm={() => void remove()}>Delete “{deleting.name}” and all its players and cards? This cannot be undone.</Confirmation> : null}
  </>;
}
