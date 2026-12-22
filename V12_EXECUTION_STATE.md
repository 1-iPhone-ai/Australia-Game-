# V12 execution state

Read this first after any interruption. It says where the work stands and what to do next.

| | |
|---|---|
| Branch | `claude/blissful-archimedes-oy4g94` (commit and push here only; no pull request, no merge into main, no force push) |
| Current milestone | V11.4, Foresight |
| Source of the game | `src/`, joined in the order of `src/order.json` (see `docs/ARCHITECTURE.md`); `node tools/current-file.mjs` prints the joined file and its version |
| Last verified game | V11.3 (`(V11.3) australia-game-with-ai.tsx` and `release/australia-game.html`); V11.0 is kept unchanged (md5 `55c3c595f7ef114d64f6f92e09aab65b`) |
| Last verified commit | the commit "V11.3: one rulebook for both sides, a journal, and the first match on the Atlas" (find it with `git log --oneline`) |

## The brief in short

Carry out the whole Transformational roadmap of `V12.0_MASTER_PLAN.md` (section E for scope and order, section C for requirements and acceptance tests) in nine milestones: V11.1, V11.2, V11.3, V11.4, V11.5, V12.0 beta 1 (rival), beta 2 (Atlas), beta 3 (Co-Pilot), V12.0. The Atlas concept in `V12.0_UI_CONCEPTS.html` is the chosen interface for desktop and phone and is kept as it looks and works there; `docs/atlas/reference/` holds the captures to compare with. Contested rules are an optional trial and Classic stays selectable. Old saves finish under their own rules (`rulesVersion`). One offline single-file build, no workers, no outside services. No milestone needs approval; each verified one is committed and pushed.

## Milestones

| # | Milestone | State |
|---|---|---|
| 1 | V11.1 Correctness | done, all checks passed (see `V12_TEST_RESULTS.md`) |
| 2 | V11.2 Architecture | done, all checks passed |
| 3 | V11.3 One rulebook | done, all checks passed |
| 4 | V11.4 Foresight | in progress |
| 5 | V11.5 Contested Australia | three sets of rules are in `src/kernel/contest.ts`, switched off; numbers pre-tuned, gate not run yet |
| 6 | V12.0 beta 1, Rival | not started |
| 7 | V12.0 beta 2, Atlas | the Atlas components and their picture check exist (`src/atlas`, `tools/atlas`) |
| 8 | V12.0 beta 3, Co-Pilot | not started |
| 9 | V12.0, final integration | not started |

## Exact next step

V11.4 (plan sections P4 and the first half of P11):

1. one forecast in `src/mind/forecast.ts`: the rest of the match played once on averages by both sides, scaled by what each kind of player really makes (learned while the match goes on), with a chance, a range and an expected finish; it draws no die and reads nothing the player cannot see;
2. the same numbers everywhere: summary, plan with the days ahead, five-day outlook, comparison of plans, "what if", "why", and the older screens that show a chance to win today;
3. Ask, first half: about twelve kinds of questions, names with typing errors, follow-ups, no dead ends;
4. calibration on fresh matches (Brier score 0.10 or lower), new recommendation against the old card on 200 new seeds per character, chance falls after good advice that worked in fewer than 1% of cases, hidden-information swaps;
5. `npm test`, records, `npm run release`, commit.

Then V11.5 (contested rules).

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
