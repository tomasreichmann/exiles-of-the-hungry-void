import { createHash } from "node:crypto";
import { access, cp, mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join, resolve } from "node:path";
import { spawnSync } from "node:child_process";
import release from "./mighty-decks-release.json" with { type: "json" };

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const cacheDirectory = join(root, ".cache", "mighty-decks");
const outputDirectory = join(root, "apps", "web", "public", "mighty-decks");
const stagingDirectory = join(root, ".cache", "mighty-decks-staging");

export const validateRelease = (value) => {
  if (!value || value.version !== "0.1.3" || !Array.isArray(value.archives) || value.archives.length !== 2) {
    throw new Error("Mighty Decks release metadata must specify v0.1.3 and both PNG archives.");
  }
  for (const archive of value.archives) {
    if (!/^mighty-decks-components-0\.1\.3-png-en-(core|medieval)\.tar\.gz$/.test(archive.name) ||
      !/^https:\/\//.test(archive.url) || !/^[a-f0-9]{64}$/.test(archive.sha256)) {
      throw new Error(`Invalid Mighty Decks archive metadata: ${archive.name ?? "unnamed archive"}.`);
    }
  }
};

const command = (program, args, message) => {
  const result = spawnSync(program, args, { cwd: root, encoding: "utf8" });
  if (result.status !== 0) throw new Error(`${message}\n${result.stderr || result.stdout}`);
};

const archivePath = (archive) => join(cacheDirectory, archive.name);
const digest = async (path) => createHash("sha256").update(await readFile(path)).digest("hex");

const ensureArchive = async (archive) => {
  const path = archivePath(archive);
  try {
    if ((await digest(path)) === archive.sha256) return path;
  } catch {}
  const response = await fetch(archive.url);
  if (!response.ok) throw new Error(`Could not download ${archive.name}: HTTP ${response.status}.`);
  const body = Buffer.from(await response.arrayBuffer());
  if (createHash("sha256").update(body).digest("hex") !== archive.sha256) {
    throw new Error(`Checksum mismatch for ${archive.name}.`);
  }
  await writeFile(path, body);
  return path;
};

const validateArchive = (path) => {
  const listing = spawnSync("tar", ["-tzf", path], { encoding: "utf8" });
  if (listing.status !== 0) throw new Error(`Could not list ${path}: ${listing.stderr}`);
  const entries = listing.stdout.trim().split(/\r?\n/).filter(Boolean);
  if (!entries.length || entries.some((entry) => entry.startsWith("/") || entry.split("/").includes(".."))) {
    throw new Error(`Unsafe or empty archive: ${path}.`);
  }
  return entries;
};

const prepare = async () => {
  validateRelease(release);
  await mkdir(cacheDirectory, { recursive: true });
  const archives = await Promise.all(release.archives.map(ensureArchive));
  const entries = archives.flatMap(validateArchive);
  if (!entries.some((entry) => entry.endsWith("/outcome/success/full/1024.png"))) {
    throw new Error("The core PNG archive does not contain the required outcome card.");
  }
  if (!entries.some((entry) => entry.includes("/asset-base/medieval_"))) {
    throw new Error("The medieval PNG archive does not contain medieval asset cards.");
  }

  await rm(stagingDirectory, { recursive: true, force: true });
  await mkdir(stagingDirectory, { recursive: true });
  command(process.execPath, [
    join(root, "node_modules", "@mighty-decks", "components", "dist", "cli.js"),
    "copy-static", "--out", stagingDirectory,
  ], "Could not copy package runtime resources.");
  const packageRoot = join(root, "node_modules", "@mighty-decks", "components");
  for (const name of ["LICENSE", "NOTICE", "LICENSES"]) {
    await cp(join(packageRoot, name), join(stagingDirectory, "mighty-decks", name), { recursive: true });
  }
  for (const archive of archives) command("tar", ["-xzf", archive, "-C", stagingDirectory], `Could not extract ${archive}.`);

  const generatedRoot = join(stagingDirectory, "mighty-decks");
  await access(join(generatedRoot, "assets", "fonts", "mighty-decks-kalam-400.ttf"));
  await access(join(generatedRoot, "generated", "png", "en", "outcome", "success", "full", "1024.png"));
  const backup = `${outputDirectory}.previous`;
  const next = `${outputDirectory}.next`;
  await rm(backup, { recursive: true, force: true });
  await rm(next, { recursive: true, force: true });
  try { await rename(outputDirectory, backup); } catch (error) { if (error?.code !== "ENOENT") throw error; }
  await cp(generatedRoot, next, { recursive: true });
  await rename(next, outputDirectory);
  await rm(backup, { recursive: true, force: true });
  console.log(`Prepared Mighty Decks ${release.version}: ${entries.length} PNG archive entries.`);
};

if (process.argv[1] === fileURLToPath(import.meta.url)) await prepare();

export { prepare };
