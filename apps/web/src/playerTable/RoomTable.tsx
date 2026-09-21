import { useEffect, useState } from "react";
import { loadCards, type CardRecord } from "../api.js";
import { useRoom } from "./useRoom.js";
import { Confirmation, CopyLink, NameField } from "./RoomControls.js";
import { PlayerPanel } from "./PlayerPanel.js";
import { TableLink } from "./PlayerTableRoutes.js";

export function RoomTable({ id }: { id: string }) {
  const { room, status, message, deleted, pending, disabled, send, refresh } = useRoom(id);
  const [cards, setCards] = useState<CardRecord[]>([]); const [catalogError, setCatalogError] = useState(false);
  const [catalogRetry, setCatalogRetry] = useState(0);
  const [reduction, setReduction] = useState<{ count: number; revision: number; names: string[] }>();
  useEffect(() => { let alive = true; void loadCards().then(result => { if (alive) { setCards(result.cards); setCatalogError(false); } }, () => { if (alive) setCatalogError(true); }); return () => { alive = false; }; }, [catalogRetry]);
  if (deleted) return <><h1>Room deleted or not found</h1><p>This room is no longer available.</p><TableLink href="/player-table">Back to lobby</TableLink></>;
  if (!room) return <><TableLink href="/player-table">Back to lobby</TableLink><h1>{status === "Loading" ? "Loading room…" : "Room unavailable"}</h1>{message ? <p role="alert">{message}</p> : null}<button onClick={() => void refresh()}>Retry</button></>;
  const changeCount = (count: number) => {
    if (count < room.players.length) setReduction({ count, revision: room.revision, names: room.players.slice(count).map(p => p.name) });
    else void send({ type: "setPlayerCount", playerCount: count });
  };
  return <div className="room-table" data-card-size={room.cardSize}>
    <TableLink href="/player-table">← Back to lobby</TableLink>
    <div className="table-title room-title"><div><h1>{room.name}</h1><NameField label="Room name" value={room.name} maxLength={80} disabled={disabled} onSave={name => send({ type: "renameRoom", name })} /></div><div className="room-sharing"><p className={`sync-status sync-${status.toLowerCase()}`} role="status">{status}{status === "Saved" ? " · All changes synced" : ""}</p><div className="table-actions"><CopyLink url={room.urls.ui}>Copy room link</CopyLink><CopyLink url={room.urls.data}>Copy JSON link for ChatGPT</CopyLink></div></div></div>
    {message ? <p className="table-error" role="alert">{message} <button disabled={pending} onClick={() => void refresh()}>Refresh saved room</button></p> : null}
    {catalogError ? <p className="table-error" role="alert">The card picker could not load. Saved cards are still available. <button onClick={() => setCatalogRetry(n => n + 1)}>Retry catalog</button></p> : null}
    <div className="table-settings"><div className="setting-group" role="group" aria-label="Player count"><span>Players</span>{[1, 2, 3, 4].map(count => <button key={count} aria-label={`${count} ${count === 1 ? "player" : "players"}`} aria-pressed={count === room.players.length} disabled={disabled || count === room.players.length} onClick={() => changeCount(count)}>{count}</button>)}<small>{room.players.length} of 4 seats in use</small></div><div className="setting-group" role="group" aria-label="Card size"><span>Card size</span>{(["small", "medium", "large"] as const).map(size => <button key={size} aria-label={`${size[0].toUpperCase() + size.slice(1)} cards`} aria-pressed={room.cardSize === size} disabled={disabled || room.cardSize === size} onClick={() => void send({ type: "setCardSize", cardSize: size })}>{size[0].toUpperCase()}</button>)}<small>All players</small></div></div>
    {room.players.map((player, index) => <PlayerPanel key={player.id} player={player} index={index} definitions={room.cardDefinitions} cards={cards} disabled={disabled} send={send} />)}
    {reduction ? <Confirmation title="Remove trailing players?" confirm="Remove players" disabled={pending} onCancel={() => setReduction(undefined)} onConfirm={() => { void send({ type: "setPlayerCount", playerCount: reduction.count }, reduction.revision).then(() => setReduction(undefined)); }}>Remove {reduction.names.join(", ")} and all their cards? The remaining players keep their cards.</Confirmation> : null}
  </div>;
}
