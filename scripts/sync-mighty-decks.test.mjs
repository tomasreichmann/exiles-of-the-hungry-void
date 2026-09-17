import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import { copyFile, mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import test from "node:test";
import { promisify } from "node:util";

const exec = promisify(execFile);
const script = resolve(import.meta.dirname, "sync-mighty-decks.mjs");
const commit = "fd6af844271a2aaaad04833f3d97f2ab1d9f5ffa";
const hash = (bytes) => createHash("sha256").update(bytes).digest("hex");

test("check reports catalog images omitted from an otherwise valid lock", async (t) => {
  const fixture = await mkdtemp(join(tmpdir(), "mighty-decks-sync-"));
  t.after(() => rm(fixture, { recursive: true, force: true }));
  const fixtureScript = join(fixture, "scripts", "sync-mighty-decks.mjs");
  await mkdir(dirname(fixtureScript), { recursive: true });
  await copyFile(script, fixtureScript);
  await writeFile(join(fixture, "mighty-decks.config.json"), `${JSON.stringify({
    repository: "https://example.invalid/mighty-decks-components.git",
    commit,
    mode: "both",
    runtimeDestination: "vendor/mighty-decks/components",
    publicDestination: "apps/web/public/mighty-decks",
  })}\n`);
  const catalog = JSON.stringify({ cards: [
    { family: "outcome", slug: "success" },
    { family: "stunt", slug: "senseDanger" },
    { family: "asset-modifier", slug: "base_hidden" },
  ] });
  const manifestDestination = "vendor/mighty-decks/components/generated/manifest.json";
  const outcomeDestination = "apps/web/public/mighty-decks/generated/png/en/outcome/success/full/1024.png";
  await mkdir(dirname(join(fixture, manifestDestination)), { recursive: true });
  await mkdir(dirname(join(fixture, outcomeDestination)), { recursive: true });
  await writeFile(join(fixture, manifestDestination), catalog);
  await writeFile(join(fixture, outcomeDestination), "outcome image");
  await writeFile(join(fixture, "mighty-decks.lock.json"), `${JSON.stringify({ files: [
    { destination: manifestDestination, sha256: hash(catalog) },
    { destination: outcomeDestination, sha256: hash("outcome image") },
  ] })}\n`);

  await assert.rejects(
    exec(process.execPath, [fixtureScript, "--check"], { cwd: fixture }),
    (error) => {
      const output = `${error.stdout}\n${error.stderr}`;
      assert.match(output, /stunt:senseDanger.*generated\/png\/en\/stunt\/senseDanger\/full\/1024\.png/);
      assert.match(output, /asset-modifier:base_hidden.*generated\/png\/en\/asset-modifier\/base_hidden\/full\/1024\.png/);
      return true;
    },
  );

  const stuntDestination = "apps/web/public/mighty-decks/generated/png/en/stunt/senseDanger/full/1024.png";
  const modifierDestination = "apps/web/public/mighty-decks/generated/png/en/asset-modifier/base_hidden/full/1024.png";
  await mkdir(dirname(join(fixture, stuntDestination)), { recursive: true });
  await mkdir(dirname(join(fixture, modifierDestination)), { recursive: true });
  await writeFile(join(fixture, stuntDestination), "stunt image");
  await writeFile(join(fixture, modifierDestination), "modifier image");
  await writeFile(join(fixture, "mighty-decks.lock.json"), `${JSON.stringify({ files: [
    { destination: manifestDestination, sha256: hash(catalog) },
    { destination: outcomeDestination, sha256: hash("outcome image") },
    { destination: stuntDestination, sha256: hash("stunt image") },
    { destination: modifierDestination, sha256: hash("modifier image") },
  ] })}\n`);
  await exec(process.execPath, [fixtureScript, "--check"], { cwd: fixture });

  await rm(join(fixture, stuntDestination));
  await rm(join(fixture, modifierDestination));
  await writeFile(join(fixture, "mighty-decks.config.json"), `${JSON.stringify({
    repository: "https://example.invalid/mighty-decks-components.git",
    commit,
    mode: "react",
    runtimeDestination: "vendor/mighty-decks/components",
    publicDestination: "apps/web/public/mighty-decks",
  })}\n`);
  await writeFile(join(fixture, "mighty-decks.lock.json"), `${JSON.stringify({ files: [
    { destination: manifestDestination, sha256: hash(catalog) },
    { destination: outcomeDestination, sha256: hash("outcome image") },
  ] })}\n`);
  await exec(process.execPath, [fixtureScript, "--check"], { cwd: fixture });
});

test("check reports how to initialize a missing distribution lock without network access", async (t) => {
  const fixture = await mkdtemp(join(tmpdir(), "mighty-decks-sync-"));
  t.after(() => rm(fixture, { recursive: true, force: true }));
  const fixtureScript = join(fixture, "scripts", "sync-mighty-decks.mjs");
  await mkdir(dirname(fixtureScript), { recursive: true });
  await copyFile(script, fixtureScript);
  await writeFile(join(fixture, "mighty-decks.config.json"), `${JSON.stringify({
    repository: "https://example.invalid/mighty-decks-components.git",
    commit,
    mode: "both",
    runtimeDestination: "vendor/mighty-decks/components",
    publicDestination: "apps/web/public/mighty-decks",
  })}\n`);

  await assert.rejects(
    exec(process.execPath, [fixtureScript, "--check"], { cwd: fixture }),
    (error) => {
      const output = `${error.stdout}\n${error.stderr}`;
      assert.match(output, /Mighty Decks distribution has not been initialized/);
      assert.match(output, /pnpm components:update/);
      return true;
    },
  );
});

test("check rejects a lock destination outside the managed roots", async (t) => {
  const fixture = await mkdtemp(join(tmpdir(), "mighty-decks-sync-"));
  t.after(() => rm(fixture, { recursive: true, force: true }));
  const fixtureScript = join(fixture, "scripts", "sync-mighty-decks.mjs");
  await mkdir(dirname(fixtureScript), { recursive: true });
  await copyFile(script, fixtureScript);
  await writeFile(join(fixture, "mighty-decks.config.json"), `${JSON.stringify({
    repository: "https://example.invalid/mighty-decks-components.git",
    commit,
    mode: "both",
    runtimeDestination: "vendor/mighty-decks/components",
    publicDestination: "apps/web/public/mighty-decks",
  })}\n`);
  await writeFile(join(fixture, "mighty-decks.lock.json"), `${JSON.stringify({
    files: [{ destination: "../outside.txt", sha256: "0" }],
  })}\n`);

  await assert.rejects(
    exec(process.execPath, [fixtureScript, "--check"], { cwd: fixture }),
    (error) => {
      assert.match(`${error.stdout}\n${error.stderr}`, /Unsafe lock destination path: \.\.\/outside\.txt/);
      return true;
    },
  );
});
