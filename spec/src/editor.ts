import { z } from "zod";

export const documentSummarySchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  kind: z.enum(["encounter", "reference"]),
  size: z.enum(["S", "M", "L"]).optional(),
  duration: z.string().optional(),
  stages: z.array(z.string().min(1)).optional(),
  diagnostics: z.array(z.string()),
});

export const loadedDocumentSchema = z.object({
  summary: documentSummarySchema,
  source: z.string(),
  version: z.string().regex(/^[a-f0-9]{64}$/),
});

export const saveDocumentSchema = z.object({
  source: z.string(),
  expectedVersion: z.string().regex(/^[a-f0-9]{64}$/),
});

export type DocumentSummary = z.infer<typeof documentSummarySchema>;
export type LoadedDocument = z.infer<typeof loadedDocumentSchema>;
export type SaveDocument = z.infer<typeof saveDocumentSchema>;
