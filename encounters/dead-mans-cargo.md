---
title: "Dead Man’s Cargo"
prompt: "Crack open a sealed security container recovered from the relay debris field, survive the security beacon hidden inside it, and extract the Survey Data Core before an automated recovery swarm arrives."
size: M
duration: "35–45 minutes"
objective: "Disarm the container’s security response, recover its Survey Data Core, and decide how much additional technical salvage to risk before the recovery drones reach the ship."
pressure: "Tampering with the container silently wakes a three-stage security beacon. Once activated, an automated recovery fleet begins converging on the crew’s position."
structure: "Multi-stage technical heist with discovery, electronic countermeasures, physical lock defeat, a real incoming drone threat, and an investigation payoff that introduces the Meridian Wake temporal-anomaly data."
imageUri: "../assets/scenes/dead_mans_cargo.png"
stages: ["3 — The Deeper Frontier"]
---

# Dead Man’s Cargo

**💡 Crack open a sealed security container recovered from the relay debris field, survive the security beacon hidden inside it, and extract the Survey Data Core before an automated recovery swarm arrives.**

## 💡 Storyteller Overview

- **Adventure stage:** 3 — The Deeper Frontier. Conditional frontier follow-up to the relay’s recovered container; playable aboard ship whenever opened.

- **Setup:** the crew recovered a sealed security container from the debris field around the damaged relay.
- **Conditional entry:** no recovered container means no encounter. It can remain sealed, be left behind, or be sold. If opened before leaving the damaged relay, retain that site's structural state; moving the container does not reset another active hazard.
- **Contents:** a hardened **Survey Data Core**, specialist field-analysis hardware, and small pieces of valuable technical salvage.
- **Origin:** the container belonged to Meridian Wake, whose measurements sampled the displaced refuge through the Threshold. The repeatable eleven-second phase offset is evidence of that connection, not another lost star system or a usable ordinary Spin route into the refuge.
- **Security:** opening, powering, probing, drilling, or electronically attacking the container can trip an internal recovery beacon.
- **Threat:** the beacon does not summon one enemy. It wakes a distant automated **recovery fleet** made of fast security drones designed to reclaim the container and erase unauthorized access.
- **Multi-stage process:** the beacon must be dealt with through several distinct steps:
  1. detect the hidden security response,
  2. prevent or break the outbound handshake,
  3. disable the physical transmitter / authentication core,
  4. defeat the container locks,
  5. extract and isolate the Survey Data Core.
- **Pressure:** once the recovery fleet is inbound, the crew can continue opening the container, work on the beacon, prepare defenses, move the ship, or abandon the prize.
- **Combat:** if the fleet arrives, the encounter becomes a short high-tension defense / escape. Recovery drones should be dangerous through numbers and objectives, not high Toughness.
- **Open solutions:** hack, isolate, cut, shield, jam, physically remove the transmitter, vent the container, put it in an airlock, throw it away, use a drone, spoof authorized recovery, or flee.
- **Reward:** the Survey Data Core opens the **Meridian Wake** investigation thread and gives valuable navigation / anomaly data.
- **Recurring threat:** the first arrival of recovery drones should be visible and physical. Let the crew watch them enter sensor range and begin coordinated approach patterns.
- **Threat boundary:** these are finite survey-recovery machines responding to a physical beacon. They are neither the Void Horror nor a surprise bearer scan. No separate Horror omen occurs here. A working Bearer Filter still blocks bearer handshakes; it cannot suppress an unrelated transmitter the crew leaves active.
- **Ship state:** the container can occupy a cleared common-cabin space or an installed hold. Identify its actual location before cutting or venting; do not assume an unreclaimed compartment is usable. At 0 Integrity the surviving hull and rooms are disabled, not automatically destroyed.

## Stunt Suggestions

<CardRow>
  <GameCard type="StuntCard" slug="safecracker" />
  <GameCard type="StuntCard" slug="tinkerer" />
  <GameCard type="StuntCard" slug="senseDanger" />
  <GameCard type="StuntCard" slug="historian" />
</CardRow>

- **Safecracker** — Defeat the container’s physical actuator locks without damaging the core.



- **Tinkerer** — Repurpose ship systems, a maintenance drone if one is aboard, shielding, or the airlock to isolate the beacon or open the container.



- **Sense Danger** — Notice the hidden handshake or recognize that the container is calling something before the recovery fleet becomes visible.



- **Historian** — Reconstruct Meridian Wake's earlier survey and the cancellation of a concentrated arrival trial from its dated records.

