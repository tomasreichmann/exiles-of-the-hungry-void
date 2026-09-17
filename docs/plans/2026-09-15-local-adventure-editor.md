# Local Adventure Editor Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Run a local browser application that lists encounters on the left and lets the Storyteller read or edit their Markdown in the center, with Mighty Decks cards rendered within the document.

**Architecture:** A Vite React frontend talks to a small Fastify file server on the loopback interface. Existing encounter Markdown, reference CSV catalogs, and images remain the source of truth. Adapt the storyteller's MDXEditor and card presentation code into this repository, with local catalog resolution and no runtime dependency on the storyteller checkout.

**Tech Stack:** pnpm workspace; React 18, TypeScript, Vite, Tailwind 3, MDXEditor 3; Node.js, Fastify 5, Zod, `yaml`, `csv-parse`; Node test runner through `tsx` and focused Playwright browser tests. Resolve compatible versions against the storyteller lockfile during setup and commit this project's own lockfile.

---

## Scope and working agreements

This plan assumes the first version means browsing, reading, and editing encounters at the table. Persistent counters, shuttle resources, and session notes are a later extension; that scope preference was not explicitly answered during brainstorming.

Implement in the current working copy. Do not create a worktree, change `D:/projects/mighty-decks-ai-storyteller`, import adventure content into its CLI, or modify adventure prose to accommodate the application. Preserve unrelated changes. Planning creates only this document; implementation tasks below describe future work.

### Included

- Searchable encounter list with title, size, and duration.
- An additional reference group for Markdown under `encounters/` without encounter metadata, including `exiles-adventure-flow.md`.
- Edit, Run, and Source modes; explicit Save and Ctrl+S.
- Rich text headings, lists, quotes, tables, links, images, code, and rendered `GameCard` embeds.
- Card insertion and editing of supported properties through a small picker/popover.
- Read-only encounter metadata above the editor; edit YAML through Source mode initially.
- Heading navigation, relative encounter links, local images, and intentional missing-image placeholders.
- Source recovery, unsaved-change protection, and detection of stale saves.
- Fully local operation after dependency/font installation.

### Deferred

Live play state, player-facing screens, automated rules, encounter creation/deletion/renaming, custom card authoring, glossary editing, drag-and-drop image upload, AI features, multiplayer, cloud services, Electron, PWA installation, automatic Git operations, and a shared package extracted from the storyteller repo.

Run mode is a Storyteller reading view. It retains all notes. The `## Introduction` boundary does not make everything following it safe for a player screen: later sections also contain secrets.

## Repository findings and reuse boundary

Read [the root guide](../../AGENTS.md) and [encounter authoring rules](../../encounters/AGENTS.md) before implementation. The repository has no application scaffold or `.gitignore` as of planning.

The inspected storyteller checkout was at `1e50907`. Paths below are relative to `D:/projects/mighty-decks-ai-storyteller`; treat them as read-only references and record the actual source revision when copying.

| Reference | Reuse | Local adaptation |
| --- | --- | --- |
| `apps/web/package.json`, `apps/server/package.json` | Stack and compatible dependencies | Small independent workspace with `@exiles/*` package names |
| `apps/web/src/components/adventure-module/AdventureModuleMarkdownField.tsx` | Editor setup, toolbar, source switching | Remove AI workflows, module state, length limits, and campaign routing; add tables and code support |
| `apps/web/src/components/adventure-module/GameCardJsxEditor.tsx` | Custom JSX editing and selection pattern | Local catalog lookup; support `title`; no authoring provider |
| `apps/web/src/components/adventure-module/GameCardView.tsx` | Card presentation mapping | Accept plain local card data; do not import module record types |
| `apps/web/src/components/cards/LayeredCard.tsx`, `ActorCard.tsx`, `ActorCardTextWithIcons.tsx`, `AssetCard.tsx`, `CounterCard.tsx` | Presentation primitives | Replace catalog imports with local data props; hide counter controls and uninitialized values |
| `apps/web/src/lib/gameCardInlineFlowPlugin.ts`, `gameCardFlowImport.ts`, `InlineGameCardNode.tsx` | Handling standalone cards and same-line rows | Inspect together; copy only necessary behavior and remove campaign dependencies |
| `apps/web/src/lib/gameCardMarkdown.ts` | Embed serialization conventions | Preserve title, modifier, unknown attributes, and original slugs; omit legacy conversion machinery |
| `apps/web/tailwind.config.ts`, `apps/web/src/styles.css`, `apps/web/src/utils/cn.ts` | Card color/font tokens and utility | Copy only required tokens; replace the Google Fonts import with bundled fonts |
| `apps/web/public/` | Existing card artwork, overlays, icons, backgrounds | Copy only referenced files into the web app, with provenance; do not generate new art |

