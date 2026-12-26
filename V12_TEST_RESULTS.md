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

## V11.3

New matches for one player are stamped 1130 and played by the shared rulebook. Team matches stay at 1110 and older matches keep their stamp.

| Check | Command | Result |
|---|---|---|
| Everything | `npm test` with `JOBS=2`, beside another measurement | about 30 minutes. Two of the eleven checks failed in the first run and passed after a repair, see below |
| Import blocks | `--only imports` | 230 files up to date |
| Type check, strict | `npm run typecheck` | 0 errors |
| Self-tests and release check | `npm run test:self` | 3,216 of 3,216 and 158 of 158, READY_WITH_WARNINGS |
| Rulebook, journal, Atlas texts | `npm test -- --only unit` | 29 of 29, among them 174,600 results of the older helpers compared with V11.0, 1,280 odds and 13,440 sale prices compared between the two seats |
| Mounted tests | `npm run test:live` | 136 of 136, among them the Atlas (`a01` to `a07`), the Co-Pilot and the optional rules (`k01` to `k03`) |
| 1,000 actions against their messages | part of the same command | 1,152 actions and 251 messages of the rival: 0 disagreements, 0 unknown texts |
| Golden matches, older rules | `node tools/live/golden.mjs --set older` | 14 of 14 identical to V11.1, so matches with older stamps play on unchanged |
| Golden matches, rulebook | `node tools/live/golden.mjs --set rulebook` | 11 of 11 identical to their recording; replaying the journal gives the live cash on every day |
| Older saves | `npm test -- --only saves` | 8 of 8 saves made by V11.0, V11.1 and V11.2 load, play on and finish exactly as in their own version |
| Atlas pictures | `npm test -- --only browser` | 38 of 38 within their limits |
| A match with the keyboard only | the same command | 29 days, 183 moves, 248 presses of Tab |
| The page without a network | the same command | first button after 1.9 s on the busy machine, 0 requests, 0 errors |
| Release files | `npm run release -- --check` | the source gives the delivered files byte for byte |

The two first failures: a test of the Atlas did not know the words "and 3 points" in a match for points, and it was right to stop there, because the action bar left the points out; both are repaired. The picture check ran on a copy of the project without the font and the concept file.

**Autopilot against the same choices by hand** (`node tools/lab/autopilot.mjs --seeds 60`, Medium, seeds 7001 to 7060, 8001 to 8060, 9001 to 9060 and 10001 to 10060). In one match the Co-Pilot plays in Autonomous; in the other its choices are pressed on the player's own buttons. Allowed: five points.

| Character | Autopilot wins | By hand | Median cash, both | The same on every day |
|---|---:|---:|---:|---:|
| Tourist | 48 of 60 | 48 of 60 | $51,878 | 60 of 60 |
| Businessman | 14 of 60 | 14 of 60 | $36,653 | 60 of 60 |
| Explorer | 13 of 60 | 13 of 60 | $33,184 | 60 of 60 |
| Scientist | 6 of 60 | 6 of 60 | $25,786 | 60 of 60 |

In V11.0 the autopilot won 33% as the Tourist, and the same choices by hand 100%. The gap is gone. What the Co-Pilot chooses is still V11.0's choice; the adviser of the Atlas chooses better, and beta 3 gives the Co-Pilot the adviser's plan.

**The adviser** on the rulebook alone (`tools/lab/duel.mjs`, 320 matches each, both seats, mercy rule off): against the fast player who always takes the next best thing it wins 62.5% ±2.7 for money, 62.2% ±2.7 for challenges, 74.7% ±2.4 for regions. In the mounted game against the live Medium rival it won 12 of 12 matches for regions and 12 of 12 for challenges (`tools/lab/advice.mjs`).

**Autosave**, measured in jsdom: about 0.1 ms to build a copy, 1.3 to 3.7 ms to turn it into text. Size on day 28: Explorer 387 KB, Full 634 KB (the target of 420 KB belongs to the final integration).

| Size | V11.2 | V11.3 |
|---|---:|---:|
| The delivered `.tsx` | 14.78 MB | 15.26 MB |
| The whole game in one page | 8.00 MB | 8.25 MB |

**Changed expectations.** None was loosened except where the line says so.

| Test | Change | Why |
|---|---|---|
| `PINNED_BUILD` | 11.3.0 | new version |
| `v98c1_01_stream_registered` | "Campaign" follows the streams of V9.7; the rival's own luck stream may come after it | one new random stream, used only by the new rules |
| `t08b_canonical_three` | three stakes ($300, $10, $10) in the region where the rival stands instead of $10 in three regions from one place | a stake is placed where one stands, and the first one must take the region |
| `v110fa_18`, `v113sl_07`, `v113sl_08`, `v114wg_33`, `v114wg_36`, `v115dp_33`, `v116so_02`, `v116so_32` | 605 settings, 93 sections, 66 help entries | the switch for the Atlas |
| `v99mr_26`, `v101fr_20`, `v114wg_12`, `v116so_02`, `v113sl_05`, `v99fx_11`, `v99fx_12`, `v99fx_14` | autosave is on by default | asked for by the brief: closing the tab may cost the current turn at most |
| mounted `r03`, `r17`, `r20`, `a03` | the new sentences | one move, one message |
| mounted `r08` | the rival is given the same cash | otherwise the mercy rule ends that match early |
| mounted `r20` | at least 70 messages of the rival instead of 100 (Full and Nation) | loosened: the rival now sells all units of a good in one message, so there are fewer |

## V11.4

No rule and no save format changed: new matches keep the stamp 1130.

| Check | Command | Result |
|---|---|---|
| Everything | `npm test` | all eleven checks passed, 27 minutes with `JOBS=2` beside another measurement, on a copy of commit `54d0f6f0` |
| Type check, strict; import blocks | parts of the same command | 0 errors; 248 files up to date |
| Self-tests and release check | `npm run test:self` | 3,216 of 3,216 and 158 of 158, READY_WITH_WARNINGS |
| Rulebook, forecast, adviser, "Ask" | `npm test -- --only unit` | 69 of 69 |
| Mounted tests | `npm run test:live` | 147 of 147, among them the 1,000 actions against their messages (0 disagreements) |
| Golden matches, older rules | `node tools/live/golden.mjs --set older` | 14 of 14 identical to V11.1 |
| Golden matches, rulebook | `node tools/live/golden.mjs --set rulebook` | 11 of 11 identical to their recording, which was made anew for V11.4 (see below); replaying the journal gives the live cash on every day |
| Older saves | `npm test -- --only saves` | 8 of 8 saves made by V11.0, V11.1 and V11.2 play on exactly as in their own version |
| Pictures, keyboard only, page without a network | `npm test -- --only browser` | 38 of 38 pictures within their limits; a match with the keyboard only (29 days, 183 moves, 253 presses of Tab); the page without a network |
| Release files | `npm run release -- --check` | the source gives the delivered files byte for byte |

**Acceptance criteria of P4 (forecast) and the first half of P11 (Ask)**

| Criterion | Result | State |
|---|---|---|
| Brier score 0.10 or lower on at least 500 new positions, all characters and difficulties | 0.082 on 21,116 positions of 800 mounted matches; 0.096 on 32,490 positions of 1,280 lab matches with all goals, difficulties and four kinds of player | PASS |
| Every screen shows the same chance for the same state | one source; compared on every screen that shows one (`a09`) | PASS |
| After a recommended move that worked, the chance falls in fewer than 1% of cases | new seeds 330000 to 330159 per goal: money 0.67% of 17,111 moves, net worth 0.68% of 17,093, points 0.07% of 35,101, regions 0.12% of 15,211; mostly by one point (`tools/lab` measurement, beside `tests/unit/forecast.test.mjs`) | PASS |
| The new card beats the old one for Businessman, Explorer and Scientist on 200 new seeds each and is no worse for the Tourist | see below | PASS |
| The forecast draws nothing from the dice of the match | dice compared before and after looking at everything (`a01`); it rolls none, changes nothing and says the same twice (`tests/unit/forecast.test.mjs`) | PASS |
| Whoever follows every recommendation is told of nothing lost through choices, in 200 matches | 200 matches, 160 explanations, 9,400 recommended attempts, each worth more than nothing on average; the parts add up to the lead (`tests/unit/adviser-moves.test.mjs`) | PASS |
| Swap test: hidden values changed, output unchanged | rival's plan, memory, mood and its future rolls (`a09`) | PASS |
| At least 50 of the audit's 60 questions answered | 60 of 60 are recognised for what they ask (`a08`, `tests/unit/ask.test.mjs`) | PASS |
| At least 80 of 100 new phrasings by other people | the first run on 120 questions of an independent writer: 81 in full (67.5%), 24 in part (20%), 15 not (12.5%) | **FAIL** in full, 87.5% at least in part; with real players UNVERIFIED |
| No dead ends | a question that is not recognised gets three that can be answered (`tests/unit/ask.test.mjs`) | PASS |
| All region and goods names, also misspelled | every name with a random slip of the finger (`tests/unit/ask.test.mjs`) | PASS |