💡 In solo play, offer at least two of these opportunities. An exile may gain at most one offered Stunt during this scene.
## Introduction

![Realistic digital painting, 3:2 interior — a reinforced black-and-gray security container strapped inside a small starship cargo bay, heavy actuator locks, sealed service hatch, faint internal status lights, a compact utility drone nearby with tools extended, a crew workbench and cables around it, restrained amber and blue industrial lighting, clean grounded far-future style, lower detail density, no readable text, no logos.](../assets/scenes/dead_mans_cargo.png)

> _The container looked dead when you pulled it from the debris field._
>
> _Then a passive diagnostic probe powers up._
>
> _Something inside answers._

The container has:

- independent battery,
- hardened electronics,
- no visible external registry,
- two mechanical actuator locks,
- one service hatch,
- internal shielding,
- a faint active handshake protocol.

🎭 **Do you scan it, attack the electronics, open the service hatch, cut into the shell, move it somewhere safer first, or leave it sealed?**

A solo exile can hold the hatch with a brace, trace the transmitter, and release its locks in sequence. A maintenance drone or teammate makes simultaneous tasks easier, but neither is necessary. Merely carrying a sealed, unpowered container does not start the recovery call; a passive scan reveals its transmitter before the first active intrusion.

## **Recovery Fleet**

<GameCard type="CounterCard" slug="distance" title="Recovery Fleet" />

Do **not** place this Counter immediately.

Place it at `0/6` only when the container successfully transmits enough of its security handshake to summon recovery assets.

Once active:

- advance it by 1 after each shared major operation, or each full combat round once turn-based play begins,
- advance it by 1 on a consequential delay,
- advance it by 1 on a Fumble when pursuit time is an appropriate cost.

Resolve one ordinary advance per operation or round. A Fumble's stated time cost replaces it; explicit extra progress is announced before the risk. Helpers do not each spend another clock step. Shielding the beacon after acknowledgment stops new location updates but does not instantly recall drones already sent to the last-known position.

| Fleet | Threat state |
| --- | --- |
| `0/6` | Beacon handshake acknowledged somewhere outside local sensor range. |
| `1/6` | Multiple distant drive signatures appear. |
| `2/6` | Automated contacts resolve as fast recovery drones. |
| `3/6` | Drones split formation and begin predicting likely escape vectors. |
| `4/6` | First drones enter weapons / interception range. |
| `5/6` | Recovery units attempt to clamp onto the ship or isolate the cargo section. |
| `6/6` | Full recovery action: drones board, cut power, or seize the container unless stopped or escaped. |

💡 Once the Counter exists, keep mentioning visible changes. The threat should feel real long before `6/6`.

## **Security Beacon**

<GameCard type="CounterCard" slug="danger" title="Security Beacon" />

Place **Security Beacon** at `0/4` once the crew begins active tampering.

This Counter represents how far the container has progressed through its automated security response.

| Beacon | Security state |
| --- | --- |
| `0/4` | Passive authentication only. |
| `1/4` | Container detects unauthorized access and begins challenge-response checks. |
| `2/4` | Outbound handshake begins through a low-power directional transmitter. |
| `3/4` | Recovery call authenticated; place **Recovery Fleet** at `0/6`. |
| `4/4` | Container sends full location, ship profile, and tamper log. Recovery fleet gets +1 immediate progress and future spoofing becomes harder. |

Advance **Security Beacon** when:

- the container is actively probed,
- a risky electronic or physical attack fails,
- the crew powers internal systems without isolating them,
- someone opens a protected layer without suppressing the response.

💡 This gives the crew time to realize what is happening before the drones arrive.

Use one stated advance for an operation, not another for every applicable trigger. Announce the outward signal at `2/4` and allow the next action to interrupt it before authentication at `3/4`. Complete physical shielding or a severed transmitter prevents any external call even if internal tamper flags rise; only an actual transmitted acknowledgment starts Recovery Fleet. A disabled authentication core stays disabled. Restoring a connection or removing shielding reopens the risk and must be stated first.

## Stage 1 — Find the Trap

A passive scan can reveal:

- independent power source,
- hardened memory,
- physical transmitter path,
- internal actuator controller,
- encrypted outbound protocol.

A more careful scan reveals that the transmitter is not intended for normal communication.

🔎 It is a **recovery beacon**.

If the crew recognizes this before **Security Beacon 2/4**, they can prepare isolation before the first outbound handshake.

💡 Recognizing the danger in time can fulfill **Sense Danger**.

