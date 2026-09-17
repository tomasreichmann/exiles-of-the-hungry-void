# Encounter Component Revision Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Make encounter cards compact, complete, and catalog-valid while preserving the adventure's existing choices and mechanics.

**Architecture:** Revise Markdown embeds and their adjacent explanations in the current checkout. Use canonical package bases and at most one Actor overlay; keep encounter-specific names and exceptions in prose. Track package rendering defects separately in the [component issue handoff](2026-09-17-mighty-decks-component-issues.md).

**Tech Stack:** Markdown, GameCard/CardRow, local React editor, installed Mighty Decks catalog 0.1.5 (content version 2026-09-16), existing catalog audit.

---

## Scope and audit baseline

This is a plan and audit, not an applied encounter revision. The request begins “Plan revision”; encounter and application files have not been edited in this review. Preserve the checkout's existing unrelated modifications. Do not create a worktree, change branches, edit reference MDX, generate new artwork, or modify the external storyteller repository.

Reviewed all 18 encounter scripts, the adventure-flow reference, authoring instructions, catalog references, and the two requested live pages. Initial browser inspection confirmed loaded standard PNGs on both pages and unresolved placeholders in `example-large`; later the preview reported “The local editor API is unavailable.” Further visual checks must be repeated when it is available. User-provided screenshots supply visual evidence for the overlapping text and dense Complication footer.

Baseline:

- 76 Stunt embeds; 16 encounters scatter them across separate blocks. `fuel-for-the-freezing.md` and `lost-shuttle-rescue.md` already put their five Stunts on one line.
- 80 Effect embeds: Injury 30, Complication 32, Distress 9, Boost 1, Burning 3, Freezing 2, Stuck 3.
- 24 unresolved embeds, representing 8 unique type/slug pairs, across four files. These are authoring references absent from the installed catalog, not evidence that package artwork failed to load.
- Four role-only Actors: Minion and Stalker in both Carl's emergency and Dead Man's Cargo. No existing Actor embed selects an `actor-base`.
- One standalone Asset modifier: Hidden in Patchwork Yard.
- Existing audit reports zero invalid compositions because it checks Actor base requirements only when overlay attributes exist. It misses the four role-only Actors and lone Hidden modifier.

Line numbers below describe the audited source; use section headings after edits shift them.

## Revision decisions

### Stunts

Put all Stunt suggestion embeds on one display-only source line immediately below `## Stunt Suggestions`, followed by the existing opportunity bullets in their original order. Preserve names, requirements, and solo-play guidance. For example, Carl's opening becomes:

```mdx
<GameCard type="StuntCard" slug="senseDanger" /> <GameCard type="StuntCard" slug="tinkerer" /> <GameCard type="StuntCard" slug="stagedAccident" /> <GameCard type="StuntCard" slug="penetration" />
```

Keep prose off this line. This is one logical row: allow responsive wrapping on narrow screens rather than shrinking seven full cards until unreadable. An explicit `CardRow` can preserve grouping if rich editing otherwise splits the row; verify existing same-line support first. Do not build a new row system.

### Basic Effects

Working interpretation of “basic”: remove the 72 display embeds for **Injury**, **Distress**, **Boost**, and **Complication**. Preserve every prose quantity, trigger, removal condition, named complication, and consequence. Retain the eight **Burning**, **Freezing**, and **Stuck** embeds because they explain situational rules. Do not remove all Effect cards indiscriminately.

When removing a card from a mixed row, keep the remaining cards together. Remove empty CardRows and redundant blank paragraphs. Update `encounters/AGENTS.md`, whose current instruction to embed all applied Effects conflicts with this preference.

### Actors

Every Actor appearance uses an exact `actor-base` slug, optionally with one `roleSlug` OR one `specialSlug`. A tactical role such as `minion`, `stalker`, or `brute` is not a base. Keep custom names next to the card; `title` currently does not rename rendered PNG artwork.

Use a base plus role for combat actors. Preserve existing special behavior in clearly marked encounter rules/tactics instead of introducing a second overlay. For example:

```mdx
<GameCard type="ActorCard" slug="swarm" roleSlug="minion" />

### Enraged Mallowtail Pack

- Use the Minion profile; this encounter's pack moves one extra zone per turn.
```

