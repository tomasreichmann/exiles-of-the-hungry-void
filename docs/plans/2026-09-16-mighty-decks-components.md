# Mighty Decks Components Implementation Plan

> Execution guide: use `superpowers:executing-plans` to implement this plan task by task. Work in the current checkout, preserve unrelated changes, and do not create a worktree.

**Goal:** Render the published Mighty Decks React components in Run and Edit modes, and make the pinned package the authority for standard card data, artwork, fonts, and rules references.

**Architecture:** Keep encounter Markdown and the existing `<GameCard type="StuntCard" slug="..." />` syntax. Translate those data-only embeds through a small adapter into package components; derive the editor catalog from the same pinned package. Prepare version-matched package resources locally so the editor remains offline at runtime.

**Tech stack:** Existing pnpm workspace, React 18, MDXEditor, Vite 6, Fastify 5, TypeScript, Node test runner, and Playwright; `@mighty-decks/components` pinned to a verified release.

## Delivery amendment (2026-09-17): no npm publication required

This amendment takes precedence over registry-install commands and upstream
npm-publication gates in the original plan below. The working implementation
already installs the GitHub `v0.1.3/runtime.tgz` asset in root, server and web.
Retain those pins until the upstream
[Git distribution plan](../../../mighty-decks-components/docs/plans/2026-09-17-git-distribution.md)
has produced a verified, prebuilt distribution commit.

Then pin the same full distribution SHA in all three manifests using
`git+https://github.com/tomasreichmann/mighty-decks-components.git#<SHA>`,
regenerate the lockfile and update release metadata/archive digests together.
Do not install a source tag: source commits omit `dist/` and generated data.
Do not add consumer-side build hooks or require an npm-published version.

The upstream plan's Task 5 replaces the original delivery-specific steps in
Tasks 1–3: remove hard-coded `0.1.3` validation, verify installed Git provenance
and package/content versions, check matching core/medieval PNG manifests, and
preserve the last valid prepared output on failure. See
[current usage and migration requirements](../mighty-decks-components.md).

The implemented fixed-PNG decision immediately below remains authoritative.
The original React-renderer recommendation, adapter implementation proposals,
`0.1.0` registry findings and release-availability observations farther below
are historical context, not new acceptance criteria for Git delivery. Existing
missing-reference and actor-mechanics migration gates remain in effect.

**Status (2026-09-17):** The release-ingestion work in Tasks 1–5 and the resource/documentation portions of Tasks 6–7 is implemented against public release `0.1.3`: the release package is pinned by URL, both PNG archives are verified and prepared, editor resources are served independently of the adventure workspace, the server catalog uses package data, and standard embeds resolve to the released PNG card faces. Legacy CSV deletion remains gated: the audit identifies unmatched Outcome, Effect, and Stunt references. npm does not expose `0.1.3`, so `runtime.tgz` is the version-matched dependency source. The package catalog content version remains `2026-09-16`.

## Implementation decision: fixed release faces

The public `0.1.3` release supplies the authoritative rendered faces in the two
fixed PNG archives. The runtime package supplies catalog data, fonts, guides and
the static-copy command, but not the card-face artwork required by the React
renderers. The editor therefore resolves standard embeds to those verified,
version-matched release faces instead of re-composing a close approximation in
the browser. This keeps authoring syntax and package catalog identity intact,
works without network access at runtime, and makes the two published archives
the rendered-card authority.

The adapter preserves invalid and ambiguous legacy references as local
diagnostics. It does not guess an actor family when a slug occurs in more than
one actor family, and it displays an asset base and modifier as the two released
faces because the archive contains fixed, individual faces rather than a
composite React render target. Direct React-component visual comparison remains
out of scope for this fixed-PNG implementation.

## Findings that affect the design

### Existing implementation

- `apps/server/src/cards/loadCatalog.ts` reads five CSVs under `reference/mighty-decks/`. Actor roles/modifiers and asset bases/modifiers are flattened into single types, losing distinctions the package needs.
- `apps/server/src/cards/counterIcons.ts` and `apps/web/src/cards.tsx` each maintain a counter list.
- `apps/web/src/cards.tsx` draws approximate text cards using `.game-card` CSS. Both Run and Edit already share the MDXEditor integration in `EncounterEditor.tsx`.
- `spec/src/cards.ts` defines the API catalog contract; `apps/web/src/api.ts` repeats a client type. The insertion menu and property editor consume that catalog.
- Vite uses `base: "/ui/"`. Fastify serves the built UI at `/ui/` and adventure artwork at `/assets/`. Its UI directory currently depends on `ADVENTURE_ROOT`; package/UI resources must instead resolve relative to the installed editor so temporary adventure workspaces work in production too.
- The local editor and many encounter changes are currently uncommitted. Implementation must preserve this starting state and avoid broad staging or cleanup.