### Content differences that must remain explicit

- The local five CSV files under `reference/mighty-decks/` supply rules text. The storyteller bundles some different descriptions and slugs. Do not overwrite local rules with its catalog data.
- Outcome CSV uses `special`; storyteller presentation uses `special-action`. Keep `special` as the document/catalog key and map presentation styling explicitly.
- Standard Actor embeds can reference tactical roles or modifiers directly, rather than module actor records. Render the selected layer faithfully without inventing a base actor.
- Counter `slug` selects an icon and optional `title` sets its label. Values and limits live in surrounding prose; show no fabricated `0/6` value.
- Existing examples include noncanonical counter slugs such as `void-pressure`, custom asset references such as `recorded-void-pattern`, and an Asset modifier used alone. Preserve them as unresolved cards with readable diagnostics. Catalog cleanup is not part of this feature.
- Current encounter content uses `GameCard`. Preserve future/unknown JSX, including `EncounterCard` and `QuestCard`, as unresolved embeds or through Source recovery; do not build absent entity systems for MVP.

## UI and data flow

```text
Encounter list                 Document
Search                         Title                 Run | Edit | Source
Title / size / duration        Metadata (collapsed)   Save / Unsaved
                               Heading jump menu
Encounter links                Formatted text
                               Rendered cards in display-only rows
Reference documents            Local image or missing-image placeholder
```

Default to Run mode for use at the table. Keep the selected document in the URL query string and remember its scroll position in memory while switching. On narrower windows collapse the sidebar behind an accessible toggle. No permanent right pane is needed.

```mermaid
flowchart LR
    UI[Encounter list and editor] --> API[Loopback Fastify API]
    API --> MD[encounters/*.md]
    API --> CSV[reference/mighty-decks/*.csv]
    API --> IMG[assets/]
    CSV --> Cards[Local catalog adapters]
    Cards --> UI
    UI --> Save[Save complete source with base version]
    Save --> API
```

### Small API contract

Declare runtime schemas and inferred types in `spec/src/editor.ts` and catalog schemas in `spec/src/cards.ts`.

```ts
type DocumentSummary = {
  id: string; // Filename stem, validated by the server; never an arbitrary path.
  title: string;
  kind: "encounter" | "reference";
  size?: "S" | "M" | "L";
  duration?: string;
  diagnostics: string[];
};

type LoadedDocument = {
  summary: DocumentSummary;
  source: string; // Complete UTF-8 document, including frontmatter.
  version: string; // SHA-256 of the bytes read from disk.
};

type SaveDocument = {
  source: string;
  expectedVersion: string;
};
```

| Route | Behavior |
| --- | --- |
| `GET /api/documents` | Scan direct `encounters/*.md`, excluding `AGENTS.md`; malformed metadata gets a diagnostic and filename fallback |
| `GET /api/documents/:id` | Return original source, summary, and version |
| `PUT /api/documents/:id` | Validate request, compare version, atomically replace existing file, return updated document |
| `GET /api/cards` | Read and normalize the five reference CSVs and counter icon definitions |
| `GET /api/assets?path=assets/...` | Serve an existing repository asset with its media type |

