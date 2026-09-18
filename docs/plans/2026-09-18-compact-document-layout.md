# Compact Document Layout Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Show more document text by reclaiming horizontal space, tightening vertical rhythm, consolidating navigation on the left, and compacting the document header.

**Architecture:** Keep the existing React editor, Markdown source model, outline parsing, and document navigation. Replace the three-column shell with one left navigation area and a fluid document workspace; use stacked navigation sections on wide screens and accessible tabs on smaller screens. Implement density with scoped CSS, without changing adventure files or card artwork.

**Tech Stack:** React 18, TypeScript, MDXEditor, CSS, Playwright, pnpm.

**Status:** Proposed implementation plan; this change only adds this document. Work directly in the current checkout, preserving unrelated changes.

## Findings from the current editor

Inspected `http://127.0.0.1:5417/ui/`, the supplied screenshot, and the local editor code.

- `.app-shell` reserves 15rem for encounters, 14rem for the right outline, and two 1rem gaps.
- `.document-frame` has a 72rem maximum width, up to 1.75rem padding, and a 5rem bottom margin. `.encounter-content` adds a separate 50rem maximum width. At the inspected viewport, the workspace was approximately 1206px wide but the editable content box was only 800px wide.
- MDXEditor adds another 12px of padding inside the frame. Body text measured 16.64px with a 26.624px line height.
- The header title can grow to 2.6rem. The kind label and catalog version take separate lines; the empty status paragraph reserves space even when there is no message.
- Existing breakpoints at 1279, 899, 720, and 639px overlap. Below 899px the stage filter disappears; at phone widths both navigation rails stack above the document.
- The displayed `Mighty Decks 2026-09-16` is `cardContentVersion`, not the document modification date. Preserve its label and source when relocating it.
- `main.tsx` imports vendor styles after application styles, so verify computed MDXEditor spacing rather than assuming a CSS declaration wins.

## Recommended layout and alternatives

Use one 16rem left sidebar with encounters and the outline stacked on wide screens. This recovers the most document width while keeping both navigation functions visible. When collapsed, the outline becomes a compact heading row and encounters receive its freed vertical space.

Two separate rails on the left would preserve independent full-height lists but consume almost as much width as today. Tabs at every viewport would be simpler and give lists more height, but would remove simultaneous access on wide screens. Use the single stacked sidebar with responsive tabs as the default proposal.

| Viewport width | Navigation | Document |
| --- | --- | --- |
| 1280px and above | One 16rem sticky left sidebar; encounters above an initially expanded, collapsible outline | All remaining width |
| 720–1279px | One 15rem sticky left sidebar; `Encounters` / `On this page` tabs select a single panel | All remaining width |
| Below 720px | Full-width, collapsible navigation block above the document; same tabs and one panel at a time | Full viewport width below navigation |

On phones, start with the navigation block collapsed to a compact toggle and tab row. Selecting either tab opens its panel; a separate `Hide navigation` button collapses it. Bound the open panel to approximately `min(22rem, 45dvh)` and allow vertical scrolling so controls and long lists remain reachable. The phone navigation block scrolls with the page; only the document header stays sticky.

Default the compact layout to `Encounters`. Retain the selected tab, search, stage filter, sort order, and desktop outline collapse state across document and mode switches during the session. No persistence across reloads is required. Selecting an encounter must still use the existing unsaved-change guard; collapse the phone navigation only after a successful document switch. Selecting an outline destination may collapse the phone panel before scrolling/focusing the target.

## Task 1: Consolidate navigation and make the outline collapsible

**Files:**
- Modify: `apps/web/src/App.tsx`
- Modify: `apps/web/src/DocumentOutline.tsx`
- Modify: `apps/web/src/styles.css`
- Test: `apps/web/e2e/navigation-layout.spec.ts`

