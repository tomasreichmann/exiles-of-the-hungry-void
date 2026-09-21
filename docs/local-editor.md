# Local adventure editor

The editor is a local browser application for the Markdown files in `encounters/`. Standard cards come from the pinned Mighty Decks package catalog; it does not create a database, campaign payload, account, or cloud record.

## Run it

Use Node.js 22 LTS (or a current Node 20+ release) and pnpm 10.

```powershell
pnpm install
pnpm dev
```

Open `http://127.0.0.1:5173`. Vite proxies API calls to the loopback-only Fastify server on port 3001.

For the production bundle:

```powershell
pnpm build
pnpm start
```

Open `http://127.0.0.1:3001`. Set `ADVENTURE_ROOT` to point the server at a different compatible adventure checkout. Set `PORT` to change the API/server port.

## Cloudflare read-only viewer

The Cloudflare deployment is a read-only snapshot of the adventure. Edit Markdown locally and redeploy to publish updates. Edit, Source, and Save controls are omitted from this build; there is no hosted write API or persistent cloud document store.

In Cloudflare Workers Builds, use:

- Root directory: the repository root (`/`).
- Build command: leave empty; Wrangler runs `pnpm build:cloudflare` during deployment. An existing `pnpm build` command can remain, but builds the local editor redundantly.
- Deploy command: `pnpm exec wrangler deploy`.
- Worker name: `exiles-of-the-hungry-void` (must match `wrangler.jsonc`).

The checked-in Wrangler configuration bypasses workspace application auto-detection and runs the Cloudflare export before checking or uploading assets. Both `npx wrangler deploy` and `pnpm deploy` work from a clean checkout after installing dependencies, without a separate build step. The export includes document JSON, adventure assets, and the pinned Mighty Decks resources and notices. Both `/` and `/ui/` open the viewer; bundled JS and CSS live under `/ui/assets/`, separately from adventure images under `/assets/`. Missing files return 404 instead of the app shell.

To build and check without publishing:

```powershell
pnpm build:cloudflare
pnpm test:cloudflare
pnpm test:e2e:cloudflare
pnpm exec wrangler deploy --dry-run
pnpm exec wrangler dev
```

To build and publish from an authenticated local shell, run `pnpm deploy`. Ordinary `pnpm build` and `pnpm start` continue to run the writable local editor. Cloudflare build output stays in ignored `dist/cloudflare/` and `apps/web/dist-cloudflare/` directories.

## Mighty Decks card assets

The editor renders `<GameCard />` Markdown from the installed, pinned Mighty Decks package. Fastify serves its resources under `/mighty-decks/`; neither development nor production copies card art into this repository.

To upgrade, change the same full Git SHA in the root, server, and web manifests, then install and verify:

```powershell
pnpm install --frozen-lockfile
pnpm components:verify
```

The verifier checks every catalog card's full-size PNG plus required docs, CSVs, fonts, and notices without network access. Roll back by restoring the previous three pins and matching lockfile, reinstalling, and rebuilding.

## Working with documents

- **Run** renders an encounter for table use and removes editing controls.
- **Edit** provides formatted Markdown editing with inline Mighty Decks cards.
- **Source** exposes the complete file, including frontmatter, for direct repair.
- Counter cards show their artwork and title without a numeric value; the editor does not track current or maximum counter values.
- **Edit card → Size** sets an individual card to Small, Medium, or Large in both Edit and Run. Default keeps the usual card width (compact for counters). Explicit choices are saved as a `size` attribute in Markdown.
- Images in **Edit** have **S / M / L / A** buttons at the top left. S, M, and L fit the image proportionally inside a square as tall as the corresponding card size and save its dimensions in Markdown. A clears explicit dimensions and restores natural sizing, limited to the column width and `100vh`. Saved dimensions also apply in Run; image settings and drag resizing remain available.
- Broken images show their complete alt text as an **Image placeholder** in Run and Edit. Compact copy icons after the prompt and image path copy each value unchanged, with a checkmark confirming success; the original image path and alt text remain in the Markdown.
- Related cards wrap in rows. A same-line, card-only group remains supported; use `<CardRow>` around `GameCard` children when row membership must survive rich editing. Asset modifiers layer over an Asset base, while Actor `roleSlug` and `specialSlug` layer over an Actor base. Invalid layers remain visible as diagnostics so their source can be repaired.
- **Filter by stage** narrows the left column using each encounter’s `stages` frontmatter list. Shared encounters appear in every assigned stage; examples have their own filter and older files without stages appear under **Unassigned**. Reference documents stay available alongside the filtered encounters.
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