Return structured errors: `400` invalid request, `404` missing file, `409` stale document, `500` failed disk write. Loading broken YAML must still return the original source so it can be repaired. Saving intentionally invalid source is allowed with diagnostics; the server is a file editor, not an adventure validator.

Constrain file resolution to the configured repository: validate document IDs, resolve real paths, and reject traversal, absolute-path inputs, and symlink/junction escapes. Only existing encounter documents are writable. Use the same containment checks for assets. Bind Vite and Fastify to `127.0.0.1`, validate the expected Host/Origin, require JSON for writes, and use a Vite proxy instead of permissive CORS.

### Markdown preservation contract

- Keep a complete source draft as canonical client state. A document codec splits out frontmatter and body without reserializing YAML.
- Feed only the body into MDXEditor. The metadata summary is read-only in MVP. Source mode edits the full draft through a simple accessible monospace textarea.
- Preserve frontmatter bytes, BOM, and existing newline convention during body edits. A no-op open/close must not write or mark the document dirty.
- Rich text saves may normalize body whitespace or equivalent Markdown syntax. Preserve meaning, code, link destinations, image alt prompts, card attributes/order, and display-only card rows.
- Keep original image/link paths in editor data. Transform only rendered URLs to the asset endpoint.
- Opening an unknown construct must not silently discard it. Use a preserved JSX node where possible; otherwise show Source recovery before rich editing can replace source.
- MDX is parsed as document data. Do not evaluate JavaScript expressions, imports, or arbitrary components.

## Implementation tasks

Implement sequentially. For behavior that can lose content or misrender cards, add the specified focused test, run it to observe the intended failure, implement the behavior, then rerun it. Do not add tests for static styling or tests that only assert implementation details. Optional commits should contain only completed task files; never stage unrelated work with `git add .`.

### Task 1: Scaffold the smallest runnable workspace

**Create:** `package.json`, `pnpm-workspace.yaml`, `pnpm-lock.yaml`, `.gitignore`, `tsconfig.base.json`; `spec/package.json`, `spec/tsconfig.json`, `spec/src/index.ts`; `apps/web/package.json`, `apps/web/tsconfig.json`, `apps/web/vite.config.ts`, `apps/web/tailwind.config.ts`, `apps/web/postcss.config.cjs`, `apps/web/index.html`, `apps/web/src/main.tsx`, `apps/web/src/App.tsx`, `apps/web/src/styles.css`; `apps/server/package.json`, `apps/server/tsconfig.json`, `apps/server/src/app.ts`, `apps/server/src/index.ts`, `apps/server/src/config.ts`.

1. Use workspace packages `@exiles/spec`, `@exiles/web`, and `@exiles/server`. Keep strict TypeScript; compile spec first and use valid Node ESM imports.
2. Add root commands `dev`, `build`, `start`, `typecheck`, and `test`. Run server development with `tsx watch`; production runs compiled server JavaScript and serves the built frontend.
3. Make the repository root resolve from the server module location in both source and compiled execution, with an `ADVENTURE_ROOT` override for isolated tests. Default ports: web `5173`, API `3001`; allow `PORT` for the API and test overrides.
4. Add `.gitignore` entries for `node_modules/`, app/spec `dist/`, test reports, and temporary application outputs. Do not ignore source adventure content or assets.
5. Run `pnpm install`, `pnpm typecheck`, `pnpm build`, then `pnpm dev`. Expected: both processes start on loopback, the app shell loads, and the browser calls the API through the proxy.

### Task 2: Define document contracts and preserve source boundaries

**Create:** `spec/src/editor.ts`, `spec/src/documentCodec.ts`, `spec/test/documentCodec.test.ts`.

**Modify:** `spec/src/index.ts`, `spec/package.json`.

