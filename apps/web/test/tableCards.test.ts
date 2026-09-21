import assert from "node:assert/strict";
import test from "node:test";
import { cardCatalog } from "@mighty-decks/components";
import * as adapter from "../src/playerTable/tableCardModel.js";

const definitions = Object.fromEntries(cardCatalog.map(c => [c.id, { ...c, type: "unused legacy type" }]));
test("maps catalog families to actual package props", () => {
  for (const family of ["outcome", "stunt", "effect", "counter", "location"]) {
    const card = cardCatalog.find(c => c.family === family)!;
    const result = adapter.tableCardModel({ instanceId: "copy", definitionId: card.id }, definitions);
    assert.equal(result.kind, "game"); assert.equal(result.props.type, family); assert.equal(result.props.slug, card.slug);
  }
});
test("asset and actor compositions retain saved layer references", () => {
  const base = cardCatalog.find(c => c.family === "asset-base")!;
  const modifier = cardCatalog.find(c => c.family === "asset-modifier")!;
  const asset = adapter.tableCardModel({ instanceId: "copy", definitionId: base.id, modifierDefinitionId: modifier.id }, definitions);
  assert.equal(asset.kind, "asset"); assert.equal(asset.props.baseAssetSlug, base.slug); assert.equal(asset.props.modifierSlug, modifier.slug);
  const actor = cardCatalog.find(c => c.family === "actor-base")!;
  const role = cardCatalog.find(c => c.family === "actor-role")!;
  const special = cardCatalog.find(c => c.family === "actor-special")!;
  const result = adapter.tableCardModel({ instanceId: "copy", definitionId: actor.id, roleDefinitionId: role.id, specialDefinitionId: special.id }, definitions);
  assert.equal(result.kind, "actor"); assert.equal(result.props.baseLayerSlug, actor.slug); assert.equal(result.props.tacticalRoleSlug, role.slug); assert.equal(result.props.tacticalSpecialSlug, special.slug);
});
test("project stunts use LayeredCard and unresolved references remain visible", () => {
  const local = { type: "StuntCard", family: "exiles-stunt", slug: "custom", title: "Custom", description: "Rules", instructions: "Cost", imageUrl: "/assets/custom.png" };
  const result = adapter.tableCardModel({ instanceId: "copy", definitionId: "custom" }, { custom: local });
  assert.equal(result.kind, "custom"); assert.equal(result.props.nounEffect, "Rules"); assert.equal(result.props.adjectiveEffect, "Cost");
  assert.equal(adapter.tableCardModel({ instanceId: "copy", definitionId: "removed" }, {}).kind, "unknown");
  const base = cardCatalog.find(c => c.family === "asset-base")!;
  assert.equal(adapter.tableCardModel({ instanceId: "copy", definitionId: base.id, modifierDefinitionId: "removed" }, definitions).kind, "unknown");
});