### Verified package surface

The [published npm package](https://www.npmjs.com/package/@mighty-decks/components) and its [registry metadata](https://registry.npmjs.org/@mighty-decks%2fcomponents/0.1.0) expose:

| Import/resource | Use |
| --- | --- |
| `@mighty-decks/components` | `cardCatalog`, `getCard`, `contentVersion`, catalog types and validation contracts |
| `@mighty-decks/components/react` | `GameCard`, `ActorCard`, `AssetCard`, `CounterCard`, `LayeredCard`, scene cards, style boundary |
| `@mighty-decks/components/styles.css` | Package card styling and bundled font references |
| `@mighty-decks/components/csv/*` | Generated family-specific CSVs |
| `mighty-decks-components copy-static --out <directory>` | Copies guides, skill, manifest, CSVs and fonts into `<directory>/mighty-decks/` |

React 18 peers match this editor. The package declares Node `22.14.0`; use that release for the initial verification instead of promising the editor's existing broad Node 20+ support. Only English is supported. Import public entry points, not bundled internal filenames.

The manifest contains 265 cards: 5 outcomes, 11 effects, 56 stunts, 44 actor bases, 16 actor roles, 24 actor specials, 69 asset bases, 16 asset modifiers and 24 counters. Preserve case-sensitive keys such as `senseDanger`.

### Release gaps and migration gates

1. **Artwork is not in the npm tarball.** The actual `0.1.0` CLI copies fonts but no card illustrations, backgrounds or icons. The packaged guide requires `mighty-decks-components-<version>-runtime-assets.tar.gz` from a matching GitHub release. The [repository releases API](https://api.github.com/repos/tomasreichmann/mighty-decks-components/releases) returned an empty list during inspection. The root README's broader description of copied runtime assets is insufficient: verify the artifact itself. Exact rendering is blocked until a matching official artwork archive or corrected published package is available. Do not fill the gap by copying the storyteller checkout or substituting local art.
2. **Actor mechanics are not equivalent.** Existing actor CSVs contain toughness, speed and action data. The inspected package's `actor-role` catalog entries have empty descriptions, and its React actor renderer does not reproduce those local mechanics. Compare all removed fields before retiring the old reference. Require upstream package coverage or explicitly document a presentation-only limitation; do not claim that replacing the CSV preserves its information. Full source-of-truth migration is gated on resolving required missing content upstream.
3. **Eight used slugs are absent.** They are listed below. Keep them visible as unresolved references until their intended definitions or mappings are established. Do not infer rules or substitute a similarly named card.
4. **Rules guides are available.** Both local rules Markdown files are byte-identical to their same-named packaged guides by SHA-256. They can be replaced by package-reference links without rewriting rules prose. Preserve `docs/game-design.md` as the authority for this adventure's deliberate rules and survival mechanics.
5. **Notices need explicit copying.** `copy-static` does not copy the root `LICENSE`, `NOTICE` or `LICENSES/` directory. Its NOTICE also mentions files absent from the inspected tarball. Include available license texts and verify the artwork archive's attribution files before distribution; do not ship broken attribution links.

| Missing reference | Current locations |
| --- | --- |
| `ActorCard:enraged-mallowtail-pack` | `encounters/example-large.md` |
| `ActorCard:mallowtail-rusher` | `encounters/example-large.md` |
| `ActorCard:alpha-mallowtail` | `encounters/example-large.md` |
| `AssetCard:smuggler-rescue-debt` | `encounters/example-large.md` |
| `CounterCard:void-pressure` | `encounters/example-medium.md` |
| `AssetCard:recorded-void-pattern` | `encounters/example-medium.md` |
| `AssetCard:relief-ration-pallet` | `encounters/example-small.md` |
| `AssetCard:current-system-star-chart` | `encounters/last-stop-exchange.md` |

The current counter authoring rules already exclude `void-pressure`. Report that conflict rather than adding it to a local counter catalog. A separate scan must check `modifierSlug`, guide examples and other reference syntax as well; this table is the baseline from encounter GameCard embeds, not a complete asset inventory.

## Recommended approach and alternatives

**Use package React components through a compatibility adapter.** This preserves authored Markdown, uses the real renderer, supports compositions and keeps dependency upgrades localized. The adapter owns syntax translation, validation and editor controls; it must not become another standard card database.

An alternative is rewriting all Markdown to the package's lowercase family names and dedicated component props. That creates extensive content churn and ties authoring directly to the React API without improving the rendered result. Another alternative is displaying exported PNGs; that requires a separate archive and is less suitable for editable titles and compositions. Neither is needed for this migration.

Default to `layout="full"` so effect and requirement text stays visible. A later compact display preference can use the package's `compact` layout; it is not required for this work. Exact means the package's component, artwork, typography and proportions, not a locally recreated approximation or a promise that upstream missing rules exist.

## Adapter behavior

| Existing Markdown | Package rendering |
| --- | --- |
| `OutcomeCard`, `EffectCard`, `StuntCard` | Package `GameCard` with family `outcome`, `effect`, `stunt` respectively |
| `ActorCard` with a single known slug | Resolve exact family among `actor-base`, `actor-role`, `actor-special`; render the corresponding package `GameCard` layer |
| `AssetCard` with a base slug | Package `AssetCard` with `baseAssetSlug`; validate optional `modifierSlug` against `asset-modifier` only |
| `AssetCard` with a modifier slug and no composition | Package `AssetModifierCard` or `GameCard type="asset-modifier"`; existing standalone `base_hidden` must remain valid |
| `CounterCard` with title but no numeric state | Package `LayeredCard` with catalog artwork, authored title and counter deck; leave the value field empty |
| Unknown/malformed reference | Local diagnostic wrapper with original type, slug and repair access; keep the rest of the encounter usable |

Important details:

- Package `CounterCard` requires `currentValue`. Existing embeds deliberately keep totals in adjacent prose. Do not default to zero or extract state from prose. Use the exported `LayeredCard` for stateless titled counters; use `CounterCard` only if a future explicit numeric authoring contract is introduced.
- Standalone actor role/special cards are transparent layers in this package. Preserve that behavior against a neutral preview surface; do not invent a base illustration or combine adjacent embeds automatically. Explicit actor compositions can be added later through `ActorCard` once authoring supports their independent fields.
- `GameCard` has no `title` override. For non-counter legacy titles, preserve the attribute and show it as an editor-owned caption outside the standard card face. Never silently overwrite package text.
- Package scene cards take title/description/image props, not a catalog slug. `EncounterCard` and `QuestCard` must not be guessed from the card catalog. Keep existing reference content intact and explicitly report unsupported embeds; adding a scene registry is a separate feature.
- Do not execute MDX expressions, imports, JSX spreads or arbitrary props. Unsupported attributes stay recoverable in Source mode. Preserve multiple adjacent cards and the display-only-line authoring rule.
- Missing package artwork is an installation diagnostic, distinct from an unknown slug and distinct from an intentionally missing adventure illustration.

## Task 1: Audit package compatibility and lock the release requirements

**Create:** `docs/mighty-decks-migration.md`, `scripts/audit-mighty-decks.mjs`.

**Modify:** root `package.json`, `pnpm-lock.yaml`.

1. Add the exact inspected package as a root tooling dependency: `pnpm add -w -E @mighty-decks/components@0.1.0`. Recheck the release before execution; if a corrected version is required, use its exact version consistently throughout the workspace.
2. Write a read-only audit using the public catalog. Inventory encounter types, slugs, modifier slugs, relative reference links and local card artwork; compare family-qualified keys and data fields in the five old CSVs. Check collisions explicitly instead of taking the first matching slug.
3. Record package version, content version, catalog coverage, removed/changed rules fields, missing references and asset ownership in `docs/mighty-decks-migration.md`. Keep this a report, not a second editable catalog.
4. Verify availability and contents of the matching official runtime-art archive and record URL plus SHA-256. If unavailable, record the exact dependency blocker. Catalog/adapter development can proceed, but visual acceptance and deletion of replacements cannot.
5. Run `node scripts/audit-mighty-decks.mjs`. Expect the eight known missing encounter keys to be reported, plus any additional findings from the wider inventory. Give the script a strict mode for later upgrade/regression checks; missing keys must never be silently accepted as valid catalog entries.

**Gate:** Do not retire actor references until the loss of actor mechanics is resolved. Upstream publishing is an external dependency of this plan, not authorization to modify another repository.

## Task 2: Prepare and serve versioned package resources

**Create:** `scripts/prepare-mighty-decks.mjs`, `scripts/mighty-decks-release.json`, `apps/server/test/packageResources.test.ts`.

**Modify:** root `package.json`, `.gitignore`, `apps/server/src/app.ts`, `apps/web/vite.config.ts`.

1. Add a `cards:prepare` command. Run the package CLI into ignored `apps/web/public/`, overlay the verified runtime archive into `apps/web/public/mighty-decks/`, and copy available license/notice texts into that same generated resource tree. Generated resources are build artifacts, not hand-maintained source assets.
2. Store exact version, archive URL and verified digest in `scripts/mighty-decks-release.json`; do not put placeholder digests into a working preparation path. Cache the archive for subsequent offline preparation. Validate archive paths and completeness before extraction; a failed download must leave the last valid output intact.
3. Check manifest/content version and required resource paths, including backgrounds, family icons and composition overlays, not just `CatalogCard.artworkPath`. Fail preparation clearly on absent or mismatched resources. Make preparation repeatable and remove stale files only within its owned generated directory after verifying its absolute path.
4. Add preparation to normal dev/build workflows. Do not fetch assets from the browser or regenerate cards from a sibling source repository. Initial dependency/resource acquisition requires connectivity; subsequent runtime must be loopback-only.
5. Serve a consistent `/mighty-decks/` prefix in development and production, and pass `assetBaseUrl="/mighty-decks/assets"` explicitly. Fastify serves the generated public directory in development and the copied dist resources in production; Vite proxies this prefix. Resolve these directories from the editor installation, independently of `ADVENTURE_ROOT` and the launch directory.
6. Fix the related UI dist resolution so a production server using a temporary `ADVENTURE_ROOT` still loads `/` and `/ui/`. Keep adventure media on its existing contained `/assets/` and `/api/assets` routes.
7. Add API/resource tests using a temporary adventure root with no `reference/mighty-decks/` directory. Verify representative artwork, fonts, guides and CSV resources return real content with correct media types; traversal and missing resources must not return the UI HTML with status 200.

**Verify:** `pnpm cards:prepare`, repeat it using the populated cache, then `pnpm --filter @exiles/server test`. An unavailable official archive should produce a precise preparation failure, not a successful build with blank cards.

## Task 3: Replace the CSV-backed catalog with package data

**Modify:** `apps/server/package.json`, `apps/server/src/cards/loadCatalog.ts`, `apps/server/src/app.ts`, `spec/src/cards.ts`, `apps/web/src/api.ts`, `apps/server/test/cardCatalog.test.ts`, `pnpm-lock.yaml`.

**Delete after tests pass:** `apps/server/src/cards/counterIcons.ts`.

1. Add the same exact package version to the server. Extend the API record with canonical `id`, `family`, `locale` and useful package presentation fields; return `contentVersion` and diagnostics alongside records. Keep legacy `type` only as a derived editor compatibility field.
2. Map `cardCatalog` into the API contract without rewriting text, deriving slugs, changing case or reading adventure-local CSVs. Derive base/modifier/role eligibility from package family. Cache immutable catalog data rather than rereading it per request.
3. Use `(family, slug)` / package `id` as identity. Fix the existing lowercased duplicate detection so distinct valid case-sensitive keys are not conflated.
4. Replace the current CSV fixture test with tests for package identity/content, family distinctions, counter coverage and independence from the adventure root. Add a poisoned legacy CSV fixture proving it cannot override package data.
5. Update client typing with the new shared contract, adding an explicit `@exiles/spec` web dependency if used. Remove `csv-parse` from the server only once no runtime consumer remains; any temporary audit parser dependency must be explicit in root tooling.

**Verify:** `pnpm typecheck`, `pnpm --filter @exiles/server test`. `/api/cards` works with no local reference CSVs and identifies the expected content version.

## Task 4: Render real cards in both editor modes

**Create:** `apps/web/src/MightyDecksCard.tsx`, `apps/web/src/CardErrorBoundary.tsx`, `apps/web/src/cardReference.ts`, `apps/web/test/cardReference.test.ts`.

**Modify:** `apps/web/package.json`, `apps/web/src/cards.tsx`, `apps/web/src/EncounterEditor.tsx`, `apps/web/src/main.tsx`, `apps/web/src/styles.css`, `pnpm-lock.yaml`.

1. Add the exact package dependency to web. Add a focused Node/tsx unit-test command for the pure reference resolver; use the existing browser suite for React/MDXEditor behavior.
2. Test each mapping in the adapter table before implementing it: standalone modifiers, base-plus-modifier assets, actor role/special distinction, invalid compositions, case-sensitive stunts, titled stateless counters and unknown slugs.
3. Implement a discriminated resolution result. Validate references before mounting components: package `GameCard` throws on an unknown key, while some dedicated components fall back silently. Wrap each card in its own error boundary so one bad card cannot replace the whole document.
4. Replace `CardDisplay` and the handcrafted counter/asset rendering branches with `MightyDecksCard`. Keep authoring controls outside `contentEditable={false}` card faces and retain the existing safe attribute parser.
5. Import package CSS once. Scope editor CSS to wrappers and controls; remove the `.game-card` face styles. Preserve the package's aspect ratio, typography, SVG internals and own style boundary. Use stable editor-owned `data-*` selectors for tests rather than package-generated CSS class names.
6. Verify MDXEditor node structure with package block/SVG markup. Use a flow/block descriptor or row integration if the current `kind: "text"` produces invalid nesting; preserve adjacent display-only cards and semantic Markdown round trips. Do not perform a corpus-wide rewrite to fix a view concern.
7. Add package-image failure diagnostics that cover SVG `<image href>` requests; the current `HTMLImageElement` error handler only covers ordinary images. Keep intentional adventure image placeholders behaving as before.

**Verify:** `pnpm --filter @exiles/web test`, `pnpm typecheck`, `pnpm build`. Known cards mount through package components; errors remain local and Source mode retains original attributes.

## Task 5: Make insertion and property editing family-aware

**Modify:** `apps/web/src/App.tsx`, `apps/web/src/cards.tsx`, `apps/web/src/api.ts`, `apps/web/src/EncounterEditor.tsx`.

**Create:** `apps/web/e2e/card-editing.spec.ts`.

1. Populate insertion choices from package IDs and distinguish actor layers, asset bases and asset modifiers. Continue serializing the canonical legacy embed syntax.
2. Restrict asset `modifierSlug` choices to `asset-modifier`; never show bases as modifiers. Keep standalone modifier cards selectable.
3. Derive counter choices from the package. Retain the existing optional counter title without adding a live counter tracker.
4. Preserve unknown current values visibly in selectors. Changing type or slug must either retain compatible fields or explain the invalid combination before save; do not silently drop unrelated/unsupported attributes.
5. Surface catalog diagnostics separately from API availability errors. Include the package content version in a small reference/about surface for troubleshooting upgrades.
6. In a temporary fixture workspace, test insert, property edit, source round trip, save, reload and undo. Check modifier/title attributes and surrounding prose/frontmatter remain intact. Merely entering Run/Edit must not mark a document dirty.

**Verify:** Run the focused card-editing browser test against isolated fixture servers, then existing save-conflict, dirty-navigation and save-race coverage.

## Task 6: Migrate references and retire proven duplicates

**Create:** `docs/mighty-decks-components.md`, `reference/mighty-decks/README.md`.

**Modify:** `AGENTS.md`, `encounters/AGENTS.md`, `docs/local-editor.md`, `docs/local-editor-reuse.md`, `README.md`, `encounters/example-large.md` (two obsolete CSV links only).

**Removal candidates, gated by audit:** `reference/mighty-decks/{outcomes-en,effects-en,stunts-en,actor-cards,asset-cards}.csv` and the two packaged rules-guide duplicates.

1. Write one maintained integration guide containing package/version authority, preparation commands, public import paths, family-to-embed mapping, generated guide/CSV locations and upgrade procedure. Explain that generated copies are disposable and not editable source.
2. Point authoring instructions and the two direct encounter CSV links to that guide's relevant sections. Link to the prepared browser resources for local use and the upstream package/release documentation for provenance; avoid treating `node_modules` paths as portable repository links.
3. Replace the two identical rules Markdown copies with short forwarding documents at their old paths, or remove them once all inbound links are updated. Forwarders contain no copied rule text. Explain the difference between package rules, the fast-session profile and adventure-specific overrides.
4. Delete only the standard CSVs whose information is covered by the accepted package release. The actor CSV cannot disappear while its required mechanics are missing upstream. If that gate remains unresolved, label the migration partial and retain it as a clearly marked legacy reference, never as a runtime fallback.
5. Inventory images by actual use and provenance before deleting anything. `assets/stunts/`, `assets/assets/`, character portraits, scenes, maps and music include adventure-owned material; directory names do not prove that they duplicate standard package assets. Preserve project-specific assets unless a verified package replacement exists and all references are deliberately migrated.
6. Leave `reference/scripts/*.mdx` and `reference/scripts/exiles-components.ts` as historical reference material. Do not evaluate/import them as a hidden custom-card catalog. Link their status from the integration guide.
7. Record package and artwork provenance plus attribution in `docs/local-editor-reuse.md`, replacing the now-obsolete claim that runtime cards use only local CSS/CSVs. No changes to `D:/projects/mighty-decks-ai-storyteller` are needed.

**Verify:** Run the read-only audit again; search for each retired path and resolve active broken references. Keep historical plans as historical records. Check that encounters, glossary terms and adventure mechanics have not changed incidentally.

## Task 7: Verify fidelity, offline behavior and upgrade safety

**Create:** `apps/web/e2e/package-cards.spec.ts`, `apps/web/e2e/fixtures/package-cards.md`, and an isolated production Playwright configuration.

**Modify:** `apps/web/playwright.config.ts`, `apps/web/e2e/editor.spec.ts`, `apps/web/e2e/local-only.spec.ts`, `apps/web/e2e/narrow-layout.spec.ts`, `apps/web/e2e/corpus-read.spec.ts` and any remaining `.game-card` selectors.

1. Run browser write tests against newly created temporary adventure roots and dedicated ports; disable reuse of an existing user server for those tests. Fixtures must not need local CSVs. Production tests launch the built server against the same isolated kind of workspace.
2. Cover every card family, an asset composition, title-only counter, transparent actor layer, standalone modifier, long text, adjacent card rows, unknown slug and missing package resource. Check Run and Edit at desktop and narrow widths.
3. Compare adapter screenshots with direct package-component renders at the same dimensions, props and viewport. Wait for `document.fonts.ready`, successful SVG artwork requests and layout stabilization. Inspect initial baselines rather than blindly accepting them. Full layout must retain readable effects/requirements without editor CSS interference.
4. Confirm card backgrounds, icons, art and fonts load in both Vite and built Fastify modes. Fail on missing package resources and unexpected external browser requests; distinguish these from intentional adventure image placeholders.
5. Round-trip Markdown with counters, modifiers, mixed-case slugs, unknown attributes and adjacent cards. Verify frontmatter, opening image paths and unknown embeds remain recoverable; retain save-conflict/race protections.
6. Read the real encounter corpus without saving. Match the known unresolved-reference baseline and report new failures. Keep the baseline as diagnostics, not invented package definitions.
7. Run the complete relevant checks once the focused tests pass:

   ```powershell
   pnpm cards:prepare
   pnpm typecheck
   pnpm test
   pnpm build
   pnpm --filter @exiles/web test:e2e
   pnpm --filter @exiles/web exec playwright test --config playwright.production.config.ts
   node scripts/audit-mighty-decks.mjs
   git diff --check
   ```

8. Record verified versions, remaining upstream/content gaps and screenshots in the migration report. For future upgrades, update dependency pins and archive digest together, rerun catalog diff and visual checks, and regenerate disposable resources. Roll back through those pins/resources, not by reintroducing a second card database.

## Completion criteria

- Both modes use package React components with official version-matched artwork and fonts, with no local recreation of standard card faces or rules.
- Catalog, selection lists and validation use package family-qualified IDs; the editor works without local CSV catalogs.
- Runtime needs no external network requests; development and production serve resources correctly with an external/temporary `ADVENTURE_ROOT`.
- Existing Markdown remains valid, editable and safe; counter values are not invented and invalid cards cannot take down the document.
- Standard references resolve to package resources. Missing actor mechanics are resolved before declaring full reference replacement; any remaining custom-slug gaps are explicitly documented as unresolved.
- Duplicate data/assets are retired only after coverage and inbound-reference checks. Adventure-owned content and historical MDX are preserved.
- Unit/API/browser checks pass on temporary write fixtures; representative direct-component visual comparisons are reviewed.

If the official artwork or required actor data remains unavailable, report those gates as incomplete. A working adapter with blank artwork or missing rules does not satisfy the full migration goal.
