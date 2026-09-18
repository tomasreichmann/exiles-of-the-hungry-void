# Game Design

This document is the canonical reference for the adventure's recurring game rules and progression structure. Encounter scripts should state the rules needed to run their scene, but they should not contradict this document.

## Character Stress Tracks

- A standard player character has an **Injury** track from 0 to 4 and a **Distress** track from 0 to 4.
- Character-specific abilities may change these limits or the consequences of reaching them.
- Each player character bears a **Void Mark**. When the crew meaningfully delays its compelled journey or travels against the Mark's pull after a clear warning, each marked character gains 1 **Freezing**.
- At the end of each round, a character with 2 or more Freezing gains 1 Distress.
- At 4 Distress, the character is freezing to death, becomes helpless, and needs immediate help.
- Resuming meaningful progress prevents further delay-triggered Freezing but does not automatically remove existing Freezing or Distress.
- Apply the Mark to consequential delay across scenes or travel decisions, not moment-to-moment discussion. Telegraph the cold before it escalates and do not use it to dictate a specific solution.

## First-Sector Shuttle

The decommissioned shuttle is the crew's lifeline during the first sector. Without it, they cannot travel between locations.

| Resource | Starting value | Maximum | Capacity source |
| --- | ---: | ---: | --- |
| Fuel | 3 | 6 | Shuttle fuel tank |
| Shuttle Integrity | 5 | 6 | Shuttle hull |
| Materials | 1 | 6 | Shuttle cargo space |

- **Fuel** is spent to travel between significant locations. Encounters state their Fuel costs.
- **Shuttle Integrity** is numeric hull condition. Hazards and failed actions can reduce it.
- At 0 Shuttle Integrity, the shuttle cannot be saved and the crew must evacuate. The shuttle carries no spacesuits, only a tiny rescue pod that automatically broadcasts a distress signal after ejection; only the Synthetic Medic can survive exposed to space without protection. The crew must crash somewhere survivable or receive outside rescue.
- **Materials** are an abstract supply of parts and useful matter. They can repair the shuttle and support later crafting rules.
- To repair the shuttle, a player spends an action and draws an Outcome Card. For each point of Outcome Effect, the player may spend 1 Materials to restore 1 Shuttle Integrity, up to its maximum. The repair cannot restore more Integrity than the Materials spent.

## Route and Resource Decisions

### Propulsion, Charts, and Navigation Relays

- **Normal propulsion** moves a ship within a star system: docking, approach maneuvers, travel between planets, and crossings between inner and outer regions. The starting shuttle can reach every Stage 1 and Stage 2 destination, including Khepri-Null, Patchwork Yard, and Peregrine Service 4, under its own engines.
- **Spin Drive** enables faster-than-light jumps between star systems. It does not replace local engines or make an unsafe arrival safe. Coordinates alone cannot give an ordinary shuttle interstellar capability; conventional interstellar travel is beyond its supplies and the adventure's timescale.
- **Geography:** Stage 1 is the opening trade and relay approach region; Stage 2 is the Khepri-Null outer region of the same starting star system. Stage numbers mark adventure regions, not separate star systems. The first interstellar departure comes after the later Spin Drive acquisition and the Eleven Minutes encounter.
- **Current System Star Chart:** Carl's product contains surveyed local approaches, points of interest, service notes, and a wider index of major waypoints deeper in the Hungry Void. Distant entries give bearings and reasons to visit, not live hazard conditions or permission to ignore propulsion limits.
- **Navigation relay:** a civilian navigation and communications station that collects local sensor readings, rebroadcasts traffic and distress messages, and issues current hazard corrections, safe approach vectors, and transit windows. Some relays also publish Spin arrival/departure data; they are not jump gates and do not propel ships. The hidden bearer network is an additional system, not the public purpose of these stations.
- **Chart versus update:** the chart tells the crew where things are and why they matter; the relay tells them how to cross today's moving debris, radiation, and unstable navigation conditions safely. Public updates are free and require no hacking. On Vector supplies the current crossing toward Khepri-Null, preserving the chart's destinations and annotations.
- **Early acquisition boundary:** neither Carl nor On Vector offers a usable Spin Drive, an instant installation, or routine hired passage to bypass progression. Patchwork's initial offer is a project needing the Peregrine Service 4 recovery and installation afterward. Bargaining can change payment, not conjure the missing component. If the recovery fails, provide a costly continuation at that later milestone.
- **Travel prices:** Close costs 0 Fuel; Far costs 1 Fuel and permits one downtime action per player. These measure a journey's cost, not its propulsion type. Last Stop Exchange to the outer relay cluster is Far; movement within that cluster is Close. On Vector to the Khepri-Null region is a separate Far leg; KH-17 and Patchwork are Close once there. Charge each leg once.

- At every stage, present multiple destinations whenever the crew chooses where to travel.
- Give enough information to compare each route's likely threat, cost, and reward. Information can be incomplete, but the decision must be meaningful rather than blind.
- Include risky exchanges between resources. For example, harvesting a gas giant's caustic atmosphere might yield Fuel while threatening Shuttle Integrity.
- Every stage of the first sector must offer at least one discoverable way to gain Fuel. The opportunity can be dangerous or costly, but the crew must not be permanently blocked because ordinary play reduced Fuel to zero.
- Keep delay pressure active so that resource gathering is a choice with consequences rather than unlimited recovery.

## Fail-Forward Encounters

These encounters are mandatory safety nets, not favorable strategies. Their price should make resource loss consequential while allowing the adventure to continue.

- **Zero Fuel:** Trigger [Fuel for the Freezing](../encounters/fuel-for-the-freezing.md). An opportunistic faction offers 1–3 Fuel for bodily harm, resources, equipment, hull capacity, debt, or a dangerous favor at an extremely unfavorable per-unit rate.
- **Lost Shuttle:** Trigger [Lost Shuttle Rescue](../encounters/lost-shuttle-rescue.md) when Shuttle Integrity reaches 0 and the crew cannot secure safety themselves. Survival and rescue must be expensive or dangerous, but the resolution provides access to the repaired original shuttle or a replacement shuttle so play can continue.

## First-Segment Endpoint

The first segment should fit a roughly four-hour one-shot and resolve with an opportunity to acquire a larger ship. Gaining the ship is the immediate satisfying payoff and opens campaign play: the crew can invest resources, favors, and discoveries into upgrading their new shared home.
