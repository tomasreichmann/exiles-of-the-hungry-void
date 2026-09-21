# Player Table and Shared Rooms Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Add an unauthenticated lobby and shareable rooms for 1–4 players, persist their cards in Cloudflare D1, and expose each room as plain JSON for GET clients such as ChatGPT.

**Architecture:** Extend the existing React app and static adventure export with a small Worker using a D1 binding. Store each room as one versioned aggregate and apply validated actions with an atomic revision check. Use the pinned `@mighty-decks/components` React exports and catalog; leave encounter documents in their existing Markdown workflow.

**Tech Stack:** React 18, TypeScript, Vite, existing Zod schemas, Cloudflare Workers + D1, Wrangler 4.135.0, Node test runner, Playwright.

**Status:** Implemented in the current checkout, including the room application, shared schemas/reducer, Worker, D1 migration, local workflow, and browser coverage. No worktree was created. The approved table layout is retained. Game state is persisted in D1; presentation drafts and selections remain transient. Live Cloudflare provisioning/publishing has not been performed because this shell is not authenticated.

**Implementation verification:** Shared state tests, local D1 API/storage tests, package adapter tests, root typechecks/tests, and the existing editor smoke test pass. Nine browser scenarios cover two clients, card actions, stored state, conflicts/uncertain writes, slow reads, navigation races, package artwork/fonts, sizes, mobile layout, Vite writes, and route aliases. D1 persistence was verified across a stopped/restarted Worker with a changed catalog. Deployment orchestration tests cover failure stops, database reuse, migration order, and generated-config cleanup; the actual Worker bundles with `ROOMS_DB` and `ASSETS` in Wrangler's dry run.

**Implementation adjustments:** The pinned package's actual artwork base is `/mighty-decks/assets` (not `/mighty-decks`); its React components use that path. Both `/ui/player-table` and its room URLs are accepted and normalized to canonical table paths, including through Vite. Vite checks same-origin writes before translating the Origin for the local Worker proxy. Browser tests copy static assets into their validated temporary workspace as well as isolating D1. The static exporter preserves its output directory while replacing its contents so a running Windows Worker does not prevent rebuilding. `pnpm deploy` now uses the room-aware deployment script; update the external Workers Builds command to match when publishing.

---

## Design and scope

- Preserve the approved [table illustration](2026-09-21-player-table-ui.svg). Add a room title, Back to lobby, Copy room link, and Copy JSON link above the player panels. Replace “Saved on this device” with server save/sync status.
- Add the [lobby illustration](2026-09-21-player-table-lobby-ui.svg): room name, initial player count, Create room, and room rows with Open, Copy link, and Delete. Include empty, loading, failure/retry, and delete-confirmation states.
- `/player-table` is the lobby. `/player-table/rooms/:roomId` is a stable table URL, using a server-generated UUID, never an array index or changeable room name.
- No accounts, authentication, seat ownership, or private hands in this version. Anyone who can reach the app can list, read, change, and delete rooms. Explain this in one plain sentence in the lobby. Deleting a room requires an explicit UI confirmation naming that room.
- Each player has a stable UUID, editable name, 12-card outcome deck, hand, discard pile, and owned cards. Start with an empty hand and a shuffled deck; drawing is a deliberate click.
- Standard deck: 1 Special Action, 3 Success, 3 Partial Success, 4 Fumble, 1 Chaos, verified against the pinned package rulebook. Copies have distinct instance IDs even when their slugs match.
- Click the deck to draw one card. If empty and discard has cards, recycle/shuffle discard and draw one as a single server action, following the rulebook. If all 12 cards are in hand, disable drawing and explain why.
- Select any number of hand cards with visible checks and `aria-pressed`; Play moves exactly those instances to discard. Disable Play without a selection or while its request is pending. Do not automatically resolve actions, enforce playable card combinations, or draw replacement cards.
- Shuffle combines remaining draw cards and discard into a new shuffled draw deck, empties discard, and leaves hand unchanged. Allow shuffling the remaining deck when discard is empty; disable if there are no cards outside the hand.
- Owned cards reuse the existing catalog picker and Add card interaction. Each owned copy gets an ID and an accessible X removal button. Duplicates are allowed. Removing owned cards never changes the outcome deck.
- Share one S/M/L card-size preference across the room, saved in D1. Wrap cards; keep all controls reachable. At narrow widths stack deck/discard, hand, and owned cards. Player panels may collapse locally; collapse and temporary selections are presentation state only.
- Player count stays between 1 and 4. Adding a player creates an independent standard deck. Reducing the count confirms which trailing players and their cards will be removed; cancellation preserves all state. Names default to “Player 1”, etc., and remain editable.
- Save game state only in D1. Refreshing, another browser, or a cleared localStorage must restore the same saved room. Selections and unsubmitted input drafts remain transient; do not claim they are saved.

