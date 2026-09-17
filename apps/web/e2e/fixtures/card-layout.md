---
title: "Card layout fixture"
prompt: "Exercise card rows and overlays."
size: S
duration: "10 minutes"
objective: "Verify cards"
pressure: "The editor must preserve the document."
structure: "Rows, overlays, and prose"
imageUri: "../assets/scenes/missing.png"
---

# Card layout fixture

<CardRow>
  <GameCard type="StuntCard" slug="senseDanger" />
  <GameCard type="AssetCard" slug="base_tools" modifierSlug="base_hidden" />
  <GameCard type="ActorCard" slug="guard_blue" roleSlug="assassin" specialSlug="armoured" />
</CardRow>

The cards above are one explicit group.

<GameCard type="StuntCard" slug="senseDanger" /> <GameCard type="AssetCard" slug="base_tools" />

<GameCard type="AssetCard" slug="base_tools" modifierSlug="missing_overlay" />

This prose must remain separate.
