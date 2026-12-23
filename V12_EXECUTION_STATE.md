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
| 5 | V11.5 Contested Australia | in progress, **not verified as a release**: see below for what has run on the newest interim commit; the version already says 11.5.0, the release files are not built yet |
| 6 | V12.0 beta 1, Rival | not started |
| 7 | V12.0 beta 2, Atlas | the Atlas components and their picture check exist (`src/atlas`, `tools/atlas`) |
| 8 | V12.0 beta 3, Co-Pilot | not started |
| 9 | V12.0, final integration | not started |

## Exact next step

V11.5 (plan section P5 and the scheduled part of P7). Classic stays the preselected choice and running matches keep their rules.

Built: stamps 1150 (new one-player matches: balanced characters, three days of weather and events known) and 1200 (the contested trial against one rival); the match keeps its rules in `gameState.matchTerms` and `matchBoard`; the choice at the setup, the setting, the rival's turn, the Atlas, "Ask" and the adviser know the contested rules; one decision per chapter (`src/kernel/decisions.ts`) with options that all change something the rulebook counts; the forecast judges how well somebody plays by the quality of the moves (`src/mind/judge.ts`); lab tools `gate`, `trial`, `balance`, `steady`, `arrows`, `decide`.

The rules of the trial (`CONTEST_AUSTRALIA` in `src/kernel/contest.ts`, `KERNEL_CONTEST_BALANCE` in `src/kernel/terms.ts`) were changed once after their first evaluation (cheaper backing, decision 72) and are being evaluated again on unused seeds. The forecast is fitted for all three rule sets; for today it follows the adviser's own road (`mindToday`), a plan that looks better than the adviser's is believed only a fifth of the way on the contested map (`MIND_BELIEVED`), and in matches for points by the older rules whole days say how well somebody plays (`src/mind/pace.ts`). The page counts regions and winners of contested matches through the rulebook, the mercy rule and the older world systems rest there, the match journal keeps the rules, Find Anything knows what the Atlas cannot open, and `tools/build/loads.mjs` starts the source file as it stands.

Last results on this state: types, imports, styles, action types and loading pass, 101 of 101 unit tests, the new browser check of the first screen (25 controls, 100 to 136 words, classic and contested, desktop and phones). **Not run on it yet:** self-tests, mounted tests, golden matches, old saves, the other browser checks and the release files.

Evaluation on fresh seeds so far (final numbers of the trial): 32,000 matches of candidate C, 60.6% of the moves changed by the rival, 32.3% late lead changes, the leader of day 8 wins 65.7%, 1.21 between the richest and the poorest character; its forecast scores 0.080 on 41,688 positions. The best-move measure, the forecasts of the two older rule sets and the pairing with the adviser are still running.

Still to do, in this order:

1. write the finished evaluation into `V12_TEST_RESULTS.md` (all six criteria of P5 for the three candidates, forecast, arrows, balance of the characters, self-test expectations that changed);
2. record the golden sets `balanced` and `contested` again and look why `rulebook` changes, if it does; `older` must stay identical;
3. `npm run release`, `npm test`, commit.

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