1. Add Zod request/response schemas for the contract above. Define small pure functions `splitDocument(source)` and `replaceDocumentBody(source, body)`; use `yaml` to read metadata only.
2. Test YAML comments, field order, optional keys, LF/CRLF, a UTF-8 BOM, a missing trailing newline, a document without YAML, and malformed YAML. An unchanged body must return the exact original string.
3. Implement metadata extraction with filename/title fallback and diagnostics; avoid treating an ordinary thematic break as valid YAML without a closing delimiter.
4. Run `pnpm --filter @exiles/spec exec tsx --test test/documentCodec.test.ts`. Expected: all preservation cases pass and invalid metadata retains recoverable source.

### Task 3: Implement local document reads, writes, and assets

**Create:** `apps/server/src/files/documentStore.ts`, `apps/server/src/files/containedPath.ts`, `apps/server/src/routes/documents.ts`, `apps/server/src/routes/assets.ts`, `apps/server/test/documentStore.test.ts`, `apps/server/test/documentsApi.test.ts`.

**Modify:** `apps/server/src/app.ts`, `apps/server/src/config.ts`.

1. Use temporary fixture directories for all write tests. Test listing/exclusion rules, malformed metadata, same-title files with distinct IDs, Unicode source, missing files, path escapes, stale saves, and failed replacement.
2. Add per-document serialization for saves within this server. Compute the current hash immediately before replacement and compare it with `expectedVersion`.
3. Write to a unique temporary file in the target directory, flush and close it, then rename over the target. On failure retain the original and return an error; never delete the target as a Windows workaround. Verify replacement behavior on Windows.
4. Test two simultaneous API saves from the same version: exactly one succeeds and the other returns `409`. This protects app saves and detects prior external edits; ordinary filesystem checks cannot guarantee exclusion of an unrelated editor writing at the exact same instant.
5. Implement media delivery and MIME types for existing assets, without exposing the whole repo through a static directory mount.
6. Run `pnpm --filter @exiles/server exec tsx --test test/documentStore.test.ts test/documentsApi.test.ts`. Expected: all tests pass; a failed or stale save preserves existing bytes.

### Task 4: Build local card catalog adapters

**Create:** `spec/src/cards.ts`, `apps/server/src/cards/loadCatalog.ts`, `apps/server/src/cards/counterIcons.ts`, `apps/server/src/routes/cards.ts`, `apps/server/test/cardCatalog.test.ts`, `apps/web/src/cards/resolveCard.ts`, `apps/web/test/resolveCard.test.ts`.

**Modify:** `spec/src/index.ts`, `apps/server/src/app.ts`.

1. Parse the existing CSVs with `csv-parse`; handle quoted commas/newlines and JSON-valued Actor fields. Do not split CSV by commas or copy alternate storyteller rules text.
2. Normalize data to local discriminated unions for Outcome, Effect, Stunt, Actor layer, Counter icon, and Asset base/modifier records. Use an explicit unresolved variant containing the original embed attributes.
3. Preserve exact catalog keys, including camel-case Stunts and `special`. Treat duplicate/invalid catalog rows as diagnostics rather than silently selecting a record.
4. Add counter definitions from the allowed list in `encounters/AGENTS.md`; use the storyteller only for icon filenames. A titled Counter selects its icon by slug and displays its supplied title.
5. Test a Stunt, an Outcome, Effect text separators, an Actor role and modifier, a base-plus-modifier Asset, a titled Counter, and unresolved examples from `example-medium.md` and `patchwork-yard.md`. Keep literal `<BR>`/rule separators as supported text formatting, without injecting raw HTML.
6. Run `pnpm --filter @exiles/server exec tsx --test test/cardCatalog.test.ts` and `pnpm --filter @exiles/web exec tsx --test test/resolveCard.test.ts`. Expected: local wording and keys survive; unresolved records preserve their original attributes.

### Task 5: Adapt card presentation and bundle its assets

