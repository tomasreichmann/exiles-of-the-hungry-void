import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";

const encounters = join(import.meta.dirname, "../../../encounters");

test("groups every encounter's Stunt Suggestions cards in an explicit row", () => {
  for (const file of readdirSync(encounters).filter((name) => name.endsWith(".md") && name !== "AGENTS.md")) {
    const source = readFileSync(join(encounters, file), "utf8");
    if (!source.includes("## Stunt Suggestions")) continue;
    const section = source.match(/## Stunt Suggestions\r?\n([\s\S]*?)(?=\r?\n## |$)/)?.[1] ?? "";
    assert.match(section, /<CardRow>\r?\n(?:\s*<GameCard type="StuntCard" slug="[^"]+" \/>\r?\n)+<\/CardRow>/, file);
  }
});