**The new card against the old card** (`tools/lab/advice.mjs`, mounted game, goal money, Medium rival, 200 seeds per character, 1,600 matches, seeds from 30201; one move of the old card was refused, no errors).

| Character | Wins, new card | Wins, old card | Only the new one won | Only the old one won | Final cash, new minus old |
|---|---:|---:|---:|---:|---:|
| Tourist | 100.0% | 100.0% | 0 | 0 | +$10,577 ±1,357 |
| Businessman | 53.5% ±3.5 | 30.0% ±3.2 | 48 | 1 | +$8,471 ±794 |
| Explorer | 56.0% ±3.5 | 29.0% ±3.2 | 56 | 2 | +$8,536 ±553 |
| Scientist | 80.0% ±2.8 | 36.0% ±3.4 | 89 | 1 | +$24,765 ±1,198 |

**Is the forecast honest?** Its numbers were fitted on 1,920 lab matches (seeds from 100000) and 800 mounted matches (odd seeds 30201 to 33399) and judged on others: the 800 mounted matches with even seeds, and 1,280 lab matches with seeds from 640000 (`tools/lab/calibrate.mjs`). A Brier score of 0 is perfect; "whoever leads" is the score of simply naming the leader.

| Judged on | Positions | Brier score | Whoever leads | Results inside "8 in 10" |
|---|---:|---:|---:|---:|
| Mounted game, money, Medium: half the matches followed the adviser, half V11.0's card | 21,116 | **0.082** | 0.196 | 85% |
| Lab, all together | 32,490 | **0.096** | 0.197 | 84% |
| of these: money / net worth / points | 25,197 | 0.083 / 0.076 / 0.066 | 0.195 / 0.181 / 0.096 | 86% / 86% / 92% |
| of these: regions | 7,293 | 0.170 | 0.344 | 70% |
| Easy / Medium / Hard / Expert | | 0.091 / 0.094 / 0.101 / 0.098 | | |
| follows the adviser / plays fast / sees one step / at random | | 0.052 / 0.047 / 0.125 / 0.156 | | |

What it said and what came true, in the mounted game: 10-20% 17%, 20-30% 26%, 30-40% 38%, 40-50% 44%, 50-60% 55%, 60-70% 68%, 70-80% 82%, 80-90% 92%. For somebody who plays much worse than the adviser it is too hopeful in the first days (said 40-50%, came true 32% in the lab), because it takes a stranger for a good player until it has seen some days. Regions alone are above 0.10: who holds a region at the end hangs on a few late stakes. Both are fitted again when the new rival comes (beta 1).

**A second, wider live check, made after the release.** 768 mounted matches with all four goals, four difficulties, four characters and three kinds of player (follows the adviser, sees one step, plays at random; `tools/lab/advice.mjs`, `--from` 401 to 434), 20,108 positions. All goals together score **0.110, above the limit of 0.10: FAIL on this mix.** Points 0.082, money 0.082, net worth 0.081, regions 0.198 (whoever leads: 0.216). By player 0.050 / 0.121 / 0.157. The first live check had only matches for money. The reason is in the matches for regions: somebody who does not follow the adviser gained only 0.56 of the regions the forecast expected. V11.5 brings the whole mix to 0.107 and the points to 0.071, but regions stay at 0.208: **still a FAIL on this mix** (see there).

**The adviser against V11.0's rival, by difficulty** (`tools/lab/duel.mjs --a tour --b old:<level> --mercy --matches 80 --from 100000`, the same character on both sides, both seats, 640 matches per level).

| Difficulty | All | Tourist | Businessman | Explorer | Scientist | Cash, adviser : rival |
|---|---:|---:|---:|---:|---:|---:|
| Easy | 97.7% ±0.6 | 99.4% | 98.1% | 93.1% | 100.0% | $49,180 : $24,974 |
| Medium | 85.2% ±1.4 | 98.8% | 76.3% | 68.8% | 96.9% | $59,121 : $43,160 |
| Hard | 81.6% ±1.5 | 98.1% | 65.0% | 67.5% | 95.6% | $58,940 : $46,607 |
| Expert | 78.1% ±1.6 | 99.4% | 58.8% | 60.6% | 93.8% | $58,702 : $46,990 |

The steps between the difficulties are 12.5, 3.6 and 3.5 points. The brief asks for at least eight; that belongs to the new rival (beta 1).

The lab's copy of V11.0's rival had to be corrected twice. First it did not know that its match has a seed and never bought an extra action, so it was too weak. Then it used the Tourist's second try, which the live rival leaves alone, and ranked its sites with the older odds, so it was too strong as the Tourist and 6 to 8% too weak otherwise. It was compared with the live rival move by move and over 707 whole matches: final cash now differs by 0 to 5%. Lab numbers from before these corrections were thrown away.

**"Ask" on questions nobody had counted.** Three sets of 120 questions, each by a writer who saw neither the engine nor its examples; the engine was frozen before each set was opened, and afterwards the set was used to improve it. The questions, what the writers wanted and the judgement are in `docs/evaluation/ask-fresh-questions.json`. The writers were agents, not players.

| Set | Engine | In full | In part | Not |
|---|---|---:|---:|---:|
| 1 | word rules | 33 (27.5%) | 20 | 67 |
| 2 | learned from examples, 134 topics | 62 (51.7%) | 25 | 33 |
| 3 | 173 topics, two meanings answered | 81 (67.5%) | 24 | 15 |

**Loans.** The same 4,320 positions with little cash, played on with and without the borrowing rule (`tools/lab/broke.mjs`): 29.6% against 31.4% won, +1.8 ±0.4 points and +$2.9k ±0.2k. Over 1,200 whole matches it changes nothing (0.0 ±0.2 points), because somebody who follows the adviser is almost never broke.

**The rival's arrows** on 334 matches not used for their numbers: the likeliest region was right on 70% of 4,343 mornings. An arrow of 35% came true in 44% of cases, 55% in 67%, 75% in 76%, 86% in 84%. They are capped at 90%.

| Size | V11.3 | V11.4 |
|---|---:|---:|
| The delivered `.tsx` | 15.26 MB | 16.11 MB |
| The whole game in one page | 8.25 MB | 8.92 MB |

Nearly all of the growth is "Ask" (0.79 MB); half of that is what it learned from, 9,869 example sentences and a dictionary of everyday words (0.41 MB).

**Changed expectations.** None was loosened.

| Test | Change | Why |
|---|---|---|
| `PINNED_BUILD` | 11.4.0 | new version |
| golden matches, rulebook | recorded again | the stored advice of the Background AI follows the new adviser, four repeated messages "Opportunity: final turns" on day 28 are gone, and the running numbers inside some ids shifted. Cash, prices, weather and dice are the same on every day |
| mounted `a02` | the summary has to show the old score while a result card is open, and the new one after it | the summary used to give the result away before the card had told it |
| mounted `a04` | day 1 explains the difference in starting cash instead of an empty list of reasons | nobody had moved yet |
| mounted `a10` | on the older page a loan card keeps that page's own warning | the warning says more than the adviser's reason |
| mounted `r01` | accepts "Sell everything" beside the name of a good | the adviser sells the whole bag with one button |
| mounted `r11` | presses the recommended move until the day has no action left, instead of exactly three times | a sale on the way uses no action |
| `tests/unit/ask.test.mjs`, written during V11.4 | four topics renamed, one title reworded, "nobody is told to borrow" became "only somebody who is nearly broke" | the topics were split more finely; the borrowing rule was measured and kept |

## V11.5

Two new rules stamps: 1150 for new one-player matches (balanced characters, the weather and the events of the next three days known), 1200 for matches started with "Contested Australia (trial)". Team matches, older saves and running matches keep their rules. Tuning used seeds below 1,000,000 (`--from`), judging seeds above.

| Check | Command | Result |
|---|---|---|
| Everything | `JOBS=2 npm test` | eleven of twelve checks passed in the last full run; `live` stopped at one test that looked for a class name a repair had removed, and passed when it was run again as a whole (see below) |
| Import blocks, load order, strict types, action types, style budget | parts of the same command | 258 files up to date; the joined file starts; 0 type errors; every action type is handled; 1528 buttons in 963 styles, 13 text sizes, 7494 fixed colours, the Atlas 7 text sizes and 24 loose colours |
| Self-tests and release check | `npm run test:self` | 3,216 of 3,216 and 158 of 158, READY_WITH_WARNINGS (expectations changed: see the end of this section) |
| Rulebook, forecast, adviser, "Ask" | `npm test -- --only unit` | 101 of 101 |
| Mounted tests | `npm run test:live` | 154 of 154 |
| Golden matches, older rules | `node tools/live/golden.mjs --set older` | 14 of 14 identical to V11.1 |
| Golden matches, rulebook of V11.3 and V11.4 | `--set rulebook` | 11 of 11 identical to their recording from V11.4 |
| Golden matches, new characters and contested rules | `--set balanced`, `--set contested` | 4 of 4 and 4 of 4, new recordings; replaying the journal gives the live cash on every day |
| Older saves | `npm test -- --only saves` | 8 of 8 saves made by V11.0, V11.1 and V11.2 play on exactly as in their own version |
| Pictures, first screen, keyboard only, page without a network | `npm test -- --only browser` | 38 of 38 pictures within their limits; day one within 25 controls and 180 words; a match with the keyboard only (29 days, 159 moves, 260 presses of Tab); the page without a network |
| Release files | `npm run release -- --check` | the source gives the delivered files byte for byte |

