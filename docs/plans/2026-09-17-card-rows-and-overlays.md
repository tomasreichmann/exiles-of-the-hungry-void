# Mighty Decks Card Rows and Overlays Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Display related Mighty Decks cards in wrapping rows and compose Asset and Actor cards from aligned base and transparent overlay faces in both Run and Edit modes.

**Architecture:** Keep Markdown as the document format and the pinned package catalog and local PNGs as the card authority. Add an explicit `CardRow` container, preserve existing same-line card rows, and resolve each composed `GameCard` into ordered layers occupying one card frame. Reuse the current MDXEditor JSX integration and CSS; no new rendering dependency or generated artwork is required.

**Tech Stack:** React 18, TypeScript, MDXEditor 3, CSS, Node test runner through tsx, Playwright, `@mighty-decks/components` v0.1.3.

---

## Scope and current evidence

This is a proposed implementation plan, not an implemented feature. Work in the current checkout. Preserve the existing unrelated changes in `package.json`, `apps/web/vite.config.ts`, and untracked reference documents.

- `encounters/AGENTS.md` already permits multiple `GameCard` embeds on one display-only line. Prose, headings, list markers, blockquotes, and table cells must remain separate.
- `apps/web/src/EncounterEditor.tsx` registers `GameCard` as a childless text JSX component. MDXEditor's installed import visitor converts individual flow JSX cards into separate paragraphs; setting the descriptor to `text` alone does not guarantee a row.
- `apps/web/src/cards.tsx` returns the card and its properties as sibling elements. Those controls need to stay attached to their card within a row.
- `apps/web/src/cardReference.ts` resolves an Asset base and modifier to separate PNGs; `.package-card-images` currently lays them out vertically. It can return an overlay diagnostic alongside a valid base image, but `PackageCard` does not display that diagnostic.
- Catalog families already distinguish `asset-base`, `asset-modifier`, `actor-base`, `actor-role`, and `actor-special`. Actor composition does not need a catalog API change.
- The installed package marks modifier, role, and special faces as transparent. The prepared `base_hidden` modifier image was visually inspected: it contains overlay artwork, title, and effect text on transparency. The `base_tools` and `guard_blue` base faces were also inspected. Manifest entries provide matching full-face dimensions (629 × 1024 at the current largest size).
- Package React renderers offer Actor and Asset composition, but switching to them would introduce a second rendering path. The existing prepared faces already supply the needed layers.

### Alternatives

1. **Recommended: explicit rows plus the current PNG renderer.** Row boundaries survive formatting, and transparent layers reuse the existing asset preparation and offline behavior. Preserve simple same-line rows as a shorthand.
2. **Infer every row from adjacent card blocks.** Less syntax, but silently merges deliberately separate groups and depends on serializer whitespace. Do not use adjacency across blank lines as grouping intent.
3. **Switch composed cards to package React renderers.** Useful if future cards need dynamic face content; unnecessary for the requested fixed-face layering.

## Authoring contract

### Rows

Use a container when a row should remain explicit across source formatting:

```mdx
<CardRow>
  <GameCard type="StuntCard" slug="senseDanger" />
  <GameCard type="AssetCard" slug="base_tools" modifierSlug="base_hidden" />
  <GameCard type="ActorCard" slug="guard_blue" roleSlug="assassin" />
</CardRow>
```

`CardRow` has no layout attributes in this version. It accepts `GameCard` children and whitespace only. Preserve unsupported children as visible, editable source diagnostics rather than silently discarding them. Do not evaluate expressions, spreads, imports, or arbitrary JSX.

Continue supporting the guide's existing shorthand:

```mdx
<GameCard type="StuntCard" slug="senseDanger" /> <GameCard type="AssetCard" slug="base_tools" />
```

A blank line separates implicit rows. Do not merge groups across prose or other Markdown blocks. A single card remains valid. Cards wrap as space runs out; a row does not require all cards to fit on one screen line.

### Composed cards

```mdx
<GameCard type="AssetCard" slug="base_tools" modifierSlug="base_hidden" />

<GameCard type="ActorCard" slug="guard_blue" roleSlug="assassin" />

<GameCard type="ActorCard" slug="guard_blue" specialSlug="armoured" />
```

