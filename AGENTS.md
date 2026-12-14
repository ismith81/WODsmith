# AGENTS.md

This file guides coding agents (Codex, Claude Code, Copilot, Cursor and others) working in this repository. `CLAUDE.md` imports it, so edit this file only.

WODsmith is a mobile-first CrossFit workout generator. It is a single static `index.html` with no build step, no dependencies and no backend, and it deploys to GitHub Pages as is.

## Commands

- `node tests/engine.test.mjs` runs the seeded engine sweep: several thousand generations across format × duration × stimulus × difficulty × equipment set, plus locks, includes, excludes and impossible-prefs fixtures, plus distribution checks over seeded batches at default settings. It takes about a minute and exits non-zero on any failure. Each failure prints the seed, prefs and locks needed to reproduce it.
- `node tests/engine.test.mjs --samples 20` also prints 20 workouts in readable form. Read them as a coach after you change any table; the asserts do not catch every bad pairing.
- There is no single-test runner. To reproduce one case, call `WODsmith.generate(prefs, { locked, rng: mulberry32(seed) })` with the seed, prefs and locks from the failure message. `mulberry32` and the vm loader are at the top of `tests/engine.test.mjs`.
- Open `index.html` directly in a browser to run the app.

## Architecture

`index.html` holds three script blocks in a fixed order. The test loads the first two out of the file by id and runs them in `node:vm`, so keep the ids and the boundary intact.

1. `<script id="wodsmith-data">` holds only tables: `EQUIPMENT`, `MOVEMENTS` (metadata per movement, including patterns, fatigue 0-3 per area, pace, rep range, level gates), `STRUCTURES` (registry of workout structures with formats, movement count, time window, builder key and `rests`), `STIMULI` (durations, round targets, scoring weights, volume caps per stimulus), `DIFFICULTY` and `ROUNDING`.
2. `<script id="wodsmith-engine">` is pure functions with no DOM access, exposed as `globalThis.WODsmith`. `generate(prefs, { locked, rng })` returns `{ ok: true, workout }` or `{ ok: false, reason }` and never throws. It filters the movement pool, builds candidate (structure, movements) pairs, sizes amounts through `BUILDERS[structure.build]`, rejects implausible ones through `ESTIMATES` and `CHECKS` (keyed by `scheme.kind`), scores compatibility, and picks at random among the top-scoring few. `describe(workout)` produces the display text.
3. The last, plain `<script>` is the UI. It only calls `WODsmith.generate` and `WODsmith.describe` and renders.

Rules for changing the engine:
- Express format and stimulus behaviour as table fields (`STIMULI`, `STRUCTURES`, `DIFFICULTY`), not as `if` branches on stimulus or format names. A new scheme kind needs one entry each in `BUILDERS` (when it has its own builder), `ESTIMATES`, `CHECKS` and `HEADINGS`.
- `rng` is injected; never call `Math.random` inside the engine, or the seeded tests stop reproducing.
- Never surface internal numbers in the UI: seconds per movement, scores, weights or disclaimers. The test asserts this on the `describe()` output.
- [PROGRAMMING.md](PROGRAMMING.md) separates established CrossFit principles from the engine's own assumptions (pace, fatigue scores, caps, rounding). Update it when you change a rule or a number.

## Scope

The MVP is the generator only. Do not add accounts, logging, history, timers, benchmark libraries, weight recommendations, persistence or AI integrations without explicit approval.

`.github/copilot-instructions.md` carries a short version of this guidance for Copilot code review, which does not read `AGENTS.md`; keep the two in step.