## Database choice

Research checked on 2026-09-21 against Cloudflare documentation and the installed Wrangler CLI.

| Option | Deployment and persistence | Fit for this feature |
| --- | --- | --- |
| **D1 — recommended** | Managed SQLite semantics; Worker binding; versioned SQL migrations through Wrangler. | A room list plus small atomic room documents requires one database and no extra service credentials in the Worker. |
| SQLite Durable Objects | Persistent storage plus per-object coordination. | Useful if we later require WebSocket broadcasts, presence, or high contention. A per-room design also needs a lobby registry; more moving parts for the current feature. |
| Workers KV | Simple managed key/value binding, eventually consistent. | Unsuitable as the authoritative store for concurrent draws/plays: stale reads and conflicting updates are the wrong default. |

The D1 recommendation is an engineering judgment for this app, not a claim that D1 is universally easiest. D1 runs behind the Worker; `workers.dev` is the public address of the Worker/UI/API. No external PostgreSQL account, ORM, or custom domain is needed for the proposed setup.

Sources: [D1 overview](https://developers.cloudflare.com/d1/), [D1 setup and bindings](https://developers.cloudflare.com/d1/get-started/), [migrations](https://developers.cloudflare.com/d1/reference/migrations/), [Durable Objects](https://developers.cloudflare.com/durable-objects/concepts/what-are-durable-objects/), [KV consistency](https://developers.cloudflare.com/kv/concepts/how-kv-works/), [workers.dev configuration](https://developers.cloudflare.com/workers/configuration/routing/workers-dev/).

## Routes and JSON contract

| Method and path | Behavior |
| --- | --- |
| `GET /player-table` | Lobby app shell. |
| `GET /player-table/rooms/:id` | Room app shell; deleted/unknown room has a clear UI state. |
| `GET /api/rooms?limit=20&cursor=...` | Paginated room summaries: ID, name, player count, revision, updated time, UI and JSON URLs; next cursor. |
| `POST /api/rooms` | `{name, playerCount}`; creates independent decks; returns `201`, `Location`, and the room representation. |
| `GET /api/rooms/:id` | The machine-readable route and UI read API; returns JSON directly without JavaScript, cookies, or HTML parsing. |
| `POST /api/rooms/:id/actions` | `{expectedRevision, action}`; validated action, conditional save, updated room JSON. |
| `DELETE /api/rooms/:id` | `{expectedRevision}`; conditional delete, `204`. |

All API responses, including errors, use `application/json; charset=utf-8` (except bodyless 204), `Cache-Control: no-store`, and consistent error codes. Return 400 for invalid data, 404 for missing rooms, 409 for revision conflicts, 413 for oversized bodies, 405 for unsupported methods, and a sanitized 503 for database unavailability. Never return the app shell for API errors.

JSON includes:

```typescript
interface RoomView {
  schemaVersion: 1;
  id: string;
  name: string;
  revision: number;
  createdAt: string; // UTC ISO 8601
  updatedAt: string;
  cardContentVersion: string;
  cardSize: "small" | "medium" | "large";
  urls: { ui: string; data: string };
  players: Array<{
    id: string;
    name: string;
    drawDeck: { count: number; countsBySlug: Record<string, number> };
    hand: CardInstance[];
    discard: CardInstance[]; // oldest to newest; last entry is top
    ownedCards: CardInstance[];
  }>;
  cardDefinitions: Record<string, {
    type: string;
    family: string;
    slug: string;
    title: string;
    description?: string;
    instructions?: string;
    imageUrl?: string;
    unresolved?: boolean;
  }>;
}
interface CardInstance {
  instanceId: string;
  definitionId: string; // key into cardDefinitions
  modifierDefinitionId?: string;
  roleDefinitionId?: string;
  specialDefinitionId?: string;
}
```

Return definitions for referenced cards (including draw-deck types), so ChatGPT can interpret hands and owned cards without consulting artwork. Include canonical rules text from the package, plus the project catalog's custom stunts. Keep definitions deduplicated. Preserve unresolved saved references visibly if a later catalog version removes a card; do not silently swap cards or delete rooms. `cardContentVersion` records the catalog used to resolve this response.

Store exact draw order internally; expose remaining composition/count, not the next card sequence. All hands and discards are public in this version. This is a public HTTP data interface; it does not automatically create a ChatGPT connector or guarantee every ChatGPT session has an HTTP fetching tool.

Example GET after deployment (replace origin and ID with actual values):

```powershell
Invoke-RestMethod 'https://<worker>.<account-subdomain>.workers.dev/api/rooms/<room-id>'
```

## Persistence and concurrent changes

Use `migrations/player-table/0001_rooms.sql`:

```sql
CREATE TABLE rooms (
  id TEXT PRIMARY KEY NOT NULL,
  name TEXT NOT NULL CHECK (length(name) BETWEEN 1 AND 80),
  revision INTEGER NOT NULL DEFAULT 1 CHECK (revision >= 1),
  schema_version INTEGER NOT NULL DEFAULT 1,
  state_json TEXT NOT NULL CHECK (json_valid(state_json)),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX rooms_updated_at_id ON rooms(updated_at DESC, id DESC);
```

`state_json` holds player IDs/names, ordered card-instance arrays for all three outcome zones, owned references, and the shared size setting. Do not store rendered HTML, image bytes, or repeated catalog descriptions in room rows. A single aggregate is deliberately small: maximum 4 players and 100 owned cards per player. Validate trimmed names (room 1–80, player 1–40), enums, IDs, card references, and 16 KiB action-body limit; enforce a 256 KiB serialized room limit.

Implement actions: `renameRoom`, `setPlayerCount`, `renamePlayer`, `draw`, `shuffle`, `play`, `addOwnedCard`, `removeOwnedCard`, `setCardSize`. Actions reference player and instance IDs, not array indices. Validate every action on the Worker. Generate deck order and new IDs on the server, using Fisher–Yates with an injected random source for tests and unbiased Web Crypto randomness in production. Maintain the invariant that each player's 12 standard outcome instances exist in exactly one outcome zone with the original multiset.

For each command, read and validate the saved state, require its revision to match the request, apply the action, validate invariants, then execute a parameterized conditional write:

```sql
UPDATE rooms
SET name = ?, state_json = ?, revision = revision + 1, updated_at = ?
WHERE id = ? AND revision = ?
RETURNING id, revision, name, state_json, created_at, updated_at;
```

No returned row means conflict or deletion; distinguish with a fresh read. Use the analogous revision condition for DELETE. An HTTP retry with the original revision cannot apply the same action twice. Never automatically replay a conflicted draw/play/shuffle against a newer revision. On conflict, fetch the current room and let the player act again. On an ambiguous network failure, refresh saved state before enabling another action; do not silently resubmit.

Keep reads on the D1 primary: do not enable read replicas in v1; if using the Sessions API, start each public snapshot with `withSession("first-primary")`. JSON GET must not serve a cached replica snapshot after a successful update. See [D1 sessions and read replication](https://developers.cloudflare.com/d1/best-practices/read-replication/).

The UI sends one command at a time per browser, uses the server response as authoritative, polls every 3 seconds while visible, and refreshes on focus. Ignore responses older than the currently rendered revision; use AbortController/sequence guards when moving between rooms. Preserve unsubmitted name drafts and valid selected instance IDs across polling; prune selections when those cards leave the hand. Show Saving, Saved, Reconnecting, or Failed as appropriate. Never show Saved before the server confirms the write. Handle a room deleted from another browser by returning to a clear “Room deleted” state with a lobby link.

## Integration constraints

- Use `@mighty-decks/components/react` exports (`GameCard`, `OutcomeCard`, `AssetCard`, `ActorCard`, `LayeredCard` as appropriate) plus `@mighty-decks/components/styles.css` and its style boundary where needed. The package is already pinned at SHA `82fec13afbea3062e672debdf8f1f42a1827217b` in this repo. Do not invent card faces or keep mockup placeholders.
- Package `GameCard.type` uses catalog **family** values, not the repo's `OutcomeCard`/`AssetCard` strings. Add a typed adapter; use `assetBaseUrl="/mighty-decks"` and verify actual assets/fonts in the browser. Use package composition props for layered assets/actors. Use the project custom-stunt data with the package's `LayeredCard` instead of pretending custom slugs belong to the package catalog.
- Extract the existing catalog `<select>` and Add card control from `apps/web/src/App.tsx` into a shared picker. Preserve its editor behavior and grouping/labels; use the same picker in the table. Respect asset modifiers and actor roles/specials as saved references where chosen.
- The current `cards.tsx` uses package PNG layers inside the editor. Do not replace the editor rendering as an unrelated refactor; add a reusable table display adapter using the actual package React exports.
- The Worker must not import the Node/Fastify document store. Read the existing exported `/data/cards.json` through `env.ASSETS` for runtime validation/enrichment. Keep that catalog bounded and cached only as immutable deployment data; never cache mutable room state at module scope.
- Keep the read-only adventure viewer read-only. Its `__READ_ONLY__` flag does not disable room mutations: room API access is separate from document editing.
- Route the exact room API and player-table prefixes through the Worker using `assets.run_worker_first`. For supported UI paths, fetch the `/` asset internally to serve the shell without a redirect loop. Keep `404-page` for missing assets and unrelated paths. Preserve `/`, `/ui/`, `/data/*`, `/assets/*`, and `/mighty-decks/*`. See [Worker/static asset routing](https://developers.cloudflare.com/workers/static-assets/routing/worker-script/).
- Same-origin browser writes use JSON; reject unexpected cross-origin browser mutation requests. This is a request-origin check, not authentication. GET must not require Origin/Referer/cookies so ordinary server-side tools can read it. No broad write CORS is needed.

## Implementation tasks

### Task 1: Shared room contract and deck behavior

**Files:** Create `spec/src/playerTable.ts`, `spec/test/playerTable.test.ts`; modify `spec/src/index.ts`.

1. Add failing schema tests for 1–4 players, bounded names, duplicate outcome instance IDs, invalid catalog references, invalid action shape, and oversized owned lists.
2. Run `pnpm --filter @exiles/spec test`; verify the new assertions fail because room schemas/reducers are absent.
3. Implement exported Zod schemas/types for persisted state, actions, and public responses; implement pure actions with injected ID and shuffle functions. Keep HTTP/SQL out of the spec package.
4. Add/implement behavior cases: 12-card composition; drawing exactly one; duplicate-slug copies stay distinct; playing only selected IDs; no repeated ID in a play; shuffle preserves hand; empty-deck recycling; all-in-hand no-op/error; independent players; owned X removes exactly one copy; size persists; count changes preserve surviving players.
5. Run `pnpm --filter @exiles/spec test` and `pnpm --filter @exiles/spec build`; require all cases to pass.

### Task 2: Worker, D1 schema, and conditional writes

**Files:** Create `apps/worker/package.json`, `apps/worker/tsconfig.json`, `apps/worker/src/index.ts`, `apps/worker/src/rooms.ts`, `apps/worker/src/roomStore.ts`, `apps/worker/src/catalog.ts`, `apps/worker/test/rooms.test.ts`, `migrations/player-table/0001_rooms.sql`; update `pnpm-lock.yaml`.

1. Create workspace package `@exiles/worker` with typecheck and tests. Use generated Cloudflare types from `pnpm exec wrangler types apps/worker/worker-configuration.d.ts --config wrangler.player-table.jsonc`; do not hand-maintain an Env interface.
2. Add failing API/storage tests against an isolated local D1 runtime (Miniflare or Cloudflare's Workers test runtime; install/pin the chosen dev dependency). Cover create/list/get/actions/delete, JSON errors, limits, and room isolation.
3. Implement the SQL migration above and parameterized CRUD. Test actual SQLite conditional writes with two commands at the same revision: exactly one succeeds, the other receives 409, and no card disappears or duplicates.
4. Implement bounded request parsing, UUID generation, catalog validation, revision handling, timestamp serialization, and JSON response headers. Store successful writes before replying.
5. Add tests for repeated old-revision requests, delete races, malformed IDs/body, missing/deleted room, missing catalog entries after upgrade, unavailable D1, and fresh reads. Confirm unknown `/api/rooms/*` endpoints remain JSON 404s.
6. Run `pnpm --filter @exiles/worker test` and `pnpm --filter @exiles/worker typecheck`; require green before UI work.

### Task 3: Public snapshot serializer and routing

**Files:** Create `apps/worker/src/roomView.ts`, `apps/worker/test/roomView.test.ts`, `apps/worker/test/routing.test.ts`; update `apps/worker/src/index.ts`.

1. Add failing assertions that the public representation contains IDs, names, complete hand/discard/owned references, remaining deck composition, definitions with rules text, revision, timestamps, and canonical URLs.
2. Implement `RoomView` serialization. Omit future draw order, preserve unresolved references, and use the request origin for same-origin links.
3. Test `GET /api/rooms/:id` without cookies, Origin, or JavaScript; require JSON and no-store. Verify no accidental HTTP redirect or challenge is introduced by application code.
4. Implement exact UI-path matching and internal asset-shell fetch; leave unrelated missing resources as 404. Test GET/HEAD handling and 405s for unsupported methods.
5. Run `pnpm --filter @exiles/worker test`.

### Task 4: Reusable picker and package card display

**Files:** Create `apps/web/src/CardPicker.tsx`, `apps/web/src/playerTable/TableCard.tsx`, `apps/web/test/tableCards.test.ts`; modify `apps/web/src/App.tsx` and `apps/web/src/styles.css`.

1. Extract the existing picker with a callback and optional label; retain the editor's current insertion path.
2. Implement typed catalog-to-package rendering with the installed React component exports and stylesheet. Add modifier/role/special rendering and project-stunt support. Preserve unknown-card diagnostics.
3. Add targeted mapping tests; use browser checks for actual rendered artwork rather than brittle JSX snapshots. Verify one outcome, stunt, asset, layered asset, actor, and project stunt.
4. Add keyboard-selectable wrappers and separate remove buttons; do not nest buttons. Reuse current size variables: small 8rem, medium 12.75rem, large 18rem.
5. Run `pnpm --filter @exiles/web test`, `pnpm --filter @exiles/web typecheck`, and the existing editor smoke test in a temporary workspace.

### Task 5: Lobby and room table

**Files:** Create `apps/web/src/playerTable/PlayerTableRoutes.tsx`, `RoomLobby.tsx`, `RoomTable.tsx`, `PlayerPanel.tsx`, `roomApi.ts`, `useRoom.ts`, `playerTable.css`; modify `apps/web/src/main.tsx` and `apps/web/src/App.tsx`.

1. Add a small path router for the three existing/new app entry families; mount the existing App at its current routes. Preserve encounter query/hash navigation and browser back/forward. Link the adventure UI to the lobby.
2. Implement lobby creation (room name + 1–4 players), paginated rows, opening/copying URLs, deletion confirmation, empty/loading/error states, and the no-auth disclosure.
3. Implement room title/links, editable player names, draw deck and top-of-discard/count, selected hand and Play, owned picker and removal, card size, and player count controls following the illustrations. Permit inspection of the full discard via a small disclosure.
4. Implement API reads/writes, serialized pending actions, revision conflicts, ambiguous-failure recovery, and polling/focus behavior from the design. Keep transient selections outside persisted state.
5. Confirm from a second browser that room creation and each successful mutation are visible. Check deleted rooms and interrupted writes without hiding errors or clearing the displayed saved state.

### Task 6: Local workflow and browser coverage

**Files:** Create `apps/web/e2e/player-table.spec.ts`, `apps/web/playwright.player-table.config.ts`, and a local-D1 setup/teardown helper under `apps/web/e2e/`; update `apps/web/vite.config.ts`, `package.json`, and `docs/local-editor.md`.

1. Add `dev:player-table` using `wrangler dev --config wrangler.player-table.jsonc --local`; first apply migrations locally with the same config. The placeholder database UUID is for local simulation/dry-run only. This built-app workflow avoids adding a second persistence backend to Fastify.
2. If using Vite hot reload, proxy `/api/rooms` to that local Worker before the existing general `/api` proxy. Document actual repo ports (Vite 5417, existing API default 3017) instead of copying the stale introductory examples in local-editor.md.
3. Add `test:e2e:player-table` with an isolated temporary `--persist-to` D1 directory. Never run browser writes against live rooms or adventure Markdown. Clean up only the validated temporary directory.
4. Browser scenarios: two clients open one room; distinct second room; all card actions; repeated-click protection; concurrent edits; reload after clearing browser storage; deletion in another client; keyboard selection; X labels; sizes; 1 and 4 players; narrow 390px viewport; real package assets/fonts without 404s.
5. From Playwright's request client, GET the JSON URL and assert it matches the saved visible hand/discard/owned cards. No HTML parsing in this assertion. Restart the local Worker and verify D1 persistence remains.
6. Run `pnpm test:e2e:player-table`; then `pnpm typecheck`, `pnpm test`, `pnpm build:cloudflare`, `pnpm test:cloudflare`, and `pnpm test:e2e:cloudflare` for regression coverage. Update the normal root test command to include deployment-script tests.

### Task 7: Deployment integration and handoff

**Already prepared:** `scripts/deploy-player-table.mjs`, `scripts/deploy-player-table.test.mjs`, `wrangler.player-table.jsonc`, `pnpm deploy:player-table`, and `pnpm test:deploy-player-table`.

1. Keep the dedicated template valid strict JSON (also valid JSONC); the script intentionally parses it without a new dependency. It binds `ROOMS_DB` and `ASSETS`, enables workers.dev, and routes only player-table/room API prefixes to the Worker.
2. Complete the missing Worker and SQL migration files, run all feature checks above, then run `pnpm test:deploy-player-table` and `pnpm deploy:player-table --dry-run`. The script deliberately refuses even a dry run until the feature's entry point and migration exist.
3. Dry run uses the installed Wrangler CLI to run the configured Cloudflare build and bundle check, then runs the existing exported-static-assets tests. It performs no remote database operation. Live execution reuses the D1 database by name, or creates it with `--update-config=false`, resolves its ID, applies remote migrations, and deploys. Any validation/migration failure stops deployment.
4. The generated config lives under ignored `.wrangler/player-table/`, uses absolute paths and an explicit build working directory, and is removed afterward. The template's placeholder ID is never used for a live migration/deploy. The script does not rewrite the existing static-only deployment config or source template.
5. Before publishing, use `pnpm exec wrangler login`, or supply `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` in CI with Worker deployment and D1 access. Keep tokens out of source and command arguments. Then run `pnpm deploy:player-table`. This deploys to the same Worker name as the existing viewer and adds the room API.
6. When switching the live app to this feature, update Workers Builds to deploy with `pnpm deploy:player-table` and change the normal `pnpm deploy` alias accordingly; otherwise a later static-only deployment could remove the API. Leave this switch until the feature is implemented and verified.
7. Check the reported `https://<worker>.<account-subdomain>.workers.dev` URL: lobby loads, deep room link survives refresh, a throwaway room survives another client/redeploy, and its JSON URL can be fetched without cookies. Delete only that explicitly created smoke-test room.
8. Document that Worker rollback does not reverse D1 migrations. Use additive/backward-compatible migrations; a failed migration prevents publishing, while earlier successful migrations may remain. A newly created DB may remain if a later step fails; rerunning reuses it.

## Completion criteria

- The approved table is functional with actual package components and all requested controls.
- The lobby creates/deletes independent 1–4 player rooms with distinct shareable URLs.
- D1 survives reload, cleared local storage, other browsers, and deployment; no card can be lost/duplicated by stale writes.
- The public room GET returns complete interpretable structured state with no UI parsing or authentication.
- Existing adventure reading/editing workflows and asset 404 behavior still pass their checks.
- Deployment can be validated locally, provisions/reuses D1 only on a live run, migrates before publishing, and reports failures accurately.