### Possible Precautions

- move the container into the airlock,
- isolate cargo-bay antennas,
- wrap it in conductive shielding,
- disconnect external ship comms,
- use a maintenance drone or other physically isolated interface,
- cut the transmitter feed before opening anything,
- prepare to eject the container.

Good planning can prevent **Security Beacon** advancement without needing an Outcome Card.

Explain which path is isolated: disconnecting ship comms blocks a wired route, while the container's own transmitter needs shielding, jamming, or physical disconnection. Do not secretly treat a described complete shield as ineffective merely to start the chase. Ordinary preparation does not grant Hush concealment or suppression of Mark cold.

## Stage 2 — Electronic Attack

If the crew attacks the electronics, the container fights back through authentication rather than weapons.

The electronic defense has **three layers**.

### Layer A — Challenge Response

The container asks for survey-fleet credentials.

Possible approaches:

- spoof service identity,
- replay old relay credentials,
- brute-force the challenge,
- force diagnostic mode,
- cut authentication hardware physically.

A recovered Relay Access Module is a genuine maintenance credential, but belongs to public relay service rather than Meridian Wake's recovery fleet. It can open the compatible service diagnostic interface to locate the transmitter without a risky probe; it does not silently become valid ownership or cancellation authority. Without it, a passive scan and physical cable tracing provide that information normally.

🃏 If risky:

- **Success:** bypass the challenge without Beacon escalation.
- **Partial Success:** bypass it, but **Security Beacon +1** or leave a trace.
- **Fumble:** access fails and **Security Beacon +1**; current electronic approach is quarantined until something changes.

### Layer B — Outbound Handshake

At `2/4`, the container begins transmitting.

> _A display shows a signal so narrow it barely appears on the ship’s own comm board._
>
> _It is pointed away from you._

The crew can:

- jam it,
- physically sever transmitter power,
- rotate the container,
- move it behind hull shielding,
- eject it into a shielded service compartment,
- spoof a valid cancellation response.

🃏 State clear stakes.

A useful default:

- **Success:** handshake broken; reduce **Security Beacon** by 1.
- **Partial Success:** transmission disrupted, but a partial burst escapes; no fleet yet, but the next Beacon advance to `3/4` cannot be prevented by the same method.
- **Fumble:** handshake completes; set **Security Beacon** to at least `3/4` and place **Recovery Fleet**.

### Layer C — Authentication Core

Even after the outbound signal is interrupted, the internal security controller keeps trying.

It must be:

- disabled,
- removed,
- destroyed,
- convinced recovery succeeded,
- or isolated from the rest of the container.

This is the step that makes the beacon problem **multi-part** rather than one hacking roll.

💡 The crew can open the container before solving this, but the security response keeps escalating.

## Stage 3 — Physical Service Hatch

The service hatch exposes:

- actuator wiring,
- transmitter feed,
- authentication core,
- emergency release,
- several decoy cables designed to trigger tamper alarms if cut.

Possible approaches:

- use a Utility Cutter,
- let a maintenance drone manipulate the actuators,
- trace cables,
- force the release mechanically,
- remove the hatch entirely.

### Defeating the Actuators

🃏 Request an Outcome Card if the crew forces or bypasses the locks.

- **Success:** both actuator locks release.
- **Partial Success:** locks release, but choose +1 **Security Beacon**, damaged cutter / tool, or one actuator jams and must be manually forced.
- **Fumble:** one lock releases but the other hard-seizes, or both remain shut and **Security Beacon +1**. The situation changes; do not simply repeat the same roll.

💡 Defeating the locks can fulfill **Safecracker**.

### Using a Maintenance Drone

A maintenance drone can:

- hold the hatch,
- trace actuator motion,
- physically pull release rods,
- operate in the airlock while the crew stays behind cover,
- carry isolated electronics away from the container.

💡 Repurposing a maintenance drone or ship systems in a clever way can fulfill **Tinkerer**.

## Stage 4 — The Recovery Fleet Is Real

Once **Recovery Fleet** reaches `1/6`:

> _Three drive signatures appear at the edge of passive sensors._
>
> _Then six._
>
> _Then the sensor display stops counting individual contacts and labels them as a formation._

They are not hypothetical.

### Recovery Drone Fleet

Use two types.

<GameCard type="ActorCard" slug="construct" roleSlug="pawn" />

### Recovery Drone — `Minion + Fast`