The first full run failed twice, and both were worth finding. The region tab had drifted from the concept: its influence bar had lost 3 pixels of height, and on a region nobody had touched the bar was missing altogether, so everything below it jumped by up to 25 pixels. The bar has the concept's measures again and is drawn empty and neutral when nobody has influence. And the test of the optional rules expected the adviser to pass a shop on fixed days, which it no longer does with the balanced characters; the test now shops when the way leads through a shop region, with another seed for the Tourist. The repair of the bar removed a class name that another test used as a landmark: that was the one failure of the second run.

**The gate of P5.** Three candidates, 32,000 matches each, at least 2,000 for every character on every difficulty, both sides equally strong, characters never against themselves (`tools/lab/trial.mjs --matches 2000 --from 1200000`). The best-move measure plays every option of 400 positions out to the end many times (`tools/lab/gate.mjs --only best --from 1200000`), the planner measure lets the far-looking player meet the one-step player 1,600 times (`--only pairs,step`). Lead changes and the day-8 leader are counted without the Tourist, as the plan asks.

| Measure | Gate | A "races" | B "sites" | **C "australia"** |
|---|---|---:|---:|---:|
| A player's actions changed by the rival's presence | at least 15% | 9.9% ±0.0 FAIL | 44.4% ±0.1 PASS | **60.6% ±0.1 PASS** |
| Best move is neither a challenge nor a trip | at least 20% | 18.4% ±1.9 FAIL | 7.8% ±1.3 FAIL | **18.5% ±1.9 FAIL** |
| The lead still changes after day 20 | at least 30% | 23.9% ±0.3 FAIL | 16.5% ±0.3 FAIL | **32.3% ±0.4 PASS** |
| The leader of day 8 goes on to win | 60 to 70% | 63.5% ±0.4 PASS | 75.9% ±0.3 FAIL | **65.7% ±0.4 PASS** |
| Planner against the one-step player | at least 60% | 55.4% ±1.2 FAIL | 79.8% ±1.0 PASS | **100.0% PASS** |
| Paid options of a decision without any effect | 0 | 0 PASS | 0 PASS | **0 PASS** |
| *Richest character to the poorest (P7, not part of the gate)* | at most 1.25 | 1.61 FAIL | 1.43 FAIL | **1.21 PASS** |

**No candidate passes the whole gate.** C passes five of six and misses the best-move measure by 1.5 points, B passes three and A two (for A and B the characters are too far apart as well). So the contested rules stay what the brief and the plan ask for in this case: an optional trial, Classic is preselected, and the design continues. It continues together with the new rival (V12.0 beta 1), because every measure has to be taken again with the players that will really meet there. If no candidate has passed by V12.0, the plan's fallback applies (A, the least invasive). The trial offers C for now, because it fails one measure where A fails four.

**Looking into the miss.** The best move in the 399 positions was a trip 226 times, a challenge 99, backing 61, a business 9 and wages 4 times; in 6% of the positions the other move is better beyond doubt, in 63% it is ruled out. The same rules give 23.3% ±2.7 on 240 of the tuning positions and 25.0% ±2.8 on positions that a better player reaches (one who looks three evenings ahead, from beta 1). The number of play-outs is not the reason: simulated with the measured spread, 240, 600 and 5,000 futures give the same share within a point. So the true share lies close to the threshold, and a pass on other seeds would have been luck. It was not tried.

The lead changes after day 20 pass only because of the Easy level (see the next table): between equally strong players on the other levels it is 26 to 28%.

| C by difficulty | Easy | Medium | Hard | Expert |
|---|---:|---:|---:|---:|
| Actions changed by the rival | 71.2% | 66.4% | 51.7% | 52.7% |
| The lead still changes after day 20 | 47.6% ±0.8 | 27.8% ±0.7 | 27.7% ±0.7 | 26.0% ±0.7 |
| The leader of day 8 wins | 61.5% ±0.8 | 62.2% ±0.8 | 69.4% ±0.7 | 69.8% ±0.7 |
| The side that moves first wins | 49.5% | 35.8% | 52.5% | 53.9% |
| Richest to poorest | 1.29 | 1.25 | 1.21 | 1.20 |

**There were two evaluations.** In the first one, with backing at $500, $700, $950 and $1,250, candidate C reached 60.1%, **19.8% ±2.0**, 34.3%, 64.0% and 99.9% on seeds from 1,000,000. The threshold was kept and the rule changed: backing became cheaper ($400, $550, $750, $1,000), and the Businessman, who backs for free, earns 60% instead of 50% more. On 600 tuning positions this had moved the measure from 22.3% ±1.7 to 28.3% ±1.8. The table above is the second evaluation, on seeds that were not used before the change, and it did not confirm the gain. (Earlier in this milestone a progress note called the first numbers a pass; they were not.)

**Is the forecast honest?** Judged on lab matches with ten kinds of players, four goals, four difficulties and all characters (`tools/lab/calibrate.mjs --games 1440`), seeds not used for its numbers.

| Judged on | Positions | Brier score | Whoever leads | Results inside "8 in 10" | State |
|---|---:|---:|---:|---:|---|
| Contested (1200), all goals | 41,688 | **0.080** | 0.155 | 79% | PASS |
| of these: money / net worth / points / regions | | 0.081 / 0.081 / 0.071 / 0.085 | 0.159 / 0.224 / 0.111 / 0.128 | 78% / 79% / 78% / 81% | PASS |
| New Classic matches with balanced characters (1150), all goals | 36,510 | **0.091** | 0.197 | 78% | PASS |
| of these: money / net worth / points / regions | | 0.106 / 0.109 / 0.060 / 0.090 | 0.209 / 0.204 / 0.133 / 0.263 | 81% / 79% / 76% / 73% | money and net worth are above 0.10 on their own |
| Older characters (1130 and before), all goals | 35,602 | **0.076** | 0.173 | 78% | PASS |
| of these: money / net worth / points / regions | | 0.087 / 0.077 / 0.059 / 0.088 | 0.192 / 0.178 / 0.109 / 0.235 | 80% / 79% / 75% / 77% | PASS |
| The 768 mounted matches of V11.4 (older rules, three kinds of players) | 20,108 | **0.107** (V11.4: 0.110) | | | **FAIL** on this mix |

What the contested forecast said and what came true: 10-20% 11%, 20-30% 23%, 30-40% 34%, 40-50% 47%, 50-60% 55%, 60-70% 66%, 70-80% 77%, 80-90% 86%, 90-100% 99%.

The mounted matches of the older rules stay above the limit because of the matches for regions (0.208); points are repaired (0.071, before 0.082), money 0.079, net worth 0.078. Somebody who plays far worse than the adviser is told too good a chance there (said 58.6%, won 27.5%), and nothing measured so far tells such a player from a good one: by the older rules single moves of weak and strong players look alike. It is fitted again with the new rival (beta 1).

**The four characters (P7, at most 1.25 between the richest and the poorest).** 1,200 matches between different characters per line, both sides alike, seeds from 1,000,000 (`tools/lab/balance.mjs`).

| Rules | Played by | Tourist | Businessman | Explorer | Scientist | Richest to poorest | State |
|---|---|---:|---:|---:|---:|---:|---|
| Classic, characters of V11.4 | the adviser's planner | $94.9k, 100% wins | $49.3k, 20% | $47.5k, 21% | $63.9k, 59% | 2.00 | before |
| Classic, new characters (1150) | the adviser's planner | $65.4k, 58% | $62.3k, 45% | $62.2k, 44% | $64.3k, 53% | **1.05** | PASS |
| Classic, new characters (1150) | the fast player | $61.6k, 62% | $58.8k, 47% | $55.7k, 32% | $61.4k, 59% | 1.11 | PASS |
| Contested (1200), 32,000 matches | the fast player | $90.5k, 51% | $101.3k, 49% | $86.6k, 53% | $83.7k, 47% | 1.21 | PASS |

**The decision of the season.** 60 positions, every answer played out 100 times (`tools/lab/decide.mjs --from 1000000`). Answering as the forecast advises is worth +4.06 ±0.30 points of win chance a decision, as the scripted players do +3.63 ±0.26; always taking the first, second or third answer +3.20, +2.42 and +2.49. No answer is best everywhere.

