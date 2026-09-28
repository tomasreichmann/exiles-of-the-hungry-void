# NPC Library Implementation Plan

**Status:** Implemented locally; verification recorded below.

**Intent:** [NPC Library — Statement of Intent](../intent/npc-library.md).

**Outcome:** Extract selected encounter NPCs into reusable Markdown pages, leave a compact introduction with a full-page link where each NPC meaningfully enters an encounter, and make those pages usable in the local editor and published viewer.

## Implementation decisions

- Keep `npcs/<name-slug>.md` as the source of reusable portrayal and character information. Use ordinary Markdown for the compact character card: a linked heading, portrait, and short labelled fields. This is a narrative introduction, separate from the optional mechanical `GameCard` Actor Card. No new JSX component, data store, generated character records, or dependency is required.
- Encounters retain immediate offers/threats, local motives, pressure, clues, choices, conditional developments, rewards, and consequences. A compact summary can repeat a reusable manner or motive for table usability; do not duplicate full profiles.
- Use existing `reference` document classification and sidebar grouping for NPC pages. No encounter size, duration, stage, or `{prompt}` requirement applies to an NPC page.
- The intent supersedes the current one-overlay authoring restriction for ordinary NPC Actor Cards: require an Actor base plus Role, and allow an optional Special. Exceptional/boss treatment must be explicitly explained in prose and use supported components; do not invent catalog slugs or force the Void Horror into an ordinary combat profile.
- Treat full NPC pages as Storyteller references. Separate public appearance from private motives and secrets; a link to a page is not permission to reveal all its contents to players. The current read-only viewer is not a secret-access-control system.
- Generate no artwork, rewrite no saved campaign history, and perform no deployment or Mighty Decks CLI import as part of this implementation.

## Existing integration points

| Area | Current behavior and required response |
| --- | --- |
| `encounters/AGENTS.md` | Requires images for noncombat actors and limits Actor Cards to one overlay. Update the conflicting prose and both canonical Actor examples. Preserve encounter openings and the Introduction boundary. |
| `docs/recurring-actors.md` | Already contains reusable profiles, affiliations, relationship links, recurrence guidance, and campaign-ledger guidance. Move reusable personal details into NPC pages; retain cross-cast guidance and links rather than maintaining competing biographies. |
| `docs/glossary.md` | Canonical names, factions, and definitions remain here. Add NPC-page links to existing entries; do not replace the glossary with the library. |
| `apps/server/src/files/documentStore.ts` | Lists encounter files and an explicit player-character allowlist only. Add contained discovery/load/save of NPC Markdown, excluding authoring/index files, and consistent human titles on list/load/save. |
| `spec/src/editor.ts`, `apps/web/src/App.tsx` | Reference documents are already supported and remain visible across stage filters. Relative Markdown links currently resolve by filename stem; retain this model with globally unique document stems and explicit collision handling. |
| `scripts/export-cloudflare.mjs` | Exports every document supplied by `DocumentStore`. NPC support should flow through the store, with export regression coverage rather than a second NPC discovery implementation. |
| `apps/web/src/EncounterEditor.tsx`, `cards.tsx`, `cardReference.ts` | Already accept/render `roleSlug` and `specialSlug`, and existing image handling displays complete prompts for missing images. Verify these paths before changing them. |
| `scripts/audit-mighty-decks.mjs` | Explicitly rejects two Actor overlays in encounters; validation must be reconciled with the new composition rule and cover NPC files. |

## Task 1: Establish extraction scope and authoring contracts

**Files:** new `npcs/AGENTS.md`; update `encounters/AGENTS.md`, `AGENTS.md`, and `docs/recurring-actors.md` where their rules conflict.

1. Read the current encounter corpus, glossary, recurring actors, image TODOs, and faction continuity rules before selecting profiles. Use existing names and affiliations. Do not add new NPCs or factions for the migration.
2. Extract the core recurring cast: Carl Day, Iona Rell, Halden Pike, Damar Rusk, Elian Sere, Leda Noll, Nera Holt, Fenn Aster, Mara Venn, Tamsin Korr, Veyra Quill, and Orris Dane. Nera and Fenn receive separate pages even though their existing overview is shared.
3. Review Asha Dorn, Quen Mott, Willa Sorn, Xara Flint, Joren Vale, Bren, Galen Marr, Una Pell, Petra Voss, and Rolan Beck for reusable portrayal or future contact value. Extract those meeting that criterion even if they currently have only one introduction. Leave clearly single-use actors and encounter-specific enemies inline. A dossier-only mention does not require a card.
4. Keep Scratt Davis and other player-character material outside this library. Do not convert Kellan Ryse's recorded fate into a universal encounter fact. Preserve the distinction between fresh-campaign preparation and witnessed history in every extracted profile.
5. Define the NPC-page contract: title frontmatter, H1 name, full-body portrait with complete image prompt, concise identity/portrayal, disposition, motives, values, fears, behavior, relationships/affiliations, knowledge and disclosure boundaries, and tactics/Actor Card only where useful. Use relevant sections rather than filling non-applicable fields with invented facts. Optional **Character-development prompt** is author-only and distinct from image alt text; omit it for finished profiles.
6. Define extraction/reference rules in both scoped guides: one compact card at the meaningful introduction in each encounter; plain names for later mentions; no card for every overview reference; conditional first introductions and changed returns must remain runnable. Keep scene review notes colocated with the affected encounter.
7. Update the root guide only where needed to point authors to `npcs/AGENTS.md`. Reconcile the at-most-one-overlay sentence in recurring actors and document the Base + Role (+ optional Special) rule consistently.