1. Put encounter navigation and `DocumentOutline` inside one left navigation container before `.workspace` in DOM order. Remove the standalone right rail. Preserve one instance of each panel and the existing accessible navigation names.
2. Replace the desktop shell with `grid-template-columns: 16rem minmax(0, 1fr)` and no column gap. Retain a thin sidebar divider instead of shaded gutters.
3. Give the sidebar a sticky, viewport-height flex/grid layout. Keep controls reachable and let the encounter list and outline list scroll independently. Split the remaining height between the lists without the existing fixed `23rem` offset; allow the outline approximately 40% of available list space when expanded.
4. Add a keyboard-operable outline disclosure button labelled `On this page`, with `aria-expanded` and `aria-controls`. Collapsing it removes its links from display and keyboard navigation, leaving a visible reopen control. Preserve the active heading and outline scroll position when toggled.
5. Add behavioral coverage: outline is left of the document; toggling hides/restores its links; both lists remain usable on short desktop viewports; no unused right rail remains.

## Task 2: Add compact navigation tabs

**Files:**
- Modify: `apps/web/src/App.tsx`
- Modify: `apps/web/src/DocumentOutline.tsx`
- Modify: `apps/web/src/styles.css`
- Modify: `apps/web/e2e/narrow-layout.spec.ts`
- Modify: `apps/web/e2e/navigation-layout.spec.ts`
- Modify: `apps/web/playwright.navigation-layout.config.ts`
- Extend fixtures: `apps/web/e2e/fixtures/navigation-layout.md`
- Create if needed: `apps/web/e2e/fixtures/navigation-layout-second.md`

1. Add `Encounters` and `On this page` tabs below 1280px. Use `tablist`, `tab`, `tabpanel`, stable IDs, `aria-selected`, `aria-controls`, and roving tabindex. Support Left/Right and Home/End keys. Inactive panels must not remain focusable or exposed as visible content.
2. Keep search, stage filter, sort, encounter results, and reference links together inside the Encounters panel. Remove the rule hiding `.stage-controls` on smaller screens. Compact the controls without removing labels.
3. In tabbed layouts, the `On this page` tab opens the outline regardless of its desktop collapse preference. Keep desktop collapse state separate so returning to desktop restores that preference.
4. Implement the phone navigation disclosure described above. On resize, avoid leaving focus inside a hidden panel. Tab changes and disclosures must not remount the document editor, clear a draft, select a different document, or alter the document URL.
5. Replace old narrow-screen assertions requiring both rails to remain visible. Cover one visible panel, keyboard tab switching, accessible stage filtering, retained filter values, and desktop-to-phone-to-desktop transitions.
6. Extend the temporary navigation fixture setup with a second staged document so tests can exercise filters and guarded document switching without editing real encounters. Include the revised narrow-layout spec in the temporary-workspace configuration.

## Task 3: Use the full document width and tighten vertical spacing

**Files:**
- Modify: `apps/web/src/styles.css`
- Inspect/modify only if necessary: `apps/web/src/main.tsx`
- Test: `apps/web/e2e/navigation-layout.spec.ts`

1. Remove the 72rem frame cap and 50rem content cap. Set both to occupy the available width with `min-width: 0`; remove auto-centering margins and the shaded frame surround. Use the same paper background for the workspace and frame.
2. Keep one total horizontal text inset: 16px on desktop/tablet and 12px on phones. Account for MDXEditor's own content padding; do not leave it stacked on top of the new inset. Prefer scoped, sufficiently specific application selectors over changing vendor stylesheet order globally.
3. Remove the 5rem bottom margin; retain approximately 24px of end padding. Keep at most 12px between the header/status region and the first document block when no warning is visible.
4. Apply these starting density targets to rendered and rich-edit content, then check actual computed styles:

   | Element | Target |
   | --- | --- |
   | Body text | Existing approximately 16–17px size; line-height 1.4 |
   | Paragraph/list block margins | 0.5em vertically |
   | List-item spacing | 0.15em; remove redundant nested paragraph margins |
   | Document h1 | 1.75rem, line-height 1.15, no initial top margin |
   | Section headings | line-height 1.2; approximately 0.9em above / 0.35em below |
   | Blockquotes and card rows | Approximately 0.6rem vertical margins |
   | Source textarea | line-height 1.4, modest padding |

5. Scope prose selectors carefully so they do not override card typography or overlay geometry. Keep card artwork dimensions and aspect ratios; retain wrapping rows and horizontally scrollable wide tables/code blocks. Handle long headings/links without page-level horizontal overflow.
6. Consolidate conflicting responsive rules into the three intended layouts. Preserve print styles without navigation or editor chrome.
7. Compare before/after screenshots of the same document, viewport, zoom, and scroll position. Confirm both materially wider text and more visible prose. Do not add brittle tests that merely repeat each CSS declaration.

