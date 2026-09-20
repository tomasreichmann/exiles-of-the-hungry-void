export interface DocumentSummary {
  id: string;
  title: string;
  kind: "encounter" | "reference";
  size?: "S" | "M" | "L";
  duration?: string;
  stages?: string[];
  diagnostics: string[];
}

export interface LoadedDocument {
  summary: DocumentSummary;
  source: string;
  version: string;
}

export interface CardRecord {
  id: string;
  family: string;
  locale: string;
  type: string;
  slug: string;
  title: string;
  description?: string;
  instructions?: string;
  imageUri?: string;
}

const readJson = async <T>(path: string): Promise<T> => {
  const response = await fetch(path);
  if (!response.ok) throw new Error(`Request failed: ${response.status}`);
  return response.json() as Promise<T>;
};

export const listDocuments = (): Promise<DocumentSummary[]> => readJson(__READ_ONLY__ ? "/data/documents.json" : "/api/documents");
export const loadDocument = (id: string): Promise<LoadedDocument> =>
  readJson(__READ_ONLY__ ? `/data/documents/${encodeURIComponent(id)}.json` : `/api/documents/${encodeURIComponent(id)}`);
export interface CardCatalog {
  contentVersion: string;
  cards: CardRecord[];
  diagnostics: string[];
}

export const loadCards = (): Promise<CardCatalog> => readJson(__READ_ONLY__ ? "/data/cards.json" : "/api/cards");

export const saveDocument = async (id: string, source: string, expectedVersion: string): Promise<LoadedDocument> => {
  if (__READ_ONLY__) throw new Error("This adventure viewer is read-only.");
  const response = await fetch(`/api/documents/${encodeURIComponent(id)}`, {
    method: "PUT",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ source, expectedVersion }),
  });
  if (!response.ok) throw new Error(response.status === 409 ? "This document changed on disk." : "Save failed.");
  return response.json() as Promise<LoadedDocument>;
};
