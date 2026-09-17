# Remove Component Duplication Implementation Plan

> **For implementers:** Use superpowers:executing-plans to implement this plan task by task. Work in the current checkout; do not create a worktree unless requested.

**Goal:** Install Mighty Decks through pnpm and remove redundant managed runtime, artwork, CSV, and documentation copies from Exiles while preserving local editor behavior.

**Architecture:** Import code and catalog data from one immutable installed package. Fastify serves that package's public resources directly under the existing `/mighty-decks/` URLs in development and production; Vite keeps its existing proxy. `pnpm-lock.yaml` records the dependency resolution, replacing consumer synchronization and its separate resource lock.

**Tech Stack:** pnpm 10.29.3, Node.js ESM, TypeScript, Fastify with existing `@fastify/static`, Vite, existing Node/tsx and Playwright tests.

## Implementation gate record (2026-09-17)

Implementation stopped at Task 1 before changing dependency declarations or deleting managed files. The reachable upstream `HEAD` is `0766f3980562d35470d7489cbcbec1fdf2949935`, but it is not the required installable package contract:

- its `files` allowlist omits `generated/png`, broader `assets`, and the complete generated payload required by the application;
- its exports omit `./package.json` and all resource/documentation locators required for module-relative serving;
- it retains a `build` lifecycle script, so a Git-dependency install cannot yet be shown to consume only prebuilt artifacts without building Components.

An isolated pnpm 10.29.3 HTTPS Git install of that exact SHA with React peers completed on 2026-09-17. Its installed package contained documentation and notices but no `dist`, no `assets`, and no `generated/png`; its declared CLI target `dist/cli.js` was absent. This directly rules out the package as a consumer runtime dependency.

Publish a reachable immutable revision with the documented resource exports and complete prebuilt payload, then repeat Task 1's isolated pnpm installation checks. No consumer migration is safe until those checks pass.

---

## Scope and selected approach

This document is a proposed implementation plan, not a completed migration. Writing it changes no dependencies or runtime files.

The earlier [Git dependency plan](2026-09-17-components-git-dependency.md) describes upstream packaging and two consumer migrations. This plan narrows execution to Exiles and incorporates its current working tree. Upstream readiness is a prerequisite, not authorization to modify Components or Mighty Decks AI Storyteller. Preserve the full-catalog coverage established by the [missing-image repair](2026-09-17-missing-stunt-images.md).

Considered approaches:

| Approach | Tradeoff | Decision |
| --- | --- | --- |
| Installed package plus direct resource serving | Removes both tracked copies and an unnecessary public staging tree; production must include the dependency | Recommended |
| Installed package plus ignored public copies | Removes Git duplication but retains copying, stale-output risk, and preparation code | Unnecessary for this Fastify application |
| Keep vendoring with fewer files | Retains manual synchronization and a second dependency lock | Does not meet the intended outcome |

Normal Vite outputs, including bundled code and CSS fonts, are legitimate application build artifacts. Do not introduce custom bundling or symlink machinery to eliminate those. The target is redundant managed source/delivery trees, not pnpm's own storage or authored adventure assets.

## Current evidence and constraints

Observed on 2026-09-17:

- Root, server, and web manifests depend on `@mighty-decks/components` through `workspace:*`; `pnpm-workspace.yaml` includes the vendor directory.
- Root `node_modules/@mighty-decks/components` is a junction to `vendor/mighty-decks/components`, not an independently installed dependency.
- The vendor package reports `0.1.5`. The distribution config pins `fd6af844271a2aaaad04833f3d97f2ab1d9f5ffa`. Neither fact proves that this commit is installable as a complete root Git package.
- The current package does not export `./package.json` or documentation/resource subpaths. Do not implement resolution against exports that do not yet exist.
- `apps/server/src/app.ts` serves docs directly from the vendor tree and other resources from web `dist` or `public`. Both paths must change.
- `.gitignore` already ignores `apps/web/public/mighty-decks/`, but previously tracked files remain tracked. Ignore rules alone do not remove duplication.
- Old release preparation scripts and metadata remain alongside the active Git-distribution synchronizer.
- There are substantial uncommitted changes, including resource serving, image-coverage checks, browser tests, managed files, and `.gitattributes`. Inventory and preserve these before any removal; do not reset the checkout.

## Task 1: Establish an installable package contract

**Inspect:** `vendor/mighty-decks/components/package.json`, `mighty-decks.config.json`, `mighty-decks.lock.json`, `scripts/sync-mighty-decks.mjs`, and the upstream contract in the earlier Git dependency plan.

