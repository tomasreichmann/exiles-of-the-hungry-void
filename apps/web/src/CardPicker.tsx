import { useState } from "react";
import type { OwnedReference } from "@exiles/spec";
import type { CardRecord } from "./api.js";

export function CardPicker({ cards, onAdd, label = "Insert card", disabled = false, compositions = false }: {
  cards: CardRecord[]; onAdd: (card: CardRecord, reference: OwnedReference) => void;
  label?: string; disabled?: boolean; compositions?: boolean;
}) {
  const [id, setId] = useState("");
  const [layers, setLayers] = useState<Partial<OwnedReference>>({});
  const card = cards.find(c => c.id === id);
  const layer = (name: string, family: string, key: keyof Omit<OwnedReference, "definitionId">) => <label>{name}<select aria-label={name} value={layers[key] ?? ""} disabled={disabled} onChange={e => setLayers(current => ({ ...current, [key]: e.target.value || undefined }))}>
    <option value="">No {name.toLowerCase()}</option>{cards.filter(c => c.family === family).map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
  </select></label>;
  return <div className="card-picker">
    <select aria-label={label} value={id} disabled={disabled} onChange={e => { setId(e.target.value); setLayers({}); }}>
      <option value="">Insert a card...</option>{cards.map(c => <option key={c.id} value={c.id}>{c.type.replace("Card", "")} / {c.title} · {c.family}</option>)}
    </select>
    {compositions && card?.family === "asset-base" ? layer("Modifier", "asset-modifier", "modifierDefinitionId") : null}
    {compositions && card?.family === "actor-base" ? <>{layer("Role", "actor-role", "roleDefinitionId")}{layer("Special", "actor-special", "specialDefinitionId")}</> : null}
    <button type="button" disabled={disabled || !card} onClick={() => card && onAdd(card, { definitionId: card.id, ...layers })}>Add card</button>
  </div>;
}