**Completion:** The guides give an author enough information to create a new NPC page, reference it, and decide which facts stay in the encounter without rereading this plan.

## Task 2: Support NPC pages in document discovery and navigation

**Files:** `apps/server/src/files/documentStore.ts`; tests in `apps/server/test/documentStore.test.ts` and `documentsApi.test.ts`; adjust `apps/web/src/App.tsx` only if needed for link diagnostics; document support in `docs/local-editor.md`.

1. Discover top-level, lowercase kebab-case `.md` NPC files under `npcs/`; exclude `AGENTS.md` and `README.md`. Treat a missing NPC directory as an empty library for existing temporary workspaces; propagate other filesystem failures.
2. Resolve NPC reads and writes through `resolveContainedExistingPath`, preserving the existing ID validation, stale-version protection, serialized saves, and atomic replacement. Do not expose arbitrary Markdown paths. Apply containment to discovery reads as well as load/save.
3. Use each NPC's title consistently in list, load, and save summaries. Keep the existing `reference` kind and omit encounter-only metadata.
4. Require globally unique stems across encounters, player-character references, and NPCs. Detect collisions with actionable errors naming the conflicting files; never silently open or overwrite an encounter when an NPC has the same stem. Preserve existing IDs and URLs.
5. Verify encounter-to-NPC, NPC-to-encounter, and NPC-to-NPC relative links use existing navigation and unsaved-draft handling. Use page-level links for the migration; do not rely on fragment scrolling that the current handler does not implement.
6. Add temporary-workspace tests for discovery, missing directory, title consistency, load/save round trip, stale saves, excluded files, invalid IDs, path escape/symlink containment where supported, and duplicate IDs.

**Completion:** An NPC file can be found, opened, edited, saved, and reached through an encounter link locally; stage filtering does not hide access to it. The shared document store includes it in Cloudflare export.

## Task 3: Reconcile Actor composition validation

**Files:** `scripts/audit-mighty-decks.mjs`, `scripts/audit-mighty-decks.test.mjs`; existing card rendering tests where necessary.

1. Replace the encounter-specific two-overlay rejection with the intended ordinary-NPC rule for authored encounter/NPC Actor Cards: primary card from `actor-base`, required valid `actor-role`, optional valid `actor-special`. Keep family/slug diagnostics intact and leave reference MDX unchanged.
2. Inspect existing encounter Actor Cards before enforcing the rule. Where a retained ordinary combat actor currently uses only a Special, select a meaningful catalog Role and retain the Special only if useful. Do not invent catalog entries or turn noncombatants into combatants merely to satisfy validation.
3. Describe exceptional combat treatment in adjacent prose using valid components; do not add a blanket audit bypass for bosses. If supported components cannot express an exceptional mechanic, keep that mechanic as explicit Storyteller text.
4. Cover valid Base + Role and Base + Role + Special, missing Role, standalone modifiers, wrong families, and unknown slugs. Verify NPC files are included in audit discovery. Ensure syntax examples with placeholder slugs in authoring guides are handled consistently with existing audit exclusions.
5. Verify both overlays render and survive a rich-edit/source round trip using existing capabilities. Only change renderer code if that check exposes a concrete defect.

**Completion:** Guides, audit diagnostics, actual Markdown, and rendering agree on Actor composition.

## Task 4: Extract profiles and replace encounter biographies

**Files:** new `npcs/*.md`; selected `encounters/*.md`; `docs/recurring-actors.md`, `docs/glossary.md`, `docs/image-todos.md`; affected links in other authored reference documents.

1. Pilot Carl and Iona in `encounters/last-stop-exchange.md`. Carl exercises a long biography and Iona exercises concealed allegiance, evidence, refusal, and later introductions. Move stable facts into their pages while retaining all actionable encounter details and conditions.
2. Use this compact Markdown pattern at a meaningful introduction, substituting actual source-grounded content and the full existing prompt:

   ```markdown
   ### [Carl Day](../npcs/carl-day.md)

   ![Complete full-body image-generation prompt](../assets/characters/carl_day.png)

   - **Identity:** Frontier shopkeeper and former blockade runner.
   - **Visible manner:** Grandfatherly until challenged; cold and exact afterward.
   - **Motive:** Profit first, useful leverage second.
   - **Immediate offer or threat:** Supplies and route information at a price.
   ```

   This is a format example, not permission to shorten image prompts. Put exact prices, resources, conditional threats, and resolution mechanics in adjacent encounter text. Keep hidden motives explicitly Storyteller-only, outside player-facing summaries.
