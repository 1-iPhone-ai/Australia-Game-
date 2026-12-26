# Australia-Game-

A browser game about travelling Australia, winning challenges and out-earning a rival in 30 days. It runs entirely in the browser: no external dependencies at run time, no Web Workers, no account. For personal use only.

## Play

Open `release/australia-game.html` with a double-click. It works offline, on a computer, a tablet and a phone.

The game is played on a map, the Atlas. The old play page is still there until V12.1: Settings, "The Atlas". Team matches and a few older kinds of match open on it by themselves.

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

`npm test` runs every check. `npm run release` writes the single-file game, `(V12.0) australia-game-with-ai.tsx`, and the one-page build.

## Where to read on

- `V12.0_RELEASE_REPORT.md`: what V12.0 reached, what it missed, and what should come next
- `CHANGELOG.md`: what changed in each release
- `V12.0_MASTER_PLAN.md`: where the game is going and why; `V12_EXECUTION_STATE.md`: how far that is
- `V12_DECISIONS.md`, `V12_IMPLEMENTATION_LOG.md`, `V12_TEST_RESULTS.md`: decisions, changes and measurements
- `(V…) australia-game-with-ai.tsx`: the earlier releases, each complete in one file
