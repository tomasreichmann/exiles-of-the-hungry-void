import assert from "node:assert/strict";
import { mkdtemp, mkdir, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { buildApp } from "../src/app.js";

const createApp = async () => {
  const root = await mkdtemp(join(tmpdir(), "exiles-api-"));
  await mkdir(join(root, "encounters"));
  await mkdir(join(root, "apps", "web", "dist"), { recursive: true });
  await mkdir(join(root, "apps", "web", "dist", "assets"));
  await writeFile(join(root, "apps", "web", "dist", "index.html"), '<script src="/ui/assets/app.js"></script><main>local editor</main>');
  await writeFile(join(root, "apps", "web", "dist", "assets", "app.js"), "window.localEditor = true;");
  await mkdir(join(root, "reference", "mighty-decks"), { recursive: true });
  await mkdir(join(root, "assets", "scenes"), { recursive: true });
  await writeFile(join(root, "assets", "scenes", "relay.png"), "fixture image");
  await writeFile(
    join(root, "encounters", "relay.md"),
    "---\ntitle: Relay\nsize: M\n---\n\n# Relay\n",
    "utf8",
  );
  await writeFile(join(root, "reference", "mighty-decks", "outcomes-en.csv"), "slug,title,icon,description,instructions,count,deck\nspecial,Special action,/outcome.png,Act,3 Effect,1,base\n");
  await writeFile(join(root, "reference", "mighty-decks", "effects-en.csv"), "slug,title,icon,effect,count,deck\ninjury,Injury,/injury.png,Hurt,4,base\n");
  await writeFile(join(root, "reference", "mighty-decks", "stunts-en.csv"), "slug,title,icon,requirements,effect,deck,count\ntinkerer,Tinkerer,/tinkerer.png,Repair,Fix,Brawler,1\n");
  await writeFile(join(root, "reference", "mighty-decks", "actor-cards.csv"), "card_type,slug,name,deck,count,toughness,toughness_bonus,speed,special,actions_json,action_bonuses_json,is_modifier\ntactical_role,minion,Minion,base,4,,,,,,,false\n");
  await writeFile(join(root, "reference", "mighty-decks", "asset-cards.csv"), "card_type,slug,title,image_uri,effect,deck,group,is_modifier\nbase,base_tools,Tools,/tools.png,Fix,base,Asset Base,false\n");
  return buildApp({ adventureRoot: root });
};

test("serves document summaries and a document through the loopback API", async () => {
  const app = await createApp();

  const list = await app.inject({ method: "GET", url: "/api/documents" });
  const document = await app.inject({ method: "GET", url: "/api/documents/relay" });

  assert.equal(list.statusCode, 200);
  assert.equal(list.json()[0].title, "Relay");
  assert.equal(document.statusCode, 200);
  assert.match(document.json().source, /# Relay/);
  await app.close();
});

test("serves the installed built editor for browser routes", async () => {
  const app = await createApp();

  const response = await app.inject({ method: "GET", url: "/" });

  assert.equal(response.statusCode, 200);
  assert.match(response.body, /Exiles of the Hungry Void/);
  const assetPath = response.body.match(/src="(\/ui\/assets\/[^\"]+\.js)"/)?.[1];
  assert.ok(assetPath);

  const asset = await app.inject({ method: "GET", url: assetPath });
  assert.equal(asset.statusCode, 200);
  assert.match(asset.headers["content-type"] ?? "", /javascript/);
  await app.close();
});

test("built editor serves document deep links without swallowing missing resources", async () => {
  const app = await createApp();
  for (const path of ["/documents/relay", "/documents/relay/", "/ui/documents/relay", "/ui/documents/relay/"]) {
    const response = await app.inject({ method: "GET", url: path });
    assert.equal(response.statusCode, 200, path);
    assert.match(response.headers["content-type"] ?? "", /text\/html/, path);
    assert.match(response.body, /Exiles of the Hungry Void/, path);
    const head = await app.inject({ method: "HEAD", url: path });
    assert.equal(head.statusCode, 200, path);
  }
  assert.equal((await app.inject({ method: "GET", url: "/ui/assets/missing.js" })).statusCode, 404);
  assert.equal((await app.inject({ method: "GET", url: "/api/documents/missing" })).statusCode, 404);
  await app.close();
});

test("serves the package card catalog", async () => {
  const app = await createApp();

  const response = await app.inject({ method: "GET", url: "/api/cards" });

  assert.equal(response.statusCode, 200);
  assert.equal(response.json().contentVersion, "2026-09-18");
  assert.equal(response.json().cards[0].id, "outcome:special-action");
  await app.close();
});

test("serves only contained local assets with a media type", async () => {
  const app = await createApp();
  const image = await app.inject({ method: "GET", url: "/api/assets?path=assets/scenes/relay.png" });
  const escaped = await app.inject({ method: "GET", url: "/api/assets?path=../package.json" });

  assert.equal(image.statusCode, 200);
  assert.equal(image.headers["content-type"], "image/png");
  assert.equal(image.body, "fixture image");
  assert.equal(escaped.statusCode, 404);
  await app.close();
});

test("returns conflict instead of overwriting a stale document", async () => {
  const app = await createApp();
  const loaded = await app.inject({ method: "GET", url: "/api/documents/relay" });
  const document = loaded.json();

  const firstSave = await app.inject({
    method: "PUT",
    url: "/api/documents/relay",
    payload: { source: "# Changed\n", expectedVersion: document.version },
  });
  const staleSave = await app.inject({
    method: "PUT",
    url: "/api/documents/relay",
    payload: { source: "# Stale\n", expectedVersion: document.version },
  });

  assert.equal(firstSave.statusCode, 200);
  assert.equal(staleSave.statusCode, 409);
  await app.close();
});
