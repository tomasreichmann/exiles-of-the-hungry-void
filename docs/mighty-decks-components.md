# Mighty Decks components

## Git delivery plan (2026-09-17)

The current dependency already avoids the npm registry: root, server and web
install the `v0.1.3/runtime.tgz` GitHub release asset. Keep those working pins
until a verified Git distribution is available.

The proposed replacement is a prebuilt distribution commit in the upstream
repository, installed as:

```json
{
  "@mighty-decks/components": "git+https://github.com/tomasreichmann/mighty-decks-components.git#<FULL_DISTRIBUTION_COMMIT_SHA>"
}
```

This is an example, not an available release pin. Source commits currently omit
the exported build files and cannot be substituted directly. The upstream
[Git distribution implementation plan](../../mighty-decks-components/docs/plans/2026-09-17-git-distribution.md)
defines the generated distribution branch, checks and removal of npm publishing
from the release workflow. pnpm and normal third-party dependencies remain.

Migration must update all three package dependencies, the lockfile and
`scripts/mighty-decks-release.json` together. Extend the release record with
the package spec, source/distribution commits and content version; replace
the hard-coded `0.1.3` preparation validation with checks against that record,
the installed package and the matching PNG manifests. Keep real verified
archive digests and reject mixed releases before replacing public resources.

The editor continues to use fixed core/medieval PNG faces and package catalog
data. Git delivery does not require a renderer or Markdown migration. Other
projects using the React renderers also need the matching runtime-art archive;
installing the Git package alone does not supply that artwork.

After migration, run the preparation/audit tests, `pnpm cards:prepare` twice,
`pnpm cards:audit`, `pnpm typecheck`, `pnpm test`, `pnpm build` and
`pnpm test:e2e`. Compare unresolved references with the existing audit baseline.
Verify offline runtime and temporary adventure-root resource serving. Roll back
by restoring the previous dependency specs, lockfile and release metadata
together, reinstalling with the frozen lockfile and preparing resources again.

## Current v0.1.3 usage

Standard Mighty Decks cards in this repository come from release `v0.1.3` of
`@mighty-decks/components`. The editor uses the package catalog and prepares
the matching core and medieval PNG archives locally; generated files under
`apps/web/public/mighty-decks/` are disposable and must not be edited.

Run this after installing dependencies and whenever the release pin changes:

```powershell
pnpm cards:prepare
```

The command verifies the archived SHA-256 digests in
`scripts/mighty-decks-release.json`, caches the downloads in `.cache/`, and
serves resulting images at `/mighty-decks/generated/png/` during local editor
use. Runtime makes no external card-art requests.

Use existing `<GameCard type="..." slug="..." />` Markdown syntax. The
package catalog remains case-sensitive; use `pnpm cards:audit` to report
unresolved references before authoring a migration. Asset modifiers are valid
only as `modifierSlug` values on an asset base. Counters may carry an optional
`title`, while their numeric state stays in encounter prose.

To upgrade, pin the replacement package and every associated archive digest
together, run `pnpm cards:prepare`, `pnpm cards:audit`, and the editor checks.
The package licence and notices are copied into the generated resource tree.
