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
