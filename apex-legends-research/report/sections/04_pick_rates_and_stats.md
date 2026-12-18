# 4. Legend Statistical Intelligence: Pick Rates, Win Rates, Ranked Tiers and Casual vs Competitive Play

## 4.1 What the database can and cannot say

Three datasets hold Legend-level statistics: `legend_pick_rates` (213 rows), `legend_performance` (62 rows) and `legend_compositions` (17 rows). They are the weakest part of the evidence base, and this chapter is mostly an account of why. The headline findings:

- **Most rows are placeholders.** Of 213 pick-rate rows, 142 carry a number, 63 are `UNAVAILABLE` placeholders, and 8 more have a status but a null value. Of 62 performance rows, 20 carry a number and 42 are `UNAVAILABLE`. Of 17 composition rows, 8 carry a number and 9 are `UNAVAILABLE`.
- **No official numeric pick-rate table was retrieved.** Of the 142 numeric pick rows, 134 are tier-9 news or guide sites, 7 are tier-6 pages from a stats tracker (apexlegendsstatus.com), and 1 is an EA chart reading (estimate). Row notes state that the figures were read from search-result summaries rather than fetched pages (85 of the 150 non-placeholder rows say so), and a few notes flag possible conflation of snippets by the summariser.
- **115 numeric rows are source-backed** (112 3rd-party, 3 corroborated); 21 numeric rows are DISPUTED and 6 are estimates. The analysis (`pick_rates`) groups the 115 into 49 observation sets. No set has the 8 or more Legends and the near-100% total needed for a concentration statistic, so **no HHI or concentration figure is reported** (4.4).
- **Coverage by season is thin.** Rows that carry a season id and a number for non-ALGS play cover 13 of the 32 seasons S00-S31 (S09, S11, S16, S20 to S26, S28, S30, S31); S28 rests on a single EA chart reading. No non-ALGS number is held for S00-S08, S10, S12-S15, S17-S19, S27 or S29.
- **Current (S31) coverage is a handful of Legends.** Eleven numeric pick rows carry season S31; no source-backed pick rate by ranked tier was retrieved for any tier from Rookie to Master for S31 (4.6).
- **Casual vs competitive differences cannot be quantified like-for-like** (4.8).
- **Popularity is not strength, and no balance-change effect on popularity can be estimated**: the analysis found zero eligible pre/post pairs (4.9).

## 4.2 Construction of the datasets

| Property | Finding | Evidence |
|---|---|---|
| Platform field | `all` on all 213 pick rows, although no source states a platform split | data check |
| Region field | `global` on 197 rows and `Global` on 1; only a few ALGS rows carry North America, EMEA, APAC North, Sapporo or Las Vegas; 3 are null | data check |
| `sample_size` | Filled on 5 of 213 rows (one a text value, two "180 (derived)"); the others have no sample size | data check |
| Observation window | 9 of the 115 source-backed numeric rows carry both a start and an end date; 33 carry any date (end date or row date); most have only a season id or nothing | data check |
| Independent re-check (22 sampled pick rows) | 6 CONFIRMED, 6 PARTIALLY_CONFIRMED, 10 UNVERIFIABLE, 0 CONTRADICTED. "Unverifiable" means the verifier could not find the figure, not that it is wrong. | `verification/` claim ledger |
| Deduplication | `consolidation_report.json` records 2 duplicates removed from `legend_pick_rates`; the dedupe key ignores tracker-name and population-note text | consolidation report |
| Figure-to-URL mapping | For the 17 numeric rows from the agent `stats-legend-pick-rates-historical`, the mapping from figure to article URL is a best guess, flagged in each row | dossier `stats-legend-pick-rates-historical.md` |

Every numeric row but one names its tracker (or states "not stated"); each carries scope and a population note, and a window where known. Pick rates are never carried forward from one season to another: the structural carry-forward rule (`state_at`) is explicitly not applied to pick rates, win rates or population.

## 4.3 Four pick metrics, never merged

The word "pick rate" covers four different quantities in the sources. They are kept apart because their denominators differ, so a number from one cannot be placed beside a number from another.

| # | Quantity | Denominator | Sums across Legends to | In the data | Example |
|---|---|---|---|---|---|
| 1 | **Player pick share** (tracker "pick rate", casual and ranked) | Tracked players (or player-matches) choosing the Legend | about 100% if the whole table were visible (expected, not stated) | `metric = pick_rate`, `mode_scope = general_br / ranked_overall / ranked_tier` | Pathfinder 13.5% (Apex Legends Status via timesaver.gg, S31, all modes) (3rd-party) |
| 2 | **Squad presence** (Metabot) | Squads in recorded matches that contain the Legend | not 100% (a squad contains several Legends) | `metric = squad_presence_rate` | Octane 32.7% (Metabot tier list, S31) (3rd-party) |
| 3 | **ALGS team-game presence** | Team slots or games in an esports match set (e.g. 180 derived slots at one Finals) | about 300% (per the methodology review) | `metric = pick_rate` (and one `team_presence`) with `mode_scope = algs` | Bangalore 47.22% at ALGS Year 5 Championship Global Finals (event identity inferred from the page label) (3rd-party) |
| 4 | **Predator-lobby share** (top-100 view) | Games or players among roughly the top 100 Predators per platform (about 300 players) | not stated | `metric = pick_rate`, `mode_scope = ranked_tier`, `ranked_tier = predator` | Pathfinder 16.4% (Epic Carry, read 2026-11-03) (3rd-party) |