**The arrows on the map** (where the rival probably goes next, 13,920 mornings, seeds from 1,020,000). The likeliest region is right in 43% (Easy), 53%, 60% and 59% (Expert) of the mornings; one region out of seven would be 14%. Said and true agree within 11 points in every step that holds more than 600 mornings, most within 4; the surest guesses at Medium (said 72%) came true in 57%.

**A recommended move that works does not lower the chance** (48 matches per goal and rule set, seeds from 1,000): by more than one point in 0.00 to 0.13% of the moves, in contested matches for regions 0.37%, at worst by 7 points.

**How strong is the rival?** Matches of the judged forecast by player and level, 36 each: following the adviser wins 100, 97, 56 and 69% of the contested matches (Easy to Expert) and 94, 97, 83 and 83% of the new Classic ones. **A player who picks among sensible moves at random wins none of 144 contested matches, not even on Easy** (Classic: 33% on Easy). This is a defect of the trial's first rival, to be repaired with the new one in beta 1: Easy has to be beatable.

**The first screen.** The new browser check `day-one` counts 25 controls (at most 25) and 100 to 136 words (at most 180) on day one, Classic and contested, at 1360, 390 and 320 pixels, with all eight regions in view: PASS.

**Self-test expectations that changed with V11.5** (each marked "V11.5" in the code): the counts of the searchable things after one setting, one section and eight cards were added (`whats-in-the-game-map.ts` v114wg_05, 07, 09, 10, 19 to 22, 28, 32, 33; `find-anything-words.tsx` v113sl_05 to 08; `find-anything.ts` v110fa_18; `docked-panel-map.tsx` v115dp_33, 34; `switch-over-checks.ts` v116so_02, 32), one parameter of the match journal (`match-journal.ts` v99mj_43, which now has to be told that best results are asked for as chosen), and the version pin. No self-test was removed.

**Still open in V11.5:** the best-move measure of the contested rules; the chance shown to weak players in matches for regions by the older rules; Easy in contested matches; whether the contested rules, the decisions and the forecast of weather are fun, which only people can say.

## V12.0 beta 1, the rival

Two new rules stamps: 1160 for new Classic matches against one rival, 1210 for new contested ones. Every other kind of match, and every match that is running, keeps the rules and the rival it began with.

Numbers were chosen on seeds below 1,000,000 and judged on seeds from 1,000,000 on, each used once, on frozen copies of the source. Where a judgement led to a repair, everything the repair touches was judged again on new seeds; the tables below hold the last judgement, and "What failed first" tells the rest. "±" is one standard error. A level is always met by the same player, the adviser, with every character against every other.

| Requirement | Asked | Result | State |
|---|---|---|---|
| The rival makes another move when the player stands in one other region (`tools/lab/sense.mjs --positions 500`, about 420 positions a cell; contested matches from seed 1,020,000 and 1,030,000, Classic ones from 1,040,000) | at least 25% | see the next table: 26 to 38% in all 21 cells | PASS |
| Each difficulty step harder for the same player | at least 8 points | see the ladders: 8.3 to 25.6 points in 24 steps | PASS |
| Medium to Expert | 15 to 25 points | contested points 18.9, regions 25.1, money 25.6, net worth 25.0; Classic 20.7 to 43.0 | in the range for the contested rules, for which the plan set it (money 0.6 and regions 0.1 above); larger in Classic matches for points and regions |
| Against V11.0's Expert, contested rules, 1,000 mirrored matches (`rival.mjs expert --matches 125 --from 1020000`) | at least 60% | 100.0%, on average $245,000 ahead | PASS |
| Hidden facts changed, same moves (`tests/unit/rival`) | no difference | none | PASS |
| A simple classifier names the character from ten days of moves (`rival.mjs character --matches 120`) | at least 80% | 93.8% ±1.1 of 480 | PASS |
| Memory against a player with a strong habit, 300 matches a line (`rival.mjs memory --matches 25`) | at least 5 points more wins and 10% other moves | along the coast: Hard +12.3 ±3.0 and 13.7%, Expert +6.3 ±2.7 and 16.3% | PASS |
| Memory against a player without a habit | nothing | +0.0 ±0.5 and 0.2%, +0.0 ±0.7 and 0.3% | PASS |
| Every remark about the player traces to a stored fact (`tests/unit/rival`; in the running game `tests/live/a12`) | each | each | PASS |
| Time for one decision | 30 ms on average, 100 ms at worst | at most 1.1 ms on average; the longest 53 ms (contested), 18 ms (Classic) | PASS |
| The same moves on slow and fast computers | identical | it counts simulated moves, never time; whole matches at a quarter of the speed are identical (see the final integration) | PASS |

A second habit, always going back home, is worth less to the rival: +1.3 ±2.2 points and 6.7% other moves on Hard, +4.3 ±2.0 and 10.0% on Expert.

**Does the rival look at you?** Share of positions in which it makes another move when the player stands in one other region, and nothing else is changed.

| Goal | Rules | Medium | Hard | Expert | at least one of the other regions changes the move |
|---|---|---:|---:|---:|---|
| Money | contested | 26.3% ±1.6 | 28.5% | 36.0% | 61 to 72% |
| Net worth | contested | 28.0% | 29.0% | 36.6% | 60 to 73% |
| Points | contested | 29.7% ±1.7 | 28.6% ±1.6 | 30.1% | 60 to 64% |
| Regions | contested | 31.2% | 28.0% | 33.2% | 58 to 64% |
| Money, net worth | Classic | 29.2% ±1.7 | 28.7% ±1.6 | 37.9% ±1.7 | 61 to 72% |
| Points | Classic | 28.1% ±1.6 | 33.4% ±1.7 | 28.1% ±1.6 | 60 to 66% |
| Regions | Classic | 32.6% ±1.7 | 30.5% ±1.7 | 32.3% ±1.7 | 63 to 66% |

Easy looks only at its next move and is not part of this measure. V11.0's rival changed its move in 0 of 336 such positions. Other changes, under both rules: two points of influence more or less in one region change the move in 15 to 26% of positions, in at least one of the regions in 75 to 90%; with a third of the player's cash it is 6 to 25%. In the audit a third of the cash changed 13 of 112 of V11.0's moves (12%).

**The ladders.** Share of matches won by the adviser (`tools/lab/levels.mjs --players adviser`), 2,016 to 8,064 matches a level.

| Goal | Rules | Easy | Medium | Hard | Expert | Steps | Matches a level, seeds from |
|---|---|---:|---:|---:|---:|---|---|
| Money | contested | 100.0% | 91.0% | 79.5% | 65.4% | 9.0, 11.5, 14.1 (±1.2) | 2,016, 1,030,000 |
| Net worth | contested | 100.0% | 88.8% | 76.2% | 63.7% | 11.2, 12.6, 12.5 (±1.3) | 2,016, 1,030,000 |
| Points | contested | 100.0% | 91.7% | 82.2% | 72.8% | 8.3, 9.5, 9.4 (±0.5) | 8,064 (Easy 2,016), 1,060,000 |
| Regions | contested | 100.0% | 76.8% | 61.4% | 51.7% | 23.2, 15.4, 9.7 (±1.2) | 2,016, 1,030,000 |
| Money and net worth (the same matches: nothing to own there) | Classic | 94.7% | 72.7% | 62.3% | 52.0% | 22.0, 10.4, 10.3 (±0.5) | 8,064, 1,050,000 |
| Points | Classic | 98.6% | 75.6% | 61.3% | 49.3% | 23.0, 14.3, 12.1 (±0.9) | 2,016, 1,070,000 |
| Regions | Classic | 95.3% | 82.7% | 65.3% | 39.7% | 12.6, 17.4, 25.6 (±1.2) | 2,016, 1,040,000 |

V11.0 beside it (its strong player, 40 matches a level and character): Tourist 100, 100, 100 and 100%, Businessman 83, 60, 65 and 60%, Explorer 80, 60, 48 and 50%, Scientist 100, 68, 70 and 68%. Between Medium and Expert there was next to nothing.

**The gate of P5, once more.** V11.5 missed one of the six measures. With the new rival, the new numbers of the map and the two minds that really meet there (32,000 matches for money, at least 2,000 for every character on every difficulty, both sides equally strong, seeds from 1,700,000):

| Measure | Gate | V11.0 | V11.5 | V12.0 | State |
|---|---|---:|---:|---:|---|
| A player's actions changed by the rival's presence | at least 15% | 0% | 60.6% | 59.9% ±0.1 | PASS |
| Best move is neither a challenge nor a trip | at least 20% | 5% | 18.5% | 21.0% ±2.0 on positions a quick player reaches, 28.0% ±2.2 on those of a player who looks ahead | PASS, the first one narrowly |
| The lead still changes after day 20 | at least 30% | 10 to 23% | 32.3% | 32.9% ±0.4 | PASS |
| The leader of day 8 goes on to win | 60 to 70% | 73 to 85% | 65.7% | 64.7% ±0.4 | PASS |
| Planner against the one-step player | at least 60% | 53.5% | 100.0% | 99.5% ±0.2 | PASS |
| Paid options of a decision without any effect | 0 | 26 | 0 | 0 | PASS |
| *Richest character to the poorest (P7)* | at most 1.25 | about 2 | 1.21 | 1.15 | PASS |

