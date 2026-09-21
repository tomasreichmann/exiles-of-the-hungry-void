import assert from "node:assert/strict";
import test from "node:test";
import {
  getDocumentMetadata,
  replaceDocumentBody,
  splitDocument,
} from "../src/documentCodec.js";

test("reads literal and folded premise metadata without coercing other values", () => {
  assert.equal(getDocumentMetadata('---\nprompt: "Crew <safe> {literal}"\n---\n', "x").prompt, "Crew <safe> {literal}");
  assert.equal(getDocumentMetadata('---\nprompt: >-\n  Rescue the crew\n  before dawn.\n---\n', "x").prompt, "Rescue the crew before dawn.");
  assert.equal(getDocumentMetadata('---\nprompt: [wrong]\n---\n', "x").prompt, undefined);
});

test("splits frontmatter without changing it when the body is unchanged", () => {
  const source =
    "\uFEFF---\r\n# author note\r\ntitle: \"Relay\"\r\nsize: M\r\n---\r\n\r\n# Relay\r\n";

  const document = splitDocument(source);

  assert.equal(document.frontmatter, "\uFEFF---\r\n# author note\r\ntitle: \"Relay\"\r\nsize: M\r\n---\r\n\r\n");
  assert.equal(document.body, "# Relay\r\n");
  assert.equal(replaceDocumentBody(source, document.body), source);
});

test("replaces only the body while retaining frontmatter bytes and newline style", () => {
  const source = "---\r\ntitle: Old\r\n---\r\n\r\n# Old\r\n";

  assert.equal(
    replaceDocumentBody(source, "# New\n\nA paragraph\n"),
    "---\r\ntitle: Old\r\n---\r\n\r\n# New\r\n\r\nA paragraph\r\n",
  );
});

test("does not mistake an unclosed thematic break for frontmatter", () => {
  const source = "---\n# A document\n";

  assert.deepEqual(splitDocument(source), { frontmatter: "", body: source });
});

test("extracts metadata and retains diagnostics for malformed YAML", () => {
  const source = "---\ntitle: [broken\n---\n\n# Fallback\n";

  const metadata = getDocumentMetadata(source, "fallback-name");

  assert.equal(metadata.title, "fallback-name");
  assert.ok(metadata.diagnostics.length > 0);
});

test("extracts multiple stages without changing frontmatter during body edits", () => {
  const source = '---\ntitle: Rescue\nstages: ["1 — The First System", "2 — Khepri-Null"]\n---\n\n# Rescue\n';
  assert.deepEqual(getDocumentMetadata(source, "rescue").stages, ["1 — The First System", "2 — Khepri-Null"]);
  assert.equal(splitDocument(replaceDocumentBody(source, "# Revised\n")).frontmatter, splitDocument(source).frontmatter);
});

test("ignores invalid stage metadata and reports how to repair it", () => {
  for (const value of ['"Stage 1"', '[1, null]', '[" "]']) {
    const metadata = getDocumentMetadata(`---\ntitle: Relay\nstages: ${value}\n---\n`, "relay");
    assert.equal(metadata.stages, undefined);
    assert.ok(metadata.diagnostics.some((message) => message.includes("stages")));
  }
  assert.equal(getDocumentMetadata("---\ntitle: Legacy\n---\n", "legacy").stages, undefined);
});
