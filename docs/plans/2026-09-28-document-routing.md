# Document Routing Implementation Plan

**Status:** Implemented and locally verified. No live deployment was made.

**Outcome:** Document links create browser history entries, Back and Forward restore the correct document, and clean document URLs work on direct visits and refreshes in development, the built local editor, and Cloudflare.

## Findings and routing decision

Source inspection confirms the reported failure: `apps/web/src/App.tsx` calls `history.replaceState` inside `loadDocumentById`, including ordinary document switches and disk refreshes. It reads `?document=` only during startup and never responds to browser history changes. Its Markdown-link handler also drops destination heading fragments. The player table has a second, independent history implementation in `PlayerTableRoutes.tsx`.

Use one React Router data router, created with `createBrowserRouter`, for the adventure and player tables. Add a pinned release compatible with the existing React 18 and Node requirements; update the web manifest and pnpm lockfile together. No router is currently declared in the web package. Keep the current Vite build and existing document APIs.

Prefer regular paths over hash routing because heading links already use fragments and shared rooms already have stable regular URLs. Supporting clean paths requires explicit document-shell handling in each deployed serving mode; that is part of this change, not a later deployment task. `/ui/` is the production asset base and a compatibility entry point, not the router basename.

React Router supplies [browser routing](https://reactrouter.com/api/data-routers/createBrowserRouter) and [navigation blocking](https://reactrouter.com/api/hooks/useBlocker). Its blocker handles SPA transitions; retain `beforeunload` for reloads and navigation outside the application.

## URL and history contract

| URL or action | Required behavior |
| --- | --- |
| `/documents/:documentId` | Canonical encounter, NPC, or player-reference page, using the existing globally unique document ID. |
| `/documents/:documentId#heading-id` | Load the document, then navigate to the rendered heading. |
| `/` and `/ui/` | Select the existing default document after the catalog loads; replace this entry with its canonical route. Preserve the empty-catalog state. |
| `/?document=:id#heading` and `/ui/?document=:id#heading` | Replace with the canonical document URL, preserving the heading and unrelated query parameters. Never create a redirect loop or an extra Back stop. |
| `/ui/documents/:id` | Compatibility alias, replaced with `/documents/:id`, preserving search and fragment. |
| `/player-table` and `/player-table/rooms/:id` | Preserve existing public URLs and room-ID validation. |
| `/ui/player-table` and its room paths | Preserve existing aliases and normalize with replacement navigation. |
| Unknown document ID | Explicit document-not-found state at the requested URL; do not silently open the first document. |
| Failed document request | Route-specific error with Retry; do not display the previous document as if it belonged to the new URL. |
| Ordinary document or room navigation | Push exactly one entry. Back/Forward consume existing entries without adding or replacing them. |
| Clicking the already active document | No duplicate entry and no draft reset. |
| Save, disk refresh, mode changes, search, stage filters | No URL/history changes. |
| Outline or same-document heading selection | Replace the current fragment through the router, without reloading the document or resetting its draft. Source-mode outline selection remains a textarea operation. |

Normalize supported trailing-slash variants without adding history entries. Encode route segments and fragments through shared helpers; handle malformed encoding without crashing. A canonical document path takes precedence over a stray legacy `document` query parameter; remove that obsolete parameter by replacement.

## Implementation sequence

### 1. Reproduce and capture the broken navigation

- Add a focused Playwright regression: open document A, follow an encounter/NPC link to B, press Back, then Forward. Assert URL, rendered title, and selected navigation entry at each step. Demonstrate the failure before refactoring.
- Include a sidebar navigation case and a destination outside the active stage filter.
- Use a temporary adventure workspace for every test that edits or saves. The default Playwright configuration currently starts Fastify against the repository; do not add save scenarios to that setup. Reuse the temporary-fixture approach in `playwright.npc-library.config.ts` with validated teardown.

### 2. Introduce the application router

**Files:** `apps/web/package.json`, `pnpm-lock.yaml`, `apps/web/src/main.tsx`, a new routing module, and `apps/web/src/playerTable/PlayerTableRoutes.tsx`.

- Define the route tree once outside React render, mount `RouterProvider`, and retain lazy loading of the adventure editor.
- Keep a persistent adventure layout across document routes so stage/search/navigation preferences survive document switches. Derive the requested document ID from route params instead of a separately writable selection state.
- Move alias and legacy-query normalization into a single route-boundary mechanism. Default-document resolution waits for the catalog; an explicitly requested but unknown ID never uses the default.
- Replace `TableLink`, the custom `navigate` function, and synthetic `popstate` events with router links/navigation. Update `RoomLobby`, `RoomTable`, the adventure's Player table link, and Back to adventure. Preserve room remounting by ID, polling cleanup, and existing room URLs returned by the API.
- Provide explicit route error/not-found UI. Keep one owner of browser history; remove application-level direct history mutations.

### 3. Make document loading follow the route

**Files:** `apps/web/src/App.tsx` and focused document-navigation helpers/hooks as needed.

- Separate URL navigation from fetching. Links request a route transition; a route-ID change loads the requested document. `loadDocumentById` must no longer write the URL.
- Retain or strengthen the existing request-generation guard so delayed A/B responses cannot overwrite C after rapid navigation. Invalidate outstanding loads on route changes and unmount, including departures for player tables.
- Track which document owns the displayed source/version. During loading or failure, prevent old content and Save controls from operating under a new document URL. Retry loads the current route only.
- Keep focus-triggered disk reloads on the current route without erasing its heading or adding history. Scope late disk checks and save responses to their original document.
- Preserve explicit save, disk-conflict handling, and the existing protection for edits made during an in-flight save.

### 4. Protect drafts across every navigation path

- Replace the document-ID-only pending-navigation state with `useBlocker` and the existing Save changes / Discard changes / Cancel dialog. Block when a dirty editor would leave its document, including Back, Forward, and transitions to player tables.
- Cancel resets the blocked transition and leaves the original document, draft, and URL intact. Discard proceeds with the original transition. Save proceeds only after a successful save leaves no newer unsaved edits; conflicts and failures keep the draft and dialog available.
- Preserve the transition type: continuing a blocked Back operation must not become a new push. Prevent duplicate confirmation actions while saving and handle repeated Back/Forward attempts coherently.
- Same-document fragment changes do not block or reload. Retain the native unload warning for hard reloads, external navigation, and history entries outside the SPA.

### 5. Route real links and restore headings/scroll

**Files:** `App.tsx`, `DocumentOutline.tsx`, and the relevant rendering integration in `EncounterEditor.tsx`.

- Convert sidebar document buttons into accessible router links while preserving selection styling and compact-navigation behavior.
- Resolve known relative Markdown document links using the existing document catalog and filename-stem rules. Give rendered anchors canonical `href` values, including any fragment, so copy-link, open-in-new-tab, middle-click, and modified clicks work. Intercept only ordinary unmodified in-app clicks.
- Apply URL conversion only to the rendered view. Do not serialize application routes back into Markdown or change stored relative image/document paths. Verify rich-editor link editing and saving preserve authored links.
- Preserve external links, downloads, and unsupported local-file links. Cover encounter-to-NPC, NPC-to-encounter, and player-reference links.
- On document navigation without a fragment, scroll to the top. On a fragment route, wait for the destination's rendered headings before scrolling with the existing sticky-header offset. Missing headings must not fail document loading.
- Restore Back/Forward scroll positions by history entry after asynchronous content renders; use a fragment target when present. Avoid racing router scroll restoration with heading capture or disk refreshes. Retain reduced-motion behavior and do not move focus on passive scrolling.

### 6. Serve deep routes in each runtime

**Files:** `apps/server/src/app.ts`, `scripts/export-cloudflare.mjs`, serving tests, and Worker routing/configuration only where needed.

- **Vite:** verify direct document routes and reloads use its app shell and continue resolving API/resource paths correctly. Keep the distinction between development `/` and built `/ui/` asset bases.
- **Built Fastify:** serve the built HTML for GET/HEAD requests matching `/documents/:id` and `/ui/documents/:id`, including supported trailing slashes. Scope shell handling to UI routes; do not replace API errors or asset 404s with HTML. Verify `/ui/` entry behavior as well as `/`.
- **Cloudflare, static and combined Worker:** emit narrowly scoped `_redirects` rewrites for the document route patterns to `/index.html` with status 200. Include canonical and `/ui/` aliases and trailing-slash handling. Cloudflare supports these [static-asset rewrites](https://developers.cloudflare.com/workers/static-assets/redirects/); verify them using the repository's pinned Wrangler release.
- Keep `not_found_handling: "404-page"`. Do not introduce a global SPA fallback that turns missing JSON, JavaScript, card artwork, or adventure images into successful HTML responses.
- Document routes can pass through `env.ASSETS.fetch`; existing room paths remain Worker-managed. Confirm `run_worker_first` does not bypass the intended document rewrite rules and preserve `/api/rooms` responses, including JSON error responses.
- Test both `wrangler.jsonc` (static-viewer regression mode) and `wrangler.player-table.jsonc` (actual combined deployment). Existing room deep links and `/ui/player-table` aliases must still work.

### 7. Update regression coverage and documentation

- Move ordinary browser tests from `?document=` URLs to canonical document paths. Keep dedicated legacy-link migration tests for both entry points and fragments. Update selectors that currently assert the literal relative Markdown `href`; separately assert saved Markdown remains unchanged.
- Cover A → B → C → Back → Back → Forward, repeated selection, sidebar and body links, rapid loads, loading failures/retry, invalid IDs, encoded fragments, direct reload, and opening a link in a new tab.
- Cover dirty Back/Forward and player-table navigation with Cancel, Discard, successful Save, failed/conflicted Save, and edits made during Save. Assert both draft integrity and final URL/history behavior.
- Exercise clean document routes in Vite, built Fastify, the static Cloudflare viewer, and the combined Worker. Verify HTML MIME type for shell routes, working JS/CSS/artwork, genuine missing-resource 404s, and unchanged room JSON endpoints.
- Update `docs/local-editor.md` with canonical links, legacy compatibility, history behavior, and the targeted deployment rewrites. Preserve unrelated work already present in that file and other modified files.

## Verification and completion

Run focused routing and navigation tests first, then `pnpm typecheck`, `pnpm test`, and `pnpm build`. Run the affected editor browser suites against temporary workspaces where writes are possible. Build the viewer with `pnpm build:cloudflare`, then run `pnpm test:cloudflare`, `pnpm test:e2e:cloudflare`, and `pnpm test:e2e:player-table`. Include an explicit built-Fastify deep-link test; Vite alone does not verify production routing. Run the existing deployment dry run if serving/configuration changes affect its checks.

Completion requires working Back/Forward, shareable and refreshable canonical document links in every supported runtime, unchanged draft protections and stored Markdown links, working existing room links, and real 404s for missing resources. Record commands and any remaining gaps when implementation is complete. No live deployment is part of this plan.

**Planning evidence:** Source and existing tests/configuration inspected; router and Cloudflare behavior checked against official documentation.

## Implementation record

React Router now owns adventure and player-table navigation. Document URLs, aliases, draft blocking, route-scoped loading, Retry, canonical rendered links, and async heading scrolling are implemented. Fastify serves document deep links. The pinned Wrangler release returned 404 for the proposed `_redirects` 200 rewrite, so both Cloudflare configurations instead route only document paths through a Worker that fetches the existing app shell from `ASSETS`; asset and API misses retain their normal responses. This behavior was confirmed in the static viewer and combined Worker browser suites.

Checks passed: `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm test:cloudflare`, `pnpm test:e2e:cloudflare`, `pnpm test:e2e:player-table`, the isolated NPC-library browser suite, the built-Fastify deep-link test, and `pnpm deploy:player-table --dry-run`. One `pnpm build:cloudflare` attempt hit a transient Windows `ENOTEMPTY` while replacing generated assets; a repeat export and the later full build and dry run passed.
