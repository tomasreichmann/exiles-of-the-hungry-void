---
title: "Eleven Minutes"
prompt: "Use Khepri-Null Relay during a rare bearer-network desynchronization, compare what changes when the hidden system comes back online, and jump before the relay locks onto you."
size: M
duration: "30–40 minutes"
objective: "Recover two comparable navigation snapshots, isolate what belongs to the bearer network, and leave with enough data to begin building a protective filter."
pressure: "The relay’s hidden network is only desynchronized briefly; every deep query risks accelerating its return, and once synchronization restores the station begins actively identifying and constraining the crew."
structure: "Timed investigation-and-escape encounter with two data-capture phases, a visible synchronization Counter, optional sabotage, and a final Spin departure under pressure."
imageUri: "../assets/scenes/khepri_null.png"
stages: ["2 — Khepri-Null"]
---

# Eleven Minutes

💡 Use Khepri-Null Relay during a rare bearer-network desynchronization, compare what changes when the hidden system comes back online, and jump before the relay locks onto you.

## 💡 Storyteller Overview

- **Adventure stage:** 2 — Khepri-Null. Required Stage 2 exit and independent Spin departure into the frontier.
- **Travel context:** Khepri-Null is still in the starting star system. The crew reached this region with normal engines after On Vector; this encounter tests the Spin Drive earned through the later Patchwork–Peregrine arc and opens the first interstellar departure.

- **Relay:** Khepri-Null, a degraded deep navigation relay already known to interact with the bearer network.
- **Opportunity:** recent physical interference has forced the hidden bearer system out of sync for roughly **eleven minutes**.
- **Primary goal:** obtain a clean navigation snapshot while the bearer layer is offline, then obtain a second snapshot after synchronization returns.
- **Why compare them:** differences between the two datasets can reveal exactly what the bearer layer adds or alters.
- **Potential reward:** enough technical evidence to begin a **Bearer Filter / Shield Project** aboard the crew’s ship.
- **Pressure:** the desynchronization window is closing. Deep access or failed actions may accelerate recovery.
- **Second phase:** once the bearer network comes back online, the relay immediately becomes more intrusive and may recognize a branded character.
- **Final beat:** the crew must choose how long to remain after synchronization and then make a Spin departure before security and vector conditioning fully engage.
- **Open solutions:** passive monitoring, deep packet capture, physical isolation, temporary jamming, spoofing a bearer signature, deliberately provoking a network update, or cutting power to a subsystem.
- **Do not force sabotage:** the crew can succeed by observation alone.
- **Recurring thread:** this encounter should transform the bearer network from mystery into something technically distinguishable, while still leaving its true source unresolved.

## Stunt Suggestions

<CardRow>
  <GameCard type="StuntCard" slug="linguist" />
  <GameCard type="StuntCard" slug="tinkerer" />
  <GameCard type="StuntCard" slug="senseDanger" />
  <GameCard type="StuntCard" slug="inventor" />
</CardRow>

- **Linguist** — Decode the difference between ordinary navigation data and the hidden bearer-routing layer.



- **Tinkerer** — Repurpose relay hardware or ship systems into a temporary packet sniffer, jammer, or isolation bridge.



- **Sense Danger** — Recognize the exact moment the network is beginning to resynchronize before the relay announces it.



- **Inventor** — Prototype a one-scene device that isolates, masks, or records the bearer layer in a way existing tools cannot.

💡 In solo play, offer at least two of these opportunities and allow an exile to gain at most one offered Stunt during this scene.
## Introduction

![Cinematic digital painting, 3:2 wide exterior — Khepri-Null Relay, a tall spindle-shaped navigation station with broken antenna spars and intermittent blue-white maintenance lights, hanging over a sparse debris field under a dim orange star, a small spacecraft holding position nearby while faint sensor distortions ripple around the relay, grounded realistic far-future industrial design, lower detail density, no readable text, no logos.](../assets/scenes/khepri_null.png)

> _Khepri-Null looks exactly as unhealthy as the last time you saw it._
>
> _But one thing is different: the hidden bearer channel is silent._

