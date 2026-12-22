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
| Mounted repair tests | `node --test --test-concurrency=3 tests/live/` | 93 of 93 passed in `r01` to `r17` |
| The same tests against V11.0 | `GAME_FILE="$PWD/(V11.0) australia-game-with-ai.tsx"` | 85 fail, 2 pass (one part of row 4, and the guard that the Lab still opens the three developer tools); `r14` fails as well |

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
