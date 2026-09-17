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

## Mighty Decks card assets

The editor renders `<GameCard />` Markdown from the pinned Mighty Decks distribution. Refresh managed runtime and image resources after changing its configured pin:

```powershell
pnpm components:update
```

`mighty-decks.lock.json` records the installed files and hashes. Verify the
installation offline before development or release work:

```powershell
pnpm components:verify
```

The editor selects every distribution PNG group because its card picker exposes
the full catalog. The resulting `apps/web/public/mighty-decks/` directory is
served locally at `/mighty-decks/`; no card art is requested from an external
host while the editor is running. A catalog entry or source illustration does
not guarantee that its rendered PNG was downloaded, so verification requires
the full-size image for each catalog card.

## Working with documents

- **Run** renders an encounter for table use and removes editing controls.
- **Edit** provides formatted Markdown editing with inline Mighty Decks cards.
- **Source** exposes the complete file, including frontmatter, for direct repair.
- Counter cards show their artwork and title without a numeric value; the editor does not track current or maximum counter values.
- Related cards wrap in rows. A same-line, card-only group remains supported; use `<CardRow>` around `GameCard` children when row membership must survive rich editing. Asset modifiers layer over an Asset base, while Actor `roleSlug` and `specialSlug` layer over an Actor base. Invalid layers remain visible as diagnostics so their source can be repaired.
- **Filter by stage** narrows the left column using each encounter’s `stages` frontmatter list. Shared encounters appear in every assigned stage; examples have their own filter and older files without stages appear under **Unassigned**. Reference documents stay available alongside the filtered encounters.
- **Sort encounters** switches between stage order (then title) and alphabetical title order. Shared encounters sort by their earliest assigned stage. Search also matches stage names.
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