3. Migrate the remaining selected NPCs in small encounter groups, reviewing each diff for lost information. Preserve first-introduction fallbacks, changed returns, death/absence alternatives, knowledge limits, faction reporting channels, and personal trust separately from faction Relations.
4. Reuse canonical portrait paths and complete prompts. Store the reusable prompt with the NPC portrait and keep introduction copies consistent. Preserve existing assets; do not generate any. If an extracted NPC lacks a suitable image, author one complete full-body prompt, choose one underscore-named target under `assets/characters/`, and register it in image TODOs with its NPC and encounter sources.
5. Replace extracted biographies in `docs/recurring-actors.md` with links while retaining ensemble guidance, relationship/recurrence structure, and per-campaign ledger advice. Update inbound links to removed biography sections across authored documents. Preserve useful old headings as short link stubs when needed; do not rewrite saved-game records or reference MDX.
6. Link existing glossary entries to NPC pages without changing canonical meanings. Keep encounter mechanics, scene-specific pressures, and promises out of the reusable profile unless clearly described as conditional reference context with a source link.
7. Put unresolved source contradictions beside the affected material in authoring panels with concrete completion criteria; resolve migration-created contradictions before completion. Do not create another cast-review ledger.

**Completion:** Every selected NPC has one reusable page and each meaningful introduction has one compact card/link. Later mentions do not repeat it. The encounter remains runnable without opening the full page for immediate stakes or costs.

## Task 5: Verify content, editor behavior, and published export

**Files:** extend the relevant server and audit tests; add `apps/web/e2e/npc-library.spec.ts` and an isolated fixture configuration following existing temporary-workspace browser suites; extend `scripts/cloudflare.test.mjs` and `apps/web/e2e/cloudflare.spec.ts` for NPC reads.

1. Review migrated source against the originals: names/affiliations, stable facts, conditional knowledge, resource amounts, rewards, pressure, onward routes, and saved-history distinctions. Check relative Markdown targets and missing-image registry entries. Intentional missing image targets are allowed; broken NPC-page links are not.
2. Exercise a combat NPC, a noncombat NPC, a missing portrait, and a character-development prompt in fixture pages. Confirm readable portrait proportions, all compact-card fields, full fallback prompt visibility, keyboard-operable page links, and no overflow on narrow screens. Reuse image sizing controls if natural sizing makes the introduction too large; do not crop feet or obscure the silhouette.
3. Browser writes must run against a dedicated temporary `ADVENTURE_ROOT`, with isolated ports and validated cleanup paths. Verify rich edits preserve image alt text, links, Actor attributes, and page metadata; verify stale-save and unsaved-navigation protection. Do not run write checks against adventure content.
4. Build the read-only export and verify NPC list entries, document JSON, navigation from an encounter, missing-image fallback, and absence of editing controls. No live deployment is required.
5. Run the focused checks while implementing, then the following final gates once the affected behavior passes:

   ```powershell
   node --test scripts/audit-mighty-decks.test.mjs
   pnpm cards:audit
   pnpm typecheck
   pnpm test
   pnpm build
   pnpm --filter @exiles/web exec playwright test --config playwright.npc-library.config.ts
   pnpm build:cloudflare
   pnpm test:cloudflare
   pnpm test:e2e:cloudflare
   ```

   The NPC Playwright configuration is created in this task, not an existing command target. Inspect audit output as well as its exit code; distinguish pre-existing reference warnings from new authored-content failures. Record actual check results and any remaining gaps when implementing.

**Completion:** Source review, focused regressions, visual checks, and read-only export confirm the intent end to end. No generated assets, session-state changes, imported records, or remote publication are included.

## Delivery sequence

The implementation followed contracts, document support and composition validation, the Carl/Iona pilot, remaining extraction, and final verification. Work stayed on the current branch without a worktree; the intent remains unchanged.

## Implementation record

- Added 22 NPC pages, encounter introduction links and compact cards, glossary links, and the NPC authoring guide. All portraits reuse existing assets; no artwork was generated.
- Added contained NPC discovery, collision errors, title consistency, Actor composition validation, and local/read-only export coverage.
- Verified with `node --test scripts/audit-mighty-decks.test.mjs`, `pnpm cards:audit`, `pnpm typecheck`, `pnpm test`, `pnpm build`, isolated NPC Playwright tests, `pnpm build:cloudflare`, `pnpm test:cloudflare`, and `pnpm test:e2e:cloudflare`. The catalog audit found no missing, ambiguous, or invalid authored card references. One Windows symlink containment test skipped because creating a symlink was unavailable; the containment path is exercised by the store's existing resolver and other path tests.
- No deployment, CLI import, saved-game rewrite, or generated asset was performed.
