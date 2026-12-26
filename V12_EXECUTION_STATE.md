# V12 execution state

Read this first after any interruption. It says where the work stands and what to do next.

| | |
|---|---|
| Branch | `claude/blissful-archimedes-oy4g94` (commit and push here only; no pull request, no merge into main, no force push) |
| Current milestone | none: V12.0 is delivered, all nine milestones are done. `V12.0_RELEASE_REPORT.md` says what was reached and what was not |
| Source of the game | `src/`, joined in the order of `src/order.json` (see `docs/ARCHITECTURE.md`); `node tools/current-file.mjs` prints the joined file and its version |
| Last verified game | V12.0 (`(V12.0) australia-game-with-ai.tsx` and `release/australia-game.html`); V11.0 is kept unchanged (md5 `55c3c595f7ef114d64f6f92e09aab65b`) |
| Last verified commit | the commit "V12.0: a rival that plans, on the Atlas" (all checks of `npm test` passed on its content, see `V12_TEST_RESULTS.md`); before it `6a224a2a`, V11.5. The commits between them hold unfinished states of V12.0 |

## The brief in short

Carry out the whole Transformational roadmap of `V12.0_MASTER_PLAN.md` (section E for scope and order, section C for requirements and acceptance tests) in nine milestones: V11.1, V11.2, V11.3, V11.4, V11.5, V12.0 beta 1 (rival), beta 2 (Atlas), beta 3 (Co-Pilot), V12.0. The Atlas concept in `V12.0_UI_CONCEPTS.html` is the chosen interface for desktop and phone and is kept as it looks and works there; `docs/atlas/reference/` holds the captures to compare with. Contested rules are an optional trial and Classic stays selectable. Old saves finish under their own rules (`rulesVersion`). One offline single-file build, no workers, no outside services. No milestone needs approval; each verified one is committed and pushed.

## Milestones

| # | Milestone | State |
|---|---|---|
| 1 | V11.1 Correctness | done, all checks passed (see `V12_TEST_RESULTS.md`) |
| 2 | V11.2 Architecture | done, all checks passed |
| 3 | V11.3 One rulebook | done, all checks passed |
| 4 | V11.4 Foresight | done, all checks passed |
| 5 | V11.5 Contested Australia | done, all checks passed. The measure of P5 it missed holds since V12.0; the contested rules stay an optional trial with Classic preselected |
| 6 | V12.0 beta 1, Rival | done, every criterion met on seeds that were never used for tuning |
| 7 | V12.0 beta 2, Atlas | done. The older play page, which stays through V12.0 as scheduled, still breaks the limits for button looks, text sizes and colours (P15); in contested matches and in Classic ones for regions the limit of eight messages a day holds on average only. Physical devices and a real screen reader: unverified |
| 8 | V12.0 beta 3, Co-Pilot | done. One criterion is **missed**: "Ask" answered 62 of 100 new questions in full, and 28 of 40 after the repairs; 80% were asked |
| 9 | V12.0, final integration | done: the budgets of P17 are met on one kind of machine with headless Chromium, all checks of `npm test` pass on the delivered content |

## Exact next step

Nothing of the brief is left to build. What should come next is in the last section of `V12.0_RELEASE_REPORT.md`:

1. Let people play, on real phones as well. 65 decisions in `V12_DECISIONS.md` wait for it, and their questions are the material "Ask" needs.
2. V12.1: give team matches and the four rule families only the older page can show a place on the map, or drop them; then take the older play page away (P6 follows on the shared rulebook).

## Open defects

They are listed under "What is open" in `V12.0_RELEASE_REPORT.md` and under "Seen and left alone" in `V12_IMPLEMENTATION_LOG.md`.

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

The long simulations are not part of `npm test`; their commands, seeds and sample sizes stand beside each number in `V12_TEST_RESULTS.md`. Seeds below 1,000,000 are for tuning. Seeds from 1,000,000 on are for judging, each range once; the used ones are named there, so take fresh ones above 1,950,000.