| Attribute | Meaning | Valid family |
| --- | --- | --- |
| `slug` | Existing primary card reference; must select a base when composition attributes are present | `asset-base` or `actor-base` for compositions |
| `modifierSlug` | Optional Asset overlay | `asset-modifier` |
| `roleSlug` | Optional Actor role overlay | `actor-role` |
| `specialSlug` | Optional Actor special overlay | `actor-special` |

Layer order is Asset base → modifier, or Actor base → role → special. Each slot accepts one catalog slug, not a list. The general renderer supports role and special together for reference/preview use; encounter authoring continues to allow **one base plus no more than one modifier**, chosen from role or special. Do not rewrite that gameplay rule as part of this UI feature.

Existing standalone Actor role/special references remain readable. Existing standalone Asset modifier references must not crash; retain a visible diagnostic because the current authoring contract requires Asset modifiers on an Asset base. No automatic migration or silent reassignment of legacy slugs.

## Display and editing behavior

- A composition occupies the same width and aspect ratio as one standalone card. Its layers align exactly, without rotation, offsets, gaps, cropping, or opacity changes.
- Use CSS Grid to put every face in the same cell. Preserve the PNG alpha channel; never stack opaque fallback panels over valid artwork.
- A row uses wrapping flex layout, top alignment, a consistent gap, and the existing approximately 204px card width. A composed card is one row item.
- Keep properties within their associated row item, below the artwork. Opening properties must not detach controls or overlap neighboring cards. Run mode omits editing controls.
- Expose one accessible composition name that includes the resolved base and selected overlays. Decorative layer images use empty alt text; diagnostics remain available as text. Preserve keyboard access to all editing controls.
- Report unknown, ambiguous, incompatible, or missing-image layers visibly. Keep valid layers visible, clearly label the composition incomplete, and preserve all source attributes for repair.
- Reset image-failure state when the reference changes. One failed overlay must not permanently poison later valid selections or hide a valid base.
- Allow removing/changing each overlay through a family-filtered selector. On a deliberate primary-type change, clear incompatible overlay attributes in the same undoable update. Merely loading an invalid document must not clear anything.

## Implementation tasks

### Task 1: Establish row parsing and round-trip fixtures

**Files:**
- Create: `apps/web/e2e/card-layout.spec.ts`
- Create: `apps/web/e2e/fixtures/card-layout.md`
- Create: `apps/web/playwright.card-layout.config.ts`

1. Create a temporary adventure root using `mkdtemp`, populate `encounters/` from the fixture, and start the test server with `ADVENTURE_ROOT` pointing there. Use dedicated ports and `reuseExistingServer: false`; remove the temporary root after the server stops. Follow the structure of `apps/web/playwright.config.ts` without changing its normal corpus tests.
2. Include an explicit row, a same-line row, separate rows divided by prose, a standalone card, Asset composition, Actor role and special compositions, and one invalid overlay.
3. Add failing browser checks for row item placement, presence of the new composition attributes after Edit → Source, and Save → reload preservation on the temporary workspace only.
4. Inspect the parsed structure for the same-line shorthand. Capture it in assertions so implementation does not assume all JSX is imported identically. Confirm that unrelated prose and frontmatter survive an edit/save cycle.

Run: `rtk pnpm --filter @exiles/web exec playwright test --config playwright.card-layout.config.ts`

Expected initially: new row/composition assertions fail. Existing rendering should still load. Fixture setup must not write to real encounters.

### Task 2: Resolve typed composition layers

**Files:**
- Modify: `apps/web/src/cardReference.ts`
- Modify: `apps/web/test/cardReference.test.ts`

1. Replace the positional modifier argument with a reference object containing `type`, `slug`, `modifierSlug`, `roleSlug`, and `specialSlug`; update all callers together.
2. Return ordered layer records with `family`, `slug`, `title`, and `src`, plus an array of diagnostics. The renderer needs layer identity and names, not just anonymous image paths.
3. Resolve each slot against its exact family. Reject composition on a non-base primary card and overlay attributes on incompatible types. Treat ambiguous matches as diagnostics rather than choosing the first match.
4. Preserve valid base and overlay resolutions when another slot is invalid. Do not invent fallback slugs. Keep the current case-sensitive local PNG path convention.
5. Write focused tests before implementing: unchanged single card, Asset base/modifier, Actor base/role, Actor base/special, all three Actor layers, wrong-family overlay, unknown/ambiguous primary, missing overlay, and disallowed cross-type attributes.

