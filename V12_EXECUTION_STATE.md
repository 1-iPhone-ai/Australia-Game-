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
| 6 | V12.0 beta 1, Rival | in progress: the look-ahead planner, the memory of habits and the campaigns exist as measured prototypes outside the repository; nothing of it is in the game yet |
| 7 | V12.0 beta 2, Atlas | the Atlas components and their picture check exist (`src/atlas`, `tools/atlas`) |
| 8 | V12.0 beta 3, Co-Pilot | not started |
| 9 | V12.0, final integration | not started |

## Exact next step

V12.0 beta 1 (plan section P8 and the first half of P9).

1. New rules stamps for new matches (contested and the others), so that running matches keep the rival they started with.
2. Planner: every sensible first move is carried out on averages, both sides play on for up to three evenings like steady players, and the evenings are valued. In the prototype it wins 79% ±4 of contested matches for money against today's Expert (tuning seeds), 66% for net worth, 78% for regions; for points it needs cash to count for less. Under the Classic rules the season-tour planner (`src/mind/tour.ts`) stays the strongest.
3. Memory: the rival sees only your trips. It recognises a habit (along the coast, back home, after me) and expects your next trips there; the prototype gains 13 points ±6 against a player who follows the coast and nothing against one without a habit.
4. A campaign per season, liked differently by each character, that bends the judgement a little and is let go when another is clearly better.
5. Levels: Easy beatable by beginners (players who put nothing into the map won 0 of 144 contested matches, Easy included), each step at least 8 points harder for the same player, Medium to Expert 15 to 25 points.
6. The adviser gets the same planner; forecast and arrows are fitted again; the rival's words come only from what it stored.
7. The whole P5 gate and the balance of the characters are measured again with the new rival on unused seeds; if no set of rules passes all six measures by V12.0, the plan's fallback (candidate A) applies.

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
