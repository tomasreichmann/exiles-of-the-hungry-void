import { readFile, readdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join, relative, sep } from "node:path";
import { parse } from "csv-parse/sync";
import { cardCatalog, contentVersion } from "@mighty-decks/components";

const repositoryRoot = dirname(dirname(fileURLToPath(import.meta.url)));
const componentPackage = JSON.parse(await readFile(fileURLToPath(import.meta.resolve("@mighty-decks/components/package.json")), "utf8"));
const legacyFiles = [
  "outcomes-en.csv",
  "effects-en.csv",
  "stunts-en.csv",
  "actor-cards.csv",
  "asset-cards.csv",
];

const familyByType = {
  OutcomeCard: ["outcome"],
  EffectCard: ["effect"],
  StuntCard: ["stunt", "exiles-stunt"],
  ActorCard: ["actor-base", "actor-role", "actor-special"],
  AssetCard: ["asset-base", "asset-modifier"],
  CounterCard: ["counter"],
  LocationCard: ["location"],
};

const ignoredDirectories = new Set(["node_modules", ".git", "dist", "test-results", "playwright-report"]);

export const findGameCardReferences = (source, path) => {
  const references = [];
  const tag = /<GameCard\b([^>]*)\/?\s*>/g;
  for (const match of source.matchAll(tag)) {
    const attributes = Object.fromEntries(
      [...match[1].matchAll(/([A-Za-z][\w-]*)\s*=\s*(["'])(.*?)\2/g)].map((attribute) => [
        attribute[1],
        attribute[3],
      ]),
    );
    if (attributes.type && attributes.slug) {
      references.push({
        path,
        type: attributes.type,
        slug: attributes.slug,
        modifierSlug: attributes.modifierSlug,
        roleSlug: attributes.roleSlug,
        specialSlug: attributes.specialSlug,
      });
    }
  }
  return references;
};

const filesRecursively = async (directory) => {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = await Promise.all(
    entries.map(async (entry) => {
      const path = join(directory, entry.name);
      if (entry.isDirectory()) return ignoredDirectories.has(entry.name) ? [] : filesRecursively(path);
      return entry.isFile() ? [path] : [];
    }),
  );
  return files.flat();
};

const catalogByFamilyAndSlug = new Map(
  cardCatalog.map((card) => [`${card.family}:${card.slug}`, card]),
);
const characterStunts = JSON.parse(await readFile(join(repositoryRoot, "reference/mighty-decks/character-stunts.json"), "utf8"));
for (const card of characterStunts) catalogByFamilyAndSlug.set(`${card.family}:${card.slug}`, card);

const catalogMatches = (type, slug) =>
  (familyByType[type] ?? []).filter((family) => catalogByFamilyAndSlug.has(`${family}:${slug}`));

export const validateCardComposition = (reference) => {
  const matches = catalogMatches(reference.type, reference.slug);
  const primary = matches.length === 1 ? catalogByFamilyAndSlug.get(`${matches[0]}:${reference.slug}`) : undefined;
  const invalid = [];
  if (reference.modifierSlug && reference.type !== "AssetCard") invalid.push("modifierSlug is only valid for AssetCard");
  if (reference.roleSlug && reference.type !== "ActorCard") invalid.push("roleSlug is only valid for ActorCard");
  if (reference.specialSlug && reference.type !== "ActorCard") invalid.push("specialSlug is only valid for ActorCard");
  if (reference.modifierSlug && !catalogByFamilyAndSlug.has(`asset-modifier:${reference.modifierSlug}`)) invalid.push(`Unknown asset modifier: ${reference.modifierSlug}`);
  if (reference.roleSlug && !catalogByFamilyAndSlug.has(`actor-role:${reference.roleSlug}`)) invalid.push(`Unknown actor role: ${reference.roleSlug}`);
  if (reference.specialSlug && !catalogByFamilyAndSlug.has(`actor-special:${reference.specialSlug}`)) invalid.push(`Unknown actor special: ${reference.specialSlug}`);
  if (reference.type === "AssetCard" && reference.modifierSlug && primary?.family !== "asset-base") invalid.push("Asset compositions require an asset-base primary card");
  if (reference.type === "ActorCard" && primary?.family !== "actor-base") invalid.push("Actor cards require an actor-base primary card");
  if (reference.type === "ActorCard" && /^(encounters|npcs)\//.test(reference.path) && !reference.roleSlug) invalid.push("Authored Actor cards require roleSlug");
  return invalid;
};

const readLegacyRows = async () => {
  const directory = join(repositoryRoot, "reference", "mighty-decks");
  const datasets = await Promise.all(
    legacyFiles.map(async (file) => {
      const rows = parse(await readFile(join(directory, file), "utf8"), {
        bom: true,
        columns: true,
        skip_empty_lines: true,
        trim: true,
      });
      return { file, rows };
    }),
  );
  return datasets;
};

const legacyFamily = (file, row) => {
  if (file === "actor-cards.csv") {
    return row.card_type === "tactical_role"
      ? "actor-role"
      : row.card_type === "tactical_special"
        ? "actor-special"
        : "actor-base";
  }
  if (file === "asset-cards.csv") return row.is_modifier === "true" ? "asset-modifier" : "asset-base";
  return file.replace(/s-en\.csv$/, "").replace(/-en\.csv$/, "").replace(/s$/, "");
};

const audit = async () => {
  const files = await filesRecursively(repositoryRoot);
  const authoringFiles = files.filter(
    (file) =>
      /\.(md|mdx)$/i.test(file) &&
      (file.startsWith(join(repositoryRoot, "encounters")) ||
        file.startsWith(join(repositoryRoot, "npcs")) ||
        file.startsWith(join(repositoryRoot, "reference", "scripts"))),
  );
  const references = (
    await Promise.all(
      authoringFiles.map(async (file) =>
        findGameCardReferences(await readFile(file, "utf8"), relative(repositoryRoot, file).split(sep).join("/")),
      ),
    )
  ).flat();
  const legacyDatasets = await readLegacyRows();
  const missingReferences = [];
  const ambiguousReferences = [];
  const invalidModifiers = [];
  const invalidCompositions = [];
  for (const reference of references) {
    const matches = catalogMatches(reference.type, reference.slug);
    if (matches.length === 0) missingReferences.push(reference);
    if (matches.length > 1) ambiguousReferences.push({ ...reference, families: matches });
    if (
      reference.modifierSlug &&
      !catalogByFamilyAndSlug.has(`asset-modifier:${reference.modifierSlug}`)
    ) {
      invalidModifiers.push(reference);
    }
    const invalid = validateCardComposition(reference);
    if (invalid.length) invalidCompositions.push({ ...reference, diagnostics: invalid });
  }
  const legacyCoverage = legacyDatasets.map(({ file, rows }) => {
    const unmatched = rows
      .filter((row) => row.slug)
      .filter((row) => !catalogByFamilyAndSlug.has(`${legacyFamily(file, row)}:${row.slug}`))
      .map((row) => row.slug);
    const additionalFields = [...new Set(rows.flatMap((row) => Object.keys(row)))].filter(
      (field) => !["slug", "title", "name", "deck", "image_uri", "effect", "description", "is_modifier", "card_type"].includes(field),
    );
    return { file, rows: rows.length, unmatched, additionalFields };
  });
  const families = Object.fromEntries(
    [...new Set(cardCatalog.map((card) => card.family))].map((family) => [
      family,
      cardCatalog.filter((card) => card.family === family).length,
    ]),
  );
  const missingKeys = [...new Set(missingReferences.map((reference) => `${reference.type}:${reference.slug}`))];
  return {
    package: { version: componentPackage.version, contentVersion, cards: cardCatalog.length, families },
    references: {
      total: references.length,
      missing: missingReferences,
      missingKeys,
      ambiguous: ambiguousReferences,
      invalidModifiers,
      invalidCompositions,
    },
    legacyCoverage,
    localArtwork: {
      installedCatalogCards: cardCatalog.length,
      adventureCandidates: files
        .filter((file) => /\.(png|jpe?g|webp|svg)$/i.test(file))
        .filter(
          (file) =>
            file.startsWith(join(repositoryRoot, "assets", "assets")) ||
            file.startsWith(join(repositoryRoot, "assets", "stunts")),
        )
        .map((file) => relative(repositoryRoot, file).split(sep).join("/")),
    },
  };
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const result = await audit();
  console.log(JSON.stringify(result, null, 2));
  if (process.argv.includes("--strict") && (result.references.missing.length > 0 || result.references.ambiguous.length > 0 || result.references.invalidCompositions.length > 0)) process.exitCode = 1;
}

export { audit };
