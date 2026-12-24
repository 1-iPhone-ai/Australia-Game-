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
| 7 | V12.0 beta 2, Atlas | the Atlas components and their picture check exist (`src/atlas`, `tools/atlas`) |
| 8 | V12.0 beta 3, Co-Pilot | not started |
| 9 | V12.0, final integration | not started |

## Exact next step

V12.0 beta 1 (plan section P8 and the first half of P9). What it does is described in `V12_IMPLEMENTATION_LOG.md`.

1. Set the last numbers in `MIND_MINDS` (`src/mind/rival.ts`): matches for points need larger steps between the levels (6, 14 and 7 points measured, 8 asked), and Hard should answer to the player's position in at least 25% of the cases (24% measured) with the same strength. Tools: `tools/lab/levels.mjs --set australia --goal challenges`, `tools/lab/sense.mjs`; tuning seeds only (`--from` below 1000000).
2. Judge again on seeds that were never used: levels for points, money and net worth from 1010000, sense from 1010000, `tools/lab/trial.mjs` and `gate.mjs` from 1300000 (all six measures of P5 with the new rival). If no set of rules passes all six by V12.0, the plan's fallback (candidate A) applies.
3. Record the new golden set: `node tools/live/golden.mjs --set planning --record` (until then the check "golden" stops at this set).
4. Run `npm test` as a whole, write the results into `V12_TEST_RESULTS.md` and the decisions from 77 on into `V12_DECISIONS.md`, build the release, commit and push.
5. Then V12.0 beta 2 (Atlas for the whole game: setup, settings, everyday windows, first match, Grand Tour, scenarios, optional systems). Its work began in parallel and follows as the next commits.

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
