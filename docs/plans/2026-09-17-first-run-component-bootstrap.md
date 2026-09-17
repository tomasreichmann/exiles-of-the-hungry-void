# First-Run Component Bootstrap Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** A fresh checkout can run `pnpm install` then `pnpm dev` and open the local editor without a separate component synchronization step.

**Architecture:** Keep the Mighty Decks distribution as a committed pnpm workspace package under `vendor/mighty-decks/components`, alongside its committed resource lockfile. Synchronization remains explicit and networked; ordinary verification and startup remain offline and read-only.

**Tech Stack:** Node.js 24, pnpm workspace, Node test runner via `tsx`, Git, existing `scripts/sync-mighty-decks.mjs`.

---

### Task 1: Pin the distribution source in the consumer config

**Files:**
- Modify: `mighty-decks.config.json`
- Modify: `scripts/sync-mighty-decks.mjs`
- Create: `scripts/sync-mighty-decks.test.mjs`

**Step 1: Write the failing test**

Create an isolated temporary consumer fixture with a config containing the
full `commit` SHA. Invoke the script in check mode without a lockfile.
Assert it reports that the distribution has not been initialized and includes
the exact explicit update command. Do not call the network from this test.

**Step 2: Run the test to verify it fails**

Run: `node --test scripts/sync-mighty-decks.test.mjs`

Expected: FAIL because the current script attempts to parse a nonexistent
lockfile and does not read a configured commit.

**Step 3: Write minimal implementation**

Add the full distribution commit to `mighty-decks.config.json`. In
`scripts/sync-mighty-decks.mjs`, read this config before processing either
mode; use its `commit` value as the default update ref while retaining an
explicit `--ref` override. In check mode, replace the raw ENOENT with a clear
offline initialization diagnostic; never fetch or write in check mode.

**Step 4: Run the focused test to verify it passes**

Run: `node --test scripts/sync-mighty-decks.test.mjs`

Expected: PASS, including the missing-lock diagnostic and configured-ref path.

**Step 5: Commit**

```powershell
git add mighty-decks.config.json scripts/sync-mighty-decks.mjs scripts/sync-mighty-decks.test.mjs
git commit -m "feat: pin Mighty Decks distribution source"
```

### Task 2: Materialize and lock the pinned distribution

**Files:**
- Create: `mighty-decks.lock.json`
- Create: `vendor/mighty-decks/components/**`
- Create/Modify: `apps/web/public/mighty-decks/**`

**Step 1: Write the failing verification command**

Run: `pnpm components:verify`

Expected: FAIL before synchronization because no lockfile exists.

**Step 2: Materialize the minimal distribution**

Run: `pnpm components:update`

The script must use the pinned config commit, copy only configured managed
runtime and static resources, and write the lockfile. Inspect the resulting
lock to confirm each destination stays within `vendor/mighty-decks/components`
or `apps/web/public/mighty-decks`.

**Step 3: Verify the checked-in distribution**

Run: `pnpm components:verify`

Expected: PASS without a network request, reporting the verified file count.

**Step 4: Commit**

```powershell
git add mighty-decks.lock.json vendor/mighty-decks/components apps/web/public/mighty-decks
git commit -m "feat: vendor Mighty Decks component distribution"
```

### Task 3: Prove clean startup

**Files:**
- Modify: `README.md`
- Modify: `docs/mighty-decks-components.md`

**Step 1: Document the normal and upgrade flows**

State that new contributors run `pnpm install` followed by `pnpm dev`; no
manual component preparation is needed. Document `pnpm components:update` as
the only networked update operation, and `pnpm components:verify` as an
offline integrity check.

**Step 2: Verify workspace installation**

In a newly cloned temporary directory, run `pnpm install --frozen-lockfile`
followed by `pnpm components:verify`.

Expected: both pass without requiring a pre-install sync.

**Step 3: Verify local editor startup**

Run `pnpm dev`; wait for the Fastify API on `127.0.0.1:3017` and the Vite URL
reported by the dev server. Request `/api/documents` through Vite’s proxy and
confirm it returns a successful response. Stop the temporary dev processes.

**Step 4: Run final checks**

```powershell
pnpm components:verify
pnpm typecheck
pnpm test
pnpm build
git diff --check
```

Record any unrelated pre-existing failures separately rather than altering
them as part of bootstrap work.

**Step 5: Commit**

```powershell
git add README.md docs/mighty-decks-components.md
git commit -m "docs: explain first-run component setup"
```
