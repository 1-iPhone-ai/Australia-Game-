# 10. Advanced Statistical Analysis and Independent Adversarial Review

This chapter reports every statistic in `analysis/analysis_results.json`, with its n and its caveat. It then summarises the independent claim verification (`data/claim_verification.json`, 555 claims), the two adversarial reviews (28 methodology issues and 37 factual items, `verification/adversarial_resolution.json`) and the rules that changed as a result. It ends with what is still open.

How to read the numbers. All statistics were computed by `scripts/analysis.py` over the rows the research run could retrieve, so every count is a lower bound on what exists and every gap is an upper bound on what happened (calculated). Computed values carry the label "calculated" because they have no source row of their own. Their inputs keep their own evidence labels. Where the data is too thin the analysis returns an explicit `insufficient_data` result, and this chapter repeats that result instead of filling the gap. Judgements such as "transformative" are (inference).

## 10.1 Results at a glance

| Statistic | n | Result | Status / main caveat |
|---|---:|---|---|
| Legend balance rows counted | 310 of 380 rows | 282 source-backed (buff 109, nerf 62, rework 45, new 25) | (calculated); lower bound; 70 rows excluded (placeholders, group rows, rows lacking an entity or classification) |
| Weapon balance rows counted | 288 of 298 rows | 259 source-backed (nerf 103, buff 57, other 45, new 30) | (calculated); lower bound |
| Patch gaps | 111 gaps, 112 dated patches | mean 25.9 d, median 17, SD 23.8, range 1-105 | (calculated); registry is incomplete, so gaps are upper bounds |
| Season duration | 30 seasons (S01-S30) | mean 92.9 d, median 91, range 78-126 | (calculated); S01 end inferred |
| First half vs second half of seasons | 15 vs 15 | Mann-Whitney U = 141.5, p = 0.2142 | No detectable difference; descriptive only |
| Event duration | 36 of 42 events | mean 19.6 d, median 21, range 14-49 | (calculated); retrieved events only |
| Game-mode longevity | 11 of 31 modes | median 1,382 d, range 2-2,874 | (calculated); measures time since introduction, not availability |
| Pick-rate concentration | 115 observations, 49 sets | **No set qualified** (0 sets with 8+ legends; largest has 6) | `insufficient_data` |
| Cross-set correlation | 0 pairs | **Insufficient** | No article has two scopes or tiers with 8+ common legends |
| Pre/post balance effect | 0 pairs | **0 eligible pairs** | No effect of any balance change on popularity can be estimated |
| Weapon lethality (S31) | 19 of 37 weapons computable; 3 fully source-backed | Havoc 224 DPS (theoretical) | Theoretical body-shot values only |
| TTK trend across seasons | none | **Not computed** | Weapon set and stat coverage differ per season |
| Population | 1 to 30 observations per metric (Steam peak CCU has 30) | Isolated observations only | No percent changes, no trend |

![Season durations. Days from season start to the day before the next season starts; red would mark seasons whose dates are disputed between sources, but the analysis flags none.](../figures/F16_season_duration.png)

## 10.2 Balance-change counts

Counted rows are non-placeholder, non-group rows with an entity and a classification. The "source-backed" subset keeps only rows whose status is official, corroborated or 3rd-party, so it drops DISPUTED, estimate and recall rows. Per-season and per-entity tables use these counts. Only 64 of 380 legend rows and 89 of 298 weapon rows have numeric before and after values (calculated), so most "changes" are qualitative.

| Classification | Legend rows (all counted) | Legend (source-backed) | Weapon rows (all counted) | Weapon (source-backed) |
|---|---:|---:|---:|---:|
| buff | 114 | 109 | 61 | 57 |
| nerf | 68 | 62 | 116 | 103 |
| rework | 50 | 45 | 7 | 7 |
| new | 29 | 25 | 34 | 30 |
| other | 27 | 20 | 52 | 45 |
| removal | 6 | 5 | 9 | 8 |
| bugfix | 9 | 9 | 1 | 1 |
| mixed | 6 | 6 | 2 | 2 |
| revert | 1 | 1 | 6 | 6 |
| **Total** | **310** | **282** | **288** | **259** |

What the counts do and do not say:

