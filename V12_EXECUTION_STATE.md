# V12 execution state

Read this first after any interruption. It says where the work stands and what to do next.

| | |
|---|---|
| Branch | `claude/blissful-archimedes-oy4g94` (commit and push here only; no pull request, no merge into main, no force push) |
| Current milestone | V11.1, Correctness |
| Current game file | named in one place, `src/current-game.ts`; `node tools/current-file.mjs` prints it |
| Last verified game | V11.0 (`(V11.0) australia-game-with-ai.tsx`, md5 `55c3c595f7ef114d64f6f92e09aab65b`, never edited) |
| Last verified commit | `7f26e6c0` (plan, evidence and concept; the game itself unchanged) |

## The brief in short

Carry out the whole Transformational roadmap of `V12.0_MASTER_PLAN.md` (section E for scope and order, section C for requirements and acceptance tests) in nine milestones: V11.1, V11.2, V11.3, V11.4, V11.5, V12.0 beta 1 (rival), beta 2 (Atlas), beta 3 (Co-Pilot), V12.0. The Atlas concept in `V12.0_UI_CONCEPTS.html` is the chosen interface for desktop and phone and is kept as it looks and works there; `docs/atlas/reference/` holds the captures to compare with. Contested rules are an optional trial and Classic stays selectable. Old saves finish under their own rules (`rulesVersion`). One offline single-file build, no workers, no outside services. No milestone needs approval; each verified one is committed and pushed.

## Milestones

| # | Milestone | State |
|---|---|---|
| 1 | V11.1 Correctness | in progress |
| 2 | V11.2 Architecture | not started |
| 3 | V11.3 One rulebook | not started |
| 4 | V11.4 Foresight | not started |
| 5 | V11.5 Contested Australia | not started |
| 6 | V12.0 beta 1, Rival | not started |
| 7 | V12.0 beta 2, Atlas | not started |
| 8 | V12.0 beta 3, Co-Pilot | not started |
| 9 | V12.0, final integration | not started |

## Exact next step

Record V11.0 golden fingerprints (`node tools/live/golden.mjs --record --file "(V11.0) australia-game-with-ai.tsx"`, done), then make the 15 P1 repairs in `(V11.1) australia-game-with-ai.tsx`, each with a mounted test in `tests/live/`.

## Commands

```bash
npm ci
```
```bash
npx tsc -p tsconfig.json --noEmit
```
```bash
node tools/selftest/parallel.mjs
```
```bash
npm run build
```