## Task 4: Compact the sticky header and relocate the version/date

**Files:**
- Modify: `apps/web/src/App.tsx`
- Modify: `apps/web/src/styles.css`
- Test: `apps/web/e2e/navigation-layout.spec.ts`

1. Remove the document-kind eyebrow (`Encounter` / `Reference`) from the workspace header.
2. Reduce the header title to approximately 1.35rem with a 1.15 line height, zero margins, and 8px vertical header padding. Permit wrapping for long names without overlap or inaccessible truncation.
3. Move `Mighty Decks {cardContentVersion}` into the right-side controls group immediately before Run/Edit/Source and Save. Render it as compact, normal-case metadata. Do not reinterpret it as a document timestamp or add a backend date field.
4. Keep a single header row where it fits. On narrower screens wrap the controls to a second row; keep the version with those controls. Edit-mode card insertion controls may use another row rather than force overflow.
5. Render the status block only when it contains a status, unsaved-change notice, or disk-conflict actions. Preserve loading/errors, catalog diagnostics, source-repair warnings, save feedback, Copy draft, and Reload disk copy.
6. Continue measuring the actual sticky header height with `ResizeObserver`. Check outline scrolling after header wrapping, phone panel collapse, and mode changes. If needed, update active-heading calculations to use the measured sticky boundary instead of viewport top zero.
7. If reducing Source line height, replace the current hard-coded `22` pixels in source-outline scrolling with the computed textarea line height, preserving selection behavior and the untouched draft.

## Task 5: Verify behavior and document the new controls

**Files:**
- Modify: `docs/local-editor.md`
- Modify tests as needed: `apps/web/e2e/navigation-layout.spec.ts`, `apps/web/e2e/narrow-layout.spec.ts`

1. Document outline collapse, responsive tabs, retained filters, and the compact header in the editor guide.
2. Run the focused temporary-workspace suite:

   ```powershell
   pnpm --filter @exiles/web exec playwright test --config playwright.navigation-layout.config.ts
   ```

   Expected: navigation and revised narrow-layout tests pass using temporary fixture documents. Include duplicate headings, active heading tracking, Source selection, disclosure/tab keyboard operation, and an unsaved draft surviving tab/disclosure changes. Any write/save scenarios must use this fixture workspace.

3. Run existing automated checks:

   ```powershell
   pnpm typecheck
   pnpm test
   pnpm build
   pnpm --filter @exiles/web exec playwright test --config playwright.card-layout.config.ts
   ```

   Expected: successful exits, with card rows and layered card rendering unchanged. Do not run browser write tests against the real adventure checkout.

4. Inspect Run, Edit, and Source at 1920, 1280, 1279, 1024, 720, 719, 600, 390, and 320px widths. Include a short 600px-high viewport and 200% browser zoom. Use the Carl encounter for read-only screenshot comparison and fixture documents for draft/save checks.
5. Check empty search results, no document headings, long titles, warnings, reference documents, reduced motion, keyboard focus, long tables, card rows, and missing-image diagnostics. Test heading jumps against the visible sticky header boundary, not merely whether the heading is somewhere in the viewport.

## Acceptance criteria

- The document fills the workspace to within the agreed 12–16px text insets, with no 50rem/72rem width caps or shaded inter-column gutters.
- At the same viewport and zoom, text begins closer to the header and substantially more prose is visible.
- There is no right-side outline. On wide screens, the left outline collapses and expands without losing navigation state.
- Below 1280px, tabs expose exactly one navigation panel. Search, stage filtering, sorting, and references remain reachable.
- Phones show a compact navigation row initially, not two stacked navigation lists. Opening a panel cannot consume the entire screen.
- The top title is smaller, the `ENCOUNTER` label is gone, and the labelled catalog version/date sits beside the controls.
- No document text, frontmatter, cards, save behavior, or unsaved-change protection is lost. Layout interactions do not dirty a document.
- No page-level horizontal overflow at 320px; keyboard and outline navigation remain usable across breakpoints and modes.
