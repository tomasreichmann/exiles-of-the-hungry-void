import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { copyFile, mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import test from "node:test";
import { promisify } from "node:util";

const exec = promisify(execFile);
const script = resolve(import.meta.dirname, "sync-mighty-decks.mjs");
const commit = "fd6af844271a2aaaad04833f3d97f2ab1d9f5ffa";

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
