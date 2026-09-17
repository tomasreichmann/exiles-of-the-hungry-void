import { useMemo, useState } from "react";
import { type JsxEditorProps, useMdastNodeUpdater } from "@mdxeditor/editor";
import type { CardRecord } from "./api.js";
import { resolveCardReference } from "./cardReference.js";

export const CardDisplay = ({ card, type, slug, title }: { card?: CardRecord; type?: string; slug?: string; title?: string }) => (
  <article className={`game-card ${card ? "" : "game-card--unknown"}`} contentEditable={false}>
    <span className="game-card__kind">{type?.replace("Card", "") ?? "Unknown"}</span>
    <strong>{title || card?.title || slug || "Unknown component"}</strong>
    {card?.description ? <p>{card.description}</p> : <p>{card ? card.instructions : `${type ?? "Component"} · ${slug ?? "missing slug"}`}</p>}
    {card?.instructions && card.description ? <small>{card.instructions}</small> : null}
  </article>
);

const PackageCard = ({ cards, card, type, slug, title, modifierSlug }: { cards: CardRecord[]; card?: CardRecord; type?: string; slug?: string; title?: string; modifierSlug?: string }): JSX.Element => {
  const [failed, setFailed] = useState(false);
  const resolved = resolveCardReference(cards, type, slug, modifierSlug);
  if (failed || !resolved.images.length) return <CardDisplay card={card} type={type} slug={slug} title={resolved.diagnostic ?? "Package card artwork could not load."} />;
  return <div className="package-card-images" contentEditable={false}>{resolved.images.map((source) => <img key={source} src={source} alt={card?.title ?? slug ?? "Mighty Decks card"} onError={() => setFailed(true)} />)}</div>;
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
  const modifierSlug = textAttribute(mdastNode, "modifierSlug") ?? "";
  const [open, setOpen] = useState(false);
  const setAttribute = (name: string, value: string): void => {
    const retained = mdastNode.attributes.filter((attribute) => !(attribute.type === "mdxJsxAttribute" && attribute.name === name));
    update({ attributes: value ? [...retained, { type: "mdxJsxAttribute", name, value }] : retained });
  };
  const compatibleCards = cards.filter((card) => {
    if (card.type !== type) return false;
    if (type === "AssetCard") return card.family === "asset-base" || card.family === "asset-modifier";
    return true;
  });
  const slugChoices = type === "AssetCard" ? compatibleCards.filter((card) => card.family === "asset-base") : compatibleCards;
  const modifierChoices = cards.filter((card) => card.family === "asset-modifier");
  return <details className="card-properties" open={open} onToggle={(event) => setOpen((event.target as HTMLDetailsElement).open)} contentEditable={false}><summary>Edit card</summary><label>Type<select aria-label="Card type" value={type} onChange={(event) => setAttribute("type", event.target.value)}>{["OutcomeCard", "EffectCard", "StuntCard", "ActorCard", "CounterCard", "AssetCard"].map((candidate) => <option key={candidate} value={candidate}>{candidate.replace("Card", "")}</option>)}</select></label><label>Slug<select aria-label="Card slug" value={slug} onChange={(event) => setAttribute("slug", event.target.value)}><option value="">Choose a catalog card...</option>{slug && !slugChoices.some((card) => card.slug === slug) ? <option value={slug}>{slug} (unresolved)</option> : null}{slugChoices.map((card) => <option key={card.id} value={card.slug}>{card.title} · {card.family}</option>)}</select></label><label>Title<input aria-label="Card title" value={title} onChange={(event) => setAttribute("title", event.target.value)} /></label>{type === "AssetCard" ? <label>Modifier<select aria-label="Card modifier" value={modifierSlug} onChange={(event) => setAttribute("modifierSlug", event.target.value)}><option value="">No modifier</option>{modifierSlug && !modifierChoices.some((card) => card.slug === modifierSlug) ? <option value={modifierSlug}>{modifierSlug} (unresolved)</option> : null}{modifierChoices.map((card) => <option key={card.id} value={card.slug}>{card.title}</option>)}</select></label> : null}</details>;
};

export const createGameCardEditor = (cards: CardRecord[], editable = false) => ({ mdastNode, descriptor }: JsxEditorProps): JSX.Element => {
  const type = textAttribute(mdastNode, "type");
  const slug = textAttribute(mdastNode, "slug");
  const title = textAttribute(mdastNode, "title");
  const modifierSlug = textAttribute(mdastNode, "modifierSlug");
  const card = useMemo(() => cards.find((candidate) => candidate.type === type && candidate.slug === slug), [cards, slug, type]);
  return <><div className="game-card" contentEditable={false}><PackageCard cards={cards} card={card} type={type} slug={slug} title={title} modifierSlug={modifierSlug} /></div>{editable ? <CardProperties mdastNode={mdastNode} descriptor={descriptor} cards={cards} /> : null}</>;
};