- A count of documented nerfs is not a measure of weakness, and a count of buffs is not a measure of strength. The most documented legends are Crypto and Newcastle (20 rows each), then Revenant (19). The most documented legend buffs are Newcastle (14), Revenant (10) and Vantage (10). The most documented legend nerfs are Conduit (7), Axle (6), then Valkyrie and Seer (5 each). The most documented weapon nerfs are the C.A.R. SMG (13), Nemesis (9), Wingman (8) and 30-30 Repeater (8). These are retrieval counts (calculated), and Appendix D lists the full rankings.
- Season clusters mostly reflect which patches were retrievable. S16 has 19 legend reworks, and 14 of its source-backed rework rows are class reassignments (field `ability` = class, corroborated). S31 has 58 counted weapon rows, 30 of them nerfs, and 36 of its 53 source-backed weapon rows carry the Cipher launch patch id. S31 also has the highest documentation density of any season (96 rows, 10 of them patch rows), so its high counts do not show a larger real change volume.
- 24 legend rows and 22 weapon rows have no season id ("unassigned" in the analysis).
- Per-entity tables still contain a few group-like entities that were not flagged `is_group_row` (for example `fortified-legends`, `all-assault-rifles`, `smg-class`, `lmg-class`, `energy-weapons`, `light-ammo`). They hold 1 to 2 rows each and were left in.
- The largest numeric changes are arithmetic on retrieved before and after values and are not comparable in magnitude. Revenant "revive health" +4,900% is a move from 1 HP to 50 HP (3rd-party, [GameSpot](https://gamespot.com/articles/apex-legends-the-old-ways-update-gives-revenant-so/1100-6475744/)), and Bloodhound scan range +200% is derived from the text "tripled" (corroborated). Neither has a season id.

![Counts of retrieved, source-backed change rows by Legend and classification; Legends with sparse retrieval are under-counted.](../figures/F03_legend_balance_by_legend.png)

## 10.3 Patch cadence and season duration

**Patch cadence.** The patch table has 168 rows. After removing 26 announcement-only, future-dated or placeholder rows, 142 patches remain (by registry type: launch 32, hotfix 27, other 23, event 19, midseason 16, server-side 12, ranked 9, mode 2, revert 2). They fall on 112 distinct dates between 2019-02-04 and 2026-12-16, giving 111 gaps with mean 25.9 days (bootstrap 95% CI 21.6-30.5), median 17, SD 23.8, minimum 1 and maximum 105 (calculated). The bootstrap treats retrieved dates as independent draws from an undefined universe. The methodology review advised dropping the interval (M21), so read it as descriptive only. The 19 patch rows with DISPUTED status are 13.1% of assessable patch rows (Appendix F).

**Season duration.** Duration is the days from a season's start to the day before the next one starts. S00 and the running S31 are excluded (calculated).

| Group | n | Mean | Median | SD | Range | Bootstrap 95% CI of mean |
|---|---:|---:|---:|---:|---|---|
| All seasons S01-S30 | 30 | 92.9 | 91 | 9.1 | 78-126 | 89.8-96.3 |
| First half S01-S15 | 15 | 95.2 | 91 | 11.1 | 78-126 | 90.2-101.2 |
| Second half S16-S30 | 15 | 90.5 | 91 | 6.2 | 84-105 | 87.7-93.8 |

The two halves are not distinguishable at this sample size (two-sided Mann-Whitney U = 141.5, p = 0.2142). I reproduced this result from the per-season values. It is descriptive and implies no cause. Thirteen of 30 seasons last exactly 91 days and six last 84 days. The longest is S03 (126) and the shortest is S06 (78). The second half is less variable (SD 6.2 against 11.1), but the data does not support "seasons got shorter". Two boundary caveats apply. The end of S01 was never officially announced, and outlets disagree on the date (the verifier note on [Inverse](https://www.inverse.com/article/54369-apex-legends-season-2-release-date-time-characters-changes-cost-challenges-and-more) lists June 18, June 17 and June 4 from three outlets; the row keeps 2019-06-18 as `end_date_reported`). The 105-day S01 figure comes from the S02 start (2019-07-02) under a medium-confidence correction (AF-01, inference). The analysis lists no disputed season dates (`disputed_season_dates` is empty). Consolidation resolved six DISPUTED season rows to the official EA value by a rule (see 10.12), so the absence of flagged disputes does not mean that sources agree.

![Patch frequency and balance adjustments per season. Counts reflect what the research run could retrieve and measure documentation density.](../figures/F02_patches_and_balance_per_season.png)

## 10.4 Events and game modes

**Events.** After removing non-event rows (C030/C031) and merging duplicates (C090), `events.json` holds 51 rows, 9 of which are UNAVAILABLE placeholders. The analysis registers the other 42 events, and 36 of them have both dates. Duration has mean 19.6 days (bootstrap CI 17.5-22.0), median 21, SD 6.9, range 14-49 (calculated). The distribution is clustered: 15 events last 14 days, 15 last 21 days, 4 last 28 days, 1 lasts 20 days and 1 lasts 49 days. The 49-day outlier is "Death By Design" (S25), whose class label is marked UNVERIFIED wording (3rd-party). Events per season range from 0 to 6, and S26 has 6, but counts reflect retrieval depth, so no trend in event frequency is drawn. The 42 events carry 27 distinct verbatim classification labels, which are kept as published, so no comparison by event type is possible. No claim is made that events changed engagement (M16).

**Game modes.** 31 modes are registered (permanent 8, LTM 16, discontinued 2, returning 5). Longevity could be computed for 11: median 1,382 days, mean 1,303.5, SD 1,157.4, range 2 (Gold Rush Duos) to 2,874 (Battle Royale Trios and the Training/Firing Range). The method counts days from introduction to the removal date, or to 2026-12-18 for permanent and returning modes. That measures time since introduction, not time available. Two rows need care. "Shadow Royale" uses 2021-10-12 as its introduction, and the verifier contradicted this as the event start. The mode first appeared in 2020 and its 2021 run was 2021-10-26 to 2021-11-02 (verifier evidence: [Charlie INTEL](https://charlieintel.com/apex-legends-halloween-event-skins-start-date-ltm/133066); the row is now DISPUTED). Its 1,893-day figure is therefore an artefact. Sources also disagree on whether Wildcard is permanent (verifier note CV0269).

![Event duration comparison; only events with documented start and end dates.](../figures/F05_event_durations.png)

## 10.5 Pick rates, concentration, correlation and pre/post effects

**Inventory.** There are 115 source-backed numeric pick-rate observations in 49 observation sets. A set is one source article by scope, tier, window and metric. No set has 8 or more legends, and the largest has 6. The rule for computing concentration (HHI and effective number of legends) requires 8 or more unique legends and a total between 85 and 115. **No set qualified, so no concentration statistic exists** (`insufficient_data`).

The best-covered set is one Sportskeeda article (general battle royale, all tiers, [May 2025](https://www.sportskeeda.com/esports/apex-legends-pick-rates-all-legends-tierlist-may-2025)). It lists six legends: Ash 22.7, Sparrow 12.6, Pathfinder 9.6, Catalyst 0.5, Caustic 0.4 and Seer 0.3, which sum to 46.1 (calculated). That is far from a full distribution, and the review flagged the Seer and Caustic tail values (0.3 and 0.4) as probable filter or denominator artefacts of a search-summary retrieval (M02). The set appears below only as an illustration of what the data looks like. It is a self-selected tracker population, not the player base (3rd-party).

![Legend pick rates for the best-covered single source set. One article, one scope and window only; the tracker population is a self-selected subset of players.](../figures/F12_pick_rates_best_set.png)

**Cross-set correlation.** Insufficient. No article gives two scopes or tiers of the same metric and window with 8 or more common legends, so neither a Pearson nor a Spearman coefficient was computed.

**Pre/post balance effects.** The analysis found 0 eligible pairs. A change qualifies only if the same source, scope, tier and metric has an observation entirely before and entirely after a dated, source-backed change. The reviewer's recount found that only 6 of 115 numeric rows carry both observation dates, so the zero is largely a missing-date result (M03). A loose season-level match yields 6 candidate episodes (Ash S24, Bangalore S26, Octane S27, Seer S29, Bloodhound S30, Loba S31). None is clean: pre and post come from different or unstated trackers, 1 to 15 seasons apart, with other changes in between. The database therefore cannot show that any buff, nerf or rework changed popularity, and this report makes no such claim. The analysis also returns `insufficient_data` for popularity change within the same domain, scope, tier and metric.

**Tier and current coverage.** Ranked-tier pick-rate coverage is 15 observations across six tier labels (bronze, gold, platinum, diamond, predator, and master and predator combined). The tier heatmap (F13) was not generated because there were fewer than 5 Legends with a tier observation, or fewer than 20 tier observations in total (15 observed). For S30-S31 there are 16 current observations (general battle royale 11, Predator ranked tier 4, ranked overall 1). No source-backed pick rates by ranked tier sufficient for comparison were retrieved.

**Pick versus win.** The methodology review found that pick rate and win rate are not positively associated in the only snapshots that have both (S31 Predator top-100, n = 3, Spearman rho -0.5; S30 general, n = 4, rho -0.4, M01). The rho values are the reviewer's own calculation (not in `analysis_results.json`), with p = 0.67 and p = 0.60. With n of 3 or 4 these are descriptions and not inference. In the three-legend S31 Predator snapshot, Valkyrie has the lowest pick rate (0.9%) and the highest win rate (56.3%). These tracker win-rate-like metrics for top-100 Predator players are of unverified definition (M24). Pick rate must not be read as strength, and low pick rate must not be read as weakness (M01, M02).

## 10.6 Weapon lethality (S31, theoretical)

The analysis registers 37 weapons. 19 have enough inputs to compute theoretical body-shot values. Only **3 have all inputs source-backed** (calculated).

| Weapon | Theoretical DPS (body) | Body-shot TTK vs 200 HP | Damage per magazine | Oldest input age |
|---|---:|---:|---:|---|
| Havoc | 224.0 | 0.804 s | 580 | 0 seasons |
| L-STAR EMG | 190.0 | 1.000 s | not computed | 6 seasons carried forward |
| Longbow DMR | 78.0 | 2.308 s | 720 | 0 seasons |

Across all 19 computable weapons, DPS ranges from 62.5 (Kraber, an input carried forward 14 seasons) to 224 (Havoc). The other 16 rest on at least one DISPUTED or unverified input. Three further cautions:

- The verifier contradicted the Mastiff S31 body damage of 95 behind its 104.5 DPS. [Dexerto](https://www.dexerto.com/wikis/apex-legends/weapons/shotgun/mastiff-shotgun/) lists 88 (8 pellets x 11). At 88 and the same 1.1 shots per second the figure would be 96.8 (calculated). The 95 row is DISPUTED.
- The RE-45 magazine value of 20 was contradicted. Sources give 18 (Dot Esports) and 16 (Liquipedia). The RE-45 damage per magazine of 350 equals 14 x 25, which matches a DISPUTED level-3 magazine row (inference).
- These values ignore recoil, accuracy, burst, charge and spin-up delays, reload (except the sustained metric) and headshots. They are not measures of in-game effectiveness. No weapon usage evidence exists. All 9 `weapon_usage` rows are UNAVAILABLE.

No cross-season TTK trend is computed (`ttk_trend` = `insufficient_data`). The weapon set and stat coverage differ per season, and earlier series were forward-filled values and not observations (M09). Appendix C lists the table.

![Current weapon lethality (theoretical); only weapons with complete damage and rate-of-fire inputs appear (19 of 37).](../figures/F09_weapon_current_lethality.png)

## 10.7 Player population

Population is reported as isolated, scope-labelled observations. The first-to-last percentage changes in the earlier analysis were deleted (M08). Steam concurrent players, EA-reported cumulative players and third-party monthly-active estimates are different metrics and are never combined.

| Metric (scope) | n | Selected observations | Status mix and caveat |
|---|---:|---|---|
| Steam peak CCU (Steam only, not cross-platform) | 30 (4 undated; includes repeated readings of the same value from different articles) | 100,000 threshold (2020-11); 393,116 (2022-02, 3rd-party); 511,676 (2022-08, corroborated); 610,433 (2023-02-15, 3rd-party); **624,473 (2023-02-18, corroborated, [SteamDB](https://steamdb.info/app/1172470/charts))**; 325,502 (2026-05-09, corroborated); 263,888 (2026-11, 3rd-party) | DISPUTED 9, 3rd-party 8, estimate 7, corroborated 6. The five values for the Season 9 launch window (2021-05-04 to 05-06) range from 241,882 to 330,879 and are all DISPUTED |
| Steam average CCU | 10 | 185,000 (2024-02, estimate); 128,964 (2026-05, 3rd-party); 103,951 (2026-11, 3rd-party) | Mostly estimates; one calculated value |
| Reported players, all platforms (cumulative) | 5 | 25M (first week, corroborated); 50M (first month, corroborated); 100M "ever" (2021, official, [EA results](https://www.ea.com/news/electronic-arts-reports-q4-fy21-financial-results)) | Cumulative, so not comparable with concurrency. 70M is 3rd-party |
| Concurrent, all platforms | 1 | 2M lower bound (2019-02-09, corroborated) | Single observation |
| Monthly active users | 2 | 20M and 22M (2026, estimate) | Two competing 3rd-party estimates for the same window, no source URL |
| Steam decline claims | 3 | -62.9% (calculated, Feb to Dec 2024, from two rounded monthly-peak estimates); 70% and 75% (estimate) | Media-reported; windows and baselines are unstated or differ (one is undated) |
| Mobile revenue and installs | 5 | Lifetime installs 36.2M (DISPUTED); lifetime revenue US$36.2M and US$40M (DISPUTED) | Disputed; 2022 revenue US$29M and launch-month installs 15.4M are 3rd-party |

Population evidence quality is weak. Of 88 rows, 16 are placeholders, 18.1% of assessable rows are DISPUTED, 6.9% are official and only 69.4% cite any source (Appendix F). An all-time Steam peak, a decline rate or a "player base" size cannot be asserted from this data. The highest retrieved dated observation is a reading in the retrieved set, not a verified record.

![Player population observations; isolated dated observations by metric and scope, no lines drawn.](../figures/F14_player_population.png)

## 10.8 Documentation density, evidence quality and coverage

**Season ranking.** Seasons are ranked by documented rows (patches plus legend-change rows plus weapon-change rows). The top five are S31 (96), S16 (41), S30 (41), S29 (38) and S20 (35). The lowest include S11 (2) and S15 (4). This measures retrieval effort and coverage, not volume of change, so it is labelled documentation density (M18). The research flag "transformative" attached to some seasons is an (inference) and not a published classification.

**Legends.** There are 28 Legends: 8 at the launch period (S00), then at most one per release season through S15, and later releases in S17, S19, S21, S25 and S29. Current classes: Skirmisher 8, Support 6, Recon 5, Assault 5, Controller 4. No class-level balance conclusion is drawn (M28). Class history for Valkyrie, Horizon and Mirage is still DISPUTED or unresolved (AF-31).

**Evidence quality.** Shares are over assessable rows (placeholders excluded). "Corroborated" means status CORROBORATED, and "any citation" counts any attached source, including single-source rows. A cited row is not a verified row. The block covers 20 datasets. The table shows 14 of them, and Appendix F has all 20.

| Dataset | Assessable rows | Official | Corroborated | Any citation | DISPUTED |
|---|---:|---:|---:|---:|---:|
| seasons | 32 | 81.2% | 15.6% | 100% | 0.0% |
| patches | 145 | 45.5% | 17.2% | 97.2% | 13.1% |
| legends | 28 | 53.6% | 39.3% | 100% | 7.1% |
| legend_changes | 330 | 11.8% | 14.8% | 96.4% | 6.1% |
| legend_pick_rates | 150 | 0.7% | 2.0% | 94.0% | 15.3% |
| legend_performance | 20 | 0.0% | 0.0% | 75.0% | 20.0% |
| weapon_stats | 490 | 2.2% | 14.1% | 87.8% | 28.2% |
| weapon_changes | 288 | 17.4% | 17.4% | 95.1% | 5.2% |
| events | 42 | 21.4% | 21.4% | 88.1% | 2.4% |
| ranked_distribution | 28 | 0.0% | 0.0% | 75.0% | 21.4% |
| competitive_meta | 115 | 1.7% | 25.2% | 87.8% | 13.0% |
| player_population | 72 | 6.9% | 19.4% | 69.4% | 18.1% |
| equipment | 65 | 12.3% | 10.8% | 49.2% | 10.8% |
| maps | 32 | 3.1% | 40.6% | 78.1% | 3.1% |

Statistics that carry the least evidence are exactly the ones readers ask about most: pick rates (0.7% official, 15.3% DISPUTED), win and performance rates (no official or corroborated rows), rank distributions (none) and weapon stats (28.2% DISPUTED).

![Evidence composition by dataset: share of rows per verification status.](../figures/F11_evidence_quality.png)

## 10.9 Independent claim verification

The ledger holds 555 claims. The first round (V01-V09) holds 258 and the gap-fill-2 round (V10-V18) holds 297. `analysis/METHODS.md` still quotes only the 258-claim figure. The sample is stratified and purposive, so its rates must not be generalised to the database.

| Verdict | Claims | Share of 469 checked |
|---|---:|---:|
| CONFIRMED | 215 | 45.8% |
| PARTIALLY_CONFIRMED | 154 | 32.8% |
| UNVERIFIABLE | 85 | 18.1% |
| CONTRADICTED | 15 | 3.2% |
| NOT_CHECKED | 86 | excluded (80 notes cite budget) |

Verdicts by dataset (ledger counts, calculated):

| Dataset | Claims | Confirmed | Partial | Contradicted | Unverifiable | Not checked |
|---|---:|---:|---:|---:|---:|---:|
| legend_changes | 72 | 27 | 12 | 3 | 18 | 12 |
| weapon_changes | 60 | 22 | 20 | 1 | 11 | 6 |
| seasons | 52 | 17 | 25 | 0 | 2 | 8 |
| competitive_meta | 46 | 29 | 7 | 0 | 5 | 5 |
| player_population | 44 | 14 | 14 | 2 | 5 | 9 |
| patches | 32 | 13 | 6 | 1 | 2 | 10 |
| legends | 28 | 13 | 5 | 0 | 2 | 8 |
| technical_changes | 28 | 13 | 4 | 2 | 3 | 6 |
| weapon_stats | 26 | 7 | 12 | 2 | 5 | 0 |
| legend_pick_rates | 22 | 6 | 6 | 0 | 10 | 0 |
| ranked_rules | 22 | 2 | 17 | 0 | 0 | 3 |
| gameplay_changes | 20 | 6 | 2 | 1 | 2 | 9 |
| events | 16 | 11 | 1 | 0 | 3 | 1 |
| equipment_changes | 16 | 7 | 4 | 0 | 5 | 0 |
| equipment | 10 | 3 | 5 | 0 | 0 | 2 |
| loot_pools | 10 | 4 | 3 | 0 | 3 | 0 |
| legend_performance | 8 | 4 | 0 | 0 | 4 | 0 |
| game_modes | 8 | 2 | 2 | 1 | 0 | 3 |
| ranked_distribution | 8 | 5 | 3 | 0 | 0 | 0 |
| legend_abilities | 8 | 3 | 3 | 1 | 0 | 1 |
| legend_stats | 8 | 2 | 0 | 1 | 5 | 0 |
| maps | 6 | 2 | 1 | 0 | 0 | 3 |
| matchmaking_changes | 5 | 3 | 2 | 0 | 0 | 0 |

**Verdict by recorded label** (checked claims only, calculated). Official claims: 85 checked, 57.6% confirmed, 30.6% partial, none contradicted, 11.8% unverifiable. Corroborated: 60 checked, 63.3% confirmed, 31.7% partial, none contradicted. 3rd-party: 204 checked, 48.5% confirmed, 24.5% partial, 2.9% contradicted, 24.0% unverifiable. DISPUTED: 84 checked, 60.7% partial, 3.6% contradicted. Recall-only rows (RECALL_UNVERIFIED): 9 checked, **4 contradicted**, 1 confirmed. None of the contradicted claims was recorded as official or corroborated, and the 4 contradictions among 9 recall rows are the highest contradiction rate of any label. The sample is small and purposive, though, and confirmation rates do not separate the labels cleanly (official 57.6% confirmed, 3rd-party 48.5%), so the labels are at best weak guides. Nearly a third of official claims had at least one element that could not be fully confirmed. Of the 215 CONFIRMED verdicts, 150 are flagged independent of the original source, 59 are not and 6 are unrecorded.

**The 15 contradicted claims** (each is also a row-level `independent_check`):

| Claim | Recorded label | What the verifier found | Handling |
|---|---|---|---|
| CV0105 Gibraltar class change in S09 | recall | Support reclassification was in S16 | Corrected (C012) |
| CV0114 Evo shield introduced in S05 | recall | First appeared S04 as an event item; default armour in S06 | Not corrected |
| CV0126 Hemlok base magazine 18 to 21 | estimate | Base 18 unchanged; 21 was the white-magazine value | Not corrected |
| CV0161 Mastiff body damage 95 | DISPUTED | 88 total (8 x 11) | Not corrected |
| CV0171 RE-45 base magazine 20 | DISPUTED | 18 or 16 depending on source | Not corrected |
| CV0234 Shadow Royale introduced 2021-10-12 | 3rd-party | Event start, not the mode's; mode dates from 2020 | Not corrected |
| CV0246 Cross-play introduced S14 (2022) | recall | Beta began 2020-10-06 (S06) | Not corrected |
| CV0247 Native PS5/Xbox Series versions in 2021 | recall | Launched 2022-03-29 | Not corrected |
| CV0250 Ignite midseason dated 2023-09-12 | 3rd-party | Went live 2024-01-09 | Corrected (C001) |
| CV0300 Catalyst line-of-sight requirement removed | 3rd-party | Notes describe a requirement, so direction appears reversed (moderate confidence) | Corrected (C060) |
| CV0307 Wattson shield regen timer 1 to 2 s | DISPUTED | Rate doubled (1 to 2 per second); moderate confidence, reports somewhat conflicting | Corrected (C061) |
| CV0446 Cheaters banned "800,000" | estimate | Headline rounding of the 2019 770,000 figure | Row deleted (C063) |
| CV0453 770,000 bans dated 2024-06-30 | 3rd-party | Reported 2019-05-03 ([Engadget](https://www.engadget.com/2019/05/03/apex-legends-blocked-cheater-accounts/)) | Corrected (C062) |
| CV0545 Ballistic tactical rework to silence and slow | 3rd-party | Overheat changes only; silence idea only in a fan proposal | Corrected (C077) |
| CV0548 Rampart tactical cooldown 25 s | 3rd-party | 20 s in two sources | Corrected (C078) |

Seven of the 15 have no correction. They carry the verifier's value in `independent_correct_value` and a CONTRADICTED `independent_check` on the row. Their labels are RECALL_UNVERIFIED (3), estimate (1) and DISPUTED (3, including Shadow Royale, the one automatic demotion).

**Systematic issues the verification found:**

1. **Announcement date versus go-live date.** At least four ledger notes (CV0285, CV0289, CV0332, CV0342) say the recorded date is when notes were published or an event was announced, not when the change went live. An example is the S29 midseason notes published June 22 with the patch live June 23. For Hemlok Breach the verifier notes that official status "stands only for existence", not the date. Related audit items are AF-05 (pre-season announcement rows), AF-35 (future-dated rows) and the 26 announcement or future rows excluded from cadence. Sources also differ by one day on season and event boundaries (timezone or inclusive-day convention).
2. **Status labels resting on search summaries.** All research ran on search-result summaries and not fetched pages. The first catalogue dossier says official status "means a search result attributed the fact to the EA help page text" (`dossiers/catalog-seasons-events-modes.md`). At least 20 verifier notes explicitly mention a snippet (6 confirmed, 7 partial, 7 unverifiable; a keyword count over the ledger notes, so a floor). Single-source "corroborated" status produced by this route is probably weaker than two independent sources found by the original agent (inference). Consolidation promoted 58 rows from 3rd-party to corroborated on a single verifier's confirmation, and demoted 1 to DISPUTED.
3. **Recalled and estimated dates and seasons.** Four of the nine checked recall rows were contradicted, and all four concern the year or season in which something happened. Dates placed by estimate or ordering were wrong in AF-03 (an Ignite patch placed before its season began) and CV0453 (a 2019 figure placed in 2024).
4. **Metric mislabelling.** Rate versus timer (CV0307), a rounded headline treated as a second observation (CV0446) and a magazine tier mistaken for a base value (CV0126). For CV0161 the verifier found no source for 95 and found 88 as a total (8 x 11 pellets), and could not say why the row differs.
5. **Partial verdicts concentrate where precision matters.** 17 of 22 ranked-rules claims and 25 of 52 season claims were only partially confirmed, typically because one element (often an end date, start date or numeric detail) could not be checked.
6. **Coverage by budget.** 86 claims were not checked (80 cite budget), including 8 of 28 Legend rows and 10 of 32 patch rows. The notes cite search budget as the reason.

## 10.10 Adversarial methodology review (28 items)

The methodology review attacked the interpretation of the statistics. The resolution ledger records 14 items as FIXED and 14 as LIMITATION STATED. Limitation means the weakness cannot be repaired with retrieved data and is disclosed. Severity is 12 high, 13 medium and 3 low.

| Resolution | Items | What changed, with before and after values |
|---|---|---|
| FIXED (14) | M03, M05, M07, M08, M09, M10, M14, M15, M17, M18, M21, M22, M23, M27 | **Concentration (M07):** one composite "set" of 11 legends with HHI 1,871 was an artefact of grouping undated rows, and now no set qualifies. **Population (M08):** a +106.7% Steam change, +300% reported players and similar were deleted. **TTK (M09):** a pre-S31 trend of forward-filled values was dropped, and S31 values carry provenance flags. **Events (M17):** n 41, mean 21.1 d became n 36, mean 19.6 d after non-event rows were removed and duplicates merged (AF-24, AF-27). **Cadence (M21):** mean 32.1 and median 14.5 d, last date 2027-01-05, became mean 25.9, median 17 and last 2026-12-16. **Season duration (M22):** mean 92.0 and a "got shorter" reading became mean 92.9 and p = 0.214. **Pick-rate sets (M05, M23):** four pick metrics kept separate, sets keyed by article, scope, tier, window and metric. **Evidence shares (M27):** "source-backed" split into any-citation and corroborated shares. **Season ranking (M18):** relabelled documentation density. **Pre/post (M03):** strict same-source rule, 0 pairs. **Steam (M14, M15):** labelled Steam-only, F14 redrawn without connecting lines. **Lethality (M10):** theoretical caveat and input provenance on every table |
| LIMITATION STATED (14) | M01, M02, M04, M06, M11, M12, M13, M16, M19, M20, M24, M25, M26, M28 | Popularity is not strength (M01, M02). Simultaneous changes confound any single cause (M04). Tracker populations are self-selected (M06). Weapon usage evidence is thin, 9 rows (M11). Ranked systems are not comparable across seasons (M12). ALGS presence is not translated into pubs or ranked strength (M13). No claim that events changed engagement (M16). No "worked or failed" verdicts on balance decisions (M19). Cross-era comparisons carry warnings (M20). Predator "win rates" are not legend-strength evidence (M24). Weekly-change blended snapshots are not used (M25). Secondary-site pick rates keep their own definitions (M26). No class-level conclusions (M28) |

## 10.11 Adversarial factual review (37 items)

The factual review raised 37 items: 15 high, 13 medium and 9 low severity. The evidence basis was external search for 19, internal data consistency for 10 and no new evidence for 8 (logic or cross-dataset contradiction). Resolution: **30 FIXED, 2 FIXED at medium confidence, 2 PARTLY FIXED, 2 NO CHANGE (false positives) and 1 RESOLVED**. By dataset the items fall in seasons (11), patches (5), legend changes (4), events (4), weapons (3), legends (3), game modes (2) and one each in weapon changes, maps, population, matchmaking and a cross-dataset date-semantics item. An internal-consistency audit (`verification/internal_consistency_issues.json`) also flagged 6 items: 2 were real date errors (a 2023-09-12 Ignite midseason patch, and the 14-day S01/S02 gap from the S01 end date), 2 were date-window flags (the June 20 PC client update, flagged only because of the S01 end date, and a pre-season announcement row, handled under AF-05) and 2 were false positives (see AF-06 and AF-07 below).

| Theme | Items | Outcome |
|---|---|---|
| Season boundaries and durations | AF-01, AF-02, AF-22, AF-37 | Single convention (end = next start - 1 day); S01 now ends 2019-07-01 (105 days); 27 of 30 stored durations had been off by one |
| Derived new-item ids on seasons | AF-08 to AF-14 | Season `new_legend/weapon/map` ids now derive from the entity tables; E-District added to S22 (2024-08-06) |
| Patch dates and rows | AF-03, AF-04, AF-05 | Ignite midseason moved from an estimated 2023-09-12 to 2024-01-09; duplicate merged; announcement rows typed and excluded |
| Weapon and map identity | AF-15, AF-16, AF-17, AF-18 | 46 weapon rows became 37 via an alias map; 6 battle-royale maps counted; Havoc release 2019-02-20 (medium confidence); 15 launch weapons stay recall-only with the launch date |
| Legend class history | AF-19, AF-28 to AF-32 | Class remap rows moved to S16 (2023-02-14, medium confidence). Revenant and Ballistic corrected; **AF-31 partly fixed**: Valkyrie and Horizon pre-S16 classes remain DISPUTED and Mirage unresolved |
| Mode, event and population rows | AF-20, AF-21, AF-24 to AF-27, AF-33 to AF-35 | Ranked BR date fixed to 2019-07-02; non-event rows deleted; events merged 59 to 51; date-to-season rule; future-dated rows flagged |
| Narrative fields | AF-23 | S12-S31 season summaries filled by gap-fill 2 |
| Conflict flags | AF-36 | **Partly fixed**: patch name variants no longer force DISPUTED; the Eclipse merged-facts row was not split |
| False positives | AF-06, AF-07 | Mad Maggie fire damage taken 100 to 50 and Charge Rifle selectfire penalty 40 to 25 are buffs as recorded; no change |

## 10.12 Rule changes made

| Change | Where | Effect |
|---|---|---|
| Season end = next start - 1 day, duration inclusive; original end kept in `end_date_reported` | `consolidate.py` | 18 end dates normalised; all duration statistics recomputed |
| Season DISPUTED resolved to official when an EA page is the source and no field conflict remains | `consolidate.py` | 6 seasons resolved; third-party boundary differences of one day no longer show as disputes |
| Date wins over reported season (1-day tolerance); future-dated rows flagged, leaks marked | `consolidate.py` | 23 rows reassigned (mostly population, plus matchmaking, competitive and technical rows) |
| Weapon alias map; map category with 6 BR maps; events merged on `event_id` | `consolidate.py` | Weapons 46 to 37; events 59 to 51 |
| Correction layer (`corrections.json`) | 47 corrections (25 from adversarial items, 21 from verifiers, 1 from gap-fill 4) | 71 row changes; 8 rows deleted (`corrections_deleted_rows.csv`); every change stamped on the row |
| Correction with an evidence URL sets status official if the URL is on ea.com, otherwise 3rd-party | `consolidate.py` | Label follows the URL domain, not a reviewed page |
| Verification outcomes change status: single independent CONFIRMED moves 3rd-party to corroborated; CONTRADICTED moves to DISPUTED, unless a correction applies | `consolidate.py` | 58 promotions, 1 demotion |
| No-recall rule: pick rates, win rates, usage, population, competitive and rank data may not use recalled values, and a statistic with no source URL is quarantined | `consolidate.py` | 4 rows quarantined (`quarantine.csv`), all four for having no source URL |
| Pick-rate sets keyed by article, scope, tier, window and metric; concentration needs 8+ legends summing to 85-115 | `analysis.py` | 0 qualifying sets |
| Patch cadence excludes announcements, future dates and placeholders | `analysis.py` | 26 rows excluded |
| Population percent changes deleted; TTK trend dropped; season rankings relabelled documentation density; evidence shares split | `analysis.py`, figures, dashboard | Isolated observations only |

## 10.13 What remains open

- **The evidence base is search summaries.** Every label, including official, means a search result attributed a fact to a source, not that a page was read. The 258 versus 555 claim count is still stale in `analysis/METHODS.md`.
- **Verification is partial.** 86 of 555 sampled claims were not checked and 85 were unverifiable. 154 were only partly confirmed. 7 of the 15 contradicted rows (Evo timing, Hemlok and RE-45 magazines, Mastiff damage, Shadow Royale, cross-play and the PS5/Xbox Series launch) have no correction. The contradicted Mastiff damage value still feeds the S31 lethality table, the RE-45 row rests on DISPUTED magazine values (not the contradicted base value of 20), and the Shadow Royale row still feeds the mode-longevity statistic. Rates in 10.9 describe a purposive sample and cannot be extrapolated.
- **Unresolved facts.** Valkyrie, Horizon and Mirage class history; the Eclipse merged-facts patch row; the S01 end date (inference, medium confidence); the Havoc release date (medium confidence); 15 launch weapons recall-only; Devotion has no release date; Wildcard's permanence; and the 1-day Techno Terror end difference (AF-27, not resolved by search).
- **Statistics the data cannot support.** Pick-rate concentration, cross-tier correlation, any pre/post balance effect, cross-season TTK, weapon usage and tier-level pick rates cannot be computed (pre/post and cross-set return 0 eligible and 0 pairs). The zero for pre/post means "not testable here", not "no effect".
- **Method limits retained.** Bootstrap intervals assume independent draws from an undefined universe (the reviewers advised dropping the cadence and event intervals, and they are still reported). Group-like entities remain in per-entity tables. Monthly-active-user estimates have no source URL. Documentation density is biased towards better-covered seasons.
- **Judgement language.** "Transformative", "dominant" and "improved" wording is (inference) unless a row says otherwise. Tracker populations are self-selected subsets and are never the whole player base.
