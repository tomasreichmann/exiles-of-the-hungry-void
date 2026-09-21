import { cardCatalogSchema, type CardCatalog } from "@exiles/spec";
import { readBounded } from "./http.js";

// Only immutable deployment data is retained. Never retain a room or in-flight I/O here.
let deploymentCatalog: CardCatalog | undefined;
export async function loadCatalog(assets: Env["ASSETS"]): Promise<CardCatalog> {
  if (deploymentCatalog) return deploymentCatalog;
  const response = await assets.fetch(new Request("https://assets.internal/data/cards.json"));
  if (!response.ok) throw new Error("Catalog unavailable");
  const catalog = cardCatalogSchema.parse(JSON.parse(await readBounded(response.body, 2 * 1024 * 1024)));
  if (catalog.cards.length > 5000 || new Set(catalog.cards.map(c => c.id)).size !== catalog.cards.length) throw new Error("Invalid catalog");
  deploymentCatalog = catalog;
  return catalog;
}
