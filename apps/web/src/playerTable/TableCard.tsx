import { ActorCard, AssetCard, CardStyleBoundary, GameCard, LayeredCard } from "@mighty-decks/components/react";
import type { CardInstance, RoomView } from "@exiles/spec";
import { tableCardModel } from "./tableCardModel.js";

export function TableCard({ card, definitions }: { card: CardInstance; definitions: RoomView["cardDefinitions"] }) {
  const model = tableCardModel(card, definitions);
  return <div className="table-card" data-definition-id={card.definitionId}><CardStyleBoundary>
    {model.kind === "game" ? <GameCard {...model.props} /> : model.kind === "asset" ? <AssetCard {...model.props} /> : model.kind === "actor" ? <ActorCard {...model.props} /> : model.kind === "custom" ? <LayeredCard {...model.props} /> : <div className="table-card-unknown">{model.title}</div>}
  </CardStyleBoundary></div>;
}