1. Record the current catalog identities, content version, resource URLs, and audit diagnostics as the compatibility baseline. Re-read the dirty state before implementation.
2. Identify a real reachable immutable upstream revision containing compiled JS, declarations, CSS/fonts, the complete catalog, all required PNGs, docs, CSVs, and license notices. Do not reuse the old `0.1.3` tarball or core/medieval-only archives merely because their download code remains here.
3. Require an exported package root locator (`./package.json`) and a documented resource layout, as specified in the earlier plan. Verify the packed/installed payload, not just files visible in the upstream repository.
4. In a temporary consumer with a dedicated pnpm store, install the exact HTTPS Git revision with pnpm 10.29.3 and the required React peers. Import the catalog and CSS entry, resolve the package root, read docs/CSV, and check the PNG signature for every catalog card's `full/1024` image. Also verify any overlay image variants used by the current renderer.
5. Check installation logs: Components must not regenerate cards, download browsers, or build its library during installation. Repeat with the resulting frozen lockfile. Confirm the payload contains real image bytes, not LFS pointers.
6. If the contract is unavailable, record the specific upstream gap and stop before deleting anything. Upstream packaging work follows its own scope and approval; do not replace this dependency with another vendored copy or a new consumer downloader.

**Exit condition:** A tested full Git SHA and complete package payload are available. A version number alone is insufficient.

## Task 2: Replace workspace linking with the installed dependency

**Modify:** `package.json`, `apps/server/package.json`, `apps/web/package.json`, `pnpm-workspace.yaml`, `pnpm-lock.yaml`.

1. Replace all three Components `workspace:*` values with the same tested reference:

   ```json
   "@mighty-decks/components": "git+https://github.com/tomasreichmann/mighty-decks-components.git#<verified-full-SHA>"
   ```

   Substitute the actual Task 1 revision; never commit the placeholder.
2. Remove only `vendor/mighty-decks/components` from the workspace list. Preserve the `apps/*` and `spec` entries.
3. Run `rtk pnpm install`, then `rtk pnpm install --frozen-lockfile`. Confirm resolution in root, server, and web no longer points into `vendor` and all import the same catalog/content version.
4. Keep the server dependency under production `dependencies`: production resource serving requires the installed package alongside the server. Do not silently substitute web build output if it is absent.

## Task 3: Serve resources from the package

**Modify:** `apps/server/src/app.ts`, `apps/server/test/packageResources.test.ts`; inspect `apps/web/vite.config.ts`, `apps/web/src/cardReference.ts`, `apps/web/src/main.tsx`, `scripts/audit-mighty-decks.mjs`, and `scripts/audit-mighty-decks.test.mjs`.

1. Extend the existing resource tests to compare returned bytes with installed package files. Cover all card families, the repaired Stunts and Asset modifiers, overlay variants, rulebook, fast-session guide, CSV, fonts, and notices. Keep temporary adventure roots.
2. Remove both the vendor docs root and the public/dist resource fallback. Resolve the package relative to the importing server module using the verified export:

   ```ts
   const componentRoot = dirname(fileURLToPath(
     import.meta.resolve("@mighty-decks/components/package.json"),
   ));
   ```

3. Reuse `@fastify/static` to mount only the documented resource directories: `assets`, `generated`, `docs`, and `LICENSES`, under their matching `/mighty-decks/` prefixes. Serve `LICENSE` and `NOTICE` explicitly. Avoid exposing the entire package root, source, or arbitrary `node_modules` files.
4. Preserve existing URLs, MIME types, case-sensitive slugs, and CSS imports. Vite's `/mighty-decks` proxy already targets Fastify; keep it. No copy plugin, public mirror, new dependency, or renderer rewrite is needed.
5. Update any audit filesystem lookup that actually uses a vendor path to package resolution. Reinspect the current file rather than relying on older plans' descriptions. Preserve unresolved-reference diagnostics and legacy comparison inputs.
6. Test missing resources, encoded traversal attempts, and requests for package internals: return 404, never UI HTML or unrelated files. Test module-relative resolution with an external adventure root and a different working directory.
7. Run `rtk pnpm --filter @exiles/server test` and `rtk node --test scripts/audit-mighty-decks.test.mjs`. Expect the same public behavior using installed bytes.

## Task 4: Retain completeness checks; retire synchronization

**Create:** `scripts/verify-mighty-decks.mjs`, `scripts/verify-mighty-decks.test.mjs`.

**Modify:** root `package.json`.

**Remove after replacement checks pass:** `scripts/sync-mighty-decks.mjs`, `scripts/sync-mighty-decks.test.mjs`, `scripts/prepare-mighty-decks.mjs`, `scripts/prepare-mighty-decks.test.mjs`, `scripts/mighty-decks-release.json`, `mighty-decks.config.json`, `mighty-decks.lock.json`.

1. Move the useful full-catalog coverage regression into one small read-only installed-package verifier. Use temporary fixtures for complete payloads, missing Stunt/Asset-modifier images, and missing docs/fonts. No network or writes to installed dependencies.
2. Derive expected `full/1024` image paths from the installed catalog and check required overlay variants used by this application. Check docs/CSV/font/notice availability. Report missing paths and recommend reinstalling the pinned dependency or correcting upstream packaging; never silently repair it.
3. Do not recreate the per-file consumer hash lock, group taxonomy, downloader, staging journal, or Git cache. Use pnpm's lock for dependency resolution and the upstream manifest if additional content validation is needed.
4. Point `components:verify` at the new verifier. Remove `components:update` and `cards:prepare`; replace the latter in `dev` and `build` with `components:verify`. Include the verifier's tests in the root test workflow so `pnpm test` actually runs them as well as workspace tests.
5. Run `rtk node --test scripts/verify-mighty-decks.test.mjs`, then `rtk pnpm components:verify` twice with networking disabled. Expect identical success and no file changes.
6. Remove superseded scripts and metadata only after their useful assertions have replacements. Search active callers first.

