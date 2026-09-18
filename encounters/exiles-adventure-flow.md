# Exiles of the Hungry Void — Adventure Flow

## Overview

The encounters are **not intended to be played as one fixed 15-scene chain**.

The adventure works better as a sequence of **regions**. Each region contains:

- one encounter that advances the main mystery,
- one or more optional opportunities for resources, equipment, allies, or information,
- a meaningful choice about whether to spend time and Fuel on a detour,
- occasional Low Tension scenes between dangerous encounters,
- fail-forward encounters that appear only when the crew gets into serious trouble.

The intended backbone is:

**Last Stop Exchange → On Vector → Khepri-Null region → acquire a Spin Drive → Eleven Minutes → deeper frontier → Sable Junction**

Everything else either strengthens the crew, reveals more of the mystery, changes later scenes, or provides a fallback when resources run out.

## Stages for the Encounter List

An **adventure stage** is one of the regions below, not an encounter’s internal numbered phases. The editor reads the `stages` list in each encounter’s frontmatter; shared scenes can belong to several stages.

| Stage | Encounters | Exit |
| --- | --- | --- |
| **1 — The First System** | [Last Stop Exchange](./last-stop-exchange.md), [The Last Passenger](./the-last-passenger.md), [Wayfarer Nine](./wayfarer-nine.md), [On Vector](./on-vector.md) | Update the purchased chart at On Vector and cross to Khepri-Null under normal propulsion. |
| **2 — Khepri-Null** | [KH-17](./kh-17-abandoned-habitat.md), [Patchwork Yard](./patchwork-yard.md), [Peregrine Service 4](./peregrine-service-4.md), [Eleven Minutes](./eleven-minutes-khepri-null.md) | Acquire independent Spin capability, resolve Eleven Minutes, and depart. |
| **3 — The Deeper Frontier** | [The Damaged Relay](./the-damaged-relay.md), conditional [Dead Man’s Cargo](./dead-mans-cargo.md), [Sable Junction](./sable-junction.md) | Use Sable’s information and route choices to launch the next chapter. |
| **Shared: Stages 2–3** | [Spin Cycle](./spin-cycle-laundry-day.md), [Carl’s Very Convenient Emergency](./carls-very-convenient-emergency.md) | Optional downtime or floating combat; neither automatically completes a stage. |
| **Shared: Stages 1–3** | [Fuel for the Freezing](./fuel-for-the-freezing.md), [Lost Shuttle Rescue](./lost-shuttle-rescue.md) | Triggered safety nets; resume the interrupted stage. |
| **Examples** | [Relief for Sale](./example-small.md), [The Station That Whispered Back](./example-medium.md), [Fangs in the Sun](./example-large.md) | Unassigned examples; use only when they fit the current route. |

