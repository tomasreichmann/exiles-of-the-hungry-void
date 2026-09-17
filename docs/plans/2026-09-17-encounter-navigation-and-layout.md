# Encounter Navigation and Layout Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Keep encounter navigation, a visible document outline, and Run/Edit/Source/Save within reach while making the three reviewed encounters faster to scan and run.

**Architecture:** Keep the existing React application, MDXEditor, Markdown authoring format, and local card renderer. Add a compact sticky application toolbar and viewport-bounded navigation rails around the normally scrolling document. Reuse the existing loading, draft, save, conflict, and navigation flows.

**Tech Stack:** React 18, TypeScript, MDXEditor 3, CSS Grid and sticky positioning, browser IntersectionObserver, existing Node/tsx and Playwright tooling.

---

## Status and review basis

Proposed work, not implemented. This document is the deliverable for the review request. Work in the current checkout; preserve existing uncommitted changes. Do not modify the storyteller CLI repository, generate assets, or update the component package as part of this layout work.

Reviewed the supplied running pages on 2026-09-17:

- [Fuel for the Freezing](http://127.0.0.1:5417/ui/?document=fuel-for-the-freezing)
- [Last Stop Exchange](http://127.0.0.1:5417/ui/?document=last-stop-exchange)
- [Lost Shuttle Rescue](http://127.0.0.1:5417/ui/?document=lost-shuttle-rescue)

Evidence includes desktop screenshots at the opening and after scrolling, the rendered rescue comparison table, and inspection of the corresponding Markdown and editor code. Browser DOM snapshots failed, so visual browsing used screenshots and scrolling. Responsive sizes, keyboard behavior, and Edit/Source scrolling have not been browser-verified in this review; the checks below specify that work.

Design context comes from the project instructions and this request: a human Storyteller preparing and running a fast, pressured tabletop adventure. Preserve the warm paper, dark navigation, and grim frontier character. Prioritize orientation, legibility, and rapid retrieval over decoration. No new visual identity is needed.

## Review

**Visual-pattern verdict:** The parchment palette, restrained serif interface headings, and actual game-card artwork give the app a specific identity. The main problem is functional layout, not generic gradients or decorative dashboard cards. Keep that identity, but reduce the large paper frame, shadow, and repeated title treatment.

**What works:** Run/Edit/Source clearly communicate the three jobs; stage filtering supports the system-based adventure; bold mechanics, player prompts, and read-aloud quotations give the text useful scanning cues. The source already contains an outline worth exposing.

| Priority | Observed problem | Effect at the table | Proposed improvement |
| --- | --- | --- | --- |
| P0 | The toolbar and encounter list scroll away. The sidebar becomes a tall empty dark strip farther down. | Changing scene or editing requires losing the current place. | Sticky toolbar and a viewport-bounded encounter rail with its own list scrollbar. |
| P0 | The only section navigation is a closed Jump to dropdown. Its source parser returns flat strings. | Structure is hidden, and subsections are hard to locate quickly. | Always-open hierarchical outline with current-section indication and direct links. |
| P1 | Same-line related cards render as a vertical stack on the supplied pages. | Hundreds of pixels of unused space sit beside each card; the opening scene is pushed far down. | Finish and verify the existing card-row work against these actual documents. |
| P1 | A large toolbar title repeats the document title; broad outer gutters and inner padding consume width. | Navigation and useful content compete with presentation chrome. | Small toolbar identity, one prominent document title, narrower gutters, and flexible content width. |
| P1 | The rescue table allocates roughly equal space to names and long conditions. | Long prose wraps into tall cells and comparisons are difficult. | Narrow the name column, top-align cells, and let tables use the wider content lane. |

### Encounter-specific improvements

**Fuel for the Freezing**

- Five Stunt cards stack vertically in the reviewed page despite sharing one source line. Restore a wrapping row at the existing readable card size; this is a high-value fix for a 3–5-minute fallback.
- The large Energy card is presented as the encounter's Fuel counter. Add a visible **Fuel** caption and accessible name from its existing `title` attribute so the generic artwork does not require interpretation.
- Make **Introduction**, **The Price of Motion**, **One Attempt at Leverage**, and **Resolution** directly reachable in the outline.
- Keep the full/reduced-price table, but emphasize its existing **per Fuel** unit in the nearby instruction. Optional editorial cleanup: put trigger, immediate Freezing, purchase quantity, and return to travel in a short checklist within the overview. Preserve every cost and fallback.
- Fix the small wording error “along time” to “a long time” in a later editorial pass.

**Last Stop Exchange**

- The long overview and stacked Stunt cards delay access to the cold open. Keep the required opening order and provide an immediately visible **Introduction** outline link; do not relocate the image above the overview.
- A Freezing component shares a source line with `- Telegraph the cold...`. The browser visibly places the start of that instruction beside the card and continues it underneath. Put the card on its own display line and restore the instruction as a proper bullet, following `encounters/AGENTS.md`.
- Split overview guidance into brief groups within the existing overview: immediate situation, hidden truth, and escalation. Keep the underlying Void Mark truth Storyteller-facing.
- Preserve deeper outline entries for timed dialogue, **What He Knows**, **Attempting Removal**, **The Updated Chart**, and **Where the Crew Can Go Next**. This encounter benefits most from H3 navigation.
- Present the existing Frost Claim trigger and limit together in the relevant scene. Clarify the visual separation between what advances the counter and what grants a bonus answer; do not add a live tracker in this pass.

**Lost Shuttle Rescue**

- The three opening counters stack vertically, followed by another tall Stunt stack. Restore their authored groups and show the custom labels **Shuttle Integrity**, **Fuel**, and **Materials**.
- Give **The Price of Rescue** table the full content lane. Start with approximately 16% / 26% / 29% / 29% for rescuer, offer, full price, and reduced price; validate with the real text rather than freezing these proportions blindly.
- Keep the four rescue alternatives in one comparison table on desktop. Use top-aligned cells, a clear header row, and restrained row separation. At narrow widths, put the table in a labeled horizontal scroll region; do not make the entire page overflow.
- In a later editorial pass, distinguish **capacity limits** in the overview from **resources after rescue** in Resolution: Fuel 1/6, Shuttle Integrity 3/6, and retained Materials subject to the chosen consequence. A compact resolution checklist helps prevent the overview's maximums being mistaken for restored totals.
- Do not unify the two fallback encounters' Partial Success rules: their source outcomes differ. Layout changes must retain those differences.

## Recommended layout

```text
┌──────────────────────────────────────────────────────────────────────────────┐
│ Exiles · Current encounter                 Run  Edit  Source   Saved / Save  │
├─────────────────┬────────────────────────────────────────┬───────────────────┤
│ ENCOUNTERS      │                                        │ ON THIS PAGE      │
│ Search          │ Encounter title                        │ Overview          │
│ Stage   Sort    │ Premise                                │ Stunt Suggestions │
│                 │                                        │ Introduction      │
│ Selected scene  │ Document text, wrapping card rows,     │ The Price…        │
│ Other scenes    │ images, and tables                     │   Paying…         │
│ …               │                                        │   Leverage        │
│ Reference       │                                        │ Resolution        │
│                 │                                        │   Where next      │
└─────────────────┴────────────────────────────────────────┴───────────────────┘
   sticky rail           normal page scrolling                sticky rail
   list scrolls                                                list scrolls
```

### Alternatives and trade-offs

1. **Recommended: three columns on wide screens.** Encounter list left, document center, outline right. Both navigation purposes stay visible without competing vertically. Costs approximately 29rem plus gaps in navigation width.
2. **One left rail with two open sections.** Encounters above, outline below. Good for laptops and embedded browser panes; each list gets a bounded scroll area. The outline has less height. Use this as the medium-width adaptation.
3. **Sticky toolbar plus drawers/popovers.** Maximizes document width, but hides navigation items until clicked. It does not meet the requested default experience; reserve optional hiding for a later preference, not the initial design.

### Sticky toolbar

- Place a single application toolbar above the columns, `position: sticky; top: 0`, with an opaque background. Target roughly 56–64px height on desktop, allowing content to wrap at zoom or narrow widths.
- Keep **Run / Edit / Source / Save** visible at all times. Preserve the existing mode buttons, indicate the selected mode programmatically, and keep Save's disabled/dirty behavior.
- Show compact encounter identity, current save state, and save errors next to the controls. Move routine Mighty Decks version information to secondary application information in the rail; actionable diagnostics remain visible.
- Keep conflict recovery controls reachable in a toolbar-adjacent status region. It may expand when needed; heading scroll offsets must account for its actual height.
- In Edit mode, place the formatting toolbar immediately beneath the main toolbar. Keep card insertion on a subordinate editing row so it cannot crowd out Save. Use a clear stacking order: navigation < toolbar < editor popovers < unsaved-change dialog.
- Retain Ctrl/Cmd+S. Switching modes should preserve the current section where possible; entering Source should locate that heading in the textarea rather than returning arbitrarily to the beginning.

### Persistent encounter list

- Wide-screen starting width: 15rem (240px). Use compact branding instead of the present large two-line sidebar title and spacious setup area.
- Keep search and stage/sort controls above the list. Allow the list, not the full document, to scroll through the remaining rail height. Use `min-height: 0` in flex/grid children and a rail height based on `100dvh` minus the toolbar.
- Keep selected encounter styling; add `aria-current="page"`. Preserve filters and list scroll position while reading or switching document sections.
- Use concise metadata such as **Stages 1–3 · S · 3–5 min**, with full stage names available in accessible text. Avoid repeating three long stage names under every shared encounter.
- Keep Reference as a distinct labeled group. If a cross-document link opens something excluded by the filter, display a small “Current encounter is outside these filters” notice with a clear-filter action.
- Continue using the existing guarded `selectDocument` path. Unsaved drafts must still offer save, discard, or cancel.

### Always-open document outline

- Wide-screen starting width: 14rem (224px). Heading: **On this page**. Display H2 entries and indented H3 entries without a dropdown or collapsed section tree. Use one “Start” link for the document's H1.
- Show complete wrapped labels, visible keyboard focus, and a current-section marker plus `aria-current="location"`; color alone is insufficient.
- Keep the rail sticky beneath the toolbar with independent overflow. A long outline can scroll internally while the document stays in place. Do not force the outline to scroll while someone is interacting with it.
- Each item targets a unique heading identity, not the first matching string. Duplicate headings and punctuation/emoji must work. Browser fragment links should retain `?document=...` and support direct reload and back/forward navigation.
- Use actual rendered headings for Run/Edit navigation, synchronized after document loading and heading edits. Runtime anchors must not become serialized Markdown or create a dirty draft.
- In Source mode, use a source heading index with line offsets; clicking an entry focuses/selects the corresponding heading line and scrolls the textarea to it. Ignore YAML frontmatter and fenced code blocks. Do not leave the current silent no-op when no rendered heading exists.
- Highlight the section crossing beneath the sticky toolbar using IntersectionObserver. Handle the final short section at the bottom and delayed image loading. Respect reduced-motion preferences; explicit navigation may move focus, passive scroll tracking must not.
- Treat Introduction as an authoring boundary, not a guarantee that everything after it is safe to share with players: later sections still contain Storyteller notes.

### Screen-space and responsive rules

| Available width | Layout |
| --- | --- |
| 1280px and above | Left encounter rail, flexible document, right outline. Both lists open. |
| 900–1279px | One 15rem left rail with two permanently open sections: Encounters and On this page. Give roughly 40% of remaining list space to encounters and 60% to the outline. |
| Below 900px | Sticky compact toolbar, then a bounded navigation shelf with two side-by-side open scroll lists. Keep roughly 55–65% of a typical portrait viewport available for the document; test short-height and zoom behavior. |

These are starting breakpoints to validate, not measurements from this review. Narrow layouts necessarily show fewer items at once; they must still expose actual list items without opening a menu. On very short viewports, prioritize a usable document area and show at least one reachable item from each list; allow scrolling within each list. Avoid a giant sticky navigation block covering the entire screen.

- Use 16–24px column gaps and 20–28px document padding instead of broad nested gutters. Remove the heavy page shadow.
- Let the document lane grow into available width, with a sensible maximum around 72rem on very wide displays. Keep ordinary prose around 65–80 characters per line, while card rows, scene images, and comparison tables can use the wider lane.
- Keep cards at their existing approximately 204px width and aspect ratio; wrap rather than shrink them until their text is unreadable. Do not apply card-row flex rules to every paragraph or table cell.
- Keep the canonical source title. Make the toolbar title smaller instead of deleting the Markdown H1.
- Retain read-aloud blockquotes, recognizable player prompts, and a stronger H2/H3 hierarchy. Avoid surrounding every paragraph with another box.
- Avoid cropping scene artwork to save height. Navigation should let the Storyteller bypass it when they need rules quickly.
- Ensure 200% zoom, visible focus, sufficient text contrast, usable touch targets, and no page-level horizontal overflow. Print CSS removes navigation/toolbars and restores normal content flow.

## Implementation sequence

### Task 1: Establish focused navigation regression coverage

**Files:** Create `apps/web/e2e/navigation-layout.spec.ts`, `apps/web/e2e/fixtures/navigation-layout.md`, `apps/web/playwright.navigation-layout.config.ts`, and `apps/web/e2e/navigationLayoutTeardown.ts`; update `apps/web/playwright.config.ts` to exclude the isolated suite.

1. Follow the existing dedicated card-layout test configuration to create a temporary adventure root. Include two documents, long content, duplicate headings, formatted headings, a code block containing a fake heading, a card row, and a long table.
2. Use dedicated available ports, `ADVENTURE_ROOT`, and `reuseExistingServer: false`; validate the temporary path before cleanup. All saves and source-edit tests run here.
3. Add failing checks for toolbar and navigation bounding boxes after scrolling; mere DOM visibility is insufficient to prove an element stays in the viewport.
4. Add checks for outline-to-heading navigation, active-section changes, source-line navigation, and guarded document switching.

Run: `rtk pnpm --filter @exiles/web exec playwright test --config playwright.navigation-layout.config.ts`

Expected before implementation: layout/navigation assertions fail against the current app; fixture loading itself succeeds.

### Task 2: Make application controls and encounter navigation persistent

**Files:** Modify `apps/web/src/App.tsx`, `apps/web/src/styles.css`, and the new navigation browser suite.

1. Move the compact application toolbar above the column layout; retain current handlers and draft state ownership.
2. Implement the desktop sticky rail and an independently scrolling document list. Keep normal window scrolling for the document to minimize disruption to browser find, selection, and anchor behavior.
3. Put save status and conflicts in the persistent controls region. Ensure loading/error/empty states fit without hiding mode controls.
4. Track the actual sticky stack height, using ResizeObserver if required by wrapping toolbars, and share it through a CSS custom property for rail bounds and heading `scroll-margin-top`.
5. Add compact encounter metadata and filtered-current-document feedback. Keep navigation guards intact.

Validation: first/middle/final sections leave controls and encounter items inside the viewport; scrolling a rail does not move the document unexpectedly; unsaved-change cancellation retains the draft and current location.

### Task 3: Replace the dropdown with the document outline

**Files:** Create `apps/web/src/DocumentOutline.tsx`, `apps/web/src/outline.ts`, and `apps/web/test/outline.test.ts`; modify `apps/web/src/App.tsx`, `apps/web/src/EncounterEditor.tsx`, and `apps/web/src/styles.css`.

1. Introduce heading records carrying level, label, unique identity, and source offset where available. Add unit cases for duplicates, inline formatting, CRLF, frontmatter, and fenced pseudo-headings.
2. Replace `headingsFromSource` and text-equality `jumpToHeading`. Collect rendered heading targets from the editor integration after render/update, rather than global document queries that can include navigation headings.
3. Render semantic navigation links with nested H3 structure and unique targets. Keep source parsing consistent with the Markdown syntax supported by the editor; reuse an existing parser only through a supported direct dependency. Do not execute MDX.
4. Add section observation, scroll offsets, hash loading/back/forward behavior, and cleanup on document/mode changes. Explicitly handle editor remounts caused by the existing mode key.
5. Implement source navigation with textarea selection and scrolling. Preserve the draft; clicking a heading must not switch modes or discard edits.
6. Update `apps/web/e2e/editor.spec.ts` to assert the outline instead of the old Jump to heading select.

Run: `rtk pnpm --filter @exiles/web test` and the dedicated navigation suite.

Expected: unique destinations, correct active marker, correct source selection, and no dirty state caused by outline construction or use.

### Task 4: Apply responsive layout and density improvements

**Files:** Modify `apps/web/src/App.tsx`, `apps/web/src/DocumentOutline.tsx`, `apps/web/src/EncounterEditor.tsx`, and `apps/web/src/styles.css`.

1. Implement three-column, combined-rail, and compact-shelf layouts. Prefer moving one outline component through layout structure over maintaining duplicate interactive copies.
2. Reduce title/padding/shadow overhead; constrain prose separately from tables and card groups.
3. Make the Edit formatting controls sticky below the main toolbar without covering selection, dialogs, or heading destinations.
4. Style table cells for top alignment and sensible column proportions. Use safe horizontal overflow for narrow tables, retaining semantic table headers. Check MDXEditor editing behavior before introducing wrappers around its table nodes.
5. Add focus states, skip-to-document navigation, reduced-motion behavior, and print styles.

Validation: 1600×900, 1280×800, 1024×768, 768×1024, 390×844, and 320×568; also desktop 200% zoom. In each layout the two navigation lists remain exposed by default and Run/Edit/Source/Save remain reachable while reading.

### Task 5: Reconcile card rows and custom labels with existing work

**Files:** Inspect/modify as necessary `apps/web/src/cardRows.tsx`, `apps/web/src/EncounterEditor.tsx`, `apps/web/src/cards.tsx`, `apps/web/src/styles.css`, and `apps/web/e2e/card-layout.spec.ts`.

1. Reconcile with [the existing card rows and overlays plan](2026-09-17-card-rows-and-overlays.md). Do not create a second row implementation. Explicit CardRow support exists in source, but the supplied pages still display same-line groups vertically; confirm the running build and imported editor structure before choosing a fix.
2. Verify both same-line groups and explicit CardRow groups in Run and Edit, including Edit → Source → Save → reload on temporary files. Do not merge separate cards across blank lines or intervening prose.
3. Preserve the card size and overlay alignment. Add a visible custom caption outside generic artwork when `title` supplies a different encounter name; include it in the accessible name. No generated PNG editing is needed.
4. Check Stunt rows in all three actual encounters and the rescue overview counters. Coordinate missing-image work with [the existing image plan](2026-09-17-missing-stunt-images.md).

Run: `rtk pnpm --filter @exiles/web exec playwright test --config playwright.card-layout.config.ts`

Expected: related cards share a row where space permits, wrap without clipping, retain properties after saving, and show encounter-specific counter labels.

### Task 6: Make the small authoring corrections and document behavior

**Files:** Modify `encounters/last-stop-exchange.md`, optionally `encounters/fuel-for-the-freezing.md` and `encounters/lost-shuttle-rescue.md` for the explicitly described editorial pass, and `docs/local-editor.md`.

1. Separate the inline Freezing embed from its bullet in Last Stop Exchange. Make only the scoped presentation/wording corrections described above; preserve mechanics, required section order, images, and route links.
2. Keep optional overview/resolution restructuring separate from the application layout change so it can be reviewed for gameplay meaning.
3. Document outline navigation, source navigation, persistent controls, and responsive behavior. Record that counters remain illustrations/reference components, not mutable session trackers.

### Task 7: Verify the finished experience

1. Run `rtk pnpm typecheck`, `rtk pnpm test`, and `rtk pnpm build`; expect successful exit codes.
2. Run the dedicated navigation suite and the dedicated card-layout suite. The default browser configuration currently excludes the card-layout suite, so the normal e2e command alone is not sufficient.
3. Run `rtk pnpm --filter @exiles/web test:e2e` after ensuring new write tests are isolated. Review any existing failures separately from new regressions.
4. Revisit the three supplied pages read-only at the beginning, middle, and Resolution. Verify clear custom counter labels, compact card rows, table readability, and sticky navigation. Capture before/after screenshots at matching viewports.
5. Confirm keyboard-only use, URL fragments/back/forward, filtered encounter navigation, Source jumps, Edit toolbar placement, and save/conflict behavior. Run all write/conflict scenarios against temporary fixtures only.
6. Inspect the diff to confirm that navigation did not serialize runtime IDs, alter frontmatter, change rules, or introduce generated assets.

## Acceptance checklist

- At desktop widths, encounter items, outline items, and Run/Edit/Source/Save remain visible after scrolling to Resolution.
- The outline exposes section titles immediately, preserves H2/H3 hierarchy, and highlights the current section.
- Duplicate headings navigate independently; heading destinations are not obscured by sticky controls.
- Source mode navigation reaches source lines; Edit mode preserves the current draft and useful position.
- Narrow layouts keep both lists open in bounded areas and leave useful room for the document.
- Related cards wrap into rows and custom counter names are visible without modifying package artwork.
- Lost Shuttle Rescue's table is easier to compare and does not cause page-level horizontal overflow.
- Markdown-first authoring, explicit saving, dirty navigation guards, conflict recovery, and adventure mechanics are preserved.

Deliver the sticky shell and outline first. Card grouping and content/table density are the next highest-value improvements; speculative session tracking, sidebar resizing, and a new design system are outside this plan.