- Public navigation systems remain active.
- Bearer-network synchronization is currently absent.
- The relay still knows ordinary traffic, routes, hazards, and service history.
- Deep routing tables are readable without the usual biobound overlay.
- The desynchronization is temporary.

🎭 **Do you immediately capture the clean data, investigate what caused the outage, physically isolate the bearer subsystem, or prepare for the moment it comes back?**

## **Bearer Synchronization**

<GameCard type="CounterCard" slug="time" title="Bearer Synchronization" />

🃏 Place **Bearer Synchronization** face up at `0/4`.

Advance it:

- after each major deep-network objective,
- after a consequential delay,
- on a Fumble involving restricted systems,
- when the crew deliberately probes or pings the bearer layer.

| Sync | Relay state |
| --- | --- |
| `0/4` | Bearer layer absent. Clean baseline available. |
| `1/4` | Hidden services begin waking; unexplained route metadata appears. |
| `2/4` | Partial bearer records return; the relay begins correlating living signatures with route traffic. |
| `3/4` | Full bearer synchronization restores. A branded character may be identified. |
| `4/4` | Active vector conditioning and security response. The relay tries to preserve the bearer state, lock access, and keep a valid route record. |

💡 This Counter is not literal minutes. It represents the closing opportunity.

## Phase 1 — Clean Baseline

The crew needs a reliable baseline before synchronization returns.

### What to Capture

A clean baseline can include:

- ordinary route tables,
- local hazard maps,
- traffic records,
- safe Spin windows,
- relay timing packets,
- authentication traffic,
- route recalculation behavior.

<GameCard type="AssetCard" slug="base_document" />

🏺 **Document** — Gain **Clean Relay Snapshot** once the crew secures a trustworthy baseline.

### Risky Deep Capture

If the crew only copies public data, no Outcome Card is needed.

💡 **On Vector certificate:** if the crew recovered the unused maintenance **Key**, consume it to secure the **Clean Relay Snapshot** plus one maintenance diagnostic (relay timing packets or authentication traffic) without an access check or advancing **Bearer Synchronization** for that operation. It works despite quarantine of their old On Vector session. Other actions and meaningful delay advance the Counter normally; it cannot open hidden bearer records or recover a clean baseline after full synchronization.

Request one if they:

- enter restricted routing layers,
- install a live packet tap,
- physically bridge internal buses,
- isolate timing hardware,
- intentionally hold the relay in a degraded state.

Useful stakes:

- **Success:** clean baseline plus one extra technical clue.
- **Partial Success:** baseline secured; choose +1 **Bearer Synchronization**, minor equipment **Complication**, or reduced access later.
- **Fumble:** the baseline is incomplete or contaminated and **Bearer Synchronization** advances; the crew must either repair the dataset or rely on a noisier comparison later.

💡 A Fumble should complicate comparison, not erase all progress.

## Optional Investigation — Who Broke the Sync?

A physical or forensic search can reveal traces of the previous intruder.

💡 **On Vector archive:** a recovered **Bearer Archive Fragment** includes the synchronization bridge's service signature. Match it to identify this relay's corresponding isolation point without another search or Counter advance. This locates the hardware; the sabotage below still needs its normal action and carries its listed consequences.

- shielded access panel opened manually,
- relay memory forced into local-only mode,
- no explosive damage,
- timing hardware deliberately isolated,
- a temporary synchronization bridge was removed before departure.

🔎 The previous intruder understood the network well enough to create a controlled outage.

Possible clues:

- custom tool marks,
- non-Imperial diagnostic cable residue,
- a single copied timing parameter left in buffer memory,
- a partial outbound route toward another deep node.

Do not identify the intruder unless the campaign already established them.

💡 This clue can seed a recurring unknown rival or potential ally.

## Phase 2 — The Network Returns

At **Bearer Synchronization 3/4**:

> _A second layer appears across the same route map._
>
> _No new stars. No new stations._
>
> _Only instructions about who is allowed to arrive there._

Immediately reveal several changes.

