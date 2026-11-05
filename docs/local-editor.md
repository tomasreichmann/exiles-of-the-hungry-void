# Local adventure editor

The editor is a local browser application for the Markdown files in `encounters/`, the selected player-character references, and reusable `npcs/<name-slug>.md` pages. Standard cards come from the pinned Mighty Decks package catalog; it does not create a database, campaign payload, account, or cloud record.

## Run it

Use Node.js 22 LTS (or a current Node 20+ release) and pnpm 10.

```powershell
pnpm install
pnpm dev
```

Open `http://127.0.0.1:5417`. Vite proxies document requests to the loopback-only Fastify server on port 3017 and `/api/rooms` requests to the local D1 Worker on port 8787. `pnpm dev` starts all three. The Worker first builds its static catalog and applies local migrations, so allow its startup to finish before creating a room.

For the production bundle:

```powershell
pnpm build
pnpm start
```

Open `http://127.0.0.1:3017`. Set `ADVENTURE_ROOT` to point the server at a different compatible adventure checkout. Set `PORT` to change the API/server port. This Fastify production server is the document editor; use the Worker workflow below for shared rooms.

## Cloudflare read-only viewer

The Cloudflare adventure is a read-only snapshot. Edit Markdown locally and redeploy to publish updates. Document Edit, Source, and Save controls are omitted from this build. Shared player-table rooms have their own writable D1 API; they do not change adventure Markdown.

In Cloudflare Workers Builds, use:

- Root directory: the repository root (`/`).
- Build command: leave empty; Wrangler runs `pnpm build:cloudflare` during deployment. An existing `pnpm build` command can remain, but builds the local editor redundantly.
- Deploy command: `pnpm deploy:player-table`.
- Worker name: `exiles-of-the-hungry-void` (must match `wrangler.player-table.jsonc`).

The deployment script runs the Cloudflare export and local checks before provisioning or publishing. The export includes document JSON, adventure assets, and the pinned Mighty Decks resources and notices. Both `/` and `/ui/` open the viewer; bundled JS and CSS live under `/ui/assets/`, separately from adventure images under `/assets/`. The Workers serve the app shell only for document routes, including `/ui/documents/:id` aliases; missing files return 404. The legacy `wrangler.jsonc` remains available for static-viewer regression tests; deploying it directly would remove the room API, so use `pnpm deploy` for the combined app.

To build and check without publishing:

```powershell
pnpm build:cloudflare
pnpm test:cloudflare
pnpm test:e2e:cloudflare
pnpm deploy:player-table --dry-run
pnpm dev:player-table
```

To build and publish from an authenticated local shell, run `pnpm deploy`. Ordinary `pnpm build` and `pnpm start` continue to run the writable local editor. Cloudflare build output stays in ignored `dist/cloudflare/` and `apps/web/dist-cloudflare/` directories.

## Cue Forge at the GM’s desk