Do not silently rebalance combat to match generic printed profiles. Carl's Hounds and the recovery drones deliberately have Toughness 1, although catalog Minion has Toughness 2. Prefer `construct` + `pawn` for these (Pawn is Toughness 1, melee 1 Injury); preserve their fast movement and encounter attack options in prose. Stalker has 3-Injury attacks in the catalog, whereas Carl's Execution Stalker explicitly deals 1 Injury: display `construct` + `stalker` only with a prominent encounter override stating Toughness 2, melee 1 Injury, and tracking instead of generic attacks. Preserve the Recovery Controller's existing coordination behavior without inventing a new attack profile.

For noncombat NPCs, a base-only Actor is sufficient. Add cards at meaningful introductions, not at every mention or hypothetical destination. Keep environmental machinery as hazards when the text explicitly says so.

### Assets

Use a real Asset base with an optional modifier. An upgrade being permanently installed does not by itself justify `base_permanent`: its catalog rule is “Makes a consumable permanent.” Retain it for Healing and Comfort facilities; remove it from naturally reusable Tools, weapons, armor, and Packages unless a consumable rule actually applies. Preserve installed-upgrade benefits and limitations in prose.

Do not invent new catalog slugs for debts, story clues, or named equipment. Use the closest faithful generic base and state the custom name and rule alongside it. A social obligation without a physical item can remain prose. Fuel, Materials, ship condition, routine groceries, cosmetic purchases, and background scenery do not each need an Asset card.

## Task 1: Align the authoring contract

**File:** `encounters/AGENTS.md`.

1. Replace the opening example with a single display-only Stunt row and opportunity bullets beneath it.
2. Document the basic-Effect omission policy above, preserving written consequences.
3. Explicitly prohibit role-only/special-only Actors and modifier-only Assets in encounter scripts.
4. Clarify that one Actor overlay means role OR special, and that extra encounter behavior belongs in prose.
5. Replace the unsupported promise that arbitrary custom Asset slugs resolve with the generic-base-plus-prose convention.
6. Document restrained card placement at introductions and acquisition points, outside tables and prose.

## Task 2: Compact the opening and Effect displays

**Files:** all 18 scripts in `encounters/`, excluding `AGENTS.md` and `exiles-adventure-flow.md`.

1. Move each encounter's Stunts into its single opening display line; leave the two already-grouped fallback encounters grouped.
2. Remove only the four basic Effect slug embeds listed above.
3. Compare the diff for lost bullets, quantities, special conditions, or altered section boundaries.

Expected: 76 Stunts preserved; 18 logical suggestion rows; 8 retained Effect embeds, with unchanged written mechanics.

## Task 3: Replace unresolved references and incomplete compositions

**Files:** the exact encounter files in this table.

| File and audited line | Current reference | Planned replacement |
| --- | --- | --- |
| `example-large.md:229,233,290,356` | `enraged-mallowtail-pack` (4) | `ActorCard slug="swarm" roleSlug="minion"`; preserve fast movement in encounter prose. |
| `example-large.md:286,290,372` | `mallowtail-rusher` (3) | `ActorCard slug="beast" roleSlug="skirmisher"`; preserve the written charging bonus in prose. |
| `example-large.md:324,388` | `alpha-mallowtail` (2) | `ActorCard slug="beast" roleSlug="brute"`; explicitly preserve encounter Toughness 4 and attacks 3/2 Injury in adjacent rules. Do not add an Alpha overlay as well. |
| `example-large.md:270,405` | `smuggler-rescue-debt` (2) | Remove invalid embeds; retain **Smuggler Rescue Debt**, redemption terms, and Relations reward as an obligation in prose. Do not invent a physical IOU. |
| `example-medium.md` (10 occurrences) | `CounterCard slug="void-pressure"` | `CounterCard slug="danger" title="Void Pressure"`; preserve hidden status and all thresholds. |
| `example-medium.md:152` | `recorded-void-pattern` | `AssetCard slug="base_document"`; preserve Recorded Void Pattern's one-use custom rule. |
| `example-small.md:77` | `relief-ration-pallet` | `AssetCard slug="base_package"`; preserve food capacity, depletion and Relations consequences in prose. |
| `last-stop-exchange.md:269` | `current-system-star-chart` | `AssetCard slug="base_document"`; preserve the chart's route information. |
| `carls-very-convenient-emergency.md:111` | role-only `minion` | `ActorCard slug="construct" roleSlug="pawn"`; preserve Toughness 1, fast movement and target marking. |
| `carls-very-convenient-emergency.md:191` | role-only `stalker` | `ActorCard slug="construct" roleSlug="stalker"`; make reduced attacks/marking an explicit encounter override. |
| `dead-mans-cargo.md:282,291` | role-only `minion`, `stalker` | `construct` + `pawn`, and `construct` + `stalker`; preserve existing encounter stats and coordination behavior. |
| `patchwork-yard.md:205` | standalone `AssetCard slug="base_hidden"` | `AssetCard slug="base_tools" modifierSlug="base_hidden"`; retain Masked Transponder Suite's exact benefits/costs. |