- **Toughness:** 1.
- **Attack:** 1 **Injury** or fitting ship-scale **Complication**.
- **Behavior:** disable engines, cut antennas, clamp to hull, recover cargo.
- **Priority:** reclaim the container rather than kill crew.

<GameCard type="ActorCard" slug="construct" roleSlug="stalker" />

### Recovery Controller — `Stalker + Harassing`

- **Toughness:** 2.
- **Role:** coordinates the swarm and maintains authentication with the container.
- **Behavior:** stays farther out, marks ship systems, predicts escape vectors.
- Destroying or jamming it can slow the **Recovery Fleet** Counter by 1.

The dispatched group contains **six Recovery Drones and one Recovery Controller**. Track disabled, destroyed, captured, or diverted units; there are no hidden reinforcements. In solo play, at most two ordinary drones directly contest actions at once; the others tow, guard approach lanes, or wait for cargo. Larger crews can face more simultaneous fronts without adding units. Most drones are objective pressure rather than individual attacks every round.

Destroying the Controller applies its listed one-step slowdown once and ends coordinated prediction and fresh authentication. Surviving drones can still complete a local grab or pursue a visible target, but they cannot learn a new concealed route or summon an identical replacement Controller. Removing or fooling the beacon then makes breaking contact a practical escape, not an endless recurring swarm.

## Stage 5 — Open the Container

Once the mechanical locks are defeated, the container opens in layers.

### First Layer — Field Equipment

Recover:

- specialist sensor couplings,
- rugged power adapters,
- calibration tools,
- shielding plates.

<GameCard type="AssetCard" slug="base_tools" />

🏺 **Tools** — Gain **Survey Field Tools** suitable for advanced sensor and anomaly work.

These supply the calibration couplings and isolated interface needed to read the core safely or compare compatible phase instruments at a service bench. They are useful equipment even without the data, but contain no complete suppression procedure, live refuge reference, or automatic severance knowledge.

### Second Layer — Technical Salvage

Several compact modules are valuable but nonessential.

<GameCard type="AssetCard" slug="base_resources" />

🏺 **Resources** — Gain **1 Material** equivalent if the crew takes the time to strip the container.

Add it up to the actual Materials maximum, initially 6, or retain its **Resources** representation for later trade; do not count both. The field tools and isolated core are handheld salvage. Keeping them does not require a cargo room or enlarge ordinary storage capacity.

💡 If the recovery fleet is inbound, this is the “greed” reward.

### Third Layer — Survey Data Core

The central object is a rugged sealed data unit.

<GameCard type="AssetCard" slug="base_document" modifierSlug="base_hidden" />

🏺 **Hidden Document** — Gain **Meridian Wake Survey Data Core**.

It contains:

- survey logs,
- anomaly measurements,
- temporal-offset observations,
- route records,
- test results,
- damaged classified references to **Threshold** research.

## Isolate the Data Core

The Data Core has its own passive authentication system.

If removed without isolation:

- it may attempt another handshake with the container,
- it does not independently summon another fleet,
- but it may allow the Recovery Controller to locate the exact cargo position aboard the ship.

The crew can:

- disconnect it cleanly,
- place it in isolated storage,
- use a shielded case,
- leave it powered down.

No Outcome Card is needed if the crew already understands the danger and has a sensible method.

## Stage 6 — First Look at the Survey Data

If the crew has time before escaping, they can inspect the core immediately.

Routine metadata reveals:

- project vessel / mission name: **Meridian Wake**,
- surveys of spatial and temporal irregularities,
- recurring measurements around an approximately **11-second phase offset**,
- several surveyed positions where the same brief phase signature was detectable,
- classified references to **Threshold Aperture** testing.

The uncorrupted comparison notes describe repeated observations of one displaced, inhabited refuge. Ordinary Spin survey passes reached the surrounding region but never the refuge itself; brief aperture samples showed the same damaged compartments each time. The different map points are listening positions around one connection, not separate lost systems or additional prizes. Early excerpts need not identify Elian; a later authenticated live contact can establish whose refuge these measurements sampled.

A dated operations appendix records a canceled concentration trial: several bearer crews held together, exterior frost reports, lost support craft, and subsequent instructions to separate `ARRIVAL SLOT` times. It corroborates KH-17 or later queues without proving that the survey crew understood the fatal use of a bearer. It contains no current captive deadline and does not advance Threshold progress because the protagonists spent time opening a box.

A deeper reconstruction can reveal one striking log:

> _Sensor returns repeatedly recorded objects at positions they would occupy seconds later._

Another:

> _Physical samples exposed to a high-intensity field returned with inconsistent time stamps and altered structural stress._

💡 Give the readable comparison and scheduling notes without a special decoder or named witness. Deeper protected records may sharpen the account, but their loss never removes the only explanation. If the crew already knows the refuge's identity or the lethal queue, these dated independent records become evidence for skeptical crews or Quill's negotiated trade, not a demand to replay discovery.

### Decode the Core

🃏 Request an Outcome Card only if attempting deeper recovery from corrupted or protected sectors.

- **Success:** gain a strong anomaly clue or complete data section.
- **Partial Success:** recover it, but one secondary archive is corrupted or the work takes enough time for **Recovery Fleet +1**.
- **Fumble:** protected sector locks down or corrupts one optional record; the core itself remains valuable.

💡 Reconstructing the historical survey or canceled trial can fulfill **Historian**. Matching this archive's phase interval with an already recovered Peregrine dataset or Hearthlight log is routine comparison, not another risky investigation.

### A Useful Archive, Not a Live Key

Keep the raw timing tables and field-test procedure if recovered. At a later instrument showing the same eleven-second signature, the crew can immediately recognize and select the matching diagnostic sequence instead of repeating the initial identification work. Survey Field Tools provide its physical calibration interface; other suitable station tools work too. The archive is stale: current live reference measurements, stabilization work, materials, transport seats, and their risks still matter. Pale Crossing has independent on-site sources for every essential rescue and severance input.

## 📅 Fleet Escalation

### `2/6` — Identification

> _The contacts resolve into small autonomous craft. No crew compartments. No open comm channel._

The crew’s sensors can identify:

- coordinated navigation,
- recovery clamps,
- cutting arms,
- light weapon systems.

### `3/6` — Interception Pattern

> _The drones stop flying toward your current position._
>
> _They begin flying toward where your escape vectors lead._

- careless straight-line flight becomes dangerous,
- clever course changes or false telemetry can buy time.

### `4/6` — First Contact

The lead drone enters tactical range.

Use turn-based play if the crew is still working on the container.

Possible crew priorities:

- finish extracting the core,
- defend the ship,
- eject the empty container as a decoy,
- spoof authorized recovery,
- jump / burn away,
- send a maintenance drone outside,
- attack the Controller.

### `5/6` — Hull Contact

Drones attempt to clamp onto the ship.

Incoming threats might be:

- **Engine Feed Cut** — Complication.
- **Sensor Mast Disabled** — Complication.
- **Cargo Lock Breached** — Complication.
- **Boarding Clamp Attached** — Stuck-like ship state requiring removal.

### `6/6` — Recovery Action

The swarm commits fully.

If the crew has not escaped or defeated the Controller:

- drones cut power toward the cargo bay,
- boarding / cutting units move toward the container,
- the Controller transmits recovery authorization,
- the crew faces immediate loss of the core or a serious ship fight.

💡 This is not automatic defeat. It means the scene has become a full escape / defense crisis.

## Breaking the Pursuit

Possible solutions:

- destroy the Recovery Controller,
- complete a Spin jump,
- spoof a successful recovery and eject the empty container,
- hide behind a large station / asteroid,
- disable the fleet’s authentication link,
- split the drones with decoy signatures,
- outrun them if the ship has the capability,
- physically capture one for study.

### Decoy Container

Once the Survey Data Core is removed, the empty security container is excellent bait.

A successful spoof can make the fleet believe the container remains intact.

This can reduce **Recovery Fleet** by 1–2 or provide a clean escape depending on the plan.

For a proposed escape, state success, partial, and failure before an Outcome Card: success breaks contact with the stated salvage; partial breaks contact but loses the agreed decoy or causes a named equipment Complication; failure leaves the current intercept active and a different route or bargain available. If the beacon is isolated and the ship can simply leave unobserved, no roll is needed. A Far escape leg costs the usual 1 Fuel once; using local cover or ejecting the box does not secretly charge a Spin jump. At 0 Fuel offer the resource fallback or a local defense/decoy; lack of propulsion does not compel surrender of every possession.

## Fumbles and Catastrophes

Good Fumble consequences:

- **Security Beacon +1**,
- **Recovery Fleet +1**,
- tool or cutter gains a persistent **Complication**,
- one lock hard-seizes,
- Survey Data Core extraction becomes slower,
- a drone clamps onto the hull,
- one optional Material reward becomes inaccessible.

Good physical consequences once drones arrive:

- 1 **Injury** during violent maneuvering or boarding,
- 1 **Distress** when the swarm surrounds the ship,
- damaged ship system,
- lost external Asset,
- a maintenance drone or another companion machine becomes separated or damaged.

### Catastrophe

A Catastrophe should combine several layers:

- current objective still resolves,
- **Recovery Fleet +2**,
- one ship system gains a persistent **Complication**,
- an exposed exile takes 1 **Injury**,
- one optional reward is lost,
- the fleet learns the ship’s real identity.

Do not casually destroy the Survey Data Core if it was already successfully recovered.

Warn before a cutting drone threatens an occupied compartment, installed room, or secured cargo. Ordinary damage may disable the hull at 0 Integrity; actual destruction needs a separately announced hazard and response. The paid rescue fallback can recover a surviving home with its secured contents, patch to 1 Integrity and at least 1 Fuel while preserving saved reserves, and charge 1 Materials plus one safe hour to recommission retained rooms. Pod evacuation carries its actual seats and handheld belongings, not the whole hold. Required rescue and repair work cause no new delay cold.

## Optional Capture — Recovery Drone

If a drone is disabled cleanly rather than destroyed:

<GameCard type="AssetCard" slug="base_resources" modifierSlug="base_hidden" />

🏺 **Hidden Resources** — Gain **Recovery Drone Components**.

Possible future use:

- study fleet authentication,
- improve a jammer,
- build a decoy beacon,
- sell to a specialist,
- add progress to a security / sensor project.

💡 This is optional and should not become a second full encounter here.

## ⚖️ Resolution

Possible outcomes:

- **Survey Data Core recovered:** retain **Meridian Wake Survey Data Core**.
- **Survey Field Tools recovered:** retain **Tools**.
- **Technical salvage stripped:** gain **1 Material**.
- **Beacon disarmed before Fleet activation:** no pursuit occurs.
- **Fleet summoned but escaped:** establish whether the fleet retained ship identity or cargo signature.
- **Recovery Controller destroyed / captured:** future recovery systems may be easier to spoof.
- **Empty container used as decoy:** the physical container is lost, but the core remains safe.
- **Core abandoned:** the fleet recovers it and the opportunity is lost unless the crew later intercepts the shipment.

Record the actual transmissions, remaining machines, recovered items, and whether the core is isolated. If no authenticated call escaped, no fleet was dispatched. If the crew surrendered only the container, its recovery directive gives the machines no reason to continue pursuing unrelated cargo. A destroyed Controller stays destroyed. No ongoing telemetry survives merely because a threat appeared once.

### Continuing Hook

Once safe, the Survey Data Core can support a dedicated investigation scene or downtime project.

The first clean result is simple:

**Meridian Wake's repeatable eleven-second phase discrepancy links these surveys to one displaced refuge accessible through the Threshold. Ordinary Spin cannot enter it.**

Later live contact can authenticate the inhabitant and match the archived compartments. If the core was never recovered, Peregrine supplies the repeatable signature and Pale Crossing supplies the live refuge evidence; Carillon's observable queue explains the schedule. Skipping or losing this optional archive costs preparation and trade leverage, not essential answers or a viable ending.

💡 End when the crew is safely away with or without the Data Core. Do not immediately dump every Meridian Wake revelation in the same scene.

### Where the Crew Can Go Next

- [Sable Junction](./sable-junction.md) — Bring the Survey Data Core to Quill & Vector if recovered, or trade other salvage and seek work if it was lost. First frontier approach is Far, 1 Fuel; no travel cost if already docked there.
- [Carl’s Very Convenient Emergency](./carls-very-convenient-emergency.md) — Follow an active emergency beacon for combat and a ship-specialization reward; a Far diversion costs 1 Fuel.
- [Spin Cycle](./spin-cycle-laundry-day.md) — Close passing contact, 0 Fuel if available after the crew escapes pursuit. Offer recovery or study without adding a mandatory crisis.
- If opened during another journey, resume that journey after resolving the security response. Do not charge Fuel merely for playing this aboard-ship encounter.

💡 Use the crew’s actual position when quoting travel: Close costs 0 Fuel; Far costs 1 Fuel and allows one downtime action per player. Disclose the cost before departure and do not charge twice for a leg already paid. Only offer locations still reachable in the fiction.

- **Resource fallback:** at 0 Fuel, use [Fuel for the Freezing](./fuel-for-the-freezing.md); at 0 Shuttle Integrity without another route to safety, use [Lost Shuttle Rescue](./lost-shuttle-rescue.md). Resume this stage afterward.