Two consequences follow. First, the stored `metric` field alone does not separate these: 137 numeric rows are labelled `pick_rate` and include ALGS and Predator values, so the separation depends on `mode_scope`, `ranked_tier` and the `denominator` text. Second, the same Legend in the same month can differ by a factor of about four across metrics without any contradiction: Octane is 7.8% as player pick share and 32.7-33% as Metabot squad presence in December 2026 ([timesaver.gg](https://timesaver.gg/blog/apex-legends-tier-list); [Metabot](https://metabot.gg/en/apex-legends/tier-list)). The adversarial review classed that gap as a definition effect, not a disagreement.

Pick rate is also not win rate, and ALGS presence is not public pick rate. Tracker populations are self-selected subsets of players (accounts that are looked up, registered or sampled), not the whole player base. Where a row records the population, it says so: Apex Legends Status rows describe "tracked PC players, all modes", the Predator rows describe "top 100 per platform", and the Metabot rows describe users of its desktop app.

## 4.4 Inventory of observation sets and highest/lowest values within each set

**Definition.** A set is one source page x scope x tier x region x season/window x metric. Highest and lowest values are **within that set only**; no ranking or arithmetic is performed across sets. The tables below group outlets that repeat the same snapshot (flagged in the Note column) and list per-tier single-value sets together. The chapter's own tally finds 62 numeric sets under a strict key (source URL, scope, tier, metric, region, season and end date); the tables below show 51 set rows because outlets repeating a snapshot are merged and per-tier single values are listed together. The analysis file counts 49 sets because it uses only the 115 source-backed rows (it excludes DISPUTED and estimate rows). `analysis/pick_rate_concentration.csv` is a stale file from an earlier run (older than `analysis_results.json`; it holds one merged 11-Legend "set" whose values total 69.5, outside the 85-115% test); the current `analysis_results.json` supersedes it and reports 0 qualifying sets.

"Highest" and "Lowest" mean the extremes of what the source printed or the summary captured, not of the whole roster. In most sets only 1 to 5 Legends were retrieved, and often only the leaders. A "lowest" value is therefore frequently not the bottom of the real table.

### 4.4.1 Casual play and all-tier battle royale (player pick share)

All rows are scope `general_br`, tier `all_tiers`, metric `pick_rate` (the table omits that column). Unless the Note says otherwise the tracker is Apex Legends Status as relayed by the outlet, and the figures are share of tracked players, not of the whole player base.

| Set | Source (link) | Window | Legends | Highest in set | Lowest in set | Evidence | Note |
|---|---|---|---:|---|---|---|---|
| C01 | [gamerevolution.com](https://www.gamerevolution.com/?p=687454) | S09, undated | 1 | only: octane 14.5 | (single value) | 3rd-party x1 |  |
| C02 | [dotesports.com](https://dotesports.com/apex-legends/news/all-apex-legends-character-pick-rates) / [esports.gg](https://esports.gg/guides/apex-legends/apex-legends-pick-rates/) | S11, undated | 4 | ash 15.4 | bloodhound 8.8 | 3rd-party x7 | Two outlets give the same ash/octane/wraith values; one tracker snapshot reported twice, not two observations. |
| C03 | [afkgaming.com](https://afkgaming.com/esports/guide/apex-legends-season-16-pick-rates-wraith-overtakes-octane-for-number-one-spot) | S16, undated | 3 | wraith 11.6 | pathfinder 10.8 | 3rd-party x3 |  |
| C04 | [attackofthefanboy.com](https://attackofthefanboy.com/guides/apex-legends-pick-rates-who-is-the-most-popular-legend-in-season-16/) | S16, undated | 4 | pathfinder 13.1 | bangalore 7.5 | 3rd-party x4 | Differs from C03 on the leader; windows not retrieved. Octane 10.1 only partly confirmed: a verifier reports that this same article lists Octane 10.8, so the attribution of 10.1 is uncertain. |
| C05 | [dotesports.com](https://dotesports.com/apex-legends/news/all-apex-legends-character-pick-rates) / [esports.net](https://www.esports.net/news/apex-legends/apex-legends-pick-rates/) | S20, as of 2024-02-20 | 5 | octane 8.5 | bangalore 7.1 | 3rd-party x8 | esports.net repeats three of the five values. |
| C06 | [thespike.gg](https://www.thespike.gg/apex-legends/legends/apex-legends-pick-rates) | S21, undated | 2 | lifeline 10.2 | lifeline 6.8 | DISPUTED x2; 3rd-party x1 | Lifeline appears at 10.2 and 6.8 on the same page: internal conflict. |
| C07 | [dotesports.com](https://dotesports.com/apex-legends/news/all-apex-legends-character-pick-rates) / [gfinityesports.com](https://www.gfinityesports.com/guides/apex-legends-pick-rates) | S22, as of 2024-10-14 | 5 | pathfinder 14.3 | wraith 5.1 | 3rd-party x7 | gfinity repeats pathfinder and wraith. |
| C08 | [sportskeeda.com](https://www.sportskeeda.com/esports/apex-legends-season-24-split-2-5-legends-highest-pick-rate) | S24, undated | 1 | only: ash 19.6 | (single value) | 3rd-party x1 |  |
| C09 | [sportskeeda.com](https://www.sportskeeda.com/esports/apex-legends-season-24-5-legends-highest-win-rate) | S24, undated | 1 | only: vantage 0.4 | (single value) | 3rd-party x1 | From an article about win rates. |
| C10 | [sportskeeda.com](https://www.sportskeeda.com/esports/apex-legends-pick-rates-all-legends-tierlist-may-2025) / [opera.sportskeeda.com](https://opera.sportskeeda.com/esports/apex-legends-pick-rates-all-legends-tierlist-may-2025) | S25, article month May 2025 | 6 | ash 22.7 | seer 0.3 | 3rd-party x9 | Six legends retrieved; the full table was not. opera.sportskeeda.com mirrors three of them. Source set of figure F12. |
| C11 | [sportskeeda.com](https://www.sportskeeda.com/esports/ash-tops-pick-rate-chart-apex-legends-season-26-despite-caustic-bangalore-buff) | S26, snapshot about Aug 2025 | 8 | ash 18.4 | catalyst 0.4 | DISPUTED x6; 3rd-party x2 | Conflicts with C12 and C13 on several values. |
| C12 | [setup.gg](https://www.setup.gg/news/apex-legends-season-26-meta-picks-and-top-picks/) | S26, window not retrieved | 4 | ash 19.6 | bangalore 6.5 | DISPUTED x4 |  |
| C13 | [gameriv.com](https://gameriv.com/top-10-meta-characters-in-apex-legends/) | S26, undated | 3 | horizon 1.5 | vantage 1.4 | DISPUTED x3 |  |
| C14 | [esports.gg](https://esports.gg/news/apex-legends/apex-legends-ash-nerf-season-26-patch-26-1/) | S26, undated | 1 | only: ash 20 | (single value) | estimate x1 | Rounded. |
| C15 | [sportskeeda.com](https://www.sportskeeda.com/esports/revenant-s-pick-rate-surges-latest-apex-legends-update) | undated | 1 | only: revenant 16.4 | (single value) | DISPUTED x1 | Date conflict noted in the row. |
| C16 | [thespike.gg](https://www.thespike.gg/apex-legends/legends/apex-legends-pick-rates) | undated | 2 | revenant 21.5 (tie) | alter 21.5 (tie) | DISPUTED x2 | Identical 21.5 for Revenant and Alter flagged as suspicious in the row. |
| C17 | [dexerto.com](https://www.dexerto.com/gaming/wraith-most-popular-apex-legends-pick-again-1719557/) | undated | 1 | only: wraith 11.7 | (single value) | 3rd-party x1 |  |
| C18 | [dexerto.com](https://dexerto.com/apex-legends/cryptos-rock-bottom-apex-legends-pick-rate-could-force-respawn-into-another-buff-1787324) | undated | 2 | crypto 1.9 | rampart 1.4 | 3rd-party x2 |  |
| C19 | [esports.gg](https://esports.gg/guides/apex-legends/apex-legends-tier-list/) | S30, data dated Aug 24 (year inferred 2026) | 4 | axle 25.2 | pathfinder 9.3 | 3rd-party x3; corroborated x1 | Rank filter and tracker not retrieved ("all tiers" is the stored label). Loba row is corroborated because lfcarry also gives 22.8; LFCarry rows elsewhere in the data are Predator top-100 views, so the two may not share a scope. |
| C20 | [allthings.how](https://allthings.how/?p=101655) | S30, undated | 1 | only: bloodhound 9.9 | (single value) | 3rd-party x1 | Bloodhound overall; tier breakdown in R04. |
| C21 | [pley.gg](https://pley.gg/apex-legends/apex-legends-pick-rates/) | Dec 2025 | 3 | valkyrie 10.6 | bangalore 8.7 | estimate x3 | Tracker and scope not retrieved; about a year before S31. |
| C22 | [timesaver.gg](https://timesaver.gg/blog/apex-legends-tier-list) | S31, to 2026-12-10 | 4 | pathfinder 13.5 | loba 6.3 | 3rd-party x4 | Only four legends visible; Apex Legends Status, all modes. |
| C23 | [ea.com](https://www.ea.com/en/games/apex-legends/apex-legends/news/28-1-designers-notes) | S25-S28 range | 1 | only: gibraltar 2 | (single value) | estimate x1 | Upper-bound reading of an EA chart, not a stated figure. |
| C24 | [esports.gg](https://esports.gg/news/apex-legends/analysis-gibraltar-pick-rate-apex-legends) / [dexerto.com](https://dexerto.com/apex-legends/apex-legends-devs-want-gibraltar-rework-shake-up-must-pick-status-1746766) | undated | 2 | caustic 3.9 | gibraltar 3.6 | corroborated x1; 3rd-party x2 | Casual figures cited by esports.gg and Dexerto. |
| C25 | [esports.gg](https://esports.gg/news/apex-legends/which-legend-has-the-highest-algs-pick-rate) | undated | 1 | only: revenant 9.5 | (single value) | 3rd-party x1 | Described as a casual/all-player figure; ALGS Year 3 era. The row note names a different article (the esports.gg ALGS Champs meta piece) as the likely source; this URL is a best match. |

### 4.4.2 Ranked (overall, by tier, Predator)

| Set | Source (link) | Scope / tier | Window | Legends | Highest in set | Lowest in set | Evidence | Note |
|---|---|---|---|---:|---|---|---|---|
| R01 | [destructoid.com](https://destructoid.com/apex-legends-pick-rates-ranks-continue-to-dominate-by-pathfinder-lifeline-octane) | ranked_overall/all_tiers | S21, June 2024 snapshot | 4 | pathfinder 10 | bloodhound 7.3 | 3rd-party x4 | Exact ranked filter not retrieved. Octane 8.5 equals the S20 casual value; the row flags possible conflation by the search summary. |
| R02 | [esportstales.com](https://esportstales.com/apex-legends/most-played-characters-and-tier-list) | ranked_tier/master_predator_combined | S23, undated | 4 | horizon 6.5 | vantage 0.4 | 3rd-party x4 | Master and Predator pooled. |
| R03 | [gameriv.com](https://gameriv.com/top-10-meta-characters-in-apex-legends/) | ranked_tier/predator | S26, undated | 1 | only: ash 28.1 | (single value) | 3rd-party x1 | Predator lobbies. |
| R04 | [allthings.how](https://allthings.how/?p=101655) | ranked_tier/platinum, diamond, master_predator_combined | S30, undated | 1 | Bloodhound: platinum 1.3, diamond 0.8 | Bloodhound: Master+Predator 0.5 | 3rd-party x3 | Three single-value sets, one per tier; no range exists. |
| R05 | [upcomer.com](https://upcomer.com/?p=142736) | ranked_tier/bronze, gold, platinum | undated | 2 | platinum: pathfinder 13.4 | bronze: octane 12.4; gold: pathfinder 11.6 | 3rd-party x3 | Three single-value sets (top legend of that tier only); no range exists. |
| R06 | [lfcarry.com](https://lfcarry.com/guides/apex-legends-tier-list) | ranked_tier/predator | S30, snapshot 2026-08-31 | 1 | only: axle 23.3 | (single value) | 3rd-party x1 | Top-100 Predator view. |
| R07 | [epiccarry.com](https://epiccarry.com/blogs/apex-legends-tier-list/) | ranked_tier/predator | S31, read 2026-11-03 | 3 | pathfinder 16.4 | valkyrie 0.9 | 3rd-party x3 | Day one of S31; includes prior-split behaviour; boosting-service site. |

Ranked pick rates are not comparable across tiers, splits, trackers or seasons: the ladder rules changed between seasons, and the sources use different filters (see Appendix D and `report/encyclopedia/ranked_competitive.md`). Rows R04 and R05 are single legends per tier, so they show a tier gradient for Bloodhound in one source (R04) and nothing comparable elsewhere.

### 4.4.3 Squad presence (Metabot)

These are metric 2 (4.3), not pick rates. They are listed so that nobody merges them with 4.4.1.

| Set | Source (link) | Scope / tier | Window | Legends | Highest in set | Lowest in set | Evidence | Note |
|---|---|---|---|---:|---|---|---|---|
| M01 | [metabot.gg](https://metabot.gg/en/apex-legends/legends) | general_br/all_tiers | S31, to 2026-12-03 | 1 | only: octane 33 | (single value) | estimate x1 | Squad presence, not player pick rate. |
| M02 | [metabot.gg](https://metabot.gg/en/apex-legends/tier-list) | general_br/all_tiers | S31, to 2026-12-03 | 2 | octane 32.7 | pathfinder 26.9 | 3rd-party x2 | Labelled "pick rate" by Metabot; per tracker description it is squad presence. |
| M03 | [metabot.gg](https://metabot.gg/en/apex-legends/ranked) | ranked_overall/all_tiers | S31, to 2026-12-03 | 1 | only: octane 32.1 | (single value) | DISPUTED x1 | Ranked leader contradicted across summaries. |

### 4.4.4 ALGS and pro play (team-game presence)

All rows are scope `algs` (column omitted). Denominators are team slots or games, mostly not stated; events and stages are often not identified.

| Set | Source (link) | Window | Legends | Highest in set | Lowest in set | Evidence | Note |
|---|---|---|---:|---|---|---|---|
| A01 | [apexlegendsstatus.com](https://apexlegendsstatus.com/algs/Y5-Split2/ALGS-Championships/Global/Finals/Finals) | 2026-01-18 | 5 | bangalore 47.22 | wattson 19.44 | 3rd-party x5 | Derived denominator 180 team-game slots (85 occurrences for Bangalore); event identity (Year 5 Championship, Sapporo) is inferred from the page label. Crypto 38.89 is contested: a later search found Crypto absent from the Global Finals table (a DISPUTED row with no value), so the figure may be a regional one. |
| A02 | [sportskeeda.com](https://sportskeeda.com/esports/5-most-picked-legends-algs-year-4-championship-2025) | 2025-01-29..2025-02-02 | 3 | gibraltar 99.5 | valkyrie 7.83 | DISPUTED x2; 3rd-party x1 | Gibraltar 99.5 not independently confirmed. |
| A03 | [sportskeeda.com](https://www.sportskeeda.com/esports/who-picked-legend-year-4-algs-split-1-playoffs) | undated | 2 | bangalore 88.52 | bloodhound 86.89 | 3rd-party x2 | Dates not retrieved. |
| A04 | [ginx.tv](https://www.ginx.tv/en/new-meta-saw-pick-rate-skyrocket-for-one-legend-algs-year-4-split-2-playoffs) | undated | 2 | bangalore 79.06 | crypto 71.48 | 3rd-party x2 | Dates not retrieved. |
| A05a | [esports.gg](https://esports.gg/news/apex-legends/which-legend-has-the-highest-algs-pick-rate) | undated | 3 | seer 83.03 | catalyst 48.63 | 3rd-party x3 | North America table (Year 4 per the row id; event and split not confirmed in the row). |
| A05b | [esports.gg](https://esports.gg/news/apex-legends/which-legend-has-the-highest-algs-pick-rate) | undated | 4 | valkyrie 81.43 | catalyst 36.27 | 3rd-party x4 | EMEA table, same article. |
| A05c | [esports.gg](https://esports.gg/news/apex-legends/which-legend-has-the-highest-algs-pick-rate) | undated | 1 | only: crypto 37.05 | (single value) | 3rd-party x1 | APAC North; event unspecified. |
| A06 | [gosugamers.net](https://www.gosugamers.net/entertainment/news/68802-the-algs-split-2-playoffs-saw-plenty-of-highs-but-even-more-lows) | undated | 1 | only: seer 61.42 | (single value) | 3rd-party x1 | 2023-era; denominator = games. |
| A07 | [sportskeeda.com](https://www.sportskeeda.com/esports/most-popular-character-picks-algs-playoffs-scrims) | undated | 3 | bangalore 95.38 | wattson 64.56 | 3rd-party x3 | Scrims, not tournament matches. |
| A08 | [gamenguide.com](https://www.gamenguide.com/articles/103267/20220708/apex-legends-pros-picking-valkyrie-algs-98-percent-time.htm) | 2022-07-07..2022-07-08 | 1 | only: valkyrie 98.05 | (single value) | corroborated x1 | Group stage; corroborated by AFK Gaming (about 98%). |
| A09 | [afkgaming.com](https://afkgaming.com/esports/news/one-team-comp-was-the-key-to-success-at-algs-2022-with-over-46-pick-rate) | undated | 2 | gibraltar 72.39 | caustic 50.03 | 3rd-party x2 | Year 2 Championship. |
| A10 | [afkgaming.com](https://afkgaming.com/amp/story/esports/news/algs-championship-day-1-recap-mad-maggie-and-seer-break-into-the-meta) | 2022-07-07 | 1 | only: seer 25.38 | (single value) | 3rd-party x1 | Day 1 only. |
| A11 | [esports.gg](https://esports.gg/news/apex-legends/analysis-gibraltar-pick-rate-apex-legends) | undated | 2 | gibraltar 100 | valkyrie 87.1 | 3rd-party x2 | NA playoffs; event identity not verified. |
| A12 | [esports.gg](https://esports.gg/news/apex-legends/algs-champs-meta-pick-rates-leave-out-seer-in-favor-of-bangalore-and-catalyst) | undated | 3 | catalyst 77 | fuse 9.45 | 3rd-party x3 | Year 3 Championship (Birmingham 2023); rounded. |
| A13 | [apexlegendsstatus.com](https://apexlegendsstatus.com/algs/Y5-Split1/Pro-League/NA/Day4) | undated | 2 | catalyst 44.17 | ballistic 42.5 | 3rd-party x2 | Single NA match set. |
| A14 | [esports.net](https://www.esports.net/news/apex-legends/apex-legends-pick-rates/) | 2024-07 | 1 | only: bangalore 98.85 | (single value) | 3rd-party x1 | EWC 2024 finals; metric team_presence. |

No ALGS Year 6 per-Legend pick percentages were retrieved: the Year 6 Split 2 Playoffs (Las Vegas, 2026-10-29 to 2026-11-01) are an `UNAVAILABLE` row, and the Year 6 Split 1 Playoffs (EWC 2026, Paris) have no table either. One `INFERENCE` row (Caustic, season S27, "4 group-stage sets, Day 1"; the row does not name the event) reasons that a Legend banned in 3 of 4 sets was probably the most picked; no percentage is given.

### 4.4.5 Placeholders and non-numeric rows

63 pick-rate rows are `UNAVAILABLE` (29 general BR, 18 ranked tier, 14 ALGS, 2 ranked overall); 56 have no source URL at all. Of these, 24 are per-season general-BR placeholders written by one agent (other agents' numeric rows exist for some of the same seasons). Seven carry a URL where an article was found but its figure was not visible. Examples: a Dexerto headline says Seer topped the S10 charts, a Dexerto article is said to report Newcastle overtaking Pathfinder at the start of S23, and an SI headline claims a Revenant pick-rate rise of over 98% after the S18 rework. None gives an absolute value, so none is usable (all `UNAVAILABLE`). Qualitative rows with a status but no number: a 3rd-party row recording lead designer Daniel Klein saying Wraith fell from the highest pick rate to fourth after a nerf (S08 per the summary); a 3rd-party row saying Seer was the least-picked Legend in a June 2024 ranked snapshot (S21); and an `OFFICIAL_CONFIRMED` row ([EA designer's notes](https://www.ea.com/games/apex-legends/news/30-0-designers-notes); the row says the exact page, 30.0 or 28.0, was inferred from a search summary) stating that a Season 28 buff package targeted Bloodhound's pick rate, with Bloodhound lowest-picked from Gold up (official; qualitative, no number retrieved).

### 4.4.6 Figure: the best single source set

![One article, one scope and window only (Sportskeeda, general battle royale, S25, article month May 2025). Six Legends were retrieved from a larger table. The tracker population is a self-selected subset of players, not the whole player base; values are not comparable with other trackers or periods. Source: https://www.sportskeeda.com/esports/apex-legends-pick-rates-all-legends-tierlist-may-2025](../figures/F12_pick_rates_best_set.png)

The methodology review found that an earlier version of this figure mixed several sets; the current figure draws one set only (C10), which the manifest records as `generated`. It is a partial view (the rest of the table was not retrieved), so it is not a ranking of the roster. The three lowest values (Seer 0.3, Caustic 0.4, Catalyst 0.5) are flagged by the adversarial review (M02) as unexplained outliers, probably filter or denominator artefacts, and Caustic is 10.3 or 7.9 in S26 (DISPUTED). The image footer prints "window None -> None" because no observation window was retrieved for this set.

## 4.5 Reading highs and lows without over-reading them

- **Same Legend, different trackers and filters.** Seer is 7.4% in S20 (dotesports.com, C05), 0.3% in S25 (Sportskeeda, C10) and 11.0% in S30 (esports.gg, C19). Caustic is 0.4% in C10 (S25) and 10.3% in the very next season in C11 (DISPUTED). The adversarial review reads swings of this size as filter or denominator artefacts rather than strength changes (inference). The database cannot tell which.
- **Same season, conflicting sources.** For S26, Ash is 18.4 (Sportskeeda, DISPUTED), 19.6 (Setup.gg, DISPUTED) and 20.0 (esports.gg, estimate); Bangalore is 11.7 (Sportskeeda) against 6.5 (Setup.gg), both DISPUTED. The row notes attribute the differences to different snapshot dates and datasets. An independent check also noted GameRiv giving Bangalore 14.5, which is not stored as a row.
- **Same page, internal conflict.** The Spike's S21 page gives Lifeline both 10.2% (headline) and 6.8% (table) (DISPUTED); an undated page lists Revenant and Alter both at 21.5%, flagged as suspicious (DISPUTED).
- **Repeated snapshots are not independent.** At least 11 Legend-value pairs appear under two URLs: the S11 set (dotesports.com and esports.gg), the S20 set (dotesports.com and esports.net), the S22 set (dotesports.com and gfinityesports.com) and the S25 May 2025 article (sportskeeda.com and its opera.sportskeeda.com mirror). Each pair is one tracker snapshot reported twice. These rows remain in the data and in the "115 source-backed rows" count, so that count slightly overstates the number of independent observations. Likewise the three `CORROBORATED` pick rows mean two or more outlets agree, not that two independent trackers agree: Loba 22.8% (S30), Gibraltar 3.6% in casual play, and Valkyrie 98.05% at the ALGS Year 2 Championship group stage.
- **Highest-value rows are not the best evidence.** The two largest pick values in the database (Gibraltar 100% in an NA playoff table, A11; Gibraltar 99.5% at the ALGS Year 4 Championship, A02) both come from single outlets with no stated denominator. The 99.5% row is DISPUTED and only partly confirmed by an independent check.

## 4.6 What is known about S31 pick rates, by mode and ranked tier

Season 31 "Cipher" began on 2026-11-03 ([EA seasons page](https://help.ea.com/en/articles/apex-legends/seasons-and-updates/)) (official). The database's newest pick-rate observation is dated 2026-12-10.

| Scope | Tracker and metric | Window | What was retrieved | Evidence |
|---|---|---|---|---|
| General BR, all tiers, all modes | Apex Legends Status via [timesaver.gg](https://timesaver.gg/blog/apex-legends-tier-list), player pick share | to 2026-12-10; start not stated; may blend a 9 Dec patch | Pathfinder 13.5, Octane 7.8, Mad Maggie 7.1, Loba 6.3. The remaining 24 Legends were not retrieved (per the row note). A re-check could not find the Mad Maggie figure. | 3rd-party |
| General BR, all tiers | Metabot, squad presence | to 2026-12-03 | Octane 33 (legends page, estimate) and 32.7 (tier list); Pathfinder 26.9 | estimate; 3rd-party |
| Ranked overall | Metabot, squad presence | to 2026-12-03 | Octane 32.1, but summaries disagree on the ranked leader (Octane-first vs Pathfinder-first): the Pathfinder-first row has no value | DISPUTED |
| Predator (top-100 view) | Apex Legends Status via [Epic Carry](https://epiccarry.com/blogs/apex-legends-tier-list/), share of games (denominator not stated) | read 2026-11-03 (day one of S31); includes prior-split play | Pathfinder 16.4, Octane 8.2, Valkyrie 0.9. Source is a boosting-service site with a commercial interest; the independent check found the Predator/top-100 scope not explicit in the retrieved snippet. | 3rd-party |
| Predator, S30 baseline | Apex Legends Status via [LFCarry](https://lfcarry.com/guides/apex-legends-tier-list) | snapshot 2026-08-31 (S30, stale) | Axle 23.3 over 156,099 games | 3rd-party |
| Predator, S30 baseline | [Switchblade Gaming](https://www.switchbladegaming.com/apex-legends/legend-tier-list-2026/) | 2026-09-12 (S30) | Per the notes, only Loba and Axle exceeded 15%; no values stored | estimate |
| Weekly change | timesaver.gg | dated 2026-12-10 | Bloodhound -34.6, Wraith -21.9, Lifeline -13.7 (assumed relative %, not percentage points; underlying rates not retrieved) | estimate |
| Rookie, Bronze, Silver, Gold, Platinum, Diamond, Master (each separately), unranked pubs | none | none | `UNAVAILABLE` rows for each | none |
| ALGS Year 6 Split 2 Playoffs | none | 2026-10-29 to 2026-11-01 | `UNAVAILABLE` | none |

In plain terms: **no source-backed S31 pick rate by ranked tier was retrieved for Rookie, Bronze, Silver, Gold, Platinum, Diamond or Master**, none for unranked pubs separately, and none for ALGS. The only tier-resolved S31 figures are three Predator-view values from one commercial page on the first day of the season. No figure is dated after 2026-12-10, so the effect of the Split 2 reset (reported as 2026-12-15 by timesaver.gg and one tracker, while another tracker says EA had not published a date; the `ranked_rules` row is DISPUTED) is not observed. Nothing here is extrapolated to unobserved Legends, tiers or weeks.

**Ranked-tier numbers elsewhere in the data** (all non-S31, all different trackers, none comparable):

| Tier | Observations | Evidence |
|---|---|---|
| Rookie, Silver, Master (separate) | none | none |
| Bronze | Octane 12.4, undated, top Legend only (R05) | 3rd-party |
| Gold | Pathfinder 11.6, undated, top Legend only (R05); EA S28 notes state Bloodhound lowest-picked from Gold up (no number) | 3rd-party; official |
| Platinum | Pathfinder 13.4, undated, top Legend only (R05); Bloodhound 1.3 in S30 (R04) | 3rd-party |
| Diamond | Bloodhound 0.8 in S30 (R04) | 3rd-party |
| Master and Predator pooled | Horizon 6.5, Conduit 2.2, Catalyst 0.7, Vantage 0.4 in S23 (R02); Bloodhound 0.5 in S30 (R04) | 3rd-party |
| Predator | Ash 28.1 in S26 (R03); Axle 23.3 in S30 (R06); three Legends in S31 (R07) | 3rd-party |
| Ranked, all tiers | Pathfinder 10.0, Lifeline 9.2, Octane 8.5, Bloodhound 7.3 in S21 (R01) | 3rd-party |

The one within-source tier gradient is R04: Bloodhound is 9.9% overall in S30 but 1.3% in Platinum, 0.8% in Diamond and 0.5% in Master and Predator, from a single article whose tracker and window were not retrieved (3rd-party). The row note says the overall figure is carried by low ranks. That is a statement about Bloodhound in one article, not a general pattern. The separate `ranked_distribution` dataset (share of players in each tier) is outside this chapter; see 4.10 for a defect in that table.

## 4.7 Win rates and other performance observations (`legend_performance`)

Twenty rows carry a value: 14 win rates, 2 top-5 rates, 3 weekly pick-rate changes and 1 average player rank. The other 42 are `UNAVAILABLE`, including all average kills, damage, placement and K/D rows (none was retrieved).

| Set | Scope, window | Values | Evidence |
|---|---|---|---|
| [esports.gg tier list](https://esports.gg/guides/apex-legends/apex-legends-tier-list/) | Stored as all tiers (rank filter not retrieved), S30, data dated Aug 24, tracker not stated | Win rate: Loba 50.3 (highest), Pathfinder 50.0, Seer 49.5, Axle 49.0 (lowest) | 3rd-party |
| [Epic Carry](https://epiccarry.com/blogs/apex-legends-tier-list/) | Predator top-100, S31, read 2026-11-03 | Win rate: Valkyrie 56.3 (highest), Pathfinder 52.9, Octane 50.5 (lowest); average across Legends stated as 49.7 | 3rd-party |
| [LFCarry](https://lfcarry.com/guides/apex-legends-tier-list) | Predator, S30, 2026-08-31 | Axle 50.4 over 156,099 games | 3rd-party |
| [GameRiv](https://gameriv.com/top-10-meta-characters-in-apex-legends/) | Predator, S26 | Bangalore 54.8 | 3rd-party |
| [Sportskeeda](https://www.sportskeeda.com/esports/apex-legends-season-24-5-legends-highest-win-rate) | All tiers, S24 | Vantage 62.7 | 3rd-party |
| [The Spike](https://www.thespike.gg/apex-legends/legends/apex-legends-pick-rates) | All tiers, undated | Revenant 49.4, Alter 49.3 | DISPUTED |
| [Metabot](https://metabot.gg/en/apex-legends/tier-list) | All BR modes, S31, to 2026-12-03 | "Win rate" Octane 8.3, Pathfinder 8.0. The row note says the scale is that of a squad win share in a roughly 20-squad lobby and is not comparable with win rates near 50%. Top-5 rate: Pathfinder 40.0, Octane 34.9 (summaries disagreed on which led) | estimate; DISPUTED |
| timesaver.gg | All tiers, S31 | Average rank of Loba players among popular Legends: Platinum 1 (tracker users only) | 3rd-party |

The win-rate definition behind the tracker-style figures (49.0 to 62.7%) is not stated in the rows. A reviewer's note says one tracker's pro-league tables define a "fight win rate" as knockdowns divided by knockdowns plus times knocked, and the stored rows do not say whether that applies. Predator win rates are scope-labelled and are not used as strength evidence (adversarial item M24).

**Popularity versus strength.** Five snapshots hold both a pick-type value and a win-rate value for the same Legends and scope; only two have three or more Legends:

| Snapshot | Legends (pick / win) | Rank correlation, descriptive only |
|---|---|---|
| S31 Predator (Epic Carry) | Pathfinder 16.4 / 52.9; Octane 8.2 / 50.5; Valkyrie 0.9 / 56.3 | -0.5 (n = 3) |
| S30 all tiers (esports.gg) | Axle 25.2 / 49.0; Loba 22.8 / 50.3; Seer 11.0 / 49.5; Pathfinder 9.3 / 50.0 | -0.4 (n = 4) |
| S31 Metabot (squad presence, squad-win-share scale) | Octane 32.7 / 8.3; Pathfinder 26.9 / 8.0 | none (n = 2); the higher value is on the same Legend in both columns |
| S30 Predator (LFCarry) | Axle 23.3 / 50.4 | single Legend |
| S24 (Sportskeeda) | Vantage 0.4 / 62.7 | single Legend |

The two coefficients were reported by the methodology reviewer and re-derived here from the rows; with three or four points they carry no significance (the reviewer's p-values were 0.67 and 0.60). The Metabot pair does not share the negative sign but has only two points. The conclusion is that **the data do not support "high pick rate means strong"**, and equally do not support "low pick rate means weak": a low pick rate says only that a Legend is unpopular in that tracked population (inference). Nothing here ranks Legends by strength.

## 4.8 Casual vs competitive: can the difference be quantified?

**No, not like-for-like.** Four reasons, all visible in the rows:

1. **Different denominators.** Casual rows are shares of tracked players; ALGS rows are shares of team slots or games in a match set and add to about 300% across a table (per the methodology review; the stored rows are partial tables and cannot confirm the total). A ratio between them has no defined meaning.
2. **No shared window.** No ALGS observation and casual observation of the same Legend share the same tracker and window. The closest pair (Gibraltar) comes from one undated article.
3. **Different populations.** ALGS is the top teams under tournament rules, bans and map pools; casual trackers see the self-selected population of one site. The same Legend can be selected for team-composition reasons that do not apply in pubs.
4. **Thin and partly disputed values.** Of the 36 ALGS-scope numeric pick rows, 2 are DISPUTED, 1 is corroborated and 33 are 3rd-party, nearly all taken from search summaries; no ALGS Year 6 data exist, and per-tier or composition shares for pubs and ranked do not exist (public trackers are reported not to track casual compositions).

What the rows do show is a large and repeated gap in the *direction* of the numbers. The table pairs each ALGS value with casual values from different sources and dates; it is a list of facts, not a measured effect. The S25 values of 0.3 to 0.5% (Seer, Caustic, Catalyst) are flagged by the adversarial review (M02) as unexplained outliers, probably filter or denominator artefacts.

| Legend | ALGS observation | Non-ALGS observations (casual unless noted) | Same window? |
|---|---|---|---|
| Gibraltar | 100% in an NA playoff table (esports.gg, event unverified) (3rd-party); 99.5% at Year 4 Championship (DISPUTED); 72.39% at Year 2 Championship (3rd-party) | 3.6% (corroborated) and 3.7% (3rd-party) in casual play; 0.8% in S26; about 2% or less across S25-S28 (EA chart reading, estimate) | The 100% and 3.6% come from one undated article; otherwise no |
| Seer | 83.03% (NA table) and 77.22% (EMEA) (3rd-party) | 0.3% in S25 (3rd-party); 7.4% in S20; 11.0% in S30 | No; the row note for 83.03% cites about 2.3% for the wider game, not stored as a value |
| Catalyst | 48.63% (NA), 36.27% (EMEA), 77% at Year 3 Championship (3rd-party) | 0.5% in S25; 0.4% in S26 (3rd-party) | No |
| Caustic | 29.44% at Year 5 Finals; 50.03% at Year 2 Championship (3rd-party) | 0.4% in S25; 3.9% undated; 10.3% in S26 (DISPUTED) | No |
| Valkyrie | 98.05% Year 2 group stage (corroborated); 81.43% EMEA; 40.56% Year 5 Finals (3rd-party) | 10.6% in Dec 2025 (estimate); 0.9% in S31 Predator view (3rd-party) | No |
| Bangalore | 47.22% Year 5 Finals; 98.85% of EWC 2024 finals matches (`team_presence`) (3rd-party) | 6.3% (S22), 7.1% (S20), 11.7% or 6.5% (S26, DISPUTED), 8.7% (Dec 2025, estimate) | No |
| Crypto | 71.48% (Year 4 Split 2 playoffs); 37.05% (APAC North) (3rd-party) | 1.9% undated (3rd-party) | No |

Reading across the table, the pro-versus-public ordering of several Legends appears to differ (the reviewer's examples: Bangalore, Crypto and Valkyrie are high in ALGS and low in public tables; Valkyrie is not uniformly low, at 10.6% in one December 2025 public table, estimate). The data support that observation only as a qualitative statement; they do not support a size, a trend, or a reason. They also say nothing about whether pro presence influences public pick rates, or the reverse.

**Compositions** (`legend_compositions`; 8 numeric rows, all ALGS, 9 `UNAVAILABLE` rows). Presence is read here as the share running that exact trio; the denominator and stage are not stated in the rows, so this reading is an assumption.

| Composition | Presence | Event | Evidence |
|---|---|---|---|
| Bangalore, Bloodhound, Caustic | 52.87% | Year 4 Split 1 Playoffs | 3rd-party ([Sportskeeda](https://www.sportskeeda.com/esports/who-picked-legend-year-4-algs-split-1-playoffs); URL is a best match) |
| Bangalore, Catalyst, Horizon | 40.97% (esports.gg/SI, year inferred); 42.06% (Dexerto) and 43.24% (Charlie Intel) at Year 3 Championship | ALGS Championship, 2023 era | 3rd-party; the 42.06 and 43.24 rows are DISPUTED (differences probably stage or timing, inference) |
| Caustic, Gibraltar, Valkyrie | 46.89% (single source: AFK Gaming) at Year 2 Championship; 30% in NA playoffs only | Year 2 | 3rd-party; estimate (regional, rounded, not comparable) |
| Gibraltar, Seer, Valkyrie | 13.85% (runner-up comp) | Year 2 Championship | 3rd-party |
| Unknown trio | 8.82% (second most common; Legends not retrieved) | Year 3 Championship | 3rd-party |

No composition data were retrieved for the Year 5 Championship, the Year 6 events, or any pubs or ranked play. Casual-versus-competitive composition comparison is therefore impossible with this database.

## 4.9 Adversarial findings and how they were handled

The methodology review (`verification/adversarial_methodology.*`, 28 items) and its resolution ledger (`adversarial_resolution.json`) raised the following issues for this chapter's datasets. "Fixed" means a change in the pipeline; "limitation stated" means the report says the limit and does not paper over it.

| Finding | What was found | Handling | Outcome |
|---|---|---|---|
| **Popularity is not strength** (M01, M02) | Where both metrics exist, the sign is slightly negative with n of 3-4; low pick may reflect filters not weakness | No strength claim anywhere; no ranking from popularity (4.7) | Limitation stated |
| **Balance change to popularity** (M03, M04) | Only 9 of 115 source-backed numeric rows have both dates (the review counted 6 at the time); a relaxed season-level count by the review found 6 candidate episodes, none clean (different trackers, 1-15 seasons apart, bundled same-day changes) | Pre/post analysis requires same source, scope, tier and metric on both sides of a dated change: **0 eligible pairs**; no causal wording ("coincided with" at most) | Fixed (analysis); limitation stated |
| **Tracker selection bias** (M06) | Almost all rows are tier-9 sites relaying Apex Legends Status without stating its filter; platform "all" is assumed, not stated | Rows carry tracker and population notes; every table and figure caption says the tracker is a self-selected subset | Limitation stated |
| **Definition mixing** (M05, M26) | Four quantities stored under one metric name (4.3) | Four metrics kept separate; sets grouped by source article, scope, tier, window and metric; tracker-name strings never used for grouping | Fixed |
| **Duplicate rows** (M23) | Duplicates and mirrored snapshots inflated n (the review counted 8 duplicates in an earlier version) | Dedupe ignores tracker-name and population-note text; 2 duplicates removed; `source_article` grouping added. Cross-outlet repeats remain (4.5) | Fixed in part; residual repeats disclosed |
| **Concentration over-claim** (M07) | The earlier "set" merged undated rows from S16-S26 and returned a meaningless HHI | Concentration needs 8 or more Legends and a 85-115% total; none qualifies, so reported as insufficient data; F12 now draws one set | Fixed |
| **Weekly-change blends** (M25) | Weekly changes are blended snapshots with unknown base | Not used in any statistic | Limitation stated |
| **Predator win rate** (M24) | Mixed scopes and a stated definition for only one tracker | Labelled with scope; not used as strength evidence | Limitation stated |
| **Ranked comparability** (M12) | Tier systems, splits, trackers and seasons differ | Ranked values shown per source and season only | Limitation stated |
| **Pro versus ranked** (M13) | ALGS presence is uncorrelated or opposite to public pick in the examples | ALGS presence is never translated into pubs or ranked strength | Limitation stated |
| **Evidence shares** (M27) | DISPUTED rows had been counted as source-backed | Shares split into any-citation versus corroborated, over assessable rows | Fixed |

One fact in the original review no longer holds: it said no `legend_pick_rates` row was CORROBORATED. The current data hold 3 such rows, with the caveat in 4.5.

## 4.10 Quarantine and the no-recall rule

The data contract forbids `RECALL_UNVERIFIED` (from memory, no retrieved source) for pick rates, win rates, population counts, ALGS statistics and rank distributions. Such rows must be recorded as `UNAVAILABLE` or sent to quarantine.

- **`data/quarantine.csv` holds 4 rows**, matching `quarantined_rows = 4` in the consolidation report. All four come from `player_population`: three Steam average and peak concurrent-player values for May-June 2026 with no source URL (aggregator pages not identified), and one mobile revenue figure. The reason recorded is "no source_url for statistic". **No pick-rate, win-rate or composition row is in quarantine**, and none of the quarantined figures is used anywhere in this chapter or the analysis.
- **Why the three Legend datasets have zero quarantined rows:** the agents recorded gaps as `UNAVAILABLE` placeholders with a null value instead of writing numbers from memory (63 pick-rate rows, 42 performance rows, 9 composition rows). The `stats-legend-pick-rates-current` agent ran after the shared search budget was spent, retrieved nothing, and wrote only placeholders (11 pick-rate, 10 performance rows). No `RECALL_UNVERIFIED` status remains in `legend_pick_rates`, `legend_performance` or `legend_compositions`.
- **Consequence:** where the report says a value was not retrieved, it is not known to the report. No fallback figures were recalled to fill the gaps, so a missing Legend, tier or season stays missing.
- **A defect to disclose.** `ranked_distribution` still holds 6 `RECALL_UNVERIFIED` rows (S30 and S31 tier shares with no source URL; none mentioned in the quarantine file) although the contract names rank distributions. The current `scripts/consolidate.py` lists `ranked_distribution` among the no-recall datasets and would quarantine such rows, yet the stored data still hold them; the reason is not established here (the data files may predate that rule, inference). This chapter does not use those rows. Anyone using the ranked distribution tables (see `report/encyclopedia/ranked_competitive.md`) should treat those six rows as unsourced.

## 4.11 What would close the gaps

- A direct read of one tracker's per-tier table (Rookie to Predator, with Master and Predator separate) for one dated S31 window, with the filter and denominator recorded.
- Two observations of the same tracker, scope, tier and metric on each side of a dated balance change (the pre/post test needs this).
- A same-window pair of ALGS and public tables from one event period, with denominators.
- Composition shares for pubs and ranked, and for ALGS Years 5 and 6.
- Sample sizes: only 5 of 213 pick rows record one.

Until then, the supportable statements about Legend popularity are limited to dated, tracker-defined snapshots read one set at a time.
