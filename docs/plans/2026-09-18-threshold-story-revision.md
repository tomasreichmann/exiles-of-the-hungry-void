# Threshold Story Revision Implementation Plan

> **For implementers:** Use `superpowers:executing-plans` to execute this plan task by task. When parallel workers are used, follow the ownership and dependency rules below. The user's instruction to use the current working copy overrides any skill default recommending worktrees.

**Goal:** Make the exile mystery causally consistent and playable through the successor rescue, with recurring antagonists and allies, early Void Horror foreshadowing, secret local concealment, and incremental restoration of the crew's existing ship.

**Architecture:** Freeze the shared story and mechanics before assigning disjoint encounter files to parallel workers. One coordinator owns this tracker and all integration documents, accepts evidence from each worker, and reconciles the complete playable route after the encounter batches finish.

**Tech Stack:** Markdown, existing Mighty Decks embeds and installed card catalog, the local adventure editor for read-only review, and existing repository validation commands. No application code, CLI payloads, custom card records, generated images, or dependency changes.

## Status and Scope

**Execution status:** T01–T04 accepted; later encounters and integration continue below. Task checkboxes record verified completion. Application working-copy edits remain outside this plan.

**Authority:** the user's selected successor story and existing-ship progression supersede older alternatives. `docs/glossary.md` controls names; `docs/main-story.md` controls hidden causal truth; `docs/recurring-actors.md` controls motives and portrayal. `docs/game-design.md` remains the numerical rules reference and must be reconciled in T01 before encounter workers start. Do not follow an old larger-ship endpoint simply because it remains in an earlier plan.

**Preserve:** unrelated working-copy edits, same-system Stages 1 and 2, the chart/live-relay distinction, optional investigation, conditional Mara continuity, capacity-based resources, useful Fuel opportunities, and costly fail-forward rescues. Read the latest files before editing; never reset or overwrite another task's work. Existing navigation and component improvements are a baseline to retain.

**Do not rewrite:** `reference/scripts/*.mdx`, `docs/saved-games/2026-08-31-scratt-the-hemomancer-solo.md`, application code, historical completed plans, or the separate Mighty Decks repository. A new continuation adapter may acknowledge changed premises without falsifying the saved session.

## Agreed Story Contract

- The Empire is spread thin, suppresses its knowledge of the Horror, and does not see occupation of the Hungry Void as worth its cost. Locals nevertheless have valuable lives, trade, and infrastructure.
- Project Threshold seeks **Elian Sere**, the designated successor. His credible claim and personal authority over a strategic reserve explain the prize. The reserve is already in ordinary space; no second inaccessible MacGuffin is required.
- The Threshold reaches a displaced refuge ordinary Spin cannot enter. It does not merely connect two normally accessible frontier locations.
- Selected exiles mature as keys over time and exposure. Earlier concentrated deliveries attracted the Horror; arrivals are now dispersed and scheduled. One completed contribution consumes one person irreversibly and leaves retained progress; a dead bearer elsewhere is useless.
- A dormant Threshold is comparatively quiet. Individual contributions make short signals; full opening makes a sustained signal and creates the extraction-versus-evacuation crisis. The Horror is dangerous but not omniscient or instantaneous.
- Marks bind biological and synthetic persons. Agents remain unmarked because intended use is lethal. Severance is possible before commitment and must become an earned late option; completing the sacrifice is not secretly harmless.
- A filter counters network tracking, a Hush Reliquary counters Horror detection, and suppression/severance counters the Mark's hold. None silently grants the other benefits.
- Still Lanterns conceal temporary large gatherings with scarce Hush Reliquaries. Their mechanism is guarded, coverage genuinely works, and warnings precede expiry or overload. They cannot hide active Threshold use or repel a Horror already present. Imperial discovery may change the situation through play.
- Executioner Prime survives only as a legacy authorization credential. Damar Rusk directs; Iona Rell handles; Halden Pike recovers. The initial executioner is a separate role.
- Mara, Carl, Tamsin, Quill, and Orris retain independent agendas. Second Chance supplies the new rival marked crew; Joren/Bren remain separate conditional contacts.
- The starting utility hull is expanded in increments. The first one-shot ends with restored independence and a reclaimed functional compartment, not mandatory acquisition of a larger ship.

Detailed truth, sensory examples, and knowledge boundaries are in the two reference documents; do not improvise incompatible answers in separate worker branches.

## Task Tracker

Checkboxes mark accepted completion, not merely a worker's report. Status values: `ready`, `waiting`, `in progress`, `review`, `done`, `blocked`. Only the coordinator edits this table and the task checklists; workers report task IDs, changed files, checks, and unresolved issues.

