import assert from "node:assert/strict";
import test from "node:test";
import { headingsFromMarkdown } from "../src/outline.js";

test("indexes unique Markdown headings while ignoring frontmatter and fenced code", () => {
  const source = "---\r\ntitle: ignored\r\n---\r\n# Start\r\n## Same *heading*\r\n```md\r\n## Fake\r\n```\r\n## Same heading\r\n### Child `code`\r\n";
  assert.deepEqual(
    headingsFromMarkdown(source).map(({ id, label, level }) => ({ id, label, level })),
    [
      { id: "start", label: "Start", level: 1 },
      { id: "same-heading", label: "Same heading", level: 2 },
      { id: "same-heading-2", label: "Same heading", level: 2 },
      { id: "child-code", label: "Child code", level: 3 },
    ],
  );
});

test("retains source offsets for source navigation", () => {
  const source = "# Start\n\n## Destination\n";
  const destination = headingsFromMarkdown(source)[1];
  assert.equal(destination?.offset, source.indexOf("## Destination"));
});
