# First-Sector Survival Loop Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Establish the canonical character-pressure, shuttle-resource, route-choice, and fail-forward rules for the adventure's first sector.

**Architecture:** Keep the complete rules in `docs/game-design.md`. Point future authors to that document from the root guide, synchronize the opening encounter with its starting state, and define new canonical resource terms in the glossary.

**Tech Stack:** Markdown, Mighty Decks component embeds, repository authoring guides.

---

### Task 1: Record the canonical survival loop

**Files:**
- Create: `docs/game-design.md`

1. Document standard character tracks and Void Mark pressure.
2. Document Fuel, Shuttle Integrity, and Materials, including starting and maximum values.
3. Document shuttle repair, route-choice requirements, fail-forward encounters, and the larger-ship endpoint.

### Task 2: Add authoring guardrails

**Files:**
- Modify: `AGENTS.md`

1. Link the canonical game-design document.
2. Require meaningful route information, renewable fuel opportunities, and fail-forward handling of zero Fuel or Shuttle Integrity.

### Task 3: Synchronize the opening encounter and glossary

**Files:**
- Modify: `encounters/last-stop-exchange.md`
- Modify: `docs/glossary.md`

1. Replace the old Void Mark escalation with the approved Freezing rule.
2. Show the shuttle's starting resources and immediate repair/loss rules.
3. Add Fuel, Materials, and Shuttle Integrity as canonical terms.

### Task 4: Verify consistency

**Files:**
- Verify: `AGENTS.md`
- Verify: `docs/game-design.md`
- Verify: `docs/glossary.md`
- Verify: `encounters/last-stop-exchange.md`

1. Search for the superseded Distress-before-Freezing rule.
2. Confirm all starting resource values and maximums appear consistently.
3. Review the diff for unrelated changes.