| Done | ID | Work | Depends on | Owner | Status | Acceptance evidence |
| --- | --- | --- | --- | --- | --- | --- |
| [x] | T00 | Glossary, story truth, recurring actors, executable plan | — | Planning coordinator | done | New docs and glossary reviewed; Markdown links, named-NPC initials, task graph, and changed-line whitespace checked. |
| [x] | T01 | Canonical rules, repository agreements, capacity and pressure contracts | T00 | Coordinator | done | Four-room/2-PU hull; explicit recovery, suppression, concealment, maturation, and commitment defaults; story reconciliation and changed-line whitespace passed. |
| [x] | T02 | Opening, relays, Mark evidence, Mara rescue | T01 | Worker A | done | Four scripts reviewed; public routes/passive snapshots survive skips, Iona exposure and no Mara; synthetic binding and legacy credential consistent. Structural/link/card audit and Stunt-row test passed. |
| [x] | T03 | Same-ship progression, fallbacks, upgrade recovery | T01 | Worker B | done | Five files reviewed; four-room reward, post-failure drive procurement, debt/refusal choices, surviving possessions, and 1 Integrity/1 Fuel patch are explicit. Solo alternatives retained; links, structures, cards, Stunt rows and whitespace passed. |
| [x] | T04 | Recurring social cast, protected gathering, Carl's encounter | T01 | Worker C | done | Three scripts reviewed; six-hour protected market and separate suppression align; absent/refused actors and downtime work; Carl tracker defeat removes concrete pursuit capabilities. Cards audit (241 current references), links, structure and whitespace passed. |
| [x] | T05 | Ashfall and Carillon: agents, arrival queue, captives | T02, T03, T04 | Worker A | done | Ashfall and Carillon reviewed with T06 handoff: independent Fuel, selective rescue, one named 48-hour order, observable lethal procedure, two authenticated clue paths, cancelled orders stay cancelled. Catalog, structures, links and cross-review passed; missing scene/portrait images recorded. |
| [x] | T06 | Pale Crossing and Threshold: severance, successor, climax | T02, T03, T04 | Worker B | done | Pale and Threshold reviewed: local clue replacements, solo severance, Elian consent, finite stock/48-hour arithmetic, limited passage and seats, zero-captive and command-loss branches, four distinct outcomes. Cross-review and structural/catalog checks passed; portraits logged. Read-only visual review follows in T09. |
| [x] | T07 | Optional salvage and evidence distribution | T02, T03, T04 | Worker C | done | Four optional scripts reviewed; container dependency and rewards preserved, one optional Horror omen, refuge evidence corroborative, access hardware useful, synthetic/solo and 0-resource exits checked. Catalog, Stunt-row, link/structure and whitespace checks passed. |
| [x] | T08 | Full flow, continuity, playtest adapter, one-shot route | T05, T06, T07 | Coordinator | done | Integrated all nineteen campaign encounters, three-system route costs, 240-minute opening budget with pre-Peregrine Fuel work, revelation and recurrence maps, optional ledger, saved-game adapter and local fallback returns. Sixteen NPC initials remain unique; links, cross-review and whitespace passed. |
| [x] | T09 | Integrated review and final corrections | T08 | Coordinator | done | Completed catalog/Stunt-row/content/link/whitespace checks, contextual terminology and NPC audit, four read-only visual samples, image ledger validation, and fourteen branch walkthroughs. No blockers remain; live table pacing and future image generation are explicitly untested/pending. |

### Parallel Schedule

```mermaid
flowchart LR
  T00 --> T01
  T01 --> T02
  T01 --> T03
  T01 --> T04
  T02 --> B[Accept first encounter batch]
  T03 --> B
  T04 --> B
  B --> T05
  B --> T06
  B --> T07
  T05 --> T08
  T06 --> T08
  T07 --> T08
  T08 --> T09
```

Run at most three workers plus the coordinator. T01 is serial. T02–T04 may run together. Accept and freeze their resulting resource, clue, and character-state interfaces before running T05–T07 together. T08–T09 are serial integration. Parallel sessions must reserve the same task IDs through the coordinator; do not create worktrees.

### Shared-File Ownership and Handoff

- The coordinator exclusively owns `AGENTS.md`, `docs/glossary.md`, `docs/main-story.md`, `docs/recurring-actors.md`, `docs/game-design.md`, this plan, the flow/continuity documents, and the continuation adapter.
- Each worker edits only the files listed for its task. New names or changed common mechanics are requests to the coordinator, not local glossary edits. Use existing names or generic roles until accepted.
- Workers may read all completed files. They may not fix a sibling's file, stage the whole working copy, or commit unrelated changes. No commit is required merely to mark an authoring task complete.
- If shared truth must change, pause affected tasks, update the canonical source once, record the decision here, then resume. Completed dependent tasks return to `review` when affected.
- Report each script's entry conditions, mandatory revelation, optional reward, costs, exit conditions, returning actors, and failure continuation. Coordinator compares producer/consumer expectations before accepting the task.
- If blocked, report the exact dependency and continue only independent checklist items; do not invent a contradictory local solution.