**Create:** `apps/web/src/cards/GameCardView.tsx`, `LayeredCard.tsx`, `ActorCard.tsx`, `ActorCardTextWithIcons.tsx`, `AssetCard.tsx`, `CounterCard.tsx`, `UnresolvedCard.tsx`, `cardArtwork.ts`; `apps/web/src/utils/cn.ts`; `apps/web/public/cards/`; `docs/local-editor-reuse.md`.

**Modify:** `apps/web/src/styles.css`, `apps/web/tailwind.config.ts`, `apps/web/package.json`.

1. Adapt the presentation primitives listed in the reuse table to consume normalized local records. Avoid importing `AuthoringProvider`, campaign types, or `@mighty-decks/spec`.
2. Support standalone Actor modifier cards. Counter presentation shows label/icon without increment buttons or invented values. An unresolved card shows its type/slug and retains nearby prose.
3. Copy the exact existing artwork dependencies needed by the local catalogs, card frames, and text icons to `public/cards/`, preserving nested directories. Centralize mapping from original catalog URIs to `/cards/...`; never rewrite those URIs into adventure Markdown.
4. Record copied source files, artwork paths, revision, retained notices, and adaptations in `docs/local-editor-reuse.md`. Missing art gets a placeholder rather than a generated substitute.
5. Replace remote font loading with bundled font packages/files for the card fonts, preserving notices. Carry over only needed Tailwind tokens and helpers.
6. Run `pnpm typecheck` and `pnpm build`. Inspect representative cards in the app: long Stunt text, Actor icon rows, titled Counter, combined Asset, and unresolved card. Expected: legible storyteller-style presentation without campaign state or external requests.

### Task 6: Prove Markdown editing and card round trips

**Create:** `apps/web/src/editor/EncounterEditor.tsx`, `editorPlugins.tsx`, `GameCardEditor.tsx`, `cardRowPlugin.ts`, `cardMarkdown.ts`, `EditorErrorFallback.tsx`, `documentImages.ts`; `apps/web/playwright.config.ts`, `apps/web/e2e/editor-roundtrip.spec.ts`, `apps/web/e2e/support/fixtureWorkspace.ts`.

**Modify:** `apps/web/package.json`, root `package.json`, `apps/web/src/App.tsx`.

1. Add MDXEditor headings, lists, quote, table, link, image, thematic-break, inline/fenced-code, Markdown-shortcut, toolbar, and JSX support. Include `title` in the GameCard descriptor; preserve all unedited attributes.
2. Adapt the storyteller card-row import/export behavior as needed. Account for its custom `InlineGameCardNode` dependencies; do not paste the flow plugin alone. Standalone cards must remain separate from prose and multiple cards must retain their order within a display-only row.
3. Build an isolated browser test workspace from copies of `the-damaged-relay.md`, `example-small.md`, `example-medium.md`, `example-large.md`, `dead-mans-cargo.md`, and `patchwork-yard.md`, plus their catalogs and selected images. Never point browser write tests at the real adventure files.
4. Test editing one sentence beside a card, then serializing and reopening. Assert preserved frontmatter, table content, card types/slugs/title/modifier/unknown attributes, relative image targets, full alt text, and surrounding prose. Include same-line card rows and code samples that contain apparent embeds.
5. Test initial editor normalization: mounting must not dirty or save a file. Parse errors and unsupported constructs retain complete source and offer recovery rather than an empty editor that can overwrite it.
6. Configure `pnpm test:e2e` to run Playwright with an isolated server and frontend. Run `pnpm --filter @exiles/web exec playwright test e2e/editor-roundtrip.spec.ts`. Expected: all preservation cases pass on Windows.

**Milestone A:** Load The Damaged Relay from the fixture workspace, render cards/image/table, edit a sentence, save through the real API, and reopen. Confirm disk content and Git-style diff are reasonable. Resolve any data-loss issue before polishing the shell.

### Task 7: Add browsing, mode switching, and save-state handling

