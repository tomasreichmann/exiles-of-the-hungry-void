# Prebuilt Components Git Dependency Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build Components locally, commit its distributable files once upstream, and let Exiles and Mighty Decks AI Storyteller install the same pinned Git revision without publishing, GitHub Actions, dependency builds, or committed consumer copies.

**Architecture:** Make the Components repository root an installable package with committed JavaScript, declarations, artwork, PNGs, CSVs, and documentation. Both consumers use ordinary pnpm Git dependencies and serve package resources from `node_modules`; their normal application builds remain. Preserve existing URLs and component APIs, including Storyteller's legacy artwork URLs and package CSS font references.

**Tech Stack:** Node.js, pnpm 10, Git, React 18, Vite 6, TypeScript, Fastify, existing Node/tsx tests, Storyteller's Vite PWA plugin.

---

## Scope and evidence

This is a plan, not a completed migration. Only this document is created during planning. Work in the current checkouts; do not create worktrees. Inspect each repository's instructions and dirty state before implementation, and preserve unrelated staged and unstaged changes. Do not import encounters into Storyteller, modify persisted adventures, deploy, publish, or push as part of merely writing this plan.

Repositories inspected on 2026-09-17:

| Repository | Local checkout | Observed state |
| --- | --- | --- |
| Exiles | `C:/Projects/exiles-of-the-hungry-void` | Components `workspace:*` in root, web, and server; vendored runtime plus public resources; custom synchronization and lockfile; ongoing row/overlay edits |
| Components | `D:/projects/mighty-decks-components` | HEAD `5961acdea235e623779352e3ff59d39b551873ff`; package version `0.1.5`; generated root directories ignored, committed `distribution/` copies; root `files` omits PNGs and most artwork |
| Storyteller | `C:/Projects/mighty-decks-ai-storyteller` | HEAD `db864383003276cb781ef2fd4b52764c2353332b`, with substantial local migration changes; web uses vendored Components; server currently has no direct Components dependency |