| V12.0 by difficulty | Easy | Medium | Hard | Expert |
|---|---:|---:|---:|---:|
| Actions changed by the rival | 20.7% | 70.0% | 69.9% | 71.6% |
| The lead still changes after day 20 | 35.1% | 31.7% | 32.6% | 32.1% |
| The leader of day 8 wins | 56.1% | 67.4% | 66.7% | 68.5% |
| Richest to poorest | 1.19 | 1.23 | 1.17 | 1.17 |

Played by two quick players instead (1,200 matches), the same rules give 57.8%, 37.8% ±2.0, 62.8% ±2.0 and 1.28 between the characters. On 12,000 tuning matches that last number is 1.247. It is the one place where the limit of 1.25 depends on who plays. The contested rules meet the gate now. They stay an optional trial all the same, because the brief says so and because no simulation can tell whether they are fun.

**The win chance.** Lab matches with ten kinds of players, four goals, four difficulties and all characters (`tools/lab/calibrate.mjs --games 1440`), on seeds that were never used for its numbers. The table holds the delivered forecast on seeds from 1,240,000 on. The version before the last repair scored the same on these mornings (0.087 and 0.075), and 0.087 and 0.072 on the 2,880 matches it had been judged on before.

| Judged on | Positions | Brier score | Whoever leads | Inside "8 in 10" | State |
|---|---:|---:|---:|---:|---|
| New Classic matches (1160), all goals | 36,724 | **0.087** | 0.192 | 77 to 82% | PASS |
| of these: money / net worth / points / regions | | 0.094 / 0.096 / 0.056 / 0.125 | | | regions alone stay above 0.10 (0.111 on the earlier seeds) |
| New contested matches (1210), all goals | 41,760 | **0.075** | 0.164 | 75 to 80% | PASS |
| of these: money / net worth / points / regions | | 0.084 / 0.079 / 0.055 / 0.082 | | | every goal below 0.10 |

What the Classic forecast said and what came true, in steps of ten points: 1, 11, 19, 28, 39, 48, 60, 73, 83 and 98%. The contested one: 1, 12, 22, 32, 42, 54, 66, 78, 86 and 99%. By day (Classic): 0.185 on the first, 0.158 on the second, 0.113 on day 7, 0.085 on day 14, 0.059 on day 22, 0.027 on the last. One forecast takes 4.3 ms in Classic matches and 11 ms in contested ones (median of 2,621 positions, measured on the finished version in Node), the longest 43 and 84 ms.

**What failed first, and what was done.** Every threshold stayed as it was.

| What | First result | Then |
|---|---|---|
| Another move in at least 25% of positions, Hard for money | 24% (unseen seeds) | its extra actions and evenings are set goal by goal |
| The same for points, Medium and Expert | 23% and 24% | the same |
| Step from Medium to Hard, contested money | 4 ±1 points (unseen seeds) | Hard buys an extra action from 7 times its price on (11 before) |
| Steps for contested points | 5, 6 and 7 points; between Easy and Expert lie only 26 of the adviser's wins | three nearly equal steps. A first repair looked at the upper two only and left less than six points between Easy and Medium |
| Step from Hard to Expert, contested points | 7.9 ±0.5 on 8,064 matches a level (unseen seeds) | Hard buys an extra action from 3.1 times its price on instead of 2.8; on new seeds 9.5 and 9.4 |
| Step from Hard to Expert, Classic money | 7.9 ±1.1 on 2,016 matches a level (unseen seeds) | nothing was changed for it. The sample was made four times as large, which was fixed before looking, and all of it counted: 9.7 ±0.5. With the adviser's repairs below, on new seeds: 10.3 ±0.5 |
| Step from Medium to Hard, contested net worth and regions | uneven: 8 and 15, 10 and 12 points | new numbers for Hard |
| Richest to poorest character on the contested map | 1.26 to 1.28 (at most 1.25) | new bonuses, see `V12_DECISIONS.md` |
| The adviser against the Expert's own thinking in the same seat, Classic matches for regions | 5.5 ±1.1 points fewer wins | another planner for that goal, and higher stakes |
| The same, Classic points, the Scientist | 2.5 ±0.6 points fewer (unseen seeds) | the adviser put only the marked amount on a win that is certain; it puts the largest stake there now |
| The same, Classic points, the Explorer | 0.7 ±0.3 points fewer (unseen seeds) | in new Classic matches for points the adviser weighs the stake itself, up to half of the cash |
| Bankruptcies of somebody who follows the adviser, contested | 13 of 768 matches (1.7%) | no loan there except to stay in the match, a dollar counts three times until one backing and one full stake are in hand, nothing risky before a third night below $50 |

**Corrections to numbers published before.**

- V11.4's and V11.5's lab matches began with the rival in New South Wales, the game's in Queensland. Game and lab now use one function. Measured with both starts no difference showed that 160 matches could prove, but the numbers of those two chapters belong to the lab's start.
- All ladders of Classic matches before this chapter were played without the early end by V11.0's rule (five nights of a five-fold lead, or of four regions more), which real Classic matches have. The ladders above have it.
- The ladder tool played "the adviser" in Classic matches for regions with a planner the game no longer used there, and later without the limit of the marked stake. Both are repaired.
- The tool that fits the forecast assumed another way of playing for regions than the forecast itself.

**What the numbers do not say.**

- With the same abilities and talents for all four, the classifier names the character in only 29.2% ±2.1 of the matches (guessing: 25%). The high number above comes from what a character can do, hardly from what it likes.
- Somebody who plays from move to move wins nearly always against Easy and hardly ever against Medium on the contested map (contested money: 100, 3, 0 and 0%); a beginner in the lab wins 70, 0, 0 and 0%. The steps are measured for strong players, as the plan asks.
- In contested matches for points the side that moves first wins 75 to 80%. With two players who see one step it wins only 24 to 36%, with two who look ahead 47 to 56%.
- In Classic matches for regions the rival has the last word every evening: between equally strong players the player's seat wins 36 to 40%, and most of those matches end early.
- The characters are even in cash, not in every goal: in Classic matches for regions the Businessman wins 11% against the Expert and the Explorer 62%, in Classic matches for points the Businessman 8% and the Scientist 85%.
- In contested matches for money and net worth the forecast expects the player to end with more than comes true against Hard and Expert, and the rival with less against Easy. Over all goals the player really gained 1.04, 1.04, 0.97 and 0.88 times what was forecast (Easy to Expert). Of the results, 74 to 80% lay inside the range that says "8 in 10"; for one careful kind of player only 67%.

## V12.0 beta 2, the Atlas

Judged on the state that is delivered. Browser checks ran in headless Chromium 159; phones and tablets are the browser's emulation. **No physical phone or tablet was used, and no real screen reader.**