## Task 5: Remove redundant managed files and update instructions

**Remove:** owned package copies in `vendor/mighty-decks/components/**` and `apps/web/public/mighty-decks/**`.

**Review/modify:** `.gitignore`, `.gitattributes`, `README.md`, `docs/local-editor.md`, `docs/local-editor-reuse.md`, `docs/mighty-decks-components.md`, `docs/mighty-decks-migration.md`, `reference/mighty-decks/README.md`, and any active authoring links found by search.

1. Review dirty managed files before removal. Preserve unexplained edits; compare against known upstream bytes to distinguish real changes from line-ending normalization. Integrate the recent resource-serving and image-test changes instead of discarding them.
2. Remove the verified managed trees from tracking and disk. Resolve and check absolute paths inside this checkout before recursive Windows operations. Do not pass discovered paths between shells for deletion.
3. Remove obsolete vendoring-only `.gitattributes` entries; preserve unrelated entries. Keep a narrow ignore rule for obsolete public outputs to avoid accidental reintroduction. Remove the obsolete `.cache/mighty-decks` data only if confirmed to be disposable and owned by this workflow; preserve other caches.
4. Remove stale ignored web build output in the disposable verification checkout before rebuilding, so old copied assets cannot hide missing package resources.
5. Document fresh setup as `pnpm install --frozen-lockfile`, then ordinary dev/build/start. Production needs the installed server dependency and normal application output; `apps/web/dist` alone is not a standalone deployment.
6. Document upgrades as changing the same full SHA in the three manifests, installing, verifying, and committing manifests plus pnpm lock. Roll back by restoring the previous pins and matching lockfile, reinstalling, and rebuilding.
7. Keep browser resource links under `/mighty-decks/`. Use the integration guide or pinned upstream references for repository documentation links; do not create replacement rules/CSV mirrors just to make links portable.
8. Mark the old vendoring/bootstrap instructions as superseded and retain historical investigation evidence. Explain that this plan is the Exiles execution scope of the earlier cross-repository plan.

Preserve `reference/scripts/*.mdx`, encounter Markdown, glossary, adventure artwork, and legacy CSV/rules material whose replacement has not been proven. Removing unrelated legacy references is gated by their existing coverage and inbound-link audit; it is not a blanket directory cleanup. Do not rewrite Git history.

## Task 6: Verify without leftover copies

Use a disposable ordinary checkout containing the candidate changes, not a Git worktree. Give it a fresh dependency store and temporary adventure fixtures. It must have no vendor tree, public component mirror, old web `dist`, or custom component cache before installation.

Run:

```powershell
rtk pnpm install --frozen-lockfile
rtk pnpm components:verify
rtk pnpm typecheck
rtk pnpm test
rtk pnpm build
rtk pnpm cards:audit
rtk pnpm --filter @exiles/web test:e2e
rtk pnpm --filter @exiles/web exec playwright test --config playwright.production.config.ts
rtk git diff --check
```

Before browser write tests, confirm both development and production configurations use temporary adventure workspaces. The current production config does not explicitly provide one: adjust fixture startup if needed before running it. Never run write tests against the real encounter corpus.

After installation, disable external networking and verify both development and production behavior. Cards, overlays, all five previously missing Stunts, the card selector, docs, CSVs, and fonts must load. Missing resources remain local 404s. Audit diagnostics must match the recorded baseline unless an explicitly reviewed package change explains a difference.

Check `git ls-files` for the retired vendor/public prefixes: zero tracked files. Search executable code, active docs, and manifests for vendor paths, old sync commands, and custom lock references. Historical plans may retain clearly labeled references. Confirm normal builds do not recreate `apps/web/public/mighty-decks` or copy its full resource tree into web `dist`.

## Acceptance criteria

- One tested immutable dependency supplies Components code, catalog, and complete resources through pnpm.
- No tracked vendor package, public mirror, or consumer resource lock remains.
- Fastify serves package resources directly in development and production, independently of the adventure directory.
- Full-catalog and missing-image regressions remain covered; no core/medieval-only selection returns.
- Installation acquires prebuilt artifacts; ordinary runtime and verification need no network or component generation.
- Fresh-install tests cannot succeed by reading stale copies.
- Existing local work and authored/historical adventure material are preserved.

Record the chosen SHA, package/content versions, validation results, and before/after tracked file counts when implementing. No runtime changes, dependency installation, or file deletions are part of writing this plan.