**Create:** `apps/web/src/api/editorApi.ts`, `apps/web/src/hooks/useDocument.ts`, `apps/web/src/components/EncounterSidebar.tsx`, `DocumentToolbar.tsx`, `EncounterMetadata.tsx`, `SourceEditor.tsx`, `SaveConflictDialog.tsx`; `apps/web/e2e/document-workflow.spec.ts`.

**Modify:** `apps/web/src/App.tsx`, `apps/web/src/editor/EncounterEditor.tsx`.

1. Add typed helpers `listDocuments`, `loadDocument`, `saveDocument`, and `loadCards`; validate boundary responses. Render the searchable sidebar and a separate reference group, excluding authoring instructions.
2. Maintain one complete draft, loaded version, and explicit loading/clean/dirty/saving/conflict/error states. Cancel or ignore stale loads when users switch quickly between documents.
3. Implement Run, Edit, and full-document Source modes. Flush the current rich editor into the draft before switching; retain changes across all modes. In Run use the same renderer with editing disabled.
4. Save only on explicit action. Capture the source/version being saved; if typing continues during the request, mark only the saved snapshot clean and retain newer edits as dirty. Refresh title/metadata in the sidebar after saving.
5. Before navigating away from a dirty document offer Save, Discard, or Cancel, and use the browser unload warning when closing the page. Errors leave the draft intact.
6. On conflict show the disk version alongside the draft with Copy draft and Reload disk actions. Do not automatically overwrite, merge, or retry against a newer version. Recheck on window focus; reload clean documents and warn for dirty ones.
7. Run `pnpm --filter @exiles/web exec playwright test e2e/document-workflow.spec.ts`. Expected: edits survive mode changes, pending saves, errors, rapid selection, and conflict recovery; explicit discard is the only path that discards a draft.

### Task 8: Add card insertion and table-use navigation

**Create:** `apps/web/src/editor/CardPicker.tsx`, `CardProperties.tsx`, `HeadingNavigation.tsx`, `DocumentImage.tsx`; `apps/web/e2e/table-use.spec.ts`.

**Modify:** `apps/web/src/editor/EncounterEditor.tsx`, `GameCardEditor.tsx`, `documentImages.ts`, `apps/web/src/App.tsx`, `apps/web/src/styles.css`.

1. Add a searchable card picker by type. Insert only known choices into a new display-only row; never inject a full card into the middle of a sentence or table cell.
2. Allow selected-card type/slug changes and applicable title/modifier edits through a keyboard-accessible popover. Use AST attribute values and correct escaping, not raw unescaped JSX interpolation. Preserve unrelated properties.
3. Add a heading jump menu including Introduction and Resolution. Handle duplicate headings with stable per-document anchors. Keep scroll position when moving between documents.
4. Resolve relative Markdown links to another indexed encounter through the same dirty-navigation guard. Keep external links explicit and do not fetch remote images automatically in this local-only application.
5. Render missing images as compact placeholders with the target filename and expandable full alt prompt. Image editing/insertion initially accepts a relative path and alt text; it does not upload or generate files.
6. Add visible focus states, accessible names, sidebar collapse, readable prose width, and card rows that wrap within the available document width.
7. Run `pnpm --filter @exiles/web exec playwright test e2e/table-use.spec.ts`. Expected: keyboard insertion/property editing, links, heading jumps, placeholders, and narrow-window navigation work without altering source paths.

### Task 9: Verify the actual corpus, offline operation, and startup

**Create:** `apps/web/e2e/corpus-read.spec.ts`, `apps/web/e2e/local-only.spec.ts`.

**Modify:** root `package.json`, `apps/server/src/app.ts`, `apps/server/src/index.ts`, `apps/web/playwright.config.ts` as required for final startup.