## T01 — Freeze Rules and Authoring Agreements

**Files:** modify `AGENTS.md`, `docs/game-design.md`, `docs/glossary.md`, `docs/main-story.md`, and `docs/recurring-actors.md` only where shared rules need reconciliation. Do not change encounter scripts yet.

- [x] Replace the repository's mandatory larger-ship endpoint with restoring and incrementally expanding the existing ship. Keep first-segment closure and campaign hooks.
- [x] Specify the stripped utility hull, finite reclaimable compartments, and starting usable capacity. Retain Fuel 3/6, Shuttle Integrity 5/6, Materials 1/6. Keep `Shuttle Integrity` as the compatible early track name unless one coordinated rename is deliberately approved and tracked; do not rename it piecemeal.
- [x] Define a small initial upgrade menu: workshop, infirmary, cargo, passenger berths, science, weapons support. Give each a parts cost, installation time, space/power demand, real benefit, and opportunity cost. First compartment reclamation fits the first-segment reward. Expansion of a tank or hold, not generic level progression, raises its maximum after the initial phase.
- [x] Resolve 0 Integrity consistently: disabled, evacuation required if unsafe, expensive tow/recovery when the hull survives; irretrievable loss only when separately telegraphed. No free restoration or automatic protection of possessions. State what a rescue restores, when installation remains offline, and how debt/substitute transport continues play.
- [x] Define numerical pressure defaults: early Mark warnings and existing cold effects; a usable middle-stage suppression interval; late severance prerequisites and consequences; a simple telegraphed Horror approach counter. Preserve the rule that sensory foreshadowing alone does not inflict Freezing.
- [x] Define one runnable Hush Reliquary default: covered area/attendance allowance sufficient for a market, allowance for an ordinary marked party, stated operating window, charge use, setup and recovery intervals, warning thresholds, and costs. No passive doubling through stacking; no cure, network immunity, instant deployment, or masking contributions.
- [x] Define maturation in understandable milestones, including multiple viable exposure routes and a plateau. Include agents' scheduled holds so the Mark does not kill someone for obeying a legitimate arrival delay. Avoid tracking every minute or making optional shopping mandatory preparation.
- [x] Define final-rift progress/commitment and what can be interrupted, rescued, reversed, or destroyed; keep fatal commitment and full-opening detection clear. State how partial opening from earlier contributions can support a risky rescue without a new forced player sacrifice.
- [x] Record defaults and verify them against `main-story.md`; update terminology once, then release T02–T04. Do not expand the entire ship-combat system to support a room choice.

**Acceptance:** a worker can state exactly what the three countermeasures do, what 0 resources means, how the first ship upgrade works, and why a protected festival does not solve the Threshold operation. No unresolved shared mechanical decisions are delegated independently.

## T02 — Opening and Investigation

**Exclusive files:** `encounters/last-stop-exchange.md`, `encounters/on-vector.md`, `encounters/eleven-minutes-khepri-null.md`, `encounters/kh-17-abandoned-habitat.md`.

- [x] Read T01's rules and preserve the current chart/relay/propulsion edits. In Last Stop, describe the existing hull's sealed compartments and keep immediate survival simple.
- [x] Replace universal DNA claims with persistent personal continuity, including Synthetic Medic examination. Skin removal still fails; do not reveal full consumption immediately.
- [x] Add the restrained external-frost sign and Iona's real service or rescue offer. Refusal cannot block chart acquisition or public passage. Give two investigable signs of her unusual knowledge without announcing her allegiance.
- [x] At On Vector, preserve free public navigation and the optional archive operation. Evidence adds bearer dispersal, maturation categories, or staggered arrival slots rather than redefining relays as gates.
- [x] At Eleven Minutes, preserve the two-snapshot objective and real filter benefit. Separate eleven-minute outage from eleven-second anomaly. Give a lead to later pressure suppression, not premature complete immunity.
- [x] At KH-17, retain Mara's abandonment and optional rescue; add failed mass-delivery evidence and archival authorization. Use Executioner Prime only as the legacy credential. Distinguish keeping a bearer alive until arrival from promising survival afterward.
- [x] Check every branch with no Mara, no optional archive, Iona refused/exposed, failed intrusion, and a Synthetic Medic protagonist. Give at least one later alternate source for each essential clue.

