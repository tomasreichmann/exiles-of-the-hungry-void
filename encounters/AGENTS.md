# Encounter Authoring Guide

- Start every encounter with YAML frontmatter containing a concise `title` and one-sentence `prompt`.
- State the encounter size, expected runtime, immediate objective, and visible stakes near the top.
- Build around one situation, meaningful pressure, at least two viable approaches, a reward, and a consequence that changes the state of play.
- Write for fast table use: short headings, bullets, fragments, and only brief read-aloud text. Avoid complete prose, lore dumps, and fixed plots.
- Separate what players perceive from Storyteller-only truths and discoverable information. Telegraph danger before consequences land.
- Make player decisions explicit, support unexpected solutions, and end once the central choice or dramatic change is resolved.
- Suggest Stunt Cards, Assets, Effects, Counters, Relations changes, or other Mighty Decks components symbolically when useful; do not add UI code or CLI payloads.
- Treat encounter Stunt lists as opportunities to gain new standard Stunt Cards. Include only Stunts whose listed requirement can be fulfilled in the encounter, and copy their title and requirement from the standard reference.
- Do not list Stunt Cards from `../docs/player-characters/`; those are already assigned character abilities, not encounter rewards.
- Request an Outcome Card only for genuine risk, after stating success, partial-success, and failure stakes. Do not require one for ordinary choices.
- Build each encounter Actor from one base Actor Card and no more than one modifier Actor Card. Put additional behavior, priorities, and tactics in Storyteller-facing text instead of stacking modifiers.
- Place one title-image placeholder directly below every encounter title. Use optional location, map, creature, or Actor placeholders when they materially help run or visualize the encounter.
- Write each image-generation prompt as the Markdown image's complete alt text. Link to an underscore-named relative path under `../assets/scenes/`, `../assets/locations/`, `../assets/characters/`, or `../assets/maps/` as appropriate.
- Treat missing image targets as intentional placeholders. Do not create or generate the image assets unless the user explicitly requests them.
- Use canonical terms from `../docs/glossary.md`; add any new named setting term to the glossary in the same change.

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
