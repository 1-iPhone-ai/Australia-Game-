# V12 execution state

Read this first after any interruption. It says where the work stands and what to do next.

| | |
|---|---|
| Branch | `claude/blissful-archimedes-oy4g94` (commit and push here only; no pull request, no merge into main, no force push) |
| Current milestone | V12.0, final integration (P17 is built). The three betas are developed on one state of the source and are judged together; interim commits hold it |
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
| 6 | V12.0 beta 1, Rival | in progress: complete and in the repository (interim commit). Its numbers were set again after the planner's repair (beta 3) and hold on tuning seeds: every level at least 8 points harder for all four goals, the characters within 1.14. What is left: one judgement of everything on seeds that were never used, then the records and the release |
| 7 | V12.0 beta 2, Atlas | in progress: complete and in the repository (interim commit). What is left: a last look at some pictures, the records and the release |
| 8 | V12.0 beta 3, Co-Pilot | in progress: hand-overs under a mandate, the safety check, the morning line, what the Co-Pilot knows about you, one authority on the map and the plan's news are in the repository (interim commit). The safety check passed its fifth judgement by others (45 of 48, 93.8%; asked 90%). One criterion is open: "Ask" answered 56 of 100 new practice questions in full (asked 80%); it was widened since and is still to be judged |
| 9 | V12.0, final integration | in progress: the performance budgets (P17) are built and met in the last measurements (one kind of machine, headless Chromium); a last quiet run beside V11.0 is still to come. On the content of this commit 3,216 self-tests, 255 unit tests, 53 files of mounted tests, the recorded matches, the 12 old saves and the browser checks pass |

## Exact next step

1. Beta 1: the levels are settled (`src/mind/rival.ts`). Fit the forecast again to today's rival and characters: `tools/lab/calibrate.mjs --fit` on tuning seeds below 1000000 (750000 to 793000 are used), rows `meeting` and `apart` of `MIND_RACES` and `MIND_LANDS` in `src/mind/forecast.ts`. Then check the sensitivity for points (`sense.mjs --from 9200`) and record the golden set `planning` again.
2. "Ask" (P11, at least 80% of 100 new questions): the final judgement on a frozen version. Two new independent writers, 50 questions each, opened once; an independent judge.
3. Beta 1: judge everything once on seeds that were never used: levels from 1030000, sense and memory from 1020000, calibrate from 1220000, gate and trial from 1700000.
4. Beta 2 and 3: pictures of the new screens on desktop, phone and 320 px; hints and hand-overs once on unseen seeds (both from 1000000).
5. Write the results of all three into `V12_TEST_RESULTS.md`, run `npm test` as a whole, build the release, commit and push.
6. V12.0, final integration: the ending with the turning point and "play on from that day" (P7), a last quiet measurement of P17 beside V11.0 (`tools/speed.cjs`), then the rest of section E.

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
