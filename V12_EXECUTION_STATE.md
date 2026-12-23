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
| 5 | V11.5 Contested Australia | in progress, **not verified as a release**: see below for what has run on the newest interim commit; the version still says 11.4.0 |
| 6 | V12.0 beta 1, Rival | not started |
| 7 | V12.0 beta 2, Atlas | the Atlas components and their picture check exist (`src/atlas`, `tools/atlas`) |
| 8 | V12.0 beta 3, Co-Pilot | not started |
| 9 | V12.0, final integration | not started |

## Exact next step

V11.5 (plan section P5 and the scheduled part of P7). Classic stays the preselected choice and running matches keep their rules.

Built so far: stamps 1150 (new one-player matches: balanced characters, three days of weather and events known) and 1200 (the contested trial against one rival); the match keeps its rules in `gameState.matchTerms` and `matchBoard`; the choice at the setup, the setting, the rival's turn, the Atlas, "Ask" and the adviser know the contested rules; one decision per chapter (`src/kernel/decisions.ts`) with options that all change something the rulebook counts; the forecast judges how well somebody plays by the quality of the moves (`src/mind/judge.ts`); lab tools `gate`, `trial`, `balance`, `steady`, `arrows`, `decide`.

The rules of the trial are final (`CONTEST_AUSTRALIA` in `src/kernel/contest.ts`, `KERNEL_CONTEST_BALANCE` in `src/kernel/terms.ts`) and pass all six measures of P5 on tuning seeds; the runs on evaluation seeds are still to come. The forecast is fitted for all three rule sets; for today it follows the adviser's own road (`mindToday`), and a plan that looks better than the adviser's is believed only a fifth of the way on the contested map (`MIND_BELIEVED`). The page counts regions and winners of contested matches through the rulebook, the mercy rule and the older world systems rest there, the match journal keeps the rules, Find Anything knows what the Atlas cannot open, and `tools/build/loads.mjs` starts the source file as it stands.

Last results on this state: types, imports, styles and loading pass, 3,216 of 3,216 self-tests, 96 of 96 unit tests, the mounted tests a02, a03, a05, a09, a10, a11, k01, r01 and r03 (38 of 38). **Not run on it yet:** the other mounted tests, the golden matches, old saves, the browser checks and the release files.

Still to do, in this order:

1. judge the forecast once on unused seeds (`tools/lab/calibrate.mjs`, ten kinds of players, `--from` 1100000 classic, 1110000 balanced, 1120000 contested) and once on the stored live matches;
2. check the arrows of the contested map against the final numbers (`tools/lab/arrows.mjs`);
3. evaluate the three candidates (`races`, `sites`, `australia`) with at least 2,000 headless matches per character and difficulty on seeds from 1000000 on (`tools/lab/trial.mjs`), and the best-move and step measures (`tools/lab/gate.mjs`) on seeds from 1000000 on; report all six criteria of P5;
4. golden sets for 1150 and 1200 (the set of V11.4 stays at stamp 1130), tests for saves from before 11.5, day-one controls, pictures in the browser;
5. version 11.5.0 with "What's New", results into `V12_TEST_RESULTS.md` (with the list of self-test expectations that changed), `npm run release`, `npm test`, commit.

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
