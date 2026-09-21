import assert from "node:assert/strict";
import { mkdtemp, mkdir, readFile, writeFile, rm, readdir } from "node:fs/promises";
import { tmpdir } from "node:os";
import { resolve } from "node:path";
import test from "node:test";
import { deployPlayerTable } from "./deploy-player-table.mjs";

const databaseId = "11111111-1111-4111-8111-111111111111";
async function fixture(t, { ready = true } = {}) {
  const root = await mkdtemp(resolve(tmpdir(), "exiles-deploy-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  await writeFile(resolve(root, "wrangler.player-table.jsonc"), JSON.stringify({
    name: "exiles-of-the-hungry-void", compatibility_date: "2026-09-20",
    main: "apps/worker/src/index.ts", workers_dev: true,
    build: { command: "pnpm build:cloudflare" },
    assets: { directory: "dist/cloudflare", binding: "ASSETS" },
    d1_databases: [{ binding: "ROOMS_DB", database_name: "exiles-player-table", database_id: "00000000-0000-0000-0000-000000000000", migrations_dir: "migrations/player-table" }],
  }));
  if (ready) {
    await mkdir(resolve(root, "apps/worker/src"), { recursive: true });
    await writeFile(resolve(root, "apps/worker/src/index.ts"), "export default {};");
    await mkdir(resolve(root, "migrations/player-table"), { recursive: true });
    await writeFile(resolve(root, "migrations/player-table/0001_rooms.sql"), "CREATE TABLE rooms(id TEXT PRIMARY KEY);");
  }
  return root;
}

function runner({ existing = true, fail = "" } = {}) {
  const calls = [];
  let created = false;
  const run = async (args) => {
    const configIndex = args.indexOf("--config");
    const config = configIndex < 0 ? null : JSON.parse(await readFile(args[configIndex + 1], "utf8"));
    const label = args.includes("--dry-run") ? "validate" : args.includes("--test") ? "test" : args.includes("list") ? "list" : args.includes("create") ? "create" : args.includes("migrations") ? "migrate" : "deploy";
    calls.push({ label, args, config });
    if (fail === label) throw new Error(`Failed ${label}`);
    if (label === "create") created = true;
    return label === "list" ? JSON.stringify(existing || created ? [{ name: "exiles-player-table", uuid: databaseId }] : []) : "";
  };
  return { calls, run };
}

test("dry run builds and checks assets without any remote database operations", async (t) => {
  const root = await fixture(t);
  const { calls, run } = runner();
  await deployPlayerTable({ root, argv: ["--dry-run"], run });
  assert.deepEqual(calls.map((c) => c.label), ["validate", "test"]);
  assert.equal(calls[0].config.build.cwd, root);
  assert.equal(calls[0].config.main, resolve(root, "apps/worker/src/index.ts"));
  assert.deepEqual(await readdir(resolve(root, ".wrangler/player-table")), []);
});

test("deployment reuses the database and migrates before publishing", async (t) => {
  const root = await fixture(t);
  const { calls, run } = runner();
  await deployPlayerTable({ root, argv: [], run });
  assert.deepEqual(calls.map((c) => c.label), ["validate", "test", "list", "migrate", "deploy"]);
  assert.equal(calls.at(-1).config.d1_databases[0].database_id, databaseId);
  assert.equal(calls.at(-1).config.build, undefined);
  assert.ok(calls.find((c) => c.label === "migrate").args.includes("--remote"));
});

test("first deployment creates a missing database without modifying source config", async (t) => {
  const root = await fixture(t);
  const before = await readFile(resolve(root, "wrangler.player-table.jsonc"), "utf8");
  const { calls, run } = runner({ existing: false });
  await deployPlayerTable({ root, argv: [], run });
  assert.deepEqual(calls.map((c) => c.label), ["validate", "test", "list", "create", "list", "migrate", "deploy"]);
  assert.ok(calls.find((c) => c.label === "create").args.includes("--update-config=false"));
  assert.equal(await readFile(resolve(root, "wrangler.player-table.jsonc"), "utf8"), before);
});

for (const fail of ["validate", "test", "migrate"]) {
  test(`stops on ${fail} failure and removes temporary config`, async (t) => {
    const root = await fixture(t);
    const { calls, run } = runner({ fail });
    await assert.rejects(deployPlayerTable({ root, argv: [], run }), new RegExp(`Failed ${fail}`));
    assert.ok(!calls.some((c) => c.label === "deploy"));
    if (fail !== "migrate") assert.ok(!calls.some((c) => c.label === "list"));
    assert.deepEqual(await readdir(resolve(root, ".wrangler/player-table")), []);
  });
}

test("missing feature implementation stops before running commands", async (t) => {
  const root = await fixture(t, { ready: false });
  const { calls, run } = runner();
  await assert.rejects(deployPlayerTable({ root, argv: [], run }), /not implemented/);
  assert.equal(calls.length, 0);
});

test("unknown flags fail before any work", async (t) => {
  const root = await fixture(t);
  const { calls, run } = runner();
  await assert.rejects(deployPlayerTable({ root, argv: ["--dryrun"], run }), /Unknown option/);
  assert.equal(calls.length, 0);
});
