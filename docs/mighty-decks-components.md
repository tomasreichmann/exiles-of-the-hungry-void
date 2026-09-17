# Mighty Decks components

The editor vendors a pinned Mighty Decks distribution rather than downloading card art at runtime. `mighty-decks.config.json` records the upstream repository, immutable commit, delivery mode, and runtime and public destinations. `mighty-decks.lock.json` records every selected file and SHA-256 digest.

## Prepare and verify

Run the networked updater after changing the pinned commit or distribution selection:

```powershell
pnpm components:update
```

It downloads the configured commit into the local cache, synchronizes the runtime catalog and public assets, then rewrites the lock. The editor selects every upstream PNG group because its card selector offers the complete catalog; do not add a partial group list unless the selector is intentionally restricted too.

Verify the installed distribution without network access:

```powershell
pnpm components:verify
```

Verification checks every locked file and requires a `full/1024` PNG for every catalog card when PNG delivery is enabled. A catalog entry and its source artwork alone do not prove that the renderer's final PNG was installed.

Run `pnpm cards:audit` to find unresolved Markdown references before authoring migrations. Component keys are case-sensitive. Asset modifiers are valid only as `modifierSlug` values on an Asset base; counter state stays in encounter prose.

The 2026-09-17 repair removed the obsolete core/medieval-only group selection, restoring standard Stunt and Asset-modifier images from the already pinned distribution. The update restored managed text files from verified upstream blobs where Windows line-ending conversion had changed their bytes; do not edit managed resources by hand.
