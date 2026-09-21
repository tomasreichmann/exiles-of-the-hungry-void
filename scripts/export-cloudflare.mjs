import { cp, mkdir, readdir, rm, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { DocumentStore } from "../apps/server/dist/files/documentStore.js";
import { loadCardCatalog } from "../apps/server/dist/cards/loadCatalog.js";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const output = resolve(root, "dist/cloudflare");
const componentRoot = dirname(fileURLToPath(import.meta.resolve("@mighty-decks/components/package.json")));
// Keep the fixed output directory itself: a running local Worker watches it,
// and Windows will not allow that directory to be removed during a rebuild.
await mkdir(output, { recursive: true });
for (const entry of await readdir(output)) {
  const target = resolve(output, entry);
  if (dirname(target) !== output) throw new Error("Invalid generated asset path");
  await rm(target, { recursive: true, force: true });
}
await mkdir(resolve(output, "data/documents"), { recursive: true });
await cp(resolve(root, "apps/web/dist-cloudflare"), resolve(output, "ui"), { recursive: true });
await cp(resolve(output, "ui/index.html"), resolve(output, "index.html"));
await cp(resolve(root, "assets"), resolve(output, "assets"), { recursive: true });
for (const directory of ["assets", "generated", "docs", "LICENSES", "LICENSE", "NOTICE"]) {
  await cp(resolve(componentRoot, directory), resolve(output, "mighty-decks", directory), { recursive: true });
}
const store = new DocumentStore(root);
const documents = await store.list();
const writeJson = (path, value) => writeFile(resolve(output, path), JSON.stringify(value));
await writeJson("data/documents.json", documents);
await writeJson("data/cards.json", await loadCardCatalog(root));
for (const { id } of documents) {
  await writeJson(`data/documents/${id}.json`, await store.load(id));
}
console.log(`Exported ${documents.length} read-only documents and card resources to dist/cloudflare.`);
