import { useEffect, useMemo, useState } from "react";
import { type JsxEditorProps, useMdastNodeUpdater } from "@mdxeditor/editor";
import type { CardRecord } from "./api.js";
import { resolveCardReference } from "./cardReference.js";

export const CardDisplay = ({ card, type, slug, title }: { card?: CardRecord; type?: string; slug?: string; title?: string }) => (
  <span className={`game-card__fallback ${card ? "" : "game-card--unknown"}`} contentEditable={false}>
    <span className="game-card__kind">{type?.replace("Card", "") ?? "Unknown"}</span>
    <strong>{title || card?.title || slug || "Unknown component"}</strong>
    {card?.description ? <span className="game-card__copy">{card.description}</span> : <span className="game-card__copy">{card ? card.instructions : `${type ?? "Component"} · ${slug ?? "missing slug"}`}</span>}
    {card?.instructions && card.description ? <small>{card.instructions}</small> : null}
  </span>
);

const PackageCard = ({ cards, card, type, slug, title, modifierSlug, roleSlug, specialSlug }: { cards: CardRecord[]; card?: CardRecord; type?: string; slug?: string; title?: string; modifierSlug?: string; roleSlug?: string; specialSlug?: string }): JSX.Element => {
  const reference = { type, slug, modifierSlug, roleSlug, specialSlug };
  const resolved = resolveCardReference(cards, reference);
  const [failed, setFailed] = useState<string[]>([]);
  useEffect(() => setFailed([]), [type, slug, modifierSlug, roleSlug, specialSlug]);
  const visibleLayers = resolved.layers.filter((candidate) => !failed.includes(candidate.src));
  if (card?.family === "exiles-stunt") return <span className="character-stunt" contentEditable={false} aria-label={card.title}>
    <span className="game-card__kind">Character Stunt</span>
    {card.imageUri ? <img src={card.imageUri} alt="" /> : null}
    <strong>{card.title}</strong>
    <span className="game-card__copy">{card.description}</span>
    {card.instructions ? <small>{card.instructions}</small> : null}
  </span>;
  const compositionName = resolved.layers.map((candidate) => candidate.title).join(" with ") || card?.title || slug || "Mighty Decks card";
  if (!visibleLayers.length) return <CardDisplay card={card} type={type} slug={slug} title={resolved.diagnostics[0] ?? "Package card artwork could not load."} />;
  return <span className="package-card" contentEditable={false} aria-label={compositionName}><span className="package-card-images">{visibleLayers.map((candidate) => <img key={candidate.src} src={candidate.src} alt="" onError={() => setFailed((current) => current.includes(candidate.src) ? current : [...current, candidate.src])} />)}</span>{resolved.diagnostics.map((diagnostic) => <span className="package-card__diagnostic" key={diagnostic}>{diagnostic}</span>)}</span>;
};

const textAttribute = (node: JsxEditorProps["mdastNode"], name: string): string | undefined => {
  const attribute = node.attributes.find((candidate) => candidate.type === "mdxJsxAttribute" && candidate.name === name);
  return typeof attribute?.value === "string" ? attribute.value : undefined;
};

