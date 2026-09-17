# First-Run Component Bootstrap Design

## Decision

Commit the pinned Mighty Decks component distribution and its generated
`mighty-decks.lock.json` to this repository. The local distribution remains a
pnpm workspace package at `vendor/mighty-decks/components`.

## Rationale

pnpm discovers workspace packages before it can run lifecycle scripts, so an
install-time fetch cannot reliably create a missing workspace dependency. A
committed, verified distribution lets a fresh checkout run `pnpm install` and
then `pnpm dev` with no prerequisite sync command or network fetch.

## Behavior

`components:verify` remains an offline integrity check. `components:update`
is the explicit, networked upgrade command: it fetches a supplied full commit
SHA, replaces only managed vendor and static files, and writes the lockfile.
The root `dev` command verifies those committed files before starting the
server and Vite, which proxy the API on port 3017.

## Validation

Test the missing-lock diagnostic, a valid committed lock, and a fresh
dependency install followed by `pnpm dev`. Do not make verification silently
fetch or modify tracked files; that would hide drift and make normal startup
network-dependent.
