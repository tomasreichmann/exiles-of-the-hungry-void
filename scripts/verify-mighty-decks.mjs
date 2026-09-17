import { readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export const requiredFiles = [
  "LICENSE",
  "NOTICE",
  "LICENSES/CC-BY-4.0.md",
  "docs/en/README.md",
  "docs/en/guide-differences.md",
  "docs/en/guide-provenance.md",
  "docs/en/localization-roadmap.md",
  "docs/en/mighty-decks-rulebook.md",
  "docs/en/mighty-decks-fast-session-storyteller-system-prompt.md",
  "assets/fonts/mighty-decks-kalam-400.ttf",
  "assets/fonts/mighty-decks-kalam-700.ttf",
  "assets/fonts/mighty-decks-shantell-400.ttf",
  "assets/fonts/mighty-decks-shantell-700.ttf",
  "assets/fonts/OFL-Kalam.txt",
  "assets/fonts/OFL-ShantellSans.txt",
  "generated/csv/actor-base.csv",
  "generated/csv/actor-role.csv",
  "generated/csv/actor-special.csv",
  "generated/csv/asset-base.csv",
  "generated/csv/asset-modifier.csv",
  "generated/csv/counter.csv",
  "generated/csv/effect.csv",
  "generated/csv/outcome.csv",
  "generated/csv/stunt.csv",
];

const installedRoot = () => dirname(fileURLToPath(import.meta.resolve("@mighty-decks/components/package.json")));

export const verifyComponents = async ({ root = installedRoot() } = {}) => {
  const manifest = JSON.parse(await readFile(join(root, "generated", "manifest.json"), "utf8"));
  const paths = [
    ...requiredFiles,
    ...manifest.cards.map(({ family, slug }) => `generated/png/en/${family}/${slug}/full/1024.png`),
  ];
  const missing = [];
  for (const path of paths) {
    try {
      const bytes = await readFile(join(root, path));
      if (path.endsWith(".png") && !bytes.subarray(0, 4).equals(Buffer.from([137, 80, 78, 71]))) missing.push(path);
    } catch {
      missing.push(path);
    }
  }
  if (missing.length) throw new Error(`Mighty Decks package is incomplete:\n${missing.join("\n")}`);
  return { cards: manifest.cards.length };
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const result = await verifyComponents();
  console.log(`Verified ${result.cards} Mighty Decks cards from the installed package.`);
}
