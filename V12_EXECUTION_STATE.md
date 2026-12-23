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
| 5 | V11.5 Contested Australia | in progress, **not verified**: the interim commits on this branch compile and pass the unit tests (but for the one named below), and self-tests, mounted tests, golden matches and browser checks have not been run on them and the version still says 11.4.0 |
| 6 | V12.0 beta 1, Rival | not started |
| 7 | V12.0 beta 2, Atlas | the Atlas components and their picture check exist (`src/atlas`, `tools/atlas`) |
| 8 | V12.0 beta 3, Co-Pilot | not started |
| 9 | V12.0, final integration | not started |

## Exact next step

V11.5 (plan section P5 and the scheduled part of P7). Classic stays the preselected choice and running matches keep their rules.

Built so far: stamps 1150 (new one-player matches: balanced characters, three days of weather and events known) and 1200 (the contested trial against one rival); the match keeps its rules in `gameState.matchTerms` and `matchBoard`; the choice at the setup, the setting, the rival's turn, the Atlas, "Ask" and the adviser know the contested rules; one decision per chapter (`src/kernel/decisions.ts`) with options that all change something the rulebook counts; the forecast judges how well somebody plays by the quality of the moves (`src/mind/judge.ts`); lab tools `gate`, `trial`, `balance`, `steady`, `arrows`, `decide`.

Done since the first interim commit: the planner for contested maps is clearly stronger (it counts early cash for more and stays longer in a region), new numbers for the contested rules and characters (a third instead of half of all influence fades, a region costs one night's income to back), the forecast counts the map as it stands tonight and has a day's plan of its own for each side, the old content system is off in contested matches, its world events are announced ahead in matches since 1150, "Ask" answers questions about the decisions, the Co-Pilot plays the adviser's moves in contested matches, and `tests/unit/contested-rules.test.mjs` covers the decisions.

**Known open point of this interim state:** the contested part of the forecast is still fitted to the older numbers, so one unit test fails ("after a recommended move that works, the shown chance hardly ever falls (australia)").

Still to do, in this order:

1. the measure "the best action is something other than a challenge or a trip" stands at 20.8% ±2.0 on tuning seeds (gate: 20%): find numbers that pass with a margin, then repeat the other measures (`trial.mjs`, `gate.mjs`, `decide.mjs`, all with `--from` below 1000000);
2. fit the forecast again for contested matches and for regions under all rules (`tools/lab/calibrate.mjs --fit`), check it with `steady.mjs`, then judge it once on unused seeds (`--from` 1100000 classic, 1110000 balanced, 1120000 contested);
3. predictions of the old chooser are not shown in contested matches;
4. tests for saves from before 11.5, mounted tests of a contested match (with the Co-Pilot), new golden sets for 1150 and 1200 (the set of V11.4 stays at stamp 1130), the self-test expectations that count settings and cards;
5. evaluation of the three candidates (`races`, `sites`, `australia`) with at least 2,000 headless matches per character and difficulty on seeds from 1000000 on (`tools/lab/trial.mjs`), all six criteria of P5; if none passes, the trial stays optional and the plan's fallback applies;
6. pictures in the browser, version 11.5.0, records, `npm run release`, `npm test`, commit.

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
