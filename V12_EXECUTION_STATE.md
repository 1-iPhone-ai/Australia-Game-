# V12 execution state

Read this first after any interruption. It says where the work stands and what to do next.

| | |
|---|---|
| Branch | `claude/blissful-archimedes-oy4g94` (commit and push here only; no pull request, no merge into main, no force push) |
| Current milestone | V11.3, One rulebook |
| Source of the game | `src/`, joined in the order of `src/order.json` (see `docs/ARCHITECTURE.md`); `node tools/current-file.mjs` prints the joined file and its version |
| Last verified game | V11.2 (`(V11.2) australia-game-with-ai.tsx` and `release/australia-game.html`); V11.0 is kept unchanged (md5 `55c3c595f7ef114d64f6f92e09aab65b`) |
| Last verified commit | the commit "V11.2: the same game from modular source, lighter and offline" (find it with `git log --oneline`) |

## The brief in short

Carry out the whole Transformational roadmap of `V12.0_MASTER_PLAN.md` (section E for scope and order, section C for requirements and acceptance tests) in nine milestones: V11.1, V11.2, V11.3, V11.4, V11.5, V12.0 beta 1 (rival), beta 2 (Atlas), beta 3 (Co-Pilot), V12.0. The Atlas concept in `V12.0_UI_CONCEPTS.html` is the chosen interface for desktop and phone and is kept as it looks and works there; `docs/atlas/reference/` holds the captures to compare with. Contested rules are an optional trial and Classic stays selectable. Old saves finish under their own rules (`rulesVersion`). One offline single-file build, no workers, no outside services. No milestone needs approval; each verified one is committed and pushed.

## Milestones

| # | Milestone | State |
|---|---|---|
| 1 | V11.1 Correctness | done, all checks passed (see `V12_TEST_RESULTS.md`) |
| 2 | V11.2 Architecture | done, all checks passed |
| 3 | V11.3 One rulebook | in progress and committed as it stands: new one-player matches play every move of both sides through `src/kernel`, keep a journal, and can be played on the Atlas; measurements, unit tests, records and the release files are still missing |
| 4 | V11.4 Foresight | not started |
| 5 | V11.5 Contested Australia | rules drafted and pre-tuned in `drafts/kernel` |
| 6 | V12.0 beta 1, Rival | not started |
| 7 | V12.0 beta 2, Atlas | the Atlas components and their picture check exist (`src/atlas`, `tools/atlas`) |
| 8 | V12.0 beta 3, Co-Pilot | not started |
| 9 | V12.0, final integration | not started |

## Exact next step

V11.3 (the source is ahead of the built files, which are still V11.2):

1. unit tests in `tests/unit` for the rulebook, the journal and the Atlas texts; the picture, keyboard and offline checks as a group of `npm test`;
2. autopilot against the same choices by hand (60 seeds per character, within five points), Co-Pilot and scenario matches on the new rules, loading a save file in the middle of a match;
3. `npm test`, `npm run release`, then the records, the changelog, README and `docs/ARCHITECTURE.md`; remove `drafts/` (its lab tools move to `tools/lab`).

What works already is checked by `tests/live/a0*.test.mjs` (the Atlas), `tests/live/r*.test.mjs`, and `tools/live/golden.mjs` with its two sets: `older` (rules before the shared rulebook, must stay identical to V11.1) and `rulebook`.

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
