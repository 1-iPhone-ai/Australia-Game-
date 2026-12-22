# V12 implementation log

Newest milestone last. Each entry says what changed, where, and how it was checked. Measurements are in `V12_TEST_RESULTS.md`; choices and their reasons are in `V12_DECISIONS.md`.

## V11.1, Correctness

**Groundwork**

- The repository's development page, production build, type check and all three self-test tools loaded `(V9.9) australia-game-with-ai.tsx`, a byte-for-byte copy of V10.1. None of them had been testing V11.0. `src/current-game.ts` now names the current game file and `tools/current-file.mjs` reads it, so every tool follows one line.
- `tools/selftest/parallel.mjs` runs the same 78 suites, five extra suites and full release check as `node-run.mjs`, split over four processes. Its 3,216 rows are identical to the single-process run.
- `tools/live/` mounts the real game component in Node (jsdom, a development dependency only) and drives it through its own handlers and buttons. The hooks it needs are added while the test bundle is built, so the shipped file contains none.
- `docs/atlas/reference/` holds 28 captures of the Atlas concept's game area at six sizes, made by `tools/atlas/capture-concept.cjs` before any interface work. Overpass (SIL Open Font License 1.1) is stored in `assets/fonts/`.