On the Windows PC with the speakers and USB adapter, start [Cue Forge](https://github.com/tomasreichmann/cue-forge) with `npm start` in its checkout. Leave that process running; its rehearsal tab can be closed. Set the 36 RGB PAR to address 001. Cue Forge discovers the known ENTTEC by serial; if necessary, select the notebook’s COM port in its console.

Open an encounter with a cue (try Last Stop Exchange) in **Run**, and tick **GM cues** above the document. This preference lasts for the browser tab. Read to the marked beat, then click the inline **Play** button or focus it and press Enter or Space. **Player online** means the browser reached the player; **DMX on COM…** means the adapter is connected. The included lighting cues require that adapter. A second cue cuts off the first cue and its light transitions.

If the player was stopped, start it and use **Retry connection** beside the line. If a cue is missing, pull the matching Cue Forge presets and retry. Neither retry nor changing views plays anything. The player table has no cue controls. The hosted viewer contacts loopback on the computer reading it; allow local-network access for that site if prompted. The supported exact origins and audio credits are in the Cue Forge README.

## Shared player tables

The [player table](plans/2026-09-21-player-table.md) has a room lobby at `/player-table` and stable rooms at `/player-table/rooms/:id`. `/ui/player-table` and its room paths also work and normalize to the canonical route. Rooms are public: anyone who can reach the app can list, read, change, and delete them. There are no private hands or seats.

For hot reload, use `pnpm dev` and open `http://127.0.0.1:5417/player-table`. If Vite and Fastify were already running before this feature was added, start the Worker in another terminal with `pnpm dev:player-table`. To use the built app on its own:

```powershell
pnpm dev:player-table
# Open http://127.0.0.1:8787/player-table
```

This applies migrations locally, builds the read-only adventure and card catalog, and starts Wrangler with `wrangler.player-table.jsonc`. It requires no Cloudflare login. Local room data lives in ignored `.wrangler/state/`; restarting the Worker and clearing browser storage preserve it. Local and hosted databases are separate. `EXILES_ROOMS_URL` changes Vite's Worker proxy target; `EXILES_API_URL` changes the document API target. Vite checks same-origin browser writes before translating their Origin to the local Worker. Shared links returned through this development proxy use the Worker's address.

Each player starts with an empty hand and an independent shuffled 12-card outcome deck. Drawing, recycling, shuffling, playing selected cards, and adding/removing owned cards are explicit actions. S/M/L size is shared and saved with the room. Name drafts, hand selections, and collapsed panels are temporary. Reducing player count and deleting a room ask for confirmation.

Saved state comes only from D1. The room polls every three seconds while visible and refreshes on focus. A conflicted or uncertain write is never replayed automatically: the UI refreshes saved state and explains what happened. If a connection fails, it retains the last displayed room and disables further writes until a fresh read succeeds.

“Copy JSON link for ChatGPT” copies `/api/rooms/:id`, a public, uncached JSON snapshot with card-instance IDs, public hands/discards/owned cards, remaining deck composition, canonical card rules text, and revision. Future draw order stays internal. No cookies, UI parsing, or JavaScript are required to read the API. This does not install a ChatGPT connector. For example:

```powershell
Invoke-RestMethod 'http://127.0.0.1:8787/api/rooms/<room-id>'
```

Verification and publishing:

```powershell
pnpm test:deploy-player-table
pnpm test:e2e:player-table
pnpm deploy:player-table --dry-run
# For a live deployment, authenticate first:
pnpm exec wrangler login
pnpm deploy:player-table
```

The browser suite uses an isolated temporary D1 directory and a separate Vite proxy; it never writes live rooms or adventure Markdown. Its cleanup stops only the test Worker and validates the temporary directory before removal. Worker tests also restart an isolated persistent runtime to check saved data after a catalog upgrade.

Dry run builds/checks locally without creating a remote database. A live run finds or creates `exiles-player-table`, applies migrations, then deploys the existing Worker name with the added API. It keeps database IDs in a temporary ignored configuration, removed afterward. The template's placeholder UUID is used only for local simulation and dry runs. CI can supply `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` with Worker deployment and D1 permissions; do not put tokens in source or command arguments.

`pnpm deploy` uses the same room-aware script. Update the external Workers Builds deploy command to `pnpm deploy:player-table` when switching the live deployment; a later static-only deployment would remove the API. The implementation was verified locally; live provisioning/publishing requires Cloudflare authentication.

Worker rollback does not undo D1 migrations. Keep migrations additive and backward compatible. A failed migration prevents publishing, but earlier successful migrations or a newly provisioned database may remain; rerunning reuses the database. After publishing, create a throwaway room, verify its deep UI and JSON links from another client and after redeploying, then delete only that smoke-test room.

## Mighty Decks card assets

The editor renders `<GameCard />` Markdown from the installed, pinned Mighty Decks package. Fastify serves its resources under `/mighty-decks/`; neither development nor production copies card art into this repository.

To upgrade, change the same full Git SHA in the root, server, and web manifests, then install and verify:

```powershell
pnpm install --frozen-lockfile
pnpm components:verify
```

The verifier checks every catalog card's full-size PNG plus required docs, CSVs, fonts, and notices without network access. Roll back by restoring the previous three pins and matching lockfile, reinstalling, and rebuilding.

## Working with documents

Each document has a shareable URL at `/documents/:id`. A heading link adds `#heading-id`; direct visits and refreshes work in development, the built local editor, and the Cloudflare viewer. `/` and `/ui/` open the default document and replace the address with its canonical route. Old `?document=:id` links and `/ui/documents/:id` links still work and normalize without adding a Back stop. Document links create browser history entries, so Back and Forward restore the corresponding page. The sidebar and rendered local Markdown links use these URLs; saved Markdown keeps its authored relative links. A missing document shows a not-found state, and a failed document request offers Retry. The built Fastify server and both Cloudflare Worker configurations serve HTML for document paths only; API and asset misses remain 404.

- **Run** renders an encounter for table use and removes editing controls.
- **Edit** provides formatted Markdown editing with inline Mighty Decks cards.
- **Source** exposes the complete file, including frontmatter, for direct repair.
- Counter cards show their artwork and title without a numeric value; the editor does not track current or maximum counter values.
- **Edit card → Size** sets an individual card to Small, Medium, or Large in both Edit and Run. Default keeps the usual card width (compact for counters). Explicit choices are saved as a `size` attribute in Markdown.
- Images in **Edit** have **S / M / L / A** buttons at the top left. S, M, and L fit the image proportionally inside a square as tall as the corresponding card size and save its dimensions in Markdown. A clears explicit dimensions and restores natural sizing, limited to the column width and `100vh`. Saved dimensions also apply in Run; image settings and drag resizing remain available.
- Broken images show their complete alt text as an **Image placeholder** in Run and Edit. Compact copy icons after the prompt and image path copy each value unchanged, with a checkmark confirming success; the original image path and alt text remain in the Markdown.
- Related cards wrap in rows. A same-line, card-only group remains supported; use `<CardRow>` around `GameCard` children when row membership must survive rich editing. Asset modifiers layer over an Asset base, while Actor `roleSlug` and `specialSlug` layer over an Actor base. Invalid layers remain visible as diagnostics so their source can be repaired.
- **Filter by stage** narrows the left column using each encounter’s `stages` frontmatter list. Shared encounters appear in every assigned stage; examples have their own filter and older files without stages appear under **Unassigned**. Reference documents stay available alongside the filtered encounters.
- NPC pages appear in the existing **References** group. Their `title` frontmatter supplies the sidebar and document title; encounter-only stage, size, duration, and `{prompt}` fields do not apply. Relative links between encounters and NPC pages open the destination by its globally unique filename stem. The editor warns about unsaved changes before navigation. The full NPC page is a Storyteller reference, including private knowledge; the viewer does not enforce secret access.
- Encounters are grouped by stage and sorted by title within each stage. Shared encounters appear once under their earliest assigned stage, or under the selected stage when filtered. Size pills sit beside titles; hover a title for its duration. Search also matches stage names.
- On wide screens, the **On this page** list shares the left sidebar with encounters. Its disclosure preserves the active heading and scroll position while hiding or restoring links. Between 720px and 1279px, use the **Encounters** and **On this page** tabs to switch panels; search and stage filtering retain their values. On phones, select **Show navigation** to open the same compact tabbed block, then **Hide navigation** when finished.
- The sticky document header keeps the catalog label (**Mighty Decks** plus its content version) with the Run, Edit, Source, and Save controls. It wraps those controls on narrow screens while retaining the full document title.
- Each encounter’s **Where the Crew Can Go Next** section links to other local encounters. These links open the destination even when it is outside the current sidebar filter; change or clear the filter to show it in the list.
- Save is explicit: use **Save** or `Ctrl+S` / `Cmd+S`.

The editor holds a complete source draft in memory. Rich editing preserves the frontmatter boundary and normalizes only the edited Markdown body. Do not use Rich Edit to execute MDX: components are treated as document data and JavaScript/import expressions are never executed.

Each loaded document has a content version. A save refused because the file changed on disk leaves the browser draft untouched; choose **Reload disk copy** to discard the draft deliberately. Closing a page with a draft triggers the browser's unsaved-change warning.

Relative asset paths remain in Markdown. Existing local images are served below `/assets/`; a target that is missing remains visible through its Markdown alt text and can be repaired in Source mode. Unknown card slugs remain as labelled unresolved cards instead of being replaced by invented data.

The loopback API also exposes a read-only `GET /api/assets?path=assets/...` route for a contained image when an integration needs an explicit media response. It accepts only image files under the configured adventure root and rejects traversal attempts.

## Checks

```powershell
pnpm typecheck
pnpm test
pnpm build
pnpm --filter @exiles/web test:e2e
```

Browser write tests must use temporary fixture workspaces. Do not use tests or the editor itself to rewrite an encounter merely to validate the application.

## Premise References and Authoring Panels

Use `**💡 {prompt}**` beneath the encounter title to display the YAML frontmatter `prompt`. Run and Edit show its literal text; Source keeps the reference. Change the premise in frontmatter in Source. Missing or empty prompts show an explicit placeholder. This supports only the `prompt` reference, not JavaScript evaluation; inline and fenced code remain literal.

Colocate author-only notes in the Storyteller Overview or beside the material under review:

```markdown
> [info]: A design constraint to preserve.

> [warning]: **TODO - motivation.** Explain why the crew cares before revising rewards.

> [error]: Conflicting facts that block running this scene.

> [success]: A verified design decision.
```

Panels support Markdown paragraphs, emphasis, links, and lists. Continue multiline notes with `>` and separate distinct panels with a blank, unquoted line. Edit their contents in Edit or change their variant in Source. Saving retains the blockquote syntax and `{prompt}` reference. Ordinary blockquotes remain ordinary quotations.
