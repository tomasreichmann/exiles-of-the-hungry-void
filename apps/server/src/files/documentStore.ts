import { createHash, randomUUID } from "node:crypto";
import type { Dirent } from "node:fs";
import { readdir, readFile, rename, unlink, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import {
  getDocumentMetadata,
  type DocumentSummary,
  type LoadedDocument,
  type SaveDocument,
} from "@exiles/spec";
import { resolveContainedExistingPath } from "./containedPath.js";

export class StaleDocumentError extends Error {
  public constructor() {
    super("This document changed on disk. Reload it before saving.");
    this.name = "StaleDocumentError";
  }
}

export class DocumentNotFoundError extends Error {
  public constructor(id: string) {
    super(`Document '${id}' was not found.`);
    this.name = "DocumentNotFoundError";
  }
}

const documentIdPattern = /^[a-z0-9][a-z0-9-]*$/;
const profileIds = ["machinist-priest-heretic", "crimson-witch-warlock", "augmented-veteran", "noble-empath", "void-seer", "synthetic-medic", "synergies"];
const npcFilePattern = /^([a-z0-9][a-z0-9-]*)\.md$/;

const createVersion = (source: string): string =>
  createHash("sha256").update(source).digest("hex");

const summarize = (id: string, source: string): DocumentSummary => {
  const metadata = getDocumentMetadata(source, id);
  return {
    id,
    title: profileIds.includes(id) && metadata.title === id
      ? /^# (.+)$/m.exec(source)?.[1]?.trim() ?? metadata.title
      : metadata.title,
    kind: metadata.size ? "encounter" : "reference",
    ...(metadata.size ? { size: metadata.size } : {}),
    ...(metadata.duration ? { duration: metadata.duration } : {}),
    ...(metadata.stages ? { stages: metadata.stages } : {}),
    diagnostics: metadata.diagnostics,
  };
};

export class DocumentStore {
  private readonly saves = new Map<string, Promise<void>>();

  public constructor(private readonly root: string) {}

  public async list(): Promise<DocumentSummary[]> {
    const paths = await this.documentPaths();
    const documents = await Promise.all([...paths].map(async ([id, path]) =>
      summarize(id, await readFile(path, "utf8"))));
    return documents.sort(
      (left, right) =>
        (left.kind === right.kind ? 0 : left.kind === "encounter" ? -1 : 1) ||
        left.title.localeCompare(right.title),
    );
  }

  public async load(id: string): Promise<LoadedDocument> {
    const path = await this.pathForId(id);
    const source = await readFile(path, "utf8");
    return { summary: summarize(id, source), source, version: createVersion(source) };
  }

  public async save(id: string, request: SaveDocument): Promise<LoadedDocument> {
    return this.serialize(id, async () => {
      const path = await this.pathForId(id);
      const current = await readFile(path, "utf8");
      if (createVersion(current) !== request.expectedVersion) {
        throw new StaleDocumentError();
      }

      const temporaryPath = join(
        dirname(path),
        `.${id}.${randomUUID()}.tmp`,
      );
      try {
        await writeFile(temporaryPath, request.source, "utf8");
        await rename(temporaryPath, path);
      } finally {
        await unlink(temporaryPath).catch(() => undefined);
      }

      return {
        summary: summarize(id, request.source),
        source: request.source,
        version: createVersion(request.source),
      };
    });
  }

  private async pathForId(id: string): Promise<string> {
    if (!documentIdPattern.test(id)) {
      throw new Error("Invalid document id.");
    }
    const path = (await this.documentPaths()).get(id);
    if (!path) {
      throw new DocumentNotFoundError(id);
    }
    return path;
  }

  private async documentPaths(): Promise<Map<string, string>> {
    const paths = new Map<string, string>();
    const add = async (id: string, relativePath: string): Promise<void> => {
      const path = await resolveContainedExistingPath(this.root, relativePath);
      if (!path) return;
      const existing = paths.get(id);
      if (existing) {
        throw new Error(`Duplicate document id '${id}': ${existing} conflicts with ${path}. Rename one file.`);
      }
      paths.set(id, path);
    };
    const encounterEntries = await readdir(join(this.root, "encounters"), { withFileTypes: true });
    for (const entry of encounterEntries) {
      const match = npcFilePattern.exec(entry.name);
      if (entry.isFile() && match) await add(match[1], `encounters/${entry.name}`);
    }
    for (const id of profileIds) await add(id, `docs/player-characters/${id}.md`);
    let npcEntries: Dirent[];
    try {
      npcEntries = await readdir(join(this.root, "npcs"), { withFileTypes: true });
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
      npcEntries = [];
    }
    for (const entry of npcEntries) {
      const match = npcFilePattern.exec(entry.name);
      if (entry.isFile() && match) await add(match[1], `npcs/${entry.name}`);
    }
    return paths;
  }

  private async serialize<T>(id: string, action: () => Promise<T>): Promise<T> {
    const previous = this.saves.get(id) ?? Promise.resolve();
    const result = previous.catch(() => undefined).then(action);
    const completion = result.then(
      () => undefined,
      () => undefined,
    );
    this.saves.set(id, completion);
    return result.finally(() => {
      if (this.saves.get(id) === completion) {
        this.saves.delete(id);
      }
    });
  }
}
