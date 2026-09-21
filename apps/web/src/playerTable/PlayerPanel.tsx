import { useEffect, useState } from "react";
import type { RoomAction, RoomView } from "@exiles/spec";
import type { CardRecord } from "../api.js";
import { CardPicker } from "../CardPicker.js";
import { TableCard } from "./TableCard.js";
import { NameField } from "./RoomControls.js";

export function PlayerPanel({ player, index, definitions, cards, disabled, send }: {
  player: RoomView["players"][number]; index: number; definitions: RoomView["cardDefinitions"];
  cards: CardRecord[]; disabled: boolean; send: (action: RoomAction) => Promise<boolean>;
}) {
  const [collapsed, setCollapsed] = useState(false); const [selected, setSelected] = useState<string[]>([]);
  useEffect(() => { setSelected(ids => { const valid = ids.filter(id => player.hand.some(c => c.instanceId === id)); return valid.length === ids.length ? ids : valid; }); }, [player.hand]);
  const selectedIds = selected.filter(id => player.hand.some(c => c.instanceId === id));
  const action = (type: "draw" | "shuffle") => void send({ type, playerId: player.id });
  const outsideHand = player.drawDeck.count + player.discard.length;
  const top = player.discard.at(-1);
  return <section className="player-panel" aria-label={player.name}>
    <header className="player-header"><span className="player-number">{index + 1}</span><NameField label="Player name" value={player.name} maxLength={40} disabled={disabled} onSave={name => send({ type: "renamePlayer", playerId: player.id, name })} /><p>Standard outcome deck / 12 cards</p><button className="collapse-player" aria-expanded={!collapsed} aria-controls={`player-${player.id}`} onClick={() => setCollapsed(value => !value)}>{collapsed ? "Expand" : "Collapse"}</button></header>
    <div id={`player-${player.id}`} hidden={collapsed} className="player-zones">
      <div className="deck-zone"><div className="piles"><div><h3>Draw deck / {player.drawDeck.count}</h3><button className="deck-back" aria-label="Draw one card" disabled={disabled || !outsideHand} onClick={() => action("draw")}><span>MIGHTY<br />DECKS</span><small>{player.drawDeck.count ? "Click to draw" : player.discard.length ? "Recycle & draw" : "All cards in hand"}</small></button></div><div><h3>Discard / {player.discard.length}</h3>{top ? <TableCard card={top} definitions={definitions} /> : <div className="empty-discard"><span>No discards</span></div>}</div></div>
        <button className="shuffle-button" disabled={disabled || !outsideHand} onClick={() => action("shuffle")}>Shuffle discard + deck</button>
        {!outsideHand ? <p className="table-hint">All 12 cards are in hand. Play cards before drawing or shuffling.</p> : null}
        {player.discard.length ? <details className="discard-history"><summary>Inspect all discards ({player.discard.length})</summary><div className="card-spread">{player.discard.map(c => <TableCard key={c.instanceId} card={c} definitions={definitions} />)}</div></details> : null}
      </div>
      <div className="hand-zone"><h3>Outcome hand / {player.hand.length}</h3><div className="card-spread hand-spread">{player.hand.map(card => {
        const pressed = selectedIds.includes(card.instanceId); const title = definitions[card.definitionId]?.title ?? card.definitionId;
        return <div className="selectable-card" key={card.instanceId}><TableCard card={card} definitions={definitions} /><button className="hand-card" data-instance-id={card.instanceId} aria-label={`Select ${title}`} aria-pressed={pressed} disabled={disabled} onClick={() => setSelected(ids => ids.includes(card.instanceId) ? ids.filter(id => id !== card.instanceId) : [...ids, card.instanceId])}><span className="selection-check" aria-hidden="true">{pressed ? "✓" : ""}</span></button></div>;
      })}</div>{!player.hand.length ? <p className="table-hint hand-empty">Draw from your deck when you’re ready.</p> : null}<div className="hand-actions"><span className="table-hint">{selectedIds.length ? `${selectedIds.length} selected` : "Click cards to select them."}</span><button className="primary" aria-label="Play selected" disabled={disabled || !selectedIds.length} onClick={() => void send({ type: "play", playerId: player.id, instanceIds: selectedIds })}>Play{selectedIds.length ? ` (${selectedIds.length})` : ""}</button></div></div>
      <div className="owned-zone"><h3>Owned cards / {player.ownedCards.length}</h3><div className="card-spread owned-spread">{player.ownedCards.map(card => <div className="owned-card" data-instance-id={card.instanceId} key={card.instanceId}><TableCard card={card} definitions={definitions} /><button className="remove-card" disabled={disabled} aria-label={`Remove ${definitions[card.definitionId]?.title ?? card.definitionId}`} onClick={() => void send({ type: "removeOwnedCard", playerId: player.id, instanceId: card.instanceId })}>×</button></div>)}</div>{!player.ownedCards.length ? <p className="table-hint owned-empty">Stunts, assets, effects, and allies belong here.</p> : null}<CardPicker cards={cards} label="Add owned card" disabled={disabled || player.ownedCards.length >= 100} compositions onAdd={(_card, card) => void send({ type: "addOwnedCard", playerId: player.id, card })} />{player.ownedCards.length >= 100 ? <p className="table-hint">100-card limit reached.</p> : null}</div>
    </div>
  </section>;
}