const CardProperties = ({ mdastNode, cards }: JsxEditorProps & { cards: CardRecord[] }): JSX.Element => {
  const update = useMdastNodeUpdater();
  const type = textAttribute(mdastNode, "type") ?? "StuntCard";
  const slug = textAttribute(mdastNode, "slug") ?? "";
  const title = textAttribute(mdastNode, "title") ?? "";
  const size = textAttribute(mdastNode, "size") ?? "";
  const modifierSlug = textAttribute(mdastNode, "modifierSlug") ?? "";
  const roleSlug = textAttribute(mdastNode, "roleSlug") ?? "";
  const specialSlug = textAttribute(mdastNode, "specialSlug") ?? "";
  const [open, setOpen] = useState(false);
  const setAttribute = (name: string, value: string): void => {
    const retained = mdastNode.attributes.filter((attribute) => !(attribute.type === "mdxJsxAttribute" && attribute.name === name));
    update({ attributes: value ? [...retained, { type: "mdxJsxAttribute", name, value }] : retained });
  };
  const setType = (value: string): void => {
    const retained = mdastNode.attributes.filter((attribute) => !(attribute.type === "mdxJsxAttribute" && ["type", "modifierSlug", "roleSlug", "specialSlug"].includes(attribute.name)));
    update({ attributes: [...retained, { type: "mdxJsxAttribute", name: "type", value }] });
  };
  const compatibleCards = cards.filter((card) => {
    if (card.type !== type) return false;
    if (type === "AssetCard") return card.family === "asset-base" || card.family === "asset-modifier";
    if (type === "ActorCard") return card.family === "actor-base" || card.family === "actor-role" || card.family === "actor-special";
    return true;
  });
  const slugChoices = type === "AssetCard" ? compatibleCards.filter((card) => card.family === "asset-base") : type === "ActorCard" ? compatibleCards.filter((card) => card.family === "actor-base") : compatibleCards;
  const modifierChoices = cards.filter((card) => card.family === "asset-modifier");
  const roleChoices = cards.filter((card) => card.family === "actor-role");
  const specialChoices = cards.filter((card) => card.family === "actor-special");
  const selector = (label: string, value: string, name: string, choices: CardRecord[]) => <label>{label}<select aria-label={`Card ${label.toLowerCase()}`} value={value} onChange={(event) => setAttribute(name, event.target.value)}><option value="">No {label.toLowerCase()}</option>{value && !choices.some((card) => card.slug === value) ? <option value={value}>{value} (unresolved)</option> : null}{choices.map((card) => <option key={card.id} value={card.slug}>{card.title}</option>)}</select></label>;
  return <details className="card-properties" open={open} onToggle={(event) => setOpen((event.target as HTMLDetailsElement).open)} contentEditable={false}><summary>Edit card</summary><label>Size<select aria-label="Card size" value={size} onChange={(event) => setAttribute("size", event.target.value)}><option value="">Default</option>{size && !["small", "medium", "large"].includes(size) ? <option value={size}>{size} (unrecognized)</option> : null}<option value="small">Small</option><option value="medium">Medium</option><option value="large">Large</option></select></label><label>Type<select aria-label="Card type" value={type} onChange={(event) => setType(event.target.value)}>{["OutcomeCard", "EffectCard", "StuntCard", "ActorCard", "CounterCard", "AssetCard", "LocationCard"].map((candidate) => <option key={candidate} value={candidate}>{candidate.replace("Card", "")}</option>)}</select></label><label>Slug<select aria-label="Card slug" value={slug} onChange={(event) => setAttribute("slug", event.target.value)}><option value="">Choose a catalog card...</option>{slug && !slugChoices.some((card) => card.slug === slug) ? <option value={slug}>{slug} (unresolved)</option> : null}{slugChoices.map((card) => <option key={card.id} value={card.slug}>{card.title} · {card.family}</option>)}</select></label><label>Title<input aria-label="Card title" value={title} onChange={(event) => setAttribute("title", event.target.value)} /></label>{type === "AssetCard" ? selector("Modifier", modifierSlug, "modifierSlug", modifierChoices) : null}{type === "ActorCard" ? <>{selector("Role", roleSlug, "roleSlug", roleChoices)}{selector("Special", specialSlug, "specialSlug", specialChoices)}</> : null}</details>;
};

export const createGameCardEditor = (cards: CardRecord[], editable = false) => ({ mdastNode, descriptor }: JsxEditorProps): JSX.Element => {
  const type = textAttribute(mdastNode, "type");
  const slug = textAttribute(mdastNode, "slug");
  const title = textAttribute(mdastNode, "title");
  const size = textAttribute(mdastNode, "size");
  const modifierSlug = textAttribute(mdastNode, "modifierSlug");
  const roleSlug = textAttribute(mdastNode, "roleSlug");
  const specialSlug = textAttribute(mdastNode, "specialSlug");
  const card = useMemo(() => cards.find((candidate) => candidate.type === type && candidate.slug === slug), [cards, slug, type]);
  return <span data-card-size={size} className={`game-card-item${type === "CounterCard" ? " game-card-item--counter" : ""}`}><span className="game-card" contentEditable={false}><PackageCard cards={cards} card={card} type={type} slug={slug} title={title} modifierSlug={modifierSlug} roleSlug={roleSlug} specialSlug={specialSlug} /></span>{editable ? <CardProperties mdastNode={mdastNode} descriptor={descriptor} cards={cards} /> : null}</span>;
};
