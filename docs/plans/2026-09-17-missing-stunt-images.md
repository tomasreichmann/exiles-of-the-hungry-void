# Missing Stunt Images Implementation Plan

> **For implementers:** Use superpowers:executing-plans to implement this plan task by task. Work in the current checkout; do not create a worktree unless requested.

**Goal:** Restore every standard Stunt and Asset modifier image in the adventure editor and detect incomplete image installations before they reach the browser.

**Architecture:** Keep the current catalog and PNG renderer. Download all image groups from the existing pinned distribution using the sync script's existing default, then verify that the catalog's full/1024 images are present. No component rewrite, slug migration, or new upstream release is needed for the immediate repair.

**Tech Stack:** Node.js, pnpm, Git distribution manifests, React, Playwright.

## Diagnosis and ownership

**Implement the fix in `C:/Projects/exiles-of-the-hungry-void`.** The upstream repository is `C:/Projects/mighty-decks-components`; it already distributes the missing images.

Evidence gathered on 2026-09-17:

- Reproduced at `http://127.0.0.1:5417/ui/?document=lost-shuttle-rescue` in a real browser. All five Stunt image requests return HTTP 404.
- The encounter's case-sensitive slugs resolve correctly in `vendor/mighty-decks/components/generated/manifest.json`.
- `apps/web/src/cardReference.ts` correctly constructs `/mighty-decks/generated/png/en/stunt/<slug>/full/1024.png`. `apps/web/src/cards.tsx` falls back to text when these images fail.
- `mighty-decks.config.json` pins `fd6af844271a2aaaad04833f3d97f2ab1d9f5ffa`, uses mode `both`, and selects only `core` and `medieval`.
- Inspected `distribution/manifest.json` at that exact commit using the local Git cache. All five requested PNG paths exist in the upstream inventory and group lists; none are selected by the consumer configuration.

| Stunt | Upstream group |
| --- | --- |
| `powerfulRhetoric` | `Scholar` |
| `readEmotions` | `Mystic` |
| `forger` | `Spy` |
| `tinkerer` | `Scholar` |
| `senseDanger` | `Mystic` |

The full distribution contains 825 PNGs: `core` 438, `medieval` 141, `Brawler` 36, `Spy` 33, `Ranger` 36, `Scholar` 36, `Mystic` 27, and `base mod` 48. The consumer lock selects only 579 PNGs. Its omission excludes all 56 Stunts (168 PNG variants) and all 16 Asset modifiers (48 PNG variants), across every encounter that uses them.

The grouping originates in upstream `scripts/prepare-distribution.mjs`: it maps `deck: base` or absent decks to `core`, but preserves other deck values literally. Stunt decks are archetypes; Asset modifiers use `base mod`. The consumer carried forward the older core/medieval archive assumption. This is an integration selection mismatch, not evidence of broken Stunt rendering.

### Separate existing verification failure

`pnpm components:verify` currently fails on `apps/web/public/mighty-decks/assets/fonts/OFL-Kalam.txt`: expected SHA-256 `f62ef357d3a1c3d27edd35a6e1ba350e8a8d13499797964eeadefbf0b3b15d1f`, actual `bb36ea0b5e02431f0372edde87b029ceb071806f5296c4ffb38756850a54e2ed`. The sync script refuses to overwrite modified managed files, so this must be investigated before refreshing. Its cause has not been established; it does not explain the missing Stunt groups.

The upstream checkout also has existing uncommitted changes in `src/data/catalog.en.json`, `src/react/index.tsx`, and `tests/catalog.test.ts`. Preserve them. No upstream edits were made during this investigation.

## Task 1: Add a regression check for catalog image coverage

**Files:** Modify `scripts/sync-mighty-decks.test.mjs` and `scripts/sync-mighty-decks.mjs`.

1. Extend the temporary-workspace fixture with a small valid catalog containing an Outcome, a Stunt such as `senseDanger`, and an Asset modifier such as `base_hidden`. Give it a lock whose listed files all exist with correct hashes, but omit the Stunt and modifier PNGs from both the filesystem and lock.
2. Assert that `--check` fails with the missing family/slug/path. This exposes the current blind spot: checking hashes only proves the selected subset is intact.
3. Run `rtk proxy node --test scripts/sync-mighty-decks.test.mjs`; confirm the new assertion fails before implementation.
4. For this consumer's PNG/both mode, read the installed generated catalog and require one `generated/png/en/<family>/<slug>/full/1024.png` for every catalog card offered by the editor. Require each expected destination in the lock and on disk; retain existing hash checks. Use the configured public destination. Keep React-only mode exempt from PNG checks. Do not introduce a second group taxonomy or change the renderer.
5. Add a passing complete fixture and a React-only fixture; rerun the same test command. Report actionable missing-image diagnostics, rather than silently falling back at installation time.

