# V12 execution state

Read this first after any interruption. It says where the work stands and what to do next.

| | |
|---|---|
| Branch | `claude/blissful-archimedes-oy4g94` (commit and push here only; no pull request, no merge into main, no force push) |
| Current milestone | V11.5, Contested Australia |
| Source of the game | `src/`, joined in the order of `src/order.json` (see `docs/ARCHITECTURE.md`); `node tools/current-file.mjs` prints the joined file and its version |
| Last verified game | V11.4 (`(V11.4) australia-game-with-ai.tsx` and `release/australia-game.html`); V11.0 is kept unchanged (md5 `55c3c595f7ef114d64f6f92e09aab65b`) |
| Last verified commit | `54d0f6f0`, "V11.4: forecast fitted to the real rival, records, release files" (all eleven checks of `npm test` passed on it) |

## The brief in short

Carry out the whole Transformational roadmap of `V12.0_MASTER_PLAN.md` (section E for scope and order, section C for requirements and acceptance tests) in nine milestones: V11.1, V11.2, V11.3, V11.4, V11.5, V12.0 beta 1 (rival), beta 2 (Atlas), beta 3 (Co-Pilot), V12.0. The Atlas concept in `V12.0_UI_CONCEPTS.html` is the chosen interface for desktop and phone and is kept as it looks and works there; `docs/atlas/reference/` holds the captures to compare with. Contested rules are an optional trial and Classic stays selectable. Old saves finish under their own rules (`rulesVersion`). One offline single-file build, no workers, no outside services. No milestone needs approval; each verified one is committed and pushed.

## Milestones

| # | Milestone | State |
|---|---|---|
| 1 | V11.1 Correctness | done, all checks passed (see `V12_TEST_RESULTS.md`) |
| 2 | V11.2 Architecture | done, all checks passed |
| 3 | V11.3 One rulebook | done, all checks passed |
| 4 | V11.4 Foresight | done, all checks passed; one criterion is open: "Ask" answered 67.5% of new questions in full (87.5% at least in part) instead of 80% |
| 5 | V11.5 Contested Australia | in progress: three sets of rules in `src/kernel/contest.ts`, balanced characters and the measuring tools exist; the live side is being built |
| 6 | V12.0 beta 1, Rival | not started |
| 7 | V12.0 beta 2, Atlas | the Atlas components and their picture check exist (`src/atlas`, `tools/atlas`) |
| 8 | V12.0 beta 3, Co-Pilot | not started |
| 9 | V12.0, final integration | not started |

## Exact next step

V11.5 (plan section P5 and the scheduled part of P7). Classic stays the preselected choice and running matches keep their rules.

1. stamps: 1150 for a new one-player match (balanced characters, three days of weather and events known in advance), 1200 for the contested trial against one rival; the match keeps the whole set of contested rules it started with;
2. the live side: reading and writing the contested state, the rival's turn under the new rules, the choice at the setup, the Atlas (influence, backing, businesses, star region, forecast), the adviser and the forecast for these rules;
3. new dilemmas whose options all change something real;
4. evaluation: each of the three candidates (`races`, `sites`, `australia`) with at least 2,000 headless matches per character and difficulty on seeds that were not used for tuning (`--from 1000000` and above), and all six criteria of P5; if none passes, the trial stays optional and the plan's fallback applies;
5. `npm test`, records, `npm run release`, commit.

Then V12.0 beta 1 (the rival, plan section P8 and the first half of P9).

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
