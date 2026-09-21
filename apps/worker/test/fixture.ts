import { readFile } from "node:fs/promises";
import { build } from "esbuild";
import { Miniflare, convertV4MiniflareOptions } from "miniflare";
import { cardCatalog, contentVersion } from "@mighty-decks/components";

export const catalog = { contentVersion, diagnostics: [], cards: [
  ...cardCatalog.map(c => ({ ...c, type: ({outcome: "OutcomeCard", effect: "EffectCard", stunt: "StuntCard", counter: "CounterCard", location: "LocationCard"} as Record<string, string>)[c.family] ?? (c.family.startsWith("actor") ? "ActorCard" : "AssetCard"), imageUri: c.artworkPath })),
  ...JSON.parse(await readFile(new URL("../../../reference/mighty-decks/character-stunts.json", import.meta.url), "utf8")),
] };
export async function fixture({ migrate = true, currentCatalog = catalog, persistTo = undefined as string | undefined } = {}) {
  const bundle = await build({ entryPoints: ["src/index.ts"], bundle: true, write: false, format: "esm", platform: "browser", target: "es2022" });
  const mf = new Miniflare(convertV4MiniflareOptions({ resourcePersistencePath: persistTo, workers: [{ name: "table", modules: true, script: bundle.outputFiles[0].text, compatibilityDate: "2026-09-20", d1Databases: ["ROOMS_DB"],
    serviceBindings: { ASSETS: async (request) => {
      const path = new URL(request.url).pathname;
      if (path === "/data/cards.json") return Response.json(currentCatalog);
      if (["/", "/ui/"].includes(path)) return new Response(request.method === "HEAD" ? null : '<html><div id="root"></div></html>', { headers: { "content-type": "text/html" } });
      return new Response("missing asset", { status: 404 });
    } },
  }] }));
  const db = await mf.getD1Database("ROOMS_DB");
  if (migrate) {
    const sql = await readFile(new URL("../../../migrations/player-table/0001_rooms.sql", import.meta.url), "utf8");
    await db.exec(sql.replace(/\r?\n/g, " "));
  }
  const request = (path: string, method = "GET", body?: unknown, headers: Record<string, string> = {}) => mf.dispatchFetch(`https://table.example${path}`, { method, headers: { ...(body === undefined ? {} : { "content-type": "application/json" }), ...headers }, ...(body === undefined ? {} : { body: JSON.stringify(body) }) });
  const create = async (name = "Crew", playerCount = 2) => {
    const response = await request("/api/rooms", "POST", { name, playerCount });
    if (response.status !== 201) throw new Error(`create returned ${response.status}: ${await response.text()}`);
    return response.json() as Promise<import("@exiles/spec").RoomView>;
  };
  return { mf, db, request, create };
}