This full-catalog policy is appropriate here because the editor offers the full catalog in its card selector. General-purpose upstream consumers may legitimately select subsets.

## Task 2: Select and synchronize the complete distribution

**Files:** Modify `mighty-decks.config.json`; regenerate `mighty-decks.lock.json` and managed distribution files using the existing updater only.

1. Remove the `groups` property from the configuration. Keep its repository, pinned commit, mode, and destination paths unchanged. `scripts/sync-mighty-decks.mjs` already uses `Object.keys(manifest.groups)` when no groups are specified. This covers all current groups without maintaining an archetype allowlist.
2. Before running the updater, compare the mismatching managed font notice with its exact locked upstream blob. Check other managed files for drift. Preserve real local modifications separately; only restore verified generated copies. Do not weaken hash checks or change the lock hash to bless unexplained bytes. If line endings caused the mismatch, fix the checkout policy for managed text as appropriate after confirming that diagnosis.
3. Run `rtk pnpm components:update`. The current pin already contains the required art, so do not upgrade or regenerate upstream PNGs merely to fix this selection.
4. Run `rtk pnpm components:verify` twice. Both runs must pass offline. Confirm the lock selects all eight groups and 825 PNGs at this pin, including all five example Stunts and the 16 Asset modifier full/1024 images. Treat these counts as investigation evidence for this pin, not permanent hard-coded validation rules.
5. Run `rtk pnpm cards:audit`; compare catalog diagnostics with the existing baseline. Do not rewrite encounters or rename valid camel-case Stunt keys.

## Task 3: Verify real image loading in the browser

**Files:** Create `apps/web/e2e/stunt-images.spec.ts`; extend `apps/web/e2e/card-layout.spec.ts` where it checks Asset composition.

1. Add a read-only test opening `/?document=lost-shuttle-rescue`. In both Run and Edit modes, require each of the five Stunts to have its expected image, `complete === true`, and `naturalWidth > 0`. Assert no failed card PNG response and no artwork fallback for these cards.
2. Check an Asset with `modifierSlug="base_hidden"` in the existing temporary card-layout fixture: require both base and modifier image layers to load successfully. A visible card wrapper alone is insufficient because failed layers disappear from the DOM.
3. Keep write tests on the existing temporary workspaces; never save production encounters during verification. Intentional missing scene illustrations are unrelated and must remain allowed.
4. Run `rtk pnpm --filter @exiles/web test:e2e -- stunt-images.spec.ts card-layout.spec.ts`. Confirm both image loading and existing row/composition behavior.
5. Run `rtk pnpm typecheck`, `rtk pnpm test`, and `rtk pnpm build`. Run the script tests explicitly as in Task 1: the workspace test command does not itself guarantee the root script tests are included.

## Task 4: Correct the integration documentation

**Files:** Modify `docs/mighty-decks-components.md` and `docs/local-editor.md`.

1. Replace the obsolete v0.1.3 release-archive preparation description with the actual vendored workspace distribution workflow: config, pinned commit, lock, `components:update`, and offline `components:verify`.
2. State that this editor consumes all distribution PNG groups because it exposes all catalog cards. Explain that catalog presence and source artwork presence do not prove the final rendered PNG was downloaded.
3. Record the repair and validation results, and review the final diff. Commit the regression checks and repair as focused changes if committing is part of the implementation session.

## Optional upstream follow-up, not a prerequisite

In `mighty-decks-components`, clarify group semantics in `docs/distribution.md` and the consumer skill. Consider whether groups should represent stable product bundles rather than overloading the catalog's `deck` field. If compatibility requires `core` to include all base-game Stunts and modifiers, update `scripts/prepare-distribution.mjs` and `tests/distribution.test.ts` with an explicit, documented mapping while preserving archetype metadata. Publish a new immutable distribution commit only after validating that revised contract.

Do not make that taxonomy change a prerequisite for restoring this editor: selecting all already-published groups fixes the confirmed failure with fewer moving parts.

## Acceptance criteria

- Lost Shuttle Rescue displays all five Stunt card PNGs in Run and Edit modes.
- Every standard Stunt and Asset modifier offered by the editor has a local full/1024 image.
- Incomplete catalog image coverage fails preparation/verification, even if every file listed in the lock hashes correctly.
- Runtime remains local-only; encounter Markdown and authoring keys are unchanged.
- Managed-file verification passes, with the existing notice-file mismatch explained and resolved safely.

Only this plan was authored during the investigation; application code, configuration, distributions, and encounter content have not been repaired yet.