1. Read every current encounter/reference Markdown file. Assert each is displayed or has explicit recoverable source diagnostics; it must never appear as silently empty content. Record unresolved card references without rewriting them.
2. On temporary copies, run browser round trips for representative syntax and compare document structure/attributes, not byte-identical formatting of an edited body.
3. Run production build/start from a working directory other than the repository root. Verify root discovery, frontend routes, catalogs, encounter images, and copied card assets.
4. Block and record non-loopback browser requests while leaving loopback available. Verify the editor, fonts, artwork, catalogs, and saves work; do not use blanket browser offline mode, which also blocks the local API.
5. Run `pnpm typecheck`, `pnpm test`, `pnpm build`, and `pnpm test:e2e`. Expected: all commands exit successfully. Inspect the two-pane UI and representative cards at desktop and narrow widths; check console errors and network failures.
6. Verify production with `pnpm start`; expected: one loopback URL with the built UI and API, no requirement to run the storyteller app.

**Milestone B:** Browse, edit, save, reopen, and run existing encounters through one local UI, with no mandatory network service and no content loss in the covered cases.

### Task 10: Document operation and close out

**Create:** `README.md`, `docs/local-editor.md`.

**Modify:** `AGENTS.md`, `docs/local-editor-reuse.md`.

1. Document supported Node/pnpm versions, `pnpm install`, `pnpm dev`, `pnpm build`, `pnpm start`, configured ports/root override, and test commands.
2. Explain Edit/Run/Source, explicit saving, conflict recovery, relative paths, local font/art provenance, intentional missing images, and unresolved card behavior.
3. State preservation limits honestly: body formatting may normalize, arbitrary JSX is not executed, and an external editor writing at exactly the same instant is outside the process-local save lock.
4. Add a concise application-development section to the root guide pointing to these docs and tests, while preserving all adventure-authoring rules.
5. Review `git diff --check` and `git status --short`. Confirm no incidental adventure/source-catalog changes and no changes to the storyteller repository. Summarize validation results and any remaining known limitations.

## Acceptance checklist

- [ ] One documented command launches the UI locally after setup.
- [ ] The left pane lists encounters by metadata and supports search.
- [ ] Existing Markdown is edited directly, with no migration or alternate content database.
- [ ] Cards render in the text using local catalog wording and storyteller-style presentation.
- [ ] Titled counters, asset modifiers, Actor layers, and card rows survive saving.
- [ ] Unknown embeds and missing images remain visible and recoverable.
- [ ] Frontmatter and relative links/image prompts survive body edits.
- [ ] Opening a file without editing produces no write or dirty state.
- [ ] Save failures, stale versions, and navigation do not silently discard drafts.
- [ ] Run mode supports quick reading and heading navigation without editing controls.
- [ ] No external requests are needed during normal use after setup.
- [ ] Automated write tests operate on temporary fixtures; real adventure files stay intact.
- [ ] Build, type checks, focused tests, and browser verification pass on Windows.

## Later extension: persistent play state

If requested, add a separate local session-state file and compact session panel. Define explicit counter identities and initial values first: the icon slug is not a unique counter ID, and the same named Counter may be embedded several times. Keep resource updates and session notes separate from authored Markdown. Follow [canonical game design](../game-design.md) for resource capacities and fail-forward rules; do not infer numeric state by scraping prose in this MVP.

## Documentation references

- [MDXEditor JSX components](https://mdxeditor.dev/editor/docs/jsx): custom editors and inline/block handling.
- [MDXEditor error handling](https://mdxeditor.dev/editor/docs/error-handling): source recovery and unsupported syntax.
- [MDXEditor tables](https://mdxeditor.dev/editor/docs/tables): table plugin.
- [YAML library](https://eemeli.org/yaml/): parsing metadata without requiring source rewriting.
- [CSV Parse](https://csv.js.org/parse/): quoted CSV and structured field parsing.
- [Playwright web servers](https://playwright.dev/docs/test-webserver): isolated browser-test startup.

Use APIs available in the installed, pinned versions; current documentation may describe features newer than the storyteller's dependency range.
