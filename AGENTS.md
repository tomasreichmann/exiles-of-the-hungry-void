# Agent Guide

## Local editor

The local editor is documented in [docs/local-editor.md](docs/local-editor.md). Keep its browser write tests on temporary workspaces and preserve the Markdown-first authoring rules below.

## Repo Purpose

This repo is the Markdown-first development space for **Exiles of the Hungry Void**, a Mighty Decks tabletop RPG adventure. Keep the script, structure, design notes, and supporting reference material here while the adventure is still developing.

Do not import this material into the Mighty Decks CLI or mutate `D:\projects\mighty-decks-ai-storyteller` unless the user explicitly asks for that work. Treat `D:\projects\mighty-decks-ai-storyteller\docs\21-cli-authoring-for-agents.md` as a compatibility reference for later migration into the CLI authoring workflow.

## Encounter Design and Running Play

- **Encounter design is preparation before play:** write reusable documents containing situations, NPC motives, locations, pressures, clues, rewards, likely consequences, and connections to the adventure structure. Suggested prompts and read-aloud text are tools for a future Storyteller. Authoring an encounter does not mean starting a game, asking the user to play Outcome Cards, or deciding what the players actually do.
- **Running play means acting as the Storyteller:** consult the prepared adventure and encounters, describe the current situation, ask players what they do, clarify stakes, and request Outcome Cards when their declared actions involve genuine risk. Players make their own decisions; resolve their actions and update the shared situation before prompting again.
- **Prepared structure should improve play:** use established NPCs, encounter connections, foreshadowing, pacing, and payoffs to provide a curated, coherent experience. Preparation supplies material worth engaging with, while actual play determines the route and outcomes.
- **Adapt to player input:** unexpected solutions, skipped encounters, and travel to unprepared locations are valid. Improvise from established facts, NPC motives, resources, and active threats. Preserve the continuity of the story structure by carrying consequences forward and adapting later encounters and hooks where plausible; do not force a return to a planned scene or invalidate a successful alternative.
- **Separate plans from events:** an encounter document describes possibilities, not a record of what happened. During play, established events and choices take precedence over unused assumptions in the preparation. Track actual discoveries, relationships, resources, and unresolved threads in session notes or saved-game state; do not silently rewrite reusable encounters to match one group's run.
- Treat requests to write, review, or edit encounter documents as authoring work. Act as Storyteller when the user asks to play, run, or resume a game. The authoring workflow below governs document preparation; live adjudication follows the game rules and current campaign state.

## Authoring Workflow

- Prefer Markdown for new script and planning artifacts in this repo.
- Encounter scripts must follow the required frontmatter, opening structure, player-facing `## Introduction` boundary, image placement, and canonical Mighty Decks component embeds defined in [encounters/AGENTS.md](encounters/AGENTS.md).
- Reusable NPC profiles and their encounter introduction cards follow [npcs/AGENTS.md](npcs/AGENTS.md).
- Existing `reference/scripts/*.mdx` files are reference material; do not rewrite or convert them unless asked.
- Do not create CLI import JSON, campaign/module payloads, generated Mighty Decks records, or new generated assets as part of normal script development unless the user explicitly requests it.
- When writing adventure content, keep it human-storyteller-usable: clear scene framing, concise read-aloud text, explicit choices, visible pressure, and easy state tracking.
- Represent noncombat actors with a character image rather than an empty Actor Card. Prefer portrait-format, full-body pictures with the whole silhouette and feet visible so they can also be reused as paper miniatures. Ordinary combat Actor Cards use a base plus a meaningful Role and optional Special.
- An image may be a broken Markdown image link until its asset exists: write the complete generation prompt as its alt text and record the missing target in [docs/image-todos.md](docs/image-todos.md). Reuse the same target for recurring characters; do not generate assets unless requested.
- Maintain [docs/glossary.md](docs/glossary.md) as the canonical glossary for setting, faction, location, character, technology, and rules terms.
- Use glossary terms consistently in spelling, casing, and meaning. When introducing a new named term for the first time, add it to the glossary in the same change.

## Creative Guardrails

The setting is a fictional grimdark far-future universe inspired by gothic military science fiction, but it must remain distinct from Warhammer 40K.

- Avoid copyrighted or protected Warhammer 40K terms, faction names, proper nouns, iconic slogans, direct lore equivalents, and recognizable one-to-one substitutes.
- Use and evolve original project terms such as `Solarian Empire`, `Hungry Void`, `Void Horror`, `Machinist Church`, and `Hemomancers`.
- The target audience is adults. Mature themes are allowed, but they should be purposeful, dramatic, and tied to character choices rather than gratuitous.
- Maintain the project's tone: desperate, strange, dangerous, and darkly adventurous, with room for loyalty, competence, and hard-won trust.
- Before adding a setting term that resembles a known Warhammer 40K term, create a distinct original name and define it in the glossary.
- Keep NPC names easy to distinguish at the table. Before introducing a new named NPC, check `docs/glossary.md`; their first-name initial must not duplicate an existing named NPC’s initial. Rename the new NPC before drafting if it would collide.