**Acceptance:** horror is perceptible but no early forced boss fight; public travel remains possible; clues narrow the question; the handler helps materially without becoming mandatory.

## T03 — The Same Ship, Repairs, and Survival

**Exclusive files:** `encounters/patchwork-yard.md`, `encounters/peregrine-service-4.md`, `encounters/fuel-for-the-freezing.md`, `encounters/lost-shuttle-rescue.md`, `docs/player-characters/synergies.md`.

- [x] Make Tamsin's project restore the present ship; show finite sealed rooms, two or three relevant options per visit, a first-compartment reward, and a future return hook. Explain costs using T01, not new private rules.
- [x] Introduce Nera and Fenn at Patchwork through a parts/berth conflict with a cooperative solution. First appearance must also work after the crew skipped every earlier optional encounter. Iona appears here only as the documented fallback introduction if needed.
- [x] Preserve Peregrine's Synchronizer recovery and costly alternative after failure. Connect the apparatus to the rift with one light-swallowing glimpse; ordinary eleven-second distortions are not all direct Horror attacks.
- [x] Update both resource fallbacks for the surviving-hull model, concrete prices, rescue state, and stage return. Halden may be a selected later rescuer, not an automatic early sponsor; no free restoration, silent relocation, or bypass of progression.
- [x] In the synergies reference, add brief team opportunities for reclamation, suppression research, and rescue that combine skills while retaining at least two solo-capable approaches. No prescribed character is required.
- [x] Walk through 0 Fuel, 0 Integrity, refused rescue terms, lost recovery objective, and an already specialized hull. Record which installed systems and personal assets survive under each telegraphed outcome.

**Acceptance:** the ship remains a home with history; failure is costly but playable; competing specializations are incremental rather than a mandatory science build; rivals have a reason to return.

## T04 — Social Recurrence and Concealed Gatherings

**Exclusive files:** `encounters/sable-junction.md`, `encounters/spin-cycle-laundry-day.md`, `encounters/carls-very-convenient-emergency.md`.

- [x] At Sable, add a compact protected market/festival situation and Leda's introduction. Reveal functioning protection before its mechanism. State departure window and marked-guest allowance; the ordinary party can attend safely.
- [x] Provide two discoverable avenues into the Still Lanterns' secret and a concrete maintenance/trust bargain. A boundary sighting demonstrates protection without making the first visit an unavoidable overload or massacre.
- [x] Use one existing contact's independent agenda and one conditional rival/agent return. Quill honors source anonymity; Orris has ordinary recovery economics; no mass retroactive spy reveal.
- [x] At Spin Cycle, connect personal downtime to ship restoration and a pending relationship. Only introduced faces recur; give a safe replacement beat when none are known. Concealment and suppression availability must be established, not assumed aboard every leisure vessel.
- [x] In Carl's emergency, preserve the three fronts and current specialization rewards. Give tracker activity a concrete project order or recoverable link to Halden; defeating it weakens pursuit. Carl's station movement remains his own commercial choice.
- [x] Check both first-visit and return versions, no rescued Mara, early exposure/death of Iona, rival absence, refusal of Leda's bargain, and party departure before the event. Record consequences instead of forcing participation.

**Acceptance:** downtime is actually usable; one clear cultist relationship develops; helpful protection has visible limits; at least two existing relationships can change through ordinary choices.

## First-Batch Acceptance Gate

Coordinator records T02–T04 outputs before releasing the next batch:

- [x] Iona's introduction/fallback cannot double-introduce her or presume acceptance.
- [x] Rivals' latest state and debt are explicit; no scene presumes their survival.
- [x] All ship offers use the same capacities, compartment costs, and 0-Integrity behavior.
- [x] Sable's concealment works with a normal marked crew and the defined suppression interval.
- [x] Required knowledge remains reachable if every optional archive was skipped.

## T05 — Agents and the Arrival Queue

**Exclusive new files:** `encounters/ashfall-depot.md`, `encounters/carillon-relay.md`.

- [x] Draft Ashfall as a concise resource-and-recovery situation with a guaranteed discoverable Fuel opportunity, Halden's first substantive action or changed return, and one rival/contact consequence.
- [x] Make the central choice about a shipment, recovery, or repair whose visible stakes reveal that marked passengers receive different treatment. Co-operating, negotiating, rescuing, and leaving each produce a state change; nobody must trust the agent.
- [x] Draft Carillon as the next system's required main crisis: a scheduled transfer or interrupted contribution exposes the queue and the lethal meaning of completion. Use live captives and observable equipment in addition to records; rescue before commitment is possible.
- [x] Place a fresh authenticated successor clue with two acquisition paths and a usable lead toward Pale Crossing. Do not require a living rival or Mara to translate it.
- [x] Include current route/travel costs from the known entry region, Fuel access, conditional recurring actors, and end-of-scene respite. Coordinate exit state with T06 through the coordinator, not cross-edits.
- [x] Check dead/exposed handlers, absent rivals, no optional salvage, captives successfully freed, captives lost, and refusal of the project. The next region remains accessible at a price.