Expected layer ordering examples:

```text
Asset(base_tools, base_hidden)
  asset-base:base_tools → asset-modifier:base_hidden
Actor(guard_blue, assassin, armoured)
  actor-base:guard_blue → actor-role:assassin → actor-special:armoured
```

Run: `rtk pnpm --filter @exiles/web test`

Expected: resolution tests pass, including failure diagnostics. The old test expecting separate published faces becomes a test for ordered layers; the underlying PNG sources remain unchanged.

### Task 3: Render aligned overlays and add composition controls

**Files:**
- Modify: `apps/web/src/cards.tsx`
- Modify: `apps/web/src/EncounterEditor.tsx`
- Modify: `apps/web/src/styles.css`
- Modify: `apps/web/e2e/card-layout.spec.ts`

1. Register `roleSlug` and `specialSlug` as string attributes alongside `modifierSlug`. Keep all component attributes as document data.
2. Make one stable card-item wrapper own artwork, diagnostics, and properties. Use inline-compatible markup for inline JSX content; do not nest block articles inside Markdown paragraphs. Place any block editing panel in a valid flow container or editor overlay.
3. Render resolved images in one grid cell, in resolver order. Keep the base's intrinsic full-card ratio; constrain every layer to that same frame. Scope image and error CSS so the existing missing-scene-image styling cannot expand an overlay and distort the stack.
4. Track failures per image source and show textual diagnostics outside the stack. Implement an accessible combined label and avoid reading every decorative image as a separate card.
5. Add Actor role and special selectors, Asset-only modifier controls, unresolved current-value options, and an atomic compatible-attribute update on deliberate type changes. Base choices for compositions must come from the appropriate base family.
6. Add browser assertions that composed image bounding boxes coincide within one CSS pixel, failed overlay requests retain a visible base and diagnostic, and changing to a valid overlay recovers. Exercise the controls with the keyboard.

Suggested CSS core, scoped to the existing card renderer:

```css
.package-card-images { display: grid; gap: 0; }
.package-card-images > img {
  grid-area: 1 / 1;
  display: block;
  width: 100%;
  height: auto;
}
```

Run the web unit tests and the dedicated card-layout browser suite. Visually inspect Asset and Actor combinations against their separate faces: identical image bounds alone cannot prove that text and illustration layers combine correctly.

### Task 4: Add durable rows and preserve shorthand

**Files:**
- Create: `apps/web/src/cardRows.tsx`
- Modify: `apps/web/src/EncounterEditor.tsx`
- Modify: `apps/web/src/styles.css`
- Modify: `apps/web/e2e/card-layout.spec.ts`

1. Register `CardRow` as a flow JSX component with children. Use MDXEditor's supported nested-child editing facilities to retain and edit the child AST; do not flatten children into an HTML string or reconstruct them with regex.
2. Render the child cards in a wrapping row in both modes. Keep unsupported children visible and recoverable in Source mode. Reject nested rows as unsupported rather than recursively creating an arbitrary layout system.
3. For the same-line shorthand, use the Task 1 evidence to preserve a card-only paragraph as a row. If the importer splits same-line JSX into flow nodes, add a narrowly scoped import normalization using AST source positions to group only the original same-line cards. Serialize such a normalized group as an explicit `CardRow` after a real rich edit. Opening in Run mode must never dirty or rewrite the document.
4. Do not infer rows across blank lines. Do not transform JSX inside code fences or interpret prose-containing paragraphs as card rows. Avoid DOM mutation observers or selectors that depend on generated MDXEditor class names.
5. Test adding/removing/editing child cards through normal nested editing, undo/redo, properties expansion, and round-trip order. Preserve a standalone card's existing behavior.
6. At wide width, assert at least two row items share the same top position. At 375px and 320px widths, assert wrapping without page-level horizontal overflow. Include a row mixing ordinary cards and compositions.

Suggested row geometry:

