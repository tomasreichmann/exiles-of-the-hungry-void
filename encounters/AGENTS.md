# Encounter Authoring Guide

- Start every encounter with YAML frontmatter in this required order:

  ```yaml
  ---
  title: "<encounter title>"
  prompt: "<one-sentence premise>"
  size: S | M | L
  duration: "<expected table time>"
  objective: "<immediate player objective>"
  pressure: "<visible reason the crew must act>"
  structure: "<short description of encounter flow>"
  imageUri: "<relative path to the opening image>"
  ---
  ```

- Optional encounter-specific metadata such as `faction` follows the required frontmatter fields.
- Use this initial body order: encounter title, bold `💡` prompt, `## 💡 Storyteller Overview`, `## Stunt Suggestions`, then `## Introduction`.
- Treat `## Introduction` as the boundary where initial player-facing content begins. Put the opening image first beneath the heading, followed by brief read-aloud text, player-facing information, and a `🎭` prompt.
- Set `imageUri` to the exact relative path used by the first image beneath `## Introduction`. Do not place the opening image directly below the encounter title.
- Build around one situation, meaningful pressure, at least two viable approaches, a reward, and a consequence that changes the state of play.
- Write for fast table use: short headings, bullets, fragments, and only brief read-aloud text. Avoid complete prose, lore dumps, and fixed plots.
- Separate what players perceive from Storyteller-only truths and discoverable information. Telegraph danger before consequences land.
- Make player decisions explicit, support unexpected solutions, and end once the central choice or dramatic change is resolved.
- Insert Mighty Decks components with the canonical embeds below; do not add UI code or CLI payloads.
- Put every rendered `<GameCard ... />` component on a display-only line. A component must never share a line with prose, a heading, a list marker, a blockquote, or a table cell because it renders as a large card and breaks the surrounding sentence or structure.
- Multiple `<GameCard ... />` components may share the same display-only line when they form a related card row. Do not put any other content on that line.
- In prose, refer to a rendered component by its bold card name instead of repeating or injecting the component. Include quantities outside the bold name, for example: `Gain 2x **Freezing**`, `advance **Solar Heat** to 3/6`, or `face one **Mallowtail Rusher**`.
- Place the display-only component line immediately above or below the prose block that references it.
- Treat encounter Stunt lists as opportunities to gain new standard Stunt Cards. Include only Stunts whose listed requirement can be fulfilled in the encounter. Place the Stunt embeds on display-only lines, then list each opportunity in prose using its bold card name; the rendered card supplies its title and requirement.
- Do not list Stunt Cards from `../docs/player-characters/`; those are already assigned character abilities, not encounter rewards.
- Request an Outcome Card only for genuine risk, after stating success, partial-success, and failure stakes. Do not require one for ordinary choices.
- Build each encounter Actor from one base Actor Card and no more than one modifier Actor Card. Put additional behavior, priorities, and tactics in Storyteller-facing text instead of stacking modifiers.
- Use optional location, map, creature, or Actor images when they materially help run or visualize the encounter.
- Write each image-generation prompt as the Markdown image's complete alt text. Link to an underscore-named relative path under `../assets/scenes/`, `../assets/locations/`, `../assets/characters/`, or `../assets/maps/` as appropriate.
- Treat missing image targets as intentional placeholders. Do not create or generate the image assets unless the user explicitly requests them.
- Use canonical terms from `../docs/glossary.md`; add any new named setting term to the glossary in the same change.
- Before naming a new NPC, check `../docs/glossary.md`. A new NPC’s first-name initial must be distinct from every existing named NPC so Storytellers can tell characters apart at a glance.

## Required Opening Structure

```markdown
# Encounter Name

💡 One-sentence prompt.

## 💡 Storyteller Overview

- Hidden truths, motives, escalation, and running guidance.

## Stunt Suggestions

<GameCard type="StuntCard" slug="<stunt-key>" />

- **Stunt Name:** Opportunity to fulfill it.

## Introduction

![Complete image-generation prompt](<same path as imageUri>)

> _Opening read-aloud text._

- Initial player-facing information.

🎭 **Opening player prompt.**
```

Later encounter sections may still contain clearly marked Storyteller notes and discoverable information. End every encounter with `## ⚖️ Resolution`.

## Canonical Component Embeds

- Outcome cards: `<GameCard type="OutcomeCard" slug="<outcome-key>" />`.
- Effect cards: `<GameCard type="EffectCard" slug="<effect-key>" />`.
- Stunt cards: `<GameCard type="StuntCard" slug="<stunt-key>" />`.
- Actor cards: `<GameCard type="ActorCard" slug="<actor-slug>" />`.
- Counter cards: `<GameCard type="CounterCard" slug="<counter-slug>" title="<actual counter name>" />`; `title` is optional, the slug selects the icon, and the title supplies the counter's displayed name.
- Supported CounterCard slugs are only: `agreement` | `construction` | `crafting` | `danger` | `defense` | `destruction` | `distance` | `drop` | `energy` | `escape` | `euphoria` | `incognito` | `investigation` | `morale` | `performance` | `persuasion` | `race` | `reputation` | `resources` | `stealth` | `study` | `time` | `tracking` | `wealth`.
- Custom Assets: `<GameCard type="AssetCard" slug="<asset-slug>" />`.
- Generic built-in Assets: `<GameCard type="AssetCard" slug="<base-asset-slug>" modifierSlug="<modifier-slug>" />`; omit `modifierSlug` when no modifier is selected.
- Encounters: `<EncounterCard slug="<encounter-slug>" />`.
- Quests: `<QuestCard slug="<quest-slug>" />`.
- Use exact catalog keys, including existing camel-case Stunt keys.
- Embed explicit Counters, Actor appearances, awarded Assets, and applied Effects on display-only lines. Refer to them in adjacent prose by bold card name. Generic instructions such as “request an Outcome Card” remain prose when no keyed card is selected.
- Continue describing Counter totals, quantities, threats, rewards, one-use limits, and other encounter-specific behavior in adjacent prose.
- Do not invent custom card slugs for ordinary descriptive objects that have not been established as game components.

## Mighty Decks Component References

- [Standard Stunt Cards](../reference/mighty-decks/stunts-en.csv) — select gainable Stunts by scene-fulfillable requirement.
- [Outcome Cards](../reference/mighty-decks/outcomes-en.csv) — verify Outcome names and effects when writing risky-action stakes.
- [Effect Cards](../reference/mighty-decks/effects-en.csv) — verify persistent consequences such as Injury, Distress, or Complication.
- [Asset Cards](../reference/mighty-decks/asset-cards.csv) — reference standard equipment and Asset wording; describe encounter-specific Assets inline.
- [Actor Cards](../reference/mighty-decks/actor-cards.csv) — combine one standard tactical role with at most one modifier when an encounter includes active opposition.

No need to include references to these files in scripts.

## Legend

- Blockquoted _italics_: descriptive text the Storyteller can read aloud as written.
- 💡 Storyteller-only truth, motive, or running guidance.
- 🔎 Information revealed by searching, examining, questioning, or relevant expertise.
- 🎭 Prompt for the players to act or decide.
- 📅 Event that occurs when its trigger is met.
- 🏺 Loot, treasure, or reward.
- 🃏 Suggested Mighty Decks component or rules prompt.
- ⚖️ Consequence or state change.