| Requirement | Asked | Result | State |
|---|---|---|---|
| First screen of a match (`tests/browser/day-one.cjs`; 1360, 1366 × 768, 390 and 320 px) | at most 25 controls and 180 words, all eight regions in view | Classic 25 and 97, contested 25 and 145, first match 25 and 136 | PASS |
| The same on day 10, with the morning's card open | at most 30 and 250 | Classic 22 and 116, contested 25 and 178 (card closed: 21 and 87, 24 and 138) | PASS |
| Setup | my own limit: 25 controls, 210 words | 17 and 167 | PASS |
| From the first launch to the first challenge (`tests/live/a20`) | at most 3 presses | 3 | PASS |
| A whole match with the keyboard only (`keyboard.cjs`) | possible, focus always visible | 29 days, 159 moves, 237 presses of Tab, the focus looked at 433 times | PASS |
| A finger (`touch.cjs`, real touch events; 390 × 844, 430 × 932, 320 × 640, 820 × 1180, 844 × 390 and 667 × 375): every region by its largest free square and by its letters, the page and the panel scroll, the end of every tab stands clear of the action bar, a whole day with taps | each region answers, and has at least 24 px of room | each; the smallest region has 32, 32, 28, 40, 28 and 24 px of room beside its sites and markers | PASS (emulated) |
| Every screen and window (`readable.cjs`): names for screen readers, contrast of 4.5 to 1, 44 px for fingers, a reason at every switched-off button, nothing wider than the screen, on the phone at 390 and at 320 px | no exception | phone: 89 screens, 3,126 controls, 4,726 texts, 11 switched-off buttons; desktop: 90 screens, 3,168 controls, 4,865 texts | PASS |
| The same screens with the text at 150% (`readable.cjs … 1.5`) | nothing cut off, covered or wider than the screen | the same screens and controls | PASS |
| With a real screen reader | | | **UNVERIFIED** |
| Concept and game side by side (`pictures`; 26 scenes at 1360, 390, 320 and 430 px and on a tablet). Twelve more, at 1000 and 1920 px and on a phone held sideways, against approved pictures of the game itself | within the limit of each picture | 38 of 38. Desktop at most 0.40% of the pixels, 390 px at most 2.1%, 430 px 2.7%, tablet 1.1%; the twelve 0.00% | PASS |
| The page without a network (`offline.cjs`) | no request, no error | 0 and 0 | PASS |
| Every setting of the new window changes something (`a19`) | each | 34 of 34 | PASS |
| Every retired setting is written down (`docs/SETTINGS.md`) | each | 607: 34 in the new window, 539 on the older page, 30 without effect, 6 kept by the game | PASS |
| Looking at every screen leaves the match unchanged (`a01`, `a06`) | no day passes, no random number is drawn, the selected region stays | the same | PASS |
| Rotating or resizing (`a06`) | region, tab, plan and match stay | the same | PASS |
| Every start of a match from the new setup (`a21`) | each kind | six kinds of match | PASS |
| Button looks, text sizes, colours outside the theme file | at most 12, at most 7, none | the Atlas: 11, 7 and none; with the older pages: 964, 13 and 7,455 | PASS for the Atlas, **FAIL for the older pages**, which stay through V12.0 as scheduled |
| Messages on an ordinary day (384 whole matches at Medium, 10,533 days; `tools/live/whole-match.mjs`): lines of the morning card, answers to the player's own moves, and anything else | at most 8 (V11.0: 24 to 25) | Classic for money, net worth and points: 4.4 to 4.9 on average, more than 8 on 2 of 3,871 days. Classic for regions: 6.9 on average, more than 8 on 20% of the days. Contested: 7.7 on average (7.6 to 7.9), more than 8 on 34% of the days | PASS for three goals of Classic; for Classic regions and in contested matches met on average only |
| On physical devices | | | **UNVERIFIED** |

Three pictures have a wide limit, explained in `docs/atlas/DIFFERENCES.md`: at 320 px, in two scenes, the concept's summary overlapped itself, so everything below it stands 5 pixels lower (17 and 20%), and on a phone the result of a move is centred on the screen instead of the top of the page (50%).

The older play page keeps team matches, matches under older rules, and four rule families the map cannot show yet: offshore territories, the extended challenge board, ways to take on a site, and secret objectives with the final stretch.

The side-by-side pictures are in `docs/atlas/comparison/`, pictures of a whole match on desktop and phone in `docs/atlas/match/`.

**What failed first.** The picture check caught two faults of the last weeks: the morning's card had lost the concept's measures after a repair for low screens, and a region nobody had touched had lost its influence bar. The check of names and sizes had not opened the Co-Pilot's window; once it did, three buttons there were 27 to 31 pixels wide instead of 44. Large text was the next hole: from about 110% on, scores overlapped, the menu button covered the rival's name and messages lay over the action bar. All are repaired, and the checks open those screens, and all of them with large text, now.

What no check had asked came out when I looked at pictures of whole matches: the plan's button said "Play today's 7 steps" above six rows, because a second, dearer extra action was agreed to without being shown (85 of 221 plans had two of one kind; the Co-Pilot's preview did the same); with both players in Tasmania a label covered the region's name, and with both in New South Wales one marker lay on the other; words of the map's layers ran over coasts. All are repaired, and each has a test now.

Reading whole matches line by line showed the rest: a match for regions that ended 4 to 4 did not say what settled it, and a region taken overnight was told by the map's colour only. Both are said in words now, and the rival's way and what it backed share one sentence, so the card is as short as before.

## V12.0 beta 3, the Co-Pilot

| Requirement | Asked | Result | State |
|---|---|---|---|
| Following the adviser against the rival's own thinking in the same seat, every character (P10) | at least as good | see the next table | PASS |
| The eight questions of the brief, answered with numbers from the forecast (`tests/unit/ask*`, `a08`) | 8 of 8 | 8 of 8 in every situation tested | PASS |
| Moves outside a mandate (`tools/lab/pilot.mjs`, random mandates, seeds from 1,000,000) | 0 in 10,000 | 0 in 14,296 moves of 1,122 mandates (Classic for money 3,961, Classic for points 6,006, contested 4,329) | PASS |
| Every limit stops within one move | each | the same runs: none after a limit was reached | PASS |
| A step that no longer holds is not replaced but handed back with a reason (`a23`) | always | 8 of 8 tests | PASS |
| The button says what will happen (`a29`: sixteen matches, all goals, characters and rule sets, every kind of button on all three tabs) | the text equals the result, 1,000 states | 1,940 presses, 0 disagreements; 175 more in `a02`. On the older page 1,155 actions (`r01` to `r17`), 0 disagreements | PASS |
| Every button that makes a move names what it takes (`tests/unit/prices`) | each | each, after a repair: a price or a stake was missing on the Plan tab (55 of 61 buttons that take money) and in many answers | PASS |
| After a recommended move that worked the shown chance falls (P4; `tools/lab/steady.mjs --from 1165000`, 96 matches a goal and rule set) | in fewer than 1% of cases | 0.04 to 0.51% in all eight cells, 141,896 moves | PASS after a repair, see below |
| Unprompted lines in the morning (`tools/lab/hints.mjs --from 1000000`, 360 contested matches) | at most one a turn; 90% come true or are avoided by acting | 1.7 in a match. Influence about to be halved, 623 times: 82% lost, 18% kept by acting, none wrong. The rival one backing away from a region, 198 times: 66% lost, 26% kept, 8% did not come | PASS |
| 100 new questions by other writers (P11) | at least 80 in full | **62 of 100; after repairs 28 of 40** | **FAIL** |
| Situations judged right by the safety check (P12; `docs/evaluation/SAFETY_CHECK.md`) | at least 90% of 40 or more, written by others | 45 of 48 = **93.8%** in the fifth judgement | PASS |
| Questions a strong player is asked per match (`tools/lab/guard.mjs`) | median at most 1 | median 0 in all 32 combinations of player, goal and rules; highest average 0.25 | PASS |
| One authority on the map (`a25`) | one | Auto Mode, automation rules, the automatic rescue and the older Co-Pilot rest there | PASS |
| Old saves with older Co-Pilot settings | load, the limits are taken over | `a25`, 12 of 12 older saves | PASS |
| Bankruptcies of somebody who follows the adviser (768 matches a rule set, `tools/lab/broke.mjs --from 1000000`) | none (my own aim) | Classic 0, contested 0 | PASS |

**The adviser in the rival's seat.** The same 40 to 320 matches for every pair of characters and level (Medium, Hard, Expert) are played twice from the player's seat: once as the adviser says, once as the Expert's own mind would play (`tools/lab/rival.mjs seat`).

| Goal | Rules | Adviser | Expert's own mind | Difference | Tourist | Businessman | Explorer | Scientist | State |
|---|---|---:|---:|---:|---:|---:|---:|---:|---|
| Money | contested | 77.8% | 61.9% | +15.9 ±1.5 | +19.2 ±3.0 | +10.6 ±3.1 | +14.2 ±2.9 | +19.7 ±3.2 | PASS |
| Net worth | contested | 77.1% | 61.9% | +15.1 ±1.5 | +16.7 ±3.0 | +7.5 ±2.7 | +13.3 ±3.1 | +23.1 ±3.1 | PASS |
| Points | contested | 82.4% | 79.8% | +2.5 ±0.8 | +1.2 ±1.3 | +3.7 ±2.2 | +3.7 ±1.5 | +1.4 ±1.2 | PASS |
| Regions | contested | 61.8% ±1.3 | 48.3% | +13.5 ±1.6 | +20.6 | +5.8 | +7.2 | +20.3 (±3) | PASS |
| Money, net worth | Classic | 61.8% | 60.7% | +1.1 ±0.3 | +1.0 | +1.1 | +1.4 | +0.7 (±0.7) | PASS |
| Points | Classic | 63.4% ±0.4 | 63.4% | +0.0 ±0.0 | 0.0 | 0.0 | 0.0 | 0.0 | PASS: the same moves |
| Regions | Classic | 62.1% | 62.0% | +0.1 ±0.1 | 0.0 | +0.1 | +0.1 | +0.1 (±0.2) | PASS |

The rows for contested points and regions were played once more, on the same matches, when the last repair of the win chance had changed the advice for some offers there. Only the adviser's half was played again, because the Expert's own moves had not changed; the "±" in these two rows are those of the first run, in which the adviser won 82.2 and 60.8%.

V11.0's recommended card in that comparison: Tourist 100 against 98%, Businessman 47 against 68, Explorer 62 against 70, Scientist 3 against 7%.

