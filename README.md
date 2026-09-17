# Exiles of the Hungry Void

Markdown-first development space for the **Exiles of the Hungry Void** Mighty Decks adventure.

## Local editor

The local editor reads and saves the Markdown in `encounters/` directly. It has no accounts, cloud service, or generated campaign payloads.

```powershell
pnpm install
pnpm dev
```

Open `http://127.0.0.1:5173`. The server listens on `127.0.0.1:3001` and Vite proxies the app's local API calls.

For a production-style local run:

```powershell
pnpm build
pnpm start
```

Then open `http://127.0.0.1:3001`.

Use **Run** to read an encounter, **Edit** for formatted Markdown editing, and **Source** for complete Markdown including YAML frontmatter. Saves are explicit with the Save button or `Ctrl+S`. The server rejects a save when the file has changed on disk since it was opened, leaving the draft in the browser.

Run checks with:

```powershell
pnpm test
pnpm typecheck
pnpm build
pnpm --filter @exiles/web test:e2e
```

See [local editor operation](docs/local-editor.md), [Mighty Decks component integration](docs/mighty-decks-components.md), [the implementation plan](docs/plans/2026-09-15-local-adventure-editor.md), and [the encounter authoring guide](encounters/AGENTS.md) for the document format.
