# Encounter Authoring Guide

## Scope: Preparing a Reference for Play

This file governs **writing encounter documents before play**. For the distinction between authoring and acting as Storyteller, see [the root guide](../AGENTS.md#encounter-design-and-running-play).

- Prepare a situation the Storyteller can understand and use quickly: established facts, NPC motives, usable features, pressures, discoverable information, and possible consequences. Preserve the adventure's connections and intended dramatic purpose without prescribing player actions or a fixed sequence of events.
- Write read-aloud text and `🎭` prompts for possible use at the table. They are document content, not instructions to start prompting the user during an authoring task. Outcome guidance helps later adjudication; do not preselect player cards or script every possible action result.
- Distinguish starting facts from conditional developments. Label events by their triggers and outcomes by the choices or conditions that cause them. Suggested approaches and onward destinations are useful prepared options, not exhaustive lists of what players may attempt.
- While running the encounter, the Storyteller selects and adapts this material to actual player input, requests cards only when warranted, and adjudicates unexpected actions. Players may leave for an unprepared destination. Improvise consistently, retain established consequences, and adapt future hooks and encounters to sustain the adventure's continuity and payoffs.
- Document structure, component placement, and the Introduction boundary organize the reference. They do not require the Storyteller to present every section, reveal hidden information, or follow the document's order during play.

## Design References

- [Encounter Design Guide](../docs/encounters/encounter-design.md) — system-agnostic situations, choices, pressure, and resolution.
- [Mighty Decks Companion](../docs/encounters/encounter-design-mighty-decks.md) — rules and script examples; this file and the component package govern supported embeds.
- [Exiles-specific checks](../docs/encounters/encounter-design-exiles.md) — adventure resources, pressure, fallbacks, and continuity.
- [Game Design](../docs/game-design.md) remains canonical for adventure rules; use the [Mighty Decks rulebook](../reference/mighty-decks/mighty-decks-rulebook.md) for general rules.

## Script Requirements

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

- Optional encounter-specific metadata such as `faction` follows the required frontmatter fields. Use a canonical faction from the glossary, not a newly coined occupational label. Metadata identifies a principal faction; multi-faction scenes still explain each actor's affiliation in prose.
- Follow the root guide's soft faction-balance guardrail. In the Storyteller Overview, identify meaningful affiliations, distinguish covers from actual loyalties, and give an observable or discoverable connection. In Resolution, state which consequential deeds can change Relations, how news travels, and one effect on a later unfamiliar representative. Use [the shared Relations guidance](../docs/game-design.md#faction-relations-and-continuity); do not award Relations for every purchase or assume all members know a private deed.
- Add `stages` after the required fields: a YAML list using `"0 — Session 0"` for Last Stop Exchange, then `"1 — The First System"`, `"2 — Khepri-Null"`, and/or `"3 — The Deeper Frontier"`, matching [the adventure flow](./exiles-adventure-flow.md). List every applicable stage for floating or fallback scenes; use `["Examples"]` for unassigned example scripts. Stage 0 identifies the opening session; stages 1–3 refer to adventure regions, not the internal phases of an encounter.
- Begin the Storyteller Overview with an **Adventure stage** bullet giving placement, role, and any conditions. End the Resolution with a `### Where the Crew Can Go Next` subsection: explicit relative Markdown links such as `[On Vector](./on-vector.md)` to reachable encounters, prerequisites, likely opportunities/risks, and travel costs where established. Mark unauthored destinations as hooks rather than linking to nonexistent files. Keep fallback routes available and retain Resolution as the final level-two section.
- Use this initial body order: encounter title, bold `💡` prompt, `## 💡 Storyteller Overview`, `## Stunt Suggestions`, then `## Introduction`.
- Treat `## Introduction` as the boundary where initial player-facing content begins. Put the opening image first beneath the heading, followed by brief read-aloud text, player-facing information, and a `🎭` prompt.
- Set `imageUri` to the exact relative path used by the first image beneath `## Introduction`. Do not place the opening image directly below the encounter title.
- Build around one situation, meaningful pressure, at least two viable approaches, a reward, and a consequence that changes the state of play.
- Write for fast table use: short headings, bullets, fragments, and only brief read-aloud text. Avoid long prose, lore dumps, and fixed plots.
- Separate what players perceive from Storyteller-only truths and discoverable information. Telegraph danger before consequences land.
- Make the decisions available to players clear, support unexpected solutions, and state when the central choice or dramatic change would conclude the encounter. Leave actual decisions and the timing of that conclusion to play.
- Insert Mighty Decks components with the canonical embeds below; do not add UI code or CLI payloads.
- Put every rendered `<GameCard ... />` component on a display-only line. A component must never share a line with prose, a heading, a list marker, a blockquote, or a table cell because it renders as a large card and breaks the surrounding sentence or structure.
- Multiple `<GameCard ... />` components may share the same display-only line when they form a related card row. Do not put any other content on that line.
- Use an explicit `<CardRow>` block when a related row must remain grouped through rich editing. It accepts only `GameCard` children and whitespace; keep prose outside the block.
- In prose, refer to a rendered component by its bold card name instead of repeating or injecting the component. Include quantities outside the bold name, for example: `Gain 2x **Freezing**`, `advance **Solar Heat** to 3/6`, or `face one **Mallowtail Rusher**`.
- Place the display-only component line immediately above or below the prose block that references it.
- Treat encounter Stunt lists as opportunities to gain new standard Stunt Cards. Include only Stunts whose listed requirement can be fulfilled in the encounter. Put every encounter's Stunt embeds together on one display-only row immediately below `## Stunt Suggestions`, then list each opportunity in prose using its bold card name; the rendered card supplies its title and requirement. Let a long row wrap on narrow screens rather than shrinking its cards.
- Do not list Stunt Cards from `../docs/player-characters/`; those are already assigned character abilities, not encounter rewards.
- Aim for diverse Stunt Suggestions within each encounter and across likely routes through a stage. Before choosing, compare nearby encounters and browse the standard catalog for less-used Stunts whose requirements fit the scene. Favor different approaches and specialist contributions, including opportunities for teamwork, rather than several variations of the same action.
- Treat repeated defaults such as **Tinkerer**, **Sense Danger**, **Safecracker**, and **Linguist** as a prompt to reconsider the selection. When nearby encounters already offer most of the same list, aim to replace one or two suggestions with equally natural alternatives and describe concrete opportunities to earn them. This is a soft design preference, not a quota, ban, or validation failure: keep a repeat when it is a strong scene-specific fit, and never force an unsuitable Stunt or weaken its catalog requirement just for variety. The suggested list is not exhaustive; other Stunts can still be earned when their requirements are met.
- Write Outcome guidance only where it helps the Storyteller run or balance a particular hazard. During play, the Storyteller clarifies the benefit and risk of the player's declared action and requests an Outcome Card only for genuine risk, not ordinary choices. Scripts normally leave action-specific Outcomes open because the players' actions are not yet known.
- At a named NPC's meaningful introduction in this encounter, show one compact character card: linked name, full-body portrait with its complete generation prompt, identity, visible manner, motive, and immediate offer or threat. Keep local prices, pressure, clues, conditional developments, and consequences in the encounter. Later name mentions need no repeated card. A conditional first introduction or changed return must still work if an earlier scene was skipped or altered. See [the NPC page guide](../npcs/AGENTS.md).
- Use a character image for a noncombat actor; do not add an empty Actor Card. For an ordinary combat actor, compose an `actor-base` primary with a required `actor-role` and optional `actor-special`. Neither overlay stands alone. Put additional behavior and tactics in Storyteller-facing text. Explain exceptional treatment in prose using supported components.
- Prefer portrait-format, full-body character images (usually 2:3) with an unobstructed silhouette, visible feet, and a restrained background so the image can also serve as a paper miniature. Reuse each recurring character's image path.
- Use optional location, map, creature, or Actor images when they materially help run or visualize the encounter.
- Write each image-generation prompt as the Markdown image's complete alt text. Link to an underscore-named relative path under `../assets/scenes/`, `../assets/locations/`, `../assets/characters/`, or `../assets/maps/` as appropriate.
- A broken Markdown image link is an intentional placeholder when its complete alt text supplies the generation prompt. Record each missing target and its source in [the image TODO list](../docs/image-todos.md). Do not create or generate the image assets unless the user explicitly requests them.
- Use canonical terms from `../docs/glossary.md`; add any new named setting term to the glossary in the same change.
- Before naming a new NPC, check `../docs/glossary.md`. A new NPC’s first-name initial must be distinct from every existing named NPC so Storytellers can tell characters apart at a glance.

## Required Opening Structure

```markdown
# Encounter Name

**💡 {prompt}**

## 💡 Storyteller Overview

- Hidden truths, motives, escalation, and running guidance.

## Stunt Suggestions

<CardRow>
  <GameCard type="StuntCard" slug="<stunt-key>" />
  <GameCard type="StuntCard" slug="<another-stunt-key>" />
</CardRow>

- **Stunt Name:** Opportunity to fulfill it.

## Introduction

![Complete image-generation prompt](<same path as imageUri>)

> _Opening read-aloud text._

- Initial player-facing information.

🎭 **Opening player prompt.**
```

Later encounter sections may still contain clearly marked Storyteller notes and discoverable information. End every encounter with `## ⚖️ Resolution`.

## Canonical Component Embeds

For a rehearsed GM effect, put `<GmCue id="last-stop-hatch-release" label="Play hatch release" />` inline just after the exact words that trigger it, outside italics and inside any conditional row or branch. Reference a saved Cue Forge preset by stable ID. Use a short, specific label safe to glimpse at the table. This marker is inert in Edit and hidden unless the GM enables cues in Run. See [GM setup](../docs/local-editor.md#cue-forge-at-the-gms-desk).

- Outcome cards: `<GameCard type="OutcomeCard" slug="<outcome-key>" />`.
- Situational Effect cards: `<GameCard type="EffectCard" slug="burning" />`, `<GameCard type="EffectCard" slug="freezing" />`, or `<GameCard type="EffectCard" slug="stuck" />`.
- Stunt cards: `<GameCard type="StuntCard" slug="<stunt-key>" />`.
- Combat Actor cards: `<GameCard type="ActorCard" slug="<actor-base-slug>" roleSlug="<role-slug>" />`; add `specialSlug="<special-slug>"` only when useful. Never use an overlay alone; noncombat actors use images.
- Counter cards: `<GameCard type="CounterCard" slug="<counter-slug>" title="<actual counter name>" />`; `title` is optional, the slug selects the icon, and the title supplies the counter's displayed name.
- Supported CounterCard slugs are only: `agreement` | `construction` | `crafting` | `danger` | `defense` | `destruction` | `distance` | `drop` | `energy` | `escape` | `euphoria` | `incognito` | `investigation` | `morale` | `performance` | `persuasion` | `race` | `reputation` | `resources` | `stealth` | `study` | `time` | `tracking` | `wealth`.
- Assets: `<GameCard type="AssetCard" slug="<base-asset-slug>" modifierSlug="<modifier-slug>" />`; omit `modifierSlug` when no modifier is selected. Never use a modifier-only Asset. Represent a custom item, debt, clue, or equipment name with the closest real generic base and adjacent prose; social obligations can remain prose.
- Composed Actors: `<GameCard type="ActorCard" slug="<base-actor-slug>" roleSlug="<role-slug>" specialSlug="<special-slug>" />`; omit `specialSlug` when it adds nothing. Use exact catalog slugs.
- Durable card rows: `<CardRow>\n  <GameCard type="StuntCard" slug="<stunt-key>" />\n  <GameCard type="AssetCard" slug="<base-asset-slug>" modifierSlug="<modifier-slug>" />\n</CardRow>`.
- Encounters: `<EncounterCard slug="<encounter-slug>" />`.
- Quests: `<QuestCard slug="<quest-slug>" />`.
- Use exact catalog keys, including existing camel-case Stunt keys.
- Embed explicit Counters, meaningful combat Actors, and awarded Assets on display-only lines. Introduce noncombat actors with images and adjacent prose. Refer to cards in adjacent prose by bold card name. Do not add cards inside tables or ordinary prose. Generic instructions such as “request an Outcome Card” remain prose when no keyed card is selected.
- Continue describing Counter totals, quantities, threats, rewards, one-use limits, and other encounter-specific behavior in adjacent prose.
- Do not render the basic **Injury**, **Distress**, **Boost**, or **Complication** Effect cards. Preserve every trigger, quantity, removal condition, and consequence in prose. Situational **Burning**, **Freezing**, and **Stuck** cards may remain when they clarify the scene.
- Do not invent custom card slugs for ordinary descriptive objects that have not been established as game components.

## Mighty Decks Component References

- [Mighty Decks component integration](../docs/mighty-decks-components.md) — package authority, preparation, and upgrades.
- Use the package catalog for standard Stunts, Outcomes, Effects, Assets, and Actors. Describe encounter-specific Assets inline.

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

## Colocated Authoring Notes

- Keep the premise in frontmatter `prompt` only; use `**💡 {prompt}**` beneath the title. The editor resolves this reference without expanding it in saved Markdown.
- Put outstanding design work and review comments directly beside the affected encounter content, using `> [warning]: **TODO - topic.** Concrete issue and completion criteria.` Keep opening author-only notes in the Storyteller Overview, before Introduction.
- Use `> [info]: ...` for design context, `> [error]: ...` for blocking contradictions, and `> [success]: ...` for a verified decision or check. These are preparation notes, never read-aloud text or evidence of played events.
- Update or remove a TODO when its work is done. Do not maintain separate premise mirrors or encounter-review documents that can drift from the script. Cross-cutting rules belong in the canonical guide; scene-specific rationale belongs in the scene.