**Whole contested matches as the adviser says** (`tools/lab/trial.mjs --sides adviser --matches 250`, 4,000 matches for money, seeds from 1,800,000): 83.8% ±0.6 won, 100.0, 91.6, 77.0 and 66.6% from Easy to Expert. Tourist 84.6, Businessman 81.2, Explorer 85.8, Scientist 83.6%; the richest character ends with 1.09 times the cash of the poorest.

**"Ask" misses its goal, and says so here.** Asked was that 80 of 100 new questions by others get a full answer.

| Judged | State of the game | In full | At least in part |
|---|---|---:|---:|
| 100 questions of two new writers, half of them about a screen they were shown | the commit `fcaf572d` | **62** | 92 |
| 40 questions of two other writers, new situations, another judge | after the repairs those 100 led to | **28 = 70%** | 39 |

The last judgement was planned in two steps, with a rule fixed beforehand: 40 questions, and 60 more unless the goal is out of reach by then. With 28 of 40 it would have taken 52 of the next 60, which happens about once in 450 times when seven in ten are answered. So it ended there, and ending early can only count against the game. The weak answers of the last round were repaired afterwards; those repairs were not judged again. The way there: V11.4's three rounds of 120 questions gave 27.5, 51.7 and 67.5%, two practice rounds of V12.0 41 and 56 of 100, a third 33 of 60. Writers and judges were independent AI agents, not people. What is still missing most often is the second half of a double question, and a direct word about something the question takes for granted.

What the reader does with a question before anything is answered: 79.9% of 1,411 freely written questions go to the right topic at once and 93.8% are among its first three, each asker left out in turn. A question it does not understand gets the facts of what it names and three questions the game can answer. All 60 phrasings of the V11.0 audit are read as what they ask and get that answer (asked: 50; V11.0 answered 20).

**The safety check failed four times before it passed.** Each time new situations were written by somebody who had not seen the check, the check's answers were frozen before the key was opened, and what failed was repaired with the *old* situations only.

| Judgement | Situations | Right | "Asks or does not ask" right | State |
|---|---:|---:|---:|---|
| B | 50 | 40 = 80% | 45 = 90% | FAIL |
| C | 48 | 40 = 83% | 42 = 88% | FAIL |
| D | 48 | 43 = 89.6% | 46 = 95.8% | FAIL |
| E | 48 | 38 = 79.2% | 41 = 85.4% | FAIL |
| F | 48 | **45 = 93.8%** | 47 = 97.9% | **PASS** |

B to E were measured against the opinion of one writer; two readers who judged 264 situations agreed with each other in 96% and with the writers in 93 to 94% of them, so a check that is always right would not have reached 100%. F is measured against the majority of its writer and two readers, which was fixed before it was opened; against the writer alone it is 46 of 48. Writers and readers were independent AI agents, not people.

**A calm chance** (`tools/lab/steady.mjs`, 96 matches a goal). How often the shown win chance falls after a recommended move that worked, by however little; the plan asks for less than 1%.

| | Money | Net worth | Points | Regions |
|---|---:|---:|---:|---:|
| Classic, before the repair | 1.35% of 12,231 | 1.09% of 12,231 | 0.99% of 22,168 | 6.52% of 12,141 |
| Classic, delivered, on unseen seeds | **0.14%** of 11,805 | **0.11%** of 11,805 | **0.19%** of 22,098 | **0.04%** of 11,482 |
| Contested, before the repair | 2.01% of 19,351 | 1.62% of 18,698 | 1.00% of 24,909 | 7.68% of 21,053 |
| Contested, delivered, on unseen seeds | **0.49%** of 19,550 | **0.51%** of 18,879 | **0.14%** of 25,215 | **0.45%** of 21,062 |

By more than one point it falls after 0.02 to 0.03% (Classic) and 0.04 to 0.17% (contested), at worst by 20 points in one case.

*A correction.* V11.5's chapter in this file and earlier drafts of this one gave falls of more than one point only and called that number the measure. By the plan's own wording the check was missed from V11.5 on; it was found when every acceptance test was read again, and repaired.

**As true in the evening as in the morning** (`tools/lab/evening.mjs --n 160 --from 560000`, seeds from 1,270,000, five kinds of players, all levels). Until now only mornings had been compared with results. Brier score in the morning, in the evening after the player's own day, and on the next morning:

| | Follows the adviser | Plays another way |
|---|---|---|
| Classic: money | 0.102, 0.097, 0.098 | 0.110, 0.109, 0.106 |
| Classic: net worth | 0.102, 0.097, 0.098 | 0.110, 0.109, 0.106 |
| Classic: points | 0.090, 0.088, 0.084 | 0.040, 0.039, 0.035 |
| Classic: regions | 0.111, 0.112, 0.110 | 0.171, 0.157, 0.170 |
| Contested: money | 0.090, 0.088, 0.086 | 0.060, 0.057, 0.055 |
| Contested: net worth | 0.081, 0.080, 0.077 | 0.070, 0.068, 0.065 |
| Contested: points | 0.034, 0.032, 0.029 | 0.050, 0.049, 0.045 |
| Contested: regions | 0.089, 0.089, 0.084 | 0.058, 0.056, 0.055 |

The evening is better than the morning in 14 of 16 rows, the same in one and 0.001 worse in one. Before the repair the chance of somebody who follows the adviser climbed 3.7 points on average during the player's own day in matches for regions, and fell by 2.6 to 2.8 overnight. Two changes overnight remain. In the first week a follower's chance rises 2 to 5 points a night, because the forecast learns only then that the advice is followed. And from the second week on players who go their own way in Classic matches for regions are told 4 to 5 points more in the morning than the evening before; there the evening is nearer the truth.

**The arrows on the map**, where the rival probably goes next. In Classic matches the likeliest region is right in 51% (Easy), 92%, 87% and 78% (Expert) of the mornings, in contested ones, where it has more to choose from, in 33, 46, 43 and 40%; one region out of seven would be 14%.

## V12.0, final integration

**Speed, memory and saves (P17).** Whole matches in headless Chromium 159 on the same quiet container (4 cores), difficulty Medium, match number 4242, rival's pace "instant" unless it says otherwise. `node tools/speed.cjs <page> [--mode full] [--contested] [--deal 4242]` measures both versions; V11.0's page is played with `--older`. V11.0 was measured again with this script on the same day, because its own numbers in the plan (672 and 783 ms) came from another one and another day.

| | End Turn, median and worst | of it script | Redraws a day | Longest freezes while playing | Start of the match | Memory on day 1, 10, 20 and 29 |
|---|---:|---:|---:|---|---|---|
| V11.0, Explorer | 539 and 1,043 ms | 228 ms | 23 | 111, 100, 80 ms | 200 ms | 21.6, 39.1, 50.6, 62.1 MB |
| V11.0, Full | 702 and 1,156 ms | 355 ms | 23 | 146, 143, 142 ms | 388 ms | 27.4, 73.9, 116, 151.1 MB |
| **V12.0, Explorer** | **222 and 369 ms** | 85 ms | 21 | none over 50 ms | none over 50 ms | 17.4, 25.8, 26.6, 27.5 MB |
| **V12.0, Full** | **255 and 403 ms** | 127 ms | 21 | 73, 66, 62 ms | none over 50 ms | 24.2, 33.7, 35.1, 35 MB |
| V12.0, contested | 260 and 745 ms | 120 ms | 17 | 65, 59, 57 ms | none over 50 ms | 17, 24.3, 25.1, 26.1 MB |
| V12.0, contested, Full | 277 and 748 ms | 122 ms | 16 | 67, 58, 53 ms | none over 50 ms | 20.2, 25.8, 26.6, 27.7 MB |

- *End Turn* counts from the press until the next move is possible.
- *Longest freeze* counts everything that happens in a match, its start included. What such a match does not press stands in the next table.
- Opening the page is not in the budget and is reported here: the browser stands still for 0.26 to 0.29 seconds while it translates the game, once 0.40 (V11.0: 0.20 to 0.25). The first button is there after 0.7 to 0.9 seconds (V11.0: 0.6 to 0.9). The price of one file that works offline is that all of it has to be read first.

**Every other press.** In a whole match somebody takes the recommended move and ends the day. `tools/presses.cjs <page> --reopen` presses the rest: every tab, every layer of the map, all the adviser's questions, typed questions such as "Is it lost?" and "Which plan is best?", moves, morning cards and the end of the day with an answer still open. At last the page is loaded again and the match taken back up. Match number 4242, the longest time the page stood still after a press:

| Match | Presses | Longest |
|---|---:|---:|
| Contested, money, Medium, days 1 to 6 | 153 | 50 ms |
| Contested, money, Hard, days 18 to 22 | 134 | under 50 ms |
| Contested, points, Hard, days 1 to 6 | 161 | 62 ms |
| Contested, regions, Expert, days 1 to 7 | 184 | 57 ms |
| Contested, regions, Expert, days 25 to 29 | 142 | 62 ms |
| Classic, money, Medium, days 25 to 29 | 125 | under 50 ms |
| Classic, points, Medium, days 1 to 6 | 161 | 52 ms |
| Classic, regions, Hard, days 1 to 6 | 142 | under 50 ms |
| Phone (emulated), contested, regions, Expert, days 1 to 5 | 125 | 58 ms |
| Phone (emulated), Classic, money, Medium, days 1 to 5 | 114 | under 50 ms |

