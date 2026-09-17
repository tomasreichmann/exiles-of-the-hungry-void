# Mighty Decks component migration audit

> **Superseded for runtime delivery:** this 2026-09-17 audit preserves the former vendoring investigation. Components now come from the immutable pnpm Git dependency described in [the integration guide](mighty-decks-components.md); no release archive, managed public mirror, or consumer resource lock is active.

Audit date: 2026-09-17. Run `node scripts/audit-mighty-decks.mjs` to refresh the
read-only inventory. Add `--strict` in CI or before an upgrade to make unresolved
encounter references fail the command.

## Accepted release inputs

The pinned package is the public GitHub release package because npm does not yet
publish `@mighty-decks/components@0.1.3`. It is installed from
[`runtime.tgz`](https://github.com/tomasreichmann/mighty-decks-components/releases/download/v0.1.3/runtime.tgz)
with SHA-256 `cb5f76aac06ef48eb44f762b81bf5d00d6aea3441c6d2bc5efce1a009e8d5073`.
The package reports version `0.1.3` and content version `2026-09-16`.

The fixed official PNG inputs are:

| Archive | SHA-256 | Inventory |
| --- | --- | --- |
| [`mighty-decks-components-0.1.3-png-en-core.tar.gz`](https://github.com/tomasreichmann/mighty-decks-components/releases/download/v0.1.3/mighty-decks-components-0.1.3-png-en-core.tar.gz) | `5bc57a189aacefb7ef69d709a6818b2f583d70282df55ea93d5195c716662df0` | 654 PNGs |
| [`mighty-decks-components-0.1.3-png-en-medieval.tar.gz`](https://github.com/tomasreichmann/mighty-decks-components/releases/download/v0.1.3/mighty-decks-components-0.1.3-png-en-medieval.tar.gz) | `f099815c5650819755f101de73978bc8e5b3931b702ff8c9c47b1820809451a7` | 141 PNGs |

The release manifest records 795 generated images across the two archives. The
preparation task must verify both digests before extraction, use both archives,
and preserve their attribution files. The legacy `runtime-assets` archive is not
the source for this migration.

## Catalog coverage

The package catalog has 265 cards: 5 outcomes, 11 effects, 56 stunts, 44 actor
bases, 16 actor roles, 24 actor specials, 69 asset bases, 16 asset modifiers and
24 counters. It preserves case-sensitive slugs such as `senseDanger`.

Version 0.1.3 resolves the previous actor-mechanics gate: actor roles and
specials now carry their mechanical descriptions. The legacy actor CSV's 40
rows have a family-qualified match. Keep that CSV until the later reference
migration has completed its inbound-reference checks; it is not a runtime
fallback.

The legacy data is still broader in some families: outcomes have two changed
slugs (`special`, `partial`), effects have four unmatched rows, and 42 of 98
legacy stunts do not have an exact package slug. Asset rows all match. These
are migration findings, not permission to rewrite rules or create local package
substitutes.

## Encounter references

The audit finds these eight unresolved package keys in current encounters:

- `ActorCard:enraged-mallowtail-pack`
- `ActorCard:mallowtail-rusher`
- `ActorCard:alpha-mallowtail`
- `AssetCard:smuggler-rescue-debt`
- `CounterCard:void-pressure`
- `AssetCard:recorded-void-pattern`
- `AssetCard:relief-ration-pallet`
- `AssetCard:current-system-star-chart`

All current `modifierSlug` references resolve specifically to `asset-modifier`.
The audit also inventories Markdown/MDX card syntax, legacy CSV fields and local
artwork paths. It intentionally reports unresolved references instead of mapping
them to similar standard cards.

## Verification record

On 2026-09-17, `pnpm cards:prepare`, `pnpm typecheck`, `pnpm test`, `pnpm build`,
the isolated Vite Playwright suite, and the equivalent built-Fastify Playwright
suite were run. Both browser modes loaded the prepared v0.1.3 PNG resources over
loopback. The eight unresolved encounter keys above remain the accepted audit
baseline; strict audit mode rejects them so they cannot be silently treated as
standard package cards.

The package-resource API test uses an empty temporary adventure workspace. It
requests representative 1024px faces from every core family (outcome, effect,
stunt, actor base/role/special, asset base/modifier and counter), plus the
medieval gambeson face. It also verifies a prepared guide, CSV and font, and
checks that absent or traversal-like paths are 404 responses rather than editor
HTML.

## Resource ownership

Package resources must be generated under `apps/web/public/mighty-decks/` and
are disposable build output. The existing `assets/` tree includes adventure
characters, scenes, maps, music and custom stunt art; none of it is presumed to
duplicate package content. No project asset is removed by this audit.
