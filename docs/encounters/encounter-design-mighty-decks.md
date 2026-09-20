# Mighty Decks Encounter Design Companion

Start with the [system-agnostic guide](encounter-design.md), then add only the mechanics needed to run the situation. **Outcome cards determine impact; the fiction determines what changes.**

Use the [local rulebook](../../reference/mighty-decks/mighty-decks-rulebook.md) for general rules, [encounters/AGENTS.md](../../encounters/AGENTS.md) for this repo's required script format, and the [Exiles-specific companion](encounter-design-exiles.md) for checks grounded in [game-design.md](../game-design.md). The format below is a repository convention, not a universal Mighty Decks requirement. For current component syntax and catalog authority, follow AGENTS.md and [component integration](../mighty-decks-components.md).

## Choose the right component

| Need | Component | Mechanical use | Inject next to prose |
|---|---|---|:---|
| Resolve a risky action | **OutcomeCard** | Intent, success/partial/failure stakes, relevant modifiers. | never |
| Track a condition | **EffectCard** | Recipient, quantity, trigger, duration or removal condition. | rarely |
| Offer an earned ability | **StuntCard** | A scene opportunity that fulfills its printed requirement. | always as suggested stunts |
| Represent active opposition | **ActorCard** | Layered card: Base (Symbol ownly), Tactical role (Toughness, attacks), tactical specialty (exceptions or modification of role) | only when fight is likely |
| Track changing progress or danger | **CounterCard** | Starting value, limit, change triggers, threshold consequences. | Once per counter |
| Give useful equipment or a reward | **AssetCard** | Layered card: Base item (description of use), modifier (changes the base utility) | In rewards, actor equipment or shop offers |
| Point to existing content | **EncounterCard / QuestCard** | Image, title and description | As a link illustration |

Verify exact keys in the [Outcomes](../../reference/mighty-decks/outcomes-en.csv), [Effects](../../reference/mighty-decks/effects-en.csv), [Stunts](../../reference/mighty-decks/stunts-en.csv), [Actors](../../reference/mighty-decks/actor-cards.csv), and [Assets](../../reference/mighty-decks/asset-cards.csv) catalogs. Preserve camelCase Stunt keys. Do not invent a slug for ordinary scenery.

## Outcomes and Effect




When writing encounters, the player actions are mostly unknown, so no need to speecify what happens when a player plays a certain Outcome card.

In rare cases a recommendation can help the Storyteller maintaining balance. For example with continuous hazards.

## Counters: define the procedure

Write **name; start/limit; what changes it; when; what each threshold does**. State whether thresholds happen once or repeat, and whether progress can reverse. Reducing a danger Counter does not undo an event already triggered.

Illustrative script fragment:

```markdown
<GameCard type="CounterCard" slug="danger" title="Flooding" />

**Flooding — 0/4.** Advance by 1 at the end of each round while the
breach remains open. At 2, the lower passage becomes impassable once.
At 4, the chamber fills; anyone remaining must escape or seek rescue.
Telegraph both thresholds. Sealing the breach stops further increases;
draining water can lower the Counter but does not repair the passage.
```

The slug selects a supported icon; `title` supplies the displayed name. Use only the [allowed Counter slugs](../../encounters/AGENTS.md#canonical-component-embeds). Prefer one shared pressure Counter for a short scene. Specify a party-size-safe cadence; “once per round” and “once per meaningful delay” are different procedures.

## Actors, Zones, and opposition

- Build each encounter Actor from **one base Actor Card, one tactical role and an optional modifier**. Embed all as a layered card: Base, tactical role above, modifier on top. Write special behavior in prose.
- NPCs use fixed card Effects actions defined by icons on the tactical role card. 
- Show remaining **Toughness** on a die. Only Injury and Distress reduce it by default; at 0 the Actor is Taken Out, which can mean surrender or flight.
- Use **Zones** when position matters: connections, obstacles, cover, and exits. One Move normally reaches an adjacent Zone; a turn normally allows one Move and one Action. If zones are needed including a map or illustration is recommended.







## Stunts and Assets

**Stunt Suggestions** offers new standard Stunts players can earn here, rather than reminding them of assigned abilities. Match the catalog requirement exactly and offer different approaches. In solo play, offer at least two when using Stunt opportunities; a player gains at most one offered Stunt per scene and keeps it for the Adventure.

```markdown
<GameCard type="StuntCard" slug="grapple" />

- **Grapple:** Restrain an opponent in close combat during the struggle.
```

Do not offer the character-specific Stunts already assigned in [player-characters](../player-characters/README.md) or those that ware already claimed previously. For Assets, state what the item makes possible and any precise bonus, capacity, cost, or depletion rule. Custom Assets need an established identity and inline rules; an embed alone supplies neither.

## Embed syntax and placement

These are syntax examples; replace angle-bracket placeholders with established keys.

```markdown
<GameCard type="OutcomeCard" slug="success" />
<GameCard type="EffectCard" slug="stuck" />
<GameCard type="ActorCard" slug="minion" />
<GameCard type="CounterCard" slug="resources" title="Materials" />
<GameCard type="AssetCard" slug="<established-custom-asset-slug>" />
<GameCard type="AssetCard" slug="<base-asset-slug>" modifierSlug="<modifier-slug>" />
<EncounterCard slug="<encounter-slug>" />
<QuestCard slug="<quest-slug>" />
```

Every rendered GameCard belongs on a **display-only line** beside its relevant prose, never inside a sentence, heading, list, quote, or table. Related cards may share a display-only line. Refer to bold card names in prose, with quantities outside: `Gain 2x **Freezing**`. Generic “request an Outcome Card” needs no embed. Omit `modifierSlug` for an unmodified built-in Asset.

## Repository script skeleton

Replace placeholders; choose S, M, or L. Optional metadata follows the required fields. `imageUri` must exactly match the first image beneath `## Introduction`. Paths inside this template are relative to a script in `encounters/`, not this guide. Include the stage metadata and onward-route subsection required by [AGENTS.md](../../encounters/AGENTS.md).

```markdown
---
title: "<title>"
prompt: "<one-sentence premise>"
size: S
duration: "<table time>"
objective: "<immediate objective>"
pressure: "<reason to act>"
structure: "<situation and likely transitions>"
imageUri: "../assets/scenes/<underscore_name>.png"
---

# <title>

**💡 <one-sentence premise>**

## 💡 Storyteller Overview

- Truth, motives, pressure triggers, approaches, and running guidance.

## Stunt Suggestions

<GameCard type="StuntCard" slug="<verified-key>" />

- **<Stunt name>:** Opportunity fulfilling its requirement.

## Introduction

![<complete image-generation prompt>](../assets/scenes/<underscore_name>.png)

> _Brief read-aloud._

- Apparent information.

🎭 **What do you do?**

## Overview

- 🔎 Discoverable facts and how to find them.
- 💡 Motives and hidden truths.
- 📅 Explicit event triggers and consequences.

## ⚖️ Resolution

- Outcomes, rewards, losses, relationship changes, and next destinations.
```

The Introduction boundary starts initial player-facing content; later GM notes still need labels. Put relevant component embeds beside their use. Missing image files are intentional placeholders; creating a script does not require generating images.




## Final script check

- [ ] Required opening order, matching image paths, and final Resolution section.
- [ ] Valid component keys; display-only card lines; quantities and rules in prose.
- [ ] Stakes precede card selection; thresholds, timing, targets, and recovery are explicit.
- [ ] Gainable Stunts fulfill catalog requirements; Actors use at most one modifier.
- [ ] Failure, retreat, resource fallbacks, and continuity all remain playable.