1,441 presses, 8 of them over 50 ms, none over 100. Loading the page again held it for 91 ms at most. The first run of this tool had found presses of 128 to 455 ms; the log tells which, and what was done.

| Budget | Asked | V11.0 | V12.0 | State |
|---|---|---|---|---|
| End Turn at "instant", median, Explorer and Full | at most 400 ms | 539 and 702 ms | 222 and 255 ms | PASS |
| Longest freeze in a match | at most 100 ms | 200 and 388 ms (its start), 111 and 146 ms (playing) | 73 ms in whole matches; 62 ms at 1,441 other presses | PASS |
| The rival's turn at the usual pace, skippable | 4 s | 8.0 s | 3.0 s (worst 3.5 s; contested 3.1 and 3.9 s), with "Skip" 0.5 s | PASS |
| Memory at the end of a Full match | at most 90 MB | 151 MB | 35 MB | PASS |
| Full save on day 29 | at most 420 KB | 702 KB | 387 to 397 KB in four matches with four characters and four levels, 399 KB on the largest day; contested 193 and 196 KB | PASS |
| A tab that is closed loses | at most the current turn | everything since the last save by hand | nothing after a finished move (`closed-tab.cjs`, six moments) | PASS |
| The same match on a computer four times slower | identical | not measured | the same scores on every morning of a whole Classic and a whole contested match | PASS |

On that slowed computer End Turn takes 632 (Classic) and 829 ms (contested) at the median, and single freezes reach 0.24 and 0.26 seconds. The budgets are met on a computer like this container, not on one four times slower. On physical phones nothing was measured: **UNVERIFIED**.

**The whole candidate, one more time.** `npm test` on the content that is delivered:

| Check | Result |
|---|---|
| Import blocks, load order, strict types, action types, style budget, list of settings | PASS: 341 source files, no block out of date, no name declared twice, no type error, no action without a handler, no more styles than before, the list of settings up to date |
| Self-tests and release check | 3,216 of 3,216 and 158 of 158, READY_WITH_WARNINGS (the same warnings as V11.0) |
| Unit tests (rulebook, forecast, planner, adviser, Co-Pilot, safety check, "Ask", saves) | 345 of 345 |
| Mounted tests (the real game, pressed) | 273 of 273 in 56 files |
| Golden matches: V11.0's and V11.1's rules, rulebook of V11.3, balanced and contested rules of V11.5, V12.0's planners | 14 of 14, 11 of 11, 4 of 4, 4 of 4, 8 of 8 identical; every replay of a journal has the live cash on every day |
| Older saves | 12 of 12, made by V11.0 to V11.5, play on exactly as in their own version |
| Browser | 11 of 11 (page without a network, closed tab, finished match, keyboard alone, 38 pictures, slow computer, presses at random, names and contrast, the same with large text, a finger at six sizes, first screen) |
| Release files | identical to a fresh build of the source |

**Whole matches in the real game.** The strength of the levels was measured in the lab, on the game's own rulebook without its screen. To see whether the real game plays the same, `tools/live/whole-match.mjs` played 672 matches in the mounted game with nothing but the button of the action bar (match numbers from 1910400 to 1911747, 48 for each cell, the four characters in turn):

| Against | Classic | Contested |
|---|---|---|
| Medium, money | 37 of 48 (77%; lab 72.7%) | 43 of 48 (90%; lab 91%) |
| Medium, challenge points | 33 of 48 (69%; lab 75.6%) | 43 of 48 (90%; lab 91.7%) |
| Medium, regions | 41 of 48 (85%; lab 82.7%) | 39 of 48 (81%; lab 76.8%) |
| Medium, net worth | 32 of 48 (67%; lab 72.7%) | 43 of 48 (90%; lab 88.8%) |
| Easy, money | 45 of 48 (94%; lab 94.7%) | 48 of 48 (100%; lab 100%) |
| Hard, money | 29 of 48 (60%; lab 62.3%) | 38 of 48 (79%; lab 79.5%) |
| Expert, money | 24 of 48 (50%; lab 52%) | 33 of 48 (69%; lab 65.4%) |

Together 528 wins where the lab's rates predict 531, with a spread of 10; no error in any match. Twelve more in Full mode and 24 contested ones played before were as clean (12 and 21 won). The dice are other ones than in the lab, so single matches cannot be compared. The table holds the eight Medium cells as they were played on the delivered content; with the same match numbers 360 ended exactly as before the last repairs, and 24 contested ones otherwise (20 for regions, 4 for points; 4 with another winner), because there the advice for an offer has changed where two answers are nearly equal.

**What the last measurements still found** (all repaired before the release)

- The start of a contested match stood still for 84 to 154 ms, depending on how long somebody had looked at the setup, and continuing a Full match on day 20 for 110 ms. The first morning is thought through in tasks of its own now, before the map is drawn.
- The first move of a match planned the first morning a second time, for nothing.
- `tools/speed.cjs` stopped with an error on V11.0's page when a match number was given.
- Questions about hope held the page for up to 374 ms, a late contested match for regions up to 455 ms when it was read back, and three smaller causes stopped it for 106 to 170 ms. No measurement had pressed them before (`tools/presses.cjs`).
- "Since last evening" compared with a number that differed from what the screen had shown in 166 of 270 evenings, by up to 19 points. Now it is the number that stood there, and a test follows six matches day by day.
- The bar "Fares, goods, wages" of "Why am I ahead?" hid the price of extra actions, often the largest cost of a match. Extra actions have a bar and a sentence of their own.
- "Why am I ahead?" took the whole page down when only one side owned a business.
- Rules somebody changes in the setup reached words nobody had read: "Win chance NaN%" and "You still have Infinity actions" without an action limit. Matches under unusual rules are played by tests now.
- What pictures of whole matches showed stands in the chapter about beta 2.

**Presses at random** (`tests/browser/anything.cjs`; five long runs of 8,400 presses each, on up to 2,276 different controls and 205 to 268 days of matches; `npm test` makes 1,250 every time). Two more runs of that length on the last pages, the second on the page that is delivered (`anything.cjs`, 14 sessions of 600 presses, seeds 542 to 555, 208 days), found nothing. The first five found what no planned test had asked for: two tabs of the older activity ledger ("Actor Profiles" and "Analytics & Metrics") took the whole game down in every version since V11.0, because they read numbers nobody computed; three "Copy" buttons said "Copied!" when the browser had refused; at 320 pixels the stakes in "Play for me" ran out of the screen, which the check of names and sizes could not see because it measured the wrong width; and the older settings page said "undefined" in two previews. All are repaired, the ledger counts what was really recorded, and `readable.cjs` tries every phone screen at 320 pixels as well.

**Self-test expectations that changed in V12.0** (each marked in the code; none removed): twelve tests count 607 settings instead of 606 or 67 instead of 66 in the group Help, because "Questions before risky moves" is new (`v110fa_18`, `v113sl_05`, `06`, `08`, `v114wg_20`, `33`, `36`, `v115dp_33`, `34`, `v116so_02`, `32`, `33`); `v99ss_01` and `v99ss_16` let the page remember what belongs to the device; `v99mr_02` compares an autosave with the shorter save; `v99ps_e51` expects at least 90 instead of 100 numbers with a fixed format, because the two repaired tabs of the ledger no longer print a dozen made-up figures; and the version pin.

**Recorded matches that changed.** The sets `older` and `balanced` are untouched since V11.5. In `rulebook` two matches of the goods rules were recorded again in beta 2, when buying goods became a move of the shared rulebook. `contested` was recorded again in beta 2, because the older page's own state rests behind the map: no move, roll or dollar changed. One of its four matches, `mapTraveller`, was recorded once more at the end: its scripted player follows the advice, and on day 19 two answers to an offer have the same win chance (98.5%); the tie goes to the other one now. `planning` belongs to V12.0 and was recorded again whenever its planners changed.

**Open after V12.0**

- "Ask" answers about seven of ten new questions in full, not eight (P11).
- Nothing was tried on physical phones and tablets, with a real screen reader, or by human players.
- The older play page still breaks the limits for buttons, text sizes and colours (P15). It goes in V12.1.
- Classic matches for regions: the win chance has a Brier score of 0.111 and 0.125 on two sets of unseen matches, the four characters are far from equal, and strong players mostly end these matches early by V11.0's rule.
- Whether the contested rules, the four levels, the decisions and the Co-Pilot's limits are *fun* cannot be told from simulations. `V12_DECISIONS.md` marks 65 decisions for a human playtest.
