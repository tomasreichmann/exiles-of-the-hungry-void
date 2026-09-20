import { cp, mkdir, rm, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { DocumentStore } from "../apps/server/dist/files/documentStore.js";
import { loadCardCatalog } from "../apps/server/dist/cards/loadCatalog.js";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const output = resolve(root, "dist/cloudflare");
const componentRoot = dirname(fileURLToPath(import.meta.resolve("@mighty-decks/components/package.json")));
// Only this fixed, generated deployment directory is replaced.
await rm(output, { recursive: true, force: true });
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
