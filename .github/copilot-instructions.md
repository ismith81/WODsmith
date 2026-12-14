# Copilot instructions

WODsmith is a mobile-first CrossFit workout generator: one static `index.html` with no build step, no dependencies and no backend, deployable to GitHub Pages as is.

`AGENTS.md` holds the full guidance; this file is the short version for Copilot code review.

## Commands

- `node tests/engine.test.mjs` runs the seeded engine sweep and the distribution checks at default settings, and exits non-zero on any failure. Each failure prints the seed, prefs and locks needed to reproduce it.
- `node tests/engine.test.mjs --samples 20` also prints readable sample workouts for review.

## Architecture

`index.html` has three script blocks: `wodsmith-data` (tables only), `wodsmith-engine` (pure functions exposed as `globalThis.WODsmith`, no DOM) and a plain UI script that only calls `WODsmith.generate` and `WODsmith.describe`. The test extracts the first two blocks by id and runs them in `node:vm`.

## Conventions

- Put format, stimulus and difficulty behaviour in the data tables, not in branches on their names.
- The engine takes an injected `rng`; never use `Math.random` inside it.
- Never show internal numbers (seconds per movement, scores, weights) in the UI.
- Update `PROGRAMMING.md` when a programming rule or number changes.
- Keep the MVP scope: no accounts, logging, timers, persistence, weight recommendations or AI integrations without approval.
