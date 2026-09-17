import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, extname, resolve } from "node:path";
import Fastify, { type FastifyInstance } from "fastify";
import staticPlugin from "@fastify/static";
import { saveDocumentSchema } from "@exiles/spec";
import {
  DocumentNotFoundError,
  DocumentStore,
  StaleDocumentError,
} from "./files/documentStore.js";
import { loadCardCatalog } from "./cards/loadCatalog.js";
import { resolveContainedExistingPath } from "./files/containedPath.js";

export interface AppOptions {
  adventureRoot: string;
}

const editorRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..", "web");
const componentDocsRoot = resolve(editorRoot, "..", "..", "vendor", "mighty-decks", "components", "docs");
const packageResourcesRoot = () => {
  const built = resolve(editorRoot, "dist", "mighty-decks");
  return existsSync(resolve(built, "generated", "png", "en", "outcome", "success", "full", "1024.png"))
    ? built
    : resolve(editorRoot, "public", "mighty-decks");
};

const errorReply = (message: string) => ({ error: message });
const assetTypes: Record<string, string> = {
  ".avif": "image/avif", ".gif": "image/gif", ".jpeg": "image/jpeg", ".jpg": "image/jpeg",
  ".png": "image/png", ".svg": "image/svg+xml", ".webp": "image/webp",
};

export const buildApp = async ({ adventureRoot }: AppOptions): Promise<FastifyInstance> => {
  const app = Fastify({ logger: false });
  const store = new DocumentStore(resolve(adventureRoot));

  await app.register(staticPlugin, {
    root: resolve(adventureRoot, "assets"),
    prefix: "/assets/",
    decorateReply: false,
  });

  await app.register(staticPlugin, {
    root: resolve(editorRoot, "dist"),
    prefix: "/ui/",
    decorateReply: false,
  });

  await app.register(staticPlugin, {
    root: componentDocsRoot,
    prefix: "/mighty-decks/docs/",
    decorateReply: false,
  });

  await app.register(staticPlugin, {
    root: packageResourcesRoot(),
    prefix: "/mighty-decks/",
    decorateReply: false,
  });

  app.get("/", async (_request, reply) => {
    const index = await readFile(resolve(editorRoot, "dist", "index.html"), "utf8");
    return reply.type("text/html; charset=utf-8").send(index);
  });

  app.get("/api/documents", async () => store.list());

  app.get("/api/cards", async () => loadCardCatalog(resolve(adventureRoot)));

  app.get<{ Querystring: { path?: string } }>("/api/assets", async (request, reply) => {
    const requestedPath = request.query.path;
    if (!requestedPath?.startsWith("assets/")) return reply.code(404).send(errorReply("Asset was not found."));
    const path = await resolveContainedExistingPath(resolve(adventureRoot), requestedPath);
    const mediaType = path && assetTypes[extname(path).toLowerCase()];
    if (!path || !mediaType) return reply.code(404).send(errorReply("Asset was not found."));
    return reply.type(mediaType).send(await readFile(path));
  });

  app.get<{ Params: { id: string } }>("/api/documents/:id", async (request, reply) => {
    try {
      return await store.load(request.params.id);
    } catch (error) {
      if (error instanceof DocumentNotFoundError) {
        return reply.code(404).send(errorReply(error.message));
      }
      return reply.code(400).send(errorReply(error instanceof Error ? error.message : "Invalid request."));
    }
  });

  app.put<{ Params: { id: string } }>("/api/documents/:id", async (request, reply) => {
    const parsed = saveDocumentSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send(errorReply("Invalid document save request."));
    }
    try {
      return await store.save(request.params.id, parsed.data);
    } catch (error) {
      if (error instanceof StaleDocumentError) {
        return reply.code(409).send(errorReply(error.message));
      }
      if (error instanceof DocumentNotFoundError) {
        return reply.code(404).send(errorReply(error.message));
      }
      return reply.code(400).send(errorReply(error instanceof Error ? error.message : "Invalid request."));
    }
  });

  return app;
};