**Acceptance:** the conspiracy takes visible action and can lose; an earlier rescue is reinterpreted without making every benefactor a liar; the sacrifice revelation is actionable.

## T06 — Freedom, Successor, and Climax

**Exclusive new files:** `encounters/pale-crossing.md`, `encounters/threshold.md`.

- [x] Draft Pale Crossing as a meaningful commitment with declared duration, support limits, Fuel opportunity, and retreat option. Its main crisis opens contact with Elian and access to the means of severance; optional projects improve the terms.
- [x] Provide independent authentication, Elian's wishes, and evidence of Rusk's planned abandonment of the frontier. Do not turn one optional encrypted packet into a mandatory key.
- [x] Make suppression and eventual severance achievable through combined practical skills, research, and/or negotiated expertise. Support a solo protagonist and a party lacking any one archetype. Leda is helpful but neither uniquely required nor already expert in everything.
- [x] Draft Threshold with readable entry states: project progress, captives, agents remaining, Elian contact, allies/evacuation capacity, crew binding status, and available ship systems. Separate a person's irreversible commitment from the larger opening counter.
- [x] Present at least three genuinely different plans: rescue through limited access, sabotage/seal, or negotiated extraction with real leverage. Include withdrawal after severance. No mandatory protagonist death, invulnerable antagonist, instant Horror arrival, or cost-free universal rescue.
- [x] Define telegraphed Horror approach, how concealment can shelter staging/evacuation but not active contribution, and what happens when the sponsor loses command or transport. Allies and ship choices affect outcomes without being compulsory collectibles.
- [x] Give every outcome an immediate resolution and a campaign hook: political consequences, protected refugees, a surviving enemy, obligations, or a damaged home to rebuild. Verify play can continue after resource failure or an unsuccessful rescue.

**Acceptance:** players can understand and oppose the actual plan, refuse the role assigned to them, and choose the climax after gaining freedom. Elian has agency and does not become an automatic ruler or cure.

## T07 — Optional Evidence and Sensory Pacing

**Exclusive files:** `encounters/the-damaged-relay.md`, `encounters/dead-mans-cargo.md`, `encounters/the-last-passenger.md`, `encounters/wayfarer-nine.md`.

- [x] Preserve each encounter's existing resource/salvage decision and usable rewards. Keep the security-container dependency between Damaged Relay and Dead Man's Cargo.
- [x] Make Meridian Wake evidence concern the inaccessible refuge and repeatable phase signature. Early fragments need not identify Elian; later comparison must explain them rather than add a second mystery.
- [x] Place at most two optional Horror sensory beats across these four scenes using the story reference's frost, distortion, and light-swallowing darkness. Clearly distinguish external signs, Mark cold, and temporal apparatus effects.
- [x] Offer corroboration of concentrated-delivery failure or interval scheduling without placing a unique essential answer behind optional salvage. Existing access hardware and reference-unit benefits remain real.
- [x] Reconcile ship damage, capacity, rewards, and fallback text with T01. Check the scenes after skips, partial recovery, and already-known revelations so evidence can become leverage rather than redundant exposition.

**Acceptance:** optional exploration improves understanding and options without becoming compulsory or filling every scene with the same omen.

## T08 — Integrate the Whole Adventure

**Coordinator files:** `encounters/exiles-adventure-flow.md`, `docs/encounter-continuity-overview.md`, `docs/encounter-ideas.md`, `docs/main-story.md`, `docs/recurring-actors.md`, `docs/glossary.md`, this plan; create `docs/threshold-continuation-adapter.md`. Encounter cross-file corrections are now serial and recorded.

