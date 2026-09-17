# Mighty Decks Component Issues — Agent Handoff

Audit date: 2026-09-17. Consumer: `C:\Projects\exiles-of-the-hungry-void`.

Upstream repository: https://github.com/tomasreichmann/mighty-decks-components

Installed package: `@mighty-decks/components` **0.1.5**, content version **2026-09-16**. Consumer lock commit: `fd6af844271a2aaaad04833f3d97f2ab1d9f5ffa`.

This is an investigation/fix handoff, not a claim that every symptom originates upstream. Read the package's own agent instructions before changing it. Do not edit this consumer's generated assets or vendored bundles as the durable fix.

## Reproduction context

- [Carl's emergency](http://127.0.0.1:5417/ui/?document=carls-very-convenient-emergency): three Permanent upgrades near the end.
- [Large example](http://127.0.0.1:5417/ui/?document=example-large): Surge and unresolved custom Actors/debt.
- [Patchwork Yard](http://127.0.0.1:5417/ui/?document=patchwork-yard): standalone Hidden, Healing, and several layered upgrades.
- [Sable Junction](http://127.0.0.1:5417/ui/?document=sable-junction): Comfort.

The editor uses catalog data plus individual exported PNGs, not the package React AssetCard renderer. `apps/web/src/cardReference.ts` resolves images at `/mighty-decks/generated/png/en/<family>/<slug>/full/1024.png`. `apps/web/src/cards.tsx` emits these images, and `apps/web/src/styles.css:33` places all layers in grid cell `1 / 1` at equal width.

Initial live DOM inspection confirmed Carl's three upgrade pairs all loaded their two images successfully. The large example had 11 unresolved placeholders and loaded standard card images. Later the preview API became unavailable; visual overlap/typography evidence is from the user's screenshots plus local implementation inspection. Package React rendering has not been exercised in a live upstream harness during this audit.

## MD-01 — Asset modifier body overlaps base body in PNG compositions

**Priority:** high. **Owner:** package exported-face contract, with consumer integration verification.

Minimal consumer reproductions:

```mdx
<GameCard type="AssetCard" slug="base_artillery_weapon" modifierSlug="base_permanent" />
<GameCard type="AssetCard" slug="base_package" modifierSlug="base_permanent" />
<GameCard type="AssetCard" slug="base_tools" modifierSlug="base_permanent" />
```

Actual: both body texts occupy the same region. “Makes a consumable permanent” is printed over artillery instructions, Package text, or Tools text. Titles appear in separate adjective/noun positions; successful image loading does not establish a valid composition.

Local source evidence: `vendor/mighty-decks/components/dist/react/index.js:57–68` routes generic catalog `asset-modifier` body text into `nounEffect`, whereas `actor-special` routes its text into `adjectiveEffect`. Base cards also use `nounEffect`. The standalone exports are then composited directly by this consumer. The React AssetCard path separately uses the modifier as `adjectiveEffect`; compare the two paths in the upstream source. This identifies a concrete slot mismatch, though regenerated exports still need visual verification.

Expected: matching full-face base/modifier exports compose into a single readable card with nonoverlapping title, art, base rule, and modifier rule, consistent with React AssetCard. If standalone PNGs are not intended to compose, document that contract and supply an explicit supported composition/export route for consumers.

Fix/verification:

1. Reproduce in an upstream temporary harness with the three combinations above and a semantically valid `base_healing` + `base_permanent` pair. Also cover Tools + Hidden and Resources + Insulating.
2. Compare generic catalog export and React AssetCard layout slots. Fix source and regenerate distributions; do not move text in the consumer using image offsets/crops.
3. Test at native export size and the actual approximately 204px display width. Both descriptions must be separately readable; one cannot be hidden to “fix” overlap.
4. Add coverage for all Asset modifiers' text slots and representative Actor base+role/base+special combinations. No broken layered Actor composition was live-reproduced in this corpus: existing Actor references are role-only or unresolved, so treat Actor layering as regression coverage, not an established additional bug.

## MD-02 — Healing, Comfort and Surge print literal backslash-n

**Priority:** medium. **Owner:** upstream catalog data and export.

Affected IDs: `asset-base:base_healing`, `asset-base:base_comfort`, `asset-base:base_surge`.

Actual: each card prints `Consumable.\n...` instead of a line break. The installed catalog's `body` and `description` contain literal backslash + `n` characters, not an actual newline. This matches the supplied images and is independently observable before rendering.

Expected: “Consumable.” followed by properly separated instructions, without escape characters. Preserve wording and mechanical values.

Fix/verification: repair the authoritative catalog source; regenerate catalog/CSV/manifest/PNG outputs. Check decoded data for real newlines, then verify React text layout preserves them where needed (normal HTML whitespace can collapse actual newlines). Confirm all three PNGs at full and compact supported layouts/sizes. Do not merely replace text in this consumer's descriptions: its normal rendering uses PNGs.

## MD-03 — Complication footer is difficult to read at encounter size

**Priority:** low/medium visual QA. **Owner:** upstream typography/export. **Status:** screenshot-supported concern; clipping is not yet proven.

ID: `effect:complication`; inspect `effect/complication/full/1024.png` at approximately 204px width.

Actual: the supplied screenshot has a large gap beneath the short main rule and a densely packed bold footer very close to the lower edge. This is not the same body-overlap failure as MD-01.

Source evidence: the installed renderer reserves main text at `y=194, height=84` and footer at `y=280, height=38`, shrinking from 11 to a minimum of 8 logical pixels. The Complication's long secondary rule lives in the footer. The fit algorithm stops at the minimum font size even if text still overflows, and the container hides overflow.

Expected: all footer words remain visible and comfortably readable at normal card display size. Preserve the rule and hierarchy; improve region allocation/wrapping only if the upstream reproduction confirms insufficient fit. Check font loading and actual exported image, not only a DOM snapshot. Add a long-footer case to visual regression coverage if a fix is made.

Removing basic Effect embeds in encounters reduces exposure but does not resolve a package typography problem.

## Consumer and authoring issues — do not misfile as missing package cards

### EX-01 — Custom references absent from the standard catalog

**Owner:** encounter authoring. **Priority:** high.

| File | Missing references | Occurrences |
| --- | --- | ---: |
| `encounters/example-large.md` | `ActorCard:enraged-mallowtail-pack` | 4 |
| Same | `ActorCard:mallowtail-rusher` | 3 |
| Same | `ActorCard:alpha-mallowtail` | 2 |
| Same | `AssetCard:smuggler-rescue-debt` | 2 |
| `encounters/example-medium.md` | `CounterCard:void-pressure` | 10 |
| Same | `AssetCard:recorded-void-pattern` | 1 |
| `encounters/example-small.md` | `AssetCard:relief-ration-pallet` | 1 |
| `encounters/last-stop-exchange.md` | `AssetCard:current-system-star-chart` | 1 |

Total: 24 embeds, 8 unique keys. The large example's 11 placeholders are catalog-resolution failures; loading more PNGs will not resolve them. Use the [encounter revision plan](2026-09-17-encounter-component-revision.md) for exact replacements. Do not add adventure-specific keys to the generic package just to suppress these diagnostics.

### EX-02 — Overlay-only Actors and Hidden Asset are accepted without diagnostics

**Owner:** encounter authoring plus optional consumer validation hardening. **Priority:** high.

`carls-very-convenient-emergency.md:111,191` and `dead-mans-cargo.md:282,291` use `ActorCard slug="minion"` / `slug="stalker"`. Those are role-family faces and contain no base. `patchwork-yard.md:205` uses `AssetCard slug="base_hidden"` alone: the transparent title/art/rule shown in the screenshot is the modifier, not a missing background download.

Expected in encounter authoring: Actor base + at most one role/special, Asset base + optional modifier. Fix the source embeds. If hardening the consumer, update `apps/web/src/cardReference.ts` and `scripts/audit-mighty-decks.mjs` so standalone overlays are flagged for encounter use. Do not forbid legitimate standalone modifier previews in the upstream component library.

### EX-03 — Custom Counter titles are dropped on successfully loaded PNGs

**Owner:** consumer renderer. **Priority:** medium. **Status:** source and live accessibility-label evidence; visual title derives from fixed PNG.

Repro: `<GameCard type="CounterCard" slug="danger" title="Station Overrun" />` in Carl, or `slug="time" title="Solar Heat"` in the large example.

The renderer accepts `title`, but successful image rendering uses only catalog layer titles and pre-rendered PNGs. Live labels were “Danger” and “Time”; `title` is passed to fallback display only. The package exposes a CounterCard with a custom title, so this is not evidence of an upstream missing feature.

Expected: the actual named counter is identifiable in normal and accessible rendering. Keep numeric counter state in prose as currently intended. Use a supported dynamic counter renderer or a deliberate visible caption in the consumer; do not rename generic shared PNGs.

### EX-04 — Failed layer images can silently produce an incomplete composition

**Owner:** consumer renderer. **Priority:** medium. **Status:** source-confirmed failure path; no failed-image reproduction performed.

`apps/web/src/cards.tsx` filters images recorded by `onError` out of `visibleLayers`, but only shows resolver diagnostics. If an overlay fails while the base loads, the base remains without a “missing overlay” diagnostic; if the base fails, an overlay can remain alone. This can masquerade as an authoring or package issue.

Expected: retain loaded faces but clearly label an incomplete composition and identify the failed layer. Test by deliberately failing one image in a temporary fixture, then changing to a valid card to confirm recovery. Do not damage real asset files to reproduce it.

## Acceptance and return handoff

- Identify the upstream source files changed, distinguishing MD-01/02 fixes from any MD-03 typography findings.
- Provide representative before/after renders and focused test results. Use the supported export pipeline to publish regenerated, version-consistent data and PNGs.
- Return the new immutable distribution commit/version for the consumer's pinned update workflow. Do not silently alter this checkout's dependency while fixing upstream.
- Separately track EX-01/02 encounter revisions and EX-03/04 consumer changes. Zero missing slugs alone does not prove layered cards are readable.