Remove redundant Permanent modifiers from Carl's three upgrades; Patchwork's artillery/package/tools/heavy-armor upgrades; Spin Cycle's Workshop Wall; and The Damaged Relay's utility-drone Tools. Keep Permanent Healing at KH-17/Patchwork and Permanent Comfort at Spin Cycle. This is a semantic cleanup, not a substitute for fixing the layering defect.

## Task 4: Fill card coverage gaps

**Files:** each script listed below. Add a card once beside the described introduction/reward unless a later independent scene needs the reminder. All listed base slugs exist in the audited catalog; exact storytelling names remain prose.

| Encounter | Missing or incomplete coverage and placement |
| --- | --- |
| `carls-very-convenient-emergency.md` | Add `ActorCard merchant` at **Carl Day** (line 148). Resolve both construct profiles and review the three upgrades as above. Civilians can share one `civilian` card if their rescue needs a table reference. |
| `dead-mans-cargo.md` | Repair the two drone profiles; existing Tools, Resources and Survey Data Core cover rewards. A pre-owned maintenance drone is not a new reward; do not duplicate it solely because it is mentioned. |
| `eleven-minutes-khepri-null.md` | No definite missing Actor or Asset: baseline snapshot and differential dataset already have cards. Keep the relay, future intruder and filter research as system/project prose. |
| `example-large.md` | Add `ActorCard civilian` beside **Damaged Escape Pod** survivors and `ActorCard beast` for the healthy Mallowtail at rescue/companion acquisition (Final Objectives/Resolution). It is a companion Actor, not an invented Asset slug. Replace every broken enemy reference; leave the debt in prose. |
| `example-medium.md` | Repair Recorded Void Pattern and all Void Pressure references. Treat the influence as an environmental phenomenon; do not invent a combat Actor. |
| `example-small.md` | Add `ActorCard merchant` beside **Discoverable Details** for the trader, and `ActorCard civilian` at **The Claimants Arrive**. Repair the ration pallet. |
| `fuel-for-the-freezing.md` | At **The Price of Motion**, provide a short Storyteller note to use one appropriate base for the chosen responder (e.g. `merchant`, `specialist`, `zealot`); show only the selected responder in play. Do not add cards for all mutually exclusive factions or for Fuel units. |
| `kh-17-abandoned-habitat.md` | Add `ActorCard specialist` at **Mara Venn** (line 112), retaining her limited recovery state. Existing salvage and retained medical-pod Assets cover rewards. Skiff/pod transport procedures stay prose. |
| `last-stop-exchange.md` | Add `ActorCard merchant` at **Carl Day**, `ActorCard civilian` at **The Freezing Exile**. Add a card row outside **Carl's Essential Merchandise** table for actual usable purchases: `base_tools` (repair roll/scanner), `base_resources` + `base_insulating` (sealant/pressure patch), `base_package` (rations), and a plain `base_healing` representation for the casualty cocoon with its explicit custom remove-Freezing rule. Preserve item identities, limits, prices, and fake claims; do not grant generic healing as an extra benefit. The chart receives `base_document`. Junk and joke objects remain prose. |
| `lost-shuttle-rescue.md` | Use the same selected-responder approach as Fuel for the Freezing. Replacement shuttle, hull debt and abstract costs retain existing resource rules; no new generic Vehicle mechanics. |
| `on-vector.md` | No definite missing Asset: route package and archive fragment already use Document. Conditional tow/passage contacts need an Actor only if brought onstage; the relay is not a combat Actor. |
| `patchwork-yard.md` | Add `ActorCard specialist` at **Tamsin Korr**; reuse Mara's specialist base in her conditional crew beat only if useful. Repair Hidden and remove inapplicable Permanent modifiers. Equipment already has cards. Represent a transferred Spin Drive as `base_key` at **The Spin Drive Deal**, describing installation and prerequisites without adding generic Vehicle benefits. |
| `peregrine-service-4.md` | No definite missing Actor/Asset: synchronizer, scientific dataset, anomalous plate already covered. Missing crew and mirror phenomenon are not active NPCs. |
| `sable-junction.md` | Add `ActorCard specialist` at **Orris Dane** and `ActorCard merchant` at **Veyra Quill**. Add `base_document` beside the recoverable mission black box in **Recovery Site** if it is carried as an objective, preserving client ownership. Existing registry/readings/ritual kit/Comfort rewards suffice; ordinary shop stock stays prose. |
| `spin-cycle-laundry-day.md` | Add base-only Actor cards to conditional **Recurring Faces**: `commander` for the Grey Wake captain/Joren and `specialist` for Bren/Mara where present. Keep each name beside its card and show only present NPCs. Grooming robots stay service descriptions; no combat profiles. Preserve existing facility Assets and remove Permanent only from Workshop Wall. |
| `the-damaged-relay.md` | Add `ActorCard construct` at **The Clanking — Maintenance Drone**. Keep its Tools Asset as the distinct salvage/rebuild reward, without a second independent benefit or action economy. Remove the redundant Permanent modifier. |
| `the-last-passenger.md` | No mandatory Actor addition: **Compulsory Escort** explicitly treats machinery as an environmental hazard. If tactical combat is introduced later, use `construct` with one role and define matching stats then. Existing reward cards suffice. |
| `wayfarer-nine.md` | Add `ActorCard construct` beside **Maintenance Bay — Useful Machinery** only as a reference to the interactable machine; retain environmental-threat handling and existing Surge/Resources/Key rewards. Do not add a combat role by default. |