- [x] Extend the adventure flow through Ashfall, Carillon, Pale Crossing, and Threshold, using actual links only after the new files exist. Preserve local propulsion geography; specify which later regions are different systems and their required main crises.
- [x] Write a roughly four-hour one-shot itinerary with time budgets including introductions, decisions, transitions, and closure. Compress or offer short variants of existing scenes as needed; do not claim the whole campaign sequence fits. Deliver independence plus one reclaimed compartment in the original hull.
- [x] Build a revelation matrix with at least two independent sources per indispensable answer, one experiential source where practical, the earliest intended reveal, and the concrete capability or decision it enables. Keep the cast's private knowledge consistent.
- [x] Build a recurrence map: introduction, changed return, consequential choice, plausible travel/message reason, and substitutes when absent. Include independent community problems, not only the conspiracy.
- [x] Add a simple campaign ledger for actor state, promises, mark suppression/severance, project progress, concealment charge/window, ship rooms, and remaining leads. Keep it optional and compact; do not invent mandatory per-minute accounting.
- [x] Update encounter ideas to support the new rules and 0-Integrity behavior. Glossary-add any approved terms before integrating their first script occurrence. Check first-name initials again.
- [x] Write the continuation adapter for the saved Scratt campaign: keep Mara's rescue/relationship, existing filter and ship upgrades, Kellan's death, and Joren/Bren's history. Introduce new people normally. Identify retcons explicitly (DNA explanation, ship layout, old purpose theories), and distinguish facts already witnessed from new revelations. Do not edit the historical save.
- [x] Re-read every final transition and fallback after the later scenes are linked. No optional witness, agent survival, purchased asset, or failed-rescue outcome may secretly become the only route forward.

**Acceptance:** the full story can be run from opening to several meaningful endings, while the short first segment closes on its own. Old terminology in historical material is explained rather than globally replaced.

## T09 — Verify and Close the Tracker

**Scope:** review all touched Markdown; do not change unrelated application code to fix a pre-existing failure.

- [x] Run `git diff --check -- AGENTS.md docs encounters`. Expect no changed-line whitespace errors; attribute existing unrelated errors before correcting anything outside ownership. Inspect new/untracked documents separately because ordinary `git diff` does not include them.
- [x] Run `pnpm cards:audit` and inspect output, not only its exit code. Validate all touched encounter embeds against the installed catalog; allow no new unknown keys, role-only Actors, stacked Actor modifiers, or inline-prose card violations. Record pre-existing warnings separately.
- [x] Run `pnpm --filter @exiles/web exec tsx --test test/encounter-stunt-rows.test.ts`. Expect the existing encounter Stunt-row test to pass. No new prose-mirroring unit tests are needed.
- [x] Check all authored Markdown links, required frontmatter order, first image matching `imageUri`, opening boundaries, `stages`, and final Resolution plus next-route links. Intentional image placeholders are allowed and listed; missing Markdown destinations are not.
- [x] Search active docs/scripts with `rg -n -i 'DNA|genetic|larger.*ship|cannot be saved|Executioner Prime|wormhole|corridor' AGENTS.md docs/game-design.md docs/glossary.md docs/main-story.md docs/recurring-actors.md docs/encounter-continuity-overview.md encounters`. Review matches in context; success means no contradictory active rules, not an empty result. Public corridors and explained legacy credentials remain legitimate.
- [x] Read-only review in the local editor: inspect one changed opening, a social gathering, a ship-upgrade choice, and the finale for usable hierarchy and player/Storyteller separation. Read `docs/local-editor.md` and the applicable browser skill first. Browser writes, if needed, must target a temporary workspace.
- [x] Walk through the scenario matrix below and record results. Correct specific contradictions, then rerun only the affected checks.
- [x] Mark accepted task boxes and capture actual verification evidence here. Report remaining limitations or untested visual checks accurately. Leave any unfinished task unchecked.

### Scenario Matrix

