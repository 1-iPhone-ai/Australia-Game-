# Australia-Game-

A browser game about travelling Australia, winning challenges and out-earning a rival in 30 days. It runs entirely in the browser: no external dependencies at run time, no Web Workers, no account. For personal use only.

## Play

Open `release/australia-game.html` with a double-click. It works offline.

The new play screen, the Atlas, is a switch for now: start a match against the rival (or alone) and press "Try the Atlas" on the play page.

## Develop

```bash
npm install
npm run dev
```

The game opens at http://localhost:5173. The source is in `src/`; `docs/ARCHITECTURE.md` explains how it fits together.

```bash
npm test
npm run release
```

`npm test` runs every check. `npm run release` writes the single-file game, `(V11.3) australia-game-with-ai.tsx`, and the one-page build.

## Where to read on

- `CHANGELOG.md`: what changed in each release
- `V12.0_MASTER_PLAN.md`: where the game is going and why; `V12_EXECUTION_STATE.md`: how far that is
- `V12_DECISIONS.md`, `V12_IMPLEMENTATION_LOG.md`, `V12_TEST_RESULTS.md`: decisions, changes and measurements
- `(V…) australia-game-with-ai.tsx`: the earlier releases, each complete in one file