These observations include working-tree changes, not just the recorded commits. Re-read files at implementation time. The public [Storyteller repository](https://github.com/tomasreichmann/mighty-decks-ai-storyteller) was also checked, but local integration files provide the detailed evidence here.

This replaces the distribution mechanism in `2026-09-17-first-run-component-bootstrap.md`. It preserves the UI behavior in `2026-09-17-card-rows-and-overlays.md`; that plan's references to prepared local files should be interpreted as installed package resources after migration.

### Compatibility findings that must shape implementation

- Exiles' `apps/server/src/app.ts` serves `/mighty-decks/` from `apps/web/public` or `dist`. Its Vite configuration already proxies this URL prefix. `scripts/audit-mighty-decks.mjs` imports the catalog but reads the package manifest through a hard-coded vendor path.
- Storyteller imports `@mighty-decks/components/react` in `GameCardView.tsx` and `RulesCardComposition.tsx`, and package CSS in `main.tsx`. Some renderers pass `assetBaseUrl=""`; others use the package default `/mighty-decks/assets`.
- Storyteller's custom Actor/Asset/Counter components and stored content also use root-relative artwork URLs. For example, `apps/web/src/data/actorCards.ts` and `apps/server/src/adventureModule/import/translateExilesAdventureModule.ts` produce `/actors/base/...`. Changing only the package dependency would leave duplicate public artwork or broken images.
- Storyteller's `RulesIndexPage.tsx` imports a copied rulebook from `docs/`. `scripts/sync-rules-docs.mjs` depends on the custom `mighty-decks.lock.json`, so removing that lock requires replacing the documentation mirror workflow too.
- Storyteller serves production web files through the wildcard route in `apps/server/src/index.ts`; it does not currently use `@fastify/static`. Its Vite proxy has no `/mighty-decks` entry. Its PWA has build-based precaching, but the inspected configuration does not explicitly include PNGs. Measure existing offline behavior rather than assuming all public artwork is cached.
- Components' `distribution:prepare` builds runtime/data but copies existing PNGs. It does not prove those PNGs were regenerated for changed inputs. The replacement release command must explicitly generate or validate PNG freshness.

## Selected package contract

Use one repository and one Git revision for code and assets. A second asset repository introduces version coordination without helping the present requirement. A pnpm Git subdirectory package is possible, but a root package avoids relying on subdirectory installation behavior across the two pinned pnpm versions.

The final upstream layout is:

```text
package.json
src/                        # Authored component source
resources/                  # Authored generation inputs
dist/                       # Committed compiled JS, declarations, CSS, font outputs
assets/                     # Committed prepared artwork used by React renderers
generated/
  csv/
  png/
  manifest.json
  png-manifest.json
docs/en/                    # Canonical documentation, installed directly
skills/mighty-decks-components/
LICENSE, NOTICE, LICENSES/
```

Do not keep a second committed `distribution/runtime` or `distribution/public` tree after both consumers migrate. Package files and generated outputs have one delivery location. Authored inputs and derived outputs are intentionally different roles; do not delete source artwork or historical reference material merely because it resembles an output. Where preparation only duplicates unchanged source bytes, reuse the canonical source or adjust output paths instead of retaining redundant delivery copies. Audit emitted fonts as well as PNGs.

Preserve existing root, `./react`, `./styles.css`, `./export`, `./csv/*`, and CLI exports. Add these explicit resource exports:

```json
{
  "./package.json": "./package.json",
  "./assets/*": "./assets/*",
  "./generated/*": "./generated/*",
  "./docs/*": "./docs/*",
  "./NOTICE": "./NOTICE",
  "./LICENSE": "./LICENSE",
  "./LICENSES/*": "./LICENSES/*"
}
```

Use a `files` allowlist containing `dist`, `assets`, `generated`, `docs/en`, the existing skill, and notices. Inspect the actual packed file list; inclusion in Git alone is insufficient. Keep React external and declared as a peer dependency. The browser entry must not acquire Node filesystem imports.

Keep generation manual. Rename root `build` to `build:library` and update its callers. Do not define `prepare`, `prepack`, `preinstall`, `install`, or `postinstall`, or add root `workspaces`. npm documents those fields, including `build`, as possible Git dependency build triggers; actual no-build behavior must also be tested with each consumer's pinned pnpm version. Do not solve this by disabling all dependency scripts in either application.

The existing exact Node engine declaration `22.14.0` needs review against Storyteller's Render Node `22.22.0` and Exiles' supported Node runtime. Declare the range actually validated; do not silently claim support for untested majors.

Each consumer pins a full commit SHA using:

```json
"@mighty-decks/components": "git+https://github.com/tomasreichmann/mighty-decks-components.git#<40-character-release-commit>"
```

The placeholder must be replaced with a real reachable commit. A human-readable tag may accompany it upstream. The pnpm lockfile records dependency resolution; do not maintain a second consumer revision lock. For Exiles, use the same literal reference in root, web, and server; for Storyteller, web and server, plus any script-owning workspace that directly imports the package. No new version-management abstraction is needed.

## Task 1: Make upstream artifacts directly installable

**Repository:** Components.

**Files:** `package.json`, `.gitignore`, `vite.config.ts`, `scripts/prepare-distribution.mjs`, `scripts/verify-distribution.mjs`, their existing tests (`tests/distribution.test.ts`, `tests/package-surface.test.ts`, `tests/consumer-sync.test.ts`, `tests/hooks.test.ts`), and the existing generation scripts as needed. Create `tests/git-install.test.mjs` for the install contract.

1. Record current public exports and the resource paths required by both consumers. Add a package-surface check covering React, CSS, CSV, PNG, documentation, notices, and compiled CLI entries. Initially demonstrate the missing PNG/resource exports.
2. Change the package exports and `files` as specified above. Keep module-relative CLI resource lookups working with the installed layout.
3. Rename `build` to `build:library`. Find and update all script, hook, test, and documentation callers. Keep ordinary validation commands available.
4. Replace distribution copying with an explicit `release:prepare` command that runs asset preparation, data generation, `build:library`, and PNG generation in dependency order, then validates all required outputs. Reuse existing generators and their incremental support; do not create another export engine.
5. Make `release:check` read-only: check generated catalog/PNG coverage and input fingerprints, required files, exports, and absence of automatic build hooks. A stale or missing PNG must fail with the manual regeneration command. Do not hash a manifest into itself or embed the final commit SHA in an artifact that must be committed to create that SHA.
6. Track the canonical installed outputs and keep temporary exporter files ignored. Preserve package-relative CSS/font URLs. Transition old `distribution:*` commands and optional hooks to the new commands; do not let a consumer install invoke them.
7. Generate once locally. Verify representative outcome, effect, stunt, Actor base/role/special, Asset base/modifier, and counter images against the catalog, including transparency and dimensions.

Run from Components:

```powershell
rtk pnpm release:prepare
rtk pnpm release:check
rtk pnpm typecheck
rtk pnpm test
```

Expected: complete installable artifacts; generation is explicit; checks never repair outputs silently. Keep the old committed distribution only until the consumer compatibility checks pass, then remove it in Task 7.

## Task 2: Prove Git installation without generation

**Repository:** Components; test consumers are temporary directories.

**Files:** `tests/git-install.test.mjs`, `tests/package-surface.test.ts`, `package.json` test commands.

1. Create a temporary Git fixture from the intended tracked package files, commit it there, and install its exact `git+file` revision into an isolated consumer with React 18. Do not use `file:../components`, a workspace link, or an existing `node_modules`: those can hide packaging errors.
2. Run the fixture using pnpm `10.0.0` (Storyteller) and `10.29.3` (Exiles), with fresh dedicated stores. The test runner accepts the package-manager executable/version explicitly. Capture installation logs and verify that no Components generation, Vite library build, Playwright browser installation, or Components development dependency installation occurs.
3. Import catalog and React exports, resolve the exported manifest, read a CSV and rulebook, and check a PNG's signature. Build a tiny Vite consumer importing package CSS and one image; ensure its font URLs resolve. Exercise the existing CLI's documented read-only operation.
4. Hash installed files against the intended upstream artifacts. Assert required files are real content, not Git LFS pointer text. Do not require LFS for this distribution.
5. Repeat installation from a clean consumer with its frozen lockfile. After a reviewed upstream commit becomes reachable, repeat using the real HTTPS Git URL; a local fixture alone does not validate hosting/authentication behavior.

Run the new integration test with `rtk node --test tests/git-install.test.mjs` after exposing its documented package-manager parameters. Expect all exported files without build tooling. A package tarball inspection is useful but does not replace this Git-install test.

## Task 3: Replace Exiles vendoring with package resolution

**Repository:** Exiles.

**Files:** root `package.json`, `apps/web/package.json`, `apps/server/package.json`, `pnpm-workspace.yaml`, `pnpm-lock.yaml`, `apps/server/src/app.ts`, `apps/server/test/packageResources.test.ts` (new), `scripts/audit-mighty-decks.mjs`, `scripts/audit-mighty-decks.test.mjs`, `.gitignore`, `README.md`, `docs/local-editor.md`, `docs/mighty-decks-components.md`.

1. Replace all three Components `workspace:*` references with the tested revision. Remove only the Components vendor entry from `pnpm-workspace.yaml`. Regenerate `pnpm-lock.yaml` with Exiles' pinned pnpm.
2. Resolve the installed package from the importing workspace, without assuming a hoisted `node_modules` layout:

   ```ts
   const componentsRoot = dirname(
     fileURLToPath(import.meta.resolve("@mighty-decks/components/package.json")),
   );
   ```

3. Replace `packageResourcesRoot()` with static registrations for `/mighty-decks/assets/` and `/mighty-decks/generated/`, rooted at the corresponding package subdirectories. Serve notices at their existing URLs explicitly. Do not expose the entire package or all of `node_modules` over HTTP. Reuse `@fastify/static` with `decorateReply: false`.
4. Leave the existing Vite `/mighty-decks` proxy and card URL construction intact. Retain row/overlay changes and missing-card diagnostics. Return a clear startup error for a missing required package directory rather than searching stale public/vendor copies.
5. Change the audit script's manifest lookup to the package export. Preserve its historical CSV comparison inputs under `reference/`; those are reference snapshots, not the new runtime distribution.
6. Remove sync prerequisites from `dev` and `build`, including `cards:prepare`/`components:verify` where they only validate vendored files. Normal app/spec compilation stays. Update commands in documentation.
7. Add focused HTTP tests: representative PNG/CSV/artwork/notices return expected content; missing resources return 404; traversal cannot expose `package.json` or unrelated files. Run tests against a temporary adventure workspace, with vendor/public copies absent from the fixture.

Run:

```powershell
rtk pnpm install
rtk pnpm typecheck
rtk pnpm test
rtk pnpm cards:audit
rtk pnpm build
rtk pnpm --filter @exiles/web exec playwright test --config playwright.card-layout.config.ts
```

Expected: current cards and composed overlays work in Run/Edit, and production `pnpm start` serves resources from the installed package. Browser write tests use temporary encounters only.

## Task 4: Migrate Storyteller resource delivery without breaking URLs

**Repository:** Storyteller.

**Files:** `apps/web/package.json`, `apps/server/package.json`, `pnpm-workspace.yaml`, `pnpm-lock.yaml`, `apps/server/src/index.ts`, `apps/server/src/registerComponentResources.ts` (new), `apps/server/test/componentResources.test.ts` (new), `apps/web/vite.config.ts`, `apps/web/src/components/adventure-module/GameCardView.tsx`, `render.yaml`, and `.gitignore`.

1. Pin the same Components revision in web and add it as a direct production dependency of server. Remove the vendor workspace entry. Do not change unrelated `@mighty-decks/spec` workspace dependencies.
2. Add a small resource-route registration before the existing production SPA wildcard. Use the same package-root resolution as Exiles. Prefer `@fastify/static` compatible with Fastify 5 for bounded directory mounts rather than adding another custom file-serving implementation.
3. Serve `/mighty-decks/assets/`, `/mighty-decks/generated/`, and explicit notices. Add corresponding Vite proxies for development, preserving the existing backend-port configuration.
4. Inventory Storyteller's existing public resource directories and references. Map each legacy URL prefix whose files are owned by Components to that package's asset directory. Examples include `/actors/` and `/backgrounds/`; derive the full list from actual files, not these examples alone. Add the same bounded prefixes to Vite's proxy map. Do not proxy `/assets/` wholesale: it can conflict with Vite's compiled application assets.
5. Retain existing stored URLs through these aliases, including the import translator's `/actors/base/...` output. Confirm each removed consumer file has an equivalent upstream resource. Preserve Storyteller-only boards, tokens, adventure artwork, uploads, and other assets that are not in Components; move a genuinely shared missing resource upstream before removing its only copy. Mixed directories require explicit file ownership/fallback behavior rather than a blanket route that hides local assets.
6. Normalize packaged `GameCardView` instances to the standard asset base where appropriate, while retaining aliases for custom cards and persisted records. Do not replace Storyteller's custom Actor/Asset/Counter implementations or migrate game-state schemas in this task.
7. Test both default and empty `assetBaseUrl` behavior, packaged CSS/font requests, legacy Actor URLs, custom images, missing-file 404s, traversal rejection, and SPA fallback. Register routes even when web `dist` is absent, so development works.
8. Check `render.yaml`'s filtered frozen install includes the server's direct package dependency. Keep it present at runtime if production pruning is used. Run the documented build commands locally on a clean Linux checkout/container; no hosted deployment or GitHub Action is required.

Expected: `/rules`, module previews, and campaign cards retain their current rendering and saved image references. The deployed server can access package resources after build without a Components checkout or exporter.

## Task 5: Remove Storyteller's documentation mirror dependency

**Repository:** Storyteller.

**Files:** `apps/web/src/routes/RulesIndexPage.tsx`, root `package.json`, `apps/web/package.json`, `scripts/sync-rules-docs.mjs`, `scripts/sync-rules-docs.test.mjs`, `docs/rules-source.json`, the two mirrored Markdown documents under `docs/`, and referring documentation/scripts discovered with `rg`.

1. Replace the copied rulebook import with:

   ```ts
   import canonicalRulebook from
     "@mighty-decks/components/docs/en/mighty-decks-rulebook.md?raw";
   ```

2. Search for consumers of `mighty-decks-fast-session-storyteller-system-prompt.md`; use the package's exported document path for runtime reads/imports, and upstream/package references for human-facing documentation. Keep Storyteller's own authored prompts untouched.
3. Remove `docs:rules:check` from `prebuild`/`pretypecheck` once direct imports are validated. Replace mirror/provenance tests with a focused test that the installed documentation is available and renders correctly. The dependency reference and pnpm lockfile now identify the revision.
4. Remove the sync script, obsolete copied canonical documents, and `rules-source.json` only after every reference has been migrated. Do not copy documents back during installation or build.

Run Storyteller's `rtk pnpm typecheck`, `rtk pnpm test:web`, `rtk pnpm -C apps/server test`, and `rtk pnpm build`. Expect the rules page to use documentation from the same package revision as its illustrated cards, with no custom distribution lock required.

## Task 6: Preserve Storyteller PWA behavior and validate both consumers

**Files:** Storyteller `apps/web/vite.config.ts` and focused browser fixtures/tests using its existing test tooling; Exiles' existing local-only and card-layout browser tests.

1. Establish the actual offline baseline before removing public copies. Inspect generated service-worker precache entries and test a previously visited rules page with representative card art offline.
2. Preserve the measured offline baseline. If shared resources were precached, supply package-manifest-derived URL/revision entries to the existing PWA configuration where needed; this reads committed data during the normal web build and does not generate or copy assets. If artwork was not available offline before, record that limitation and do not expand this migration into a new offline feature. Avoid precaching the entire newly installed PNG catalog.
3. Ensure legacy aliases used by stored content are covered where required. Use per-file hashes for revisions so unchanged URLs receive updated content after a package upgrade. Keep new-service-worker activation consistent with the existing PWA update flow.
4. Test online load, offline revisit, and an upgrade between two fixture package revisions. Assert both canonical and legacy asset URLs display the correct version without mixing cached old artwork with new catalog data. Do not treat successful HTTP status alone as image validation; decode PNGs and wait for fonts.
5. In clean temporary consumer copies without vendor/public shared files, run normal install, dev, build, and production start with each pinned pnpm version. Verify local operation after installation without external card requests or generation.
6. Check Storyteller's single-service Render build sequence on Linux and Exiles' Windows flow. Keep normal application compilation distinct from forbidden Components generation during installation.

Compatibility is established only when these checks pass. Writing this plan and inspecting the consumers does not establish runtime success.

## Task 7: Remove obsolete distribution plumbing and document updates

**Both consumers:** remove owned `vendor/mighty-decks/components` files, copied shared files in `apps/web/public/mighty-decks`, `scripts/sync-mighty-decks.mjs` and its obsolete tests, `mighty-decks.config.json`, `mighty-decks.lock.json`, and obsolete package scripts after replacement checks pass. Remove any additional verified shared artwork copies identified in Storyteller. Update ignore rules, README, and relevant integration/deployment docs.

**Components:** remove the duplicate committed `distribution/` delivery tree, obsolete distribution-copy tests/scripts, and old consumer-sync documentation after both migrations pass. Retain the new read-only release checker and Git-install test. Update `README.md` and the package's shipped integration skill to describe the root Git package, resource exports, and explicit release commands.

1. Inventory tracked and staged managed files before deletion. Current repositories contain ongoing work; never use blanket clean/reset or stage unrelated changes. For recursive Windows operations, resolve and verify targets stay inside the intended repository first.
2. Audit remaining references to vendor paths, custom locks, sync commands, copied rulebook paths, and duplicate runtime CSV/PNG locations. Historical plans may retain history but should link to this replacement plan.
3. Preserve Exiles' reference `.mdx` and historical CSVs, and Storyteller's authored/persisted content. Those are not managed package outputs. Do not rewrite history to remove previous versions.
4. Repeat the clean-install verification after deletion; do not rely only on a workspace with old files still present.
5. Document the final routine:

   - Components: edit inputs, run `pnpm release:prepare`, run checks, review outputs, commit, then push the approved revision/tag.
   - Consumer: change the Components Git SHA consistently across importing workspaces, run `pnpm install`, run normal checks, and commit dependency declarations plus `pnpm-lock.yaml`.
   - Fresh checkout: `pnpm install --frozen-lockfile`, then the normal dev/build command. No component sync, PNG generation, browser download, or manual resource copy.
   - Rollback: restore the previous dependency reference and matching lockfile, reinstall, and rebuild the consumer. Do not repair versions by copying individual PNGs.

Keep producer changes and the two consumer migrations as separately reviewable commits. Do not remove compatibility with old pinned Components revisions by rewriting tags. A Git dependency installs the package payload as a whole; the former `mode`/`groups` download selection disappears. Record installed size and install duration, but split packages only if measured size later justifies it.

## Acceptance checklist

- [ ] One upstream revision contains matching compiled React components, CSS/fonts, catalog, CSVs, PNGs, documentation, and notices.
- [ ] Both pinned pnpm versions install that revision into `node_modules` without building Components or installing its development toolchain.
- [ ] Exiles has no runtime dependency on vendored/public copies and retains working card rows and overlays.
- [ ] Storyteller supports packaged and custom cards, legacy saved artwork URLs, direct rulebook imports, PWA caching, and its production server layout.
- [ ] Consumer repositories track dependency metadata, not managed copies of package assets or canonical documentation.
- [ ] Normal application builds remain sufficient; no GitHub Actions, registry publication, generated release tarball committed to Git, or extra consumer asset-generation command is required.
- [ ] Missing files, stale producer output, and invalid resource requests fail clearly; tests cannot pass by reading leftover copies.
- [ ] Only intended migration files change; adventure scripts, saved campaigns, and unrelated work are preserved.

## Reference documentation

- [pnpm 10 package sources](https://pnpm.io/10.x/package-sources): Git revisions and package installation syntax.
- [npm package.json Git dependencies](https://docs.npmjs.com/cli/v11/configuring-npm/package-json/#git-urls-as-dependencies): build-triggering fields and prebuilt-artifact guidance.
- [Vite static asset handling](https://vite.dev/guide/assets): package imports, raw document imports, and application build asset handling.
- [Vite PWA precaching](https://vite-pwa-org.netlify.app/guide/service-worker-precache): default resource selection and explicit precache configuration.
