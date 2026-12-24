# V12 execution state

Read this first after any interruption. It says where the work stands and what to do next.

| | |
|---|---|
| Branch | `claude/blissful-archimedes-oy4g94` (commit and push here only; no pull request, no merge into main, no force push) |
| Current milestone | V12.0 beta 1, the rival that plans and remembers |
| Source of the game | `src/`, joined in the order of `src/order.json` (see `docs/ARCHITECTURE.md`); `node tools/current-file.mjs` prints the joined file and its version |
| Last verified game | V11.5 (`(V11.5) australia-game-with-ai.tsx` and `release/australia-game.html`); V11.0 is kept unchanged (md5 `55c3c595f7ef114d64f6f92e09aab65b`) |
| Last verified commit | the commit "V11.5: Contested Australia as an optional trial" (all checks of `npm test` passed on its content, see `V12_TEST_RESULTS.md`); before it `54d0f6f0`, V11.4 |

## The brief in short

Carry out the whole Transformational roadmap of `V12.0_MASTER_PLAN.md` (section E for scope and order, section C for requirements and acceptance tests) in nine milestones: V11.1, V11.2, V11.3, V11.4, V11.5, V12.0 beta 1 (rival), beta 2 (Atlas), beta 3 (Co-Pilot), V12.0. The Atlas concept in `V12.0_UI_CONCEPTS.html` is the chosen interface for desktop and phone and is kept as it looks and works there; `docs/atlas/reference/` holds the captures to compare with. Contested rules are an optional trial and Classic stays selectable. Old saves finish under their own rules (`rulesVersion`). One offline single-file build, no workers, no outside services. No milestone needs approval; each verified one is committed and pushed.

## Milestones

| # | Milestone | State |
|---|---|---|
| 1 | V11.1 Correctness | done, all checks passed (see `V12_TEST_RESULTS.md`) |
| 2 | V11.2 Architecture | done, all checks passed |
| 3 | V11.3 One rulebook | done, all checks passed |
| 4 | V11.4 Foresight | done, all checks passed; one criterion is open: "Ask" answered 67.5% of new questions in full (87.5% at least in part) instead of 80% |
| 5 | V11.5 Contested Australia | done, all checks passed; two criteria are open: the contested rules meet five of the six measures of P5 (something other than a challenge or a trip is the best move in 18.5% of positions instead of 20%), so they stay an optional trial with Classic preselected; the forecast scores 0.107 instead of 0.10 on stored live matches of V11.4 |
| 6 | V12.0 beta 1, Rival | in progress: the new rival is in the game (interim commit). Import blocks, load order, types, action types, styles, unit tests, all recorded matches of older rules and the 12 old saves pass on this content. Two of its numbers are still being tuned (matches for points; how strongly Hard answers to your position), then the evaluation on fresh seeds is finished, and self-tests, all mounted tests, pictures and the release follow |
| 7 | V12.0 beta 2, Atlas | in progress: the development is complete and in the repository (interim commit). On this content all 47 files of mounted tests, 199 unit tests, the self-tests, the recorded matches, the 12 old saves and the five browser checks passed. What is left: the final numbers of beta 1 (they touch the same files), a last look at the pictures, the release |
| 8 | V12.0 beta 3, Co-Pilot | not started |
| 9 | V12.0, final integration | not started |

## Exact next step

V12.0 beta 1 (plan section P8 and the first half of P9) waits only for its last numbers. What it does is described in `V12_IMPLEMENTATION_LOG.md`.

1. The four characters as rivals are not equally strong yet: with the rival's own mind in both seats the richest has 1.26 to 1.28 times the cash of the poorest (at most 1.25 asked), and the Explorer wins about 69% of its matches, the Scientist about 35%. The cause is in the characters' bonuses (`KERNEL_CONTEST_BALANCE`, `src/kernel/terms.ts`), not in their likings: without likings it is the same. Tool: `tools/lab/trial.mjs --sides equal --talents '{...}'`, tuning seeds only (`--from` below 1000000).
2. Matches for points: Medium and Expert answer a change of the player's place in 23 and 24% of the cases instead of 25%. For the Expert the evenings `[0.4, 0.35, 0.25]` answer in 27% with the same strength; Medium is being measured. (`MIND_MINDS`, `src/mind/rival.ts`.)
3. Judge once more on seeds that were never used: levels from 1030000, sense and memory from 1020000, calibrate from 1220000, gate and trial from 1700000.
4. Record the golden set `planning` again if these numbers touch it, run `npm test` as a whole, write the results into `V12_TEST_RESULTS.md`, build the release, commit and push.
5. V12.0 beta 2 is in the repository as an interim state; beta 3 (Co-Pilot) is well under way and follows as the next commits.

## Open defects

They are listed under "Seen and left alone" in `V12_IMPLEMENTATION_LOG.md`.

## Commands

```bash
npm ci
```
```bash
npm test
```
```bash
npm run release
```
```bash
npm run dev
```