### Changed Data

The bearer layer may add:

- bearer identity tags,
- route priority,
- `ON VECTOR / DEVIATING / LOST`,
- thermal-response flags,
- forbidden rescue diversions,
- route corrections not present in ordinary navigation,
- destination-integrity checks.

A branded character may appear as an active record.

### The Comparison

The crew can now compare the two snapshots.

Possible conclusions:

1. **Navigation and bearer routing are separable.**
2. **The bearer layer is additive rather than fundamental to the relay’s normal navigation function.**
3. **Thermal-response instructions are referenced, but not generated locally.**
4. **Bearer records alter which routes are considered acceptable, not which routes physically exist.**
5. **A filter or shield might be able to suppress, delay, or falsify bearer-network traffic without blinding normal navigation.**

This is enough to justify a long-term engineering project.

<GameCard type="AssetCard" slug="base_document" modifierSlug="base_hidden" />

🏺 **Hidden Document** — Gain **Bearer Differential Dataset**.

## **Bearer Filter Project**

If the crew has both the clean and synchronized datasets, establish a persistent project:

<GameCard type="CounterCard" slug="construction" title="Bearer Filter Project" />

Set **Bearer Filter Project** to `0/6`.

Progress can later be gained through:

- studying relay snapshots,
- acquiring specialist shielding hardware,
- recovering bearer-network components,
- consulting a suitable expert,
- testing prototypes against live relays.

At `6/6`, the project should enable a new capability such as:

- temporarily masking bearer traffic,
- delaying synchronization,
- filtering route conditioning from ordinary nav data,
- creating a short safe window for deceptive routing.

💡 Do not promise complete immunity from the bearer system unless later fiction earns it.

## The Relay Notices You

At **Bearer Synchronization 3/4**, the station may identify a branded character.

> _A status line appears without being requested._
>
> _BEARER: PRESENT._
>
> _VECTOR: VALIDATING._

If no exile is branded, use a nearby bearer record or equivalent campaign-relevant identification instead.

### At `4/4`

The relay begins active response:

- closes restricted access,
- preserves current bearer data,
- broadcasts synchronization status,
- attempts to maintain valid route telemetry,
- may cycle docking clamps or access doors if the crew is physically attached.

This is not automatically a combat encounter.

It is an **escape / timing problem**.

## Optional Sabotage

The crew may try to create another desynchronization instead of simply leaving.

Possible methods:

- isolate the timing bridge,
- physically disconnect the bearer bus,
- overload synchronization hardware,
- jam the hidden channel,
- replay the previous intruder’s method,
- spoof a fault state.

🃏 Request an Outcome Card.

Default stakes:

- **Success:** reduce **Bearer Synchronization** by 2 and create a brief clean window.
- **Partial Success:** reduce it by 1, but damage equipment, expose the ship identity, or create a persistent relay **Complication**.
- **Fumble:** sabotage fails and the relay jumps to `4/4`; current credentials or tools may become quarantined.

💡 The goal is temporary disruption, not destroying the entire network.

## The Spin Departure

The crew eventually needs to leave.

If they have a functioning Spin Drive, this is the first strong opportunity to test it under real pressure.

### Prepare the Jump

A normal safe jump with time and valid navigation does not need an Outcome Card.

Request one if:

- the relay is actively locking access,
- the crew jumps before calibration finishes,
- the ship is physically constrained,
- the route has just changed,
- the crew attempts to leave during a new desynchronization window.

### Suggested Stakes

- **Success:** clean Spin departure on the intended route.
- **Partial Success:** jump succeeds; choose a rough transition, temporary ship **Complication**, lost sensor lock, or arrival slightly off the ideal position.
- **Fumble:** jump still may occur if fiction supports it, but at serious cost: ship damage, route uncertainty, separated external equipment, or arrival into immediate danger.

💡 This should feel like a meaningful test of the ship’s new capability, not a random chance to destroy the vessel.

## Chaos Opportunities

Chaos results fit this encounter especially well.

Examples:

- the clean and synchronized snapshots disagree about a location that should be physically identical,
- the relay briefly lists the crew as already departed before the jump occurs,
- a bearer record appears with a timestamp from the future,
- the previous intruder’s diagnostic signature answers a query automatically,
- the ship arrives safely but the relay logs a different destination.

Keep Chaos double-edged and unresolved.

## Fumbles and Catastrophes

Good Fumble consequences:

- +1 **Bearer Synchronization**,
- one dataset becomes partially corrupted,
- tool or relay interface gains a **Complication**,
- ship identity becomes exposed,
- route validation narrows,
- a useful clean-data window closes,
- the relay physically constrains departure.

Good Catastrophe package:

- current objective succeeds,
- **Bearer Synchronization** jumps to `4/4`,
- one navigation subsystem or external sensor takes persistent damage,
- the crew gains 1 **Distress** or 1 **Injury** if the failure becomes physically violent,
- a future network node now has a clean trace of the crew.

Do not erase the comparison dataset if it was already successfully captured.

## Optional Recurring Threat Foreshadowing

If the campaign needs a visible external threat, use this once:

📅 **Trigger:** shortly after synchronization returns.

A distant sensor contact appears at the edge of relay range.

- too small for a warship,
- no normal arrival signature,
- heading is consistent with the same route the bearer network just validated,
- it does not engage before the crew leaves.

💡 This can foreshadow Execution Hounds, a hunter ship, another bearer, or a recurring antagonist later. Do not explain it here.

## ⚖️ Resolution

- **Clean Relay Snapshot recovered:** retain **Document**.
- **Bearer Differential Dataset recovered:** retain **Hidden Document**.
- **Bearer Filter Project established:** place **Construction** Counter at `0/6`.
- **Previous intruder evidence recovered:** gain one lead toward whoever created the desynchronization.
- **Temporary sabotage succeeds:** future local testing may be easier.
- **Relay reaches `4/4`:** a fresh network trace may exist and current service access may be burned.
- **Spin departure succeeds:** confirm the ship can reliably perform independent Spin travel.

### Low-Tension Fallout

A far jump gives enough time for one meaningful downtime action.

Offer:

- study the new dataset,
- begin **Bearer Filter Project** work,
- repair a ship Complication,
- recover Injury or Distress,
- talk with a crew member about what the relay revealed.

A useful NPC prompt:

> _“If we can separate the route from the thing controlling it, that means the road isn’t the prison.”_

🎭 **Does the crew want to make the filter a priority, or keep moving before the network adapts?**

💡 End once the crew has left Khepri-Null and chosen what the new technical discovery means for their next leg.

### Where the Crew Can Go Next

- **Enter Stage 3:** use the departure already resolved above to open the deeper-frontier route. Do not charge a second arrival cost for the same jump.
- [Spin Cycle](./spin-cycle-laundry-day.md) — Close passing contact, 0 Fuel. Take a safe downtime beat, customize the ship, or work on the Bearer Filter Project if established.
- [The Damaged Relay](./the-damaged-relay.md) — Close within the new frontier region, 0 Fuel. Recover Fuel, maintenance hardware, or a utility drone before the structure collapses.
- [Sable Junction](./sable-junction.md) — Far, 1 Fuel for the onward trip. Find registration, supplies, jobs, and information buyers; valuable data may attract attention.
- [Carl’s Very Convenient Emergency](./carls-very-convenient-emergency.md) — Far, 1 Fuel if Carl’s emergency beacon is active. Risk combat to help a recurring trader and gain a major ship-specialization upgrade.

💡 Use the crew’s actual position when quoting travel: Close costs 0 Fuel; Far costs 1 Fuel and allows one downtime action per player. Disclose the cost before departure and do not charge twice for a leg already paid. Only offer locations still reachable in the fiction.

- **Resource fallback:** at 0 Fuel, use [Fuel for the Freezing](./fuel-for-the-freezing.md); at 0 Shuttle Integrity without another route to safety, use [Lost Shuttle Rescue](./lost-shuttle-rescue.md). Resume this stage afterward.
