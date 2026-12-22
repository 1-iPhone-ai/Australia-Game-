# V12 execution state

Read this first after any interruption. It says where the work stands and what to do next.

| | |
|---|---|
| Branch | `claude/blissful-archimedes-oy4g94` (commit and push here only; no pull request, no merge into main, no force push) |
| Current milestone | V11.2, Architecture |
| Current game file | named in one place, `src/current-game.ts`; `node tools/current-file.mjs` prints it |
| Last verified game | V11.1 (`(V11.1) australia-game-with-ai.tsx`); V11.0 is kept unchanged (md5 `55c3c595f7ef114d64f6f92e09aab65b`) |
| Last verified commit | the commit "V11.1: every message and button does what it says" (find it with `git log --oneline`) |

## The brief in short

Carry out the whole Transformational roadmap of `V12.0_MASTER_PLAN.md` (section E for scope and order, section C for requirements and acceptance tests) in nine milestones: V11.1, V11.2, V11.3, V11.4, V11.5, V12.0 beta 1 (rival), beta 2 (Atlas), beta 3 (Co-Pilot), V12.0. The Atlas concept in `V12.0_UI_CONCEPTS.html` is the chosen interface for desktop and phone and is kept as it looks and works there; `docs/atlas/reference/` holds the captures to compare with. Contested rules are an optional trial and Classic stays selectable. Old saves finish under their own rules (`rulesVersion`). One offline single-file build, no workers, no outside services. No milestone needs approval; each verified one is committed and pushed.

## Milestones

| # | Milestone | State |
|---|---|---|
| 1 | V11.1 Correctness | done, all checks passed (see `V12_TEST_RESULTS.md`) |
| 2 | V11.2 Architecture | tools finished and tried in `drafts/build` and `drafts/overlay`; not applied yet |
| 3 | V11.3 One rulebook | the rulebook, journal and sentences are finished in `drafts/kernel`; not connected to the game yet |
| 4 | V11.4 Foresight | not started |
| 5 | V11.5 Contested Australia | rules drafted and pre-tuned in `drafts/kernel` |
| 6 | V12.0 beta 1, Rival | not started |
| 7 | V12.0 beta 2, Atlas | the Atlas components and their picture check exist (`src/atlas`, `tools/atlas`) |
| 8 | V12.0 beta 3, Co-Pilot | not started |
| 9 | V12.0, final integration | not started |

## Exact next step

V11.2: split `(V11.1) australia-game-with-ai.tsx` with `drafts/build/once/split.mjs` (after the small edits in `drafts/build/precut.edits.mjs`), move `drafts/build` to `tools/build` and `drafts/overlay` to the root, install the style compiler as a development dependency, then repeat every check on the joined text. The game must play exactly as V11.1.

## Open defects

They are listed under "Seen and left alone" in `V12_IMPLEMENTATION_LOG.md`.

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
