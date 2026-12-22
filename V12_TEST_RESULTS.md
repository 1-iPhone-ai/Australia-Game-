# V12 test results

Environment for every result unless a line says otherwise: Linux container, 4 cores, 15 GB memory, Node 22.24.0, npm 10.9.9, Chromium from Playwright. No physical phone or tablet was used; phone and tablet results are browser emulation.

## Baseline: V11.0, measured through the corrected entry point

| Check | Command | Result |
|---|---|---|
| Type check, strict | `npx tsc -p tsconfig.json --noEmit` | 0 errors (61 s) |
| Self-tests | `node tools/selftest/parallel.mjs` | 3,216 of 3,216 passed, 78 suites plus 5 extra (87 s; 145 s as one process, same rows) |
| Release check, full | part of the same command | 158 of 158 passed, status READY_WITH_WARNINGS |
| Production build | `npm run build` | succeeds, one warning about chunk size |

## V11.1

Game file `(V11.1) australia-game-with-ai.tsx`, new matches stamped 1110.

| Check | Command | Result |
|---|---|---|
| Type check, strict | `node tools/typecheck-copy.mjs "$PWD/(V11.1) australia-game-with-ai.tsx"` | 0 errors |
| Self-tests | `node tools/selftest/parallel.mjs --jobs 3` | 3,216 of 3,216 passed, no suite error |
| Release check, full | part of the same command | 158 of 158 passed, status READY_WITH_WARNINGS |
| Action types | `node tools/check-action-types.mjs` | every type sent is handled; an unknown one does not compile (V11.0: 23 mismatches) |
| Production build | `npm run build` | succeeds |
| Page in Chromium | built page at 1360 and 390 px in Explorer, Nation and Full | no page error, no sideways scrolling, layout intact after the removals |
| Mounted repair tests | `npm run test:live` | 93 of 93 passed in `r01` to `r17` |
| The same tests against V11.0 | `GAME_FILE="$PWD/(V11.0) australia-game-with-ai.tsx"` | 84 fail, 2 pass (one part of row 4, and the guard that the Lab still opens the three developer tools) and one test of `r16` does not finish; `r14` fails as well |

**The 1,000-action check.** Random but legal presses in the mounted game. After each press every message is read as a claim about cash, goods, place and wins and is compared with the state before and after.

| Mode | Actions | Messages of the rival | Disagreements | Texts with an amount that nobody had classified |
|---|---:|---:|---:|---:|
| Explorer | 346 | 83 | 0 | 0 |
| Nation | 344 | 185 | 0 | 0 |
| Full | 347 | 218 | 0 | 0 |
| Co-Pilot in control | 111 | not read | 0 | 0 |
| **Together** | **1,148** | **486** | **0** | **0** |

The same check on V11.0 (Full, 150 actions) finds 6 disagreements and 2 unclassified texts, so it does catch the old defects.

**Golden matches, V11.1 against V11.0** (`node tools/live/golden.mjs --against "(V11.0) australia-game-with-ai.tsx"`, 14 whole matches, one fingerprint per state key and day). Cash, places, goods, levels, weather, prices, dice rolled and every move of the rival are identical in all 14. What differs, and why:

| Difference | Matches | Reason |
|---|---|---|
| `backgroundAI` holds the rival's name instead of "ai" | 10 | The background reading named the rival "ai" in its sentences (row 14). |
| `economicGeographyState`, `householdEconomy(State)`, `publicFinance(State)`, `stateCapacity(State)` | the 6 with national systems | Four switched-off crises no longer count as active (row 7). |
| `worldReaction`, `livingRegions` from day 7 | commodity | One "bottleneck" event that came from the false reading no longer appears (row 7). |
| the rival's used actions, tiredness and reopened challenges on the last day | idle, regions | A match that ends early now books its last night (additional repair). |
| number inside the id of a challenge record | hard, export | Two warning messages more, so later ids are higher. |
| message texts | hard, team, spectator, export | Two new warnings; two team plan messages reworded. |

`tests/golden/golden.json` was recorded again from V11.1 after this comparison.

**Changed self-test expectations.** None was loosened.

| Test | Change | Why |
|---|---|---|
| `v_game_version`, `em34_version_bumped`, `v97cs36_version_unchanged`, `v99fx_01_version`, `v100fx_01_version`, `v101fx_01_version`, `v110fa_01_version` | expected version 11.1.0 | new version |
| `v110fa_05_v101_save_loads`, `v116so_38_rules_stamp` | expected rules stamp 1110 for new matches | new stamp; older saves keep theirs |
| `v116so_34_whats_new` | reads the V11.1 list | What's New shows the current version |
| `v113sl_19` | 20 to 21 settings without effect, 21 to 22 hidden ones | the empty message lane is gone, so the setting that switched it does nothing |
| `v113sl_20` | 44 to 45, 55 to 56 settings that only presets change | the same setting |
| two fixtures of the background-adviser and Ask suites | the rival stands in NSW | the repaired region alarm asks whether the rival is there (row 6); the expected answers are unchanged |

**Region alarm (row 6)** on 240 states with a real End Turn after each: V11.0 warned 549 times, 44 of them right and none missed; V11.1 warned 31 times, all right, and missed 13. The plan's "239 of 240 right" for the simple rule was too optimistic: it was exactly right in 227 states, because a rival can also earn or travel and still claim in the same turn.

**Test harness.** `boot()` now runs the game on a clock that waits for it, so a busy computer cannot change what a test sees. `LIVE_CLOCK=real` uses the computer's own clock.

## V11.2

The modules in `src/`, joined. Nothing that happens in a match may differ from V11.1.

| Check | Command | Result |
|---|---|---|
| Import blocks | `npm test -- --only imports` | 193 files up to date |
| Type check, strict, all modules and self-tests | `npm run typecheck` | 0 errors (73 s) |
| Self-tests and release check | `npm run test:self` | 3,216 of 3,216 and 158 of 158, READY_WITH_WARNINGS (83 s) |
| Mounted tests with the 1,000-action check | `npm run test:live` | 97 of 97 (235 s). Four failed in the first run because of the tests themselves: three expected a file name in `GAME_FILE`, one used a helper that had moved to the self-tests |
| Golden matches against V11.1 | `npm run test:golden` | 14 of 14 identical in every state key, message, price and die, day by day (139 s) |
| Release build | `npm run release -- --check` | the same source gives the same two files, byte for byte |
| One-page build | `release/australia-game.html` from disk with the network switched off | first button after 0.7 to 1.2 s, no error, no request, styled |
| Development server | `npm run dev` | works; the first page appears after 3.7 s (28.8 s while Babel still read the joined file) |
| Atlas pictures | `tools/atlas/compare.cjs` | 38 of 38 within their limits |
| Known weaknesses in the tools | `npm audit` | 0 (two before: Vite 7.3.7, critical, for a development server that others can reach; semver) |

| Size | V11.0 | V11.2 |
|---|---:|---:|
| The delivered `.tsx` | 18.76 MB | 14.78 MB, styles included |
| Everything that runs, as one page | not possible: the styles came from the network | 8.00 MB |

The delivered file is 21% smaller. The plan expected about 23% from moving the self-tests out, before the styles were built in.

`npm run test:self` still runs every one of the 3,216 self-tests, now from `tests/selftest`, on the joined game.
