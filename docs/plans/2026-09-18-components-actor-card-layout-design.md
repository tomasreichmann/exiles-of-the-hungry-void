# Components Actor Card Layout Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Update Mighty Decks Components so the web editor uses the revised actor-card layout.

**Architecture:** The repository pins the shared Components package by immutable Git commit in both workspace manifests. Update those pins together, regenerate `pnpm-lock.yaml`, and use the existing component-integrity and browser card-layout tests to confirm the updated package is complete and its actor-card composition still lays out correctly.

**Tech Stack:** pnpm 10, React 18, Vite, Playwright.

---

### Task 1: Update and validate the Components package

**Files:**
- Modify: `package.json`
- Modify: `apps/web/package.json`
- Modify: `pnpm-lock.yaml`
- Test: `apps/web/e2e/card-layout.spec.ts`

**Step 1: Refresh the package pin and lockfile**

Set both `@mighty-decks/components` Git specifiers to `0b20fe99913c99c95ec8cb51872582dc2547775a`, then run `pnpm install --lockfile-only`.

**Step 2: Verify package completeness**

Run: `pnpm components:verify`

Expected: the component package passes the repository's required-file and generated-card audit.

**Step 3: Verify actor-card composition layout**

Run: `pnpm --filter @exiles/web test:e2e -- card-layout.spec.ts`

Expected: the actor card's three composited image layers have matching bounds in the card-row fixture, including after responsive wrapping.

**Step 4: Verify the web build**

Run: `pnpm --filter @exiles/web build`

Expected: TypeScript checking and Vite build exit successfully.

