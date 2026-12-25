# V12 execution state

Read this first after any interruption. It says where the work stands and what to do next.

| | |
|---|---|
| Branch | `claude/blissful-archimedes-oy4g94` (commit and push here only; no pull request, no merge into main, no force push) |
| Current milestone | V12.0, final integration (everything is built). The three betas are developed on one state of the source and are judged together; interim commits hold it |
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
| 6 | V12.0 beta 1, Rival | in progress: complete and in the repository (interim commit). Classic matches for regions have a planner of their own now, for the rival and for the adviser. On tuning seeds every level is at least 8 points harder for all four goals, Classic and contested, with the early end that real Classic matches have. What is left: the judgement of everything on seeds that were never used, then the records and the release |
| 7 | V12.0 beta 2, Atlas | in progress: complete and in the repository (interim commit). The screens were looked through again on desktop, phone and tablet, and six faults were repaired (see the log). What is left: the records and the release |
| 8 | V12.0 beta 3, Co-Pilot | in progress: complete and in the repository (interim commit). The safety check passed its fifth judgement by others (45 of 48, 93.8%; asked 90%). One criterion is not met yet: "Ask" was judged on 100 new questions of two writers by an independent judge: 62 answered in full, 92 at least in part (asked: 80 in full). These questions are practice material now; it is repaired and judged once more on new ones |
| 9 | V12.0, final integration | in progress: the end of a match tells the day it turned and what the choices cost, and any morning of it can be played on from. The performance budgets (P17) are built and met in the last measurements (one kind of machine, headless Chromium); a last quiet run beside V11.0 is still to come. On the content of this commit 3,216 self-tests, 277 unit tests, 54 files of mounted tests, the recorded matches, the 12 old saves and the eight browser checks pass |

## Exact next step

1. Judge everything once on seeds that were never used, on a frozen copy of this commit: levels from 1030000 (contested) and 1040000 (Classic), sense, seat and memory from 1020000, calibrate from 1220000 (contested) and 1230000 (Classic), gate and trial from 1700000, hints, guard, pilot and steady from 1000000, arrows from 1050000 (`tools/lab/*.mjs`, options at the head of each file). What fails is changed on tuning seeds (below 1000000) and judged again on others.
2. "Ask" (P11, at least 80% of 100 new questions): the judgement on the frozen copy gave 62 in full. Repair what those questions showed (more answers about the thing that was named, a plan for a named wish, a purchase that is a few dollars away, a sure win at a named site), then judge once more with new situations, new writers and a new judge. Nothing of this touches the rival or the adviser, so the results of step 1 stay valid.
3. P17 once more on a quiet machine beside V11.0 (`tools/speed.cjs`): both modes, contested, the normal pace, four times slower, the save on day 29 for other seeds.
4. Write the results of the three betas and of the final integration into `V12_TEST_RESULTS.md`, set `BUILD_STAGE` to an empty text, run `npm test` as a whole, build the release, commit and push.
5. The final report: every criterion of section E as PASS, FAIL or UNVERIFIED, V11.0 beside V12.0, what is unresolved, a recommendation for V12.1.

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