| Scenario | Required result | Review result |
| --- | --- | --- |
| Solo Synthetic Medic, no Mara | Binding, clues, repairs, and severance all work without DNA or a required NPC/archetype. | PASS — Continuing-person binding and on-site scan/reference/schematic support sequential solo work; no blood, Mara, Leda, or room prerequisite. |
| Four marked exiles at the first festival | Capacity and closing time are stated; cover works; no surprise overload; downtime is usable. | PASS — Four reserved party places fit eight marked/200 total; six hours and second-bell warning stated before entry. |
| All optional archives skipped | Main encounters still establish sacrifice, successor, and a choice of response; optional work would have improved preparation. | PASS — Carillon equipment and public/physical fresh evidence, then independent Pale live contact, replace every optional source. |
| Iona exposed or killed early | Confrontation matters; her knowledge is not magically inherited; project evidence and later routes survive. | PASS — Her reports, access and relationships stop; actual orders remain evidence. Public navigation and local research survive. |
| Nera and Fenn rescued / lost / never met | No forced martyrdom, false friendship, or missing indispensable clue. | PASS — State-dependent returns; only an already captive rival replaces Galen. Rescue cancels the order, and absent/dead rivals remain absent/dead. |
| 0 Fuel or 0 Integrity before a main crisis | Expensive continuation and explicit restored state; no automatic campaign ending or free full repair. | PASS — Independent work/debt and paid tow give named endpoint, 1 Integrity/at-least-1 Fuel patch, retained stores and separately paid room recommissioning. |
| Synchronizer recovery fails | Later milestone has a costly alternative; no early free drive and no permanently blocked campaign. | PASS — Patchwork replacement procurement costs 4 Materials debt and two shifts, then real delivery/installation; no early free Spin. |
| Crew steals or bargains for a reliquary | A real limited advantage with operational requirements; no permanent blanket, Mark cure, or hidden free stacking. | PASS — One-hour setup, keeper, finite six charge, area/attendance limits, recharge and uncovered swaps apply even to stolen equipment. |
| Empire learns the concealment secret | Can seek a temporary staging advantage; still cannot conceal active Threshold use or remove the sacrifice cost. | PASS — Same limited staging cover; active contribution/aperture remain exposed. The binding and lethal cost remain. |
| Players sever Marks and leave | Real freedom; other cohorts and project actions continue; no renewed arbitrary compulsion. | PASS — Permanent severance ends pull/cold/key use; only independently established remaining orders continue, without invented replacement cohorts. |
| Rusk loses credentials or dies | His operations lose specific capabilities; already authorized actions have explicit limits. | PASS — No new queues or remote retasking; at most the one named pre-signed operation survives while its operator, captive and power remain. |
| Successor refuses Imperial extraction | His agency changes the political prize and negotiation; no automatic mental control or obedient reward NPC. | PASS — Elian can stay, choose independent passage, or send willing attendants first; no coerced reserve authority. |
| Crew attempts rescue without new sacrifices | Existing partial opening plus earned preparation gives a risky, explained opportunity; not a guaranteed result. | PASS — Progress 3/6 supports paid four-round bypass; two crossings/round include inward traffic. Solo can receive two, six refuge people need actual extra seats. |
| Players choose sabotage or negotiation | Distinct costs, outcomes, and continuation; neither collapses into the same compulsory fight. | PASS — Reversal resets anchors with disclosed entrapment cost; negotiation changes custody/transport through enforceable concessions. Neither requires a fight. |

## Decision and Verification Log