```css
.card-row { display: flex; flex-wrap: wrap; align-items: flex-start; gap: .75rem; }
.card-row__item { flex: 0 1 12.75rem; min-width: 0; max-width: 100%; }
```

Run the dedicated browser suite and `rtk pnpm typecheck`. Expected: rows remain grouped through editing and composed cards consume one item each.

### Task 5: Make the card audit understand composition

**Files:**
- Modify: `scripts/audit-mighty-decks.mjs`
- Modify: `scripts/audit-mighty-decks.test.mjs`

1. Extend reference extraction to preserve `roleSlug` and `specialSlug`, including embeds inside `CardRow`.
2. Validate slot family, existence, ambiguity, compatible primary type, and base requirement with the same cases as the web resolver. Keep the small script's validation local; do not add a new shared package merely to remove a few repeated family mappings.
3. Keep the existing `invalidModifiers` result available and add explicit Actor/invalid-composition diagnostics. Make `--strict` fail for missing, ambiguous, or invalid compositions as well as missing primary references.
4. Report the encounter-only one-modifier rule separately from general renderer capability. A role plus a special is a valid renderable composition but an authoring violation under `encounters/`.
5. Test nested-row extraction, invalid families, and strict-failure classification. Record the pre-change corpus audit baseline so existing unresolved slugs are not confused with regressions.

Run: `rtk proxy node --test scripts/audit-mighty-decks.test.mjs`

Run: `rtk pnpm cards:audit`

Expected: tests pass; the audit recognizes every new slot and identifies any newly detected pre-existing invalid references without rewriting encounter content.

### Task 6: Document and verify the complete behavior

**Files:**
- Modify: `encounters/AGENTS.md`
- Modify: `docs/local-editor.md`
- Modify: `docs/mighty-decks-components.md`
- Modify: `apps/web/e2e/card-layout.spec.ts`

1. Add the canonical row and composition examples. Clarify that standalone display-only lines, same-line rows, and explicit row blocks are supported, with prose outside them.
2. Document the Actor role/special attributes, overlay family restrictions, the unchanged encounter modifier limit, wrapping, editing, and incomplete-composition diagnostics.
3. Explain the optional normalization of shorthand to an explicit row during rich editing. Preserve frontmatter verbatim using the existing document codec; do not alter Save/conflict semantics.
4. Verify representative screenshots of Asset modifier and Actor role/special overlays in Run and Edit. Test combined role+special in the renderer fixture separately from encounter-authoring validity.
5. Verify local-only image requests and actual Save → disk → reload in the temporary workspace. Confirm opening a document alone leaves Save disabled.
6. Run the final commands below once after all feature changes; investigate actual failures without expanding into unrelated cleanup. Review the final diff and keep existing user edits intact.

```powershell
rtk pnpm typecheck
rtk pnpm test
rtk proxy node --test scripts/audit-mighty-decks.test.mjs
rtk pnpm build
rtk pnpm --filter @exiles/web exec playwright test --config playwright.card-layout.config.ts
rtk pnpm --filter @exiles/web test:e2e
rtk pnpm cards:audit
```

Expected: typecheck, unit tests, build, and browser checks pass; audit differences are understood against the recorded baseline. All browser disk writes occur under temporary roots. Commit focused completed tasks if executing with commits, staging only feature-owned files.

## Acceptance criteria

- Related cards render side by side and wrap; unrelated content never becomes part of a row.
- An Asset plus modifier, or Actor plus role/special, renders as one aligned card rather than several vertical cards.
- Row membership, child order, overlay references, and surrounding document content survive editing, undo/redo, explicit saving, and reloading.
- Existing standalone cards and the permitted same-line syntax remain usable.
- Invalid or missing layers are visible and repairable, with valid layers retained.
- All card art remains local; package preparation and release pins remain unchanged.
- No real adventure content, generated assets, CLI payloads, or external storyteller repository are changed to validate this feature.

## Deferred work

No drag-and-drop layout builder, manual layer positioning, per-row sizing controls, automatic encounter migration, counter-state tracking, or package distribution migration. `EncounterCard` and `QuestCard` rendering remain outside this change because the current local editor only registers `GameCard`; do not imply that listing those embeds in the authoring guide already provides their editor implementation.