## Adventure Design Direction

The core character arc is about exiled, highly specialized characters learning to operate as a crew under pressure.

- Characters may have private agendas, old loyalties, rivalries, or shameful histories, but the intended play arc rewards putting the team first.
- Encounters should give different specialists chances to shine, then reveal stronger outcomes when those specialties combine.
- Character synergies should feel powerful, discovered through play, and necessary for survival.
- Further down the line, certain characters can be at an disadvantage, helping them and protecting their weaknesses should be rewarded.
- The first part should work as a self-contained one-shot with a satisfying immediate resolution.
- That one-shot should also leave clear hooks for continued campaign play.

## Pacing and Structure

The adventure should be fast-paced, episodic, and organized around star-system play.

- Core loop: move around a star system, gather and manage resources, explore encounters, make consequential decisions, sometimes fight ship-to-ship, and sometimes go in on foot.
- Most side encounters should be short, optional, and easy to introduce quickly.
- Side encounters within a system should maintain medium tension without exhausting the climax.
- In the prepared adventure structure, each system should include one main encounter addressing the obstacle or stakes for progression. Define what must change in the fiction to progress. During play, an unexpected solution may resolve or bypass that obstacle; adapt subsequent material to the consequences rather than requiring the scripted scene or solution.
- The main encounter should raise the stakes, create a climax, and then provide a moment of respite or reflection when resolved.
- There should always be pressure that discourages delay, such as pursuit, dwindling supplies, unstable systems, rival crews, environmental collapse, political deadlines, or worsening Void phenomena.

## Core Mechanics and Fail-Forward Design

- Treat [docs/game-design.md](docs/game-design.md) as the canonical reference for character stress tracks, Void Mark pressure, first-sector shuttle resources, repairs, route choices, fallback encounters, and the first-segment endpoint.
- Present multiple destinations with actionable information about their likely threats, costs, and rewards.
- At every stage of the first sector, include at least one discoverable way to gain Fuel. It may demand risk, sacrifice, or another resource, but ordinary resource loss must not permanently block play.
- Reaching 0 Fuel or 0 Shuttle Integrity triggers an expensive or dangerous fallback encounter that lets the adventure continue. Do not make either state an automatic campaign ending.
- Keep resource maximums tied to vessel capacity. The starting shuttle holds at most 6 Fuel, 6 Shuttle Integrity, and 6 Materials.
- The first segment should culminate in restored independent travel and one reclaimed functional compartment in the crew's existing utility hull. Expand that home in finite increments; a replacement vessel is a loss fallback, not the mandatory reward.

## Relationships and Ecosystem

Maintain a rich ecosystem of NPCs, factions, obligations, rivalries, debts, favors, and fragile alliances.

- Factions carry player decisions into later encounters even when no familiar NPC returns. Use the stable roster and Relations groupings in [the glossary](docs/glossary.md#factions-and-groups), with consequence handling in [game design](docs/game-design.md#faction-relations-and-continuity).
- Reuse an existing faction before inventing one. Add a faction only when the user requests it or a clearly missing collective interest cannot fit the roster; explain that gap and define its Relations scope in the glossary in the same change. A new ship, employer, station, local branch, or NPC is not automatically a new faction.
- Soft guardrail: review the surrounding cast's affiliations before adding or revising an NPC. Prefer a plausible tie to an underrepresented existing faction when the cast is becoming mostly independent or dominated by one faction. This is not a quota: preserve motives, distinctive roles, and independence where it matters; do not force a faction into every scene or make affiliation imply obedience.
- Give affiliated NPCs a visible or discoverable connection and a practical way for consequential deeds to reach other members. Keep personal trust, business ties, faction Relations, and secret allegiances distinct. Preserve witnessed campaign history; new authoring defaults do not retroactively establish disclosures or Relations changes.

Use a ship-crew ensemble feel inspired by the relationship density of `Star Trek: The Next Generation` and `Voyager`: recurring personalities, social consequences, crew disagreements, changing trust, and difficult command decisions. Preserve the grimdark identity of this setting while allowing relationships to matter as much as threats and resources.

## Colocated Encounter Review

- Keep scene-specific TODOs, review findings, and design rationale in the affected encounter using the `> [info]:`, `> [warning]:`, `> [error]:`, or `> [success]:` panels defined in [the encounter guide](encounters/AGENTS.md#colocated-authoring-notes). State concrete completion criteria and retire resolved notes. Do not create parallel premise summaries or review ledgers.
- The frontmatter `prompt` is the canonical premise; the opening body uses `{prompt}` instead of copying its wording.