The adventure-flow document has no GameCards and needs no component edits. Do not introduce new NPC names. Check glossary spellings for existing people; only update `docs/glossary.md` if implementation genuinely adds a named term.

## Task 5: Verify the revision

1. Run `rtk pnpm cards:audit`. Inspect encounter-only results: no missing/ambiguous references or invalid compositions. The command without `--strict` can exit successfully while reporting problems, and it also scans reference MDX; distinguish those out-of-scope results.
2. Independently inspect every encounter Actor's primary family and every Asset modifier's base. The current audit's zero-invalid result is insufficient for standalone overlays. Check no Actor has both `roleSlug` and `specialSlug`.
3. Count Stunts and retained Effects against the baseline. Check opening metadata/image/Introduction boundaries, final Resolution, and navigation links remain intact.
4. Inspect Run views of Carl, all three examples, Patchwork, Last Stop, and the drone encounter; verify zero unresolved placeholders and useful card placement. Check all remaining encounters' openings for single logical Stunt rows.
5. Verify the seven-card row wraps legibly on a narrow viewport. Do not claim all seven cards fit a single physical screen line.
6. Use existing temporary-workspace browser fixtures for any Edit/Save round-trip check. Never save real encounters through a test.
7. Review the prose diff for unchanged rewards, costs, combat overrides, Fuel fallbacks and vessel capacities. No new mechanics should slip in through an approximate generic card match.

No new tests are needed merely to rearrange Markdown. If the renderer or validator is subsequently changed, use focused resolver/layout regression tests and the existing temporary card-layout fixture. Do not mark visual issues resolved just because references now resolve.

## Delivery order

Implement the encounter edits independently of upstream rendering fixes. Hand off the linked issue document to the components agent; it contains package reproduction details and separately labelled consumer issues. Once an upstream fix is available, update through the repository's existing pinned dependency workflow and recheck the affected cards. Do not hand-edit generated PNGs or vendored bundles.
