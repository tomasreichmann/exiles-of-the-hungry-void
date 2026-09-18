# Stunt Suggestion Rows Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Render every encounter's Stunt Suggestions as an explicit, wrapping row of Mighty Decks cards.

**Architecture:** Convert only the consecutive `GameCard` embeds immediately under each `## Stunt Suggestions` heading into a `CardRow` block. The existing renderer and CSS already support `CardRow`, so no application code or encounter mechanics change is needed.

**Tech Stack:** Markdown, MDXEditor, React, Playwright.

---

### Task 1: Cover and convert encounter stunt rows

**Files:**
- Modify: `encounters/*.md`
- Test: `apps/web/e2e/stunt-images.spec.ts`

**Step 1: Write the failing test**

Add a browser assertion that each encounter's Stunt Suggestions card embeds render inside one `.card-row`.

**Step 2: Run the test to verify it fails**

Run: `pnpm --dir apps/web exec playwright test e2e/stunt-images.spec.ts --config=playwright.card-layout.config.ts`

Expected: FAIL because authored Stunt Suggestions are not explicit card rows.

**Step 3: Convert the Markdown**

Wrap every contiguous StuntCard embed group that follows `## Stunt Suggestions` in:

```md
<CardRow>
  <GameCard type="StuntCard" slug="..." />
</CardRow>
```

Keep each existing opportunity bullet unchanged.

**Step 4: Run the test to verify it passes**

Run: `pnpm --dir apps/web exec playwright test e2e/stunt-images.spec.ts e2e/card-layout.spec.ts --config=playwright.card-layout.config.ts`

Expected: PASS.

### Task 2: Verify the rendered layout and authoring invariants

**Files:**
- Verify: `encounters/*.md`
- Test: `apps/web/e2e/stunt-images.spec.ts`, `apps/web/e2e/card-layout.spec.ts`

**Step 1: Inspect source**

Search every Stunt Suggestions section and verify it contains one `CardRow` with only StuntCard children.

**Step 2: Run visual and application verification**

Run the focused browser suites and `pnpm --dir apps/web build`; visually inspect an encounter with five Stunt cards at desktop and narrow widths.

**Step 3: Commit**

Commit only the converted encounter Markdown, regression test, and this plan. Do not include pre-existing dependency-manifest changes.
