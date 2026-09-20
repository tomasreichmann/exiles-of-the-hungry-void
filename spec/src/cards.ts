import { z } from "zod";

export const cardTypeSchema = z.enum([
  "OutcomeCard",
  "EffectCard",
  "StuntCard",
  "ActorCard",
  "CounterCard",
  "AssetCard",
  "LocationCard",
]);

export const cardRecordSchema = z.object({
  id: z.string(),
  family: z.string(),
  locale: z.string(),
  type: cardTypeSchema,
  slug: z.string(),
  title: z.string(),
  description: z.string().optional(),
  instructions: z.string().optional(),
  imageUri: z.string().optional(),
  modifierSlug: z.string().optional(),
});

export const cardCatalogSchema = z.object({
  contentVersion: z.string(),
  cards: z.array(cardRecordSchema),
  diagnostics: z.array(z.string()),
});

export type CardType = z.infer<typeof cardTypeSchema>;
export type CardRecord = z.infer<typeof cardRecordSchema>;
export type CardCatalog = z.infer<typeof cardCatalogSchema>;
