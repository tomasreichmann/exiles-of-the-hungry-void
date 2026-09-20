# Mighty Decks components

Exiles installs one immutable prebuilt Components package through pnpm. The pinned SHA is identical in the root, server, and web manifests; `pnpm-lock.yaml` records its resolution. Fastify directly serves the package's `assets`, `generated`, `docs`, and notices under existing `/mighty-decks/` URLs.

## Setup, verification, and upgrades

```powershell
pnpm install --frozen-lockfile
pnpm components:verify
```

`components:verify` is read-only and offline: it requires a full-size PNG for every catalog card, along with the documentation, CSV, font, and notice resources the editor exposes. It never downloads, generates, or copies package files.

To upgrade, change the same full Git SHA in all three importing manifests, run `pnpm install`, verify, and commit those manifests with `pnpm-lock.yaml`. Roll back by restoring the prior pins and matching lockfile, reinstalling, and rebuilding.

Run `pnpm cards:audit` before authoring migrations. Component keys remain case-sensitive; Asset modifiers apply only to Asset bases, and counter state remains encounter prose.

## Adventure character Stunts

The 18 assigned character Stunts are maintained in [character-stunts.json](../reference/mighty-decks/character-stunts.json), using the original keys and artwork from `reference/scripts/exiles-components.ts`. The server adds these validated `exiles-stunt` records to the package catalog; the editor renders them with local illustrations and text. Standard package cards remain unchanged. The current character profiles supply the displayed ability wording where the older definitions differ.

Use normal `GameCard type="StuntCard"` embeds in character references. These are assigned abilities, not gainable encounter Stunt suggestions. Character profiles under `docs/player-characters/` are available through the Reference panel and are saved to their original files.