The regional flow is the extended campaign route. For the roughly four-hour first segment, preserve [the game-design endpoint](../docs/game-design.md#first-segment-endpoint): an opportunity to acquire a larger, upgradeable ship. A Spin Drive installation or Carl’s specialization upgrade alone does not fulfill that endpoint.

---

# Travel Structure

Stages 1 and 2 are regions of **the same starting star system**. Stage 1 covers the opening trade hub and outer relay cluster; Stage 2 covers the farther-out Khepri-Null region. The first interstellar departure follows the Patchwork–Peregrine Spin Drive acquisition and Eleven Minutes. See [the canonical travel rules](../docs/game-design.md#propulsion-charts-and-navigation-relays).

- **Normal propulsion:** docking, local maneuvering, and travel between locations anywhere in this system, including Peregrine Service 4.
- **Spin Drive:** faster-than-light travel between star systems. Knowing a distant waypoint does not make it reachable with ordinary engines.
- **Purchased chart:** surveyed routes, local points of interest, service notes, and distant landmark bearings.
- **Relay update:** current hazard timings, approach vectors, and traffic conditions overlaid on that chart. Relays are navigation and communications infrastructure, not jump gates. Public updates are free.

## Close and Far

Use only two travel categories unless an encounter specifically needs something different.

### **Close**
- **0 Fuel**
- negligible travel time
- no automatic downtime action
- normally within the same local system, station cluster, moon, relay field, or nearby route

### **Far**
- **1 Fuel**
- enough travel time for **one downtime action per player**
- normally crosses a substantial part of a system or follows a significant interplanetary route; later Spin journeys can also be Far

A Far trip should feel like a decision, not a tax.

Do **not** charge Fuel for every encounter. Once the crew spends Fuel to reach a new region, several nearby encounters can be Close.

**Opening costs:** Last Stop Exchange → outer relay cluster costs 1 Fuel once. On Vector, Wayfarer Nine, Hearthlight, and the sheltered service berth are Close to one another. On Vector → Khepri-Null costs a separate 1 Fuel; KH-17 and Patchwork are then Close. Both Far legs use normal engines and allow one downtime action per player.

---

## What Players Should Know Before Choosing

When presenting destinations, give:

1. **Distance** — Close or Far.
2. **What is there** — distress signal, station, relay, salvage site, etc.
3. **Likely opportunity** — supplies, information, repairs, money, ally, route forward.
4. **Known danger** — only what sensors, rumors, or existing information reasonably reveal.

Do **not** reveal every reward number, secret, or twist.

Example:

> **Civilian Distress Signal — Close once at the relay cluster**
>
> A damaged civilian transmitter is still updating. Possible survivors and salvage. The wreck appears unstable.
>
> **Outer Navigation Relay — Far, 1 Fuel**  
> The Void Mark points roughly this way. The relay should contain deeper-route navigation data, but something intermittently blocks its signal.
>
> **Industrial Signal — Close once at the relay cluster**
>
> An old service vessel still has powered machinery. The same 1 Fuel cluster approach reaches it; likely technical salvage and possibly Fuel.

Each option promises something different.

---

# Adventure Flow at a Glance

```text
START
  |
  v
LAST STOP EXCHANGE
  |
  |  Far: 1 Fuel, normal propulsion
  v
OUTER RELAY CLUSTER
  |-- The Last Passenger (optional) --|
  |-- Wayfarer Nine (optional) -------|  all Close to one another
  |                                  |
  +----------> On Vector <------------+
                 |  public hazard update; optional intrusion
                 |  Far: 1 Fuel, normal propulsion
                 v
         KHEPRI-NULL REGION (same star system)

KHEPRI-NULL REGION
  |
  |-- KH-17 Abandoned Habitat
  |
  |-- Patchwork Yard
         |
         +--> Peregrine Service 4
                  |
                  +--> return to Patchwork
                         |
                         +--> Spin Drive installed
                                  |
                                  v
                    Eleven Minutes: Khepri-Null
                                  |
                                  +--> Spin Cycle / Laundry Day
                                  |
                                  v
                         DEEPER FRONTIER

DEEPER FRONTIER
  |
  |-- The Damaged Relay
  |       |
  |       +--> Dead Man's Cargo
  |
  |-- Carl's Very Convenient Emergency
  |
  |-- Sable Junction
          |
          +--> local black-box recovery
          +--> jobs / registration
          +--> Quill & Vector
          +--> Red Thread
          +--> Shrine Walk
          +--> Blue Static
          +--> grocery market
          |
          v
      NEXT CHAPTER / DEEPER ROUTES


FAIL-FORWARD ENCOUNTERS — INSERT WHEN TRIGGERED
  Fuel = 0            --> Fuel for the Freezing
  Shuttle destroyed   --> Lost Shuttle Rescue
```

---

# Region 1 — The First System

## 1. Last Stop Exchange — Required Opening

**Role:** campaign introduction and first navigation hub.

The crew begins with an obsolete / purged navigation archive and only one nearby commercial signal. At Last Stop Exchange they meet **Carl Day**, learn that the Exile Brand hides a deeper problem, and can acquire the current system chart.

The chart should open the adventure rather than point to one mandatory next encounter.

It already plots Khepri-Null, KH-17, and Patchwork farther out in this system. Its wider index names Sable Junction, Ashfall Depot, Carillon Relay, and Pale Crossing, with reasons to visit but without current interstellar approach data. Those landmarks reward later Spin capability; the relay updates changing hazards instead of reselling the destinations.

### Reveal these destinations

#### **The Last Passenger — Close Within the Relay Cluster**
**Signal:** civilian distress transmission.

**Player knows:**
- the distress transmission still updates,
- nobody answers direct hails,
- there may be survivors,
- civilian emergency equipment and supplies may remain aboard.

**Promises:** rescue opportunity, useful equipment, salvage, possible Fuel.

**Risk:** damaged vessel and malfunctioning emergency systems.

#### **Wayfarer Nine — Close Within the Relay Cluster**
**Signal:** derelict service tender / industrial contact.

**Player knows:**
- some systems remain powered,
- the vessel is associated with relay maintenance,
- it may contain technical equipment and Fuel,
- autonomous machinery is still moving inside.

**Promises:** technical salvage and something that may help with the outer relay.

**Risk:** active industrial machinery and unstable cargo.

#### **Outer Navigation Relay / On Vector — Far, 1 Fuel**
**Signal:** old navigation relay near the edge of the system.

**Player knows:**
- it contains route information deeper into the Hungry Void,
- the Void Mark points approximately toward it,
- its signal is intermittently obstructed,
- restricted systems may require credentials or technical access.

**Promises:** a safe normal-propulsion crossing into this system's Khepri-Null region, plus optional hidden reserves, service credentials, and personal tracking evidence.

**Risk:** unknown Imperial systems and poor access.

---

## Meaningful Choice in Region 1

The crew does **not** need to clear every location before going to the relay.

They can:

### Go directly to **On Vector**
Fastest route deeper.

**Tradeoff:** save time and exposure, but arrive with fewer resources and without the Relay Access Module from Wayfarer Nine.

The public navigation data must still allow the campaign to progress. The hidden bearer archive should simply be harder to access or reveal less information.

### Investigate **Wayfarer Nine** first
A technical-risk route.

**Gain:** Relay Access Module, Industrial Power Cell, Fuel / salvage.

**Later benefit:** stronger access to On Vector's restricted systems and a useful component for the future Spin Drive deal.

### Answer **The Last Passenger** first
A rescue / salvage route.

**Gain:** emergency equipment, valuables, possible Fuel and Materials.

**Later benefit:** more resources and trade leverage, but less direct progress toward the mystery.

### Visit both optional encounters
Possible, but the crew spends more time in the system.

The Void Mark should only begin applying pressure after **meaningful delay**, not simply because players chose to explore one useful location.

---

# 2. The Last Passenger — Optional

**Best position:** after Last Stop Exchange, before On Vector.

This encounter provides a different style of challenge from the relay storyline: exploration, rescue protocol, environmental danger, and salvage.

It should help fund later decisions rather than be required.

### Connects to
- **Wayfarer Nine**
- **On Vector**
- **Last Stop Exchange**, if the crew wants to return to Carl

### Travel
Far, 1 Fuel from Last Stop Exchange to the outer relay cluster, regardless of which cluster site the crew visits first. Once there, The Last Passenger, Wayfarer Nine, and On Vector are Close, 0 Fuel from one another. Do not charge again for the cluster approach.

---

# 3. Wayfarer Nine — Optional but Highly Useful

**Best position:** immediately before On Vector.

Wayfarer Nine is physically associated with the outer relay approach. Its **Relay Access Module** opens On Vector's protected service connection without an access check or initial security increase. Other methods remain available; it is an advantage, not a required key.

### Important principle

Do not make Wayfarer Nine secretly mandatory.

If players skip it:
- On Vector still reveals the deeper route,
- but restricted bearer data is harder to reach,
- some revelations may remain incomplete.

If players visit it:
- they gain better access,
- useful technical salvage,
- the Industrial Power Cell,
- and additional resources.

This makes the choice valuable without creating a hidden railroad.

### Connects directly to
**On Vector**

The two encounters may even be presented as two parts of the same outer-system destination:

> The navigation relay is ahead. A derelict service tender repeatedly tumbles through its transmission line.

Players can approach the relay first or investigate the tender.

---

# 4. On Vector — Region 1 Gate

**Role:** first major campaign-mystery revelation.

This closes the opening region, not the star system. Khepri-Null is an outer region of the same system, reachable by the shuttle's normal engines.

Public service confirms Khepri-Null's crossing; optional archive recovery reveals that:

- branded exiles are tracked as **bearers**,
- many bearers are converging deeper into the Hungry Void,
- Khepri-Null is the next important waypoint,
- the local relay does not itself create the supernatural cold,
- someone previously disrupted the bearer network.

The encounter establishes the direction of the next region.

## Crossing to Khepri-Null

On Vector freely overlays current debris and radiation timings on the purchased chart. Take the safe crossing under normal propulsion: Far, 1 Fuel, one downtime action per player. No Spin Drive, tow, or passage bargain is involved. The hidden bearer investigation is optional and cannot revoke this route.

The optional intrusion uses one shared four-step Relay Security audit. Operations consume the window; successes preserve their gains before threshold consequences. Its prizes are a concealed reserve of 2 Fuel and 1 Materials, a one-use Khepri-Null maintenance certificate, and the Bearer Archive Fragment with personal evidence and a useful synchronization-bridge signature. Follow the encounter for exact operation costs and exposure consequences.

Keep towing as emergency recovery in Lost Shuttle Rescue. Do not make routine hired transport a substitute for the later drive-acquisition encounter.

## End of Stage 1 — Where the Crew Can Go Next

After [On Vector](./on-vector.md), spend 1 Fuel on the normal-propulsion crossing and grant one downtime action per player. On arrival in Khepri-Null, offer both:

- [KH-17: Abandoned Habitat](./kh-17-abandoned-habitat.md) — Close, 0 Fuel. Rescue, emergency Fuel, and records compete with failing habitat systems.
- [Patchwork Yard](./patchwork-yard.md) — Close, 0 Fuel. Buy Fuel, repair, and negotiate independent Spin capability; hardware costs salvage or favors.

Before crossing, the concealed reserve is available if its manifest was recovered. [Wayfarer Nine](./wayfarer-nine.md) and [The Last Passenger](./the-last-passenger.md) remain possible local Fuel sources while accessible. At 0 Fuel trigger [Fuel for the Freezing](./fuel-for-the-freezing.md); at 0 Shuttle Integrity without safety, use [Lost Shuttle Rescue](./lost-shuttle-rescue.md). Resume afterward. Restricted records and salvage are not prerequisites for Stage 2.

---

# Region 2 — Khepri-Null

Arrival in the Khepri-Null region should reveal **two immediate useful destinations**, not one mandatory stop.

## Route choice

### **KH-17 Abandoned Habitat — Close**
**Player knows:**
- old civilian habitat,
- recently active emergency systems,
- possible supplies,
- one weak life sign may be detectable depending on sensors.

**Promises:** rescue, civilian records, Fuel / Materials, information about what happened around Khepri-Null.

**Risk:** failing station systems.

### **Patchwork Yard — Close**
**Player knows:**
- active independent repair yard,
- weapons, repairs, trade, ship modification,
- likely source of information about acquiring a Spin Drive.

**Promises:** equipment and a permanent solution to the crew's dependence on outside transport.

**Risk:** primarily economic; the useful hardware will not be cheap.

The crew may visit these in either order.

---

# 5. KH-17 Abandoned Habitat — Strongly Recommended

**Role:** humanizes the consequences of the bearer network and provides the major **living keys** revelation.

The habitat provides:

- a rescue opportunity,
- useful supplies,
- information about Khepri-Null,
- the **Encrypted Deep Network Packet**,
- the revelation that viable bearers are expected to arrive alive.

This is narratively important but should not be required to purchase a Spin Drive.

### If skipped

Do not block the adventure.

The crew can learn equivalent core information later through:
- Khepri-Null,
- Sable Junction,
- Meridian Wake material,
- or another bearer-network source.

Skipping KH-17 should mean losing **this version of the rescue and evidence**, not losing the campaign.

### Connects to
- Patchwork Yard
- Khepri-Null
- later Threshold / bearer investigation

---

# 6. Patchwork Yard — Region 2 Hub

**Role:** repair, weapons, customization, and the first major ship-progression choice.

Patchwork should make several possibilities visible:

- ordinary repairs,
- weapons,
- equipment,
- ship specialization,
- expensive Spin Drive hardware.

The first Spin Drive is earned through this later recovery-and-installation arc:

**Patchwork Yard → Peregrine Service 4 → Patchwork Yard**

Tamsin has no working compatible **Spin Phase Synchronizer** in stock. Recover it from Peregrine and negotiate the other payment / components. Cash, charts, and bargaining cannot replace the recovery with an immediate installation.

If the crew recovered the **Industrial Power Cell** from Wayfarer Nine, that earlier choice now pays off.

If not, Patchwork should offer another expensive way to cover that part of the deal.

Do not retroactively make Wayfarer Nine mandatory.

---

# 7. Peregrine Service 4 — Spin Drive Job

**Distance:** **Far, 1 Fuel**

This is an intentional detour with a major permanent reward.

Before departure, players should know:

- Peregrine is a missing service cutter,
- it carried a compatible Spin Phase Synchronizer,
- the previous salvage crew disappeared,
- their final report mentioned something matching their movement.

### Why the trip is worth 1 Fuel

The reward is not merely more Fuel.

It unlocks:
- the crew's own **Spin Drive**,
- independent access to other star systems,
- the first strong temporal-anomaly evidence,
- additional salvage if they take the risk.

That is an appropriate Far-travel decision.

### Downtime during travel

Because Peregrine is Far, each player gets one downtime action on the journey:

- repair equipment,
- recover,
- study data,
- work on a project,
- talk with another character,
- prepare specialized gear.

---

# 8. Return to Patchwork Yard

Returning from Peregrine should normally be **Close / included in the contract route**, not another Fuel tax.

Tamsin installs and calibrates the Spin Drive.

This is the major progression milestone of the first half of the campaign:

> The distant landmarks on the chart become places the crew can actually reach.

Patchwork can remain available as a recurring upgrade hub later if routes reconnect.

---

# 9. Eleven Minutes: Khepri-Null — Region 2 Gate

**Role:** first controlled Spin test and second major bearer-network revelation.

This encounter works best **after the Spin Drive is installed**.

It connects three earlier threads:

- the previous bearer-network desynchronization mentioned at On Vector,
- Khepri-Null's hidden traffic,
- the strange temporal behavior encountered at Peregrine.

The crew gets a temporary opportunity to observe the network while the bearer identification layer is desynchronized.

This should establish:
- bearer identification,
- viability telemetry,
- navigation manipulation,
- deeper vector information,
- the possibility of building countermeasures.

After this encounter, the adventure opens into a less linear frontier.

---

# 10. Spin Cycle / Laundry Day — Optional Low Tension

**Best position:** immediately after Eleven Minutes, or after any later High Tension encounter.

**Distance:** **Close / passing contact**

No Fuel cost.

Spin Cycle exists primarily for pacing:

- clean and repair clothing,
- improve ship comfort,
- customize equipment,
- socialize,
- recover,
- spend one meaningful downtime action,
- make the ship feel like a home.

It should never contain a hidden mandatory crisis.

### Use it when
The previous 1–2 encounters have been tense, dangerous, or revelation-heavy.

### Skip it when
The players are eager to pursue the next threat immediately.

The Storyteller can simply ask:

> Do you want to make use of the service barge and take a few hours, or keep moving?

---

## End of Stage 2 — Where the Crew Can Go Next

After installing a Spin Drive through [Patchwork Yard](./patchwork-yard.md) and resolving [Eleven Minutes](./eleven-minutes-khepri-null.md), the first interstellar departure opens Stage 3. If the Synchronizer recovery fails, agree a costly recovery, rebuild, or replacement-component job at that later milestone. Do not hand out an instant substitute or permanently close the route.

- [Spin Cycle](./spin-cycle-laundry-day.md) — Optional Close passing contact, 0 Fuel, for safe recovery and one personal project before the next decision.
- [The Damaged Relay](./the-damaged-relay.md) — Close in the new region, 0 Fuel; seek Fuel and maintenance salvage before structural collapse.
- [Sable Junction](./sable-junction.md) — Far onward trip, 1 Fuel; trade, registration, paid work, and information buyers.
- [Carl’s Very Convenient Emergency](./carls-very-convenient-emergency.md) — Far diversion, 1 Fuel, if the emergency beacon is active; dangerous combat with a major specialization upgrade at stake.

Do not charge twice for a departure already paid. For a pre-departure shortage, buy Fuel at [Patchwork Yard](./patchwork-yard.md) or recover still-accessible reserves at [KH-17](./kh-17-abandoned-habitat.md). At 0 Fuel use [Fuel for the Freezing](./fuel-for-the-freezing.md); at 0 Shuttle Integrity without safety use [Lost Shuttle Rescue](./lost-shuttle-rescue.md).

---

# Region 3 — The Deeper Frontier

## Stage 3 Arrival

After Khepri-Null, avoid returning to a single-track sequence.

Reveal **2–3 opportunities**.

A good first presentation is:

### **Damaged Navigation Relay — Close**
An unstable relay is shedding debris but still has emergency reserves and maintenance hardware.

**Promises:** salvage, Fuel, technical equipment.

**Risk:** structural collapse.

### **Sable Junction — Far, 1 Fuel**
Large independent station with legal registration, repairs, jobs, food, markets, information brokers, and deeper-route traffic.

**Promises:** civilization, information, commerce, jobs, route choices.

**Risk:** low physical danger; information and valuable cargo may attract attention.

### **Unusual distress / Carl's beacon — Far, 1 Fuel**
Carl Day's mobile station is broadcasting a very inconvenient emergency.

**Promises:** major ship upgrade and a recurring contact.

**Risk:** active combat with automated recovery / execution machines.

Players should immediately understand the difference:

- **Relay:** salvage and utility.
- **Sable:** information and civilization.
- **Carl:** danger and a powerful upgrade.

---

# 11. The Damaged Relay — Optional Exploration

**Role:** technical salvage encounter and origin of the utility drone.

### Rewards
Potentially:
- Fuel,
- Materials,
- tools,
- a repaired utility drone,
- a sealed security container.

The most important reward is the **customizable maintenance drone**.

The player decides whether to:
- strip it,
- temporarily use it,
- rebuild it,
- specialize it,
- name it.

That makes the reward personally meaningful rather than another generic tool.

### Connects directly to
**Dead Man's Cargo**

The sealed security container should be recoverable without opening it at the relay.

Opening it becomes a separate decision.

---

# 12. Dead Man's Cargo — Conditional Follow-Up

**Trigger:** only if the crew recovered the sealed container from The Damaged Relay.

**Travel:** none.

The container is already aboard the ship.

This is important: do **not** spend Fuel to start this encounter.

The player chooses when to open it:
- immediately after the relay,
- while traveling,
- while docked somewhere safer,
- or never.

Tampering can trigger its security beacon and summon an automated recovery fleet.

### Reward
The **Meridian Wake Survey Data Core** and technical salvage.

### Later value
The core becomes much more useful at:
- Sable Junction,
- Quill & Vector,
- Khepri / Threshold research,
- later temporal-anomaly encounters.

This creates a clean chain:

**Damaged Relay → secure container → Dead Man's Cargo → Meridian Wake data → Sable information market**

without making the entire chain mandatory.

---

# 13. Carl's Very Convenient Emergency — Floating Optional Combat

This encounter should **not** have one fixed position.

Use it after the crew has:
- progressed beyond the first system,
- seen evidence of the bearer network,
- and preferably acquired its own Spin Drive.

Best pacing positions:

1. **after Dead Man's Cargo**, to turn investigation into immediate action;
2. **between the Damaged Relay and Sable Junction**;
3. **after a peaceful Sable visit**, as the opening of the next leg.

### Travel
Normally **Far, 1 Fuel** if responding requires a meaningful diversion.

Tell players this before they commit.

### What players know
- Carl is under attack,
- the signal is genuine enough to identify his station,
- responding means a detour,
- he is offering something valuable for help.

### Reward
A major ship-specialization upgrade:

- **Raider**
- **Trader**
- **Explorer**

This is exactly the kind of reward that justifies spending Fuel on an optional detour.

### If ignored
Do not destroy Carl automatically.

He can:
- escape damaged,
- lose part of his station,
- owe someone else,
- or reappear later with a different attitude.

The choice should alter the relationship, not punish the players for declining optional content.

---

# 14. Sable Junction — Major Recurring Hub

**Distance on first arrival:** **Far, 1 Fuel**

Sable is the payoff for traveling deeper: a place where the crew can stop surviving encounter-to-encounter and make broader decisions.

The first visit can include any subset of:

- legitimate ship registration,
- jobs,
- Quill & Vector,
- The Red Thread,
- Shrine Walk,
- Blue Static music bar,
- grocery market,
- repairs and supplies,
- local black-box recovery.

Do not require the crew to visit every location.

Present several leads and let them choose.

---

## Sable's Local Black-Box Job

The recovery site is **Close** to Sable.

No Fuel cost.

The job should pay enough to be worthwhile without becoming mandatory fuel grinding.

It gives:
- money / Fuel / Materials,
- direct exposure to another temporal anomaly,
- data that can be compared with Meridian Wake records.

The useful progression is informational, not merely economic.

---

## Quill & Vector as the Current Adventure Exit

Quill provides a natural way to turn everything the crew has learned into new options.

She can buy or evaluate:

- Meridian Wake data,
- sanitized Threshold data,
- anomaly readings,
- route information,
- Imperial traffic intelligence.

In exchange, she can provide several deeper destinations.

At that point, the current encounter collection has done its job.

The adventure should end this chapter by presenting **new routes beyond Sable**, not by forcing another existing encounter.

## End of Stage 3 — Where the Crew Can Go Next

At [Sable Junction](./sable-junction.md), use **Ending the Visit** to compare **Ashfall Depot** (repairs and trade), **Carillon Relay** (questionable services and a stronger mystery lead), and **Pale Crossing** (limited support on the inward route). These are next-chapter hooks without separate encounter files. Quote travel costs and known risks before the crew commits.

Existing encounter options remain conditional:

- [Carl’s Very Convenient Emergency](./carls-very-convenient-emergency.md) — Respond to an active beacon; a Far diversion costs 1 Fuel and risks combat for an upgrade.
- [The Damaged Relay](./the-damaged-relay.md) — Pursue unclaimed Fuel and maintenance salvage only if the relay remains accessible; quote distance from the crew’s current position.
- [Dead Man’s Cargo](./dead-mans-cargo.md) — Open the recovered container if still aboard and sealed; no travel cost, but security-response risk remains.
- [Spin Cycle](./spin-cycle-laundry-day.md) — Optional Close passing contact, 0 Fuel, for downtime before the next chapter.

Fuel is available through trade or the Close, 0-Fuel **Black Box Recovery** job at [Sable Junction](./sable-junction.md). At 0 Fuel use [Fuel for the Freezing](./fuel-for-the-freezing.md); at 0 Shuttle Integrity without safety use [Lost Shuttle Rescue](./lost-shuttle-rescue.md). A fallback preserves progress and records a cost; it does not force a new chapter.

---

# Fail-Forward Encounters

These are **not destinations on the route map**.

They are emergency tools.

---

# Fuel for the Freezing

## Trigger
Use whenever **Fuel reaches 0** and the crew cannot continue.

A rescuer arrives and offers enough Fuel to resume play at an intentionally terrible price.

This encounter should hurt through:
- Materials,
- equipment,
- bodily cost,
- debt,
- ship damage,
- favors,
- faction leverage.

## Design purpose
It prevents a resource mistake from ending the campaign while making Fuel still matter.

It should **not** become the normal way the crew refuels.

If players are triggering this frequently, normal travel is consuming too much Fuel.

---

# Lost Shuttle Rescue

## Trigger
Use when the current shuttle / ship is irretrievably lost and the crew has no credible way to save itself.

The rescue must:
- keep the campaign alive,
- impose a meaningful cost or obligation,
- provide access to another vessel or route forward.

It is a safety net, not a planned chapter.

---

# Recommended First Playthrough

For a Storyteller who wants a strong version of the adventure while still preserving choice, the likely sequence is:

1. **Last Stop Exchange**
2. Choose **The Last Passenger** or **Wayfarer Nine**
3. Optional second local encounter
4. **On Vector**
5. normal-propulsion crossing to the Khepri-Null outer region of the same system
6. choose **KH-17** or **Patchwork Yard**
7. visit the other if desired
8. **Peregrine Service 4**
9. return to **Patchwork Yard** and install Spin Drive
10. **Eleven Minutes: Khepri-Null**
11. optional **Spin Cycle / Laundry Day**
12. choose **The Damaged Relay**, **Sable Junction**, or **Carl's Very Convenient Emergency**
13. if Damaged Relay is chosen, optionally play **Dead Man's Cargo**
14. eventually reach **Sable Junction**
15. use Quill / jobs / local investigation to establish the next set of deeper routes

**Fuel for the Freezing** and **Lost Shuttle Rescue** appear only if triggered.

This produces a clear dramatic rhythm without making the adventure linear:

**mystery → choice → danger → revelation → rescue/social → major upgrade → anomaly → downtime → open frontier → hub**

---

# Travel Design Rules for Future Encounters

## 1. Fuel should buy decisions, not scene access

Avoid:

> Spend 1 Fuel → play encounter → earn 1 Fuel → spend 1 Fuel → play encounter → earn 1 Fuel.

Prefer:

> Spend 1 Fuel to reach a new region → choose among several local encounters → leave the region with new resources, information, or capability.

---

## 2. Reward Fuel less often, but in larger amounts

Ordinary progression should not require constant refueling.

A meaningful Fuel reward is usually **2–3 Fuel**.

Use **1 Fuel** when it is:
- secondary salvage,
- a small favor,
- or combined with another important reward.

---

## 3. Resource detours must be optional

A player who travels efficiently toward the main objective should normally have enough Fuel.

Running dry should usually result from:
- taking extra detours,
- gambling Fuel for another advantage,
- suffering serious consequences,
- choosing an inefficient route,
- or deliberately pushing beyond safe reserves.

---

## 4. Side encounters need different reasons to exist

Do not make every optional signal “possible Fuel.”

Examples:

- **The Last Passenger:** rescue + equipment.
- **Wayfarer Nine:** access credentials + technical components.
- **KH-17:** person + lore.
- **Peregrine:** Spin Drive component.
- **Spin Cycle:** recovery + customization.
- **Damaged Relay:** utility drone + salvage.
- **Dead Man's Cargo:** unique data + pursuit.
- **Carl's Emergency:** combat + ship specialization.
- **Sable:** legitimacy + society + information.

Fuel can appear alongside these rewards without becoming their identity.

---

## 5. Skipping content should change the story, not stop it

Players should be able to miss:
- an NPC,
- a clue,
- an upgrade,
- extra resources,
- a better version of later information.

They should not accidentally miss the only path that allows the adventure to continue.

Gate **better understanding** and **better preparation** behind exploration, not basic progression.

---

## 6. Previous choices should create later advantages

The strongest route structure lets optional choices echo forward.

Examples:

- **Wayfarer Nine's Relay Access Module** improves access at On Vector.
- **Industrial Power Cell** reduces the cost of the Spin Drive deal at Patchwork.
- **The Last Passenger's valuables** can finance transport or purchases.
- **KH-17 records** make later bearer revelations easier to interpret.
- **Peregrine data** makes Eleven Minutes more meaningful.
- **The Damaged Relay's drone** creates new solutions in later salvage and EVA encounters.
- **Dead Man's Cargo's Survey Data Core** becomes valuable at Sable.
- **Sable registration** simplifies future independent docking.
- **Carl's emergency reward** begins defining the crew's ship specialization.

The reward for exploration is therefore not “you found another +1 Fuel.”

It is **more options later**.