| Date | Task | Decision / evidence | Consequence |
| --- | --- | --- | --- |
| 2026-09-18 | T00 | User selected successor prize, early Horror signs, secret cultist area concealment, recurring agents/rivals, and expansion of the existing ship. | Supersedes lost-system recovery, weapon-only prize, and mandatory larger-ship reward. |
| 2026-09-18 | T00 | Defined names and story defaults in glossary, main story, and actor reference; reserved playtest initials B/J/K as well as existing C/M/T/V/O. | Parallel authors share one cast and causal explanation. |
| 2026-09-18 | T00 | Existing workspace includes unrelated UI and ongoing navigation/encounter changes. | Preserve them; no reset, worktree, broad staging, or historical-save rewrite. |
| 2026-09-18 | T00 | Python 3 document audit passed: four documents, 11 Markdown links, 15 distinct NPC initials, ten task IDs, and 20 exclusively owned worker files; dependencies are acyclic and only T00 is complete. Changed glossary whitespace check passed; new-document whitespace checked separately. | Planning/reference deliverable verified. Encounter audits, numerical-rule checks, and browser review remain pending under T01–T09. |
| 2026-09-18 | T01 | Fixed four reclaimable rooms, 2 room PU, 2-Materials first-room allowance; rescue patch 1 Integrity/1 Fuel with paid recommissioning; 24-hour suppression; six-hour 200-person/eight-mark concealment; three maturation states; progress 3/6 and a four-round limited aperture. | Encounter authors share explicit defaults; no unique class, optional witness, relic, or fresh sacrifice is mandatory. |
| 2026-09-18 | T01 | Compared game rules with main story and glossary; changed-line whitespace passed. Baseline cards audit: 235 references, no missing/ambiguous/invalid references; legacy CSV unmatched rows are pre-existing. | T02–T04 released; no application/dependency edits included. |
| 2026-09-18 | T08 preparation | Wrote the independent saved-game adapter while encounter batches proceeded; verified against the actual save, including purchases, Mara disclosure, Grey Wake tow, Kellan, and Far Horizon. New document links and whitespace passed. | No historical save changed; full T08 integration remains dependent on T05–T07. |
| 2026-09-18 | T02 | Four scripts reviewed; public routes/passive snapshots survive skips, Iona exposure and no Mara; synthetic binding and legacy credential consistent. Structural/link/card audit and Stunt-row test passed. | Accepted after coordinator diff review; committed separately. |
| 2026-09-18 | T04 | Three scripts reviewed; six-hour protected market and separate suppression align; absent/refused actors and downtime work; Carl tracker defeat removes concrete pursuit capabilities. Cards audit (241 current references), links, structure and whitespace passed. | Accepted after coordinator diff review; committed separately. |
| 2026-09-18 | T03 | Five files reviewed; four-room reward, post-failure drive procurement, debt/refusal choices, surviving possessions, and 1 Integrity/1 Fuel patch are explicit. Solo alternatives retained; links, structures, cards, Stunt rows and whitespace passed. | Accepted after coordinator diff review; committed separately. |
| 2026-09-18 | Batch gate | T02–T04 accepted: Iona introduction ledger, conditional rivals, four-room costs, 0-resource states and independent clue access agree. Recovery Fuel clarified as a minimum, preserving saved reserves. | Release T05–T07 against these interfaces. |
| 2026-09-18 | Later geography | Stage 3 contains the frontier system (Sable, Ashfall, Carillon) and inward system (Pale Crossing, Threshold). Sable to Ashfall or direct Carillon is Far 1; Ashfall to Carillon Close 0; Carillon to Pale Spin Far 1; Pale to Threshold Close 0. | Carillon crisis and Pale contact must be resolved or explicitly refused with consequences; public relays remain navigation, never gates. |
| 2026-09-18 | T07 | Four optional scripts reviewed; container dependency and rewards preserved, one optional Horror omen, refuge evidence corroborative, access hardware useful, synthetic/solo and 0-resource exits checked. Catalog, Stunt-row, link/structure and whitespace checks passed. | Accepted after coordinator diff review; committed separately. |
| 2026-09-18 | T05 | Ashfall and Carillon reviewed with T06 handoff: independent Fuel, selective rescue, one named 48-hour order, observable lethal procedure, two authenticated clue paths, cancelled orders stay cancelled. Catalog, structures, links and cross-review passed; missing scene/portrait images recorded. | Accepted after coordinator diff review; committed separately. |
| 2026-09-18 | T06 | Pale and Threshold reviewed: local clue replacements, solo severance, Elian consent, finite stock/48-hour arithmetic, limited passage and seats, zero-captive and command-loss branches, four distinct outcomes. Cross-review and structural/catalog checks passed; portraits logged. Read-only visual review follows in T09. | Accepted after coordinator diff review; committed separately. |
| 2026-09-18 | T08 | Integrated all nineteen campaign encounters, three-system route costs, 240-minute opening budget with pre-Peregrine Fuel work, revelation and recurrence maps, optional ledger, saved-game adapter and local fallback returns. Sixteen NPC initials remain unique; links, cross-review and whitespace passed. | Accepted after coordinator diff review; committed separately. |
| 2026-09-18 | Portrait steering | User requested images instead of noncombat empty Actor Cards, with full-body portrait prompts suitable for paper minis. Guides updated; 22 missing portraits and four new scene images logged once, repeated prompts agree; no roleless Actors remain. | Existing bitmaps reused; image generation remains intentionally pending and was not requested. |
| 2026-09-18 | T09 visual / branch review | Read-only local editor at port 5417: Last Stop opening, Sable protected market, Patchwork room choice, Threshold introduction/state/plans. Replaced cramped finale state table with readable bullets and grouped room/counter cards; rechecked visually. Fourteen scenario rows reviewed with independent cross-review. | No browser saves or application changes. Ashfall absent-handler read-aloud, zero-Fuel deadline budget, and pre-Peregrine Fuel timing corrected. Four-hour pacing remains an estimate, not a table playtest. |
| 2026-09-18 | T09 checks | cards:audit: 250 references, no missing/ambiguous/invalid keys or compositions; Stunt-row test 1/1; content audit: 34 changed Markdown documents, 21 encounter structures, 295 relative links, 229 display cards, zero errors; three heading fragments checked. Bold premises and allowed stage labels verified in all 21 changed encounters; the touched examples and authoring template were aligned with the opening format. All 26 missing image targets are in image-todos; repeated prompts agree. Whole-change and current whitespace checks passed. | Baseline legacy CSV unmatched outcomes/effects/Stunts remain unchanged. Sixteen NPC initials are unique; terminology search has no contradictory active rules; historical save and legacy MDX untouched. |
| 2026-09-18 | T09 | Completed catalog/Stunt-row/content/link/whitespace checks, contextual terminology and NPC audit, four read-only visual samples, image ledger validation, and fourteen branch walkthroughs. No blockers remain; live table pacing and future image generation are explicitly untested/pending. | Accepted after coordinator diff review; committed separately. |
