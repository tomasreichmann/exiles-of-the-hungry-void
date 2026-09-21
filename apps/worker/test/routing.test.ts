import assert from "node:assert/strict";
import test from "node:test";
import { fixture } from "./fixture.js";

test("only supported table paths serve the shell; API failures never serve HTML", async t => {
  const f = await fixture(); t.after(() => f.mf.dispose());
  for (const path of ["/player-table", "/player-table/", "/player-table/rooms/00000000-0000-4000-8000-000000000001", "/ui/player-table", "/ui/player-table/rooms/00000000-0000-4000-8000-000000000001", "/", "/ui/"]) {
    const get = await f.request(path); assert.equal(get.status, 200, path); assert.match(await get.text(), /id="root"/);
    const head = await f.request(path, "HEAD"); assert.equal(head.status, 200); assert.equal(await head.text(), "");
  }
  for (const path of ["/player-tables", "/player-table/unknown", "/player-table/rooms/bad", "/assets/missing.png", "/mighty-decks/missing.png", "/data/missing.json"]) assert.equal((await f.request(path)).status, 404, path);
  assert.equal((await f.request("/player-table", "POST", {})).status, 405);
  for (const path of ["/api/rooms/anything/else", "/api/rooms/a/actions/extra"]) {
    const response = await f.request(path); assert.equal(response.status, 404); assert.match(response.headers.get("content-type")!, /application\/json/);
  }
  assert.equal((await f.request("/api/rooms", "HEAD")).status, 405);
});
