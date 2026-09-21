import { spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import { access, mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const rootDirectory = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(import.meta.url);
const placeholderId = "00000000-0000-0000-0000-000000000000";
const usage = `Deploy the planned player-table Worker and D1 database.

  node scripts/deploy-player-table.mjs --dry-run
  node scripts/deploy-player-table.mjs

Requires the Worker and SQL migrations from docs/plans/2026-09-21-player-table.md.
Dry run builds and checks locally; it does not provision, migrate, or publish.
Live deployment uses Wrangler login or CLOUDFLARE_API_TOKEN and
CLOUDFLARE_ACCOUNT_ID. Reuses or creates exiles-player-table in that account.
The source configuration is unchanged; deployment uses a temporary config.
`;

function commandRunner(root) {
  return (args, { capture = false } = {}) => new Promise((done, reject) => {
    // Invoke the pinned Wrangler JS entry with Node, avoiding shell quoting and
    // platform-specific .cmd execution. Never interpolate credentials into args.
    const child = spawn(process.execPath, args, {
      cwd: root, shell: false, windowsHide: true,
      env: { ...process.env, CI: "true", WRANGLER_SEND_METRICS: "false" },
      stdio: ["ignore", capture ? "pipe" : "inherit", "inherit"],
    });
    let output = "";
    if (capture) child.stdout.setEncoding("utf8").on("data", (chunk) => { output += chunk; });
    child.once("error", reject);
    child.once("close", (code) => code === 0 ? done(output) : reject(new Error(`Command failed (exit ${code}): ${args[0]}`)));
  });
}

export async function deployPlayerTable({ root = rootDirectory, argv = process.argv.slice(2), run = commandRunner(root) } = {}) {
  for (const arg of argv) {
    if (!["--dry-run", "--help"].includes(arg)) throw new Error(`Unknown option: ${arg}`);
  }
  if (argv.includes("--help")) { console.log(usage); return; }
  const dryRun = argv.includes("--dry-run");
  // Intentionally strict JSON (valid JSONC): this checked-in template has no
  // comments so it can be read without adding a JSONC parser dependency.
  const config = JSON.parse(await readFile(resolve(root, "wrangler.player-table.jsonc"), "utf8"));
  const database = config.d1_databases?.find((entry) => entry.binding === "ROOMS_DB");
  if (!config.main || !database?.migrations_dir || !config.assets?.directory || !config.build?.command) {
    throw new Error("Player-table config must specify main, build, assets and ROOMS_DB migrations.");
  }
  const main = resolve(root, config.main);
  const migrations = resolve(root, database.migrations_dir);
  try {
    await access(main);
    if (!(await readdir(migrations)).some((name) => name.endsWith(".sql"))) throw new Error("No SQL migrations");
  } catch {
    throw new Error("Player table is not implemented yet: complete apps/worker/src/index.ts and migrations/player-table/*.sql using docs/plans/2026-09-21-player-table.md before deploying.");
  }
  const wrangler = resolve(dirname(require.resolve("wrangler/package.json")), "bin/wrangler.js");
  const temporaryDirectory = resolve(root, ".wrangler/player-table");
  await mkdir(temporaryDirectory, { recursive: true });
  const configPath = resolve(temporaryDirectory, `deploy-${randomUUID()}.json`);
  const deployment = {
    ...config,
    main,
    build: { ...config.build, cwd: root },
    assets: { ...config.assets, directory: resolve(root, config.assets.directory) },
    d1_databases: [{ ...database, database_id: placeholderId, migrations_dir: migrations }],
  };
  delete deployment.$schema;
  const saveConfig = () => writeFile(configPath, `${JSON.stringify(deployment, null, 2)}\n`);
  const cli = (args, options) => run([wrangler, ...args, "--config", configPath], options);
  try {
    await saveConfig();
    // Validate and finish the configured build before any remote mutation.
    await cli(["deploy", "--dry-run"]);
    await run(["--test", resolve(root, "scripts/cloudflare.test.mjs")]);
    if (dryRun) return;

    const lookup = async () => {
      const databases = JSON.parse(await cli(["d1", "list", "--json"], { capture: true }));
      if (!Array.isArray(databases)) throw new Error("Unexpected D1 list response.");
      const matches = databases.filter((entry) => entry.name === database.database_name);
      if (matches.length > 1) throw new Error("Multiple matching D1 databases; refusing an ambiguous deployment.");
      return matches[0];
    };
    let found = await lookup();
    if (!found) {
      await cli(["d1", "create", database.database_name, "--update-config=false"]);
      found = await lookup();
    }
    if (!found?.uuid || found.uuid === placeholderId || !/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(found.uuid)) {
      throw new Error("Could not resolve the D1 database ID. No migration or deployment was attempted.");
    }
    deployment.d1_databases[0].database_id = found.uuid;
    // Publish exactly the already-built assets without rebuilding after migration.
    delete deployment.build;
    await saveConfig();
    await cli(["d1", "migrations", "apply", database.database_name, "--remote"]);
    await cli(["deploy"]);
  } finally {
    // Remove only this invocation's generated config, never the D1 state directory.
    await rm(configPath, { force: true });
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  deployPlayerTable().catch((error) => { console.error(error.message); process.exitCode = 1; });
}
