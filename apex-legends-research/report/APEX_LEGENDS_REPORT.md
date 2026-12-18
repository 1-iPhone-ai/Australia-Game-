---
title: "Apex Legends: The Definitive Historical Encyclopedia & Statistical Intelligence Database"
subtitle: "Launch (2019-02-04) to Season 31 \"Cipher\" - research as of 2026-12-18"
---

# 0. Executive summary

## 0.1 Purpose

This report reconstructs the history of Apex Legends from its launch on 2019-02-04 to Season 31 "Cipher" (research as of 2026-12-18) and attaches an explicit evidence label to every fact. It answers, as far as retrieved evidence allows, how the game evolved, what is known about Legend and weapon popularity, ranked play, the competitive scene and player numbers, and how much confidence each answer deserves. Where evidence is thin, disputed or absent, the report says so.

## 0.2 What was built

- **A canonical database** of 3,600 rows in 33 datasets (seasons, patches, Legends, weapons, equipment, maps, events, modes, ranked rules, ALGS results, pick and win rates, population, gameplay and technical changes). It was assembled from 85 specialist research files holding 4,049 raw rows, with 21 exact duplicates removed, 416 rows merged into entity rows, 8 rows deleted by corrections and 4 statistic rows quarantined for lacking a source URL.
- **Derived products:** a statistical analysis, 15 generated figures (a 16th, a per-tier pick-rate heatmap, was deliberately not generated for lack of data), one reconstructed game state per season (32 snapshots), encyclopedias, per-Legend and per-weapon reference dossiers, an interactive dashboard, a source registry of 803 URLs, and a claim-verification ledger of 555 independently checked claims.
- **A written report** with season-by-season history, thematic analysis, a final assessment of sixteen questions, and appendices on seasons, Legends, weapons, rankings, coverage, evidence quality, verification, corrections and adversarial review.

## 0.3 Most important findings

1. **Timeline.** Apex launched on 2019-02-04 (corroborated) and Season 31 began on 2026-11-03 (official). The 30 completed seasons average 92.9 days (calculated).
2. **Growth of content.** The roster grew from 8 Legends to 28 (15 official and 11 corroborated rows; 2 rows are DISPUTED on class labels only, not on existence), with one new Legend per season through Season 15 and five more since. There are six battle-royale maps, the newest being E-District on 2024-08-06 (corroborated), and 37 registered weapon entities, with no new standard loot-pool weapon after Season 16 (later additions are Akimbo or Elite variants and the limited-use EPG-1; inference).
3. **Systems were rebuilt repeatedly.** Ranked Leagues began in Season 2 (official), a five-class system in Season 16 (corroborated), Legend Upgrades in Season 20 (corroborated), an armor cap and helmet removal in Season 24 (official), Deathbox Respawns in Season 29 (official), and Legend Banning for Diamond+ ranked in Season 31 (official). Which seasons were "most transformative" is an inference from counting structural changes; no retention or sentiment data exists.
4. **Balance records are lower bounds.** The database holds 380 Legend-change rows and 298 weapon-change rows; among source-backed weapon rows nerfs outnumber buffs 103 to 57. These counts measure what was retrieved, not how much Respawn changed.
5. **Popularity data are thin.** No official numeric pick-rate table was retrieved. Of 142 numeric popularity rows (36 of them ALGS presence rows and 4 squad-presence rows, kept as separate metrics), 115 are source-backed (3rd-party or corroborated), grouped into 49 single-source sets; 21 are DISPUTED and 6 are estimates. Tracker (non-ALGS) numeric rows touch 13 of 32 seasons, but only 12 of them have source-backed values (Season 28 rests on a single estimate), and the figures come from trackers with self-selected populations (3rd-party). No source-backed Season 31 pick rate was retrieved for Rookie to Master (only three Predator top-100 figures from one commercial page), and the analysis found zero eligible before/after pairs, so no claim is made that any balance change moved popularity.
6. **Casual versus competitive.** The only direct contrast is Gibraltar: about 100% presence in one ALGS playoff table against 3.6% in casual play in the same undated article (3rd-party; the casual value corroborated). Other pairings are inference: ALGS figures are shares of team slots, public figures shares of tracked players.
7. **Lethality and time to kill.** No measured time-to-kill series exists. Dated changes include an armor cut reverted within about a month (Season 6, official revert), a deliberate shortening in Season 24 (official damage increases; intent 3rd-party) and a later acknowledged drift upward (3rd-party summary). Season 31 theoretical values exist for 19 of 37 weapons, only 3 with fully source-backed inputs (calculated).
8. **Player population.** Retrieved Steam peaks include 117,193 (November 2020), 624,473 on 2023-02-18 (corroborated) and 263,888 in November 2026 (3rd-party). These are mixed-window observations from different sources, not a continuous time series, so no trend rate is claimed. Steam is a PC subset; no all-platform series exists, and cumulative unique players across all platforms passed 100 million by April 2021 (corroborated).
9. **Ranked and competitive.** Ranked rules changed in nearly every era and are not comparable across seasons. An S32 redesign was announced (official, announced, not live). ALGS champions are documented for recent years, including Oblivion at the Year 5 Championship and Team Liquid at the Year 6 Split 2 Playoffs (corroborated), but per-Legend presence for Year 6 was not retrieved.
10. **Developer philosophy.** Official rows show a move from a 2019 goal of rough parity across rig sizes to a multi-input approach using availability-adjusted pick rate, encounter win rate, fight effectiveness and "frustration to face" (official, read as search summaries). No numeric pick-rate or win-rate target bands were found.

## 0.4 Main caveats

- **All research used web-search summaries.** Official pages were seen as titles and snippets, so an "official" label means a search result attributed a fact to an official page, not that the page was read.
- **Placeholders and recall.** 24.2% of rows are recorded gaps (UNAVAILABLE) and 6.7% are recall-unverified structural rows that are not used as facts. The evidence mix is 11.6% official, 10.8% corroborated, 33.7% 3rd-party and 9.1% DISPUTED.
- **Statistical discipline.** Pick rate, win rate, squad presence and ALGS presence are different metrics and are never merged. Steam concurrent players are not total players. Theoretical damage and time-to-kill ignore recoil, accuracy and delays. Documentation counts measure retrieval depth, not change volume. Judgements such as "transformative" are inference.
- **Not assessable.** Whether balance improved, how map design shaped play, and what ranked or event changes did to behaviour or engagement cannot be answered from the retrieved evidence.

## 0.5 Verification outcomes

- **Consolidation:** the consolidation report logged no problems; 47 reviewed corrections changed 71 raw rows; 18 season end dates were normalised (a season ends the day before the next begins), 6 disputed season rows were resolved to the official source, and 23 rows were reassigned to the season containing their date.
- **Independent claim verification:** 555 claims were sampled in a purposive, not random, way. Of 469 actually checked, 215 were confirmed (45.8%), 154 partially confirmed (32.8%), 85 unverifiable (18.1%) and 15 contradicted (3.2%); 86 were not checked, mostly for search budget. Recall-only rows fared worst (4 of 9 checked were contradicted).
- **Adversarial review:** two reviews raised 65 items, resolved as 44 fixed, 2 fixed at medium confidence, 2 partly fixed, 14 limitations stated, 2 rejected as false positives and 1 resolved.
- **Game-state coverage:** of 32 season snapshots, 15 are rated full and 17 partial by the build rule; a stricter recount finds 7 fully source-backed.

Overall confidence is medium for names, dates and what changed when (high only for season names and start dates), low for every statistic, and not assessable for causal or quality questions.



# Reading guide

**What this is.** A reproducible evidence database and analysis of Apex Legends' history, with every fact carrying an evidence label, a source URL and (where checked) an independent verification verdict. It is *not* a complete copy of the game's history: coverage is uneven and this report says where.

**Evidence labels** used in every table: *official* (an official EA/Respawn page was returned by search and states the fact), *corroborated* (two or more independent sources), *3rd-party* (one non-official source), *calc* (derived by formula), *estimate*, *inference* (analytical judgement, not a stated fact), *DISPUTED* (sources conflict), *recall-unverified* (model memory, never used for statistics), *UNAVAILABLE* (searched, not found - a recorded gap).

**How the research was done and what it could not do.** All research used web-search summaries; direct access to ea.com, wikis, trackers, Steam and web archives was blocked in the research environment (a request to open those hosts was declined). Search results often name an official page without showing its text, so many figures are *search-summary-level* and are labelled as such in the evidence notes. This limits every chapter below.

# Database at a glance

| Item | Value |
|---|---|
| Canonical datasets | 33 entity/evidence datasets, plus the source registry, claim ledger, coverage matrix and computed TTK table (CSV + JSON + XLSX sheets) |
| Rows in entity/evidence datasets | 3600 |
| Source registry | 803 distinct URLs across 134 domains |
| Row evidence mix (all datasets) | 3rd-party 1271, UNAVAILABLE 872, official 410, DISPUTED 333, corroborated 332, recall-unverified 240, estimate 91, calc 27, inference 24 |
| Independent claim-verification ledger | 555 claims; 469 checked: 215 confirmed, 154 partially confirmed, 15 contradicted, 85 unverifiable; 86 not checked |
| Corrections applied by the review layer | 47 (every one stamped on its row; raw files never edited) |
| Reconstructed game-state snapshots | 32 seasons: partial 17, full 15 |

# 1. Scope, Research Activity, Methodology and Limits

This chapter says what the research set out to do, how the evidence base was built, what actually happened during the research, how the claims were checked, and what the resulting database cannot support. Every later chapter inherits these limits. Process facts below come from the project files (`raw/`, `dossiers/`, `verification/`, `data/consolidation_report.json`, `analysis/METHODS.md`). They are not Apex Legends facts, so they carry file references instead of evidence labels.

## 1.1 The research brief

The brief was to reconstruct the history of Apex Legends from its launch period to the current season, with every fact carrying an explicit evidence label. The database covers Season 0 (the launch period, 2019-02-04, corroborated, [Game Informer](https://gameinformer.com/2019/02/04/respawn-reveals-and-releases-apex-legends-a-battle-royale-game-set-in-titanfalls)) through Season 31 "Cipher", which began 2026-11-03 (official, [EA seasons page](https://help.ea.com/en/articles/apex-legends/seasons-and-updates/); the independent verifier confirmed the start date, noting that one outlet gave 2026-11-05). The research date is 2026-12-18, and Season 31 is still running, so its duration is not computed.

| Item | Scope as built | Source |
|---|---|---|
| Seasons | 32 rows, S00 to S31 (S00 = launch period) | `data/seasons.json` |
| Legends | 28 | `data/legends.json` |
| Weapons | 37 weapon entities | `data/weapons.json` |
| Maps | 32 map entities (battle-royale maps, variants, Arenas/Control maps, training areas; see the data dictionary) | `data/maps.json` |
| Entity and evidence datasets | 33, holding 3,600 canonical rows | `data/consolidation_report.json` |
| Ledger, derived and registry datasets | `claim_verification` (555), `weapon_ttk` (1,442), `sources` (803 URLs across 134 domains) | `data/consolidation_report.json` |

Domains in scope were seasons and patches; Legends (abilities, stats, upgrades, balance changes, classes); weapons and equipment; maps, events and game modes; ranked rules and matchmaking; ALGS competitive observations; pick-rate and performance observations; player population; core gameplay and technical changes. Appendix E (coverage matrix) shows which dataset-by-season cells are populated, and Appendix F gives evidence quality by dataset.

![Dataset-by-season coverage matrix from data_coverage.csv; grey or sparse cells mean no source-backed row was retrieved, not that nothing happened.](../figures/F10_coverage_matrix.png)

## 1.2 Disclosure: what actually happened

This section is deliberately blunt, because it determines how much weight any number in the report can bear.

1. **Web-search summaries only.** All research used web-search result summaries. Direct access to ea.com, community wikis, stat trackers, Steam pages and web archives was blocked in the research environment, and, according to the project README, a request to open those hosts was declined (the dossiers record the blocking, not the request). Dossiers repeat this in nearly every agent's limitations section, and one weapon agent recorded that its fetch attempt failed because the host was not in the session's allowed network domains.
2. **Official pages were seen as titles and snippets, not as documents.** An `OFFICIAL_CONFIRMED` row means that a search result pointed to an official EA page and its summary stated the fact. The page body was usually not read. Several season dossiers say that EA pages returned navigation text only, so exact before/after numbers are often missing. Search-summary text is also machine-paraphrased and can be wrong, which is one reason the verification layer exists.
3. **The search budget was shared and the first run exhausted it.** The first parallel run (the 43 initial agents) drew on one shared per-run budget of about 200 searches. Most of the 41 initial-run dossiers record that later searches were refused as "budget used up" or equivalent wording (the project files hold no tally of this), often after one to three productive searches. Two dossiers (`competitive-algs-2020-2022`, `competitive-algs-2023-2026`) describe themselves as mostly empty, and several equipment and event dossiers describe themselves as skeleton, placeholder-grade or severely incomplete. In those cases the agents wrote `RECALL_UNVERIFIED` or `UNAVAILABLE` rows and, per their own notes, did not work around the refusal. This report gives no search-count total, because the project files do not hold a reliable one (counts appear only as self-reports inside some dossiers). It gives the per-agent caps instead (below).
4. **Later runs were capped per agent and aimed at gaps.** Later research runs gave each agent 11 or 12 searches (verifiers 14, section 1.5) and told it to target gaps in the existing data, to add only new or conflicting rows, and to stop searching if a search was refused.
5. **Some initial-run rows seeded from a draft catalog.** At least one event dossier says its unsearched rows were the caller's unverified draft catalog, kept as leads with `RECALL_UNVERIFIED` and with draft dates held in separate fields rather than promoted to `start_date`/`end_date`. The raw catalog files also lean on recall: `catalog-weapons-maps` has 20 `RECALL_UNVERIFIED` weapon rows out of 37.

### 1.2.1 Runs, in order

| Run | Raw files | Raw rows | Scope | Search cap per agent (source) |
|---|---:|---:|---|---|
| Initial | 43 | 1,765 | Catalog (seasons/events/modes, Legends, weapons/maps), season profiles S00-S31, Legend deep-dives (6), weapon deep-dives (4), maps (2), events (3), game modes, stats (pick rates, weapon usage), competitive/ALGS (2), equipment (2), gameplay (2), technical, ranked (2), population | Shared budget of about 200, exhausted by this run (dossiers) |
| Gap-fill 1 | 14 | 1,023 | Balance history and reworks, top-picked Legends, weapons (AR/SMG/LMG, other, balance history), S31 state, maps/modes, pick rates (current, historical), population, ranked S31 and distribution, ALGS meta, modern events, armor/TTK gameplay | 12 searches reported by the dossiers that state a count |
| Gap-fill 2 | 15 | 808 | Season profiles S12-S31 (7 agents), equipment (2), ALGS (2), population, technical, ranked history, current Legend perks | at most 12 (workflow script) |
| Gap-fill 3 | 9 | 279 | Current (S31) weapon base stats, in groups of weapons | at most 11 (workflow script) |
| Gap-fill 4 | 4 | 174 | Weapon release seasons, Legend classes, developer balance-philosophy statements, casual-vs-competitive popularity | at most 12 (workflow script) |
| Independent claim verification | V01-V18 | 555 claims | See section 1.5 | V10-V18 at most 14 each; V01-V09 caps are not recorded in the retained files |
| Adversarial reviews | 2 | 28 + 37 items | Methodology review, factual review | Search use is not recorded in the retained files. |
| Internal-consistency audit | 1 | 6 items | Date-window, direction-of-change and season-gap checks | Data-only |

Totals from the files: **85 agent output files in `raw/`** and **83 dossiers in `dossiers/`**. The two raw files without a dossier are `catalog-legends` and `catalog-weapons-maps`; both carry their caveats inside the JSON instead. The raw files hold 4,049 rows. The canonical database holds 3,600 after 21 exact duplicates were removed, 416 rows were merged into entity rows, 8 rows were deleted by corrections and 4 statistic rows were quarantined (4,049 - 21 - 416 - 8 - 4 = 3,600).

## 1.3 Architecture and the data contract

The system is a deterministic pipeline. Specialist agents write raw evidence files, `scripts/consolidate.py` merges them, a correction layer applies reviewed fixes without touching raw files, `scripts/analysis.py` computes statistics, and independent verifiers and adversarial reviewers feed back into the corrections.

| Stage | What it does | Output |
|---|---|---|
| Specialist agents | Each agent owned a topic and wrote `raw/<label>.json` as `{"agent": ..., "datasets": {...}}` plus a dossier with findings, quantitative data, sources, evidence quality, contradictions, gaps, limitations and unresolved questions | `raw/` (85 files), `dossiers/` (83 files) |
| Consolidation | Validates status values, normalises ids and season ids, applies the no-recall rule, removes exact duplicates, merges entity rows, applies corrections, joins verification verdicts, derives season boundaries, builds the source registry, coverage matrix, per-weapon calculated TTK and game-state snapshots | `data/*.csv`, `data/*.json`, `apex_database.xlsx`, `consolidation_report.json` |
| Correction layer | Reviewed `set`/`delete` instructions keyed to exact row values; stamped on each affected row (section 1.6) | `corrections/corrections.json` |
| Analysis | Counts, cadence, durations, concentration, population series, evidence-quality shares, each with its n and a stated guardrail | `analysis/analysis_results.json`, CSV tables, `METHODS.md` |
| Verification | Independent verifiers re-checked sampled claims against new searches, and two adversarial reviewers attacked the methodology and the facts | `verification/`, `data/claim_verification.csv` |

The data contract (`00_data_contract.md`) fixed the following rules, which are the reason rows from 85 independent agents could be merged mechanically.

- **Required row fields.** Every row has `row_id`, `verification_status`, `source_url` (or `null`), `source_tier` (1-9; the contract says null for recall) and an evidence note. Dates are ISO and missing values are `null`, never a guess.
- **Source tiers.** From 1 (official EA/Respawn announcement) through patch notes, season publications, developer interviews, official ALGS statistics, established trackers, archived snapshots and community wikis, down to 9 (independent analysis and news).
- **URL integrity.** The `source_url` had to be a URL that a search result actually returned.
- **Metric precision.** Pick rate (share of players choosing a Legend) must not be confused with team presence, win rate or usage. Each observation records the tracker, scope, observation window and population note, because a tracker's population is not the whole player base.
- **Announced vs live.** Patches are marked `announced` or `live_confirmed`.
- **Identifiers.** Seasons are `S00`-`S31`; patch, Legend, weapon and map ids are slugs.
- **Own-words summaries.** Agents were told to summarise patch notes rather than paste them.

Consolidation normalised 121 weapon aliases, categorised 72 map rows and flagged 40 group rows (`data/consolidation_report.json`). Group rows are excluded from counts.

## 1.4 Evidence taxonomy

Nine statuses are used. The report writes them as shown in the second column. The last two columns give each status's row count and share of the 3,600 canonical rows, counted from the final `data/*.json` rows (UNAVAILABLE rows are recorded gaps rather than claims). The per-dataset counts in `data/consolidation_report.json` were taken before the verification join and the season-dispute resolution, so they differ slightly (for example 410 official, 332 corroborated, 1,271 third-party and 333 disputed). The differences are the 58 promotions and 1 demotion in section 1.5 and 6 season rows resolved from disputed to official.

| Status in data | Label in text | Meaning in this project | Rows | Share |
|---|---|---|---:|---:|
| `OFFICIAL_CONFIRMED` | (official) | A retrieved search result points to an official EA/Respawn/ALGS page and states the fact. The page body was normally not read (section 1.2). | 416 | 11.6% |
| `CORROBORATED` | (corroborated) | At least two independent non-official sources state it, or an independent verifier supplied a second independent source (section 1.5). | 390 | 10.8% |
| `THIRD_PARTY` | (3rd-party) | One non-official source (wiki, tracker, news site). | 1,212 | 33.7% |
| `CALCULATED` | (calc) | Derived by formula from other rows; the formula is in the evidence note. | 27 | 0.8% |
| `ESTIMATE` | (estimate) | Rounded or approximate in the source, or interpolated. | 91 | 2.5% |
| `INFERENCE` | (inference) | Analytical judgement, not a stated fact. | 24 | 0.7% |
| `DISPUTED` | (DISPUTED) | Sources conflict; both versions are kept. | 328 | 9.1% |
| `RECALL_UNVERIFIED` | (recall-unverified) | Model memory with no retrieved source. Permitted only for structural facts (names, rough dates, ordering) and ability or weapon numeric values. | 240 | 6.7% |
| `UNAVAILABLE` | (UNAVAILABLE) | Searched and not found; the row has `value = null` so the gap is on record. | 872 | 24.2% |

Four consequences follow for readers.

- **Placeholders are in the denominator.** 24.2% of canonical rows are `UNAVAILABLE` placeholders. Appendix F excludes them when it computes evidence shares over assessable rows (`analysis/METHODS.md`).
- **"Any citation" is not "verified".** `analysis_results.json` reports the share of rows that cite any source separately from the share that are `CORROBORATED`. Only `OFFICIAL_CONFIRMED` and `CORROBORATED` rows meet a verification standard. For example, only 0.7% of the assessable pick-rate rows are official and 2.0% are corroborated; for `weapon_stats`, 2.2% are official, 14.1% corroborated and 28.2% disputed.
- **No recall for statistics.** Pick rates, win rates, weapon usage, population counts, competitive observations, rank distributions and team compositions may not use `RECALL_UNVERIFIED`. Consolidation quarantines any such row that carries a value. Four rows were quarantined for having a statistic but no source URL: three Steam population figures for 2026-05 and 2026-06 whose source page could not be identified, and one mobile lifetime-revenue figure dated 2023-05-01 (`data/quarantine.csv`).
- **Judgement labels are inference.** A season's "transformative" flag is a research judgement (inference), not a published classification.

![Evidence composition by dataset: share of rows per verification status.](../figures/F11_evidence_quality.png)

## 1.5 Verification design (stratified, not random)

After each research phase, independent verifiers (V01-V18) received a list of claims and were told to try to refute or confirm each one with new searches, preferably not the recorded source. The verdict scale is `CONFIRMED`, `PARTIALLY_CONFIRMED` (core right, a field or number differs), `CONTRADICTED`, `UNVERIFIABLE` (searched, nothing usable) and `NOT_CHECKED` (no search, usually for budget). Verifiers were told not to use model memory as evidence (V10-V18 instructions; the V01-V09 instructions are not retained).

**This is a stratified, purposive sample, not a random one, and its rates must not be generalised.**

- V01-V09 (258 claims) were the first round. V10-V18 (297 claims) were drawn from the gap-fill-2 rows, with a 14-search cap each. `analysis/METHODS.md` quotes the 258-claim figure, which is the first round only; the full ledger holds 555 claims.
- Strata were topics. Verifiers were assigned by dataset family (seasons, Legends and events, Legend changes, weapon changes, weapon stats, pick rates, population/ALGS/ranked, modes/maps/technical/patches, and their gap-fill-2 counterparts). The V10-V18 instructions told verifiers to prioritise numeric and date claims and rows whose recorded status was `OFFICIAL_CONFIRMED` or `CORROBORATED`, because overconfident labels are the costliest error. V01 took all 32 season rows.
- The sample is not proportional to the database and contains no `UNAVAILABLE` placeholders. In the ledger, 18.9% of claims were recorded as official, 11.5% as corroborated and 16.6% as disputed, against 11.6%, 10.8% and 9.1% of canonical rows. The sample therefore over-represents official and disputed rows; corroborated rows are close to their database share. (The ledger statuses are as recorded at sampling time and the canonical shares are after consolidation, so the comparison is approximate.)
- Coverage is uneven. The ledger touches 23 datasets. It has no claims for `weapons`, `legend_upgrades`, `legend_compositions`, `weapon_usage`, `map_changes`, `map_pois`, `map_rotations`, `event_rewards`, `event_gameplay_changes` or `game_mode_changes`. Only 26 of 775 `weapon_stats` rows and 22 of 213 `legend_pick_rates` rows were sampled.

### 1.5.1 Outcomes

Of 555 claims, 469 were checked and 86 were not. Of the 86 not checked, 80 carry a note citing budget, for example the launch roster rows in V02 ("not searched due to budget").

| Verdict | Claims | Share of the 469 checked |
|---|---:|---:|
| CONFIRMED | 215 | 45.8% |
| PARTIALLY_CONFIRMED | 154 | 32.8% |
| UNVERIFIABLE | 85 | 18.1% |
| CONTRADICTED | 15 | 3.2% |
| NOT_CHECKED | 86 | (excluded) |

Selected datasets, from `data/claim_verification.csv` (all 23 are in Appendix G):

| Dataset | Claims | Checked | Confirmed | Partial | Contradicted | Unverifiable |
|---|---:|---:|---:|---:|---:|---:|
| legend_changes | 72 | 60 | 27 | 12 | 3 | 18 |
| weapon_changes | 60 | 54 | 22 | 20 | 1 | 11 |
| seasons | 52 | 44 | 17 | 25 | 0 | 2 |
| competitive_meta | 46 | 41 | 29 | 7 | 0 | 5 |
| player_population | 44 | 35 | 14 | 14 | 2 | 5 |
| weapon_stats | 26 | 26 | 7 | 12 | 2 | 5 |
| legend_pick_rates | 22 | 22 | 6 | 6 | 0 | 10 |
| ranked_rules | 22 | 19 | 2 | 17 | 0 | 0 |

How to read these numbers:

- **Partial is common, especially for dates.** The 25 partial verdicts on season rows mostly concern end dates that were inferred from the next season's start, not directly confirmed, or that differ by a day between sources. V01 notes, for example, that the end of Season 1 was never officially announced and that outlets give different dates.
- **Unverifiable is not wrong.** Ten of 22 pick-rate claims could not be re-found, which is consistent with tracker pages being hard to reach (section 1.8), though the ledger does not record the reason. It does not show that the figures are false.
- **Recall rows fared worst, on a small sample.** Of the 15 claims on `RECALL_UNVERIFIED` rows, 9 were checked and 4 were contradicted (against 15 of 469 for the whole ledger). Examples are the cross-play beta (placed in Season 14 by recall) and the 120 fps/native console version timing.
- **Verification changed statuses.** Consolidation promoted 58 `THIRD_PARTY` rows to `CORROBORATED` (verdict `CONFIRMED`, flagged independent of the original source, with an evidence URL). It demoted 1 row to `DISPUTED` automatically. Promotion rests on one verifier's search results, so "corroborated" by this route is weaker than two sources found by the original agent.
- **Rows with `independent_check` of CONTRADICTED, or status DISPUTED, should be read as uncertain.** A verifier's suggested `correct_value` is attached to the row, but the recorded value is not overwritten.

Two adversarial reviews followed, plus an audit. The methodology review raised 28 items (12 high, 13 medium, 3 low). The factual review raised 37 (15 high, 13 medium, 9 low). The resolution ledger (`verification/adversarial_resolution.json`, Appendix I) records an outcome for all 65: 44 fixed, 2 fixed at medium confidence, 2 partly fixed, 14 limitations stated, 2 rejected as false positives and 1 resolved. All 14 "limitation stated" outcomes are methodology items, meaning the weakness cannot be fixed with the retrieved data and is disclosed instead. Of the audit's six flagged items, two were real date errors (the Ignite midseason patch date and the 14-day gap between S01 and S02), two were date-window flags that were not errors in the underlying fact (the June 20 2019 PC client update and a pre-season announcement dated before its season began) and two were false positives about the direction of a change (Mad Maggie fire damage taken and Charge Rifle select-fire penalty).

## 1.6 Correction layer

Raw files are never edited. A reviewed correction is an entry in `corrections/corrections.json` with an id, dataset, operation (`set` or `delete`), a match on exact raw field values, the new values, an evidence URL, a reason and an origin. When consolidation applies it, the affected row receives a `correction_id` and an `original_values` field; deleted rows are written to `data/corrections_deleted_rows.csv`.

| Item | Count | Source |
|---|---:|---|
| Correction entries applied | 47 (41 `set`, 6 `delete`) | `consolidation_report.json` |
| Raw rows matched | 71 (8 of them deleted) | `consolidation_report.json` |
| Origin: adversarial factual review (AF-) | 25 | `corrections/corrections.json` |
| Origin: second-round verifiers (V10, V11, V14, V15, V16, V18) | 21 | `corrections/corrections.json` |
| Origin: gap-fill 4 | 1 | `corrections/corrections.json` |
| Datasets touched | 13, led by `legend_changes` (8), `events`, `legends`, `player_population` and `competitive_meta` (5 each) | `corrections/corrections.json` |

Appendix H lists every correction with its reason. Examples include the Ignite mid-season patch date, which was corrected from an estimated 2023-09-12 (before the season began) to 2024-01-09, and the five class-system change rows in the Bloodhound dossier batch (Bloodhound, Gibraltar, Lifeline, Pathfinder, Wraith; C011-C015), which were moved from S09 to Season 16 at medium confidence with the original date kept.

Consolidation also applies derived rules and logs them:

- **Season boundary convention.** A season ends the day before the next one begins. 18 season end dates were normalised and the originally reported end is kept in `end_date_reported`. The adversarial factual review found that 27 of 30 durations had been off by one and S01's end date was wrong, so this rule changed the duration statistics. One example is S01, which now runs 2019-03-19 to 2019-07-01 (105 days; the reported end was 2019-06-18). The review rated the new S01 end date medium confidence and an inference from the Season 2 start of 2019-07-02, because no retrieved result states an S01 end date explicitly. The S01 row nonetheless keeps its `OFFICIAL_CONFIRMED` label.
- **Date-to-season consistency.** 23 rows were reassigned to the season whose window contains their date, using a one-day tolerance.
- **Season disputes.** 6 season rows (S25 to S30) flagged `DISPUTED` that cite an EA page and had no remaining field conflict were resolved to `OFFICIAL_CONFIRMED`. This is a rule-based preference for the official source. Each row's `dispute_resolution` field describes the wiki difference as one day or less, but the rule itself tests only for an EA source and the absence of field conflicts.
- **Verification joins.** Each sampled row gets `independent_check`, `independent_note` and `independent_evidence_url`. A verifier's suggested `correct_value` is attached but does not overwrite the value.

## 1.7 Statistical guardrails

`analysis/METHODS.md` holds the method for every statistic. The rules that most shape the report are these.

- **Counts are lower bounds.** Balance-change, patch and event counts measure what the research retrieved, not the volume of real change. The season "ranking" is labelled documentation density.
- **Pick rate, win rate, squad presence and ALGS team presence are different metrics** and are never merged. Observation sets are grouped by source article, scope, tier, window and metric, never by tracker name.
- **No pre/post claim.** The analysis found zero eligible pairs where the same source, scope, tier and metric was observed wholly before and wholly after a dated balance change. The report therefore makes no claim that any buff or nerf changed popularity, and correlation would not establish causation in any case.
- **No concentration or cross-tier statistics.** No pick-rate set had 8 or more Legends, and no article gave two tiers of the same window with 8 or more common Legends. Both analyses return "insufficient data".
- **Theoretical lethality only.** Damage-per-second and time-to-kill figures ignore recoil, accuracy, burst or charge delays and headshots. Only 3 of 37 weapons have complete source-backed S31 inputs (Appendix C). A cross-season TTK trend was not computed, because the weapon set and stat coverage differ by season.
- **Population is not summed.** Steam concurrent players are not cross-platform players. EA-reported counts are a separate metric, and no percent change between first and last observation is calculated.
- **No extrapolation** to periods, tiers or populations that were not observed.

## 1.8 What could not be done

| Gap | What it means for the report |
|---|---|
| **No direct page reads.** | No patch-note page, wiki page, tracker table or forum thread was read in full. Numbers often come from the one sentence a search summary surfaced, which can be paraphrased or wrong. Weapon and Legend numbers in particular lack before/after tables. |
| **No tracker access.** | Steam charts, stat trackers, ALGS statistics pages and web archives were unreachable. All tracker-derived figures (pick rates, win rates, population series) are search-summary transcriptions. They often name no page, so some rows carry a null `source_url`. |
| **No per-tier pick-rate series.** | 36 pick-rate rows have scope `ranked_tier`, but only 16 are source-backed, spread across several tiers, sources and dates. At S31 only 9 source-backed pick-rate rows exist: 6 for general battle royale (all tiers) and 3 for Predator. No source-backed series of pick rates by ranked tier over time was retrieved. |
| **Weak weapon numbers.** | Of 775 `weapon_stats` rows, 285 are `UNAVAILABLE`, 138 are `DISPUTED`, and 11 are official. One gap-fill-3 dossier records that no official numeric weapon table was retrievable and that only MetaBot rows were S31-specific. The `weapon_usage` dataset has 9 rows, all `UNAVAILABLE`. |
| **No win-rate or ranked-distribution depth.** | 42 of 62 `legend_performance` rows are `UNAVAILABLE`. Of 36 `ranked_distribution` rows, 8 are `UNAVAILABLE` and 6 are `RECALL_UNVERIFIED`. Rank systems differ across seasons, so distributions are not comparable between eras. |
| **No engagement, reception or intent data beyond headlines.** | Event pricing notes are empty for 36 of 51 event rows and reception notes for 47 of 51; the events dataset has no developer-rationale field. Where an agent noted a cause, it is cited as that source's statement, not as an established cause. |
| **Thin early-run domains.** | Competitive/ALGS, equipment, events and several season profiles were first collected under the exhausted budget and filled afterwards by capped gap-fill agents, so their depth is uneven (Appendix E). |
| **Unsampled datasets.** | Ten datasets have no verification claims (section 1.5). Their labels are the original agents' labels. |
| **Verifier budget limits.** | 80 claims were left unchecked for budget, and the V01-V09 search caps were not recorded in the retained files. |
| **Open data issues.** | Appendix I records limitations that could not be resolved. Some conflicts were recorded as disputed at collection time (for example, the catalog caveats note conflicting class labels for several Legends and a Season 26 name conflict) and were settled only where a correction or consolidation rule says so. |

## 1.9 Reproducibility

The database is rebuilt from the raw files by scripts, with the same input giving the same output (`UPDATE_INSTRUCTIONS.md`).

```
python3 scripts/consolidate.py          # raw/*.json + corrections/ + verification/ -> data/*, apex_database.xlsx
python3 scripts/build_dictionary.py     # data/DATA_DICTIONARY.md
python3 scripts/analysis.py             # analysis/analysis_results.json + CSV tables
python3 scripts/figures.py              # figures/*.png|svg + manifest.json
python3 scripts/build_encyclopedia.py   # report/encyclopedia, report/legends, report/weapons
python3 scripts/build_dashboard.py      # dashboard/apex_dashboard.html
```

What can be reproduced and what cannot:

- **Reproducible from the repository.** Consolidation, every statistic (the bootstrap uses a fixed seed of 12345 and 5,000 resamples), the figures, the encyclopedias, the dashboard, and the verification join. Each corrected row shows its original values.
- **Not reproducible from the repository.** The search results themselves. The raw files record what agents reported from search summaries as of the research date (2026-12-18); re-running the searches later may return different pages, and search summaries are not archived here. Only the URLs and the agents' notes are preserved.
- **Extending it.** New evidence goes into a new `raw/<label>.json` that follows the contract, wrong values are fixed through `corrections/corrections.json` (never by editing `raw/`), and new verification claims go into `verification/claims_V*.json`.
- **Provenance.** Every row carries its agent label, so any statistic can be traced back to the raw row, the source URL and, where sampled, the verifier's note. Appendix J summarises the source registry; the domains supporting the most rows are ea.com (477 rows), dotesports.com (216), metabot.gg (186) and esports.gg (173). `ea.com` here is the bare domain only (help.ea.com, forums.ea.com and others are separate entries).

## 1.10 How to read the rest of the report

Chapters 2 to 9 present the database by domain, and chapter 10 reports the statistics and the adversarial findings in full. In each chapter, read an evidence label as "what the retrieval process could establish", read every count as a lower bound, and treat any "dominant", "transformative" or "improved" wording as an inference unless a row says otherwise. Where a chapter says a quantity was not retrieved, this chapter explains why: the sources that would hold it were not reachable.

# 2. Season-by-Season History (S00-S31) and the Most Transformative Updates

## 2.1 Scope, conventions and how to read the profiles

This chapter profiles every season in the database, S00 to S31, and then ranks seasons and individual updates by *documented structural change*. It is built from the `seasons` table (32 rows; the season rows themselves are 26 official, 5 corroborated and 1 3rd-party), cross-checked against the patch registry, legend and weapon change rows, gameplay, equipment, ranked, map, mode and technical rows, the independent-verification notes, and corrections C080-C082.

Conventions that matter when reading the profiles:

- **S00 is a project label, not an EA season.** It covers the launch period (2019-02-04 to the day before Season 1). EA's own URL slugs call launch-era updates "preseason" updates.
- **Season boundaries differ by about a day between sources.** The calendar below uses the consolidated rule: a season ends the day before the next one starts, and duration is the number of days between starts. EA's help page and the wiki disagree by about a day at several boundaries (flagged in the profiles); the wiki end date for S27 is six days earlier than EA's. The S01 end date is an inference: EA's help page and one outlet give 18 June 2019 (others give 17 June or 4 June), the independent check found the end was never officially announced, and S02 began on 2019-07-02, so 2019-07-01 follows from the consolidation rule.
- **Labels.** A season's label (official / corroborated / 3rd-party) describes the *season row* (identity and dates). Headline items inherit that label only where stated; where a specific row backs a fact, its own label is given. Key facts link to the row's source.
- **"New content"** is derived from the Legends, weapons and maps tables (`release_season_id`) and covers Battle Royale maps only; Arenas and Control maps are not listed as new maps.
- **No popularity claims.** The database holds no source-backed pick-rate, win-rate or ALGS series by season for S00-S31 in the form needed to describe a "meta" statistically, and the analysis found zero eligible pre/post pairs, so nothing here says a balance change caused a popularity change. "Meta" lines report what outlets or developers said, labelled as opinion where applicable.
- **Documentation depth is not change volume.** Counts of patches or balance rows measure what the research run retrieved (see 2.4).

## 2.2 Calendar at a glance

![Complete timeline: every season bar (S00 to S31), Legend release dates and event start dates from the canonical datasets.](../figures/F01_timeline.png)

![Season durations: days from season start to the day before the next season starts (S00 and the running season excluded).](../figures/F16_season_duration.png)

| Season | Name | Start | End | Days | Season-row label | New Legends | New weapons | New BR maps | Flag |
|---|---|---|---|---:|---|---|---|---|---|
| S00 | Launch period (pre-season) | 2019-02-04 | 2019-03-18 | 43 | corroborated | 8 launch Legends | 20 catalogued (see S00) | Kings Canyon | yes |
| S01 | Wild Frontier | 2019-03-19 | 2019-07-01 | 105 | official | Octane | - | - | yes |
| S02 | Battle Charge | 2019-07-02 | 2019-09-30 | 91 | official | Wattson | L-STAR EMG | - | yes |
| S03 | Meltdown | 2019-10-01 | 2020-02-03 | 126 | official | Crypto | Charge Rifle | World's Edge | yes |
| S04 | Assimilation | 2020-02-04 | 2020-05-11 | 98 | official | Revenant | Sentinel | - | no |
| S05 | Fortune's Favor | 2020-05-12 | 2020-08-17 | 98 | official | Loba | - | - | no |
| S06 | Boosted | 2020-08-18 | 2020-11-03 | 78 | official | Rampart | Sheila (Rampart mounted LMG), Volt SMG | - | no |
| S07 | Ascension | 2020-11-04 | 2021-02-01 | 90 | official | Horizon | - | Olympus | yes |
| S08 | Mayhem | 2021-02-02 | 2021-05-03 | 91 | official | Fuse | 30-30 Repeater | - | no |
| S09 | Legacy | 2021-05-04 | 2021-08-02 | 91 | official | Valkyrie | Bocek Compound Bow | - | yes |
| S10 | Emergence | 2021-08-03 | 2021-11-01 | 91 | official | Seer | Rampage LMG | - | no |
| S11 | Escape | 2021-11-02 | 2022-02-07 | 98 | official | Ash | C.A.R. SMG | Storm Point | yes |
| S12 | Defiance | 2022-02-08 | 2022-05-09 | 91 | official | Mad Maggie | - | - | no |
| S13 | Saviors | 2022-05-10 | 2022-08-08 | 91 | corroborated | Newcastle | - | - | yes |
| S14 | Hunted | 2022-08-09 | 2022-10-31 | 84 | corroborated | Vantage | Throwing Knife (Gun Run LTM only) | - | yes |
| S15 | Eclipse | 2022-11-01 | 2023-02-13 | 105 | official | Catalyst | - | Broken Moon | yes |
| S16 | Revelry | 2023-02-14 | 2023-05-08 | 84 | corroborated | - | Nemesis Burst AR | - | yes |
| S17 | Arsenal | 2023-05-09 | 2023-08-07 | 91 | corroborated | Ballistic | - | - | no |
| S18 | Resurrection | 2023-08-08 | 2023-10-30 | 84 | official | - | - | - | no |
| S19 | Ignite | 2023-10-31 | 2024-02-12 | 105 | official | Conduit | - | - | no |
| S20 | Breakout | 2024-02-13 | 2024-05-06 | 84 | official | - | - | - | yes |
| S21 | Upheaval | 2024-05-07 | 2024-08-05 | 91 | official | Alter | - | - | no |
| S22 | Shockwave | 2024-08-06 | 2024-11-04 | 91 | official | - | Akimbo Mozambique, Akimbo P2020 | E-District | yes |
| S23 | From the Rift | 2024-11-05 | 2025-02-10 | 98 | official | - | EPG-1 | - | no |
| S24 | Takeover | 2025-02-11 | 2025-05-05 | 84 | 3rd-party | - | - | - | yes |
| S25 | Prodigy | 2025-05-06 | 2025-08-04 | 91 | official | Sparrow | - | - | no |
| S26 | Showdown | 2025-08-05 | 2025-11-03 | 91 | official | - | RE-45 Burst (Elite Weapon) | - | yes |
| S27 | Amped | 2025-11-04 | 2026-02-09 | 98 | official | - | - | - | no |
| S28 | Breach | 2026-02-10 | 2026-05-04 | 84 | official | - | Hemlok Breach AR (Elite Weapon) | - | yes |
| S29 | Overclocked | 2026-05-05 | 2026-08-03 | 91 | official | Axle | - | - | yes |
| S30 | Marked | 2026-08-04 | 2026-11-02 | 91 | official | - | - | - | no |
| S31 | Cipher | 2026-11-03 | ongoing | - | official | - | Akimbo Wingman | - | not assessed |

"Flag" is the database's `transformative_flag`, a research judgement (see 2.5), not a published classification. Across the 30 completed seasons S01-S30, duration averages 92.9 days (median 91; range 78 days for S06 to 126 days for S03; bootstrap 95% CI of the mean 89.8-96.3). The first half (S01-S15) averages 95.2 days and the second half (S16-S30) 90.5; a two-sided Mann-Whitney test gives p = 0.21, so the difference is descriptive only. S31 began 2026-11-03 and had run 45 days at the 2026-12-18 as-of date (CALCULATED); its end is not retrieved.

## 2.3 Season profiles

### 2.3.1 S00-S03: launch to the first map swap

**S00 - Launch period (pre-season)** | 2019-02-04 to 2019-03-18 (43 d; end CALCULATED) | season row (corroborated) [Game Informer](https://gameinformer.com/2019/02/04/respawn-reveals-and-releases-apex-legends-a-battle-royale-game-set-in-titanfalls)
- *New:* eight launch Legends (Bangalore, Bloodhound, Caustic, Gibraltar, Lifeline, Mirage, Pathfinder, Wraith); Kings Canyon (3rd-party); 20 catalogued weapons, of which only 11 carry a source-backed label (10 3rd-party, plus Havoc, corroborated, added 2019-02-20) and 9 are RECALL_UNVERIFIED (Triple Take, G7 Scout, Kraber, Wingman, P2020, RE-45, Mozambique, EVA-8, Mastiff).
- *Key changes:* Respawn reported more than 25 million players in the first week and "well over" 2 million concurrent players across platforms (both corroborated; [Engadget](https://www.engadget.com/2019-02-11-apex-legends-25-million-players.html)); 50 million reported by 2019-03-04 (corroborated, counts anyone who launched the game at least once). First live balance update 2019-03-06 (official; [notes](https://ea.com/games/apex-legends/news/live-balance-update-march-2019)): Wingman rate of fire 3.1 to 2.6 rps and Skullpiercer multiplier 2.5 to 2.25, Peacekeeper rechamber and floor availability reduced, Caustic tactical cooldown 30 to 25 s.
- *Meta and gaps:* the only meta evidence is one pro's tier list rating Wingman, Mastiff and Kraber S-tier (3rd-party opinion); no pick or win data. Launch armour and healing values are RECALL_UNVERIFIED. S00 has the weakest row-level sourcing of any season (see 2.4).

**S01 - Wild Frontier** | 2019-03-19 to 2019-07-01 (105 d) | official [patch notes](https://ea.com/games/apex-legends/news/preseason-update-march-wild-frontier-update)
- *New:* Octane (corroborated). No new weapon or BR map.
- *Key changes:* first Battle Pass (950 Apex Coins; patch-note coverage; the launch-patch row is DISPUTED on its version label only); hitbox adjustments for Gibraltar, Caustic and Pathfinder; the 2019-04-16 balance patch gave Gibraltar and Caustic a 10% damage-taken reduction perk (official rows) and nerfed Wingman and Spitfire (magnitudes UNAVAILABLE); first limited-time event, Legendary Hunt, 2019-06-04 to 06-18 (event row corroborated; the independent date check was UNVERIFIABLE, and the 06-18 end is the challenge-window end in an official patch row).
- *Meta and gaps:* only third-party commentary (a "stale" Pathfinder/Wraith/R-301/Wingman meta); no season-1 pick or win data. Four of the season's patch rows are DISPUTED. The database flags S01 transformative, yet its own significance note calls the changes incremental rather than structural.

**S02 - Battle Charge** | 2019-07-02 to 2019-09-30 (91 d) | official [patch notes](https://forums.ea.com/blog/apex-legends-game-info-hub-en/apex-legends-season-2-patch-notes---722019/9458102)
- *New:* Wattson; L-STAR EMG (both official).
- *Key changes:* Ranked Leagues Series 1 launched 2019-07-02 (official; Bronze to Apex Predator with RP entry costs; kill/placement scoring UNAVAILABLE); large Kings Canyon changes (official map row); Iron Crown (2019-08-13 to 08-27) and Voidwalker events.
- *Meta and gaps:* no retrievable pick, win or ALGS data. Start date independently confirmed. A claim that server tick rate rose in this season was searched and is unsupported (UNAVAILABLE row).

**S03 - Meltdown** | 2019-10-01 to 2020-02-03 (126 d, the longest) | official [patch notes](https://forums.ea.com/blog/apex-legends-game-info-hub-en/season-3-meltdown-patch-notes/9458756)
- *New:* Crypto, Charge Rifle, World's Edge (all official).
- *Key changes:* World's Edge became the only playable BR map at launch and Kings Canyon left the playlists (official map row); Charge Rifle nerfed twice in weeks (17 Oct corroborated; 25 Oct DISPUTED); Ranked Series 2 counted assists toward kills with a combined cap of 5 and a placement multiplier (official; [EA](https://www.ea.com/en-au/games/apex-legends/news/ranked-league-series-2)); Duos LTM from 2019-11-05.
- *Meta and gaps:* commentary called the Charge Rifle overpowered (3rd-party); no rate data. No independent check was run on this row. The Holo-Day Bash event row is RECALL_UNVERIFIED.

### 2.3.2 S04-S08: Evo, crafting and the first map reshuffles

**S04 - Assimilation** | 2020-02-04 to 2020-05-11 (98 d) | official [patch notes](https://forums.ea.com/blog/apex-legends-game-info-hub-en/season-4-assimilation-patch-notes/9460998)
- *New:* Revenant; Sentinel (both official).
- *Key changes:* World's Edge reworked with the Planet Harvester at its centre (official); Evo Shield appeared as a limited item in March 2020 (the System Override event began 2020-03-03; the corroborated row's date is month-level only) and was then kept in the main modes (corroborated; [Dexerto](https://dexerto.com/apex-legends/evo-shields-made-permanent-in-apex-legends-following-system-override-event-1342389)); base inventory 8 to 10 slots on 2020-03-03 (official); Kings Canyon returned to permanent rotation from 2020-04-07 (official); the official launch-patch and Old Ways patch rows list Ranked Series 3 with two splits and a Master tier, and Duos made permanent (the S04 ranked-rules rows are UNAVAILABLE).
- *Meta and gaps:* PC Gamer judged Revenant's kit insufficient to displace the Wraith/Pathfinder meta, followed by Revenant buffs on 2020-04-07 (3rd-party). Evo damage thresholds are DISPUTED (0/100/300/500 vs 50/125/250/500). Not independently checked. The database flag is "no", although the season's significance note calls it the most system-heavy of its comparison group.

**S05 - Fortune's Favor** | 2020-05-12 to 2020-08-17 (98 d) | official [patch notes](https://forums.ea.com/blog/apex-legends-game-info-hub-en/season-5-patch-notes/9461374)
- *New:* Loba (official).
- *Key changes:* first season-long Quest, "The Broken Ghost" (headline); Mobile Respawn Beacon first seen in a limited-time event, later in all modes (corroborated; the equipment row is DISPUTED over whether that event was Lost Treasures, 2020-06-23 to 07-07, or its Armed & Dangerous Evolved LTM); Pathfinder tactical cooldown 15 to 35 s (3rd-party; sourcing DISPUTED); hit-registration hotfixes 2020-05-14 and 05-20.
- *Meta and gaps:* only opinion rankings (outlets expected Loba to displace Pathfinder). Ranked rules for S05-S09 are UNAVAILABLE (S10 has no ranked-rules row; S11 has one 3rd-party row). Two legend-change rows and no weapon-change rows were retrieved.

**S06 - Boosted** | 2020-08-18 to 2020-11-03 (78 d, the shortest) | official [patch notes](https://www.ea.com/games/apex-legends/news/season-6-patch-notes)
- *New:* Rampart; Sheila (Rampart's mounted weapon) and Volt SMG (corroborated).
- *Key changes:* all body armor became Evo Armor; an initial 25 HP cut per tier was reported reverted about a month into the season while the all-Evo structure stayed (official row, from a search summary of EA's statement that armor health would revert; the patch-registry revert row is DISPUTED and undated; [EA](https://ea.com/games/apex-legends/news/season-6-armor-changes)); crafting and Replicators introduced (official); Pathfinder's tactical cooldown became distance-based, 10-35 s (official); cross-play entered beta with the October 2020 Aftermarket event (official).
- *Meta and gaps:* no tier list retrieved. The only candidate meta signal is that Devotion damage was cut in the 20 Aug hotfix, two days after launch (official patch row; no developer rationale was retrieved, so reading it as meta pressure is an INFERENCE).

**S07 - Ascension** | 2020-11-04 to 2021-02-01 (90 d) | official [patch notes](https://ea.com/games/apex-legends/news/ascension-patch-notes)
- *New:* Horizon (row DISPUTED only over her original class label); Olympus (corroborated).
- *Key changes:* Olympus added and Kings Canyon vaulted from the BR rotation (official map row); the Trident, the first drivable vehicle, on Olympus only (headline); Replicator weapon crafting removed in favour of shield batteries and Evo upgrade thresholds raised (official launch-patch row); the weekly-challenge format reverted on 2020-11-18 (corroborated).
- *Meta and gaps:* tier lists conflict (3rd-party opinion). No legend or weapon change rows were retrieved for this season.

**S08 - Mayhem** | 2021-02-02 to 2021-05-03 (91 d) | official [patch notes](https://ea.com/games/apex-legends/news/season-8-patch-notes)
- *New:* Fuse; 30-30 Repeater (weapon row DISPUTED over ammo type; the release season is not disputed).
- *Key changes:* Kings Canyon overhauled (official map row); the Chaos Theory event (from 2021-03-09) added a no-fill queue option (corroborated patch row); Wraith hitbox enlarged (corroborated); Caustic ultimate cooldown 150 to 210 s (3rd-party); Nintendo Switch version launched in March 2021 (3rd-party).
- *Meta and gaps:* tier lists disagree; the developer rationale for the Wraith change (reduce her win rate) is reported without a number. Ranked rules UNAVAILABLE.

### 2.3.3 S09-S15: Arenas, Storm Point and Broken Moon

**S09 - Legacy** | 2021-05-04 to 2021-08-02 (91 d) | official [patch notes](https://www.ea.com/games/apex-legends/news/legacy-update-patch-notes?cid=68491&ts=1620169830356)
- *New:* Valkyrie (row DISPUTED over class labels); Bocek Compound Bow (corroborated).
- *Key changes:* Arenas, a permanent 3v3 mode, from 2021-05-04 (corroborated; [source](https://charlieintel.com/will-arenas-return-to-apex-legends/228801)); eight Legends rebalanced including Lifeline's biggest rework; Low Profile removed from Wraith (3rd-party); Olympus updated.
- *Meta and gaps:* coverage describes a close-range-leaning loot pool; one ALGS legend-pick snapshot was retrieved but its tournament, date and sample are unidentified, so it is not used. Several patch rows are DISPUTED.

**S10 - Emergence** | 2021-08-03 to 2021-11-01 (91 d) | official [patch notes](https://www.ea.com/games/apex-legends/news/emergence-patch-notes?isLocalized=true)
- *New:* Seer (corroborated); Rampage LMG (official).
- *Key changes:* "Talos Reborn" World's Edge update (official map row); limited tuning (Horizon buffs, Caustic gas buff, Revenant nerfs). The season headline credits Ranked Arenas to S10, but the mode registry (after correction C022) dates it to 2021-05-04, S09 (3rd-party); this conflict is unresolved.
- *Meta and gaps:* only one patch documented; midseason and event patches not retrieved. The database judges it incremental (INFERENCE).

**S11 - Escape** | 2021-11-02 to 2022-02-07 (98 d) | official [patch notes](https://www.ea.com/able/news/escape-patch-notes)
- *New:* Ash; C.A.R. SMG (3rd-party); Storm Point (corroborated).
- *Key changes:* Storm Point added, with the rotation reportedly reduced to two maps (single source); Ranked BR overhaul in which kill RP accounts for the rank gap between killer and victim and kill points are uncapped (corroborated; [Upcomer](https://upcomer.com/heres-how-escape-is-changing-apex-legends-ranked/); the "uncapped" wording conflicts with the S12 row that cuts the per-match kill cap from 175 to 125 and with a 3rd-party forum row citing a 175 RP cap in Escape, unresolved); Wattson buffed and L-STAR nerfed.
- *Meta and gaps:* no rate data. Only two patches and no legend or weapon change rows were retrieved; the independent check confirmed the launch date only.

**S12 - Defiance** | 2022-02-08 to 2022-05-09 (91 d) | official [patch notes](https://www.ea.com/able/news/defiance-patch-notes)
- *New:* Mad Maggie (corroborated).
- *Key changes:* Control, a 9v9 limited-time mode, introduced (official; [EA](https://forums.ea.com/blog/apex-legends-game-info-hub-en/new-ltm-control/9464598)); Crypto drone rework and a Caustic trap nerf (corroborated); ranked kill/assist RP cap 175 to 125 (corroborated); Volt damage per bullet 15 to 17 (3rd-party; baseline uncertain); native PS5 and Xbox Series versions on 2022-03-29 (corroborated).
- *Meta and gaps:* described as a roster-light balance patch; no rates. The independent check was UNVERIFIABLE (searches returned nothing on Defiance); midseason patches were not retrieved.

**S13 - Saviors** | 2022-05-10 to 2022-08-08 (91 d) | corroborated [patch notes](https://www.ea.com/games/apex-legends/news/saviors-patch-notes)
- *New:* Newcastle (official).
- *Key changes:* Fortified headshot-damage reduction removed (corroborated); a 21-row weapon pass including Kraber headshot multiplier 3.0 to 2.0 and body damage 145 to 140 (corroborated, but the independent verifier could not find those figures); ranked points reworked and the kill-point cap removed (official; [EA](https://www.ea.com/games/apex-legends/news/saviors-ranked-update)); Apex Legends Mobile launched 2022-05-17 (corroborated).
- *Meta and gaps:* launch tier lists are opinion; pick-rate articles exist but their figures were not retrieved. An alternative 11 May start remains unresolved; the 13.1 midseason row is announced-stage and 3rd-party.

**S14 - Hunted** | 2022-08-09 to 2022-10-31 (84 d) | corroborated [patch notes](https://www.ea.com/games/apex-legends/news/hunted-patch-notes)
- *New:* Vantage (official); Throwing Knife (Gun Run LTM only, 2022-09-20, corroborated).
- *Key changes:* Kings Canyon reforged (headline; independently confirmed); gold knockdown shield no longer grants self-revive (row DISPUTED over the replacement mechanic; removal independently confirmed); Valkyrie VTOL acceleration -8% and fuel use +33% (corroborated); level cap raised.
- *Meta and gaps:* outlets framed Valkyrie down and Newcastle up; no rates. One patch documented. An earlier row dating cross-play to this season is contradicted by an official row placing the cross-play beta in S06.

**S15 - Eclipse** | 2022-11-01 to 2023-02-13 (105 d) | official [patch notes](https://www.ea.com/ea-originals/news/eclipse-patch-notes)
- *New:* Catalyst and Broken Moon (both corroborated; the independent check confirmed Catalyst but did not see Broken Moon, and one conflicting date reading is unresolved).
- *Key changes:* Broken Moon added as a BR map; ranked entry level 10 to 20 (headline; official launch-patch row); RE-45 damage raised (official launch-patch row; the 12 to 14 values come from an earlier 3rd-party row that was not re-verified); Hammerpoint Rounds removed from floor loot (equipment row DISPUTED); press recorded no balance changes to existing Legends (corroborated); Apex Legends Mobile shutdown announced 2023-01-31 (corroborated).
- *Meta and gaps:* pick-rate headlines for this season (single articles) are not used. One patch documented; the end date (02-13 vs 02-14) is a convention difference.

### 2.3.4 S16-S21: classes, Weapon Mastery and Legend Upgrades

**S16 - Revelry** | 2023-02-14 to 2023-05-08 (84 d) | corroborated [patch notes](https://www.ea.com/able/news/revelry-patch-notes)
- *New:* Nemesis Burst AR (corroborated); no new Legend per retrieved sources.
- *Key changes:* the five-class system (Assault, Skirmisher, Recon, Controller, Support) replaced Offensive/Defensive/Support/Recon, with class perks (corroborated; [esports.gg](https://esports.gg/news/apex-legends/apex-legends-season-16-unveils-class-rework-no-new-legend-added/)); Arenas retired 2023-02-14 (corroborated; sources differ on whether it ended with S15 or at the S16 launch) and the Mixtape playlist (3rd-party) with Team Deathmatch (corroborated) added; seven Legends rebalanced; R-301 14 to 13 (corroborated), R-99 11 to 12 (3rd-party); Apex Legends Mobile service ended 2023-05-01 (corroborated).
- *Meta and gaps:* one outlet's one-week pick analysis said Pathfinder led (figures not retained). 29 legend-change rows were retrieved, the most of any season (S31 has 28), which reflects documentation density only. Season label raised to corroborated by independent verification.

**S17 - Arsenal** | 2023-05-09 to 2023-08-07 (91 d) | corroborated [patch notes](https://www.ea.com/ea-play/news/arsenal-patch-notes)
- *New:* Ballistic (official); Weapon Mastery system (independently confirmed).
- *Key changes:* ranked overhaul, with LP replacing RP and a season-long ladder (3rd-party); Mirage moved from Skirmisher to Support (corroborated); L-STAR and Triple Take buffed and Charge Rifle nerfed, magnitudes not retrieved (corroborated); midseason 2023-06-20 cut Seer's passive range 75 to 50 m (corroborated and independently confirmed patch row; the Seer legend-change row is 3rd-party).
- *Meta and gaps:* GameSpot and SI headlines were reported to say support picks rose under the new ranked rules (outlet claim; no figures). No events retrieved. Many change rows carry "values not retrieved".

**S18 - Resurrection** | 2023-08-08 to 2023-10-30 (84 d) | official [patch notes](https://www.ea.com/news/resurrection-patch-notes)
- *New:* none (no new Legend, weapon or BR map).
- *Key changes:* Revenant reworked from Assault to Skirmisher and free to all that season (corroborated); Charge Rifle reworked to a projectile weapon (corroborated; independently confirmed); ring 2 damage per tick 3 to 4 (official; independently confirmed) and ring 4 20 to 15 (official), ring 1 about 20% larger (headline and official patch row; not independently verified); White-to-Blue Evo requirement 150 to 200 (independently confirmed); SMG ADS strafe 0.85 to 0.75 and headshot multiplier 1.25 (3rd-party rows; the 1.25 value could not be confirmed by the independent check); cross-progression announced 2023-10-26 (official).
- *Meta and gaps:* patch-note-driven only; usage UNAVAILABLE. The ring 1 size, armor spawn-rate and SMG numbers were not independently verified.

**S19 - Ignite** | 2023-10-31 to 2024-02-12 (105 d) | official [patch notes](https://www.ea.com/news/ignite-patch-notes)
- *New:* Conduit (official).
- *Key changes:* Ranked Promotional Trials introduced (corroborated) and removed again in S20; Storm Point "Energized" rework affecting about 40% of the map (corroborated); Wingman moved from the floor to the Care Package (official row) and Hemlok damage went 22 to 21 (3rd-party); Catalyst Piercing Spikes nerfed; midseason patch on 2024-01-09 (official; date corrected by C001).
- *Meta and gaps:* no usage data. The C.A.R. damage figure is DISPUTED.

**S20 - Breakout** | 2024-02-13 to 2024-05-06 (84 d) | official [patch notes](https://www.ea.com/en/games/apex-legends/apex-legends/news/breakout-patch-notes)
- *New:* none (no new Legend, weapon or BR map).
- *Key changes:* Legend Upgrades: Evo shields removed from floor loot and replaced by Legend Armor levelled with Evo points (corroborated; [GameSpot](https://www.gamespot.com/articles/apex-legends-season-20-removes-evo-shields-adds-legend-upgrades-ranked-changes-and-120-fps-for-console/1100-6520837/)); ranked overhaul with RP replacing LP and Promotional Trials removed (corroborated); 120 fps on PS5 and Xbox Series (3rd-party); nerfs to the 30-30, Conduit and Horizon. A mid-March 2024 ALGS hacking incident, in which cheats were activated on pro players' clients, is recorded (corroborated; exact day not retrieved and root cause DISPUTED).
- *Meta and gaps:* the season-row independent check was UNVERIFIABLE (indirect only), although the launch-patch row was independently confirmed. Dominant Legends and weapons UNAVAILABLE.

**S21 - Upheaval** | 2024-05-07 to 2024-08-05 (91 d) | official [patch notes](https://www.ea.com/games/apex-legends/news/upheaval-patch-notes)
- *New:* Alter (official).
- *Key changes:* Wingman returned to the floor with damage 50 to 45 (3rd-party; the independent check of the loot-pool row was only partial because the direction of the move was ambiguous, and the damage row was not checked); 1x Digital Threat removed from the loot pool (official); Solos returned as a limited playlist; Catalyst Spikes cooldown 25 to 20 s (3rd-party); midseason 2024-06-25 (3rd-party).
- *Meta and gaps:* patch-note summaries only. A later PCGamesN piece calls Alter "struggling" (3rd-party).

### 2.3.5 S22-S31: perks, armour, respawns and ranked bans

**S22 - Shockwave** | 2024-08-06 to 2024-11-04 (91 d) | official [patch notes](https://www.ea.com/games/apex-legends/news/shockwave-patch-notes)
- *New:* E-District (corroborated); Akimbo Mozambique and Akimbo P2020 (corroborated).
- *Key changes:* aim flinch removed from all weapons and most abilities, and aim assist cut by 18% for console players in PC lobbies and 22% for console performance mode (official; [EA](https://www.ea.com/en-gb/games/apex-legends/news/shockwave-patch-notes)); class perks extended to Controller (+25 shield in zone) and Recon (threat vision) (3rd-party); each season split into two battle-pass halves (corroborated); 22.1 on 2024-09-17 (official) with the Knockout LTM (3rd-party) and Space Hunt event (official); Linux blocked 2024-10-31 for anti-cheat reasons (corroborated).
- *Meta and gaps:* the end date is disputed (EA help 11-04, wiki 11-05). Aim-assist figures vary by source (one reports 0.4 to 0.3). The season-row independent check could not find the aim-flinch, shield or E-District items, but separate rows for aim flinch (EA notes) and E-District were independently confirmed; the +25 shield row is 3rd-party and unchecked.

**S23 - From the Rift** | 2024-11-05 to 2025-02-10 (98 d) | official (weak: the recorded source is a forum post) [patch notes](https://forums.ea.com/discussions/apex-legends-general-discussion-en/season-23-from-the-rift-updates--patch-notes/5737011)
- *New:* EPG-1 (corroborated).
- *Key changes:* Lifeline rework and Support class perks (official launch-patch row, whose recorded source is a forum post; the specific legend rows are 3rd-party); Launch Royale, an LTM using the 2019 ruleset (3rd-party mode row); Gibraltar Dome cooldown 30 to 17 s (3rd-party legend row; the launch-patch row's independent check cites Dotesports); midseason about 2025-01-07 buffed Mirage, Loba and Alter (patch row DISPUTED; the independent check found an EA event listing dated 2025-01-06).
- *Meta and gaps:* the Support class was the evident beneficiary of the launch patch (INFERENCE from patch notes). The season-row independent check covered only the start and end dates, not the content claims.

**S24 - Takeover** | 2025-02-11 to 2025-05-05 (84 d) | 3rd-party (the only season row at this level) [patch notes](https://www.ea.com/games/apex-legends/news/takeover-patch-notes)
- *New:* none (no new Legend, weapon or BR map).
- *Key changes:* Evo armor capped at Level 3 (100 shields), with red (125) only via a Mythic Armor Upgrade Helmet; helmet headshot-damage reduction removed; most weapons' damage increased; Arsenals added at POIs (all official); Ash rework (corroborated).
- *Meta and gaps:* esports.gg reported Ash's pick rate rising from about 4.5% to 26.2% (tracker, population and window not stated; not entered as a pick-rate row, so do not compare it with other figures). Its co-timing with the rework is not evidence of cause. Community backlash over time-to-kill is recorded (3rd-party). The flag was corrected to "yes" (C080).

**S25 - Prodigy** | 2025-05-06 to 2025-08-04 (91 d) | official [patch notes](https://www.ea.com/games/apex-legends/apex-legends/news/prodigy-patch-notes)
- *New:* Sparrow (official).
- *Key changes:* Arenas returned as an LTM, 2025-05-06 to 05-19 (3rd-party); Bocek rework (damage rows DISPUTED); Havoc moved from Care Package to floor (corroborated); Arsenal ammo per pickup went from one block to two (official); ranked matchmaking now uses skill values (headline); midseason 2025-06-24 Wattson buff (3rd-party).
- *Meta and gaps:* dates conflict (EA May 6 to Aug 4; wiki May 6/7 to Aug 5) and the launch patch row is DISPUTED. The season-row independent check did not cover the headline changes or the Arenas LTM; the Sparrow legend row was independently confirmed separately.

**S26 - Showdown** | 2025-08-05 to 2025-11-03 (91 d) | official [patch notes](https://www.ea.com/en/games/apex-legends/apex-legends/news/showdown-patch-notes)
- *New:* RE-45 Burst (Elite Weapon) (corroborated).
- *Key changes:* Wildcard added as a permanent mode (official; [EA](https://www.ea.com/en/games/apex-legends/apex-legends/news/game-update-wildcard); the independent note says sources disagree on permanence); ranked drop ship removed in favour of Drop Zones (corroborated; [esports.gg](https://esports.gg/news/apex-legends/apex-ranked-changes-season-26/)); midseason 2025-09-16 (corroborated) raised Ash's dash cooldown 8 to 12 s (3rd-party); a Switch 2 version launched in August 2025 (3rd-party).
- *Meta and gaps:* esports.gg reported Ash in about 20% of matches vs 10.8% for the next Legend (tracker unspecified; not comparable). One outlet's name "Rivalry" is rejected in favour of EA's "Showdown". Source-backed share of season-tagged rows is among the lowest (48%).

**S27 - Amped** | 2025-11-04 to 2026-02-09 (98 d) | official [patch notes](https://www.ea.com/games/apex-legends/apex-legends/news/amped-patch-notes)
- *New:* none (no new Legend, weapon or BR map).
- *Key changes:* Olympus rebuilt with four new POIs per EA (official; [EA](https://www.ea.com/games/apex-legends/news/amped-game-updates)); legend work focused on Valkyrie, Rampart and Horizon (official); midseason 27.1 on 2026-01-06 (official) lifted R-301 body damage 14 to 15 and Flatline 19 to 20 (corroborated); Merry Mayhem and Winter Wipeout events (official). The Designer's Notes define pick rate as selections divided by availability, so developer "pick rate" is a selection rate conditional on availability and should not be assumed comparable with third-party tracker figures (official; [notes](https://www.ea.com/games/apex-legends/apex-legends/news/27-1-designers-notes)).
- *Meta and gaps:* armor, healing and time-to-kill changes UNAVAILABLE. Dates conflict (EA Nov 4 to Feb 9; wiki Nov 5 to Feb 3).

**S28 - Breach** | 2026-02-10 to 2026-05-04 (84 d) | official [patch notes](https://www.ea.com/games/apex-legends/apex-legends/news/breach-patch-notes)
- *New:* Hemlok Breach AR (Elite Weapon) (official for its existence only; whether it arrived at launch or at the 28.1 midseason is unclear, the midseason notes are dated 2026-03-23 as an announcement while the Aftershock event began 2026-03-31, and the midseason date was not independently verified).
- *Key changes:* Hardlight Mesh destructible windows (headline); Fuse ultimate rework with new upgrades (official); Bloodhound and Catalyst buffs; ranked Drop Zone removed and the Dropship returned (independently confirmed); knockdown shields now scale with Legend Level (3rd-party); developers acknowledged time-to-kill drifting upward (3rd-party); Aftershock event 2026-03-31 to 04-21 (official).
- *Meta and gaps:* a search summary of EA's S29 notes says Catalyst's pick rate rose only slightly after the S28 buffs, which the database reads as the buff not holding (INFERENCE from a search summary, not a stated developer conclusion). End date conflicts (May 4 vs May 5; one summary read "April 4", judged a transcription error).

**S29 - Overclocked** | 2026-05-05 to 2026-08-03 (91 d) | official [patch notes](https://www.ea.com/en/games/apex-legends/apex-legends/news/overclocked-patch-notes)
- *New:* Axle (official).
- *Key changes:* Deathbox Respawns and Chained Healing (official); Tridents and rotational Ziprails removed (official launch-patch summary) and the light-ammo stack cut 72 to 60 (3rd-party); midseason 29.1 (notes dated 2026-06-22, live 2026-06-23; official) buffed Ballistic, Pathfinder and Seer and nerfed Axle, Conduit, Mad Maggie and Valkyrie; a Diamond+ solo-queue ranked test ran 2026-06-30 to about 07-13, alongside a premade-restriction test (corroborated); an aim-assist-exploit anti-cheat update on 2026-07-09 (official).
- *Meta and gaps:* the designers' notes (as summarised) say Conduit spiked to the top of pick rates and Ballistic sat near the bottom; no ALGS data. The independent check noted patch notes dated 2026-05-04. Flag set to "yes" with medium-low confidence (C081).

**S30 - Marked** | 2026-08-04 to 2026-11-02 (91 d; end INFERENCE) | official [patch notes](https://www.ea.com/games/apex-legends/apex-legends/news/marked-patch-notes)
- *New:* none (no new Legend, weapon or BR map).
- *Key changes:* Bloodhound full rework (headline; corroborated launch-patch row); Corrupted Attachments added, gold-tier attachments removed except 4x-10x, and gold backpacks removed (official; [EA](https://www.ea.com/games/apex-legends/news/marked-patch-notes)); World's Edge changes with three new POIs (map row DISPUTED); 30.1 on 2026-09-15 (official); EA Javelin anti-cheat from 2026-09-29 (official); Switch 1 service ended on 2026-08-04 (official).
- *Meta and gaps:* no tracker data. Axle was nerfed at launch, in 30.1 and in a 1 October hotfix; the database infers continued dominance from this (INFERENCE, untested against usage). Ranked changes were deliberately minor, with EA deferring larger ones to S31/S32. The 30.1 notes refer to "last season's big loot change" while launch coverage ties the loot overhaul to S30, so its season attribution is not fully settled. The flag is "no" at moderate confidence.

**S31 - Cipher (ongoing)** | 2026-11-03 to date (45 days at the as-of date; CALCULATED) | official [patch notes](https://www.ea.com/games/apex-legends/apex-legends/news/cipher-game-updates)
- *New:* Akimbo Wingman (official); no new Legend (Crypto reworked).
- *Key changes:* ranked requires Level 20, entry cost scales with squad tier versus the lobby median, and Legend Banning arrives for Diamond+ (official; [EA](https://www.ea.com/games/apex-legends/apex-legends/news/cipher-patch-notes)); rows describe the ban draw differently (weighted random from requests vs voting; DISPUTED) and the number of bans is DISPUTED (one third-party guide says two; the EA roadmap post reportedly does not state a count); Strongholds, a new air-drop type (official); Crypto's drone moved to a battery model (corroborated; numbers DISPUTED in one row); lighting and fog reworked on all maps (corroborated map row; official gameplay row); Akimbo Wingman moved to heavy ammo with base damage 50 to 45 (official label from a search summary; the row says it is unclear whether the damage figure applies to the akimbo or the single Wingman, and the same 50 to 45 figure appears in an S21 row). The 2026-12-09 update cut C.A.R. damage 14 to 13 and Nemesis magazines by 4 (corroborated); a 12-10 hotfix made Crypto's EMP deal 50 shield damage instead of removing a full shield (3rd-party; independent check partial); one Nemesis magazine row is DISPUTED.
- *Meta and gaps:* no pick, win or ALGS figures (UNAVAILABLE); the nerfs are tied to usage only in coverage of the designers' notes (3rd-party; no usage figures retrieved). S31 has the highest documentation density (96 rows: 10 patches, 28 legend and 58 weapon changes), a figure that reflects retrieval depth; 849 season-tagged rows are only 47% source-backed, with 309 UNAVAILABLE markers. A midseason update announced for 2027-01-05 is future-dated and excluded, as is a map row tagged S32 (Kings Canyon Evolved).

## 2.4 Documentation depth by season

These counts show what the research run retrieved, not how much changed. A season with few rows is not a quiet season.

| Season | Patches documented | Legend change rows | Weapon change rows | Season-tagged rows (all datasets) | Source-backed share | RECALL_UNVERIFIED rows | UNAVAILABLE markers |
|---|---:|---:|---:|---:|---:|---:|---:|
| S00 | 9 | 1 | 7 | 121 | 35% | 70 | 7 |
| S01 | 8 | 2 | 0 | 31 | 55% | 5 | 4 |
| S02 | 6 | 0 | 1 | 31 | 68% | 3 | 5 |
| S03 | 11 | 0 | 2 | 45 | 64% | 12 | 3 |
| S04 | 6 | 0 | 3 | 41 | 71% | 0 | 7 |
| S05 | 9 | 2 | 0 | 29 | 62% | 1 | 5 |
| S06 | 5 | 5 | 3 | 45 | 76% | 0 | 6 |
| S07 | 7 | 0 | 0 | 24 | 67% | 0 | 4 |
| S08 | 6 | 6 | 1 | 44 | 59% | 3 | 11 |
| S09 | 7 | 6 | 1 | 68 | 62% | 4 | 11 |
| S10 | 1 | 3 | 3 | 37 | 65% | 3 | 8 |
| S11 | 2 | 0 | 0 | 35 | 63% | 5 | 8 |
| S12 | 3 | 5 | 9 | 63 | 60% | 5 | 12 |
| S13 | 2 | 4 | 21 | 57 | 82% | 0 | 7 |
| S14 | 1 | 13 | 7 | 63 | 60% | 2 | 18 |
| S15 | 1 | 1 | 2 | 34 | 65% | 4 | 3 |
| S16 | 1 | 29 | 11 | 101 | 70% | 5 | 16 |
| S17 | 3 | 11 | 9 | 37 | 78% | 4 | 2 |
| S18 | 4 | 15 | 12 | 71 | 76% | 0 | 4 |
| S19 | 2 | 13 | 16 | 63 | 81% | 2 | 4 |
| S20 | 3 | 17 | 15 | 86 | 90% | 0 | 3 |
| S21 | 2 | 6 | 7 | 70 | 63% | 0 | 16 |
| S22 | 3 | 2 | 13 | 101 | 69% | 0 | 21 |
| S23 | 2 | 22 | 3 | 79 | 62% | 2 | 16 |
| S24 | 4 | 10 | 8 | 64 | 88% | 1 | 4 |
| S25 | 3 | 5 | 11 | 117 | 73% | 0 | 5 |
| S26 | 3 | 14 | 3 | 80 | 48% | 2 | 20 |
| S27 | 4 | 18 | 10 | 89 | 84% | 0 | 4 |
| S28 | 4 | 6 | 3 | 51 | 61% | 1 | 13 |
| S29 | 5 | 21 | 12 | 80 | 81% | 2 | 3 |
| S30 | 5 | 21 | 15 | 118 | 81% | 5 | 6 |
| S31 | 10 | 28 | 58 | 849 | 47% | 5 | 309 |

Reading the table: S00 has the weakest sourcing (121 tagged rows, 35% source-backed, 70 RECALL_UNVERIFIED rows); S20 (90%), S24 (88%) and S27 (84%) have the strongest. S10, S11, S14, S15 and S16 each have only 1-2 documented patches although they contain major content, probably because midseason and hotfix patches were not retrieved (the database does not state the cause). Ranked rules for S04-S09 are UNAVAILABLE placeholders, S10 has no ranked-rules row and S11 has a single 3rd-party row (S02 and S03 have official ranked-rules rows), so ranked comparisons across seasons are not possible from this database (ranked systems are not comparable across seasons in any case).

## 2.5 Most transformative seasons and updates (INFERENCE)

**Everything in this section is INFERENCE.** "Transformative" is not a published classification, and the data contains no retention, revenue or sentiment series from which impact could be measured. The ranking below counts documented structural changes only.

### 2.5.1 Criteria

A season scores one point for each of four domains in which a documented change qualifies:

1. **Modes:** a persistent mode or playlist is introduced or retired (ranked BR, Arenas, Mixtape/TDM, Wildcard, permanent Duos). Limited-time modes (Control, Solos, Knockout) are excluded.
2. **Maps:** a new BR map is added, or the set of maps in the permanent playlist changes.
3. **Ranked:** a restructuring of the ladder, scoring model, entry model or rules (not parameter tuning such as a small entry-cost shift).
4. **Core systems for all players:** class, upgrade, Evo/armor, crafting, respawn, loot-structure, input/aim, healing or inventory systems, or queue policy.

Excluded by design: new Legends, single-Legend reworks, weapon number changes, event content, documentation counts, pick-rate movements and reported player reaction. The "Official-backed" column counts the domains backed by at least one row labelled OFFICIAL_CONFIRMED; this includes launch-patch rows built from search summaries, so it measures label level, not whether an EA page was read in full. Because the domains are coarse, a season can change several systems inside one domain (S06, S24) and still score 1.

### 2.5.2 Season ranking by domains touched

| Rank tier | Season | Domains and documented changes | Domains | Official-backed | DB flag |
|---|---|---|---:|---:|---|
| 1 | S04 Assimilation | Modes: Duos permanent (official Old Ways patch row; the mode row is 3rd-party); Maps: Kings Canyon back in permanent rotation (official); Ranked: two splits and a Master tier (headline; official launch-patch row); Systems: inventory 8 to 10 slots (official), Evo Shield kept in main modes (corroborated) | 4 | 4 | no |
| 2 | S03 Meltdown | Maps: World's Edge sole map, Kings Canyon off playlists (official); Ranked: Series 2 scoring with assists (official) | 2 | 2 | yes |
| 2 | S31 Cipher (provisional) | Ranked: Level 20 gate, tier-relative entry cost, Legend Banning (official); Systems: Strongholds air drop (official) | 2 | 2 | not assessed |
| 2 | S22 Shockwave | Maps: E-District (corroborated map row; also in the official launch-patch row); Systems: aim flinch removed, aim assist cut (official) | 2 | 2 | yes |
| 2 | S07 Ascension | Maps: Olympus added, Kings Canyon vaulted (official); Systems: crafting removal and Evo thresholds (official launch-patch row) | 2 | 2 | yes |
| 2 | S20 Breakout | Ranked: RP back, trials removed (corroborated; also in the official patch row p-006); Systems: Legend Upgrades and Legend Armor (corroborated; also in the official patch row p-006) | 2 | 2 | yes |
| 2 | S28 Breach | Ranked: Dropship returns (independently confirmed; also in the official launch-patch row); Systems: destructible Hardlight Mesh (official launch-patch row), Legend-Level knockdown shields (3rd-party) | 2 | 2 | yes |
| 2 | S26 Showdown | Modes: Wildcard permanent (official); Ranked: Drop Zones ruleset (corroborated) | 2 | 1 | yes |
| 2 | S11 Escape | Maps: Storm Point (corroborated; also in the official launch-patch row); Ranked: kill RP rework (corroborated; the kill-cap chronology across S11-S13 is unresolved) | 2 | 1 | yes |
| 2 | S17 Arsenal | Ranked: LP season ladder (the LP ladder itself is 3rd-party; the official Arsenal ranked row rr-009 records a flat entry cost and a placement table); Systems: Weapon Mastery (independently confirmed) | 2 | 1 | no |
| 2 | S16 Revelry | Modes: Arenas retired, Mixtape/TDM (corroborated, 3rd-party; sources differ on the removal date); Systems: five-class system (corroborated) | 2 | 0 | yes |
| 3 | S02, S05, S06, S09, S10, S13, S15, S18, S19, S23, S24, S29, S30 | One domain each, each with an official-labelled row: S02 Ranked Leagues introduced; S05 Mobile Respawn Beacon (official Lost Treasures patch row mentions it); S06 all-Evo armor and crafting; S09 Arenas (official launch-patch row lists it); S10 Ranked Arenas (official launch row lists it; the season attribution conflict remains); S13 ranked points rework; S15 Broken Moon (official launch-patch row); S18 ring and Evo-threshold changes; S19 Promotional Trials (official launch-patch row p-004); S23 Support perks (official launch-patch row); S24 armor cap, helmets and damage increases; S29 Deathbox Respawns and Chained Healing; S30 Corrupted Attachments and gold-item removals | 1 | 1 | mixed |
| 3 | S08, S14, S25 | One domain each, no official-labelled row: S08 no-fill queue (corroborated patch row); S14 self-revive removal (corroborated launch patch; the replacement is DISPUTED); S25 skill-based ranked matchmaking (headline only) | 1 | 0 | mixed |
| 4 | S01, S12, S21, S27 | No qualifying domain documented (S01 Battle Pass and first event; S12 Control LTM; S21 Solos LTM; S27 Olympus rework of an existing map) | 0 | 0 | S01 yes; others no |

S00 is excluded as the baseline (creation of the game). Within a tier, order carries no meaning beyond the official-backed column. The tiers are consistent with the database's "yes" flag for S03, S16, S20 and S22, but they put S04 first by breadth, the opposite of the database's flag for that season.

### 2.5.3 Individual updates, ordered by scope and documented afterlife (INFERENCE)

Ordering key: (a) applies to every player regardless of mode, (b) number of distinct systems changed in one update, (c) what later rows show about whether the change stayed.

| Update | Season | Why it qualifies | Documented afterlife | Evidence |
|---|---|---|---|---|
| Five-class system and class perks | S16 | Replaced the four labels for all Legends and added class-wide perks | Perks extended to Controller and Recon (S22), Support (S23), Assault and, at midseason, Skirmisher (S24); the Legends table still holds all 28 Legends in the five classes | corroborated |
| Legend Upgrades, Legend Armor, ranked reset | S20 | Replaced floor-loot Evo shields and rebuilt ranked entry and RP rules | Upgrade sets still being added in S28 (Fuse) and S30 (Bloodhound); the Promotional Trials introduced in S19 were removed | corroborated / official (launch-patch row) |
| Evo shield, inventory, splits, map return | S04 | Four domains in one update | Evo became universal armor in S06 (EA: all-Evo permanent), was replaced by Legend Armor in S20, and capped at Level 3 in S24 | corroborated / official |
| All-Evo armor and crafting | S06 | Every armor tier changed; crafting added | HP cut reported reverted about a month in (exact date not retrieved); Replicator weapon crafting removed in S07 (official launch-patch row) | official |
| Ranked Leagues | S02 | First ranked ladder | Still a permanent mode; the ranked ruleset was restructured repeatedly (S03, S04, S11, S13, S17, S19, S20, S26, S28, S31) | official |
| World's Edge as sole map | S03 | First primary-map swap | Kings Canyon returned to permanent rotation 189 days later (2020-04-07) | official |
| Arenas | S09 | First permanent non-BR mode | Removed 2023-02-14 after 651 days; returned as an LTM in S25 (3rd-party); removal date: sources differ | corroborated |
| Aim flinch removal, aim assist cuts | S22 | Input/gunfight change for all weapons and abilities | Aim-assist exploit countermeasures followed in S29 (official); effects on play not measured | official |
| Armor cap, helmets, damage increase | S24 | Changed the armor ceiling and nearly all weapon damage | Time-to-kill drift later acknowledged by developers (S28, 3rd-party) | official |
| Wildcard | S26 | New permanent mode | Still listed as permanent at the as-of date (sources disagree on permanence) | official |
| Deathbox Respawns, Chained Healing | S29 | Changed the death and healing loop | Too recent for later rows | official |

Drop Zones in Ranked (S26, corroborated) were reversed to a Dropship start by S28, and Promotional Trials lasted one season; both are counter-examples to assuming a structural change persists.

### 2.5.4 The database's transformative flag

The `transformative_flag` marks 17 of the 31 assessed seasons "yes": S00, S01, S02, S03, S07, S09, S11, S13, S14, S15, S16, S20, S22, S24, S26, S28 and S29. It marks 14 "no" (S04, S05, S06, S08, S10, S12, S17, S18, S19, S21, S23, S25, S27, S30), and S31 is not assessed (correction C082). It is a research judgement recorded with a short rationale, not a published or measured classification. Three points limit its use. First, it flags a majority of seasons, which reduces its discriminating power. Second, the flag and its own reasoning have disagreed (S24, S29 and S31 were corrected by C080-C082, and S29 is "medium-low confidence"). Third, it differs from the domain count above for S01 (flag yes, no qualifying domain), S04 (flag no, four domains) and S17 (flag no, two domains). S30 is explicitly a moderate-confidence "no", and the database notes counter-considerations (Corrupted Attachments, the energy-weapon overhaul and streamlined looting touch every match).

### 2.5.5 Limits of this ranking

- Reception, retention and engagement were not measured; "transformative" here means structurally broad, not popular or beneficial.
- LTMs, event content, and single-Legend or single-weapon reworks (Lifeline S09/S23, Revenant S18, Ash S24, Bloodhound S30, Crypto S31) are outside the criteria even where outlets treated them as major.
- Only S25 matchmaking is headline-level only; S08 (queue) and S14 rest on corroborated rows, and the official-backed column shows which seasons have no official-labelled row. The official label itself often rests on search summaries of launch-patch notes.
- S31 is 45 days old and its midseason update has not shipped; its placement is provisional.

# 3. Legend Evolution

This chapter follows the 28 playable Legends from the launch roster to Season 31 "Cipher": when each arrived, how the class system changed, which Legends had the biggest documented kit changes, what the buff/nerf counts show, and what the data holds on the Legend Upgrade (perk) system. Every statement comes from a project row and carries the row's evidence label: (official), (corroborated), (3rd-party), (estimate), (inference) or (DISPUTED); figures derived by arithmetic from rows are marked (calculated).

Three limits apply to the whole chapter:

- **Counts are lower bounds.** The database holds 380 `legend_changes` rows. The research used web-search summaries under a search budget, so every count below measures what was retrieved, not how many changes Respawn actually shipped. A Legend with few rows may simply have been searched less (Sparrow has two rows, both UNAVAILABLE placeholders; see 3.4). Rankings of these counts are rankings of retrieval depth.
- **Ability and stat rows are thin.** Of 112 `legend_abilities` rows, 71 are RECALL_UNVERIFIED (written from memory with no retrieved source) and only 10 are official or corroborated. Of 184 `legend_stats` rows, 114 are UNAVAILABLE placeholders and 16 are official or corroborated. This chapter does not describe launch-era kits from the recall-only rows, and it says so wherever a kit description would otherwise be expected.
- **No balance-to-popularity claims.** The analysis found zero eligible pre/post pairs (no Legend has pick-rate observations from the same source, scope and tier on both sides of a dated, source-backed change), so nothing here says a buff or nerf changed a Legend's popularity. Pick-rate coverage is covered in the pick-rate chapter.

## 3.1 Roster and release cadence

The roster is 28 Legends (the analysis `legend_release_cadence` and `data/legends.json` agree). Eight were present in the launch period (S00, 2019-02-04), and 20 were added later. The rows give a launch date of 2019-02-04 for all eight launch Legends; no row separates them by an in-season date. EA's help pages disagree on the headcount (26, 27 or 28), according to the perks dossier; 28 is the figure that matches the Legend table (per `dossiers/gapfill2-legend-perks-current.md`).

| # | Legend | Released | Season | Days since previous release | Current class (see 3.2) | Row evidence | Independent date check |
|---|---|---|---|---:|---|---|---|
| 1 | Bloodhound | 2019-02-04 | S00 | - | Recon | official | not checked (search budget) |
| 2 | Gibraltar | 2019-02-04 | S00 | 0 | Support | official | not checked (search budget) |
| 3 | Lifeline | 2019-02-04 | S00 | 0 | Support | corroborated | not checked (search budget) |
| 4 | Pathfinder | 2019-02-04 | S00 | 0 | Skirmisher | corroborated | not checked (search budget) |
| 5 | Wraith | 2019-02-04 | S00 | 0 | Skirmisher | corroborated | not checked (search budget) |
| 6 | Bangalore | 2019-02-04 | S00 | 0 | Assault | corroborated | not checked (search budget) |
| 7 | Caustic | 2019-02-04 | S00 | 0 | Controller | corroborated | not checked (search budget) |
| 8 | Mirage | 2019-02-04 | S00 | 0 | Support | official | not checked (search budget) |
| 9 | Octane | 2019-03-19 | S01 | 43 | Skirmisher | corroborated | confirmed |
| 10 | Wattson | 2019-07-02 | S02 | 105 | Controller | official | confirmed |
| 11 | Crypto | 2019-10-01 | S03 | 91 | Recon | official | confirmed |
| 12 | Revenant | 2020-02-04 | S04 | 126 | Skirmisher | official | confirmed |
| 13 | Loba | 2020-05-12 | S05 | 98 | Support | official | confirmed |
| 14 | Rampart | 2020-08-18 | S06 | 98 | Controller | corroborated | confirmed |
| 15 | Horizon | 2020-11-04 | S07 | 78 | Skirmisher | DISPUTED | partly confirmed |
| 16 | Fuse | 2021-02-02 | S08 | 90 | Assault | official | partly confirmed |
| 17 | Valkyrie | 2021-05-04 | S09 | 91 | Skirmisher | DISPUTED | confirmed |
| 18 | Seer | 2021-08-03 | S10 | 91 | Recon | corroborated | confirmed |
| 19 | Ash | 2021-11-02 | S11 | 91 | Assault | corroborated | confirmed |
| 20 | Mad Maggie | 2022-02-08 | S12 | 98 | Assault | corroborated | confirmed |
| 21 | Newcastle | 2022-05-10 | S13 | 91 | Support | official | partly confirmed |
| 22 | Vantage | 2022-08-09 | S14 | 91 | Recon | official | unverifiable |
| 23 | Catalyst | 2022-11-01 | S15 | 84 | Controller | corroborated | confirmed |
| 24 | Ballistic | 2023-05-09 | S17 | 189 | Assault | official | partly confirmed |
| 25 | Conduit | 2023-10-31 | S19 | 175 | Support | official | unverifiable |
| 26 | Alter | 2024-05-07 | S21 | 189 | Skirmisher | official | partly confirmed |
| 27 | Sparrow | 2025-05-06 | S25 | 364 | Recon | official | confirmed |
| 28 | Axle | 2026-05-05 | S29 | 364 | Skirmisher | official | confirmed |

"Row evidence" is the Legend row's `verification_status`. Horizon and Valkyrie are marked DISPUTED because their pre-S16 class label conflicts across sources, not because of their release dates. Current-class evidence is separate: 21 Legends are (corroborated) and 7 are (official) (Bloodhound, Gibraltar, Mirage, Fuse, Ballistic, Alter, Axle). "Independent date check" is the verifier's verdict on the release date when the row was sampled (claim ledger, `legends` dataset). "Not checked (search budget)" means the verifier logged the claim as NOT_CHECKED, so no verdict exists; it does not mean the date is wrong. Some "confirmed" verdicts are weaker than they look: for Wattson, Crypto, Revenant, Loba and Sparrow the verifier re-read the same EA seasons page as the recorded source, so that is a re-check rather than independent corroboration; Rampart's start day was inferred from the end of S05, and the Seer and Valkyrie years were implied by the season. Horizon's exact day (2020-11-04) was not shown in the retrieved text, and Ballistic's and Fuse's exact days were not retrieved. Newcastle's date was confirmed; its partial verdict reflects the class (sources call him Defensive, not Support, before S16).

Date discrepancies recorded in the rows: Wattson's S2 start is 2019-07-02 (official, [EA seasons page](https://help.ea.com/en/articles/apex-legends/seasons-and-updates/); the verifier re-read the same page), and one third-party source gave 13 August 2019, which the row treats as likely wrong. Alter's date is 2024-05-07 although EA's patch notes are dated 2024-05-06 (published a day earlier); the verifier found outlets disagreeing on May 6, 7 and 8 and judged May 7 (10 AM PT) the most specific, and the row keeps 05-07 (partly confirmed). Mad Maggie's date is 2022-02-08, with some outlets giving 02-09 (time zone).

**Cadence.** The figures below are derived from the release dates in the table (calculation, not a sourced statement).

| Period | What the rows show | Evidence |
|---|---|---|
| S00 | 8 Legends at launch (2019-02-04) | (official/corroborated rows) |
| S01 to S15 | One new Legend per season for 15 consecutive seasons. Gaps between consecutive releases run from 43 days (Octane, 2019-03-19) to 126 days (Revenant, 2020-02-04); most are 84 to 98 days | (calculated) |
| S16 | No new Legend; the season introduced the class remaster instead (3.2) | (corroborated, [esports.gg](https://esports.gg/news/apex-legends/apex-legends-season-16-unveils-class-rework-no-new-legend-added/)) |
| S17, S19, S21 | Ballistic (2023-05-09), Conduit (2023-10-31), Alter (2024-05-07); gaps of 189, 175 and 189 days | (calculated) |
| S25, S29 | Sparrow (2025-05-06) and Axle (2026-05-05); 364 days between each pair | (calculated) |
| S18, S20, S22 to S24, S26 to S28, S30, S31 | No new Legend in the release table. For S31 Cipher the perks dossier states explicitly that no new Legend launched | (derived from the cadence table; S31 per `dossiers/gapfill2-legend-perks-current.md`, summaries only) |

In total, 20 of the 31 numbered seasons (S01 to S31) brought a new Legend and 11 did not. Releases thinned from one per season (S01 to S15) to roughly one per two to four seasons (S17 onward). The rows give no developer reason for the change in cadence, so none is offered here.

![Legend releases per season and class representation, from legends.csv (class_current falls back to class_original).](../figures/F07_legend_release_and_classes.png)

## 3.2 Class systems

### 3.2.1 Original labels (S00 to S15)

Before Season 16 the rows use four labels: Offensive, Defensive, Support and Recon. These labels are weakly sourced. Of the 28 `class_original` fields (which also hold the post-S16 debut classes of Ballistic, Conduit, Sparrow and Axle; Alter's is empty because his debut class was not retrieved), 16 are (3rd-party), 4 (corroborated), 2 (DISPUTED), 2 (inference) and 4 UNAVAILABLE. Most of the pre-S16 mapping rests on a Gamerant-attributed roster seen only through a search summary (3rd-party, `dossiers/gapfill4-legend-classes.md`):

| Pre-S16 label | Legends per the dossier mapping |
|---|---|
| Offensive | Ash, Bangalore, Fuse, Horizon, Mad Maggie, Mirage, Octane, Revenant, Valkyrie, Wraith |
| Defensive | Caustic, Gibraltar, Newcastle, Rampart, Wattson |
| Support | Lifeline, Loba |
| Recon | Bloodhound, Crypto, Pathfinder, Seer |

Known conflicts: Horizon's and Valkyrie's pre-S16 label is (DISPUTED), Offensive per the Gamerant-attributed list versus Recon per S16 coverage (Valkyrie) or an earlier dataset row with no retrieved source (Horizon). Pathfinder is recorded as Recon, but a ProGameGuides summary says he was Support in the launch era; the Support-to-Recon change is undated (3rd-party). Vantage and Catalyst, who debuted before S16, have only inferred pre-S16 labels (inference). A Gibraltar class-change row originally dated to S09 was contradicted by the verifier, which places the Support reclassification in S16 instead; the row is RECALL_UNVERIFIED and its date was corrected by C012 (see Appendix H and I).

### 3.2.2 The S16 remaster (2023-02-14)

Season 16 "Revelry" (corroborated) replaced the four labels with five classes, each with a class perk: Assault, Controller, Recon, Skirmisher and Support. Respawn said Legends could change class later, according to the dossier ((corroborated), [esports.gg](https://esports.gg/news/apex-legends/apex-legends-season-16-unveils-class-rework-no-new-legend-added/); [VideoGamer](https://www.videogamer.com/guides/apex-legends-class-list-in-season-16)). An earlier unsourced guess that classes arrived around S6 was withdrawn in favour of this S16 date.

On the dossier mapping, the S16 moves were: five Offensive Legends to Skirmisher (Wraith, Octane, Mirage, Horizon, Valkyrie) and five to Assault (Bangalore, Fuse, Ash, Mad Maggie, Revenant); three Defensive Legends to Controller (Caustic, Wattson, Rampart) and two to Support (Gibraltar, Newcastle); Pathfinder from Recon to Skirmisher; Bloodhound, Crypto, Seer, Lifeline and Loba keep their group by name. Individual class-change rows are (corroborated), except Horizon and Valkyrie (DISPUTED). Five class rows in the Bloodhound dossier batch (Bloodhound, Gibraltar, Lifeline, Pathfinder, Wraith, all dated S16) are RECALL_UNVERIFIED and are not used.

After S16 the rows document two single-Legend reassignments and nothing else:

| Legend | Change | Date | Evidence |
|---|---|---|---|
| Mirage | Skirmisher to Support (S16 to S17); the first reassignment after the remaster | 2023-05-09, S17 Arsenal | (official), [EA Arsenal notes](https://ea.com/games/apex-legends/news/arsenal-patch-notes); a second row is (corroborated) |
| Revenant | Assault to Skirmisher, alongside his kit rework (3.3) | 2023-08-08, S18 Resurrection | (corroborated), [SI](https://www.si.com/esports/apex-legends/season-18-patch-notes-revenant-reborn) |

The dossier found no other post-S16 reassignment, but it lists whether any Legend changed class between S19 and S31 as unresolved and says S22 to S31 reassignments were not exhaustively checked, so absence of rows is not proof that no Legend changed class. Current class counts (analysis `legend_classes`): Skirmisher 8, Support 6, Recon 5, Assault 5, Controller 4, total 28. These are class counts of the roster, not of players. Appendix B lists the class of each Legend.

### 3.2.3 Class perks after launch

The perk text itself is the weakest part of this topic. Launch-era (S16) perk rows are mostly (3rd-party), the Skirmisher perk is UNAVAILABLE, and the current (S31) perks were not retrieved. The Legend upgrade rows flag the supply-bin compartment perk as (DISPUTED), because one source attributes it to Assault and another to Support.

| Season | Class | What the row says | Evidence |
|---|---|---|---|
| S16 | Assault | Carries extra ammo ("per slot" in one row, "per stack" in another) and, per one source, opens weapon supply bins | (3rd-party) in the change row, [Dot Esports](https://dotesports.com/apex-legends/news/all-new-class-perks-in-apex-legends); (DISPUTED) in the upgrade row, because one source attributes the supply-bin perk to Assault and another to Support |
| S16 | Controller | Interacts with Ring Consoles to see the next ring | (3rd-party), [Prima Games](https://primagames.com/tips/all-new-apex-legends-class-perks-and-changes-february-2023) |
| S16 | Recon | Scans a Survey Beacon to reveal enemy positions for 30 s (as summarised; the upgrade row says the exact trigger is unclear) | (3rd-party) |
| S16 | Support | Crafts ally banners; extended supply bins (bin attribution disputed with Assault). The independent check was PARTIALLY_CONFIRMED because EA's season update says banner crafting is not exclusive to Support | (3rd-party; (DISPUTED) in upgrade rows) |
| S16 | Skirmisher | A perk called "Charged Knock" is named but not described | UNAVAILABLE |
| S17 (2023-05-09) | Support | Banners can be crafted by any squad member when the squad holds a Support Legend | (3rd-party), [GameSpot](https://gamespot.com/articles/apex-legends-season-17-patch-notes-make-drastic-changes-to-legend-classes/1100-6513906/) |
| S17 | Assault | Smart-loot gains adjusted to reduce skipping an upgrade tier | (3rd-party; independent check UNVERIFIABLE) |
| S22 (2024-08-06) | Controller | +25 shield capacity while in the zone (value wording from a summary; the perk name was not retrieved) | (3rd-party), [EA Shockwave notes](https://www.ea.com/games/apex-legends/news/shockwave-patch-notes) |
| S22 | Recon | Enemy threat visibility when aiming down sights (Seer, Bloodhound, Crypto, Vantage named in the row) | (3rd-party). The check confirmed the perk itself against EA's S22 notes (same EA page as the recorded source); the named Legend list was not verified |
| S23 (2024-11-05) | Support | "Heal Expert": full walk speed while healing; small heals reported as twice as effective ("as reported"; the source is a Dexerto/esports.gg summary) | (3rd-party) |
| S24 (2025-02-11) | Assault | Class buffed; details not retrieved | (corroborated), [esports.gg](https://esports.gg/news/apex-legends/the-assault-class-is-getting-a-huge-buff-in-apex-season-24) |
| S24 (2025-02-11) | "Sentinel" class hitbox | Limb damage multiplier 90 to 70 (group row; "Sentinel" is the source's wording and is not one of the five class names above; the row does not say which Legends are affected and calls the headshot figure unclear) | (3rd-party). The check re-read the same Dot Esports preview and found no second source |
| S24 split 2 (2025-03-25) | Skirmisher | "Trailblazer": squadmates sprinting toward you from 20 m or more get a speed boost; Dot Esports reports a second new Skirmisher perk that was not retrieved | (3rd-party). The check re-read the same Sportskeeda source |

One row lists a "Fortified" group headshot-damage reduction (15%, value carried from an earlier row, not re-retrieved) being removed on 2022-05-10 (S13) (corroborated). The row does not say which Legends were Fortified, so it is not used further.

## 3.3 Legends with the greatest documented mechanical transformations

Selection basis: Legends whose `legend_changes` rows classed as rework, new or removal show an ability being replaced, added to or removed from the base kit, or a class move. This is an editorial selection from retrieved rows, not a measured ranking, and no strength or importance judgement is implied. Legends are ordered by season of the change. Where a Legend has several rework rows for one event, they are one event, not several.

| Legend | When | What the rows document | Evidence and caveats |
|---|---|---|---|
| Pathfinder | S05 (2020-05-12), then S06 | S05: Grappling Hook cooldown raised from 15 s to 35 s (+133.3%). S06: replaced with a distance-based cooldown, minimum 10 s, maximum 35 s. Later class moves: Recon to Skirmisher at S16 | S05 nerf (3rd-party, [GamesRadar](https://www.gamesradar.com/apex-legends-patch-notes)); S06 cooldown model (official, [EA Aftermarket notes](https://ea.com/games/apex-legends/news/aftermarket-patch-notes)). The row's exact release day is not shown in the search summary ("Aftermarket, Oct 2020") |
| Crypto | S12 (2022-02-08); S31 (2026-11-03) | S12: drone and Drone View HUD reworked (numbers not retrieved), and a separate row has the ultimate usable as a forward-thrown EMP; the outlets' stated aim was to make Crypto more active. S31: Surveillance Drone moves from a cooldown model to a 25 s battery with recall, with a 360-degree scan (3rd-party); the abilities row (corroborated) adds that enemies are auto-marked and door/loot-bin scans were removed, and says Drone EMP can be fired without piloting (the independent check did not verify that last point); Level 3 perk Hackathon replaced by Charged Up (+10 s battery, 35 s in one guide) | S12 drone/HUD rework (corroborated, [GameSpot](https://www.gamespot.com/articles/apex-legends-season-12-release-time-crypto-buff-and-everything-to-know/1100-6500354/)); thrown-EMP row (3rd-party, patch uncertain). S31 rework (corroborated, [GameRiv](https://gameriv.com/apex-legends-season-31-patch-notes/)); the rationale row is labelled (official, [EA forum](https://forums.ea.com/blog/apex-legends-game-info-hub-en/apex-legends%E2%84%A2-cipher-patch-notes/13845884)) but rests on a search snippet, not a page read, and records only a paraphrase: Crypto was often camping in his drone instead of fighting with his team. 8 of Crypto's 9 rework rows are this one S31 event. A later change dated 2026-12-10 is recorded as cutting Drone EMP's full-shield damage to 50 (3rd-party, single source); the independent check found 50 to be the no-line-of-sight damage at S31 launch and did not find the Dec 10 change, so that row is unconfirmed (partly confirmed). Mark duration is (DISPUTED): 8 s versus a "12-second marks" upgrade; one "unknown base-kit element removed" row is (DISPUTED) |
| Mirage | S16, then S17 (2023-05-09) | Class Offensive to Skirmisher to Support | (official) for S17; see 3.2 |
| Revenant | S18 (2023-08-08) | Kit swap: the Silence tactical and Death Totem ultimate removed, replaced by Shadow Pounce (tactical, base cooldown 25 s) and Forged Shadows (ultimate, 75 shield HP, 25 s, Shadow Pounce cooldown 25 to 12 s while active, overshield and Pounce recharge on a knock); class Assault to Skirmisher | Rework (corroborated, [SI](https://www.si.com/esports/apex-legends/season-18-patch-notes-revenant-reborn); independent check partly confirmed: old kit and exact date not read from page text). Pounce cooldown (corroborated; confirmed against a single wiki source). Forged Shadows numbers (3rd-party). For the S31 change, Bloxodes gives 20 s as the earlier Pounce cooldown, not 25 s (3.6); the discrepancy is unexplained and intermediate changes (S19 to S30) were not retrieved |
| Gibraltar and Conduit | S23 (2024-11-05) | Gibraltar upgrade Miracle Worker swapped for Battpack. Conduit upgrade Fresh Start removed, Revive Expert added, Savior's Speed extended to ally Death Boxes and crafting stations | (3rd-party), [esports.gg S23 notes](https://esports.gg/news/apex-legends/apex-season-23-patch-notes-all-changes). Gibraltar and Conduit entries are upgrade swaps, not base-kit changes |
| Lifeline | S23 (2024-11-05) | Described in a Dexerto headline cited by a row as a "massive Lifeline rework" in S23; an EA page summary shows a 10 s tactical-cooldown reduction that the independent check read as an upgrade. Mechanics otherwise not retrieved | (3rd-party; independent check partly confirmed). The metric label on the row is described by the verifier as misleading |
| Ash and Ballistic | S24 (2025-02-11) | Ash: a mid-air jump press dashes in any direction (5 s cooldown), Arc Snare made sturdier and easier to snag, and the Dual Breach upgrade gives Phase Breach two charges. Ballistic: the sling and the second Whistler charge, previously upgrades, moved into the base kit | Ash rework (corroborated, [Sportskeeda](https://www.sportskeeda.com/esports/all-legend-changes-apex-legends-season-24)); dash numbers (3rd-party). Ballistic (corroborated; independently confirmed, though EA dates the notes 02-10 and the row says 02-11) |
| Horizon | S27 (2025-11-04) | Aerial movement made more responsive (a further row describes a faster Gravity Lift with longer hover and lower cooldown, values not retrieved) | (3rd-party), single summaries |
| Newcastle | S23, and 2026-01-06 (falls in S27 by the season dates; the rows carry no season id) | On 2026-01-06 the Hero's Hustle and Swift Shield upgrades were incorporated into the base kit and Stronghold entered the upgrade pool in place of Hero's Hustle. Effects not retrieved | (3rd-party), [Newcastle wiki summary](https://apexlegends.fandom.com/wiki/Newcastle). Newcastle has 9 rows dated S23 (not broken out here) |
| Fuse | S28 (Breach, season start 2026-02-10) | A new version of The Motherlode and several new upgrades (a "partial rework"). Mechanics, numbers, names and the patch date were not retrieved | (official) via a search summary of EA's [Breach designer's notes](https://forums.ea.com/blog/apex-legends-game-info-hub-en/breach-designer%e2%80%99s-notes/13171471); the Legend row's status is "reworked". A separate row, dated 2026-02-10 and sourced to the EA Breach patch notes (page text not retrieved), says Fuse is no longer slowed by explosive damage (3rd-party) |
| Bloodhound | S30 (2026-08-04) | Tracker shown as a glowing enemy trail; Eye of the Allfather scans enemies for 3 s and refreshes if it hits a White Raven; a new ultimate (Allfather's Cloak, name per summary: 8 s cloak inside the area, 12 s after leaving, +20% speed) is described as replacing or adding to Beast of the Hunt; White Ravens activate by glancing and travel about 400 m toward the nearest enemy | All (3rd-party) summaries of [esports.gg](https://esports.gg/guides/apex-legends/apex-legends-season-30-patch-notes-bloodhound-rework-and-all-legend-balance-changes/) and [games.gg](https://games.gg/apex-legends/guides/apex-legends-bloodhound-rework-all-changes-explained/); the 400 m figure is an (estimate), and the independent check found no numeric distance in any retrieved source (partly confirmed; the glancing activation was confirmed from EA designer notes). The rows state that whether Beast of the Hunt was removed is not stated |

Eight Legends have rework rows with no content: for Rampart, Catalyst, Valkyrie, Bloodhound (earlier history), Seer, Sparrow, Vantage and Horizon, the rows labelled "Rework history" are UNAVAILABLE, meaning a search found nothing, not that nothing happened. Seer's Heart Seeker upgrade is marked "reworked" in a row with no retrieved description (UNAVAILABLE). A Cipher-notes row records that one summary listed Revenant's Silence as "buffed", although S18 sources say Silence was removed; that row is (DISPUTED), and the independent check found Silence reappearing in S31 as a Level 3 upgrade (an AOE pulse on tactical landing), and the independent check says the S18 removal was not independently confirmed, so the Silence history is unsettled.

A small set of earlier, undated kit adjustments to Revenant (Silence charges 1 to 2 and duration 10 s to 20 s, per a summary dated to April 2020) and Bloodhound (scan range tripled, scan activation time doubled, "Update 4.1", season unresolved) appear in 3.5.

## 3.4 Documented buff and nerf counts

Appendix B gives the full per-Legend table of buff, nerf and rework counts; this section summarises it. The analysis excludes group rows (for example whole-class changes), UNAVAILABLE placeholders and rows without a classification. That leaves 310 of the 380 rows counted; these include DISPUTED, ESTIMATE and RECALL_UNVERIFIED rows, and the per-season figures below use all 310. The per-Legend rankings and the classification totals use only the source-backed subset (official, corroborated or 3rd-party; 282 rows): 109 buff, 62 nerf, 45 rework, 25 new, 20 other, 9 bugfix, 6 mixed, 5 removal and 1 revert. These are lower bounds on a count of rows, not of distinct patches.

| Ranking (source-backed rows) | Top entries | Evidence |
|---|---|---|
| Most documented buff rows | Newcastle 14, Revenant 10, Vantage 10, Mad Maggie 7, Crypto 7, Bloodhound 6, Ash 5, Ballistic 4, Seer 4, Octane 3 (Octane ties with several other Legends at 3; the list is cut at ten) | (3rd-party to corroborated rows; counts are retrieval depth) |
| Most documented nerf rows | Conduit 7, Axle 6, Valkyrie 5, Seer 5, Crypto 4, Revenant 4, Ash 3, Caustic 3, Bangalore 3, Wraith 2 (Wraith ties with other Legends at 2; the list is cut at ten) | same |
| Most documented rework rows (rows classed rework plus class-reassignment rows) | Crypto 9, Revenant 5, Mirage 4, Pathfinder 4, Bloodhound 4, Ash 3, Fuse 3, Ballistic 2, Gibraltar 2, Newcastle 2 | same; the per-Legend table in Appendix B counts rows classed rework only, which gives Mirage 3 and Ballistic 1 |
| Most documented buff, nerf, rework and mixed rows combined | Crypto 20, Newcastle 20, Revenant 19, Bloodhound 12, Ash 11, Conduit 10, Vantage 10, Seer 9, Mad Maggie 9, Valkyrie 8 (ties with Octane and Fuse at 8; the list is cut at ten) | same; "any" total reconciled to the per-Legend table |

How to read these counts:

- **Rework rows are not rework events.** Crypto's 9 rework rows include 8 rows describing the single S31 rework plus the 1 row for S12. Mirage's 4 are class-move rows (S16, two for S17, and one undated). The ranking measures row granularity as much as change volume.
- **Buff counts concentrate where numbers were published.** Newcastle's 14 counted buff rows fall mostly in S14 and S23 (in the full file, 15 Newcastle buff rows, the extra one being an ESTIMATE row: 5 in S14, 4 in S23, 2 in S19, 2 in S21, 2 undated). The data does not say why those seasons dominate; one possibility is that tuning tables were found for some seasons and not others. Crypto and Newcastle (with Bloodhound, Bangalore, Fuse and Alter) each had a dedicated per-Legend research agent, which affects what was retrieved.
- **A Legend with a low count is not "stable" or "ignored".** Sparrow has 0 source-backed rows. Alter has 3 source-backed rows (2 new, 1 buff). The dossier-level counts on the Legend index (for example Revenant 32, Newcastle 27, Crypto 24) include placeholder and non-source-backed rows, so they are higher than the analysis counts (Revenant 27 source-backed, Newcastle 25, Crypto 22).
- **Do not compare across classes of change.** A buff row can be a single bug-adjacent tweak or a headline number; there is no weighting.
- **No causal reading.** Counts of nerfs do not mean a Legend was too strong, and counts of buffs do not mean a Legend was weak; the data holds no strength measure.

By season (all 310 counted rows), the largest cluster of rework rows is S16 (19 rework rows, mostly the class remaster; they include 3 DISPUTED class rows and 2 RECALL_UNVERIFIED class rows); S29 has 14 buff and 6 nerf rows and S31 has 11 buff, 8 rework and 6 nerf rows. Recent seasons appear better documented, and 24 counted rows carry no season at all (13 buff, 4 nerf, 2 rework, 3 other, 2 bugfix). The same documentation caveat applies as for the documentation-depth table (2.4) in the seasons chapter.

![Counts of retrieved, source-backed change rows by classification per Legend; Legends with sparse retrieval are under-counted.](../figures/F03_legend_balance_by_legend.png)

## 3.5 Largest numeric changes

These are the 15 largest percentage changes in `legend_changes` (analysis `legend_largest_numeric_changes`). Only 61 of the 380 rows carry a percentage, so this is a ranking among the quantified minority. Percent changes are computed as (new - previous) / previous, which exaggerates changes from small bases; a few (for example "tripled" or "twice as long") were calculated from a stated multiplier rather than from published before/after values. The 15 entries appear below as 13 table rows: the two Revenant entries (charges and duration) share one row, and Bloodhound's activation-time nerf is described within the scan-range row.

| Legend | Metric | Change | Season | Class | Evidence and caveats |
|---|---|---|---|---|---|
| Revenant | Revive health, Death Totem (ultimate) | 1 to 50 HP (+4,900%) | not dated | buff | (3rd-party), [GameSpot](https://gamespot.com/articles/apex-legends-the-old-ways-update-gives-revenant-so/1100-6475744/). The percentage is an artefact of a 1 HP base. The ability was removed in S18 |
| Bloodhound | Eye of the Allfather scan range | tripled (+200%, base unspecified) | not dated ("Update 4.1") | buff | (corroborated; independently confirmed), [GameSpot](https://www.gamespot.com/articles/apex-legends-update-makes-bloodhound-play-as-they-/1100-6474318/). Same article: activation time doubled (a +100% nerf row) and the scan lasts 1 s longer. Offsetting package, so the summary is "mixed" |
| Pathfinder | Grappling Hook cooldown | 15 to 35 s (+133.3%) | S05 | nerf | (3rd-party), two summaries agree |
| Ash | Phase Breach charges | 1 to 2 (+100%) | S24 | buff | (3rd-party). This is the Dual Breach upgrade, not a base-kit change; the previous value of 1 is inferred |
| Octane | Swift Mend base regeneration | 1.5 to 3.0 HP/s (+100%) | S27 (2026-01-05 on the row) | buff | (3rd-party), single table summary; EA designer's notes ([27.1](https://www.ea.com/games/apex-legends/apex-legends/news/27-1-designers-notes)) were not read |
| Gibraltar | Heal-item use-speed bonus inside Dome of Protection | 15% to 0 (-100%) | S08 (2021-03-09) | nerf | (3rd-party), [Dexerto](https://www.dexerto.com/apex-legends/apex-legends-chaos-theory-update-patch-notes-legend-buffs-and-nerfs-1526803/). A bonus was removed outright |
| Wattson | Passive shield regeneration rate | 1 to 2 per s (+100%) | S25 (2025-06-24) | buff | (3rd-party); the independent check CONTRADICTED the original metric label ("timer 1 s to 2 s") and found the passive regeneration doubled, so the row's direction is right, the label is not (the row text was corrected under C061; the verifier rated its own finding moderate confidence because the reports somewhat conflict) |
| Wattson | Pylon ultimate HP, heal rate and capacity | 1x to 2x multiplier (+100%) | S25 | buff | (3rd-party), [esports.gg](https://esports.gg/news/apex-legends/wattson-gets-huge-buff-in-apex-season-25-mid-season-patch-notes). Three stats doubled, folded into one row; base values not retrieved. The independent check re-read the same article and notes there is only one source for the doubling |
| Fuse | "Slowed by explosive damage" | true to false (shown as -100%) | S28 (2026-02-10) | buff | (3rd-party). A boolean encoded as a percentage; the slot is unclear |
| Revenant | Silence charges; Silence effect duration | 1 to 2 charges (+100%); 10 s to 20 s (+100%, unclear which duration) | undated, "Old Ways" (April 2020 per summary) | buff | charges (3rd-party); duration (corroborated; confirmed). The ability was removed in S18 |
| Newcastle | Castle Wall energized duration | 30 to 60 s (+100%) | S21 (2024-05-07) | buff | (3rd-party), [wiki.gg patch page](https://apexlegends.wiki.gg/wiki/May_07,_2024_Patch); season inferred from cadence, not confirmed |
| Loba | Black Market Boutique starting charge | 50% to 99% (+98%) | undated | buff | (3rd-party). Event-limited (the Astral Anomaly event), not a standing change |
| Bloodhound | Eye of the Allfather cooldown during Beast of the Hunt | 25 s to 6 s (-76%) | S06 (2020-08-18) | buff | (3rd-party), single summary; S06 date from recall, specific patch unknown |

Three of the 15 entries are classed as nerfs (Pathfinder S05, Gibraltar S08, Bloodhound's activation time, undated); six entries have no season at all, so the list says little about when large changes cluster. Large relative changes are also easier to compute for count-like metrics (charges, multipliers) and for new or removed abilities, and the same Legends (Revenant, Bloodhound, Wattson) recur; this is an observation about the retrieved rows, not an explanation. A percentage says nothing about impact on play.

## 3.6 Numeric values on file, with S31 Cipher cooldowns

The `legend_stats` dataset has 184 rows, of which 114 are UNAVAILABLE placeholders, and only 16 are official or corroborated. The best-covered recent values are the S31 Cipher cooldown changes from one Bloxodes table. A dossier caution applies: no search returned the full table with a second confirmation, so most rows are single-outlet.

| Legend | Item | Before | After (S31) | Evidence |
|---|---|---|---|---|
| Revenant | Ultimate cooldown | 180 s | 150 s | (corroborated; independently confirmed), [Bloxodes](https://bloxodes.com/articles/apex-legends-season-31-cipher-whats-new) |
| Revenant | Tactical cooldown | 20 s | 15 s | (3rd-party). Conflicts with the S18 row that gives 25 s for Shadow Pounce; intermediate changes (S19 to S30) were not retrieved. The independent check of the related change row was UNVERIFIABLE (no source showed 25 to 20 s and the 20 to 15 s base figures conflict) |
| Lifeline | Tactical cooldown | 25 s | 15 s | (corroborated; independently confirmed against esports.gg, though the stat row itself notes only one outlet gave the numbers). Lifeline's revive shield restored (corroborated, abilities row) |
| Loba | Tactical cooldown | 25 s | 30 s | (3rd-party stat row; the change row for Burglar's Best is (official)) |
| Loba | Ultimate cooldown | 120 s | 150 s | (3rd-party) |
| Axle | Ultimate drone chase time | 10 s | 8 s | (3rd-party; independent check UNVERIFIABLE). The stat row is valid from S30, and the dossier notes a 2026-10-01 hotfix, so it is not clearly an S31 change; the S31 Axle nerf row is (DISPUTED) |

Earlier values on file: Pathfinder's grapple cooldown range of 10 to 35 s from the Aftermarket update in October 2020, within S06 (official, [EA](https://ea.com/games/apex-legends/news/aftermarket-patch-notes); a later S25 row of 15 to 30 s is (DISPUTED) against it); Caustic's trap cooldown of 25 s from the March 2019 update, with later changes not retrieved (official, [EA March 2019](https://ea.com/games/apex-legends/news/live-balance-update-march-2019)); a 10% damage-taken reduction for Caustic and Gibraltar from S01 (official, [EA April 2019](https://www.ea.com/news/live-balance-update-april-2019)); Vantage's tactical cooldown of 20 s through S28 and 17 s from S29 (official label via a search summary of [EA Overclocked notes](https://www.ea.com/en/games/apex-legends/apex-legends/news/overclocked-patch-notes); the independent check could not retrieve the Vantage section, so it is UNVERIFIABLE); and Axle's maximum of 3 active Nitro Gates, which the row describes as restored by a midseason upgrade (base value 2 after a launch-era nerf) (official, [EA](https://www.ea.com/news/apex-legends-s29-meet-axle)). Rampart's Amped Cover cooldown is recorded as 20 s (corroborated, undated) after the verifier found two sources contradicting a 25 s value.

## 3.7 The Legend Upgrade (perk) system

**Introduction.** Legend Upgrades arrived in Season 20 "Breakout" on 2024-02-13 (official, [EA announcement](https://ea.com/games/apex-legends/news/breakout-season-game-updates); also (corroborated) by a second row citing multiple S20 guides, e.g. [SI](https://www.si.com/esports/apex-legends/every-apex-legend-upgrade-perk-in-season-20)). They are battle-royale only. Players earn EVO-style points and unlock ability upgrades at Legend armor Levels 2 and 3, choosing one of two perks at each step (official/3rd-party). Reported structure: 4 upgrades per Legend (2 at Level 2, 2 at Level 3), no upgrade on the purple-to-red step, and more than 100 options in total (3rd-party, [SI guide](https://www.si.com/esports/apex-legends/legend-upgrades-season-20-guide); "as reported"). Equipment rows list Evo thresholds of 450, 1,350 and 2,000 points for Levels 2, 3 and 4 (3rd-party, one GameSpot summary, [GameSpot](https://gamespot.com/articles/apex-legends-all-legend-upgrades-and-shield-cores-explained/1100-6521025/); not confirmed against EA text, and whether the thresholds changed after S20 was not found).

An earlier assumption that the system dates from Season 14 is not supported: no retrieved source states it, and the S14 label for upgrades appears only in UNAVAILABLE placeholder rows. The rows give no evidence that the system was removed. One INFERENCE row says it appears current as of S31 because S31 notes still discuss Level 3 perks (Crypto); a corroborated introduction row adds that S29 and S31 changed upgrades. In S26, coverage uses the terms "Legend Amps" and "Legend Updates"; whether the system was renamed or reworked is not established (DISPUTED).

**Documented upgrade changes.** Of 62 `legend_upgrades` rows, 28 are UNAVAILABLE placeholders, 5 are official, 1 corroborated, 23 3rd-party, 4 DISPUTED and 1 inference. The retrievable per-Legend history is short. The table below also draws on upgrade-related rows in `legend_changes` (Bangalore, Octane, Caustic) and `legend_stats` (Mad Maggie), because `legend_upgrades` holds only placeholders for those Legends:

| Legend | Season | Change | Evidence |
|---|---|---|---|
| Mad Maggie | S20 | Official breakout stat rows (`legend_stats`): big-drill depth/width upgrade +50%, Drillslinger active duration reduced 25% (the first row notes it may have been revised later) | (official), [EA Breakout notes](https://forums.ea.com/blog/apex-legends-game-info-hub-en/apex-legends™-breakout-patch-notes/9467127) |
| Alter | S21 | Four upgrades: Void Nexus cooldown -30 s (Level 2), Void Vision (Level 2, level uncertain), Eternal Nexus (Level 3) and Void Passage cooldown -10 s (Level 3) | (3rd-party), one search summary whose level placement is garbled |
| Horizon | S20, S23 | Full Coverage (placement uncertain) doubles scan duration, per Ginx; Battery Collection removed in S23 | (DISPUTED) / (3rd-party) |
| Conduit | S23 | Fresh Start removed; Revive Expert added; Savior's Speed reworked | (3rd-party) |
| Gibraltar | S23 | Miracle Worker replaced by Battpack | (3rd-party) |
| Ash, Ballistic | S24 | Ash gains Dual Breach; Ballistic's sling and second Whistler charge move into the base kit | (3rd-party) / (corroborated) |
| Bangalore | S20 | Big Bang (Level 2) removed | (3rd-party; independent check UNVERIFIABLE), [esports.gg](https://esports.gg/news/apex-legends/apex-season-20-patch-delivers-game-changing-bangalore-nerf/) |
| Sparrow | S25 | Hunt Target and Life Siphon exist; levels and effects not retrieved | (3rd-party) |
| Octane | S27 (2026-01-05 on the row; an independent check of a related Octane row found EA dating that update 2026-01-06) | New upgrade Thick Skin lowers Stim's health cost by 10 HP | (3rd-party), [allthings.how](https://allthings.how/apex-legends-season-27-split-2-legend-tuning-reshapes-octane-newcastle-and-crypto/) |
| Caustic | S26 | New "Field Research" perk (gain additional Legend Updates); the row notes that S26 coverage uses the terms "Legend Updates/Amps" (naming unresolved) | (3rd-party) |
| Axle | S29 | Super Slider (Level 2, second tactical charge, replaced at midseason by an upgrade cutting Nitro Gate cooldown and restoring a maximum of 3 gates), Automata (Level 2, second ultimate charge), Jump Gate (Level 3, double jump) | (official), [EA](https://www.ea.com/news/apex-legends-s29-meet-axle) |
| Ballistic | S29 midseason (2026-06-01 on the row; other S29 midseason rows are dated 2026-06-22, and for one of them the verifier found the patch went live 2026-06-23) | Killing Time (extends the ultimate by 15 s) moved to Level 3; the previous level was not retrieved | (3rd-party), search summary of the notes |
| Newcastle | 2026-01-06 | Hero's Hustle and Swift Shield folded into the base kit; Stronghold enters the pool | (3rd-party) |
| Crypto | S31 | Hackathon (Level 3) replaced by Charged Up (+10 s battery); a further upgrade is described as "12-second marks"; which two upgrades were replaced beyond Hackathon is not retrieved. A separate row attributing "extend ultimate per knock / silence after Shadow Pounce / refresh on marked enemy" effects to Crypto is (DISPUTED) and probably describes Revenant | (3rd-party) |
| Revenant | S31 | Three new upgrades, including options to refresh his tactical; names unavailable. The independent check of a related disputed row found Silence (an AOE after the pounce) and No Escape (refresh tactical on a marked low-health enemy) in the S31 coverage (partly confirmed) | (3rd-party) |

Note: the Cipher patch-note row on "Legend upgrade reshuffles for Lifeline and Revenant" is itself (DISPUTED), because the EA news-page version and the forum copy of the notes reportedly list different changes. The Ballistic S29 midseason claim of a "silence and slow" Whistler was contradicted by the verifier, which found EA's notes describe Overheat changes (Overheat no longer decays when not firing or swapping and applies to one weapon). The Whistler ability row remains (DISPUTED).

**Gaps.** Bloodhound, Lifeline, Pathfinder, Wraith, Mirage, Wattson, Valkyrie, Vantage and Catalyst, among others, have only UNAVAILABLE upgrade placeholder rows. A full per-Legend perk list for any season is not available from the database.

## 3.8 Where the detail lives

- **Per-Legend dossiers:** `report/legends/<id>.md`, one file per Legend, with abilities, numeric statistics, upgrades/perks, balance history, pick-rate observations and a "searched but not found" list; the index is `report/legends/index.md`. Ids use slugs, for example `mad-maggie.md`. Each dossier shows every row with its evidence label; the dossier count of "documented changes" includes placeholders, so it is larger than the analysis counts above.
- **Appendices:** Appendix B (Legend reference table with buff/nerf/rework counts), Appendix D (rankings), Appendix E (coverage matrix), G (verification ledger summary), H (corrections) and I (adversarial review resolution). The class-system correction history includes C041 (Newcastle's original class), C091 (Revenant's current class) and C101 and C102 (Ballistic's and Alter's classes).
- **Research dossiers:** `dossiers/gapfill4-legend-classes.md` (classes), `dossiers/gapfill2-legend-perks-current.md` (S31 kits and the perk system), `dossiers/gap-legend-balance-reworks.md` and `dossiers/gap-legend-balance-top-picked.md` (reworks and balance).
- **Verification:** of 72 sampled `legend_changes` claims, 27 were CONFIRMED, 12 PARTIALLY_CONFIRMED, 18 UNVERIFIABLE, 12 NOT_CHECKED and 3 CONTRADICTED (the Gibraltar class date, a Catalyst Piercing Spikes direction reversal, and the Wattson regeneration label). Of 28 sampled `legends` claims, 13 were CONFIRMED, 5 PARTIALLY_CONFIRMED, 2 UNVERIFIABLE and 8 NOT_CHECKED. One `legend_abilities` and one `legend_stats` claim were also contradicted (Ballistic's Whistler description; a Rampart cooldown value). A verdict applies to its sampled claim only.

## 3.9 Gaps

- No source-backed, per-season class-perk values after S16 beyond those in 3.2, and no S31 class table.
- No retrieved list of the per-Legend upgrade options for any season, only changes.
- No ability descriptions for launch-era kits that are not recall-only; the 71 recall rows are excluded.
- No pick rate, win rate or population statistics are used to judge any Legend's strength. Those rows, and why they cannot be joined to balance changes, are in the pick-rate chapter.
- Class and release rows from RECALL_UNVERIFIED or UNAVAILABLE statuses (Conduit, Sparrow and Axle original class; Alter's debut class, which is empty) are not used as facts.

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

# 5. Weapons and Equipment

This chapter covers the weapon roster and release timeline, the documented weapon balance history, the Season 31 theoretical lethality picture, the question of how weapon lethality and time-to-kill (TTK) have evolved, and the history of armor, healing, grenades, attachments, hop-ups and loot pools. Per-weapon dossiers are in [report/weapons/index.md](../weapons/index.md); the reference tables are Appendix C (S31 theoretical lethality), D (rankings), F (evidence quality) and G (verification ledger).

Four limits apply throughout:

- **Counts are lower bounds.** Every count below measures what the research run retrieved, not how many changes Respawn shipped. Several rows are repeats of one change reported by different outlets (see 5.3).
- **Theoretical numbers are not in-game effectiveness.** DPS and TTK ignore recoil, accuracy, burst/charge/spin-up delay and headshots (5.5).
- **No balance-to-outcome claims.** The analysis found zero eligible pre/post pairs for popularity effects of balance changes, and the weapon usage dataset holds no values (5.10). Nothing here says a buff or nerf changed how often a weapon was used or won.
- **Much of the equipment record is recall-only.** 33 of 65 `equipment` rows and 25 of 103 `loot_pools` rows are RECALL_UNVERIFIED (written from memory, no retrieved source). Their values are not used here as facts.

## 5.1 Evidence base

| Dataset | Rows | Official + corroborated + 3rd-party | Other statuses in the dataset |
|---|---:|---:|---|
| `weapons` | 37 | 27 | 9 recall-unverified, 1 DISPUTED |
| `weapon_changes` | 298 | 259 (50 official, 50 corroborated, 159 3rd-party) | 15 DISPUTED, 5 estimate, 5 recall-unverified, 3 inference, 1 calculated, 10 UNAVAILABLE placeholders (one row is a group row) |
| `weapon_stats` | 775 | 292 | 285 UNAVAILABLE placeholders, 138 DISPUTED, 25 estimate, 20 calculated, 8 recall-unverified, 7 inference |
| `weapon_ttk` | 1,442 | derived (CALCULATED) | 105 rows flagged all inputs source-backed; 1,337 flagged mixed |
| `weapon_usage` | 9 | 0 | all 9 UNAVAILABLE |
| `equipment` | 65 | 25 | 33 recall-unverified, 7 DISPUTED |
| `equipment_changes` | 135 | 71 | 38 UNAVAILABLE, 13 recall-unverified, 11 DISPUTED, 2 estimate |
| `loot_pools` | 103 | 45 | 25 recall-unverified, 25 UNAVAILABLE, 5 DISPUTED, 3 inference |
| `gameplay_changes` | 145 | 92 | 34 UNAVAILABLE, 10 DISPUTED, 6 recall-unverified, 2 inference, 1 calculated (all systems, not only armor/TTK) |

Of 60 sampled `weapon_changes` rows, the independent check confirmed 22, partially confirmed 20, could not verify 11, contradicted 1 and did not check 6. The contradicted row is an estimated Hemlok base-magazine buff (18 to 21), which the verifier found unsupported (the 21 figure was a white-magazine value).

## 5.2 Weapon roster and release timeline

The registry holds 37 weapon rows (merged from 46 rows by the alias map, review item AF-17). They include variants, an ability weapon and a mode-only weapon, so 37 is not a count of floor-loot guns. By class: 6 AR, 6 pistol, 5 SMG, 5 LMG, 5 marksman, 5 shotgun, 3 sniper, 2 other.

| Weapon | Class | Ammo (as recorded) | Release | Status at S31 (as recorded) | Evidence (release row) |
|---|---|---|---|---|---|
| Alternator SMG | SMG | light | S00 2019-02-04 | in pool | 3rd-party |
| EVA-8 Auto | Shotgun | shotgun | S00 2019-02-04 | not stated | recall-unverified |
| VK-47 Flatline | AR | heavy | S00 2019-02-04 | in pool | 3rd-party |
| G7 Scout | Marksman | light | S00 2019-02-04 | in pool | recall-unverified |
| Hemlok Burst AR | AR | heavy | S00 2019-02-04 | in pool | 3rd-party (date corrected, C100) |
| Kraber .50-Cal Sniper | Sniper | sniper | S00 2019-02-04 | care package only | recall-unverified |
| Longbow DMR | Marksman | sniper | S00 2019-02-04 | in pool | 3rd-party |
| M600 Spitfire | LMG | light | S00 2019-02-04 | in pool | 3rd-party |
| Mastiff Shotgun | Shotgun | shotgun | S00 2019-02-04 | not stated | recall-unverified |
| Mozambique | Shotgun | shotgun | S00 2019-02-04 | not stated | recall-unverified |
| P2020 | Pistol | light | S00 2019-02-04 | in pool | recall-unverified |
| Peacekeeper | Shotgun | shotgun | S00 2019-02-04 | not stated | 3rd-party |
| Prowler Burst PDW | SMG | heavy | S00 2019-02-04 | in pool | 3rd-party |
| R-301 Carbine | AR | light | S00 2019-02-04 | in pool | 3rd-party |
| R-99 SMG | SMG | light | S00 2019-02-04 | in pool | 3rd-party |
| RE-45 Auto | Pistol | light (energy from S26/S28 per search summaries) | S00 2019-02-04 | in pool | recall-unverified |
| Triple Take | Marksman | sniper | S00 2019-02-04 | in pool | recall-unverified |
| Wingman | Pistol | sniper (heavy from S31) | S00 2019-02-04 | not stated | recall-unverified |
| Devotion LMG | LMG | energy | S00 (no date) | in pool | 3rd-party |
| HAVOC Rifle | AR | energy | S00 2019-02-20 | in pool | [corroborated](https://www.dexerto.com/apex-legends/first-new-apex-legends-weapon-officially-live-all-platforms-381010/) |
| L-STAR EMG | LMG | energy | S02 2019-07-02 | in pool | [official](https://help.ea.com/en/articles/apex-legends/seasons-and-updates/) |
| Charge Rifle | Sniper | sniper | S03 2019-10-01 | not stated | [official](https://help.ea.com/en/articles/apex-legends/seasons-and-updates/) |
| Sentinel | Sniper | sniper | S04 2020-02-04 | not stated | [official](https://help.ea.com/en/articles/apex-legends/seasons-and-updates/) |
| Sheila (Rampart mounted LMG) | LMG | heavy | S06 2020-08-18 | not stated | corroborated |
| Volt SMG | SMG | energy | S06 2020-08-18 | in pool | corroborated |
| 30-30 Repeater | Marksman | sniper (DISPUTED: heavy per one source) | S08 2021-02-02 | care package only | [DISPUTED](https://ea.com/games/apex-legends/news/season-8-patch-notes) (ammo type) |
| Bocek Compound Bow | Marksman | arrows | S09 2021-05-04 | not stated | corroborated |
| Rampage LMG | LMG | heavy | S10 2021-08-03 | in pool | [official](https://www.ea.com/ea-play/news/emergence-patch-notes) |
| C.A.R. SMG | SMG | light/heavy | S11 2021-11-02 | in pool | 3rd-party |
| Throwing Knife (Gun Run LTM only) | Other | thrown melee | S14 2022-09-20 | removed | corroborated |
| Nemesis Burst AR | AR | energy | S16 2023-02-14 | in pool | corroborated |
| Akimbo Mozambique | Shotgun | shotgun | S22 2024-08-06 | in pool | corroborated |
| Akimbo P2020 | Pistol | light | S22 2024-08-06 | in pool | corroborated |
| EPG-1 | Other | none (rocket) | S23 2024-11-05 | in pool | corroborated |
| RE-45 Burst (Elite Weapon) | Pistol | energy | S26 2025-08-05 | in pool | corroborated |
| Hemlok Breach AR (Elite Weapon) | AR | heavy | S28 2026-03-23 | removed | [official](https://www.ea.com/en/games/apex-legends/apex-legends/news/28-1-designers-notes) |
| Akimbo Wingman | Pistol | heavy | S31 2026-11-03 | in pool | [official](https://www.ea.com/games/apex-legends/news/cipher-patch-notes) |

![Weapon release timeline: from weapons.csv, includes variants and removed weapons](../figures/F08_weapon_release_timeline.png)

What the roster supports:

- **The launch roster is a reconstruction, not a retrieved fact.** 20 rows sit in S00: 18 dated 2019-02-04, HAVOC on 2019-02-20 (correction C050, medium confidence; HAVOC is described as the first weapon added after launch (corroborated)) and Devotion with no date. Nine launch rows (EVA-8, G7 Scout, Kraber, Mastiff, Mozambique, P2020, RE-45, Triple Take, Wingman) are recall-unverified: no retrieved source gave a release season. For most "3rd-party" launch rows the source shows the gun exists in the S31 pool, while the S00 release season came from the catalog or recall. Among the launch rows, retrieved release evidence exists only for Peacekeeper (Liquipedia lists the 2019-02-04 launch), Hemlok (Liquipedia and MetaBot, via C100) and HAVOC.
- **Standalone additions after launch** are L-STAR (S02), Charge Rifle (S03), Sentinel (S04), Volt (S06), 30-30 Repeater (S08), Bocek (S09), Rampage (S10), C.A.R. (S11) and Nemesis (S16). L-STAR, Charge Rifle, Sentinel and Rampage carry official-labelled release evidence. C.A.R. rests on one wiki table (3rd-party).
- **After Nemesis (S16) the registry contains no further standalone weapon (inference from the roster).** Later additions are variants or special cases: Akimbo Mozambique and Akimbo P2020 (S22, second copy of the same gun picked up), EPG-1 (S23 Rift Relic, with sources conflicting on details), the Elite RE-45 Burst (S26) and Elite Hemlok Breach (S28), and Akimbo Wingman (S31). Sheila is a Legend-ability gun rather than loot, and the Throwing Knife existed only in the Gun Run LTM (2022-09-20 to 2022-10-04).
- **Seasons with no new-weapon row:** S01, S05, S07, S12, S13, S15, S17 to S21, S24, S25, S27, S29, S30. This is the registry state, not a claim that nothing else was added.
- **Status and loot fields are weak.** "In pool" and "floor" are mostly third-party or inference (the Longbow row states its in-pool status is an inference from a MetaBot page existing). Nine weapons have no status at all.
- **Ammo type changed in places.** Wingman is recorded as sniper ammo until the Cipher patch notes moved it to heavy (official); one source lists the 30-30 as heavy, so its ammo type is DISPUTED; RE-45 is recorded as energy from S26/S28 on search summaries only.

## 5.3 Weapon balance history

### 5.3.1 Counts

Among the 259 source-backed `weapon_changes` rows, the classifications are: nerf 103, buff 57, other 45 (mostly loot-pool and availability moves), new 30, removal 8, rework 7, revert 6, mixed 2, bugfix 1. Of all 298 rows, 219 carry a date, 275 a season, and 89 a numeric percent change (78 source-backed).

The 103-to-57 split is descriptive. It is not an estimate of how Respawn shifted weapon power, because retrieval depth varies by season and repeated rows inflate recent counts. Excluding S31 rows it is 77 nerfs to 48 buffs.

| Season | Source-backed weapon rows | Note |
|---|---:|---|
| S31 (Cipher) | 53 | Launch patch (2026-11-02/03) plus 2026-11-12 and 2026-12-09 updates; 20 percent of all source-backed rows |
| S13 (Saviors) | 21 | 19 rows dated 2022-05-10 (Kraber, Spitfire, Mastiff, loot-pool moves) and 2 dated 2022-06-21 (R-301 and Rampage crafting-to-floor, announced, not confirmed live) |
| S19, S20, S30 | 15 each | |
| S18 | 12 | |
| S16, S22, S29 | 11 each | |
| S01, S05, S07, S11 | 0 | No weapon rows retrieved; not evidence of stability |

Rows before S12 are sparse (S00 has 7; S02 to S10 have 1 to 3 each). Read the season profile as documentation density (Appendix D, figure F02), not volume of change.

### 5.3.2 Most adjusted weapons

By source-backed buff, nerf, rework and mixed rows, the leaders are C.A.R. (13), Wingman (10), Nemesis, Peacekeeper and R-99 (9 each), then Prowler, Mastiff, Charge Rifle, G7 Scout and 30-30 Repeater (8 each) (Appendix D). Two cautions:

- **Rows are not patches.** 10 of the 13 C.A.R. rows come from the single 2026-12-09 update (the 14 to 13 body-damage cut appears four times across outlets, alongside hip-fire, reload and draw-time rows). Counting distinct seasons with a dated-season source-backed adjustment (computed for this chapter, undated rows ignored) gives Peacekeeper 6, Wingman 5, Mastiff 5, Charge Rifle 5, HAVOC 5, Triple Take 5, then C.A.R., R-99 and Prowler 4 each.
- **Ids are split.** `weapon_changes` still holds alias ids (`l-star` alongside `l-star-emg`, `eva-8` alongside `eva-8-auto`, `longbow` alongside `longbow-dmr`, `rampage` alongside `rampage-lmg`) plus class-level pseudo-ids (`smg-class`, `lmg-class`, `all-assault-rifles`). Per-id counts for those weapons are under-counted. P2020, EPG-1 and the Elite RE-45 Burst have no source-backed change row.

### 5.3.3 Largest numeric changes

Source-backed rows with a percent change, by absolute size. The percent applies to the stat named, not to overall lethality; mixed units (damage, rounds, stockpile) are not comparable with each other.

| Weapon | Stat | Change | Season | Class | Evidence |
|---|---|---|---|---|---|
| Bocek | arrow stockpile | 40 to 60 (+50.0%) | S30, 2026-09-15 | buff | 3rd-party |
| L-STAR EMG | stockpile ammo | 168 to 88 rounds (-47.6%) | S31, 2026-11-03 | nerf | [official](https://www.ea.com/games/apex-legends/apex-legends/news/cipher-patch-notes) |
| Bocek | explosive arrows per energize | 7 to 10 (+42.9%) | S30 | buff | 3rd-party |
| Charge Rifle | select-fire damage penalty | 40% to 25% (-37.5%, a buff because a penalty shrank) | S30 | buff | 3rd-party |
| Kraber | headshot multiplier | 3.0 to 2.0 (-33.3%) | S13, 2022-05-10 | nerf | corroborated |
| Mastiff | ammo capacity | 6 to 4 rounds (-33.3%) | S13 | nerf | [official](https://www.ea.com/en-gb/news/saviors-patch-notes) |
| Hemlok Burst | burst spread delay | 0.21 to 0.28 s (+33.3%) | S20, 2024-02-13 | nerf | corroborated |
| HAVOC | beam shot damage | 53 to 70 (+32.1%) | S24 | buff | [official](https://www.ea.com/games/apex-legends/news/takeover-patch-notes) |
| Mastiff | damage per pellet | 11 to 14 (+27.3%) | S13 | buff | official |
| Mastiff | limb damage multiplier | 0.8 to 1.0 (+25.0%) | S13 | buff | 3rd-party |

The table is cut at ten rows; an undated 3rd-party Kraber headshot-damage row (280 to 210, -25.0%) ties the last entry.

The S13 Saviors patch shows that one patch can hold large moves in both directions for the same weapon (Mastiff: more damage per pellet and limb multiplier, fewer rounds, plus a floor-to-care-package move).

### 5.3.4 Documented damage chains

Body-damage rows chain cleanly for a few weapons. R-301: 14 to 13 (S16, corroborated), 13 to 14 (S24, official), 14 to 15 (S27, corroborated). Flatline: 18 to 19 (S24, official), 19 to 20 (S27, corroborated). HAVOC: 18 to 21 (S24, official), after which a 3rd-party S25 row records body damage 20. R-99: 11 to 12 (S16, 3rd-party) and back to 11 (S19, corroborated). These are not complete change logs: undated and duplicate rows exist for the same weapons.

### 5.3.5 Season 31 weapon changes

The launch notes (EA, official; the figures were retrieved through search summaries of the EA page, whose full text was not read) record for L-STAR a body-damage cut of 21 to 19, shots before overheat 28 to 22, stockpile 168 to 88 and a faster stockpile recharge (22 s to 18 s, a buff), removal of the Redline hop-up, and a return to floor loot. For Wingman they record body damage 50 to 45 (the row notes it is unclear whether this applies to the single or the akimbo gun), a 1.25x headshot multiplier in Akimbo mode, the move from sniper to heavy ammo and the Akimbo variant. They also record a Longbow rapid-sniper-stock fire-rate multiplier cut (1.2 to 1.1), Prowler recoil increase, Selectfire hop-up removal and tap-fire queuing, and a Peacekeeper shotgun-bolt change (all official). The Elite Hemlok Breach was removed from all modes (corroborated) and Hemlok Burst AR returned (3rd-party).

On 2026-12-09 the C.A.R. body damage was cut from 14 to 13 with slower reloads, wider hip-fire spread and a longer first draw (3rd-party), and Nemesis magazines were cut by 4 rounds with more recoil randomness (corroborated for the damage and magazine figures; handling and recoil magnitudes were not retrieved). One source says the Nemesis corrupted magazine still holds 32 rounds after the update, which conflicts with a flat 4-round reading, so that row is DISPUTED. The stated rationale for C.A.R. is that it was "dominating close-range fights" (as reported by [games.gg](https://games.gg/apex-legends/guides/apex-legends-car-nemesis-nerf-patch-notes/)). Separately, a GameRiv summary of the 31.0 designer's notes (3rd-party) frames the launch-notes Prowler and Nemesis nerfs as responses to rising usage and win rate; the generic Prowler launch row is DISPUTED (the official recoil and Selectfire rows above are separate) and the Nemesis launch row has no retrieved magnitude. No weapon usage or win-rate figures were retrieved, so neither rationale can be checked here.

### 5.3.6 Record-quality issues

- **Wingman 50 to 45 appears twice.** It is recorded at S21 (2024-05-07, 3rd-party, "confirm vs EA body" in the row) and at S31 (official). Both cannot be a first cut from 50. The S31 value is official; the S21 value is unresolved.
- **Mastiff's pellet maths conflicts.** The S13 official row has damage per pellet 11 to 14. A later independent check found sources listing 88 per shot (8 pellets x 11), while MetaBot lists 95 (DISPUTED). These do not reconcile.

## 5.4 Season 31 theoretical lethality (Appendix C)

Appendix C gives the full table. The calculation (data dictionary section 4) uses body damage per trigger pull (all pellets for shotguns) and rate of fire, with health configurations of 100, 150, 175 and 200 HP. TTK is (shots to kill minus 1) divided by rate of fire.

**Coverage.** 37 weapons are registered. 19 have both damage and rate-of-fire inputs for S31 and so can be computed. Only 3 of those 19 have all inputs source-backed: HAVOC, L-STAR EMG and Longbow DMR. The other 16 are flagged "includes disputed or unverified inputs" and should be read as indicative. The other 18 registered weapons (for example Charge Rifle, Sentinel, Sheila, 30-30, Bocek, Rampage, Devotion, Peacekeeper, Triple Take, the Akimbo, Elite and EPG-1 entries) have no S31 result because damage and rate of fire were not both retrieved for S31. M600 Spitfire, Peacekeeper, Sentinel and Triple Take have calculated rows only up to S30.

![Season 31 theoretical weapon lethality: blue bars have all inputs source-backed; amber bars include disputed or unverified inputs](../figures/F09_weapon_current_lethality.png)

| Weapon | Theoretical body DPS | Damage per magazine | Shots to kill (200 HP) | TTK vs 200 HP | Inputs carried forward |
|---|---:|---:|---:|---:|---|
| HAVOC (energy AR) | 224.0 | 580 | 10 | 0.804 s | none (age 0); body 20, rate 11.2 rps, max mag 29 (3rd-party, rate corroborated); an official S24 row gives body 21, so the body figure is an undated wiki snapshot |
| L-STAR EMG | 190.0 | not computed | 11 | 1.000 s | oldest input 6 seasons old (S25); body 19 is [official](https://www.ea.com/games/apex-legends/apex-legends/news/cipher-patch-notes), rate 10 rps is 3rd-party and undated |
| Longbow DMR | 78.0 | 720 | 4 | 2.308 s | none (age 0); body 60 (3rd-party), rate 1.3 rps (corroborated) |

Inputs carried forward from earlier seasons (the oldest input is N seasons older than S31): Kraber 14, L-STAR 6, Prowler Burst PDW 6. Flatline has undated inputs, so no age is recorded. All other computed weapons show age 0 for dated inputs.

Quality flags on the 16 mixed weapons (count of DISPUTED inputs, from `weapon_ttk`):

| Weapon | Disputed inputs | Specific issue |
|---|---:|---|
| R-301 Carbine | 5 | Body damage 15 (S31) is DISPUTED; rate 13.5 is an estimate and other sources give 13.6 or 11.2 |
| C.A.R. SMG | 4 | Result (201.5) uses the post-2026-12-09 damage of 13; MetaBot lists 217 (corroborated, in the C.A.R. dossier), which equals 14 x 15.5 |
| P2020, RE-45, Volt SMG | 4 each | Disputed inputs not itemised here; examples: Volt body damage 15 vs 16 across sources, RE-45 base magazine 20 (MetaBot) vs 18 (Dotesports) vs 16 (wiki.gg) |
| Mozambique | 3 | Body 51 and rate 2.8 are both DISPUTED (earlier sources give 45 and 2.2 to 2.3) |
| Kraber | 2 | Oldest input 14 seasons old; reload values conflict between sources |
| Mastiff | 2 | Uses 95 per shot (DISPUTED); an independent check found 88 (8 x 11) |
| Flatline | 1 | The 160 DPS implies 16 body damage, below the 19 and 20 recorded for S24 and S27 in `weapon_changes`, so this input looks stale |
| Hemlok Burst, Nemesis, Prowler | 0 to 1 | Burst weapons: rate of fire is an estimate or DISPUTED (Hemlok 7.35 estimate vs 6.77 disputed; Nemesis 9.25 calculated) |
| Alternator, EVA-8, R-99, Wingman | 0 to 1 | Flagged mixed; at most one disputed input each |

Across the 19 computed weapons, theoretical body DPS runs from 62.5 (Kraber) to 224.0 (HAVOC), and TTK against 200 HP from 0.804 s (HAVOC) to 2.400 s (Kraber, two shots). These are ordering facts about a formula, not rankings of effectiveness. Figure F09 shows the same data; the amber bars are indicative only.

## 5.5 Limits of theoretical TTK

- **Not modelled:** recoil, spread and accuracy, headshots and leg shots, range falloff, shotgun pellet spread, ADS and swap time, burst, charge and spin-up delay (the dataset holds burst-delay, charge-time and spin-up stat rows for some weapons, which the formula does not use), projectile travel, reloads (except the separate sustained metric), attachments and hop-ups, loot rarity, aim assist, movement and healing between shots (adversarial methodology review, item on theoretical TTK/DPS).
- **Health configurations are fixed constants.** The table uses 100, 150, 175 and 200 HP. They are not season-specific armor values. The "purple_gold_200" label merges purple and gold armor, and red 125-shield armor (see 5.7) is not modelled.
- **Carry-forward.** A value is carried until a newer row replaces it, so an unchanged number says only that no later row was retrieved.
- **A stale file exists.** `analysis/ttk_trend.csv` holds a single S31 row (13 weapons, mean 1.227 s). It was superseded: the analysis result for `ttk_trend` is "insufficient data" because the weapon set differs each season, and the mean would mix classes. Do not cite that row.

## 5.6 How have weapon lethality and time-to-kill evolved?

**Short answer.** The database can say, with source labels, which systemic changes were announced and which direction each was said to push TTK. It cannot supply a measured TTK series across seasons, so it cannot say how much lethality changed.

### 5.6.1 Why `weapon_ttk` cannot show a trend

- **Coverage is thin and changes by season.** The calculated series has 3 weapons in S00 to S02, 2 in S03 to S16, 3 in S17 to S24, 10 in S25, 9 in S26, 8 in S27 to S30 and 19 in S31. Different weapons enter at different seasons, so a cross-season average compares different guns.
- **The series are carry-forward flat lines.** Mastiff is 96.8 DPS from S00 to S24, 99.0 from S25 to S30 and 104.5 in S31. R-301 is 190.4 from S09 to S30, then 202.5 in S31. Kraber is 58.3 from S17 to S30, then 62.5. These steps appear where a stat row starts, not where a dated change happened. R-301's documented body-damage changes (S16, S24, S27) leave no trace in the flat 190.4 line.
- **Some derived rows precede the weapon's release.** `weapon_ttk` has Bocek rows for S00 to S08 and Charge Rifle rows for S00 to S02, but `weapons` records their releases in S09 and S03. They look like carry-forward artefacts of undated stat rows; disregard them.
- **Almost all rows are mixed quality.** Only 105 of 1,442 rows have all inputs source-backed. The adversarial review (M09) required the trend to be dropped for this reason. Only S31 values are reported (Appendix C).

### 5.6.2 What the dated systemic changes say

| When | Change | Documented direction | Evidence |
|---|---|---|---|
| S06, 2020-08-18 | All body armor became Evo armor; every tier cut by 25 HP (red 125 to 100, derived). EA reverted the HP values to pre-S6 levels within about a month and kept the all-Evo structure | Cut described as lowering TTK; later reversed | corroborated ([EA](https://ea.com/games/apex-legends/news/season-6-armor-changes)); revert official; 125 to 100 is calculated |
| S20, 2024-02-13 | Lootable Evo Shields replaced by Legend Armor that levels with Evo points; Shield Cores from death boxes; armor crafting upgrade removed | No stated TTK effect | corroborated |
| S22, 2024-08-06 | Controller aim assist cut about 25 percent for controller players in PC lobbies; aim flinch removed from weapons and most abilities | No TTK statement in the rows; not quantified | corroborated; flinch official |
| S24, 2025-02-11 | Armor from leveling capped at Level 3 (125 to 100); white, blue and purple helmets and helmet headshot reduction removed; broad weapon damage increases; healing faster to use | Shorter TTK (official row: damage increases "shortening time-to-kill alongside the armor cap") | [official](https://www.ea.com/games/apex-legends/news/takeover-patch-notes); healing speed and starting 4 cells and 4 syringes 3rd-party |
| S24 | A third-party report says Respawn deliberately shortened TTK toward earlier-season levels; community backlash and a revert request followed (not confirmed) | Intent and reaction as reported | 3rd-party |
| S28, 2026-02-10 | Designer's notes (3rd-party summary of EA's page) said TTK had drifted up through repeated weapon nerfs and deterministic armor sources; knockdown shields moved off floor loot and tied to Legend Level | Upward drift acknowledged | 3rd-party summary of [EA](https://www.ea.com/games/apex-legends/apex-legends/news/28-0-designers-notes) |
| S31, 2026-12-09 | C.A.R. 14 to 13 body damage; Nemesis magazines cut by 4 | Weapon nerfs described as a close-range meta correction (as reported); no TTK effect stated | corroborated |

The `gameplay_changes` dataset also holds one INFERENCE row giving the net trend: TTK lengthened through S23, was sharply shortened at S24, then partly pulled back by weapon nerfs from S25 to S31 (inference). That is a reading of the rows above, not a measurement; the row itself says the direction of net TTK change from S20 to S31 was not quantified. The S24 "nearly all weapons" damage increase is official, but only three weapons have numeric S24 rows in `weapon_changes` (R-301 13 to 14, Flatline 18 to 19, HAVOC 18 to 21 with beam damage 53 to 70), so the size of the S24 change is not in the data.

### 5.6.3 What can and cannot be concluded

- **Supported:** TTK-relevant systems changed at S06 (armor cut then reverted), S20 (armor source overhaul), S24 (armor cap, helmets, weapon damage) and S28 (acknowledged drift); the S24 changes were intended to shorten TTK (official row; intent as reported by 3rd-party). S25 to S31 contain source-backed weapon rows classed nerf (41, of which 26 are S31) alongside 26 classed buff (row counts, not patches).
- **Not supported:** any value of TTK in seconds for a given season before S31; any monotonic trend; a ranking of eras by lethality; any claim that these changes altered kill rates, match length or popularity (no usage, kill-rate or win-rate series was retrieved).
- **Searched, not found:** per-tier shield HP before and after S06, S20 and S24; Evo damage thresholds (reported as 0/100/300/500 for S04 and 50/125/250/500 for S06, DISPUTED); healing item values by season; armor changes in S27 and S31 ("no armor, healing or grenade changes found" for Cipher, unverifiable and limited by search depth); the Season 9, 11 and 22 armor-rework hypotheses (no armor rework found in the results retrieved; the rows state that absence is not evidence of absence, and several of these topics were never searched because the search budget ran out); bleed-through history; ring tuning for S27 to S31.

## 5.7 Armor, shields, healing, grenades and inventory

### 5.7.1 Armor and shields

| Season | Change | Evidence |
|---|---|---|
| S00 | Launch body shields (tiered white to gold, floor loot). The HP per tier is recorded from recall only | recall-unverified |
| S04 | Evo shield appeared as a limited-time item (Deja Loot event); Respawn announced in March 2020 it would stay in Ranked, Play Apex and LTMs. A recall row dated this to S05 and was contradicted by the verifier; one retrieved result says Evo shields were first added in S6 | DISPUTED in `equipment` (S04 reading from search-summary headlines, e.g. [Dexerto](https://dexerto.com/apex-legends/evo-shields-made-permanent-in-apex-legends-following-system-override-event-1342389)) |
| S06 | All body armor Evo; -25 HP per tier cut then reverted (see 5.6) | corroborated / official |
| S20 | Body shields off the ground; Legend Armor levels at 450, 1,350 and 2,000 Evo points for Levels 2 to 4; a higher Shield Core overcharges armor for 30 s; Evo Harvesters and Evo Caches added. Core transfer rules conflict between sources | corroborated (core change); 3rd-party (thresholds, overcharge, sources); transfer rules DISPUTED |
| S24 | Leveling capped at Level 3 (100 shield); red (125) only via the rare Mythic Armor Upgrade Helmet; ordinary helmets removed (the independent check was partial: sources conflict on whether the 100 figure refers to gold or Arsenal armor) | [official](https://www.ea.com/games/apex-legends/news/takeover-patch-notes); helmet item corroborated |
| S26 | Over Armor Amp: +25 shield capacity, capped at 125 total (the row says the source mentions it only in passing and its context is unclear) | 3rd-party ([EA Showdown notes](https://www.ea.com/games/apex-legends/news/showdown-patch-notes) cited) |
| S28 | Knockdown shields removed from floor loot; strength tied to Legend Level. Evo for revives reported as 100 for the first two revives, then 25 less per additional revive (Pley.gg only) | 3rd-party |
| S30 | Gold backpacks removed from the loot pool (snippet only; the independent check could not verify it) | [official](https://www.ea.com/games/apex-legends/apex-legends/news/marked-patch-notes) |

Knockdown shield tiers are reported as 200, 450 and 750 HP (DISPUTED). The gold knockdown shield self-revive was removed in S14 and replaced by a Guardian Angel ability, but which item carries it is DISPUTED.

### 5.7.2 Healing

The listed item values (Syringe 25 HP over 5 s, Med Kit 100 HP over 8 s, Phoenix Kit 100 HP plus 100 shield over 10 s, Shield Cell 25 over 3 s, Shield Battery 100 over 5 s) are corroborated across guides (the Phoenix shield figure is 3rd-party) but carry no season; an older-guide era is all the rows say. The same numbers were also entered from recall as S00 values, so they cannot be called launch values. No per-season change history for any heal item was retrieved (the `equipment_changes` rows for it are UNAVAILABLE placeholders). Dated healing rows:

- S12: Med Kit Replicator cost 20 to 15 (3rd-party).
- S23: Lifeline's Level 2 perk doubles small-med healing (3rd-party; a Legend perk, and no general healing-item rework was found).
- S24: healing faster to use (values not retrieved) and starting kit raised from 2 to 4 Cells and Syringes (3rd-party; the row is unclear whether this is battle-royale-wide or specific to the Takeover mode).
- S29: Chain Healing lets a second item queue automatically ([official](https://www.ea.com/games/apex-legends/news/overclocked-patch-notes)).

### 5.7.3 Grenades, inventory and other equipment

- **Inventory (S04, 2020-03-03, [official](https://ea.com/games/apex-legends/news/system-override-patch-notes)):** base slots 8 to 10 (+25.0%); common, rare and epic backpacks 12, 14 and 16; grenade stack size per slot 2 to 1 (-50.0%).
- **Grenades:** Thermite damages doors (S01, estimate); Arc Stars stopped sticking to a friendly Crypto drone (S08, official); Frag blast radii outer 320 to 350 units (+9.4%) and inner 96 to 125 (+30.2%) (S18, official). Undated third-party values: Thermite 8 s flame wall, Arc Star up to 75 explosion damage with a 5 s slow.
- **Crafting:** the Replicator and materials arrived in S06 (official). A S20 rework (one use per match, cut-down menu) is DISPUTED between sources.
- **Arsenals** (S24, official; ammo per pickup and respawn timer changed in S25, official) and the **Stronghold** (S31, corroborated; the independent check could not confirm Stronghold loot details; Akimbo Wingman in floor loot or Heavy Arsenals is 3rd-party).
- **Mobile Respawn Beacon:** first appeared in a limited-time event (sources disagree which), then entered standard modes in July 2020 (corroborated; intro event DISPUTED).

## 5.8 Attachments and hop-ups

**Attachments.** 18 of the 22 attachment rows are RECALL_UNVERIFIED names only (optics ladder, magazines by ammo type, stocks, barrel stabilizer, laser sight, shotgun bolt) with no season and no values. Magazine capacity by tier, recoil reduction by tier and similar numbers were not retrieved for the general attachments (UNAVAILABLE rows); magazine sizes exist only inside individual `weapon_stats` rows. Dated attachment facts:

- S13: the M600 Spitfire lost its barrel attachment slot (official; the check could not verify).
- S21: 1x Digital Threat removed from the loot pool and locked set weapons for a design hiatus ([official](https://www.ea.com/games/apex-legends/news/upheaval-patch-notes)); one source also lists Barrel Stabilizer removal (3rd-party, single source).
- S30: gold-tier attachments removed from the loot pool except the 4x-10x Threat Sight, and Corrupted Attachments introduced with significant trade-offs ([official](https://www.ea.com/games/apex-legends/news/marked-patch-notes)). They appear at low floor spawn, in Round 2 and 3 care packages and (S31) in Cipher Strongholds. The independent check partially confirmed the S30 row: the introduction was confirmed, the floor and care-package availability was not.

**Hop-ups.** The 15 hop-up rows are 6 third-party, 3 corroborated, 1 official, 4 DISPUTED and 1 recall-unverified. Selected histories:

| Hop-up | Recorded history | Evidence |
|---|---|---|
| Anvil Receiver (R-301, Flatline) | Added S03; removal at S05 (DISPUTED; check unverifiable); returned S08; vaulted S10; returned S15 | S10 official; others 3rd-party or DISPUTED |
| Disruptor Rounds | Vaulted at S03; RE-45-only care-package item from S15; back in the loot pool S18 (check partial). Pool state conflicts between an EA forum post and a wiki list | corroborated / 3rd-party / DISPUTED |
| Hammerpoint Rounds | Removed S09, returned S12, removed again S15 (DISPUTED); Nemesis and Mozambique with Hammerpoint entered the crafter in S18 | 3rd-party / DISPUTED |
| Quickdraw Holster (Wingman, RE-45) | Added S07; vaulted S10; no return found | corroborated / official |
| Deadeye's Tempo, Shatter Caps (Bocek) | Both added S09; Shatter Caps returned S12 (3rd-party) and removed S25 | official (S09) / 3rd-party |
| Skullpiercer Rifling | Removed S09; headshot bonus recorded as 35 percent (S14) and compatibility widened to L-STAR; removed from the loot pool S21 (the `equipment_changes` removal row is corroborated, but the `loot_pools` row is DISPUTED because a wiki still lists it) | 3rd-party / corroborated / DISPUTED |
| Kinetic Feeder (Triple Take, Peacekeeper) | Added S12, replacing Precision Choke; removed from the loot pool S15 (S15 vs S18 attribution of the removal list is uncertain), no return found | corroborated; `loot_pools` removal check confirmed |
| Boosted Loader | Overload ammo recorded for Hemlok (9 rounds) and Wingman (3) at S18; the intro and removal seasons are DISPUTED | corroborated / DISPUTED |
| Double Tap Trigger | Removal S18 (DISPUTED against a later listing); G7 loses it S30; EVA-8 loses it S31, replaced by Disruptor Rounds | DISPUTED / corroborated / 3rd-party |
| Turbocharger | Listed on Devotion and HAVOC; removal from HAVOC recorded at S04 and S22, both DISPUTED | 3rd-party / DISPUTED |
| Accelerator | Removed from C.A.R., G7 Scout and Nemesis at 24.1 (2025-03-25); single non-official source | 3rd-party |
| Selectfire Receiver, Redline | Selectfire removed from Prowler, Redline removed from L-STAR at the Cipher launch | official |
| Executioner | Shotgun hop-up added S29; added to Akimbo Mozambique S31 (restores 15 shields per second per esports.gg) | 3rd-party |
| Havoc hop-up (S29 patch) | Added to Flatline and Volt; removed from Longbow, Wingman and Mozambique | 3rd-party |

Gun Shield and Armor Swap were named in the research brief and could not be verified (recall-unverified). No numeric hop-up effects (Hammerpoint, Disruptor, Selectfire values) were retrieved except the few above.

## 5.9 Loot pools and crafting

The 103 `loot_pools` rows say where an item sat (floor, care package, crafting, mode-specific or removed). 25 are UNAVAILABLE and 25 recall-unverified, so the pool of weapons at any given season cannot be reconstructed. Dated pool moves that were retrieved:

| Season | Move | Evidence |
|---|---|---|
| S13 | Mastiff floor to care package; Flatline, Longbow (then R-301 and Rampage in June, announced and not confirmed live) crafting to floor; Dual Shell removed | official (Mastiff) / 3rd-party / corroborated (Dual Shell) |
| S15 | Mastiff back to floor; RE-45 floor to care package (wording ambiguous: it may mean the Disruptor Rounds hop-up) | 3rd-party |
| S17 | L-STAR floor to care package; RE-45 care package to floor | corroborated |
| S19 | Wingman floor to care package; L-STAR care package to floor; Hemlok and Alternator added to the crafter, R-301 and Volt removed | official / 3rd-party |
| S21 | Wingman care package to floor (3rd-party; check partial) | 3rd-party |
| S22 | R-99 floor to care package (EVA-8 move DISPUTED) | 3rd-party |
| S24 | Peacekeeper and R-99 returning to the floor (Takeover notes cited) | 3rd-party |
| S25 | HAVOC care package to floor | corroborated (check confirmed) |
| S27 | Triple Take care package to floor; C.A.R. into the care package (the registry records C.A.R.'s loot source as floor, and the weapons note says S27 coverage conflicts on its pool) | official |
| S30 | G7 Scout to floor; 30-30 floor to care package; energy ammo reported removed from the loot pool (Pley.gg says energy weapons use a regenerating stockpile) | 3rd-party |
| S31 | L-STAR back on the floor; Hemlok Burst returns while Elite Hemlok leaves; Akimbo Mozambique in the care package; Akimbo Wingman in floor loot and Heavy Arsenals | official / corroborated / 3rd-party |

Several rows disagree on pool placement (Volt at S12, EVA-8 at S22, Disruptor and Hammerpoint availability), and the Nemesis launch pool and move season are not confirmed.

## 5.10 Weapon usage evidence

All 9 `weapon_usage` rows are UNAVAILABLE: no tracker-wide pick, kill-share or usage rate was retrieved for any weapon in any season. The only usage-like data are ALGS (esports) kill counts, which cover a single tournament and are not pick rates, public-match usage, or win rates.

| Event | Metric | Rows |
|---|---|---|
| ALGS Year 5 Championship (Sapporo, 2026-01-18, Esports Insider reporting EA figures; 3rd-party, one source; an independent re-read of the same article placed Triple Take 4th, so list order is not asserted as rank) | Kills, top 10 | R-99 1,007; G7 Scout 494; Triple Take 266; RE-45 231; Volt 190; (6th place not captured); frag grenade 142; Bocek 132; Mozambique 85; C.A.R. 74 |
| ALGS Year 4 Championship (Sapporo, 2025-02-01; Sportskeeda, 3rd-party) | Mastiff kills in first three days | 637 kills; described as the most used shotgun. An independent check found neither the 637 figure nor a claim that it was nerfed shortly before the event |

These counts describe one competitive event each; they say nothing about public-match popularity and cannot be linked to the balance changes in 5.3.

## 5.11 Summary of conclusions and gaps

| Question | What the data supports | What it does not |
|---|---|---|
| How many weapons, and when did they arrive? | 37 rows; 20 in S00 (9 recall-unverified); standalone arrivals S02 to S16; variants after that | An independently verified launch roster; current pool membership |
| How often were weapons rebalanced? | 259 source-backed rows (103 nerf, 57 buff); S31 holds 53 | True change volume; per-patch counts (rows are duplicated across outlets); pre-S12 history |
| What is S31 theoretical lethality? | 19 weapons computable, 3 fully source-backed (HAVOC, L-STAR, Longbow); several inputs carried forward (Kraber 14 seasons) | Practical effectiveness; any ranking of strength |
| Has TTK risen or fallen over time? | Dated systemic changes at S06, S20, S24, S28 and S31, with a TTK direction stated only for S06, S24 and S28; an inferred net pattern | A measured series, magnitudes, or any effect on play |
| Armor, healing, equipment history? | Official or corroborated rows for S04, S06, S20, S24, S29, S30 | Item values by season, S27 and S31 armor changes, most attachments |
| Weapon popularity? | Two ALGS kill snapshots | Any tracker, public-lobby or win-rate figure |

# 6. Maps, Events and Game Modes

## 6.1 Scope, sources and how to read this chapter

This chapter covers three linked parts of the live service: the six Battle Royale maps and their later versions, the limited-time events, and the game modes. It draws on these tables in the canonical database: `maps` (32 rows), `map_changes` (40), `map_pois` (61), `map_rotations` (61), `events` (51), `event_rewards` (62), `event_gameplay_changes` (37), `game_modes` (36) and `game_mode_changes` (7). It also uses `analysis/events_duration.csv` and `analysis/mode_longevity.csv`.

Evidence labels follow each row's `verification_status`: official, corroborated, 3rd-party, estimate, inference, (DISPUTED). Two further states appear because the database keeps them visible: *recall-unverified* (written from memory, no retrieved source) and *UNAVAILABLE* (searched, nothing found). Recall-unverified rows are never used here as the basis of a claim. They are listed only to show where the record is thin.

Four limits apply throughout.

- **Documentation depth is not change volume.** The number of map, event or mode rows for a season measures what the research run retrieved. It does not measure how much the game changed.
- **No engagement claims.** The database holds no source-backed event or mode participation figures (all 30 populated `popularity_note` values for modes read UNAVAILABLE and the other 6 are blank, so 0 of 36 hold a figure). No sentence in this chapter says an event, a map change or a mode change raised or lowered player numbers or engagement. The analysis found zero eligible pre/post pairs for balance changes and popularity, and no analysis of map or event changes against population or engagement was run.
- **Design effects only where a row says so.** Where a row records a developer-stated goal, this chapter quotes it as a goal. Where the row's `gameplay_implication` is marked inference, it is repeated as inference. Anything else is reported as *not retrieved*.
- **Future-dated and leak rows are excluded from history.** Two `map_changes` rows (Season 32, Kings Canyon Evolved and a leak list) carry `temporal_status = future_dated_announced_or_leak`. They appear in section 6.3 only as announcements.

## 6.2 The six Battle Royale maps

The registry separates Battle Royale maps from their later versions, from Arenas and Control cut-outs, and from training areas. The `maps` table holds 6 BR maps, 6 BR variants, 12 Arenas maps, 6 Control maps and 2 training areas. The variant rows are not counted as additional maps (adversarial item AF-18 in Appendix I; the registry was corrected so that only 6 BR maps count).

| Map | Release season and date | Parent / variant rows | Row label | Status in the registry (as of 2026-12-18) |
|---|---|---|---|---|
| Kings Canyon | S00, 2019-02-04 (launch) | Variants: "post-launch map updates" (historical, count and seasons not established; recall-unverified) and Kings Canyon Evolved (announced S32, not live) | 3rd-party ([EA maps page](https://ea.com/games/apex-legends/maps)); independent check NOT_CHECKED | Out of the S31 standard pubs/ranked rotation; "Wildcard/other only" per one source |
| World's Edge | S03, 2019-10-01 | Variant: Season 30 reworked/"Night" version (2026-08-04) | official ([EA help page](https://help.ea.com/en/articles/apex-legends/seasons-and-updates/)), but the row says the S03 fact was relayed from another agent's search, not re-retrieved | (DISPUTED): one Dec 2026 tracker post lists it in S31 Split 2; another source says it is excluded from S31 standard pubs |
| Olympus | S07, 2020-11-04 | Variant: Season 27 rework (2025-11-04, "live variant") | corroborated (date from memory / season start; not independently dated) | Out of the S31 standard rotation; Wildcard rotation/limited (one source) |
| Storm Point | S11, 2021-11-02 | Variant: "Map Update 2" version (2023-10-31; contents not retrieved) | corroborated; independent check CONFIRMED | In the S31 rotation |
| Broken Moon | S15, 2022-11-01 | None registered | corroborated; independent check PARTIALLY_CONFIRMED (one outlet's "Nov 2023" was judged wrong) | In the S31 rotation |
| E-District | S22, 2024-08-06 (year inferred from the season window) | Variants: E-District Night (S31, 2026-11-03; 3rd-party) | corroborated; independent check CONFIRMED | In the S31 rotation (Night and day versions) |

**Release cadence (calculated from the dates above, not a design statement).** The gaps between consecutive BR map releases are 239 days (Kings Canyon to World's Edge), 400 (to Olympus), 363 (to Storm Point), 364 (to Broken Moon) and 644 (to E-District). As of 2026-12-18 it has been 864 days since E-District, and the database holds no later new BR map. Kings Canyon Evolved, announced for Season 32, is a major update to an existing map. A third-party review described E-District as the first new BR map since Broken Moon (3rd-party, Dot Esports, via the maps row).

**Registry conflicts to keep in mind.**

- *Storm Point "Map Update 2."* This variant row has the same date as the Season 19 Storm Point rework (2023-10-31). The registry does not say they are the same change. The row records only that an interactive-map key for "Map Update 2" exists (3rd-party).
- *Encore (Arenas).* The `maps` row places Encore in S11 (recall-unverified, "season uncertain"). The `events` row for Monsters Within (S10) says Encore reportedly launched with that event (3rd-party). The two are inconsistent and unresolved.
- *Kings Canyon post-launch updates.* The variant row says only the existence of an EA "season-8-map-updates" URL was retrieved. The `map_changes` and `map_pois` tables carry specific Season 8 changes labelled official from that same URL (section 6.3). Treat those specifics as official-labelled but thinly evidenced.

## 6.3 Map updates and point-of-interest changes

### 6.3.1 Update history

The table lists the dated map changes retrieved, oldest first. Each row is a retrieved change, not a complete list. The S00-S02 and S09-S26 stretches are sparse (within them rows exist only for S02, S10-S13 and S19), which reflects retrieval and not necessarily stability. Most S02-S12 rows and the S30 row were relayed from other research agents' search summaries and not re-retrieved, so "official" there means an official URL surfaced, not that the full text was read. Rows labelled "inference" are the database's own reading.

| Date (season) | Map | Change as recorded | Evidence |
|---|---|---|---|
| 2019-07-02 (S02) | Kings Canyon | Areas damaged by leviathans and EMP; Shattered Forest replaced by Nesting Grounds ("per wiki") | official for the Kings Canyon changes ([patch notes](https://forums.ea.com/blog/apex-legends-game-info-hub-en/apex-legends-season-2-patch-notes---722019/9458102)); the specific POI swap is 3rd-party (wiki) |
| 2019-10-01 (S03) | World's Edge / Kings Canyon | World's Edge becomes the only playable BR map; Kings Canyon removed from playlists | official ([patch notes](https://forums.ea.com/blog/apex-legends-game-info-hub-en/season-3-meltdown-patch-notes/9458756)) |
| 2019-10-15 (S03) | Kings Canyon | Twilight "creepy" version appears as an event map while the map is otherwise off the playlists | corroborated |
| 2020-01-14 (S03) | Kings Canyon | "After Dark" night variant in the Grand Soiree arcade LTM rotation | official |
| 2020-02-04 (S04) | World's Edge | Planet Harvester placed at the map centre; Capitol City split into Fragment West and East by a lava fissure; stuck-spot fixes | official ([EA help page](https://help.ea.com/en/articles/apex-legends/seasons-and-updates/)) |
| 2020-03-20 to 03-23 (S04) | Kings Canyon | Season 2 version returns for a practice weekend before ranked split 2 | 3rd-party |
| 2020-04-07 (S04) | Kings Canyon / World's Edge | Permanent rotation between the two begins with the Old Ways event; Duos becomes permanent | official ([patch notes](https://forums.ea.com/blog/apex-legends-game-info-hub-en/the-old-ways-event-patch-notes/9461213)) |
| 2020-06-23 to 07-07 (S05) | Kings Canyon | Lost Treasures event: Crypto's Map Room takeover | official |
| 2020-08-18 (S06) | World's Edge | Redesigned alongside the Replicator crafting system (update 1.43 coverage); an Aug 20 hotfix cut Devotion, Turbocharger and gold helmet/backpack/knockdown-shield spawn counts on this map. Which POIs were redesigned was not retrieved | 3rd-party |
| 2020-10-22 to 11-03 (S06) | Kings Canyon | Shadow Royale trios LTM played on Kings Canyon After Dark | (DISPUTED); the row's note describes the dispute as a version-number conflict across outlets, not a date conflict |
| 2020-11-04 (S07) | Olympus / Kings Canyon | Olympus added; Kings Canyon vaulted from BR rotation; World's Edge kept | official ([patch notes](https://ea.com/games/apex-legends/news/ascension-patch-notes)) |
| 2021-02-02 (S08) | Kings Canyon | "Mayhem" overhaul: ship crash site in the north; flooding turns Slum Lakes into Spotted Lakes; observation towers and explosive holds added. A Feb 10 hotfix fixed explosive-hold errors that left players stuck underground | official ([EA map-update post](https://www.ea.com/en-au/news/season-8-map-updates)) |
| 2021-08-03 (S10) | World's Edge | "Talos Reborn" update (no detail retrieved) | official |
| 2021-11-02 (S11) | Storm Point / World's Edge | Storm Point added; BR rotation reported reduced to Storm Point and World's Edge (single source) | 3rd-party |
| 2022-02-08 (S12) | Olympus, Storm Point, Kings Canyon | Olympus only for the first regular-queue week, then Storm Point and Kings Canyon added; ranked split 2 on Kings Canyon (April 2022) | 3rd-party |
| S12 (no date) | Olympus | An Olympus map-update article exists under a Defiance slug; contents not retrieved | recall-unverified |
| S13 (no date) | Storm Point | New POIs and IMC Armories; details not retrieved | 3rd-party |
| 2023-10-31 (S19) | Storm Point | "Energized" rework: about 40% of the map adjusted; overall footprint reduced, mainly north and coasts | corroborated ([coverage](https://videogames.si.com/guides/apex-legends-ignite-storm-point-changes)) |
| 2025-11-04 (S27) | Olympus | Rework: four new POIs per EA, updated lore, extra ziplines, Trident barrier removals (details in 6.3.2) | official for the headline ([EA](https://www.ea.com/games/apex-legends/news/amped-game-updates)); 3rd-party for the specifics |
| 2026-04-03 (S28) | Storm Point | Pulled from all rotations for crash issues, then restored (from the maps row's evidence note; no separate rotation row) | corroborated (row label) |
| 2026-08-04 (S30) | World's Edge | Night-time rework: three new POIs (names differ by source), Sorting Factory returns, Big Maude merged with Landslide | (DISPUTED) ([source](https://insider-gaming.com/apex-legends-season-30-marked-update-early-patch-notes-bloodhound-loba-rampart-buffs-worlds-edge-map-changed/)) |
| 2026-11-03 (S31) | All maps | Lighting pass: updated lighting and materials, standardised world lighting, reworked fog, slower auto-exposure adaptation | corroborated |
| 2026-11-03 (S31) | E-District Night | Lighting pass lifting deep shadows, adding localised fixtures and cutting visual noise | corroborated |
| 2026-11-06 to 11-25 (S31) | E-District | Night version reported removed from all rotations and replaced by the day version; an improved Night reportedly returned 2026-11-25. Reason not retrieved | (DISPUTED) |
| 2026-11-03 (S31) | Not stated (map-wide mechanic) | Strongholds added: a structure that airdrops near mid-game alongside Care Packages and Replicators | official ([Cipher patch notes](https://forums.ea.com/blog/apex-legends-game-info-hub-en/apex-legends%e2%84%a2-cipher-patch-notes/13845884)) |
| Announced for S32 (about 2027-02-10, unconfirmed) | Kings Canyon | "Kings Canyon Evolved": new, redesigned and updated POIs. Skull Town and Thunderdome returning is a leak only | 3rd-party; future-dated, not history |

**Two statements that pull against each other.** A `map_changes` row marked UNAVAILABLE says there is no evidence of an official or live World's Edge night version, and that a 2020 leak was debunked by dataminers (only Kings Canyon had night variant files). The Season 30 "night" rework above comes from third-party coverage, and the EA "Marked" patch-notes URL surfaced but was not read. The database cannot say whether the Season 30 description is accurate, so it stays (DISPUTED). Earlier World's Edge versions between S03 and S30 are not enumerated.

### 6.3.2 POI changes

![Point-of-interest changes by map: rows in map_pois.csv.](../figures/F15_map_poi_changes.png)

The 61 POI rows break down by retrieval quality. Of them, 27 are recall-unverified (16 Kings Canyon and 11 World's Edge launch-layout names, "believed present"), 10 are 3rd-party, 10 corroborated, 8 official, 4 (DISPUTED) and 2 UNAVAILABLE. **Most of the visible POI volume in the figure is therefore launch-layout names written from memory, not documented changes.** The counts per map in the figure should not be read as how often each map changed.

| Map | POI rows | What the sourced rows record | Evidence |
|---|---:|---|---|
| Kings Canyon | 22 | Season 2: Shattered Forest removed, Nesting Grounds added. Season 5: Map Room (Crypto takeover). Season 8: Slum Lakes flooded and renamed Spotted Lakes; ship crash site added in the north | official (Season 5, Season 8); 3rd-party (Season 2 POI rows) |
| World's Edge | 19 | Season 4: Capitol City split into Fragment West and East; Planet Harvester added at the centre. Season 30: Sorting Factory returns, Big Maude and Landslide merged, three new POIs with unresolved names (candidates: East Village, Tree Settlement, War Camp, Climatizer) | official (Season 4); (DISPUTED) (Season 30) |
| Olympus (Season 27) | 8 | Somers University added on the map edge, replacing Orbital Cannon; Elysium relocated; Gravity Engine replaces Energy Depot; Hammond Labs loot cooldown 45 s to 90 s; extra ziplines around Bonsai Plaza; a new unnamed camp between Hammond Labs and Somers University; several Trident barriers removed | 3rd-party (Sportskeeda) on every POI row; the matching Bonsai Plaza zipline row in `map_changes` is corroborated by EA |
| Storm Point (Season 19) | 10 | Antenna rebuilt as Wattson's Pylon (a town takeover); ZEUS Station replaces High Point; CETO Station added as a new central hot drop; Devastated Coast and Echo HQ added (details not retrieved); Lightning Rod reduced in size and absorbs Thunderwatch; Forbidden Zone added in the central area with prowlers fully removed | corroborated |
| Broken Moon | 1 | Placeholder "POIs (unenumerated)"; no POI change retrieved | UNAVAILABLE |
| E-District | 1 | Placeholder "POIs (unenumerated)"; no POI change retrieved | UNAVAILABLE |

Two count conflicts are on record. EA's Olympus announcement says four new POIs, but only three named POIs were found (Somers University, Gravity Engine, the unnamed camp). The Season 30 World's Edge POI names differ by outlet.

## 6.4 Rotations

Rotation rows are episodic. The 61 rows break down by playlist as pubs 26, ranked 16, ALGS 14, Mixtape 4 and LTM 1; by label they are 3rd-party 26, UNAVAILABLE 12, official 9, (DISPUTED) 7, corroborated 6 and estimate 1. They do not form a continuous season-by-season record, and nothing in the database gives per-map playtime shares or how long each map stayed live between S12 and S31.

| Period | Pubs or ranked map availability as recorded | Evidence |
|---|---|---|
| 2019-02-04 to 2019-10-01 | Kings Canyon as the only BR map (structural inference from "Season 3: World's Edge only") | 3rd-party |
| 2019-10-01 to 2020-04-07 | World's Edge the only BR map for much of S03-S04, apart from event/LTM appearances and a 2020-03-20 to 03-23 practice weekend. Whether Kings Canyon was in pubs in February 2020 is unresolved | official |
| 2020-04-07 to 2020-11-04 | Permanent World's Edge / Kings Canyon rotation | official |
| 2020-11-04 to 2021-02-02 | Kings Canyon vaulted; World's Edge and Olympus | official |
| S11 launch (2021-11-02) | Reported as Storm Point and World's Edge only (one source) | 3rd-party |
| S12 launch (2022-02-08) | Olympus only for week 1, then Storm Point and Kings Canyon added; exact add date not retrieved | 3rd-party |
| S18 (2023-08-08) | Broken Moon, Kings Canyon, Olympus (World's Edge absent) | 3rd-party |
| S21 (2024-05-07) | Broken Moon, Kings Canyon, World's Edge | 3rd-party |
| S31 (2026-11-03) | Broken Moon, Storm Point, E-District (Night) in both pubs and ranked. A tracker describes a fixed cycle of Broken Moon, Storm Point, E-District, about 1 h 30 min per map in pubs and about 4 h 30 min in ranked. Kings Canyon, World's Edge and Olympus are out of rotation (World's Edge status (DISPUTED), see 6.2) | corroborated (launch pool); 3rd-party (cycle and durations, [tracker](https://metabot.gg/en/apex-legends/map-rotation)) |

Ranked map assignments are retrieved for only part of the early record: World's Edge only for Ranked Series 2 (S03; 3rd-party); Kings Canyon for Series 3 split 2 (3rd-party); S05 split 1 Kings Canyon (official) and split 2 World's Edge (3rd-party); S06 split 1 World's Edge and split 2 Kings Canyon; S07 split 1 Olympus and split 2 World's Edge; S08 split 1 Kings Canyon then Olympus (the S06-S08 rows are official, but the S06 and S07 split-change dates were not retrieved); and S12 split 2 on Kings Canyon (estimate, April 2022). Those rows say nothing about ranked populations, and ranked systems are not comparable across seasons.

**Competitive map pools (ALGS) are a separate concept.** The Year 5 Championship (Sapporo, 2026-01-15 to 01-18) pool is recorded as World's Edge, Storm Point, E-District and Olympus. Olympus replaced Broken Moon, announced 2025-11-23, and pros were reported unhappy (corroborated; independent check CONFIRMED for the replacement). One row records the map count as (DISPUTED), with older sources saying three and newer sources four. The deciding game of that Championship was on Storm Point (3rd-party; independent check PARTIALLY_CONFIRMED). Broken Moon did not feature in the ALGS 2025 season after the PLQ (3rd-party). **No Year 6 map pool and no per-split ALGS map-use history were retrieved** (UNAVAILABLE). The competitive chapter covers the ALGS data in full.

**Not retrieved:** the S31 Split 2 (about 2026-12-15) ranked map rotation (UNAVAILABLE); the S31 Mixtape map rotation (UNAVAILABLE); pubs and ranked map order after the launch cycle (trackers disagree on which map is live, but agree on the three-map pool); and rotation start/end dates before S31 for Broken Moon, Storm Point and Olympus.

## 6.5 Arenas, Control and training maps (not Battle Royale)

These are kept separate because they are modes' cut-out arenas, not BR maps, and many have no verified season.

| Group | Maps in the registry | Season placement | Evidence |
|---|---|---|---|
| Arenas (12 rows) | Party Crasher, Phase Runner, Artillery (Kings Canyon cut), Thermal Station (World's Edge cut), Golden Gardens (Olympus cut) | S09 (Arenas launch rotation) | corroborated ([Dot Esports](https://dotesports.com/apex-legends/news/here-are-all-the-playable-maps-for-apexs-arenas)) |
| | Hillside Outpost (Kings Canyon cut), Dome (World's Edge cut), Oasis (Olympus cut) | S10 | corroborated |
| | Overflow | S10, "season uncertain" | estimate |
| | Encore, Drop Off, Habitat 4 | S11, S11, S12; "season uncertain" | recall-unverified |
| Control (6 rows) | Hammond Labs (Olympus), Barometer (Storm Point) | S12 (Control LTM debut); sources contradict whether two or three-plus maps debuted | 3rd-party |
| | Caustic Treatment (Kings Canyon), Lava Siphon (World's Edge), Production Yard (Broken Moon), Thunderdome | No season retrieved; some listed through collection events or the S31 Mixtape table (single source); the Production Yard row's S31 Mixtape listing sits uneasily with the `game_modes` note that Production Yard left Control in the Feb 2025 patch, and the database does not reconcile them | 3rd-party |
| Training (2 rows) | Firing Range; training area (tutorial) | Firing Range: release season not established; training area: S00 (2019-02-04) | recall-unverified |

The `game_modes` Arenas row also lists a "drill-site" map that has no `maps` row. Arenas as a permanent mode ended on 2023-02-14 (section 6.9). The maps rows say Arenas was revived as an LTM in May 2025 (Overflow, Drop Off, Encore), and that none of the Arenas maps is in the S31 Mixtape per one source.

## 6.6 What the data says about map design and play

Design impact is reported here only where a row states it. Nothing in the database links a map to pick rates, win rates, kill rates, drop distribution or engagement: those fields are not populated for maps. The `gameplay_implication` column is filled for 30 of the 40 map-change rows, but some of those statements are explicitly marked inference by the database's own researchers, and the rest are developer-stated goals or plain descriptions.

| Map and change | What the row says | Who said it / label |
|---|---|---|
| Olympus, S27 | Goal: to ease chokes caused by limited traversal and steep elevation, with updated lore and four new POIs | Developer-stated intent; official ([EA](https://www.ea.com/games/apex-legends/news/amped-game-updates)) |
| Storm Point, S19 | Goal: a smaller map and more active casual play without hurting competitive balance (developer intent per coverage). Footprint reduced mainly north and coasts; no area figure retrieved | Corroborated (coverage of developer intent) |
| Storm Point, ZEUS Station | Symmetrical POI intended to make dropping on the high side more viable | Developer intent per coverage; corroborated |
| Storm Point, Forbidden Zone | Prowlers fully removed to make it a more appealing landing spot | Developer intent per coverage; corroborated |
| S31 Strongholds (map-wide mechanic; the row names no specific map) | Reported rationale from the BR Systems Lead: address recent loot inflation by consolidating mid-game map clutter into one contested spot | 3rd-party, secondhand ([Mixed News](https://mixed-news.com/en/apex-legends-season-31-akimbo-wingman-strongholds-lifeline/)) |
| S31 lighting pass | Intent stated for E-District Night: make night-map fights readable and make silhouettes stand out | Corroborated for the change; the effect on engagements is the database's inference |
| World's Edge, S04 | Central Harvester and split Fragment create a contested centre and fewer single large drops | inference, "not sourced" |
| Kings Canyon, S08 | Explosive holds create destructible terrain; towers add elevated sightlines | inference, "not sourced" |

Stronghold mechanics as retrieved: a single high-tier loot spot, locked until a team captures it by controlling the zone around it; contested progress when multiple teams are in the zone; capture grants a level up; landing crushes players and objects beneath it and drops up to 4 indestructible barriers and 2 Hardlight frames when space allows (3rd-party; the existence and mid-game airdrop timing are official).

What is **not retrieved**: how any map's size, verticality, traversal or POI layout affected fights, drop patterns, rotations or legend selection; map-level pick or win rates; and developer rationale for the World's Edge Season 6 and Season 30 reworks, the Kings Canyon Season 8 overhaul and the Broken Moon and E-District designs. A reader who wants "which map suits which Legend" will not find a sourced answer in this database.

## 6.7 Events

### 6.7.1 Registry and taxonomy

The `events` table holds 51 rows. The analysis registry used for statistics holds 42, with 36 having both a start and end date. The analysis identifies 21 seasons with at least one event, from S01 to S31. Events in the table exclude season launches and season names: correction C030 removed "Overdrive" (Season 29's name, "Overclocked" on EA) and C031 removed the Season 31 launch row. The nine-row difference matches the nine UNAVAILABLE placeholder rows that the analysis excludes (`evidence_quality`: 51 rows, 9 placeholders, 42 assessable); the analysis files do not list them by name. The table does contain placeholder, candidate and duplicate rows kept so gaps stay visible. For example, the Street Fighter 6 crossover and the 3rd Anniversary each appear under two ids.

![Event frequency and classification. Classifications are kept as published at the time; nothing is retro-labelled.](../figures/F04_events.png)

The `official_classification` field is meant to carry the wording used at the time. In practice the note on each row shows where the wording came from: an EA URL slug or page title (strongest), a third-party headline, or a wiki/Fandom category (weakest). The table groups the verbatim labels for readability. The grouping is the database's own and is inference, not an official taxonomy.

| Label as recorded (verbatim family) | Events carrying it | Source of the wording |
|---|---|---|
| "Limited-time event" | Legendary Hunt (S01, 2019) | EA URL slug `legendary-hunt-event-june-2019`; coverage calls it the first limited-time event; "LTE" in a PC Gamer headline; event CORROBORATED, with an independent check UNVERIFIABLE |
| "Collection Event" | Iron Crown (EA slug "iron-crown-collection-event"), Fight or Fright 2019, Lost Treasures, Raise Hell ("Halloween collection event" in the recorded label, EA title "Rev your shells in the Raise Hell Event"), Genesis, Evolution, Awakening, Celestial Sunrise, 4th Anniversary, Imperial Guard, Techno Terror, Temporal Chaos (EA page title), Fight Force (EA title is "Fight Force Event"; "collection event" is in a Sportskeeda URL), 5th Anniversary (GameSpot headline) | Mixed: EA slug or title for Iron Crown and Temporal Chaos; wiki or headline for most others |
| "Milestone Collection Event" | Space Hunt, Galactic Games | The Space Hunt note says the official wording was not visible in the retrieved text, and the label equals the unverified draft label. Treat it as unconfirmed wording; the dates and heirloom for Space Hunt are official |
| "Themed Event" / "Themed event" | Grand Soiree, The Old Ways, Holo-Day Bash 2019 and 2020, Fight or Fright 2020 and 2022, Monsters Within, Post Malone ("Themed Event (crossover)") | Fandom category or draft label |
| "Event" | Winter's Haunt (EA title "Face the Frost in the Winter's Haunt Event"), Haute Shot, Merry Mayhem, Winter Wipeout; "Event (+ midseason patch)" for Aftershock; "Event / LTM return" for Winter Express 2026 | EA titles or the recorded label |
| "Anniversary event" | 6th (EA title "Celebrate 6 Years of Apex"), 7th (EA slug `7-year-anniversary`; the name "Seven Legendary Years" is unconfirmed), 3rd; the 2nd (2021) is unconfirmed | EA title or slug for the 6th and 7th; label unverified for the 2nd and 3rd |
| "Crossover event" | Apex Legends VS Street Fighter 6; Final Fantasy VII event ("unverified label") | Recorded label |
| "Store sale" | End of Year Sale 2023; Fight or Fright Sale 2025 | Not events in the collection sense; kept so sales are not mistaken for events |
| "Mid-season update event" / "Season event / progression event (UNVERIFIED wording)" | Future Icons (S25 midseason); Death By Design (49 days, S25) | Summary wording; the independent check found nothing for Death By Design |
| "unknown (wiki major event)" / "Major event (wiki)" / "unknown (listed as Season 2 event on wiki)" | Void Mercenaries, Beast Mode, Wild Iron; Voidwalker | Names come from an unverified draft catalog or a wiki list; no retrieved source for the first three |
| No label | Candidate rows (Holo-Day Bash 2021/22, Fight or Fright 2023, Halloween 2026) | Existence unverified |

By evidence label the 51 event rows are 3rd-party 18, corroborated 9, official 9, UNAVAILABLE 9, recall-unverified 5 and (DISPUTED) 1. The data does not show a single classification scheme: the word "Event" appears on its own only in recent seasons, and "Collection Event" is the most common formal label. A Fandom-based label is not evidence that EA used the word.

### 6.7.2 Evolution of event formats (as the rows record it)

The rows support a descriptive sequence, not a causal account. Each item below is what a row says. The reading that the format "evolved" is the database's descriptive grouping (inference).

1. **2019 (S01-S03): the template.** Legendary Hunt (2019-06-04 to 06-18, corroborated) is described as the first limited-time event, with event-exclusive challenge loot and a closed Apex Elite Queue for top-5 squad finishers that ran past the event end (3rd-party). Its Season 1 Battle Pass reward ("Honored Prey" R-301 skin) came with the Season 1 Battle Pass (official). Iron Crown (2019-08-13 to 08-27; the month is confirmed by the EA slug, the exact dates were not directly retrieved) is recorded as the first Collection Event and first heirloom (Bloodhound), with 24 collection items from 700-Apex-Coin packs (about $7 each, 3rd-party; the registry's own calculation of 24 x 700 = 16,800 coins is a consistency check, not a sourced total). Headlines emphasised its price and monetisation (3rd-party headlines only; the EA forum thread's content was not read).
2. **2019-2020: themed events with LTMs and map takeovers.** Grand Soiree (2020-01-14 to 01-28) carried the Gold Rush Duos LTM (2020-01-14 to 01-16). The Old Ways (2020-04-07 to 04-21) coincides with the permanent World's Edge / Kings Canyon rotation and Duos becoming permanent (official, map_changes). Lost Treasures (2020-06-23 to 07-07) carried the Crypto Map Room takeover on Kings Canyon (official) and a Mirage heirloom (3rd-party).
3. **2021-2023: heirloom collection events.** Genesis (Revenant), Evolution (Rampart), Awakening (Valkyrie) and Imperial Guard (Wraith) are recorded with heirloom sets (3rd-party, wiki). Monsters Within (2021-10-12 to 11-02) is recorded as having no heirloom but 40 event-exclusive items, including four new Legendary skins (corroborated). Celestial Sunrise (2023-01-24 to 02-07) is recorded as using a Peacekeeper skin set as its full-collection reward in place of a Mythic or heirloom. One outlet reported the full-collection cost at about USD 170 and another a USD 160 skin, so the price is unresolved (the reward row is (DISPUTED); the event row itself is 3rd-party); a GameSpot headline says "Players Are Furious" (headline only).
4. **2024: universal and Mythic rewards.** Space Hunt (2024-09-17 to 10-08) introduced a universal (non-Legend-specific) Mythic melee heirloom, Serpent's Sting (official), and the Knockout LTM. Temporal Chaos carried a Bangalore heirloom and 24 items purchasable with Apex Coins or Crafting Metals (official). Winter's Haunt carried a Bloodhound heirloom and the Winter Express LTM, with a 150 Heirloom Shard milestone (official). Techno Terror offered a Mythic Pathfinder Prestige skin as its final reward (3rd-party).
5. **2025: free-reward and Prestige-skin variants, event-branded midseason updates.** The 6th Anniversary (event row corroborated) offered 36 items at Legendary or above with a Mythic R-301 skin (both official) and free daily-challenge rewards (3rd-party). Fight Force's top reward is a Prestige skin for unlocking all items (official), and Raise Hell's is a Prestige skin as well (official). Galactic Games added a second universal melee heirloom (Grand Slam Bat; official) and, per a headline-level source, new movement abilities including wall running during the event (3rd-party). Future Icons is recorded as an S25 midseason update event and Haute Shot as a following S25 event; they carried Arenas: Duels LTMs (3rd-party). The Street Fighter 6 crossover (2025-09-22 to 10-13) is recorded with 8 Iconic skins and an Olympus Remix map (3rd-party; both details sit on the (DISPUTED) row, the Olympus Remix on a Gfinity headline only). The registry holds this event twice, and the (DISPUTED) row exists because a search summary printed the year 2026. The 2025 reading rests on ordering inference.
6. **Late 2025-2026: a free-to-all event, a community tracker and an all-Legends ability.** Merry Mayhem (2025-12-16 to 2026-01-06) is recorded as free for all players, with a Winter Olympus Wildcard mode and three new Wild Cards (official dates; "free" is one outlet, 3rd-party). The 7th Anniversary (2026-02-10 to 03-10) lets up to four Legends be unlocked permanently through a community-made reward tracker (corroborated; the named Legends come from one outlet). Aftershock (2026-03-31 to 04-21) is recorded as granting all Legends a new ability, with a Hemlok Breach elite weapon and a Fuse Prestige skin (official dates; the gameplay and reward details are 3rd-party). Winter Express returned 2026-12-08 to 2027-01-05 (corroborated, with the end date still in the future at the as-of date).

**Limits of the reward rows.** By the `acquisition` field the 62 reward rows are 13 pack, 10 free, 9 other, 5 paid, 5 craft, 5 prize-track and 15 blank (UNAVAILABLE placeholders for events without retrieved rewards). The reward table therefore cannot support a statement of the share of events that were free, paid or craftable. Pricing rows are sparse: the only crafting-cost row marked official is the standard cost list (common 30, rare 60, epic 400, legendary 1,200 Crafting Metals; EA help centre). A third-party guide's higher event-item costs conflict with it and are (DISPUTED). The only retrieved universal-heirloom total (29,500 Apex Coins) belongs to the older Shadow Society event and is not a modern figure.

### 6.7.3 Event-linked LTMs and gameplay changes

`event_gameplay_changes` holds 37 rows. Seventeen are UNAVAILABLE placeholders and 20 carry content, with 5 official, 1 corroborated and 14 3rd-party. The retrieved content is mostly LTMs attached to events:

| Event | Linked mode or change | Evidence |
|---|---|---|
| Legendary Hunt (S01) | Apex Elite Queue (closed queue for top-5 finishers) | 3rd-party |
| Iron Crown (S02) | Solos LTM | 3rd-party |
| Monsters Within (S10) | Shadow Royale; Encore Arenas map | 3rd-party |
| Celestial Sunrise (S15) | Hardcore LTM announced alongside (rules unspecified) | 3rd-party |
| Space Hunt (S22) | Knockout: 60 players, 20 squads, squads capture zones and collect Evo for points; the five lowest-scoring squads are eliminated after each round; universal heirloom with an in-match kill counter (max 5) | corroborated; 3rd-party |
| Temporal Chaos (S22) | Straight Shot Revival; an Akimbo TDM variant | official |
| Winter's Haunt (S23) | Winter Express returns | official |
| Raise Hell (S26) | Wildcard Trios | official |
| Other 2024-2026 events | Trick & Treat Trios Revival (Techno Terror); Mythic Mayhem Royale (6th Anniversary); EPG Extreme (Fight Force); Arenas: Duels; wall-running movement (Galactic Games); Winter Olympus Wildcard (Merry Mayhem); all-Legends ability (Aftershock) | 3rd-party |

Events are the first appearance of several LTMs in the registry. That is a fact about where the rows place them, not a statement about why events exist.

## 6.8 Event durations

![Event duration comparison: only events with documented start and end dates.](../figures/F05_event_durations.png)

The analysis computes duration as end date minus start date for the 36 events with both dates: mean 19.6 days (bootstrap 95% interval 17.5 to 22.0), median 21, minimum 14, maximum 49, standard deviation 6.9. The distribution is highly clustered: 15 events at 14 days, 15 at 21, 4 at 28, one at 20 and one at 49.

Four caveats apply and the headline figures should be read with them.

- **The 36 rows are not 36 clean events.** They include two store sales (End of Year Sale 2023; Fight or Fright Sale 2025), the Street Fighter 6 crossover counted twice (two rows with identical dates, one (DISPUTED)), and Holo-Day Bash 2019, whose 28-day window rests on dates "from memory only" (recall-unverified). Removing those four rows gives n=32, mean 19.2, median 21, with the same range (the chapter's own calculation from the rows).
- **Some windows are weakly supported.** Winter's Haunt and Techno Terror carry end dates in the table, but their evidence notes say the exact start/end or end date was not confirmed or was unavailable. Death By Design (49 days, 2025-05-06 to 06-24) has unverified wording, and the independent check found nothing. Winter Express 2026 ends in the future (2027-01-05), so its 28 days is a scheduled window.
- **Fifteen event rows (51 minus 36) have no start/end pair:** among them Temporal Chaos, Void Mercenaries, Beast Mode, Wild Iron, the 5th Anniversary, the 2nd and 3rd Anniversaries, Fight or Fright 2020 and 2022, Holo-Day Bash 2020 and Halloween 2026 (leak only), plus candidate rows. Events recorded for S06-S08, S11-S12 and S14 have no dates, and 2022 has a single dated event, so those years are under-represented.
- **Event windows are not engagement windows.** The data records when something was announced to run, not how many people played it.

Descriptively, and only for the 32 events that have documented windows after the four removals above, the 15 dated events from 2019 to 2023 are mostly 14-day windows (13 of 15, the other two being 21 days), while the 17 dated events from 2024 to 2026 are mostly 21-day windows (12 of 17, with one 14-day, one 20-day, two 28-day and one 49-day window). This is the chapter's own tabulation of the documented windows (inference). It may reflect real scheduling, retrieval bias or the different quality of sources, and the data cannot separate these. It is not evidence that longer windows changed anything.

Event counts per season in the analysis (S26 has six, S03, S19, S22, S24 and S25 have three each) reflect the research run's retrieval, and S26's six include a store sale, a recall-unverified name and the Street Fighter 6 crossover counted twice. They should not be read as event cadence.

## 6.9 Game modes

### 6.9.1 Registry and timeline

![Game-mode introduction and removal timeline: modes with documented introduction and removal or continuing status.](../figures/F06_game_mode_timeline.png)

The `game_modes` table has 36 rows: 18 LTM, 8 permanent, 5 returning, 4 discontinued and 1 with no status. By label they are 3rd-party 20, UNAVAILABLE 5, corroborated 4, recall-unverified 3, official 3 and (DISPUTED) 1. The analysis registry counts 31 modes (8 permanent, 16 LTM, 2 discontinued, 5 returning), excluding the 5 UNAVAILABLE rows. **No mode has a populated popularity or engagement note** (all 30 notes read UNAVAILABLE), and only 4 modes carry any developer rationale at all (Arenas, Mixtape, Control, Team Deathmatch). Seven rows in `game_mode_changes` exist. Four are recall-unverified or inference, three are UNAVAILABLE, none has a source URL, and **all seven record the developer rationale as UNAVAILABLE**.

### 6.9.2 Core and playlist modes

| Mode | Introduction and removal as recorded | Rules as recorded | Evidence and caveats |
|---|---|---|---|
| Battle Royale Trios | 2019-02-04 (S00), still permanent | 3 per squad; 60 players, 20 squads (lobby size from memory) | recall-unverified |
| Duos | Date not retrieved; became permanent 2020-04-07 per the Old Ways map-change row | 2 per squad | official for "became permanent" (map_changes); the mode row is 3rd-party; change row on Duos/Solos moves is UNAVAILABLE |
| Solos | 2019-08-13 (S02), Iron Crown LTM | Individual play | 3rd-party; independent check NOT_CHECKED |
| Ranked Leagues (BR) | 2019-07-02 (S02) | Rules vary by season (see the ranked chapter); from S31, matches with Diamond+ players run a Legend ban phase and Drop Zone deployment, and a 2-ban count is third-party and unconfirmed by EA; Split 2 began 2026-12-16 per the row's note (elsewhere in the database the reset is given as about 2026-12-15, unverified) | official (EA help page). Correction C020 fixed an erroneous 2026-11-03 intro date |
| Arenas | 2021-05-04 (S09) to 2023-02-14 (S16 launch) | 3v3 round-based | corroborated; independent check PARTIALLY_CONFIRMED (the S09 launch was confirmed only at month level) |
| Team Deathmatch | 2023-02-14 (S16); a 3-week standalone run, then Mixtape | Not retrieved in detail | corroborated; independent check CONFIRMED |
| Mixtape | 2023-03-07 (S16) | Rotating playlist cycling Control, Gun Run and TDM; no ranked mode at launch | 3rd-party. The separate change row for Mixtape says the intro season was not recalled with confidence |
| Control | 2022-02-08 (S12) as an LTM, later a Mixtape member | The row's note calls it a 9v9 respawn mode | official; independent check CONFIRMED. Maps changed in the Feb 2025 midseason patch (Lava Siphon and Caustic Treatment in; Hammond Labs and Production Yard out). The row's `status` field says LTM while its rules note places it in the Mixtape rotation, and the database does not reconcile the two |
| Gun Run | Intro date not retrieved | Kill-based weapon progression; Feb 2025 patch changed its maps (The Core, Estates and Wattson's Pylon removed) | 3rd-party |
| Wildcard | 2025-08-05 (S26) | Auto-looting, reduced loot pool, about 15-minute matches, no RP or stat impact | official ([EA](https://www.ea.com/en/games/apex-legends/apex-legends/news/game-update-wildcard)). The `rules_summary` field still carries the boilerplate "Catalog-draft LTM name; existence and rules not verified"; this chapter uses the evidence note instead |
| Training / Firing Range | 2019-02-04 (S00) | Solo practice area with target dummies, weapon swapping and Legend tryouts | recall-unverified; non-competitive |

### 6.9.3 Limited-time and event modes

| Mode | What the registry holds | Evidence |
|---|---|---|
| Shadowfall | 2019-10-15 (S03), Fight or Fright 2019 | corroborated |
| Gold Rush Duos | 2020-01-14 to 01-16 (Grand Soiree) | 3rd-party |
| Shadow Royale | The row's intro date (2021-10-12) is the Monsters Within event start, not the mode's. The independent check says the mode first appeared in 2020 and the 2021 run was 2021-10-26 to 11-02 | (DISPUTED); independent check CONTRADICTED |
| Straight Shot | S20-linked ("faster BR LTM tied to Breakout"); a Revival version appears at S22 via Temporal Chaos | corroborated; official for the S22 Revival |
| Knockout | 2024-09-17 to 10-08, the Space Hunt window; no Knockout-only dates found | 3rd-party; independent check PARTIALLY_CONFIRMED |
| Bot Royale | Named in an S22 season-context row (official); XP cap removed in S28 | 3rd-party (mode row) |
| Launch Royale | S23 throwback LTM (From the Rift) | 3rd-party |
| EPG Extreme | 2025-04-15 to 04-28 (wiki), inside Fight Force | 3rd-party |
| Arenas: Duels | 1v1 LTM from 2025-06-24 (Future Icons); "with abilities" 2025-07-15 to 08-05 (Haute Shot) | 3rd-party |
| Arenas (LTM return) | 2025-05-06 to 05-19 (a 13-day window); the S25 season id is inferred | 3rd-party |
| Winter Express | Returned with Winter's Haunt (official), again 2026-12-08 to 2027-01-05; three squads, train control (lobby of 9) | official; 3rd-party for the rules |
| Name and one-line wiki description only | Lockdown, Armed and Dangerous, Flashpoint, Three Strikes, Hardcore Royale, Deja Loot (listed twice under two ids, one recall-unverified) | 3rd-party or recall-unverified; the rows themselves say existence and rules were not verified, and dates and maps were not retrieved |
| Searched, not found | Bounty Hunt, "Wild Frontier" LTM, Diamond Goliath Match (named in one hotfix list), the 2026 Arenas status and a developer rationale for the 2025-2026 Control/Mixtape changes | UNAVAILABLE |

### 6.9.4 Developer rationale: what is on record

Only four modes have anything labelled as rationale, and all of it is secondhand or thin.

- **Arenas.** The design director was reportedly quoted as saying Arenas was not achieving its goal as a place to practise the combat loop with less pressure than BR, and that Season 16 was refocused on evolving core gameplay. The primary quote was not retrieved. Developers were quoted on a return only as "We're looking at it" (3rd-party, [Charlie Intel](https://charlieintel.com/will-arenas-return-to-apex-legends/228801); [PCGamesN](https://www.pcgamesn.com/apex-legends/season-16-tdm-arenas) also covers the sunset).
- **Team Deathmatch and Mixtape.** TDM is recorded as the replacement for Arenas as a combat-practice mode, and Mixtape as introduced alongside the Arenas sunset with Respawn saying it was refocusing S16 on core gameplay (3rd-party).
- **Control.** Respawn disabled it once for spawn issues and later restored it, then it was removed from matchmaking after the Warriors Collection event (GamesRadar noted puzzlement). No rationale for the 2025 and 2026 changes was retrieved (3rd-party; the `mixtape-removal-rationale-2026` row is UNAVAILABLE).
- **Everything else** (Duos and Solos movement between LTM and regular status, Wildcard's introduction, event LTM choices, Ranked Arenas' removal, Arenas' move from permanent to rotating) has no developer statement. Direction-of-change entries for Arenas and Ranked Arenas are inference.

### 6.9.5 Longevity figures and why they are weak

The analysis computed longevity for 11 modes: mean 1,304 days, median 1,382, range 2 to 2,874 days, bootstrap 95% interval for the mean 675 to 1,964. These numbers are not a lifespan statistic. Permanent and returning modes are measured to the as-of date 2026-12-18, so they are right-censored. LTM windows are mostly event windows. Knockout's 21 days is the Space Hunt event window, and Shadow Royale's 1,893 days comes from a contradicted intro date, so it is wrong. The dated rows include Arenas 651 days (2021-05-04 to 2023-02-14), Mixtape 1,382 and Team Deathmatch 1,403 days to the as-of date, Wildcard 500 days, Gold Rush Duos 2 days and the Arenas LTM return 13 days; the remaining three (Battle Royale Trios, Ranked Leagues and Training / Firing Range, 2,726 to 2,874 days) are also measured to the as-of date. Use the figures to see what is documented, not to rank modes. They say nothing about popularity.

## 6.10 Evidence gaps and open questions

| Area | Status in the database |
|---|---|
| Per-map pick, win, drop or engagement data | Not retrieved; nothing is source-backed |
| Developer rationale for map reworks (World's Edge S06 and S30, Kings Canyon S08, Broken Moon, E-District design) | Not retrieved, except the stated goals listed in 6.6 |
| World's Edge between S03 and S30 | Versions not enumerated; Season 30 rework (DISPUTED) |
| Kings Canyon post-launch version count | Not established |
| Broken Moon and E-District POI changes | Placeholder rows only (UNAVAILABLE) |
| Rotation history S12-S31 | Episodic (S12, S18, S19, S21, S31 only); Split 2 and Mixtape rotations UNAVAILABLE |
| ALGS map-use history and the Year 6 pool | UNAVAILABLE |
| Exact start/end dates for undated events (S06, S07, S08, S12, S14, S20 and others) and the draft-only events | Not retrieved; draft dates not promoted |
| Event participation, reception beyond headlines, event effect on engagement | Not available; no engagement claim is made |
| Mode popularity, per-mode developer rationale, Mixtape S31 contents, Duos/Solos availability timeline | UNAVAILABLE or not retrieved |
| Pre-S32 status of Kings Canyon Evolved, Kings Canyon's S31 rotation and S32 date | Announced or leaked only (future-dated) |

## 6.11 Where to find the tables

The full season reference table is in Appendix A, the coverage matrix in Appendix E, evidence quality by dataset in Appendix F, the verification ledger summary in Appendix G, the corrections (C020-C023, C030-C033, C090 are the ones touching modes and events) in Appendix H, and the adversarial review items (AF-18, AF-20 to AF-27, AF-35, M16 and M17) in Appendix I. Chapter 2 gives season dates; the ranked and competitive chapters cover the ranked rules and ALGS data referred to above.

# 7. Ranked, Matchmaking, Core Gameplay and Technical Evolution

This chapter covers the ranked ruleset history, rank-distribution observations, matchmaking changes, core gameplay and movement systems, and the technical record (tick rate, netcode, crossplay, platforms, anti-cheat). It draws on five datasets (`ranked_rules`, `ranked_distribution`, `matchmaking_changes`, `gameplay_changes`, `technical_changes`) and on the ranked-type rows of the `patches` registry. Armor, healing and TTK are treated in full in Chapter 5 (5.6 and 5.7), and are summarised here only so that the system-by-system view is complete. Appendices E (coverage) and F (evidence quality) hold the coverage and evidence tables.

Five limits apply throughout:

- **Ranked systems are not comparable across seasons.** The data shows RP, then LP, then RP again, plus an announced S32 redesign, with different tiers, entry costs and reset rules. Any number from one season says nothing about another.
- **Rank-distribution rows are tracker snapshots, not the player base.** No row that holds a retrieved value has an official source (the two EA-sourced rows are UNAVAILABLE, 7.3). Several are DISPUTED or implausible (7.3).
- **No effect claims.** The analysis found zero eligible pre/post pairs for balance changes and popularity. Where this chapter reports an effect of a ranked or matchmaking change, it is only because a source states it, and it is labelled as that source's statement.
- **"Official" means a search result pointed to an official EA page whose summary stated the fact.** Page bodies were usually not read (Chapter 1). Most Season 31 ranked detail is therefore snippet-level.
- **Rows with no source are not used.** Six `technical_changes`, six `ranked_distribution`, six `gameplay_changes`, three `ranked_rules` and one `matchmaking_changes` row are RECALL_UNVERIFIED. Their values are not used as evidence. A few are mentioned below only to show that a recalled claim was contradicted by a later row, or to mark a conflict.

## 7.1 Evidence base

| Dataset | Rows | Official | Corroborated | 3rd-party | DISPUTED | Other |
|---|---:|---:|---:|---:|---:|---|
| `ranked_rules` | 52 | 14 | 6 | 12 | 4 | 3 recall-unverified, 13 UNAVAILABLE |
| `ranked_distribution` | 36 | 0 | 0 | 15 | 6 | 1 calculated, 6 recall-unverified, 8 UNAVAILABLE |
| `matchmaking_changes` | 20 | 8 | 3 | 2 | 1 | 1 recall-unverified, 5 UNAVAILABLE |
| `gameplay_changes` | 145 | 41 | 14 | 37 | 10 | 2 inference, 1 calculated, 6 recall-unverified, 34 UNAVAILABLE |
| `technical_changes` | 63 | 11 | 10 | 14 | 4 | 1 estimate, 1 calculated, 6 recall-unverified, 16 UNAVAILABLE |

UNAVAILABLE rows are kept as visible gaps. They are not evidence that nothing happened. Most of them record that the shared search budget ran out before a topic was reached (Chapter 1).

## 7.2 Ranked rulesets by season

### 7.2.1 History, S02 to S20

Where a ranked row carries no date (S12, S13 and S17), the date shown is the season start from the seasons dataset, not a date stated for the rule change.

| Season / date | Documented rule or change | Evidence |
|---|---|---|
| S02, 2019-07-02 | Ranked Leagues Series 1 launched with six tiers (Bronze, Silver, Gold, Platinum, Diamond, Apex Predator), entry costs 0/1/2/3/4/5 RP, level 10+ required; a squad was matched to its highest-ranked member and each member paid their own cost (patch registry, which warns that one source example mislabels a Platinum or Diamond cost, so per-tier figures are cautious). Whether a Rookie tier existed is not confirmed. Scoring is unresolved: `ranked_rules` has none, and the registry summary gives a 5-kill/assist cap with placement multiplier that `ranked_rules` attributes to Series 2 | official ([EA](https://www.ea.com/en-au/news/ranked-leagues-mode-details)) |
| S03, 2019-10-01 | Series 2: entry costs 0/12/24/36/48/60 RP (each paid tier 12 times its Series 1 cost, arithmetic from the two rows); assists added (damage within 5 s before a knockdown); kills plus assists capped at 5 per match with a placement multiplier; point values scaled up. EA's stated reason, per a summary, was flexibility between 1 RP and 2 RP steps. The registry notes community criticism of the RP economy | official ([EA](https://www.ea.com/en-au/games/apex-legends/news/ranked-league-series-2)); the "all points multiplied by ten" detail is unresolved against the cost figures |
| S04 to S05 | Split 2 moved to Kings Canyon from 2020-03-24 (S04) and to World's Edge from 2020-06-23 (S05), each with a soft reset. Rules pages for Series 3 and 4 exist only as URL leads | 3rd-party (dates); rules UNAVAILABLE |
| S06 to S08 | S06: "series" wording retired for "season", split 1 World's Edge, split 2 Kings Canyon; EA targeted matchmaking disparity (a Platinum-lobby example is named, the figure is not recorded). S07: split 1 Olympus, split 2 World's Edge. S08: placement RP starts at 13 teams left (was 10) and the kill/assist count for RP rose to 6; split 1 Kings Canyon until 23 March, then Olympus | official (patch registry; page text not seen) |
| S09 to S10 | S09 "Legacy ranked" is a URL lead only; there is no S10 ranked row | UNAVAILABLE |
| S11, 2021-11-02 | Escape overhaul: kill RP depends on the rank gap between killer and victim; kill points reworked and uncapped; no extra penalty for dying to a lower rank; placement points unchanged; no demotion added; Ranked Arenas also split in two (pre-launch coverage; exact RP numbers not retrieved). A forum recollection claims a 175 RP kill cap in S11, and the S12 row calls 175 the "previous" cap, which conflicts with "uncapped" | corroborated (patch registry); the 175 claim is 3rd-party and unverified |
| S12, 2022-02-08 | Max kill/assist RP per match cut from 175 to 125 (a verifier correction replaced "roughly halved" for the mid-game per-kill bonus, which went about 12 to 11). Placement RP raised for top squads: 1st 125 (was 100), 2nd 95 (was 60) confirmed; 3rd 70 and per-kill/assist bonuses (+15 for 1st down to +1 for 10th) not verified. Split 1 on Olympus, split 2 on Kings Canyon | corroborated; map split confirmed |
| S13, 2022-05-10 | Kill RP cap removed; per-kill value decays (about 100% for the first three, 80% for the next three, 20% after, per the verifier); less kill RP when finishing worse than 10th. EA's page lists a 30% to 200% modifier list whose basis (placement or tier) is unclear. A division-based entry cost (Bronze IV 15 RP, Master 75 RP) appears in one row with its season unresolved (S12 to S16 suspected, unconfirmed) | official (cap removal, decaying kill value and reduced kill RP outside the top 10 confirmed by the verifier; the backlash remark is unverified); entry cost 3rd-party |
| S17, 2023-05-09 | One season-long ladder: LP replaced RP, no splits, ranks reset each season, hidden-MMR matchmaking (confirmed). Reset to Rookie, provisional matches and a roughly 90-day length were not verified. A separate row gives a flat entry cost at all tiers and a partial placement table (10th +20, 9th +25, 8th +40, 7th +60, 6th +80, 5th +100) in "RP", with its season taken from recall, so it fits the LP description poorly | 3rd-party (LP system); official-labelled placement row, season uncertain ([EA](https://www.ea.com/tr/games/apex-legends/apex-legends/news/arsenal-ranked-update)) |
| S19, 2023-10-31 | Promotional Trials: at the top of a rank band a player has 5 games to complete one of 3 trials (5-game window confirmed; the count of 3 trials, the 12,999 LP cap and LP-loss rules not verified); no mid-season reset not verified. The secondary condition was later eased for Platinum and below (one article, date inferred) | corroborated; easing 3rd-party |
| S20, 2024-02-13 | RP replaced LP; provisional matches and trials removed; everyone reset to 1 RP; splits returned. The split-reset size is reported as about 6 tiers by one source and 6 divisions by another. Ranked unlock level 20 confirmed. One table gives RP per kill by placement from 10 (20th to 11th) to 26 (1st), with 2nd at 22 | corroborated; the per-kill table is 3rd-party |

### 7.2.2 Modern era, S26 to S32

| Season / date | Documented rule or change | Evidence |
|---|---|---|
| S26, 2025-08-05 | Drop ship removed from Ranked; squads start in assigned Drop Zones; ranked auras added (confirmed). "RP tweaked for placement" was not explicitly found. A Challenger Bonus (extra KP for beating higher tiers) is described as +15% for one tier up to +50% for 4+ tiers, from a leak article; only the concept is official. The row is dated 08-06, one day after the season start, likely off by one | corroborated; percentages 3rd-party |
| S26 | An EA post says S26 tuning raised the effort needed for higher tiers, giving lower Diamond and Master populations (Masters about one third of S25, per the verifier). No figures retrieved | official ([EA forum](https://forums.ea.com/blog/apex-legends-game-info-hub-en/ranked-matchmaking-test---season-26/12817823)) |
| S29, 2026-06-30 | Diamond, Master and Predator could not form premades from 2026-06-30 to about 2026-07-13, or until enough data was gathered (announced 2026-06-08; originally planned for 9 to 23 June; test only). A separate 1-Tier Premade Restriction test also ran. An earlier recalled row calling this permanent is contradicted | corroborated ([allthings.how](https://allthings.how/apex-legends-diamond-solo-queue-only-ranked-test-explained/)) |
| S31, 2026-11-03 | Cipher launched; its notes include a Ranked section (see below). Patch number 3.23 / 1.000.138 and the "scoring adjustments" wording were not verified | official ([EA](https://www.ea.com/games/apex-legends/news/cipher-patch-notes)) |
| S32, announced 2026-10-20 | **Announced only, and EA says the roadmap "may change".** Tiers Iron, Bronze, Silver, Gold, Platinum, Emerald, Diamond, Master, Grandmaster; Apex Predator becomes a season-end badge for the top 750 Grandmasters; Diamond+ move to a Pro-Am League (placement weighted above kills) and Iron to Emerald to an Open League; weekly Ladders removed; matches begin from the Dropship (which would reverse the S26 removal if implemented; the verifier did not check this item, and the comparison is inference); team kill RP planned. The verifier confirmed the new tiers and the two leagues. It reported that the Pro-Am threshold (Emerald vs Diamond) is read differently by sources, and that the top-750 and ladder removal were not verified. Exact RP values unconfirmed | official, status announced ([EA roadmap](https://www.ea.com/games/apex-legends/news/ranked-roadmap-31-32)) |

### 7.2.3 Entry costs

| Era | Entry cost (RP) | Evidence |
|---|---|---|
| S02 Series 1 | Bronze 0, Silver 1, Gold 2, Platinum 3, Diamond 4, Predator 5 | official |
| S03 Series 2 | 0, 12, 24, 36, 48, 60 | official |
| Undated division era | Bronze IV 15, Master 75 | 3rd-party, season unresolved |
| S17 | Flat, the same at all tiers | official-labelled, season uncertain |
| Current base table (EA Help page, undated; S31 assumed) | Rookie 0, Bronze 10, Silver 20, Gold 38, Platinum 48, Diamond 65, Master/Predator 90; a second site lists the same values | official ([EA Help](https://help.ea.com/en/articles/apex-legends/ranked/)) |
| S31 adjustment | Cost varies when a squad's tier is far from the lobby median, shown before the match. A squad 2+ tiers above the lobby plays a "Goliath match" at higher cost (example 9 RP); a squad 2+ tiers below plays a "Challenger" match at lower cost (example 7 RP) | official concept; the examples come from the verifier's reading of EA's roadmap and the Gold-to-Diamond range is unverified; no formula retrieved |

One early-era row pairs two EA series posts with different costs (Silver 1 RP versus Silver 12 RP). It is marked DISPUTED, but the notes say they are probably different series, which matches the S02/S03 rows above.

### 7.2.4 Season 31 ranked rules

| Item | What the rows say | Evidence |
|---|---|---|
| Legend bans | A pre-match Banning Phase in Diamond+ Ranked; each player picks one Legend; EA says it wants to avoid a "ban meta". The ban and Drop Zone deployment apply to any match containing a Diamond+ player, so lower-tier members of mixed lobbies are affected | official ([EA](https://www.ea.com/games/apex-legends/news/cipher-patch-notes)); mixed-lobby scope 3rd-party |
| Ban selection | Sources conflicted (roadmap coverage: random to prevent a ban meta; GameRiv: vote-weighted). The verifier reports votes feed a random draw weighted by vote share. EA's exact wording was not seen | DISPUTED |
| Ban count | Two per match, one request per player, at least 4 candidates; seen only in pley.gg. EA's text does not state it in the retrieved material, and a `gameplay_changes` row on the same count is marked DISPUTED | 3rd-party, single source; DISPUTED in `gameplay_changes` |
| Kill/assist RP | Value scales with final placement; after more than 8 kills each kill, assist or participation is halved (a soft cap; no hard cap value retrieved) | official ([EA Help](https://help.ea.com/en/articles/apex-legends/ranked/)), undated page |
| Placement RP table | Searched twice, not retrieved | UNAVAILABLE |
| Demotion | From Silver upward, falling below a rank's RP floor can demote; Rookie and Bronze cannot demote | 3rd-party (metabot) |
| Tiers | Eight: Rookie, Bronze, Silver, Gold, Platinum, Diamond, Master, Apex Predator, inferred from a distribution table; EA's roadmap places Iron, Emerald and Grandmaster in S32 | 3rd-party (inferred) |
| Access | Level 20 required; "Road to Ranked" challenges removed. The level figure is a single-source claim, though a gameplay row labelled official also lists it, and S20 level-20 unlock was independently confirmed | 3rd-party / conflicting labels |
| Split 2 | Reset table not retrieved. The reset date is DISPUTED: a ranked-rules row and a tracker say 2026-12-15; an EA Game Info Hub post dated 12/16/2026 says Split 2 and a new Battle Pass started 16 December and that ranked matchmaking was briefly unavailable around the update, fixed (the verifier noted the 12/16 may be the post's title date). A third-party blog dates the update 12/15 | DISPUTED; the EA post is official |
| Ranked maps (Split 2) | No source-backed value; the one row is RECALL_UNVERIFIED | UNAVAILABLE |

The reasons EA gave for the S31 design appear in 7.5 (developer rationale).

### 7.2.5 Behavioural effects, as sources state them

| Statement | Evidence |
|---|---|
| EA says S26 tuning lowered Diamond and Master populations (7.2, S26) | official; verifier confirmed |
| EA's 2026-09-30 test results say ranked play dropped among players who play ranked socially and called that the part it could not accept | official, summary only |
| The registry notes that Series 1 was followed by community criticism of the RP economy and by the Series 2 cost increase; no causal link is stated | official-labelled registry row |
| One outlet described S13 as punishing for teams that undervalued placement, with backlash. The verifier found the remark in S12 context, so its attribution to S13 is unverified | 3rd-party, unverified |

No source-backed measurement of how legend bans, entry-cost adjustment or Promotional Trials changed queue times, retention or pick rates was retrieved.

### 7.2.6 Not retrieved

Series 3 and 4 and S06 to S09 rule text; the S10 ranked record; S14 to S16, S18, S21 to S25 and S27 to S30 ranked rule changes (apart from the tests above); the S31 placement table; the Split 2 reset table; every per-split entry cost, KP cap and demotion rule for S12 to S30 beyond the rows above.

## 7.3 Rank-distribution observations

No distribution row has an official source. The only official rows (an EA mid-season S26 percentage chart and per-day S25 charts) are UNAVAILABLE because only one line (Diamond III 0.9%) was visible and no chart data was retrieved.

| Tier | S31 Split 1, Apex Legends Status via timesaver.gg, 2026-12-09 (~760,000 ranked players) | S27, Esports Tales, December 2025 (population not stated) |
|---|---:|---:|
| Rookie | 1.62% | 1.43% |
| Bronze | 10.33% | 8.02% |
| Silver | 13.38% | 15.75% |
| Gold | 20.84% | 24.12% |
| Platinum | 27.21% | 40.29% (DISPUTED) |
| Diamond | 24.78% (DISPUTED) | 10.12% (DISPUTED) |
| Master | 1.43% | 0.01% (DISPUTED) |
| Predator | 0.42% | 0.24% |
| Sum | 100.01% | 99.98% |

Both columns are 3rd-party, single-tracker snapshots ([timesaver.gg](https://timesaver.gg/blog/apex-rank-distribution), [Esports Tales](https://www.esportstales.com/apex-legends/rank-distribution-and-percentage-of-players-by-tier)). The columns come from different trackers, populations, seasons and ladder rules, so they must not be read as a trend.

**S31 detail.** Diamond plus Master plus Predator is 26.63% (calculated, and equal to a figure the page states). The same page says the previous split ended with 42.70% at Diamond or above (3rd-party; which split is unstated, probably S30). The row calls the gap "late-split inflation", which is an interpretation (inference) and not a measurement. The Diamond row is DISPUTED because the row notes a 2026-11-27 snapshot of the same tracker with Diamond at 14.7% (~719,500 players). That snapshot has no source URL (RECALL_UNVERIFIED), so it is a conflict marker and not a usable data point. A Predator threshold of 24,342 RP on PC is recorded from one search summary and was not re-shown on a later search (3rd-party).

**Plausibility doubts raised by verification.**
- The S27 Esports Tales Platinum (40.29%) and Diamond (10.12%) values were flagged (corrections C073 and C074) as implausible against the S26 data that showed Diamond III and above under 2%. Master at 0.01% sits below Predator at 0.24%, which cannot hold if Predator is the top slice of Master (DISPUTED, "likely error"). The page's population and method are unknown.
- The benchmark used for that doubt is itself contested. For S26, pley.gg lists Diamond III 0.9%, Diamond II 0.3%, Diamond I 0.2% and Master 0.4% (2025-10-22; most players Gold IV to Platinum III), while GameRiv lists Diamond III at 13.7% and Predator under 1%. Both rows are DISPUTED, and whether the figures are per-division or tier-wide is unclear.
- A Predator RP cutoff of 17,163 on PC (consoles about 16,000 to 16,300) is recorded for S26 (pley.gg, 2025-09-28, 3rd-party) against 24,342 for S31. The data row labels the difference "RP inflation or threshold shift" (inference). With two observations and different rules between seasons, it is not a trend.
- Esports Tales pages for S23 (January 2025) and S29 (June 2026) exist but no numbers were retrieved. The S25 (EA charts) and S28 distributions are UNAVAILABLE, Seasons 1 to 11 have only an UNAVAILABLE row with no figures, and the post-reset (Split 2) distribution is UNAVAILABLE.

**Comparability.** Tier structures changed between seasons (the early Bronze-to-Predator ladder, then Master/Predator, then the announced S32 ladder), and trackers differ in population and in how they define "active". These rows describe players who appear on the tracker, which is not the player base.

## 7.4 Matchmaking changes

| Date / season | Change | Evidence |
|---|---|---|
| 2019-07-02, S02 | Ranked playlist introduced with tier-based entry costs; no sourced behavioural data | official |
| 2019-10-01, S03 | Series 2 scoring update (see 7.2) | official |
| S01 to S11 | No documentation of skill-based matchmaking rules for S01 to S11 was retrieved | UNAVAILABLE |
| January 2023 (straddles S15/S16) | EA announced a new matchmaking system replacing the old SBMM, grouping players more accurately and making games fairer for friends of different skill. One report says teams are grouped into buckets and sorted into 60-player lobbies | official; bucket detail single report |
| S17, 2023-05-09 | Hidden-MMR-based matchmaking introduced with the LP ladder | 3rd-party; confirmed by the verifier |
| S20, 2024-02-13 | Ranked matching described as based on visible RP instead of hidden MMR. The verifier confirmed the RP return and the provisional removal, not the matching basis | 3rd-party |
| S26 | A ranked matchmaking test existed; parameters not retrieved | UNAVAILABLE |
| 2025-11-26, S27 (reported as S26) | "Ranked matchmaking test 26.1", a second attempt to keep Master/Predator squads from matching with Platinum and below; the URL attribution is uncertain; results not in the snippet | official |
| S27 | A pley.gg page on S27 ranked matchmaking changes returned as a URL only | UNAVAILABLE |
| 2026-05-07, S29 | Test results rolled out worldwide in standard matchmaking for ranked and unranked trios. The change itself is not stated in the snippet; EA said results were positive and it was "not satisfied with that alone". Source is a German EA post dated 2026-06-08 | official |
| April 2026 (date unverified) | Ranked matches account for a squad's collective skill rather than individual skill | 3rd-party |
| S29 | Solo queuers (ranked and pubs) matched against opponents of slightly lower skill tier to offset three-stacks. Single outlet, no official EA wording found; magnitude and previous rule unverified | labelled corroborated, but the verifier found one outlet |
| 2026-06-30 to about 2026-07-13, S29 | Diamond+ solo-only test and a 1-tier premade restriction test (the latter's results not retrieved) | corroborated; confirmed by the verifier |
| 2026-09-30 (S30) | EA published the test results: premade duo-plus-solo squads win 19% more often than three solos, and a full premade trio 17% more (EA figures as quoted; base and definition not retrieved); tier restriction thinned Ranked ("bad trade"); Diamond+ solo-only not adopted as-is | official; row marked DISPUTED on emphasis |
| 2026-11-03, S31 | Entry cost adjusted by squad rank against the lobby median, shown before the match (Goliath and Challenger, 7.2) | official (concept); the Goliath detail comes from third parties, and no formula was retrieved |
| 2025 to 2026 | Public (unranked) SBMM statements: none retrieved | UNAVAILABLE |

**On the 2026-09-30 results.** The two retrieved summaries differ. One says EA concluded nothing was fundamentally wrong with Ranked matchmaking. The other says the biggest changes would land in Ranked in S31 and S32. The verifier confirmed the post exists and that it rejects solo-only as a permanent rule, but found no result tying the findings to legend bans, entry-cost adjustment or the new tiers. Any such link in the data is therefore not established. One forum summary says top-ladder three-stacks vanished during the test without any change in win distribution (unverified). Input-based matchmaking (separating controller and mouse-and-keyboard queues) was not found as an official change; forum threads and a petition keep requesting it (7.6).

## 7.5 Core gameplay and movement, by system

This section uses `gameplay_changes` grouped by its `system` field. Of the 145 rows, 34 are UNAVAILABLE placeholders, mostly "not searched" markers (31 have no season). Armor, healing and TTK are condensed. Their detailed tables are in Chapter 5.

### 7.5.1 Movement

| Item | What the rows say | Evidence |
|---|---|---|
| Tap-strafing removal | Respawn announced it would remove tap-strafing "in patch 10.1" (2021 per the row's note; season mapping not verified). Stated reasons: inaccessible, lacking readability and counterplay, and worsened by movement abilities | corroborated ([PC Gamer](https://www.pcgamer.com/apex-legends-developer-explains-why-a-fan-favourite-movement-trick-has-to-die)) |
| Design view | A designer called it a design problem and not a balance lever (as reported) | 3rd-party |
| Delay and rollout | Respawn delayed the change after unexpected side effects but kept the intent; the rollout was reported as inconsistent across players and later restored. Whether the restoration was intentional is not stated | 3rd-party |
| Punch boosting | Described as an exploit "likely" to be removed with tap-strafe; speculative | 3rd-party |
| Final status | Whether tap-strafe finally stayed removed, and the patch history of bunny-hop, superglide, wall-bounce and movement speed | UNAVAILABLE |

A recalled row on launch-era sliding, mantling and discovered tech (superglide, wall bounce) is RECALL_UNVERIFIED and is not used. The movement record therefore consists of one announced removal and its reported rollout problems.

### 7.5.2 Aim assist and input

| Date | Change | Evidence |
|---|---|---|
| S22, 2024-08-06 | Controller aim-assist strength cut by about 25% for controller players in PC lobbies (PC and console-crossplay lobbies), with a designer quote saying it was too strong there. Console players in PC lobbies: -18% (-22% in performance mode). Console-only lobbies unchanged. One outlet reports the coefficient 0.4 to 0.3 | corroborated ([PCGamesN](https://www.pcgamesn.com/apex-legends/aim-assist-nerf-season-22), confirmed); console figures official ([EA](https://www.ea.com/en-gb/games/apex-legends/news/shockwave-patch-notes)); coefficient 3rd-party |
| S22 | Aim flinch (view kick on taking damage) removed from all weapons and most abilities; ring damage still flinches | official |
| S28, 2026-02-10 | Headline mentions "controller adjustments"; contents not retrieved | UNAVAILABLE |
| S29, 9 to 10 July 2026 | Midseason notes declared "jitter aim" and RC filters cheating, with new detections (official); EA's later data reportedly shows controller accuracy down about 2 to 4% (as reported, partly attributed to blocking exploit users), and EA reportedly said it may adjust further (the statistic was published about 17 to 18 August, later than the patch) | official (rule); accuracy figure 3rd-party |
| S30 | Players suspected a "secret" aim-assist nerf; patch notes held no aim-assist change and the article found no evidence | 3rd-party, unproven |

The overall aim-assist strength history and controller-versus-mouse balancing record is UNAVAILABLE.

### 7.5.3 Ring

| Season | Change | Evidence |
|---|---|---|
| S18, 2023-08-08 | Ring 2 damage per tick 3 to 4 (+33.3%); Ring 4 damage per tick 20 to 15 (-25.0%); stated aim: faster, shorter matches | official ([EA](https://www.ea.com/en-au/news/resurrection-patch-notes)); the Ring 2 change was confirmed by the verifier |
| S18 | Ring closes faster and round 1 timings changed; shorter maximum match length | 3rd-party |

No ring change after S18, and no ring damage or timing table for any other season, was retrieved.

### 7.5.4 Armor, Evo and knockdown shields

Condensed from Chapter 5.7. Per-tier shield hit points are not source-backed for any season; only red-tier figures appear in the rows (125, 100 at the S24 Level 3 cap, and a derived S06 125 to 100).

| Season | Change | Evidence |
|---|---|---|
| S04 | Evo Shield first appeared as a limited-time item and was kept in main modes (a recall row saying S05 was contradicted) | corroborated |
| S06, 2020-08-18 | All body armor became Evo; launch notes reported every tier cut by 25 HP; EA then stated HP would revert to pre-S6 values and all-Evo would stay. The patch registry marks whether the cut ever reached live DISPUTED | corroborated; revert official |
| S20, 2024-02-13 | Lootable Evo Shields replaced by Legend Armor leveling with Evo points, plus Shield Cores. The core mechanics (transfer, 75 HP blue example) are DISPUTED between sources | corroborated; mechanics DISPUTED |
| S24, 2025-02-11 | Armor from leveling capped at Level 3 (125 to 100, one source conflict on what the 100 refers to); red only via a rare Mythic helmet; ordinary helmets and helmet headshot reduction removed | official |
| S28, 2026-02-10 | Knockdown shields removed from floor loot and scaled with Legend Level; designers' notes (as summarised) cited more deterministic armor progression. Separately, a row with no season reports knockdown shield HP of 200/450/750 versus 100/250/750 from another source (DISPUTED; not tied to S28) | 3rd-party |
| S31, 2026-12-10 | A hotfix reportedly cut Crypto's EMP to 50 shield damage instead of stripping the full shield; official hotfix notes not retrieved | 3rd-party |

### 7.5.5 Healing, inventory and progression

| Season | Change | Evidence |
|---|---|---|
| S04, 2020-03-03 | Base inventory 8 to 10 slots; backpacks 12/14/16; grenade stack 2 to 1 | official |
| S23 | Lifeline perk doubles small-med healing (legend-specific) | 3rd-party |
| S24 | Healing faster to use (values not retrieved; reported as offsetting reduced TTK); starting kit 2 to 4 Cells and Syringes (scope uncertain); Arsenals added at every POI | 3rd-party; Arsenals official |
| S29, 2026-05-05 | Chain Healing: a second item queues automatically (Single by default, optional Auto) | official |
| S30 | Gold Backpacks removed from the loot pool (the verifier could not confirm it) | official, unverified |
| S31 | Akimbo Wingman moves to the heavy ammo category | official |
| S22 | Seasons split in two with a battle pass per split (about 60 levels versus about 100); the stated reason was that many players did not finish season-long passes. Respawn later reversed the real-money-only part of the plan | corroborated; reversal 3rd-party |

Item-level healing values and use times by season, backpack sizes after S04 and ammo-type history are UNAVAILABLE.

### 7.5.6 Revive, respawn and classes

| Item | What the rows say | Evidence |
|---|---|---|
| Mobile Respawn Beacon (S05) | First seen in a limited-time event (which one is DISPUTED), then added to all standard duos and trios in July 2020 | corroborated |
| S14 | Gold knockdown-shield self-revive removed and a Guardian Angel ability introduced; which item carries it is DISPUTED | DISPUTED |
| Banner timers, respawn tokens | No history retrieved | UNAVAILABLE |
| S16, 2023-02-14 | The four labels (Offensive, Defensive, Support, Recon) replaced by five classes (Assault, Skirmisher, Recon, Controller, Support), each with a class perk, to give roles clearer identity. Perk values by season are not retrieved | corroborated ([esports.gg](https://esports.gg/news/apex-legends/apex-legends-season-16-unveils-class-rework-no-new-legend-added/)) |

### 7.5.7 TTK-related changes

TTK is summarised in Chapter 5.6. In `gameplay_changes`, S24 (2025-02-11) holds an official row for broad weapon damage increases and a 3rd-party row for a reported intent to shorten TTK toward earlier-season levels (as reported). Community and streamers called for a revert, but none is evidenced. At S28 designer notes acknowledged that TTK had drifted up through weapon nerfs and deterministic armor sources (3rd-party). At S31 the C.A.R. fell from 14 to 13 damage and Nemesis lost 4 rounds per magazine tier on 2026-12-09 (corroborated). An INFERENCE row reads the net direction as: longer through S23, sharply shorter at S24, partly pulled back from S25 to S31. It is a reading of rows and not a measurement, and theoretical TTK ignores recoil, accuracy, delays and headshots.

### 7.5.8 Season 31 other changes

| Change | Evidence |
|---|---|
| Lighting, shadows and fog reworked, mainly to improve visibility in dark areas | official |
| Strongholds: a new air drop, one per match alongside Care Packages, with high-tier loot; described as a response to the previous season's loot rework | official / corroborated |
| Airdrop timing: two Care Packages in Round 1 closing | 3rd-party |
| Crypto drone rework (reported 25 s battery, 8 s marking), with numbers unconfirmed because the EA page and a forum copy differ; Lifeline and Revenant upgrade changes differ between the two copies | DISPUTED |
| Wingman's base damage reduced (50 to 45 per one row) and magazine doubled in Akimbo mode | official |

### 7.5.9 Developer-stated rationale

| Topic | Statement | Evidence |
|---|---|---|
| Legend bans | Always banning the most-voted legends would create a "ban meta", so bans use a weighted draw; a community manager said bans had been discussed for a long time and were added to break up dominant metas in high-tier play | official |
| S31 ranked design | A Respawn design director said the S31-S32 changes were driven by player feedback and data on the "Diamond wall" (title attribution varies between sources) | 3rd-party |
| Early ban votes | Seer, Crypto and Vantage were reported as most-voted; vote figures not retrieved | 3rd-party, anecdotal |
| Precedent | S06 armor cut and quick reversal is cited by commentary as a model for how Respawn reacts to a badly received systemic change (the link is inference) | 3rd-party |

Other balance-philosophy rows (the pick-rate definition, encounter win rate, designer-capacity limits) are covered in Chapters 3 and 4.

## 7.6 Technical evolution

| Category | Documented fact | Evidence |
|---|---|---|
| Tick rate | Server tick is 20 Hz, as explained in Respawn's "What makes Apex tick" servers and netcode deep dive (April 2021, before S09 per one row). A lead engineer is reported to have argued that 60 Hz would save about 2 frames of best-case latency for roughly triple bandwidth and CPU cost, so Respawn did not move at that time (the engineer's attribution is unverified, the triple-cost figure appears only in forum posts, and frame figures differ between sources) | corroborated; reasoning 3rd-party, partially confirmed |
| Tick rate, absent change | No retrieved source shows a 20 to 60 Hz server tick change at any season. The tested premise "tick rate went 20 to 60 (e.g. S02)" is unsupported. A forum claim of a client update rate rising from 20 to over 60 per second is a different quantity, unattributed and unchecked | UNAVAILABLE / 3rd-party |
| Current tick | A 2026 forum thread asks whether tick rate improved; it does not prove the 2026 rate | 3rd-party, player thread |
| Netcode and servers | The deep dive announced a unique Server ID and in-game performance metrics menu planned for S09 (began 2021-05-04), plus real-time alerting and weekly server reports. Whether they shipped is UNAVAILABLE. Respawn said some serious code:net bugs may relate more to supporting services than core netcode (single summary, unverifiable) | corroborated (announcement); service claim 3rd-party |
| Hit registration | Independent measurement (Battle(non)sense, cited in coverage) characterises hit detection as shooter-favouring regardless of ping. `technical_changes` holds no official overhaul and its fix-level history is UNAVAILABLE. The patch registry records hit-registration fixes on 2019-05-20 (DISPUTED), 2020-05-14 (a server hotfix that did not fully resolve the problem, ESTIMATE) and 2020-05-20 (patch 1.39 aimed at the root cause, CORROBORATED) | 3rd-party (measurement); registry rows as labelled |
| Server infrastructure | `technical_changes` has no row in a server category (the registry's server-side patch rows are outside this chapter) | gap |
| Crossplay | Crossplay entered beta with the S06 "Aftermarket" event on 2020-10-06 (Origin, Xbox One, PS4; Steam not yet live). A recalled "S14 (2022)" row is CONTRADICTED. Console players can disable crossplay; PC players historically could not. Whether crossplay ever left beta is not stated | official ([EA](https://ea.com/games/apex-legends/news/season-6-aftermarket-event)); opt-out 3rd-party |
| Crossplay matchmaking test | In S30 (about October 2026, date ambiguous) EA ran a crossplay matchmaking test to shorten queues and tighten skill bands, running to 3 November, with a console opt-out | official |
| Cross-progression | Announced 2023-10-26. The primary platform (highest level) keeps its stats and other platforms' stats become inaccessible; PC, Xbox and PlayStation coins merge, Switch coins stay separate; no refunds for duplicate content | official ([EA](https://www.ea.com/games/apex-legends/apex-legends/news/cross-progression)) |
| Platforms | Switch launched March 2021 (3rd-party, exact day not retrieved). Native PS5 and Xbox Series versions launched 2022-03-29 at 4K/60 HDR (Series S 60 HDR) with no 120 Hz mode. Mobile launched 2022-05-17, shutdown announced 2023-01-31, ended 2023-05-01 (about 349 days, calculated), with the stated reason that the content pipeline fell short; PC and console unaffected. Switch 1 end of service was announced 2026-01-30 for 2026-08-04, with S29 its last update and Switch 2 continuing (announcement-level evidence; one headline implies an earlier season, and the S29 reading is better supported). A Switch 2 version in August 2025 is single-source and the month unverified | corroborated / official / 3rd-party as noted |
| Performance | 120 fps/120 Hz on PS5 and Xbox Series arrived with S20 (2024-02-13), single outlet | 3rd-party |
| Anti-cheat, PC | PC anti-cheat moved from Easy Anti-Cheat to EA Javelin on 2026-09-29 (announced 2026-09-24). EA self-reported 265,550 cheating attempts "prevented" in the first week (method not retrieved; post date about 8 October inferred). "Kernel-level" and "in place since launch" for EAC are unverified | official ([EA](https://www.ea.com/games/apex-legends/news/javelin-anticheat-announcement)); count self-reported |
| Anti-cheat, platform and policy | Linux, including Steam Deck, blocked 2024-10-31 over exploit risk; Windows on Steam Deck still works. A roughly "six million accounts banned, 100,000+ per month" figure is a single-source paraphrase counting accounts, not cheaters, and the verifier found no corroborating result. A report cites 2,000+ "dashboarding" bans (headline only). S29 midseason rules on jitter aim and RC filters are in 7.5 | Linux corroborated; ban figures ESTIMATE / 3rd-party |
| ALGS hacking | Cheats were activated on two pros' clients mid-match at an ALGS Year 3 NA event in March 2024, and Respawn postponed it. Epic said it was confident no EAC remote-code-execution flaw was exploited, and Respawn published no root cause (DISPUTED); the statement lag of about 48 hours is unconfirmed | corroborated (incident); cause DISPUTED |
| Anti-cheat gaps | A Rookie-rank exploit fix and an XIM/Titan ban wave each have dates that conflict (April vs about November 2026, and March vs about September 2026; the later dates are inferred from post slugs and thread order); ban counts not retrieved. Per-season anti-cheat updates for S22, S26 and S28 are URL leads only | DISPUTED / UNAVAILABLE |
| Input | No official input-based matchmaking found; threads and a petition keep asking for it | UNAVAILABLE |
| S31 client | One `gameplay_changes` row (single mention, not on official snippets) reports about 99 targeted QoL fixes and an install about 30 GB smaller on most platforms | 3rd-party, unverified |
| Audio, graphics | Directional audio and rendering API (DX12/Vulkan) history was never searched | UNAVAILABLE |

Thirteen `technical_changes` rows carry a `corrects_row_id`, because gap-fill research replaced earlier recalled rows. Two recalls were contradicted (crossplay in S14 and native next-gen consoles in 2021). The recalled March 2021 Switch launch and 2023-05-01 Mobile shutdown were matched by retrieved rows.

## 7.7 Coverage gaps by era

Cells are rows / source-backed rows / UNAVAILABLE rows from `data_coverage.csv`, counting only rows with a season id (a further 5 `ranked_rules` rows with no season, plus 1 S32 row outside the S00-S31 grid, 2 `ranked_distribution`, 7 `matchmaking_changes`, 43 `gameplay_changes` and 31 `technical_changes` rows have no season). "Source-backed" is that file's measure of retrieval, not of correctness.

| Era | `ranked_rules` | `matchmaking_changes` | `ranked_distribution` | `gameplay_changes` | `technical_changes` |
|---|---|---|---|---|---|
| S00 to S01 | none | none | none | 5 / 3 / 0 | none |
| S02 to S05 | 6 / 2 / 4 | 3 / 2 / 1 | none | 5 / 3 / 0 | 2 / 0 / 2 |
| S06 to S11 | 5 / 1 / 4 | none | none | 7 / 6 / 0 | 4 / 4 / 0 |
| S12 to S16 | 5 / 5 / 0 | none | none | 4 / 3 / 0 | 6 / 4 / 0 |
| S17 to S21 | 6 / 6 / 0 | 1 / 1 / 0 | none | 9 / 8 / 0 | 6 / 5 / 0 |
| S22 to S26 | 3 / 3 / 0 | 1 / 0 / 1 | 6 / 1 / 3 | 22 / 21 / 0 | 3 / 2 / 0 |
| S27 to S31 | 21 / 13 / 4 | 8 / 5 / 1 | 28 / 15 / 3 | 50 / 41 / 3 | 11 / 10 / 1 |

![Dataset-by-season coverage matrix from data_coverage.csv; sparse cells are retrieval gaps, not evidence that nothing happened.](../figures/F10_coverage_matrix.png)

- **S00 to S01:** ranked does not exist in the data before S02. Gameplay rows are mostly 2019 balance-philosophy statements (the March 2019 live balance update and the 2019 hitbox approach, covered in earlier chapters); launch-era armor, revive and movement baselines are RECALL_UNVERIFIED.
- **S02 to S11:** thinnest era for ranked. Rule text exists for S02 and S03, plus partial S06 to S08 and S11 notes via the patch registry. S04 to S09 are URL leads. No matchmaking documentation, no distribution and no technical rows with substance for S02 to S05 (the tick-rate "change" rows are UNAVAILABLE).
- **S12 to S16:** ranked rules for S12 and S13 only; nothing for S14 to S16, and no matchmaking row for the January 2023 system with a season id.
- **S17 to S21:** the LP era and the RP return are documented at summary level; S18 and S21 have no ranked row; no distribution.
- **S22 to S26:** gameplay is relatively dense (S22 aim assist, S24 armor and TTK), but ranked rules exist only for S26, and every distribution row is a tracker, disputed or unavailable.
- **S27 to S31:** most of the ranked, matchmaking and distribution rows sit here (S31 alone has 19 `ranked_rules` rows), which makes the record recent-heavy. Six of the 28 distribution rows are RECALL_UNVERIFIED.

## 7.8 What this chapter supports, and what it does not

**Supported.** Ranked launched in S02 with cost-per-tier entry (0/1/2/3/4/5 RP), and Series 2 raised each paid tier's cost twelve-fold while adding assists and a 5-kill cap (official). The ladder moved through RP, an S17 LP system with hidden-MMR matchmaking, and an S20 return to RP (3rd-party/corroborated). S31 added Diamond+ legend bans and lobby-relative entry costs (official), and an S32 redesign with Iron, Emerald and Grandmaster was announced, not live (official, announced). EA's September 2026 test results say the tier-restriction tests thinned Ranked and that ranked play fell among social players (official summary). Server tick is documented at 20 Hz with no retrieved change (corroborated), crossplay began as a beta in S06, cross-progression was announced in October 2023, the PC anti-cheat changed to EA Javelin on 2026-09-29, and Switch 1 service was announced to end on 2026-08-04 (announcement-level evidence).

**Not supported.** Any claim that a ranked or matchmaking change caused a change in population, tier shares, queue times or retention. Any time series of rank distribution (the observations come from different trackers and ladder rules). Any statement of S31 placement RP, the Split 2 reset table or the legend-ban count beyond the single-source value. Any current tick-rate claim beyond the documented 20 Hz. Any ring, aim-assist or movement history beyond the rows above. Whether any ranked change was a success or failure; the data holds no outcome measures.

# 8. Competitive (ALGS) Intelligence and Player Population

This chapter covers two thin evidence areas: the Apex Legends Global Series (ALGS) as recorded in `competitive_meta` (129 rows) and `legend_compositions` (17 rows), and the player-count observations in `player_population` (88 rows). Both evidence areas are dominated by tier-9 news coverage read through search-result summaries (106 of 129 `competitive_meta` rows and 63 of 88 `player_population` rows are tier 9; the ALGS dossiers say official ALGS pages and Liquipedia-type results pages were not fetched). Evidence labels follow the database: (official), (corroborated), (3rd-party), (estimate), (calculated), (inference), (DISPUTED). Appendices E to G give coverage, evidence quality and the verification ledger.

## 8.1 What the data holds and what it cannot say

| Dataset | Rows | By status | Independent re-check outcomes |
|---|---:|---|---|
| `competitive_meta` | 129 | 55 3rd-party, 29 corroborated, 15 DISPUTED, 14 unavailable, 10 estimate, 3 inference, 2 official, 1 calculated | 29 confirmed, 7 partially confirmed, 5 unverifiable, 5 not checked; 83 rows not sampled |
| `legend_compositions` | 17 | 9 unavailable, 5 3rd-party, 2 DISPUTED, 1 estimate | none sampled |
| `player_population` | 88 | 20 estimate, 18 3rd-party, 16 unavailable, 14 corroborated, 13 DISPUTED, 5 official, 2 calculated | 14 confirmed, 13 partially confirmed, 4 unverifiable, 1 contradicted (the original dating of the 770,000 cheater-ban figure, since corrected), 9 not checked; 47 not sampled |

Ground rules for the rest of the chapter:

- Only two `competitive_meta` rows are (official). One only establishes that an official EA page exists (ALGS Year 3 Championship); the other (Year 2 Pro League structure) takes its content from a search summary of the EA announcement, whose page text was not read. Nearly all results, placements and prize figures are (3rd-party) or (corroborated) press coverage.
- ALGS presence figures describe elite teams (40 at the events where a team count is held; one unverified listing gives 60) in fixed squads under tournament rules. They are not pick rates in pubs or ranked play, and no ALGS-to-pubs translation is made here (adversarial review item M13; see also Chapter 4).
- Steam concurrent players are a PC-Steam subset. They are not the cross-platform player base, and no total-population figure is derived from them.
- The analysis found zero eligible pre/post pairs for balance changes and popularity (`analysis_results.json`, `pre_post_balance_effect`: "insufficient_data"). Nothing in this chapter says a patch, event or legend change caused an ALGS or population movement.

## 8.2 ALGS chronology as recorded

Years are the ALGS "Year" labels used by the sources. Dates are those in the rows; several are inferred from article dates and say so.

| ALGS stage | Date / place as recorded | What the data holds | Evidence |
|---|---|---|---|
| Year 1 Winter Circuit | 2021-01-15 to 2021-03-28, online, five regions | US$750,000 total pool; qualification via Winter Circuit Playoffs, cumulative ALGS points and last-chance online tournaments. The independent check confirmed the pool and the 2021-03-28 end, but says the start was delayed to 2021-01-29 and that the five-region claim was not verified. [EA page](https://ea.com/games/apex-legends/news/algs-winter-circuit) | (DISPUTED); the original official label was withdrawn by correction C069 |
| Year 1 Championship (row assigned to S09; the June 2021 close of Year 1 is a structural recall in the row) | 2021, no single global event | Five regional championships (NA, South America, APAC North, APAC South, EMEA); no global champion. [Fragster](https://www.fragster.com/every-team-that-has-won-the-algs-championship/) | (corroborated) |
| Year 2 | 2022 | Pro League introduced, all five regions with 40 teams, plus a parallel Challenger Circuit feeding Split 2 ([EA Year 2 announcement](https://ea.com/games/apex-legends/news/algs-year-2-announcement), page text not read). | (official) |
| Year 2 Championship, Raleigh (S13) | 2022-07-10 (end of a 7-10 July range), PNC Arena | First single international LAN title. [TalkEsport](https://www.talkesport.com/wiki/apex-legends/algs-championship/2022/) | (corroborated) for the DarkZero win row; (3rd-party) for the format row ("unified LAN" claim unchecked); the independent check confirmed the placings but did not find the pool or team count |
| Year 3 Split 1 Playoffs | London, 2-5 Feb 2023 per the independent check | TSM won (headline-based). | (inference); the independent check confirmed the winner (a Dotesports result headline) |
| Year 3 Split 2 Playoffs | 2023 | DarkZero won its "second international LAN" (headline-based). | (inference); the independent check recorded the winner as confirmed, but its note says the URL it cites is the recorded source itself, so it is not independent |
| Year 3 Championship, Birmingham UK (S18) | 2023-09-10 (final day inferred from a 2023-09-11 article) | TSM won. A correction row records that the Year 3 Championship was held in Birmingham, not Sapporo, as an earlier placeholder row said. [esports.gg](https://esports.gg/news/apex-legends/tsm-crowned-winners-of-algs-year-3-champs) | (corroborated); location correction is (DISPUTED) in its own row but independently confirmed |
| Year 4 Split 1 Playoffs | 2024; the independent check gives Los Angeles, 2-5 May 2024 | REJECT WINNITY (APAC North) won. [GGRecon](https://www.ggrecon.com/articles/reject-winnity-win-apex-legends-year-4-algs-split-1-playoffs/) | (corroborated) in one row; (DISPUTED) in another because one outlet snippet named a different first-place team |
| Year 4 Split 2 Playoffs, Mannheim (S22) | 29 Aug to 1 Sep 2024 per the independent check | Spacestation Gaming won, closing match point in game ten. [esports.gg](https://esports.gg/news/apex-legends/spacestation-gaming-take-algs-split-2-playoff-title) | (corroborated) in one row (venue flagged unconfirmed there); (3rd-party) in the Mannheim row, which the independent check confirmed |
| Year 4 Championship, Sapporo (S23) | 2025-01-29 to 2025-02-02, Daiwa House PREMIST DOME | GoNext Esports won. [Sportskeeda](https://sportskeeda.com/esports/news-gonext-esports-win-algs-year-4-championship-2025) | (corroborated) |
| Year 5 (announced) | Feb 2025 | New LAN structure, expanded map pool, legend bans, adjusted points system, regional format and prize distribution; ALGS Open as first LAN with a double-elimination bracket and US$1m pool. [Esports Insider](https://esportsinsider.com/2025/02/apex-legends-global-series-algs-year-5) | (3rd-party) |
| Year 5 Midseason Playoffs at Esports World Cup 2025 (S25) | July 2025 (month is an estimate) | VK Gaming won a match-point finale over Wolves Esports in a winner-takes-all ninth match. [EWC](https://esportsworldcup.com/en/news/algs-midseason-playoffs-at-ewc25-vk-gaming-champions) | (corroborated) |
| Year 5 Championship, Sapporo (S27) | 15-18 Jan 2026 | Oblivion won (section 8.5). Outlets differ on the event name ("Year 5 Championship" vs "2026 ALGS Championship"). | (corroborated) |
| Year 6 (announced) | 2026-02-28 start with Online Open | Total pool US$7M (EA added US$1M); legend bans extended to the Challenger Circuit; POI draft unchanged; one roster transfer window per Pro League split. [esports.gg](https://esports.gg/news/apex-legends/algs-year-6-roadmap/) | (corroborated) |
| Year 6 Split 1 Playoffs at EWC 2026, Paris (S29) | July 2026 (press release 2026-07-11) | UNLIMIT (APAC North) won a 10-game match-point Grand Final; US$2,000,000 pool. [EWC](https://esportsworldcup.com/en/press-releases/unlimit-stage-last-minute-comeback) | (corroborated) |
| Year 6 Split 2 Playoffs, Las Vegas (S30) | 29 Oct to 1 Nov 2026 | Team Liquid won (section 8.5). [Insider Gaming](https://insider-gaming.com/team-liquid-win-algs-split-2-playoffs-final/) | (corroborated) |
| Year 6 Championship (not yet played at the as-of date) | Scheduled 28-31 Jan 2027, Sapporo, 40 teams, US$2,000,000 | Announced schedule only; excluded from history. [The Loadout](https://theloadout.com/algs-2027-championship) | (3rd-party) |

Dates of Year 1 and Year 2 events other than those above, and winners of the Preseason Invitational and every other 2020-2022 event, are unavailable: the row for "winners, all events 2020-2022" is a placeholder with no value. Three early rows name the NA, EMEA and South America Year 1 regional winners without an event; they were stored as DISPUTED because the event was unspecified, and are superseded by the Year 1 Championship rows in 8.5.

## 8.3 Formats, rules and scoring

| Item | What the rows say | Evidence |
|---|---|---|
| Year 1 format | Online regional format; no single global champion. | (3rd-party) for the online regional wording (attribution uncertain, not checked); (corroborated) for five regional championships and no global champion |
| Match point (playoffs and finals) | A team must reach 50 points and then win a game; the champion is only crowned after that. A winner can therefore finish with fewer total points than the runner-up. [SI explainer](https://www.si.com/esports/apex-legends/apex-legends-global-series-match-point-explained) | (3rd-party) |
| Placement points, Year 2 era | One source gives 12 for 1st and 9 for 2nd, plus 1 per kill. The independent check could confirm only the kill point; another site lists 20/15/12 without naming a season. Official rulebook PDFs exist but their text was not retrieved. | (DISPUTED); independent check unverifiable |
| Scoring criticism | A pro criticised the system: 17th place with 9 kills scores the same as 2nd with 0 kills. Date not retrieved. | (3rd-party) |
| Legend bans (Year 5) | Rolling ban: after each game the legend picked by the most teams is removed for the rest of the series; if a whole class would be banned, the longest-banned legend is reinstated; applies to Pro League, PLQ, LCQ and all LAN events. Tie-break details are region-specific and unconfirmed. [Ginx](https://www.ginx.tv/en/apex-legends/algs-how-does-the-legend-ban-system-work) | (corroborated) |
| Legend bans (Year 6) | Extended to the Challenger Circuit. | (corroborated) |
| Year 5 Championship group stage | 15-16 Jan 2026: four groups of ten teams, round-robin, each group playing three six-match series (18 games); 40 teams. | (3rd-party) |
| Year 5 Championship map pool | Olympus replaced Broken Moon, announced about 2025-11-23; one coach reportedly said an in-server vote saw 80% or more of players against the map without more polish (anecdotal). [Esports Insider](https://esportsinsider.com/2025/11/algs-championship-map-pool-change) | (corroborated); independent check confirmed the swap |
| Year 6 Split 1 Playoffs | Restructured Group Stage: full round-robin replacing Pool Play. No official ALGS page was retrieved. [TechTimes](https://www.techtimes.com/articles/319830/20260707/apex-legends-algs-split-1-playoffs-live-paris-2m-new-format-vk-gaming-defends.htm) | (3rd-party); independent check confirmed |
| Hardware rule | ALGS banned a pro's ZD Ultimate controller hours before the Year 5 Championship, citing its wireless capabilities (about 2026-01-14). Not a balance item. | (corroborated) |
| Patch and hotfix policy for ALGS events | No source describing patch-lock or competitive hotfix policy was retrieved; the balance-patch-response row is unavailable. | unavailable |
| Format, scoring and map-rotation changes 2020-2022, and 2023-2026 map pools in general | Placeholders with no value (search budget exhausted). Only the Year 5 Championship Olympus swap above is held. Two rows give World's Edge and Storm Point for Day 2 of the Mannheim playoffs with identical text; the correction layer judged this a probable copy-paste error and neither map is verified, so neither is used here. | unavailable; (DISPUTED) |

## 8.4 Prize pools

| Event | Figure | Notes | Evidence |
|---|---|---|---|
| Year 1 Winter Circuit | US$750,000 | Independent check confirmed. | (DISPUTED) (start-date conflict, see 8.2) |
| Year 1 Championship | Initially planned US$1,000,000; final US$2,580,590 after crowdfunding | The EA page figure of US$1,000,000 is the base pool, so quoting it as the Championship pool is misleading (correction C067). TalkEsport lists about US$2.58M and 60 teams; 60 teams was not verified. [TalkEsport](https://www.talkesport.com/wiki/apex-legends/algs-championship/2021/) | 1,000,000 row (DISPUTED); 2,580,590 row (3rd-party), independently confirmed |
| Year 2 Championship (Raleigh) | US$2,000,000, 40 teams | The independent check found the placings but not the pool or team count. | (3rd-party) |
| Year 3 Championship (Birmingham) | First place US$600,000; 2nd US$320,000; 3rd US$210,000 (search-summary figures) | Prize figures not independently checked (the independent checks covered placings). These first-to-third amounts are identical to the Year 4 amounts below; each comes from separate rows. | (3rd-party) |
| Year 4 Championship (Sapporo) | First US$600,000; 2nd US$320,000; 3rd US$210,000 per a Dexerto prize table | [Dexerto](https://dexerto.com/apex-legends/how-to-watch-algs-championship-year-4-stream-schedule-and-results-3039736) | (3rd-party) |
| Year 5 ALGS Open | US$1m (first LAN with double-elimination bracket) | | (3rd-party) |
| Year 6 (all events) | US$7M total; EA added US$1M | | (corroborated) |
| Year 6 Split 1 Playoffs (Paris) | US$2,000,000 | | (corroborated) |
| Year 6 Split 2 Playoffs (Las Vegas) | US$600k first prize; US$2M pool | The US$600k is in the Team Liquid winner row; the US$2M pool appears only in a row note. | US$600k (corroborated, winner row); US$2M pool (note in a (calculated) points row) |
| Year 6 Championship (scheduled) | US$2,000,000 | Future-dated. | (3rd-party) |

The Year 5 Championship prize pool is not held as a value; the only trace is an outlet URL slug naming "$2 million" (not used as a figure). Pools across events are not comparable: some are announced pools, one is a final pool after crowdfunding, and scope (single event vs year total) differs.

## 8.5 Champions and placements

### 8.5.1 Year 1 regional champions (2021 Championship)

| Region | Champion | Evidence |
|---|---|---|
| North America | Kungarna | (corroborated) |
| EMEA | SCARZ | (corroborated); independently confirmed |
| South America | Paradox Esports | (corroborated) |
| APAC North (Korea) | FENNEL | (corroborated); independently confirmed |
| APAC South | Wolfpack Arctic | (3rd-party); the region assignment for this team and its order in the source list is an inference |

### 8.5.2 Global LAN and playoff champions

| Event | 1st | 2nd | 3rd and below | Notes | Evidence |
|---|---|---|---|---|---|
| Year 2 Championship, 2022 | DarkZero Esports | FURIA | 100 Thieves 3rd, Fnatic 4th | FURIA posted the highest single-series points (85) yet finished 2nd under the match point rule. | 1st and 3rd-4th (corroborated); 2nd (3rd-party) |
| Year 3 Championship, 2023 | TSM | OpTic Gaming | BLVKHVND 3rd, The Dojo 4th, LG Chivas 5th, FaZe Clan 6th, Dreamfire 7th | Points per TalkEsport via search summary: OpTic 89, TSM 83, BLVKHVND 68, The Dojo 65, LG Chivas 65, FaZe 59, Dreamfire 55. The winner having fewer points than the runner-up is consistent with match point, and sources disagreed on the OpTic/TSM totals in the independent check. TSM came back after trailing early (LG Chivas won match 5, then TSM won three straight). [TalkEsport](https://www.talkesport.com/wiki/apex-legends/algs-championship/2023/) | placements 1-3 (corroborated); 4-7 (3rd-party); points (estimate); FaZe and Dreamfire only partially confirmed |
| Year 4 Split 1 Playoffs, 2024 | REJECT WINNITY | DarkZero (3rd-party) | | Independent check: 86 points, US$300k (the note does not say what the US$300k refers to), Los Angeles. | (corroborated) / (DISPUTED) in the second row |
| Year 4 Split 2 Playoffs, 2024 | Spacestation Gaming | (not recorded; a note says the win came ahead of Gaimin Gladiators and Alliance) | | Match point closed in game ten. | (corroborated) |
| Year 4 Championship, 2025 | GoNext Esports | Alliance | Team Falcons 3rd | Points in the stored rows: GoNext 68, Alliance 95, Falcons 75, which are Finals totals under match point (the independent check confirmed the GoNext and Falcons totals, noting the DISPUTED label looks unwarranted; the Alliance 95 row had no check of its own). Alliance led the group stage (162 points; single source, the independent check found only the recorded source). GoNext were ranked 29th in ALGS Global Rankings before the event (an underdog). | placements (corroborated for 1st, 3rd-party for 2nd-3rd); points (DISPUTED) |
| Year 5 Midseason Playoffs at EWC 2025 | VK Gaming | Wolves Esports | | Winner-takes-all ninth match. | (corroborated) |
| Year 5 Championship, 2026 | Oblivion | Team Falcons | ENTER FORCE.36 3rd | 86 points per several outlets but sources were noted to disagree on the final score, so the total is treated as unconfirmed; decided over nine matches on match point. Roster: Blinkzr (Miguel Quiles), Monsoon (Bowen Fuller), FunFPS (Brandon Groombridge) (corroborated, independently confirmed). Oblivion were an unsigned team that came through the Americas Last Chance Qualifier and are reported as the first LCQ team to win an ALGS trophy (corroborated, independently confirmed). Blinkzr was named tournament MVP (3rd-party). Match 9 was on Storm Point and won by Oblivion (partially confirmed, against the same article as the recorded source, so not independent); a Rampart ban in that match was not verified. [Dot Esports](https://dotesports.com/apex-legends/news/algs-2025-champs-year-5-results-winners-oblivion) | 1st (corroborated); 2nd, 3rd, MVP (3rd-party); points (3rd-party/DISPUTED) |
| Year 6 Split 1 Playoffs, Paris, 2026 | UNLIMIT | | Zeta Division 6th (ambiguous: may refer to an intermediate standing) | 10-game match-point Grand Final; UNLIMIT were not match-point eligible after six games and then won three of the last four. | 1st (corroborated); 6th (3rd-party) |
| Year 6 Split 2 Playoffs, Las Vegas, 2026 | Team Liquid | Team Vision (80 points; 2nd inferred) | Forged Wolves (76 points; 3rd inferred) | Liquid 91 points (calculated: Vision 80 + 11 margin, and Forged Wolves 76 + 15 margin, both give 91); nine-game final clinched on Storm Point; Sikezz MVP; first Liquid ALGS LAN title; last Year 6 event awarding Championship Points. Venue named as Orleans Arena. | 1st (corroborated); points (3rd-party/calculated) |

Ordering of Vision and Forged Wolves as 2nd and 3rd is read from the point totals; the placement rows only record the winner and the two totals. Three headline-only items are held but not relied on: a 2022 playoffs win by Reignite (a May 2022 headline; the row cannot say whether it was the Year 2 Split 1 or Split 2 playoffs; inference, and the independent check could not confirm it), TSM at Year 3 Split 1 and DarkZero at Year 3 Split 2 (inference rows that the independent check marked as confirmed; for the DarkZero row its note cites the recorded source itself). Placement and win totals per organisation across events were not computed because the winners of most Year 1 and Year 2 events are unavailable.

## 8.6 Legend and weapon presence in ALGS, where retrieved

### 8.6.1 Team compositions (`legend_compositions`)

Presence is the share of teams (or team-games, stage not always stated) using a three-legend composition. The figures below come from different outlets, stages and regions and are not comparable between rows.

| Event | Composition | Presence | Notes | Evidence |
|---|---|---:|---|---|
| Year 2 Championship (Raleigh 2022) | Caustic + Gibraltar + Valkyrie | 46.89% | Single source; stage not stated (probably group stage). [AFK Gaming](https://afkgaming.com/esports/news/one-team-comp-was-the-key-to-success-at-algs-2022-with-over-46-pick-rate) | (3rd-party) |
| Year 2 Championship | Gibraltar + Seer + Valkyrie | 13.85% | Runner-up composition by presence. | (3rd-party) |
| Year 2 playoffs, NA only | Caustic + Gibraltar + Valkyrie | about 30% | Regional, rounded; not comparable with the global figure. | (estimate) |
| ALGS Championship, 2023 era (event year inferred) | Bangalore + Catalyst + Horizon | 40.97% | After group matches; year inferred from an "ALGS Championship 2023" article. | (3rd-party) |
| Year 3 Championship (Birmingham 2023) | Bangalore + Catalyst + Horizon | 42.06% (Dexerto); 43.24% (Charlie Intel) | Two outlets in these rows, about 42% in a third (DOT Esports, per row notes); differences likely reflect stage and timing. One search summary instead lists TSM's players as Catalyst, Horizon and Fuse, so whether the winners used this composition is not resolved. | (DISPUTED) |
| Year 3 Championship | second most common composition (legends not retrieved) | 8.82% | | (3rd-party) |
| Year 4 Split 1 Playoffs | Bangalore + Bloodhound + Caustic | 52.87% | Most-picked composition; URL attribution among retrieved pieces is best match. | (3rd-party) |

No composition presence table was retrieved for the Year 4 Championship (only per-legend figures, with Gibraltar at 99.5% and Valkyrie at 7.83% flagged DISPUTED and unreconciled, and Rampart at 67.33% (3rd-party)), the Year 5 Championship (a Bangalore + Rampart + Valkyrie trio appeared on a Falcons finals page but its rate was not retrieved), or any 2026 event. All of these rows are unavailable. Per-legend ALGS pick rates sit in `legend_pick_rates` and are treated, with their denominators and tracker caveats, in Chapter 4.

### 8.6.2 Counts at the Year 5 Championship (Sapporo, Day 1 group stage, four sets)

| Legend | Count | Metric | Evidence |
|---|---:|---|---|
| Caustic | 3 | Banned in three of four sets (the most-banned legend on Day 1) | (3rd-party) |
| Horizon | 2 | Picks over the four sets | (estimate) |
| Ash | 4 | Picks; mapping to Ash is read from sentence order in a summary | (estimate); not checked |
| Pathfinder | 7 | Picks; same ambiguity | (estimate); not checked |

These are counts in a small sample (counts of selections, not percentages). The source wording is also internally inconsistent: Horizon's 2 is lower than the counts for Ash and Pathfinder, who are described as the least picked. Full-event ban counts and the legend pick table were not retrieved (rows unavailable). A pre- or early-event commentary row names Caustic, Wattson and Rampart as emerging key picks and Valkyrie as a likely ban alongside Alter (qualitative, 3rd-party). A finals write-up shows Rampart banned in matches 5 and 9, with Caustic banned more than once and reinstated in match 7 by the class safeguard (from a search summary; the match-9 Rampart ban was not verified).

### 8.6.3 Pick counts in Pro League tiebreak logs (denominator not stated)

| Event | Legend | Picks so far in split | Evidence |
|---|---|---:|---|
| Year 6 Split 1 Pro League, NA, Day 3 | Newcastle | 39 | (3rd-party) |
| Year 6 Split 1 Pro League, NA, Day 3 | Valkyrie | 35 | (3rd-party) |
| Year 5 Split 2 Pro League, APAC South Finals (S26) | Gibraltar | 28 | (3rd-party) |
| Year 5 Split 2 Pro League, APAC South Finals | Rampart | 21 | (3rd-party) |

These come from a tracker's tiebreak text, are counts rather than rates, and cover different regions and splits.

### 8.6.4 Weapon kills (ALGS Year 4 and Year 5 Championships)

Kills are not pick rates and are not normalised for weapon availability, loot, rounds or ammo class.

| Event | Weapon | Kills | Evidence |
|---|---|---:|---|
| Year 5 Championship (to 2026-01-18) | R-99 | 1,007 | (3rd-party), EA figures relayed by [Esports Insider](https://esportsinsider.com/2026/01/algs-most-popular-weapons-year-5-championship) |
| | G7 Scout | 494 | (3rd-party) |
| | Triple Take | 266 | (3rd-party); re-checked against the same article only, which lists it 4th (not an independent confirmation) |
| | RE-45 | 231 | (3rd-party) |
| | Volt | 190 | (3rd-party) |
| | Frag grenade | 142 | (3rd-party) |
| | Bocek compound bow | 132 | (3rd-party), same-article re-check |
| | Mozambique | 85 | (3rd-party), same-article re-check |
| | C.A.R. SMG | 74 | (3rd-party) |
| Year 5 Championship, Day 1 only (2026-01-15) | R-99 | 378 | (3rd-party); a day-1 meta report leader |
| Year 4 Championship (first three days, early Feb 2025) | Mastiff | 637 (with 216,335 damage) | (3rd-party); the independent check could not find the 637 figure. Described as the most-used shotgun; the row also says it was nerfed in a Season 23 mid-season patch shortly before the event, but the independent check found no support for that and the patch is not identified. [Sportskeeda](https://www.sportskeeda.com/esports/mastiff-spearheads-algs-year-4-weapon-meta-use) |

The stored rank numbers for the Year 5 list are internally inconsistent (the sixth-place weapon was not captured, and the same-article re-check reads Triple Take as 4th rather than 3rd), so the table gives counts without ranks. These are one or two events; no kill-share, pick-rate or usage data for pubs or ranked was retrieved (`weapon_usage` holds 9 rows, all unavailable).

## 8.7 Why ALGS presence is not pub strength

- **Different populations.** ALGS rows describe elite teams (40 where a count is held) in tournament formats; the adversarial review (M13) lists fixed squads, a POI draft, pre-agreed compositions and different scoring and map pools as further differences, and the rows record legend bans from Year 5. Per-legend presence is team-level with three legends per team, so shares sum to about 300% (adversarial review M05), whereas a per-player pick share sums to 100%.
- **Bans change the denominator.** From Year 5 the most-picked legend is removed each game, so a high ban count would signal pick pressure inside the ruleset, not a ranking of strength (inference).
- **Different metrics.** Compositions here are shares of teams; the weapon figures are kill counts; the tiebreak figures are pick counts. None can be set beside a tracker pick rate.
- **Small and unequal samples.** Counts come from four group-stage sets, single match sets or "so far in the split".
- **No pre/post analysis.** The database holds zero eligible pre/post pairs, so no ALGS shift can be tied to a balance patch. The one dated link in the rows is a reported (unverified) Mastiff nerf before the Year 4 Championship, and the same row records that Mastiff remained the most-used shotgun; this is an observation of timing, not of effect.

## 8.8 ALGS gaps stated plainly

| Gap | Status |
|---|---|
| Winners of every Year 1 and Year 2 event other than the Year 1 regional champions and the Year 2 Championship | unavailable |
| Format, scoring, map rotation and patch rules, 2020-2022 | unavailable |
| Legend presence 2020-2022 beyond three Year 2 composition figures | unavailable |
| ALGS Year 5 regular splits and playoffs other than the Midseason Playoffs and Championship, and Year 6 splits other than the two playoffs and the announced championship (only the tiebreak pick counts in 8.6 are held for Pro League stages) | unavailable |
| Pick and ban tables for the Year 5 Championship (beyond the Day 1 counts and the five-Legend Global Finals presence set in `legend_pick_rates`, whose event identity is inferred from the page label), Year 6 Split 1 (Paris) and Split 2 (Las Vegas) | unavailable |
| Composition tables for the Year 4 and Year 5 Championships and all 2026 events | unavailable |
| Competitive balance-patch response and hotfix policy | unavailable |
| Official scoreboards, official ALGS results pages, Liquipedia event pages | not retrieved |
| Pubs or ranked composition presence for comparison with ALGS | none retrieved (the pubs/ranked comparison row is unavailable; the row note says public trackers do not track casual-play compositions) |

## 8.9 Player population: what is measured and in what scope

Metrics are never combined. Each is a different quantity.

| Metric | Scope | Observations | What it is |
|---|---|---:|---|
| `steam_peak_ccu` | Steam app 1172470 only | 30 numeric (8 more rows unavailable or qualitative) | Peak concurrent Steam players; window varies (single day, launch week, calendar month, "record at the time") |
| `steam_avg_ccu` | Steam only | 10 | Average concurrent Steam players, mostly monthly or 30-day windows |
| `steam_peak_ccu_change_vs_feb_2024_pct`, `steam_player_decline_pct`, `steam_daily_trough_ccu`, `steam_launch_peak_rank_text` | Steam only | 5 | Derived or media-reported decline figures and qualitative text |
| `reported_players` | All platforms, cumulative unique accounts | 5 numeric | Life-to-date counts of players who launched the game, not active players |
| `concurrent_all_platforms` | All platforms | 1 numeric (launch weekend) | A floor for one weekend in 2019 |
| `weekly_average_players` | All platforms | 1 | Season 8 average |
| `mau` | All platforms | 2 numeric, both third-party estimates | 2026 range; no EA figure exists in the data |
| EA statements (`ea_reported_apex_*`) | All platforms, qualitative | 6 | MAU trend, net-bookings and performance statements (financial, not counts) |
| Mobile (`mobile_*`) | Apex Legends Mobile, a separate game, EA-published | 6 numeric or dated | Installs, revenue and service end date; NOT part of the PC/console population |
| `cheaters_banned` | Cumulative account bans | 2 | Enforcement counts; not a population |
| `context_event` | Not a metric | 4 | Dated company or esports events |

Steam excludes PlayStation, Xbox, Switch, mobile, and PC players on the EA app or Origin. The row for the all-time peak says so explicitly. One row records that no Steam series exists for 2019 because the game was not on Steam then, so there is no pre-Nov-2020 Steam CCU. The Steam launch date itself is held only as an observation window starting 2020-11-04, which an independent check supported. No all-platform concurrency figure after 2019 and no EA-published MAU was found in any retrieved source; the only all-platform MAU figure is the unattributed third-party 2026 range. Console platforms were not retrievable.

## 8.10 Steam peak concurrent players, observation by observation

All 30 value-bearing `steam_peak_ccu` rows are covered (27 distinct readings after merging three readings that are held in two rows each; they include two lower-confidence values, 198,235 and 465,266, which appear in the notes column rather than as table rows). Windows are mixed (a single day, a launch week, a calendar month), so the series is not a like-for-like time series, and the dataset is record-biased: many peaks were reported because they were records or round milestones.

| Observation window | Peak (Steam) | Evidence | Note |
|---|---:|---|---|
| 2020-11-04 to 11-07 | 100,000 | (estimate) | Rounded "gained 100,000 in one day" headline, a few days after Steam launch ([FPS Review](https://www.thefpsreview.com/2020/11/07/apex-legends-gains-100000-concurrent-players-on-steam-in-one-day/)). |
| Nov 2020 (launch month) | 117,193 | (corroborated), independently confirmed | Launch-month peak; average about 75,000 (section 8.11). |
| 2021-02-27 (S08) | 196,799 | (DISPUTED) | Record at the time. A PC Gamer headline gives 198,235 with no date (3rd-party); they may be the same record read at different times (inference). |
| 2021-05-04 to 05-06 (S09 launch) | 241,882 (launch day); 277,417; about 291,000; 313,839; 330,879 (05-06) | (DISPUTED), all five | Five different outlet snapshots, rolling records at different times; they cannot be reconciled without the tracker history. 330,879 is the highest S09 reading ([Dexerto](https://dexerto.com/apex-legends/apex-legends-just-hit-a-new-player-count-record-on-steam-with-season-9-launch-1568012)). |
| Feb 2022 | 393,116 | (3rd-party), partially confirmed | "Record before Season 13"; day and season assignment imprecise (S12 began 2022-02-08), another source gives 392,998. |
| 2022-05-10 to 05-11 (S13) | over 412,000 | (estimate), partially confirmed | Lower bound; the independent check reads the actual figure as 412,556 and the date as 11 or 12 May depending on outlet. |
| 2022-08-09 to 08-11 (S14) | 511,676 | (corroborated) | All-time record at the time; the independent check gives the peak date as 2022-08-10 and a tracker variant of 510,286 ([Game World Observer](https://gameworldobserver.com/2022/08/11/apex-legends-breaks-its-steam-record-511k-peak-concurrent-players)). |
| 2023-02-15 (S16 launch week) | 610,433 | (3rd-party) | Intermediate record, about 06:00 PT; superseded three days later. |
| 2023-02-18 (S16) | 624,473 | (corroborated), independently confirmed | All-time Steam peak per SteamDB and tracker.gg ([SteamDB](https://steamdb.info/app/1172470/charts)); the search summary was a snapshot of 2025-08-07, so later changes were not checked. |
| Feb 2024 (monthly) | 469,000 | (estimate), unverifiable | Rounded. A tracker.gg "previous peak" of 465,266 (3rd-party, date ambiguous: 2 Mar or 3 Feb 2024) is about 0.8% lower and treated as low-confidence. |
| June 2024 (monthly) | 326,928 | (corroborated), independently confirmed | Steam Charts monthly peak ([GameRiv](https://gameriv.com/apex-legends-hits-325502-concurrent-players-on-steam-highest-peak-since-june-2024/)). |
| 2024-08-07 onward (S22 launch) | at least 300,000 | (estimate) | A threshold implied by a later article, not a measurement. |
| Sept 2024 | 260,564 | (3rd-party) | Window (daily or monthly) not retrieved; "lowest since Feb 2021". |
| Dec 2024 (monthly) | 174,000 | (estimate), confirmed | Rounded; the re-check only re-surfaced the same Dexerto source, so it is not independent corroboration. |
| Mar 2026 (monthly) | 287,202 | (DISPUTED) | Source page not identified. |
| S28 period, undated | 301,520 (24-hour peak) | (DISPUTED) | Exact day not retrieved; not located by the independent check. |
| 2026-04-11 | at least 300,000 | (estimate) | Reported as the first 300,000 day in 20 months, since S22 launch; another outlet implies a similar level the day after S29 launched, and a third calls 325,502 the highest since June 2024, which does not match a 20-month gap. |
| May 2026 (monthly) | 324,964 | (DISPUTED) | Steam Charts; 538 lower than the daily reading below, likely tracker sampling. |
| 2026-05-09 (S29) | 325,502 | (corroborated) | Highest reading since June 2024. |
| Nov 2026 (monthly, S31 launch month) | 263,888 | (3rd-party) | Steam Charts, pulled 2026-12-14; single source. |
| Undated | over 500,000 | (estimate) | A "one of eight games over half a million" headline; a lower bound that probably refers to the Feb 2023 run (unconfirmed). |

**Observation-to-observation reading.** The documented Steam peaks rise from 117,193 (Nov 2020) through the Season 8 and Season 9 readings, 393,116 (Feb 2022), 511,676 (Aug 2022) and 624,473 (18 Feb 2023). Later observations are lower: 469,000 (Feb 2024), 326,928 (June 2024), 260,564 (Sept 2024) and 174,000 (Dec 2024). The next retrieved readings are from 2026: 287,202 (March), at least 300,000 (11 April), 325,502 (9 May) and 263,888 (November). There are no retrieved peaks for the 2025 months (the Season 25 launch is called a "spike" in one headline, with no figure), and no daily peak for the Season 30 or Season 31 launch windows (only the Nov 2026 monthly peak and the 2026 values above). Calculated change from the rounded Feb 2024 monthly peak (469,000) to the Dec 2024 monthly peak (174,000) is -62.9% (calculated; rounded inputs; the arithmetic and the 174,000 were confirmed, the 469,000 baseline was unverifiable). Media headlines give "about 70%" (Steam players down during 2024, windows unspecified) and "75%" (baseline and window unknown; possibly the Feb 2023 peak, which is an inference); neither has a retrievable baseline, and neither is combined with the calculated figure. An April 2026 article headline reports a roughly 20-month Steam high; the headline row holds no value (the at-least-300,000 threshold above comes from the same PCGamesN article).

Several reported peaks fall in season-launch windows (for example S09, S14, S16, S22 and S29) and in record-seeking coverage; the database holds no measurement that separates the effect of a launch, free-hero giveaway, event, mode or balance change from the others, and no cause is claimed. The Steam values are a PC subset and say nothing about total players.

![Player population observations from the project figure F14: isolated dated observations by metric and scope, no connecting lines, Steam CCU and EA-reported counts never combined.](../figures/F14_player_population.png)

## 8.11 Steam average concurrent players

| Window | Average (Steam) | Evidence | Note |
|---|---:|---|---|
| Nov 2020 (launch month) | about 75,000 | (estimate), independently confirmed | Rounded. |
| Feb 2024 | 185,000 | (estimate), unverifiable | Rounded; the S19 label on the row is wrong (S20 began 2024-02-13). |
| May to June 2024 (30-day) | 138,926 | (3rd-party), confirmed (only the recorded GGRecon article was found) | "Lowest since Dec 2021" per GGRecon; a Steam Charts variant gives 144,105. |
| Sept 2024 | about 120,000 | (estimate) | "A little above 120k"; "lowest since Feb 2021". |
| Oct to Dec 2024 (30-day, date uncertain) | just over 110,000 | (estimate), partially confirmed | Window is a guess; the independent check says a ~110,000 30-day average predates Q4 2024. |
| Dec 2024 | 74,000 | (estimate) | Rounded. |
| Undated trough | below 40,000 | (estimate) | Metric `steam_daily_trough_ccu`, not an average: a daily "troughs below 40k" upper bound from an undated article (likely early 2025, not verified). |
| Oct 2025 | about 73,654 | (estimate) | Approximate trough, source page unidentified. |
| May 2026 | 128,964 | (3rd-party), unverifiable | The independent check found no source; another page shows about 104,000 undated. |
| Oct 2026 | 97,169 | (calculated) | Back-calculated from the Nov figure and a "+6.98%" statement; about plus or minus 10 players from rounding. |
| Nov 2026 (S31 launch month) | 103,951 | (3rd-party) | Steam Charts via timesaver.gg; the same page reports a +30.95% monthly jump in average CCU in Season 30 (a statement in a row note, not a standalone observation). [timesaver.gg](https://timesaver.gg/blog/apex-legends-player-count) |

Observations are separated by months to years with different windows; no trend line or total is computed from them.

## 8.12 EA-reported and cross-platform figures

| Date or window | Figure | Scope | Evidence |
|---|---|---|---|
| 2019-02-09 to 02-10 | well over 2,000,000 concurrent (a floor) | All platforms, first weekend | (corroborated) ([ComicBook](https://comicbook.com/2019/02/12/apex-legends-hits-over-25-million-players-in-first-week)) |
| 2019-02-04 to 02-11 | more than 25,000,000 players | Unique accounts, first week | (corroborated), confirmed ([Engadget](https://www.engadget.com/2019-02-11-apex-legends-25-million-players.html)) |
| 2019-02-04 to 03-04 | 50,000,000 players | Anyone who launched the free game at least once | (corroborated) ([TechSpot](https://www.techspot.com/news/79023-apex-legends-surpasses-50-million-players-first-month.html)) |
| Date not retrieved | "70 million players" | Life-to-date; a PC Gamer headline only (date unverified) | (3rd-party) |
| FY21 (to 2021-03-31) | more than 100,000,000 players life-to-date on console/PC | All platforms | (official); the re-check used the same release, so it is not independent ([EA Q4 FY21](https://www.ea.com/news/electronic-arts-reports-q4-fy21-financial-results)) |
| April 2021 | 100,000,000 unique players | Cumulative, month-level date | (corroborated) |
| Season 8 (2021-02-09 to 03-31) | more than 12,000,000 weekly average players | All platforms, a floor | (estimate) (the independent check says the figure is in the same official release) |
| Quarter to 2021-12-31 | Apex monthly active players up more than 30% year over year (no absolute number) | All platforms | (official) |
| 2026 (to 2026-12-14) | 20,000,000 to 22,000,000 monthly players | All platforms, third-party range; source and method undisclosed | (estimate), low confidence; not an EA figure |

Cumulative unique accounts (25M, 50M, 100M) are life-to-date counts at different horizons; they are not active players and not comparable with Steam concurrency or with each other as a growth rate. EA does not publish an absolute Apex MAU or DAU in any retrieved release, and no absolute official player count after the April 2021 100M milestone was found. The EA statements below are qualitative:

| Window | Statement | Evidence |
|---|---|---|
| Q1 FY25 call (2024-07-30) | CFO acknowledged a year-on-year decline for Apex; not quantified | (3rd-party) |
| Q1 FY26 (to 2025-06-30) | Apex among areas performing better than expected; early momentum continues; no figures | (official); re-check used the same release |
| Q3 FY26 (to 2025-12-31) | Apex net bookings up double digits year over year; no dollar figure (financial, not a player count) | (official) |
| Q4 FY26 (to 2026-03-31) | Apex's strongest net-bookings quarter of FY26; full-year Apex bookings up double digits (financial) | (official) |
| FY22 guidance | Management expected Apex net bookings to approach US$1 billion; guidance, not an outturn | (3rd-party) |

## 8.13 Apex Legends Mobile (separate ecosystem)

Mobile was a separate title (Respawn with Tencent studios, EA-published) and is not part of the PC/console population.

| Metric | Value | Evidence |
|---|---|---|
| Service end | 2023-05-01; shutdown announced Feb 2023 (the independent check says the decision was announced 2023-01-31) ([Engadget](https://www.engadget.com/ea-apex-legends-mobile-battlefield-mobile-shutting-down-172943226.html?src=rss)) | (corroborated), confirmed |
| Launch-month installs (about 2022-05-17 to 06-16) | 15,400,000 installs | (3rd-party), unverifiable |
| Lifetime installs | 36,200,000 installs; other accounts give 34.4M and 47M | (DISPUTED); the independent check found 36.2M only in the recorded source. The same 36.2M value appears in the lifetime-revenue row from the same article URL, whose slug refers to earnings, so this installs row looks low-confidence (reading of the slug, an inference) |
| Lifetime revenue | US$36.2M (Mobilegamer.biz, an AppMagic-type estimate); US$40M (AppMagic-based, as of early Feb 2023); another account (outlet not identified) about US$55M | both (DISPUTED) |
| Net revenue, calendar 2022 | about US$29M (Appfigures); reported as the sixth highest-grossing mobile game of 2022 | (3rd-party) |
| Active players, DAU/MAU, concurrency | not retrieved | unavailable |

Installs are not unique or active players, and mobile figures are never added to Steam or EA counts.

## 8.14 Enforcement counts and context events

| Item | Figure or fact | Evidence |
|---|---|---|
| Cumulative cheater-account bans, early May 2019 | 770,000 (PC Gamer headline, dated by the independent check to Engadget 2019-05-03; correction C062 moved the row from 2024 to 2019) | (3rd-party); the original dating was CONTRADICTED, so treat the figure as uncertain |
| Cumulative bans by the 2024-03-19 update (S20) | almost half a million (approximate; start of the count unstated) | (estimate) |
| ALGS Year 3 NA Finals, March 2024 | Postponed after pros' PCs were hijacked mid-match; cause unconfirmed (remote code execution alleged); Respawn said the incident was unrelated to its anti-cheat. The row labels it a Year 3 event, which does not fit the Year 3 Championship date in 8.5, so the year label is unverified; the independent check puts the incident about 17 March. The row notes media blame cheating for the later Steam decline, but no retrieved source establishes causality | (corroborated), partially confirmed |
| 2024-03-15 | Respawn laid off 23 employees, mostly on the Apex team, within an EA restructuring | (corroborated), confirmed |
| April 2024 | About 50 UK-based contract QA workers for Apex reportedly let go | (3rd-party), partially confirmed |
| 2025-04-29 | EA cut about 300-400 staff including about 100 at Respawn; two early-stage projects cancelled; Respawn said Apex remains supported | (corroborated), confirmed |

The cumulative ban counts (not comparable with each other because the 2019 and 2024 figures have different, unstated starting points) are enforcement totals, not player counts. The context events are listed because they sit in the population dataset; none comes with a player-count effect, and no effect is inferred.

## 8.15 Population gaps, stated plainly

| Gap | Status |
|---|---|
| Daily Steam launch-window peaks for Season 25, Season 30 and Season 31, and for Seasons 10-13, 15, 17-20 and 23-27 (per the gap rows; some of these seasons have monthly or record readings in 8.10); December 2026 (month incomplete at the as-of date) | unavailable |
| Steam CCU before Nov 2020 | none exists (not on Steam) |
| Console (PlayStation, Xbox, Switch) concurrency or active players | unavailable; not publicly published |
| All-platform concurrency or MAU/DAU after 2019 (apart from the third-party 2026 range) | unavailable |
| EA-reported players Feb to Apr 2019 beyond the 25M, 50M and 2M figures | one placeholder row unavailable |
| Apex Legends Mobile active-player counts | unavailable |
| Headline-only Steam record rows for Season 14, Season 16 and April 2026 hold no value (values for S14 and S16 come from other rows in 8.10) | unavailable |

## 8.16 What this chapter does not conclude

- It does not state a total player count for any date. Steam values are a subset, cumulative accounts are life-to-date, and the 2026 20M-22M range is an undisclosed third-party estimate.
- It does not say a season, event, mode, legend rework or balance patch raised or lowered concurrent players. The analysis found zero eligible pre/post pairs, and launches bundle many simultaneous changes.
- It does not interpret ALGS winners, compositions or weapon kills as evidence of general strength, and it does not extrapolate from the retrieved ALGS events to other events.
- The unexplained spread among the Season 9 launch readings (241,882 to 330,879) is, per the row notes, probably rolling records read at different times (not reconcilable without tracker history); the data cannot resolve it and it is not a population fact.
- Steam daily peaks, monthly peaks, 30-day averages and rounded media figures are different aggregations, so the "rise" and "fall" in section 8.10 are sequences of dated observations, not a measured curve.

# 9. Historical Meta, Balance Analysis, Rankings and Game-State Reconstruction

This chapter reports which Legends, weapons and compositions the rows record as most picked in each period (a retrieval-limited reading, not a claim of dominance), the documented balance problems and corrections, what the data can say about whether balance "improved", and how per-season game states are reconstructed and compared. The recurring finding: the database is strong on *what Respawn changed and when* and weak on *what players used*. Usage evidence covers only some seasons, comes from self-selected trackers, and never links to a balance change.

## 9.1 Ground rules for reading the meta evidence

* **Four different "pick" quantities are never merged:** tracker player pick share (share of players that a tracker follows), squad presence (share of recorded squads containing a Legend), ALGS team-game presence (share of professional team slots), and Predator-lobby share. Pick rate is not win rate, and neither is a strength ranking.
* **Developer metrics differ from tracker metrics.** EA's Designer's Notes define pick rate as selections divided by times the Legend was *available* to be selected, and encounter win rate as fights won divided by total fights ([27.1 notes](https://www.ea.com/games/apex-legends/apex-legends/news/27-1-designers-notes), pick-rate definition official; encounter-win-rate definition 3rd-party, single source; both were read through a search summary and the exact EA page is not pinned). Tracker figures in this chapter use other, often unstated, denominators.
* **Evidence grade (this chapter's own descriptive scheme, an inference, not a database field):** G1 = numeric tracker or event-table rows exist for the period (still 3rd-party and population-limited); G2 = outlet commentary or tier lists only (opinion); G3 = only developer action or patch-note direction; G4 = nothing retrieved.
* A season row's status (mostly official) vouches for dates and names, not for the commentary in its `meta_summary`; I treat that commentary as outlet opinion unless it cites a figure.
* The analysis found **zero** eligible pre/post pairs (same source, scope and tier observing a Legend before and after a dated change). No statement here says a buff or nerf changed popularity; where an observation follows a change, only the order in time is reported.

## 9.2 Meta by period

### 9.2.1 What usage evidence exists

| Dataset | Rows | Usable content | Evidence |
|---|---:|---|---|
| `legend_pick_rates` | 213 | 63 are UNAVAILABLE placeholders; 114 3rd-party, 23 DISPUTED, 8 estimate, 3 corroborated, 1 official (a developer statement with no number), 1 inference | 115 numeric source-backed (3rd-party or corroborated) observations in 49 observation sets; the numeric DISPUTED and estimate rows are not in that 115; **0 sets** have the 8+ Legends needed for a concentration index |
| `legend_performance` (win rate etc.) | 62 | 42 UNAVAILABLE; 20 assessable rows (11 3rd-party, 5 estimate, 4 DISPUTED); source-backed rows only for S24, S26, S30, S31 | No official or corroborated win rate |
| `legend_compositions` | 17 | 9 UNAVAILABLE; 8 rows, all ALGS (2022-2024 events) | 3rd-party, one estimate, one DISPUTED pair |
| `weapon_usage` | 9 | All 9 UNAVAILABLE | No source-backed weapon pick or usage rates were retrieved |
| `competitive_meta` | 129 | Placements, rule changes, a few Legend and weapon rows; 14 UNAVAILABLE | 2 official, 29 corroborated, 55 3rd-party, 15 DISPUTED (plus 14 estimate, inference or calculated rows) |

Numeric tracker pick-rate rows exist for 13 of 32 seasons (S09, S11, S16, S20-S26, S28, S30, S31; S28 is a single estimate and S26 is mostly DISPUTED). ALGS event tables add rows, placed by event date, for S13, S18, S21, S23 and S27. Seasons S00-S08, S10, S12, S14, S15, S17, S19 and S29 have no numeric pick-rate row.

![Best-covered single pick-rate set: Sportskeeda, S25 (May 2025), general BR, all tiers. A self-selected tracker subset, not the whole player base.](../figures/F12_pick_rates_best_set.png)

### 9.2.2 Most-picked Legends and weapons per period, as retrieved (no dominance claim)

Percentages are quoted as retrieved. Tracker populations are not the whole player base, windows are often unstated, and two outlets can disagree for the same season. Row-level evidence notes are in `legend_pick_rates` and `competitive_meta`.

| Period | What the rows support | Grade / evidence |
|---|---|---|
| S00 (from 2019-02-04) | One pro's early tier list rated Wingman, Mastiff and Kraber S-tier. The first balance update (March 2019) cut Wingman rate of fire 3.1 to 2.6 rps (figure taken from press summaries) and slowed Peacekeeper's rechamber rate ([EA](https://ea.com/games/apex-legends/news/live-balance-update-march-2019), official). Gibraltar and Caustic were buffed on 2019-04-16, a date that falls in S01 (the April patch row is DISPUTED on its version label only). | G2/G3; season row corroborated |
| S01-S05 | Commentary only, no rates. S01 meta called stale: Pathfinder, Wraith, R-301, Wingman (Dot Esports). S03: Charge Rifle widely called overpowered. S04: PC Gamer judged Revenant unable to displace the Wraith/Pathfinder core. S05: outlets expected Loba to displace Pathfinder; GamesRadar called Wraith the best Legend. | G2 (3rd-party) |
| S06-S10 | S07: tier lists conflict (DBLTAP S-tier Wraith, Gibraltar, Bloodhound; EssentiallySports Lifeline A, Bangalore B, Octane C, Rampart D). S08: lists disagree; Dexerto reported a developer confirming Wraith was no longer the most popular Legend (no figure). S09: Octane 14.5% in one tracked-player article ([GameRevolution](https://www.gamerevolution.com/?p=687454)); loot pool described as shotgun-heavy. S06 and S10: dominant picks not established. | G2; one G1 row (3rd-party) |
| S11 | Ash 15.4%, Octane 10.9%, Wraith 10.1%, Bloodhound 8.8% ([Dot Esports](https://dotesports.com/apex-legends/news/all-apex-legends-character-pick-rates)); [esports.gg](https://esports.gg/guides/apex-legends/apex-legends-pick-rates/) gives the same top three. Window and tracker not stated. The independent check could not find the Dot Esports Ash 15.4% or the esports.gg Wraith 10.1% figure (UNVERIFIABLE). A Dexerto row (season not assigned) says Wraith regained the most-popular spot at 11.7% after the Escape update, which conflicts with Ash leading. The S11 season row's own text says no rate data was retrieved, so the season row and these pick-rate rows disagree. | G1 (3rd-party, conflicting) |
| S12-S15 | S12, S14: direction of change only. S13: launch tier lists favour Gibraltar, Valkyrie, Bloodhound (opinion). **ALGS Year 2 Championship (Raleigh, 2022-07-10):** Valkyrie 98.05% of group-stage picks ([GameNGuide](https://www.gamenguide.com/articles/103267/20220708/apex-legends-pros-picking-valkyrie-algs-98-percent-time.htm), corroborated; stage and denominator not defined), Gibraltar 72.39%, Caustic 50.03% (3rd-party, one outlet). S15: Octane the top overall pick per AFK Gaming (season-row narrative). | G2 + ALGS G1 |
| S16 | Two outlets disagree on the leader: AFK Gaming has Wraith 11.6, Octane 11.2, Pathfinder 10.8; Attack of the Fanboy has Pathfinder 13.1, Octane 10.1, Wraith 9.5 (both 3rd-party; windows unstated; the independent check found Octane at 10.1% in one May 2023 snapshot but reported the article as listing 10.8%, so that value's attribution is uncertain). Season row (corroborated): Seer and Bloodhound took the heaviest nerfs to curb the scan meta; Wraith, Pathfinder and Mirage were buffed. | G1, conflicting |
| S17-S19 | S17: support Legends gained pick share under the new ranked rules (outlet headlines, no figure; the link to the ranked changes is the outlets' attribution, not tested here). S18-S19: patch-note direction only. **ALGS Year 3 Championship (Birmingham, 2023-09-10, final-day date inferred from a 2023-09-11 article):** Bangalore+Catalyst+Horizon was the top composition at 42.06% ([Dexerto](https://dexerto.com/apex-legends/these-3-legends-are-absolutely-dominating-apex-legends-algs-championship-2284249)), 43.24% (Charlie Intel) or 40.97% (esports.gg, after group matches) (DISPUTED); separate esports.gg rows give Catalyst 77% and Bangalore 75% (rounded; event and stage are not identified in the rows, so the Year 3 placement is by article context only). | G2/G3; ALGS G1 |
| S20-S22 | S20 (2024-02-20): Octane 8.5, Seer 7.4, Pathfinder 7.3, Wraith 7.2, Bangalore 7.1. S21 ranked-players snapshot ([Destructoid](https://destructoid.com/apex-legends-pick-rates-ranks-continue-to-dominate-by-pathfinder-lifeline-octane)): Pathfinder 10.0, Lifeline 9.2, Octane 8.5, Bloodhound 7.3 (exact window and ranked-tier filter not retrieved; its Octane 8.5 equals the S20 Dot Esports value, which the row notes flag as possible conflation); a second site gives two different S21 Lifeline values, 10.2 and 6.8 (DISPUTED). EWC 2024 finals: Bangalore present in 98.85% of matches (team presence, not pick rate). S22 (2024-10-14): Pathfinder 14.3, Lifeline 8.0, Bangalore 6.3, Octane 6.0, Wraith 5.1. | G1 (3rd-party) |
| S23-S25 | S23 Master+Predator ranked, four Legends only: Horizon 6.5 (independent check UNVERIFIABLE), Conduit 2.2, Catalyst 0.7, Vantage 0.4. **ALGS Year 4 Championship (Sapporo, 2025-02):** Gibraltar 99.5% (DISPUTED; the independent check could not confirm the value), Rampart 67.33% ([Sportskeeda](https://sportskeeda.com/esports/5-most-picked-legends-algs-year-4-championship-2025); neither tracker nor denominator stated); Sportskeeda calls Mastiff the most-used shotgun at 637 kills in the first three days (a kill count, not a pick rate; independent check UNVERIFIABLE). S24: Ash became the most-picked Legend after launch (esports.gg, about 4.5% to 26.2%, tracker and window unstated, so not stored as a row); S24 split 2: Ash 19.6% (the row notes flag possible conflation with Setup.gg's S26 Ash 19.6%). S25 ([Sportskeeda, May 2025](https://www.sportskeeda.com/esports/apex-legends-pick-rates-all-legends-tierlist-may-2025)): Ash 22.7, Sparrow 12.6, Pathfinder 9.6; Seer 0.3, Caustic 0.4, Catalyst 0.5. | G1 (3rd-party) |
| S26-S27 | S26: Ash tops charts at 18.4% (Sportskeeda, DISPUTED) and 19.6% (Setup.gg, DISPUTED), about 20% vs 10.8% for the runner-up (esports.gg, estimate, rounded); Predator lobbies 28.1% (GameRiv, 3rd-party). Outlets disagree on Bangalore (11.7 vs 6.5) and Caustic (10.3 vs 7.9) (DISPUTED). **ALGS Year 5 Championship Global Finals (2026-01-18, [tracker](https://apexlegendsstatus.com/algs/Y5-Split2/ALGS-Championships/Global/Finals/Finals)):** Bangalore 47.22%, Valkyrie 40.56%, Caustic 29.44%, Wattson 19.44% (3rd-party; share of team slots). A Crypto figure of 38.89% from the same tracker is still stored as a 3rd-party row, but a later row reports Crypto absent from the Global Finals table (that row is DISPUTED with no value, so treat the 38.89% as unreliable). Under the rolling ban rule Caustic was removed in 3 of 4 Day-1 group-stage sets, implying it was most picked (inference, no figure). | G1 (3rd-party; S26 tracker rows mostly DISPUTED or estimate) |
| S28-S29 | S28: EA Designer's Notes attributed to S28 (page identity inferred from a search summary) say Bloodhound had the lowest pick rate from Gold upward and Rampart sat near the bottom at every skill level (the Rampart row is DISPUTED on date; no number retrieved); Catalyst's S28 buff did not stick, since EA's S29 notes say her pick rate rose only slightly (via a search summary). Gibraltar at or below about 2% across S25-S28 (EA 28.1 chart read, estimate). S29: Conduit "spiked to the top of pick rates" and was nerfed at midseason; Ballistic sat near the bottom and was buffed (3rd-party). EA's 29.0 notes are summarised as calling Octane a perennial number-one pick, which conflicts with 27.1 calling him below average (DISPUTED). | G3 (some G2) |
| S30 | esports.gg table dated 24 August (year inferred as 2026 from S30 timing; [source](https://esports.gg/guides/apex-legends/apex-legends-tier-list/)): Axle 25.2%, Loba 22.8% (corroborated), Seer 11.0, Pathfinder 9.3, with win rates 49.0, 50.3, 49.5, 50.0 (definition unstated). Predator top-100 snapshot 2026-08-31: Axle 23.3% pick, 50.4% win over 156,099 games (3rd-party, unverified). Bloodhound: 9.9% all tiers vs 1.3 / 0.8 / 0.5 in Platinum / Diamond / Master+Predator on one site; definitions unstated and one row independent-check UNVERIFIABLE. ALGS Y6 Split 2 Playoffs (2026-11-01): legend picks UNAVAILABLE. | G1 (3rd-party) |
| S31 (running) | Players tracked by Apex Legends Status, as cited by [timesaver.gg](https://timesaver.gg/blog/apex-legends-tier-list), 2026-12-10: Pathfinder 13.5, Octane 7.8, Mad Maggie 7.1 (independent check UNVERIFIABLE), Loba 6.3. [Metabot](https://metabot.gg/en/apex-legends/tier-list) squad presence (not pick rate): Octane about 33%, Pathfinder 26.9% (its ranked page: Octane 32.1, DISPUTED). Predator top-100 on 2026-11-03 ([Epic Carry](https://epiccarry.com/blogs/apex-legends-tier-list/)): Pathfinder 16.4, Octane 8.2, Valkyrie 0.9, with Predator win rates of 52.9, 50.5 (independent check UNVERIFIABLE) and 56.3 against a stated 49.7 mean (a boosting-service page; the Predator scope was not explicit in the snippet the independent check saw). Weapon signal is developer action only (9.3). Third-party tier lists are opinion. | G1 + G3 |

**Reading the S31 Predator figures:** of the three Legends, Valkyrie has the lowest pick (0.9%) and highest win rate (56.3%), while Pathfinder has the highest pick (16.4%) and a middle win rate (52.9%; Octane, at 8.2% pick, has the lowest, 50.5%). A 0.9% pick share also implies a small sample, so the 56.3% may be noisy. This illustrates that pick and win rate are different quantities; it is not evidence about strength.

### 9.2.3 Compositions

All composition evidence is ALGS-only. No public or ranked composition rows exist (`legend_compositions`: 9 of 17 rows UNAVAILABLE, including the Year 5 and Year 6 composition rows).

| Event | Composition | Presence | Evidence |
|---|---|---:|---|
| ALGS Year 2 Championship (Raleigh 2022) | Caustic+Gibraltar+Valkyrie | 46.89% (AFK Gaming); 30% for NA playoffs only (esports.gg) | 3rd-party; NA figure estimate; denominators differ |
| ALGS Year 2 Championship | Gibraltar+Seer+Valkyrie | 13.85% | 3rd-party |
| ALGS Year 3 Championship (Birmingham 2023) | Bangalore+Catalyst+Horizon | 42.06 / 43.24 / 40.97% | DISPUTED across three outlets |
| ALGS Year 4 Split 1 Playoffs (2024) | Bangalore+Bloodhound+Caustic | 52.87% | 3rd-party; URL attribution "best match" |

### 9.2.4 Weapons

No source-backed weapon pick or usage rate was retrieved (`weapon_usage`, 9 of 9 UNAVAILABLE). The only usage figures are event kill counts, which measure kills, not pick rate: at the ALGS Year 5 Championship, R-99 1,007, G7 Scout 494, Triple Take 266, RE-45 231, Volt 190, frag grenade 142, Bocek 132, Mozambique 85, C.A.R. 74 ([Esports Insider](https://esportsinsider.com/2026/01/algs-most-popular-weapons-year-5-championship), 3rd-party; the sixth-ranked weapon was not captured). At Year 4, Sportskeeda reports Mastiff with 637 kills in the first three days despite a nerf shortly before the event (3rd-party, patch not identified; the independent check found no result mentioning the figure or the nerf, UNVERIFIABLE). Weapon dominance on public servers is not established for any season. The weapon rows that exist are balance actions (9.3).

### 9.2.5 Classes and "meta" labels

The database makes no class-level usage claim. Only qualitative statements exist: S17, support Legends gained pick share (outlet headline); S23, the support class benefited from the launch patch; S24, assault Legends Ash and Ballistic dominated public play (3rd-party). The current roster (Skirmisher 8, Support 6, Recon 5, Assault 5, Controller 4) shows who exists, not who is played, and Valkyrie's and Horizon's pre-S16 classes remain DISPUTED (Appendix I, AF-31).

### 9.2.6 Public vs ranked vs professional

Where one Legend has both professional and public figures, the numbers differ sharply, but **windows, trackers and denominators differ, so no ratio is computed**. ALGS shares are over team slots; public shares are over tracked players.

| Legend | ALGS / pro figure | Public / tracker figure | Evidence |
|---|---|---|---|
| Gibraltar | about 100% NA playoffs (undated; Year 2 era inferred from a related headline); 99.5% Year 4 Championship (DISPUTED) | 3.6% casual (corroborated, [esports.gg](https://esports.gg/news/apex-legends/analysis-gibraltar-pick-rate-apex-legends)); 0.8% in S26; at or below about 2% across S25-S28 (estimate) | different eras |
| Seer | 83.03% (ALGS NA, event unspecified; the row note places the same coverage in a Seer-era split) | 0.3% (S25) | 3rd-party; the ALGS event is not dated in the rows, so the two figures are not shown to be contemporaneous |
| Catalyst | 48.63% (ALGS NA, event unspecified) | 0.5% (S25) | 3rd-party; ALGS event not dated, so not shown to be contemporaneous |
| Bangalore | 47.22% (Y5 Finals) | 6.3% (S22) and 11.7% (S26, DISPUTED vs 6.5%) | 3rd-party; different events and seasons |

Ranked-tier resolution is almost absent: 15 tier-level pick observations cover bronze, gold, platinum, diamond, a combined Master+Predator bucket and Predator, each a partial list of only a few Legends from individual sites. No S31 per-tier table was retrieved, and the planned tier heatmap (F13) was not generated because there were fewer than 5 Legends with a tier observation, or fewer than 20 tier observations in total (15 observed). S26 Ash at 28.1% in Predator lobbies against 18.4-20% across all tiers is a scope difference, not a contradiction. ALGS pick figures from Year 5 onward are also likely shaped by the rolling legend-ban rule introduced in Year 5 (rule row corroborated), so they may not be like-for-like with earlier events (inference).

## 9.3 Documented balance problems and corrections

Each row records a problem the sources describe and the response on record. No row claims the response worked: popularity data around these dates is too sparse (zero eligible pairs).

| When | Documented problem | Response on record | Evidence |
|---|---|---|---|
| 2019-03 / 04 | Developers judged large-rig Legends (Caustic, Gibraltar, Pathfinder) underpowered (official, via search summary); no developer rationale is recorded for the Wingman and Peacekeeper nerfs | Wingman and Peacekeeper nerfs; hitbox changes held back, then 10% damage-reduction passives for Caustic and Gibraltar after the April patch notes said they were still behind | March: official; April patch row DISPUTED on version label only |
| S03, S06, S08 | Charge Rifle overpowered in its first weeks (S03); Devotion nerfed within 2 days of reaching floor loot (S06); Wraith win rate (S08) | Two rapid Charge Rifle nerfs (narrative only; the weapon-change table holds just the "added" row); Devotion hotfix (2020-08-20, patch row official); Wraith hitbox enlarged, no numbers, season attribution ambiguous (may be the same change as an S09 row) | mostly 3rd-party commentary |
| S12 | SMG "secret" nerfs | Four reverts recorded (Volt, Alternator, R-99, Prowler); the Prowler row is corroborated | 3rd-party / corroborated |
| S13 | Weapon pass: 21 weapon rows (10 nerfs) | Kraber body damage 145 to 140, headshot multiplier 3.0 to 2.0 | Kraber rows corroborated; of the 21 S13 weapon rows, 6 are official, 3 corroborated and 12 3rd-party |
| S16 | Scan-heavy meta | Seer and Bloodhound heaviest nerfs; the class-system overhaul is recorded as about 19 per-Legend class rows (Horizon and Valkyrie rows DISPUTED) | season row corroborated; class rows mostly corroborated; the Seer and Bloodhound nerf rows are 3rd-party with values not retrieved |
| S24 to S26 | Ash rose from low-pick to most-picked; two sequential nerfs reported in S24 | S26 (2025-09-16): dash cooldown 8 to 12 s; esports.gg ties it to about 20% pick rate (an outlet's framing, rounded figure) | 3rd-party; independent check CONFIRMED |
| S27 | Launch tuning appeared to weaken staple weapons (inference from the reversal) | 27.1 (2026-01-06): Prowler burst-delay increase reversed (a related burst-delay row is DISPUTED); R-301 14 to 15, Flatline 19 to 20 | patch row official; R-301 and Flatline rows corroborated; revert row 3rd-party |
| S28-S29 | Catalyst, Bloodhound, Fuse low-pick; then a Conduit spike | S28 buffs; Conduit nerfed 2026-06-22; Ballistic buffed; Axle nerfed within two months of release | 3rd-party; Catalyst non-effect via EA S29 notes |
| S30 | Axle (and Seer) | Nerfed at launch and again at 30.1 (2026-09-15); a further Axle change is dated 2026-10-01 (row labelled official, but the cited page is the S31 Cipher notes thread, so the pairing is unconfirmed). That Axle stayed dominant is an inference from repeated nerfs. | 3rd-party / inference |
| S31 | C.A.R. "dominating close range" per games.gg and pley.gg; GameRiv reports that designers tied Prowler and Nemesis nerfs to rising usage and win rate (3rd-party summary; the official notes were not retrieved) | 2026-12-09: C.A.R. body damage 14 to 13 plus slower reload, wider hipfire, longer first draw; Nemesis magazine 20 to 16 (rows conflict on magnitude, DISPUTED); 2026-12-10: Crypto EMP shield damage capped at 50 | corroborated / 3rd-party; official EA notes for the 12-09 update not retrieved, date 12-09 vs 12-10 differs by source ([games.gg](https://games.gg/apex-legends/guides/apex-legends-car-nemesis-nerf-patch-notes/)) |

C.A.R. has the most documented nerf rows of any weapon (13 source-backed, plus one non-balance row); one of its S19 damage rows is DISPUTED. These are rows, not distinct changes: 10 of C.A.R.'s 13 nerf rows are dated 2026-12-09 and several of them record the same 14 to 13 body-damage change.

**Corrections that touch balance rows** (full list in Appendix H):

* C011-C015: five class-change rows (for Bloodhound, Gibraltar, Lifeline, Pathfinder and Wraith, held in the Bloodhound file) were re-dated from 2021-11-02 to S16 (2023-02-14), medium confidence, so they sit with the other S16 class-system rows.
* C042: a Newcastle row whose source text contradicted itself ("reduced from 25% to 75%") was reclassified "other" with no numbers.
* C060: an Ignite mid-season Legend row whose recorded buff direction appeared reversed was set to "other" and DISPUTED.
* C061: Wattson's passive shield regen row was relabelled (regen doubled, a buff).
* C080-C082: transformative flags for S24 and S29 were set true on inference, and S31 left unassessed.
* AF-06 and AF-07 were checked and left unchanged: Mad Maggie fire damage taken 100 to 50 and Charge Rifle selectfire penalty 40 to 25 are buffs as recorded.
* The independent ledger covers `legend_changes` (72 claims: 27 confirmed, 12 partly, 18 unverifiable, 12 not checked, 3 contradicted) and `weapon_changes` (60 claims: 22 confirmed, 20 partly, 11 unverifiable, 6 not checked, 1 contradicted).

## 9.4 Has balance improved over time?

**The data cannot quantify this.** No balance-quality metric could be computed: pick-rate concentration needs a set of 8 or more Legends and none exists, cross-tier correlation is insufficient, pre/post effects have zero pairs, and TTK trend was deliberately not computed because the weapon set differs by season. What exists is counts of documented changes, which measure retrieval as well as activity.

| Era | Legend buffs | Legend nerfs | Weapon buffs | Weapon nerfs | Legend rows / weapon rows |
|---|---:|---:|---:|---:|---:|
| S00-S10 | 8 | 10 | 2 | 8 | 25 / 21 |
| S11-S20 | 19 | 27 | 17 | 40 | 108 / 102 |
| S21-S30 | 63 | 21 | 26 | 28 | 125 / 85 |
| S31 (running) | 11 | 6 | 9 | 30 | 28 / 58 |

Counts are rows after excluding UNAVAILABLE placeholders and group rows (310 Legend rows, of which 282 are source-backed; 288 weapon rows, of which 259 are source-backed). 24 Legend and 22 weapon rows have no season and are excluded from the table. Other classifications (rework, new, bugfix, mixed, removal, revert, other) make up the remainder of each era's row total. The counts are rows, not distinct changes: one patch change can appear in several rows (for example the S31 C.A.R. damage cut), which inflates the S31 weapon figures in particular. The Legend rows include DISPUTED, estimate and RECALL_UNVERIFIED rows (the per-Legend and per-weapon rankings in 9.5 use the source-backed subset).

What the counts can and cannot support:

* **Supported:** the documented direction of changes differs by era. Legend changes lean toward nerfs in S00-S20 and toward buffs in S21-S30, and among S31's weapon buff and nerf rows nerfs outnumber buffs 30 to 9. These are descriptive counts of retrieved rows.
* **Not supported:** that a more buff-heavy era was healthier or less healthy, or that fewer nerfs mean a better-balanced game. A buff row records a developer action, not an outcome. Rows are unweighted by magnitude, and retrieval depth differs by season (the analysis notes S12-S31 profiles had fewer sources per season than S00-S11). S10 and S11 show only 1-2 documented patches (S10 has 3 Legend and 3 weapon rows, S11 none); the data cannot say whether that is a retrieval gap or a quiet period.
* **Evidence quality of the change rows (shares of assessable rows, placeholders excluded):** `legend_changes` is 11.8% official and 14.8% corroborated (6.1% DISPUTED); `weapon_changes` is 17.4% official and 17.4% corroborated (5.2% DISPUTED); about 96% and 95% cite some source.
* **Developer claim, untested here:** EA said in the S28.1 post that must-pick duos or trios had nearly disappeared over the prior 12 months ([forum post](https://forums.ea.com/blog/apex-legends-game-info-hub-en/let%E2%80%99s-talk-about-weapons-and-legend-meta-s28-1/13318215), official statement, read through a search summary rather than the full page). The database holds no data to test it. Designers also say capacity limits how many Legends get meaningful buffs per season ([AMA recap](https://forums.ea.com/blog/apex-legends-game-info-hub-en/legend-meta---dev-ama-recap/13008512), official; season not stated). Appendix B has per-Legend buff, nerf and rework counts.

Cadence context (not balance): 112 distinct dated live patches, mean gap 25.9 days (bootstrap 95% CI 21.6-30.5; median 17), an upper bound because the registry is a retrieved subset. Season length averaged 92.9 days (S01-S30), with no significant difference between halves (Mann-Whitney p = 0.214).

![Patches documented and balance adjustments per season. Counts reflect retrieval depth, not true change volume.](../figures/F02_patches_and_balance_per_season.png)

![Retrieved Legend buff, nerf and rework rows by Legend. Sparsely retrieved Legends are under-counted.](../figures/F03_legend_balance_by_legend.png)

## 9.5 Rankings (summary of Appendix D)

Appendix D contains the full lists. Every ranking states its metric, population and filter, and no subjective strength ranking is made.

| Ranking | Population and filter | Top entries | Caveat |
|---|---|---|---|
| Most documented Legend buffs | Source-backed `legend_changes` (official, corroborated, 3rd-party), non-group | Newcastle 14, Revenant 10, Vantage 10, Mad Maggie 7, Crypto 7 | Counts documented rows, a lower bound; not weakness |
| Most documented Legend nerfs | same | Conduit 7, Axle 6, Valkyrie 5, Seer 5, Crypto 4, Revenant 4 | not strength |
| Most reworks | same | Crypto 9, Revenant 5, Mirage 4, Pathfinder 4, Bloodhound 4 | includes class reassignments (S16) as well as kit reworks |
| Most documented changes (any type) | same | Crypto 20, Newcastle 20, Revenant 19, Bloodhound 12, Ash 11 | retrieval effort varies by Legend |
| Weapons most adjusted | Source-backed `weapon_changes` | C.A.R. 13, Wingman 10, Nemesis 9, Peacekeeper 9, R-99 9 | retrieval-dependent |
| Weapons most nerfed / buffed | same | Nerfs: C.A.R. 13, Nemesis 9, Wingman 8, 30-30 8. Buffs: Mastiff 6, Havoc 5, Prowler 4, Charge Rifle 4, Peacekeeper 4 | not power |
| Seasons with most Legend adjustments | buff + nerf + rework + mixed rows, a narrower count than the era table | S16 26, S31 25, S29 20, S30 17, S23 16 | **documentation density**; S31 is incomplete |
| Seasons with most weapon adjustments | buff + nerf + rework + mixed rows | S31 41, S13 14, S30 13, S29 11, S18 10 | same |
| Pick rates | Only **inside one source set**, never merged | Sportskeeda S25: Ash 22.7, Sparrow 12.6, Pathfinder 9.6 (6 Legends listed) | partial list; population is a tracker subset |
| Popularity change | Same source domain, scope, tier and metric | **None computable** | no Legend has two comparable windows |

Seventeen seasons carry a "transformative" flag. That flag is a research inference and not a published classification. The season rankings are counts of retrieved rows, so they cannot show which season changed the game most.

## 9.6 Game-state reconstruction

### 9.6.1 What a snapshot is

`data/game_state_snapshots.json` holds one reconstructed state per season (S00-S31, 32 snapshots), built by `scripts/consolidate.py`. Each snapshot has: the season profile (name, dates, meta summary, headline changes); `reconstruction_level` and `component_availability`; lists of available Legends, weapons, maps and game modes; ability, stat, upgrade and weapon-stat rows; ranked-rule, event and patch rows for that season; and the loot pool. The human-readable table is `report/encyclopedia/game_states.md`.

### 9.6.2 Reconstruction levels

Six components are tested: abilities, weapon stats, ranked rules, events, patches and season profile. Per `consolidation_report.json`: **full 15, partial 17, minimal 0** (the "minimal" level is defined as no component present and never occurs).

* Full: S02-S09, S11-S13, S19, S20, S26, S31.
* Partial: S00, S01, S10, S14-S18, S21-S25, S27-S30. The missing component is ranked rules (S01, S10, S14-S16, S18, S22-S25, S27, S28, S30), events (S17, S29) or both (S00, S21).

**Qualifier.** The code marks a component available if it has *any* row, including UNAVAILABLE placeholders, RECALL_UNVERIFIED rows and DISPUTED rows. The encyclopedia wording ("source-backed") is stricter than the test. My recount requires at least one official, corroborated, 3rd-party or calculated row per component. By that test only **7 of 32** seasons are fully covered (S02, S03, S13, S19, S20, S26, S31). Ranked rules are placeholder-only or absent in 21 seasons and events in 12. For example, S11 is "full", but its only event row is an UNAVAILABLE placeholder ("Holo-Day Bash candidate", from model memory) and its only ranked-rule row is a 3rd-party forum claim of a 175 RP kill cap, which conflicts with the S11 season text saying kill points were uncapped. Row quality is also thin: ability rows source-backed in S00 are 2 of 26, in S11 4 of 57 and in S31 27 of 84 (most are RECALL_UNVERIFIED); weapon-stat rows source-backed are about a quarter in S06-S11 (28 of 112 in S11) and 211 of 417 in S31.

![Coverage matrix: rows per dataset and season. Grey cells mean no source-backed row.](../figures/F10_coverage_matrix.png)

### 9.6.3 The carry-forward rule

For structural values (abilities, Legend stats, upgrades, weapon stats, loot-pool entries) the snapshot takes, per key, the row with the latest `valid_from_season_id` that is at or before the season and whose `valid_to_season_id` has not passed, with ties broken by better verification status (`state_at`). Availability lists include a Legend, weapon or map once its release season has been reached. Events, patches and ranked rules are matched by `season_id` and are not carried. **Pick rates, win rates, population, ALGS statistics and rank distributions are never carried forward**: each is a dated observation in its own dataset, and a snapshot only carries the season's narrative `meta_summary`.

### 9.6.4 How to compare two seasons

1. Check both `reconstruction_level` values and the strict component counts above.
2. Diff availability lists. Additions are meaningful; **removals never appear** (see limits).
3. Diff stat values only where both rows are source-backed and not DISPUTED. "Unchanged" can mean "no change row was retrieved".
4. Date changes from `legend_changes`, `weapon_changes` and `patches`; a snapshot diff is a net, undated difference.
5. Never diff pick rates across seasons unless the same source set, scope, tier and metric exist on both sides, and never treat ranked rule sets as like-for-like.

### 9.6.5 Worked comparison: S11 "Escape" vs S31 "Cipher"

S11 ran 2021-11-02 to 2022-02-07 (98 days) and is a "full" snapshot; S31 started 2026-11-03 and is running as of 2026-12-18 (full). The S11 season row (official for dates) lists Ash, the C.A.R. SMG and Storm Point as its new content; S31 adds no Legend and no map and lists Akimbo Wingman as its new weapon.

| Component | S11 | S31 | Change and evidence |
|---|---|---|---|
| Legends available | 19 | 28 | +9: Mad Maggie S12 (corroborated), Newcastle S13, Vantage S14 (official), Catalyst S15 (corroborated), Ballistic S17, Conduit S19, Alter S21, Sparrow S25, Axle S29 (all official) |
| Weapons available | 29 | 37 | +8: Throwing Knife S14 (status "removed"), Nemesis S16, Akimbo Mozambique and Akimbo P2020 S22 (2024-08-06), EPG-1 S23, RE-45 Burst Elite S26, Hemlok Breach Elite S28 (official, status "removed"), Akimbo Wingman S31 (official). Several are variants or special weapons (Throwing Knife, the Elite variants, the three Akimbo entries). All except Hemlok Breach Elite and Akimbo Wingman are corroborated. |
| Battle Royale maps | 4 | 6 | +Broken Moon S15 (2022-11-01), +E-District S22 (2024-08-06), both corroborated. Variants listed in S31: Olympus post-S27 update (corroborated), Worlds Edge night (S30, DISPUTED), E-District night (3rd-party; one 3rd-party row says it was pulled 2026-11-06). |
| All "maps" in list | 16 | 24 | S11 = 4 BR, 11 Arenas, training area; S31 = 6 BR, 3 variants, 12 Arenas (+Habitat 4, RECALL_UNVERIFIED), 2 Control maps (3rd-party), training area. Not a measure of playable maps. |
| Game modes in list | 28 | 36 | 8 dated additions: Control S12 (official), Mixtape S16, Team Deathmatch S16 (corroborated), Straight Shot S20 (corroborated), Knockout S22 (removed 2024-10-08), Launch Royale S23, Arenas Duels S25, Wildcard S26 (official). The other 19 entries have no intro season and appear in both. |
| Events (season-matched) | 1 placeholder (UNAVAILABLE) | Winter Express 2026 (2026-12-08 to 2027-01-05, corroborated) | not comparable |
| Patch ids | 2 (launch official; ranked corroborated) | 9, of which one (2027-01-05 midseason) is announced, not live | density, not change volume |
| Ranked rules | 1 row (3rd-party claim) | 19 rows | S31: entry costs Rookie 0, Bronze 10, Silver 20, Gold 38, Platinum 48, Diamond 65, Master/Predator 90 (official help page, undated); Diamond+ Legend bans (official patch notes); a Level 20 entry gate (3rd-party row citing the EA roadmap). **Not like-for-like with S11.** Number of bans per match (2) is pley.gg only; placement RP table and the Split 2 reset are UNAVAILABLE. |
| Structural stat rows | 112 weapon, 89 Legend; 56 and 65 are UNAVAILABLE | 417 weapon, 160 Legend; 134 and 108 are UNAVAILABLE | Of 18 weapon and 18 Legend stat keys source-backed on both sides, 14 and 13 are identical and 4 and 5 differ |

Net differences where both values are source-backed (not dated changes):

| Item | S11 | S31 | Note |
|---|---|---|---|
| Kraber body damage | 140 | 150 | An S13 row has 145 to 140 (corroborated), so the S11 value is probably mis-dated (inference); treat it with caution |
| RE-45 body damage | 12 | 14 | 3rd-party both sides |
| Triple Take level-2 magazine | 8 (calc) | 9 (3rd-party) | |
| Sentinel headshot multiplier | 2.0 (calc) | 1.8 (calc) | derived values |
| Lifeline tactical cooldown | 25 s | 15 s | S23 row records a 10 s cut (3rd-party) |
| Loba tactical / ultimate cooldown | 25 / 120 s | 30 / 150 s | tactical 25 to 30 matches an official S31 nerf row |
| Revenant tactical / ultimate cooldown | 20 / 180 s | 15 / 150 s | S31 notes are summarised as shorter timings; numbers not retrieved |

**What is missing or unreliable in this comparison:**

* **Removals are invisible.** Availability lists only add entities. S31 still lists Throwing Knife and Hemlok Breach Elite (status removed), Knockout, and Arenas (discontinued 2023-02-14), so "removed: none" is an artefact.
* **Mode counts are not comparable across seasons.** 19 of 36 mode entries have no intro season and appear in every snapshot including S00. They include two record rows (an Arenas 2026 status row and a Mixtape removal rationale row) and a duplicate pair (Deja Loot and Dejaloot).
* Seven map rows with no release season are excluded from every snapshot.
* **Undated stat rows leak backwards.** The S11 snapshot contains a Nemesis weapon-stat row (Nemesis arrived in S16) and 10 Legend-stat rows for 7 Legends not yet released (Catalyst, Ballistic, Conduit, Newcastle, Vantage, Sparrow, Axle). Five S11 ability descriptions (Crypto, Ash, Fuse) mention later-season changes.
* Ability text is mostly RECALL_UNVERIFIED (52 of 57 rows in S11, 55 of 84 in S31). The 21 S11 upgrade rows carry almost no content (upgrade history "not retrieved").
* No pick-rate row is carried between the two. S11 and S31 each have their own dated tracker rows (9.2.2), from different trackers and windows, so no popularity change between them is computed.
* Population and Steam concurrent players, ALGS results and anything after 2026-12-18 are outside the snapshot comparison.

## 9.7 What is not retrievable

* Public tracker pick rates for S00-S08 (apart from a developer remark about Wraith in S08), S10, S12-S15, S17-S19, S27 and S29 (S27 has ALGS event rows only); win rates for any season except S24, S26, S30 and S31.
* Public weapon usage for any season; public or ranked composition shares; a like-for-like public / ranked / ALGS comparison for one window.
* S31 per-tier pick rates; ALGS Year 6 legend picks.
* Any estimate of how a buff or nerf changed popularity (zero eligible pairs), and a quantified answer to "has balance improved".
* A removal-aware, mode-clean game-state diff. That needs a fix to snapshot construction, not more research.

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

# 11. Final assessment

This chapter answers sixteen questions from the evidence in the preceding chapters and the canonical database (research date 2026-12-18; Season 31 "Cipher" running). Each answer gives a direct sentence, the evidence behind it and a confidence grade. Four rules apply to every answer.

- **Labels.** (official), (corroborated), (3rd-party), (estimate), (calculated), (inference) and (DISPUTED) follow each row's `verification_status`. An (official) label means a search result pointed to an official EA page whose summary stated the fact; the page body was normally not read. Words such as "transformative", "dominant" and "improved" are (inference) unless a row says otherwise.
- **Counts are lower bounds.** Counts of patches, balance rows or events measure what the research run retrieved, not how much changed.
- **No causal claims.** The analysis found zero eligible pre/post pairs (same source, scope, tier and metric on both sides of a dated change), so nothing here says a buff, nerf, event or mode change altered popularity. The zero means "not testable with this data", not "no effect".
- **Confidence grades.** *High* means dated, labelled rows that independent checks mostly confirmed. *Medium* means usable but resting on single sources or snippet-level reading. *Low* means thin, conflicting or inferred. *Not assessable* means the retrieved data cannot answer the question.

## 11.1 How has Apex Legends evolved from its original release to the current season?

**Apex Legends grew from an eight-Legend, single-map launch on 2019-02-04 into a 28-Legend game with six battle-royale maps and 37 registered weapon entities, now in Season 31 "Cipher" (began 2026-11-03), while its core systems (ranked, armor, classes, upgrades, respawn, bans) were rebuilt several times.**

- The launch is dated 2019-02-04 (corroborated, [Game Informer](https://gameinformer.com/2019/02/04/respawn-reveals-and-releases-apex-legends-a-battle-royale-game-set-in-titanfalls)) and Season 31 starts 2026-11-03 (official, [EA seasons page](https://help.ea.com/en/articles/apex-legends/seasons-and-updates/)). The 30 completed seasons S01-S30 average 92.9 days (median 91, range 78-126; calculated), with no detectable difference between the first and second half (p = 0.21).
- Roster: eight launch Legends, then one new Legend per season through S15, then five more in S17, S19, S21, S25 and S29 (calculated from release dates; rows official or corroborated). Maps: Kings Canyon at launch, then World's Edge (S03), Olympus (S07), Storm Point (S11), Broken Moon (S15) and E-District (S22, 2024-08-06); no later new battle-royale map is in the database, 864 days before the as-of date (calculated).
- Systems changed repeatedly: Ranked Leagues at S02 (official), all-Evo armor at S06 (corroborated), Arenas S09 to 2023-02-14 (corroborated), the five-class system at S16 (corroborated), Legend Upgrades at S20 (corroborated), the armor cap at S24 (official), Deathbox Respawns at S29 (official) and Legend Banning for Diamond+ ranked at S31 (official, [EA](https://www.ea.com/games/apex-legends/news/cipher-patch-notes)).
- The weapon registry holds no new standard loot-pool weapon after the Nemesis Burst AR (S16); later additions are Akimbo and Elite variants plus the limited-use EPG-1 Rift Relic weapon (S23, corroborated; sources conflict on where it was available) (inference from the roster).
- This is a history of documented structure. The database holds no retention, revenue, sentiment or play-quality series, so it does not say whether the game became better or more popular.

![Complete timeline of seasons, Legend releases and event starts from the canonical datasets.](../figures/F01_timeline.png)

Confidence: medium - dates and structural facts are mostly official or corroborated, but labels rest on search summaries and 25 of 52 sampled season claims were only partially confirmed (mostly end dates).

## 11.2 Which seasons and gameplay updates were the most transformative?

**No season can be shown to be the most transformative; on a count of structural domains touched (inference) Season 4 "Assimilation" is broadest with four domains, and the broadest single updates are the S16 five-class system and the S20 Legend Upgrades, Legend Armor and ranked reset.**

- The count scores a season one point each for persistent-mode changes, map-set changes, ranked restructuring and core systems for all players. S04 scores 4 (Duos permanent, Kings Canyon back in rotation, two-split ranked with a Master tier, inventory 8 to 10 slots and Evo kept in main modes; mostly official). Two-domain seasons are S03, S07, S11, S16, S17, S20, S22, S26 and S28, with S31 provisional (45 days old).
- Updates ranked by scope and documented afterlife (inference): S16 classes and class perks; S20 Legend Upgrades and ranked reset; S04 Evo, inventory and splits; S06 all-Evo armor and crafting (the 25 HP-per-tier cut was reverted within about a month; [EA](https://ea.com/games/apex-legends/news/season-6-armor-changes)); S02 Ranked Leagues; S03 World's Edge as sole map; S09 Arenas; S22 aim-flinch removal and aim-assist cuts; S24 armor cap, helmet removal and damage increases ([EA](https://www.ea.com/games/apex-legends/news/takeover-patch-notes), official); S29 Deathbox Respawns.
- Persistence is mixed. Drop Zones in Ranked (S26) were replaced by a Dropship start by S28, and Promotional Trials (S19) were removed in S20 (corroborated).
- The database's own `transformative_flag` marks 17 of 31 assessed seasons "yes", which weakens its discriminating power, and it disagrees with the domain count for S01, S04 and S17.
- Reception, retention and engagement were not measured, so "transformative" means structurally broad, not popular or beneficial.

Confidence: low - the ranking is an inference over documented rows, with no outcome measure behind it.

## 11.3 Which Legends had the greatest historical mechanical transformations?

**The best-documented kit transformations are Crypto (S12 drone rework and the S31 battery-model rework), Revenant (S18 kit swap), Pathfinder (S05-S06 grapple cooldown model), Ash (S24), Ballistic (S24), Bloodhound (S30) and Fuse (S28); this is a selection from retrieved rows, not a measured ranking.**

- Crypto: drone and HUD reworked at S12 (corroborated); at S31 the drone moves to a battery model (reported 25 s with recall; corroborated, numbers DISPUTED in one row), and the EA rationale is that he often sat in his drone instead of fighting with the squad (official label, from a snippet, [EA forum](https://forums.ea.com/blog/apex-legends-game-info-hub-en/apex-legends%E2%84%A2-cipher-patch-notes/13845884)). Eight of his nine "rework" rows describe the one S31 event.
- Revenant: S18 (2023-08-08) replaced Silence and Death Totem with Shadow Pounce and Forged Shadows and moved him from Assault to Skirmisher (corroborated; the old kit and exact date were only partly confirmed). Pathfinder: grapple cooldown 15 s to 35 s at S05 (3rd-party), then a distance-based 10-35 s model at S06 (official).
- Ash and Ballistic at S24 (corroborated; dash numbers 3rd-party); Bloodhound at S30 (headline corroborated, kit details 3rd-party summaries; whether Beast of the Hunt was removed is not stated); Fuse's ultimate at S28 (official headline, no mechanics retrieved); Mirage's class moves at S16 and S17 (official for S17).
- By retrieved reworks rows the leaders are Crypto 9, Revenant 5, and Mirage, Pathfinder and Bloodhound 4 each. These count row granularity (class-move rows included), not events.
- Eight Legends have "rework history" rows that are UNAVAILABLE placeholders (Rampart, Catalyst, Valkyrie, Seer, Sparrow, Vantage, Horizon and earlier Bloodhound), and 71 of 112 ability rows are recall-only, so launch-era kits cannot be compared with current ones.

Confidence: medium - several headline reworks are corroborated, but numeric before/after values are often 3rd-party and large parts of the kit history were never retrieved.

## 11.4 Which Legends and weapons have been most historically dominant?

**Dominance can only be described as dated snapshots of one metric at a time: Gibraltar, Valkyrie, Bangalore, Seer, Catalyst and Caustic appear at high ALGS team presence at various events (roughly 30% to 100% of team slots, depending on Legend and event), while Ash, Axle, Pathfinder and Octane lead individual public tracker snapshots; no Legend or weapon can be called dominant across the game's history.**

- ALGS team presence (share of team slots; not pick rate, not strength): Valkyrie 98.05% at the Year 2 Championship group stage (corroborated); Gibraltar about 100% in an NA playoff table (3rd-party) and 99.5% at the Year 4 Championship (DISPUTED); Bangalore in 98.85% of EWC 2024 final matches (3rd-party, team presence); at the Year 5 Championship Global Finals Bangalore 47.22% and Valkyrie 40.56% (3rd-party). From Year 5 a rolling ban removes the most-picked Legend each game, so later figures are not like-for-like (inference).
- Public trackers (self-selected populations): Octane 14.5% (S09), Ash 15.4% (S11), Ash 22.7% (S25, [Sportskeeda](https://www.sportskeeda.com/esports/apex-legends-pick-rates-all-legends-tierlist-may-2025)), Ash 18.4-20.0% (S26, DISPUTED or estimate), Axle 25.2% (S30), Pathfinder 13.5% (S31, to 2026-12-10). Numeric rows exist for only 13 of 32 seasons.
- Weapons: all 9 `weapon_usage` rows are UNAVAILABLE. The only usage-like data are ALGS kill counts (R-99 1,007 kills at the Year 5 Championship; Mastiff 637 kills in the first three days of the Year 4 Championship, 3rd-party and unverified), which are not pick rates.
- Developer action is a weak proxy: the C.A.R. has the most documented nerf rows (13), but 10 come from the single 2026-12-09 update. Charge Rifle was called overpowered in S03 (3rd-party commentary).

Confidence: low - no like-for-like series, no official numeric pick table, no weapon usage.

## 11.5 What are the current Legend pick rates across every available Ranked tier?

**Not assessable from the retrieved evidence: no source-backed Season 31 pick rate was retrieved for Rookie, Bronze, Silver, Gold, Platinum, Diamond or Master, so no per-tier table can be given; the only tier-resolved S31 values are three Predator-view figures from one commercial page read on day one of the season.**

| Tier or scope | Retrieved for S31 | Other retrieved observations (not S31, not comparable) |
|---|---|---|
| Rookie, Silver, Master (separate) | none | none |
| Bronze | none | Octane 12.4%, top Legend only, undated (3rd-party) |
| Gold | none | Pathfinder 11.6%, top Legend only, undated (3rd-party); a S28 Designer's Notes row says Bloodhound was lowest-picked from Gold upward, no number (row DISPUTED because the notes' date is disputed; read through a snippet) |
| Platinum | none | Pathfinder 13.4%, top only, undated; Bloodhound 1.3% (S30) (3rd-party) |
| Diamond | none | Bloodhound 0.8% (S30) (3rd-party) |
| Master and Predator pooled | none | Horizon 6.5, Conduit 2.2, Catalyst 0.7, Vantage 0.4 (S23); Bloodhound 0.5 (S30) (3rd-party) |
| Predator top-100 view | Pathfinder 16.4%, Octane 8.2%, Valkyrie 0.9% ([Epic Carry](https://epiccarry.com/blogs/apex-legends-tier-list/), read 2026-11-03; boosting-service site) (3rd-party) | Ash 28.1% (S26); Axle 23.3% (S30) |
| All tiers, all modes | Pathfinder 13.5%, Octane 7.8%, Mad Maggie 7.1%, Loba 6.3% (Apex Legends Status via [timesaver.gg](https://timesaver.gg/blog/apex-legends-tier-list), to 2026-12-10; the other 24 Legends not retrieved) (3rd-party) | none |

- Metabot's "pick rate" (Octane about 33%, Pathfinder 26.9%) is squad presence, a different metric, and its ranked leader is (DISPUTED).
- The one within-source tier gradient is Bloodhound in a single S30 article (9.9% overall, falling to 0.5% for Master and Predator); it says nothing general.
- The tier heatmap figure (F13) was not generated because there were fewer than 5 Legends with a tier observation, or fewer than 20 tier observations in total (15 observed). Nothing is extrapolated to unobserved Legends, tiers or weeks, and no figure is dated after 2026-12-10, so the Split 2 reset (dated 2026-12-15 or 2026-12-16, DISPUTED) is not observed.

Confidence: not assessable - the per-tier S31 table does not exist in the retrieved evidence; the fragments above are 3rd-party and non-comparable.

## 11.6 What are the largest popularity differences between casual and competitive players?

**The only direct contrast is Gibraltar: about 100% presence in an NA ALGS playoff table against 3.6% in casual play (corroborated; a second outlet gives 3.7%) in the same undated analysis; every other pairing is a same-period inference across different sources and denominators.**

- Gibraltar: [esports.gg](https://esports.gg/news/apex-legends/analysis-gibraltar-pick-rate-apex-legends) gives the playoff and casual figures together (3rd-party for the ALGS value; corroborated for the casual value). Later rows show the same direction: 99.5% at the Year 4 Championship (DISPUTED) against 0.8% in S26 (3rd-party) and about 2% or less across S25-S28 in an EA designer chart (estimate, an upper-bound reading).
- Inferred pairings (separate sources, different eras): Seer 83.03% (ALGS NA table) against 0.3% (S25 public); Catalyst 48.63% against 0.5% (S25); Bangalore 47.22% (Year 5 Finals) against 6.3-11.7% (S22-S26); Caustic 29.44% (Year 5 Finals) against 0.4% (S25). The ALGS tables are not dated in the rows, so the Seer and Catalyst pairs are not shown to be contemporaneous.
- The denominators differ: public figures are shares of tracked players; ALGS figures are shares of team slots and sum to about 300% across a full table. The 0.3-0.5% S25 values are flagged by the adversarial review as probable filter or denominator artefacts.
- Supported qualitative statement: several Legends that are high in ALGS tables are low in public tables. Not supported: any size, trend, reason, or influence of pro play on public picks. No composition shares exist for public or ranked play, and no ALGS Year 6 per-Legend percentages were retrieved.

Confidence: low - direction only; the Gibraltar pair is a single undated article and all other pairs are inference.

## 11.7 How have weapon lethality and time to kill evolved historically?

**The database cannot supply a measured lethality or time-to-kill series; it supports only a dated list of systemic changes with stated directions (a cut at S06 then reverted, a deliberate shortening at S24, an acknowledged upward drift by S28, and nerfs at S31).**

- S06 (2020-08-18): every armor tier cut by 25 HP when all armor became Evo, reverted within about a month while all-Evo stayed (corroborated; revert official). S20: floor Evo shields replaced by Legend Armor (corroborated; no TTK effect stated). S24 (2025-02-11): armor from leveling capped at Level 3 (100 shield), helmets removed, most weapon damage raised, described in an official row as shortening time-to-kill; the stated intent to return toward earlier-season TTK is 3rd-party. S28: designers' notes, as summarised by a 3rd-party source, acknowledged TTK had drifted up through weapon nerfs and deterministic armor. S31 (2026-12-09): C.A.R. body damage 14 to 13 (corroborated) and Nemesis magazines cut by 4 rounds per tier (corroborated in one row; the magnitude is DISPUTED in others).
- A database row gives a net reading: longer through S23, sharply shorter at S24, partly pulled back from S25 to S31 (inference; its own note says the net change was not quantified).
- Weapon damage chains exist for a few guns (R-301 14 to 13 at S16, 13 to 14 at S24, 14 to 15 at S27; Flatline 18 to 19 to 20) but the size of the S24 across-the-board increase is not in the data.
- S31 theoretical body-shot values exist for 19 of 37 weapons: DPS from 62.5 (Kraber, with an input carried forward 14 seasons) to 224.0 (HAVOC); TTK against 200 HP from 0.804 s (HAVOC) to 2.400 s (Kraber) (calculated). Only HAVOC, L-STAR EMG and Longbow DMR have all inputs source-backed, and only 105 of 1,442 `weapon_ttk` rows do. These ignore recoil, accuracy, burst or charge delays and headshots, and no cross-season TTK trend was computed. Per-tier shield HP by season was never retrieved.

![Season 31 theoretical weapon lethality; amber bars include disputed or unverified inputs.](../figures/F09_weapon_current_lethality.png)

Confidence: low - directions of change are documented, magnitudes and any trend are not.

## 11.8 What has been the impact of map design on combat and competitive strategies?

**Not assessable as an impact question: the database records which maps and POIs changed and what developers said they intended, but holds no map-level pick, win, drop, kill or engagement data, and no link from any map to Legend selection.**

- Stated intents: the S27 Olympus rework aimed to ease chokes from limited traversal and steep elevation, with four new POIs per EA (official, [EA](https://www.ea.com/games/apex-legends/news/amped-game-updates)); the S19 Storm Point rework aimed at a smaller map and more active casual play without hurting competitive balance (corroborated coverage of developer intent); S31 Strongholds were reported as a response to loot inflation (3rd-party, second-hand; the airdrop itself is official) and S31 lighting changes were aimed at readability of dark areas (corroborated).
- Competitive context: the Year 5 Championship pool was World's Edge, Storm Point, E-District and Olympus, with Olympus replacing Broken Moon (announced about 2025-11-23; corroborated, independently confirmed) and pros reported unhappy (anecdotal). The deciding games of the Year 5 Championship and the Year 6 Split 2 Playoffs were on Storm Point (3rd-party; the Year 5 item was only partly confirmed). No Year 6 map pool and no ALGS map-use history were retrieved.
- Release cadence of battle-royale maps: 239, 400, 363, 364 and 644 days between consecutive releases (calculated). Developer rationale for the World's Edge S06 and S30 reworks, the Kings Canyon S08 overhaul and the Broken Moon and E-District designs was not retrieved; "which map suits which Legend" has no sourced answer.

Confidence: not assessable for the question asked (combat and strategy impact); the underlying map facts (roster, release dates) are medium-confidence and the design-effect rows are low.

## 11.9 How have Collection Events, Milestone Events and other event formats evolved?

**As recorded, events moved from a first limited-time event in 2019 through Collection Events with heirlooms, themed events with limited-time modes, universal Mythic heirlooms (2024) and free-reward or Prestige-skin variants (2025-2026); the "Milestone Collection Event" wording appears on only two rows and is unconfirmed.**

- Sequence (descriptive; "evolved" is the database's grouping, an inference): Legendary Hunt, 2019-06-04 to 06-18, the first limited-time event (corroborated); Iron Crown, 2019-08-13 to 08-27, the first Collection Event and first heirloom, Bloodhound (3rd-party; the EA URL slug confirms the Collection Event label and the month, not the exact dates); themed events with map takeovers and modes (2020); heirloom collection events from 2021 (3rd-party, wiki); Space Hunt (2024-09-17 to 10-08) with a universal Mythic melee heirloom (dates official; heirloom corroborated; "first" is not verified) and the Knockout mode (3rd-party; first appearance not verified); a free-to-all Merry Mayhem (2025-12-16 to 2026-01-06, official dates) and Aftershock (2026-03-31 to 04-21), recorded as giving all Legends a new ability (dates official, details 3rd-party).
- "Milestone Collection Event" is carried only by Space Hunt and Galactic Games, and the Space Hunt note says the official wording was not visible; the analysis of the 42 registered events finds 27 distinct verbatim labels, so no comparison by event type is made.
- Durations: 36 events with both dates average 19.6 days (median 21, range 14-49; calculated). In the chapter 6 tabulation of 32 of those windows (two store sales, a recall-only row and a duplicate crossover row set aside), the 2019-2023 windows are mostly 14 days (13 of 15) and the 2024-2026 windows mostly 21 days (12 of 17), which may reflect scheduling, retrieval bias or source quality (inference).
- Reward and price rows are too sparse to give the share of free, paid or craftable items, and event reception is missing for 47 of 51 rows. No event is linked to engagement.

Confidence: medium for the sequence of formats and dates; low for causes, rewards, prices and effects - only 9 of 51 event rows are official and 9 are placeholders.

## 11.10 Why were significant game modes introduced, modified or discontinued?

**The data gives a developer reason for only four modes (Arenas, Team Deathmatch, Mixtape and Control), all second-hand or thin; for every other mode change the reason is not in the retrieved evidence.**

- Arenas ran 2021-05-04 to 2023-02-14 (651 days; corroborated). A design director was reportedly quoted saying it was not achieving its goal of a lower-pressure place to practise the combat loop and that Season 16 refocused on core gameplay (3rd-party; the primary quote was not retrieved). Team Deathmatch and the Mixtape playlist arrived with that sunset (corroborated, 3rd-party). Arenas returned as a limited mode on 2025-05-06 to 05-19 (3rd-party).
- Control (introduced 2022-02-08, official) was disabled once for spawn issues and later restored; no rationale for its 2025-2026 changes was retrieved. Wildcard became a permanent mode on 2025-08-05 (official; sources disagree on permanence).
- All seven `game_mode_changes` rows record the rationale as UNAVAILABLE and none has a source URL. No mode has a popularity or engagement figure (0 of 36).
- The only stated rationale for a recent mode-like system is Legend Banning in Diamond+ ranked: a straight most-voted ban would create a "ban meta", so a weighted random draw is used, and a community manager said bans were meant to break up dominant metas (both official, [roadmap](https://www.ea.com/games/apex-legends/news/ranked-roadmap-31-32)).

Confidence: low - second-hand and sparse; most causes are simply not recorded.

## 11.11 How have Ranked and matchmaking systems influenced gameplay behaviour?

**Not assessable as a measured effect: the database records many ruleset and matchmaking changes and a few developer or outlet statements about behaviour, but no queue-time, retention, pick-rate or behaviour data tied to any ranked change.**

- Ruleset history (ranked systems are not comparable across seasons): launch at S02 with entry costs 0/1/2/3/4/5 RP; Series 2 at S03 raised each paid tier's entry cost twelve-fold (calculated from two official rows) and added assists with a 5-kill cap (official); RP at S11-S13 with kill-point reworks; LP and hidden-MMR matchmaking at S17; RP back at S20; Drop Zones at S26, reversed by S28; at S31 lobby-relative entry costs and Diamond+ Legend Banning (official). An S32 redesign (Iron to Grandmaster, Pro-Am League) is announced, not live (official, announced).
- Behaviour statements as sources give them: EA said S26 tuning lowered Diamond and Master populations (official, independently confirmed); EA's 2026-09-30 test results said premade duo-plus-solo squads win 19% more often than three solos and full trios 17% more, that tier restriction thinned Ranked, and that ranked play dropped among social players (official, as quoted; base and definition not retrieved); outlet headlines said support picks rose under the S17 LP rules (3rd-party, no figures); early ban votes were reported as most often Seer, Crypto and Vantage (3rd-party, anecdotal).
- Rank-distribution rows are tracker snapshots with no official source, several implausible or (DISPUTED), from different seasons and ladders, so no change in distribution can be shown.
- Missing: queue and matchmaking-time data, effects of bans or entry-cost adjustment on pick rates, ranked rule text for S04-S10 (S11 has a single unverified 3rd-party row), S14-S16, S18, S21-S25 and S27-S30, and the S31 placement RP table.

Confidence: not assessable for behavioural effects; the ruleset record itself is low to medium (partly official, many seasons missing).

## 11.12 How have player population and engagement changed throughout the game's history?

**Population can be described only as isolated, scope-labelled observations: retrieved Steam peaks include 117,193 (November 2020), a retrieved high of 624,473 on 2023-02-18 and 263,888 in November 2026, from mixed windows and sources that do not form a continuous series, and Steam is a PC subset and no all-platform concurrency, daily-active or retention series was retrieved.**

- Steam peak concurrent players (Steam only): 117,193 (Nov 2020, corroborated); 511,676 (Aug 2022, corroborated); 624,473 (2023-02-18, corroborated, [SteamDB](https://steamdb.info/app/1172470/charts)); later 326,928 (June 2024 monthly, corroborated), 174,000 (December 2024 monthly, estimate), 325,502 (2026-05-09, corroborated) and 263,888 (November 2026 monthly, 3rd-party). Windows differ (single day, week, month), five readings for the S09 launch window (241,882 to 330,879) are (DISPUTED), and no 2025 monthly peak was retrieved. No trend line or percentage change is computed; the one calculated change (469,000 to 174,000, February to December 2024, -62.9%) uses rounded estimates.
- Cumulative unique players (all platforms, not active players): over 25 million in the first week and 50 million by 2019-03-04 (corroborated); 100 million by April 2021 (official, corroborated). A 2026 range of 20-22 million monthly players is an undisclosed third-party estimate with low confidence.
- EA statements are qualitative or financial: a year-on-year decline acknowledged on the July 2024 call (3rd-party, unquantified) and later Apex net bookings up double digits in FY26 quarters (official; financial, not players). The mobile game (launched 2022-05-17, ended 2023-05-01) is a separate ecosystem.
- Context events (layoffs, anti-cheat incidents) sit beside the series, but no source establishes that any of them, or any season, event or balance change, moved player numbers.

![Population observations by metric and scope; isolated dated points, no connecting lines.](../figures/F14_player_population.png)

Confidence: low - the Steam peaks are sourced but partial; engagement is not assessable.

## 11.13 Has Legend and weapon balance improved over time?

**Not assessable from the retrieved evidence: no balance-quality metric could be computed (no pick-rate concentration set, zero pre/post pairs, no TTK series), so the data supports only descriptive counts of documented changes and one untested developer claim.**

| Era | Legend buff rows | Legend nerf rows | Weapon buff rows | Weapon nerf rows |
|---|---:|---:|---:|---:|
| S00-S10 | 8 | 10 | 2 | 8 |
| S11-S20 | 19 | 27 | 17 | 40 |
| S21-S30 | 63 | 21 | 26 | 28 |
| S31 (running) | 11 | 6 | 9 | 30 |

- These are rows, not distinct changes (for example the S31 C.A.R. damage cut recurs across outlets), retrieval depth differs by season, and a buff row records an action, not an outcome. The shift toward buffs in S21-S30 for Legends and nerfs in S31 weapons does not show a healthier or less healthy game.
- EA said in its 2026-03-23 S28.1 post that must-pick duos or trios had almost disappeared over the previous 12 months ([forum post](https://forums.ea.com/blog/apex-legends-game-info-hub-en/let%E2%80%99s-talk-about-weapons-and-legend-meta-s28-1/13318215), official, read through a snippet). The database holds no data to test it.
- ALGS single-Legend presence values above 95% were retrieved for 2022, 2024 and 2025 events (the 2025 value is DISPUTED), and the highest of the five Legend values retrieved for the Year 5 Global Finals was 47.22% (only five Legends were retrieved, one of them contested); a rolling ban rule began in Year 5, so the tables are not like-for-like (inference). Documented balance problems and responses exist (for example Ash S24-S26, Axle S29-S30) but no row shows that a response worked.

Confidence: not assessable - improvement would need comparable pick, win and usage series, which do not exist here.

## 11.14 How has Respawn's game-balancing philosophy evolved?

**Stated philosophy moved from a 2019 aim of rough parity in power, win rate and pick viability across rig sizes (official) to a 2025-2026 approach that weighs availability-adjusted pick rate, encounter win rate, in-fight effectiveness and how frustrating a Legend is to face, with limited designer capacity, focus-Legend seasons, reworks for playstyle problems and weapons that keep an identity instead of parity; no numeric pick-rate or win-rate target bands were found.**

- 2019: the March live balance post said Legends with different rig sizes, hitboxes and kits should end up roughly equal in power, win rate and pick viability, using pick rate, win rate, Legend-versus-Legend matchup win rate and player feedback (official, [EA](https://ea.com/games/apex-legends/news/live-balance-update-march-2019)). Hitbox changes were held back from that update for vetting, shipped with the Season 1 patch, and the 2019-04-16 patch said Pathfinder was fixed while Caustic and Gibraltar still lagged, a measure-then-iterate loop (official).
- 2025-2026 inputs: the 27.1 Designer's Notes define pick rate as selections divided by times available ([notes](https://www.ea.com/games/apex-legends/apex-legends/news/27-1-designers-notes), official); encounter win rate as fights won over total fights (3rd-party, single source). A developer AMA recap says effectiveness in fights and frustration to face also count and that capacity limits how many Legends get meaningful buffs per season (official, [recap](https://forums.ea.com/blog/apex-legends-game-info-hub-en/legend-meta---dev-ama-recap/13008512)). The 27.1 notes say low-pick Legends such as Octane and Crypto need more than number tweaks (official).
- Structure: S27 concentrated work on Valkyrie, Rampart and Horizon (official); S28.1 says the team watches Legend and composition pick rates for must-pick duos or trios and that weapons should keep their own identity, since equal balance is unachievable (official); S31 reworked Crypto rather than nerfing him (official); Legend Banning was added to break up dominant high-tier metas (official).
- TTK: S24 deliberately shortened it by across-the-board weapon buffs and helmet removal (3rd-party, intent as reported; the damage increases are official), and commentary cites the S06 armor revert as the precedent for backing out a badly received change (3rd-party; the revert itself is official).
- Conflicts and gaps: Octane's pick rate is described as below average in the 27.1 notes and as a perennial number one in the 29.0 notes (DISPUTED); the S28 Designer's Notes date is disputed (2026-02-10 used). Not retrieved: any numeric target band, a hotfix cadence or quarterly cycle, the rationale for the x.1 midseason structure, a reply to the complaint that popular Legends are nerfed cautiously, and 2020-2023 balance statements. The S22 split into two battle passes is a monetisation and progression decision, not a balance statement.

Confidence: medium - many stated rows are official, but all were read as search summaries, and the 2020-2023 period is missing.

## 11.15 What is the current state of Apex Legends' gameplay and competitive ecosystem?

**As of 2026-12-18 Apex is in Season 31 "Cipher" (45 days old; calculated) with 28 Legends, three battle-royale maps in the launch rotation, Diamond+ Legend Banning, lobby-relative ranked entry costs and an announced S32 ranked redesign, while the competitive scene has completed ALGS Year 6 Split 2 and awaits a Year 6 Championship scheduled for January 2027.**

- Gameplay: no new Legend (Crypto reworked); Akimbo Wingman added, with Wingman moved to heavy ammo; Strongholds as a new mid-game airdrop; lighting and fog reworked on all maps (official or corroborated, [patch notes](https://www.ea.com/games/apex-legends/news/cipher-patch-notes)). The S31 launch pool was Broken Moon, Storm Point and E-District Night in pubs and ranked (corroborated; cycle times 3rd-party), though E-District Night was reported pulled on 2026-11-06 and reported back on 2026-11-25 (DISPUTED). Kings Canyon, World's Edge and Olympus were out of the standard rotation (World's Edge DISPUTED). Kings Canyon Evolved is announced for S32 and is future-dated.
- Balance: on 2026-12-09 the C.A.R. fell from 14 to 13 body damage and Nemesis magazines were cut by 4 (corroborated; the Nemesis magnitude is DISPUTED). A midseason update announced for 2027-01-05 is future-dated and excluded.
- Ranked: Split 2 began on 2026-12-15 or 2026-12-16 (DISPUTED, EA post dated 12/16). The Legend-ban count (two per match) rests on one third-party source (DISPUTED). The announced S32 ladder (Iron, Emerald, Grandmaster, Pro-Am and Open Leagues) may change (official, announced).
- Competitive: Year 5 Championship champion Oblivion (Sapporo, January 2026; the finals tracker rows are dated 2026-01-18; champion corroborated), Year 6 Split 1 Playoffs UNLIMIT (EWC Paris, July 2026) and Year 6 Split 2 Playoffs Team Liquid (Las Vegas, 2026-10-29 to 11-01) (corroborated). The Year 6 Championship (Sapporo, 28-31 January 2027) is announced only (3rd-party). Legend bans extend to the Challenger Circuit (corroborated). No Year 6 per-Legend presence figures were retrieved.
- Popularity and population: public snapshots lead with Pathfinder 13.5% and Octane 7.8% (3rd-party, tracked players); the November 2026 Steam monthly peak is 263,888 and the monthly average 103,951 (3rd-party, single source). There is no S31 per-tier pick table.

Confidence: medium for structural and competitive facts, low for pick, win and population figures - official labels mostly rest on snippets, and S31 is only 45 days old.

## 11.16 What is the overall historical and statistical research confidence?

**Overall confidence is medium for names, dates and what changed when (season names and start dates are the strongest part and are graded high below), low for every statistic (pick and win rates, weapon numbers, population, rank distribution), and not assessable for causal or quality questions such as balance improvement or the effect of any change on popularity.**

The evidence base: 3,600 canonical rows in 33 datasets, built from 85 agent files (4,049 raw rows). By label: 416 official (11.6%), 390 corroborated (10.8%), 1,212 3rd-party (33.7%), 328 DISPUTED (9.1%), 240 recall-unverified (6.7%), 872 UNAVAILABLE placeholders (24.2%) and 142 estimate, calculated or inference rows. All research used web-search summaries; official pages were seen as snippets. Of 555 independently checked claims, 469 were actually checked: 215 confirmed (45.8%), 154 partially confirmed (32.8%), 85 unverifiable (18.1%) and 15 contradicted (3.2%); 86 were not checked, mostly for budget. The sample is purposive and its rates cannot be generalised. Two adversarial reviews (65 items) led to 44 fixes, 2 medium-confidence fixes, 2 partial fixes, 14 stated limitations, 2 rejected false positives and 1 resolved item; 47 corrections changed 71 raw rows.

| Domain | Confidence | Basis |
|---|---|---|
| Seasons (names, start dates) | High | 32 rows, 26 official and 5 corroborated; start dates independently confirmed where checked |
| Seasons (end dates, durations) | Medium | End = next start minus one day by convention; S01 end is an inference; sources differ by about a day at several boundaries |
| Legends (roster, release, class) | Medium | 28 rows (15 official, 11 corroborated and 2 DISPUTED in the consolidation report); Horizon, Valkyrie and Mirage class history unresolved |
| Legend abilities, stats, upgrades | Low | 71 of 112 ability rows recall-only; 114 of 184 stat rows UNAVAILABLE; 28 of 62 upgrade rows UNAVAILABLE |
| Legend and weapon change history | Low to medium | 380 and 298 rows; lower bounds; 3rd-party-heavy; 17.4% official for weapon changes |
| Weapon stats and lethality | Low | 138 of 775 stat rows DISPUTED, 285 UNAVAILABLE; 3 of 37 weapons fully source-backed at S31 |
| Pick and win rates | Low | No official numeric table; 115 numeric observations in 49 sets; 0 sets usable for concentration; 0 pre/post pairs |
| Ranked rules and matchmaking | Medium (S02-S03, S31 headlines) / Low (S04-S11, distribution) | 17 of 22 sampled ranked-rule claims only partly confirmed; distribution rows are tracker snapshots |
| ALGS results | Medium (champions) / Low (presence, prizes, formats) | 29 of 41 checked competitive claims confirmed; presence figures are 3rd-party and denominators unstated |
| Player population | Low | 18.1% of assessable rows DISPUTED; Steam-only series; no all-platform series |
| Maps | Medium (roster, release dates) / Low (design effects) | 6 battle-royale maps, 13 of 32 map rows corroborated; no map-level statistics; 27 of 61 POI rows recall-only |
| Events | Medium (dates, formats) / Low (rewards, reception) | 9 official, 9 corroborated of 51; reward and price rows sparse |
| Game modes | Low | 3 official of 36; 5 UNAVAILABLE; rationale missing for all 7 change rows |
| Technical (tick rate, platforms, anti-cheat) | Medium | 20 Hz tick documented, no change retrieved; platform and anti-cheat dates mostly official or corroborated; many gaps |
| Balance philosophy | Medium | 15 official developer-statement rows via snippets; no numeric targets |

![Dataset-by-season coverage matrix; grey cells mean no source-backed row was retrieved.](../figures/F10_coverage_matrix.png)

![Evidence composition by dataset, share of rows per verification status.](../figures/F11_evidence_quality.png)

Confidence: medium overall for the historical record, low overall for statistics - see the table; the single largest limit is that no page was read in full.

## 11.17 What would most improve this resource

The eight highest-value evidence gaps, in priority order:

1. **Direct reads of official EA pages and patch notes** (including the 27.0-31.0 Designer's Notes, the S24 notes and the Cipher notes) in place of search snippets, to turn snippet-level "official" labels into read-level ones and replace the 240 recall-only rows, the launch weapon and ability rows and the missing before/after numeric tables.
2. **A dated per-tier Season 31 pick-rate table** (Rookie to Predator, Master and Predator separate) from one tracker, with the filter, population and denominator recorded and repeated across weeks.
3. **Same-source, same-scope, same-tier pick-rate observations on both sides of dated balance changes**, with start and end dates, so the pre/post test (currently 0 eligible pairs) can run.
4. **Same-window public, ranked and ALGS tables with denominators**, plus ALGS Year 5 and Year 6 pick, ban and composition tables and public composition shares.
5. **Weapon usage and win or kill-share data by season and tier** (all 9 usage rows are UNAVAILABLE) and complete, dated S31 weapon damage, rate-of-fire and magazine tables, so lethality can be computed for more than 3 fully source-backed weapons.
6. **A consistent population series**: Steam daily and monthly peaks with fixed windows for every season (including 2025), plus console and all-platform figures, EA-published monthly or daily active players and any retention data.
7. **Ranked history and effects**: rule text for S04-S11 and the unrecorded later seasons, the S31 placement RP table and Split 2 reset, rank distributions from consistent definitions, and queue-time or retention data tied to ranked and matchmaking changes.
8. **Developer rationale and reception** for modes, events and maps (all 7 mode-change rationales and most event pricing and reception fields are empty), plus 2020-2023 balance statements, any numeric target bands, hotfix cadence and the Year 6 map pool.


# Appendix A - Season reference table

Dates follow one convention: a season ends the day before the next begins (the originally reported end is kept in the dataset as `end_date_reported`). "Transformative" is a research judgement (INFERENCE), not a published classification.

| S | Name | Start | End | Days | New Legends | New weapons | Transformative (inference) | Evidence |
|---|---|---|---|---|---|---|---|---|
| S00 | Launch period (pre-season; EA URL slugs call these 'preseason' update… | 2019-02-04 | 2019-03-18 | 43 | bangalore; bloodhound; caustic; gibraltar; lifeline; mirage; pathfind… | alternator-smg; devotion; eva-8-auto; flatline; g7-scout; havoc; heml… | yes | [corroborated](https://gameinformer.com/2019/02/04/respawn-reveals-and-releases-apex-legends-a-battle-royale-game-set-in-titanfalls) |
| S01 | Wild Frontier | 2019-03-19 | 2019-07-01 | 105 | octane |  | yes | [official](https://help.ea.com/en/articles/apex-legends/seasons-and-updates/) |
| S02 | Battle Charge | 2019-07-02 | 2019-09-30 | 91 | wattson | l-star-emg | yes | [official](https://help.ea.com/en/articles/apex-legends/seasons-and-updates/) |
| S03 | Meltdown | 2019-10-01 | 2020-02-03 | 126 | crypto | charge-rifle | yes | [official](https://help.ea.com/en/articles/apex-legends/seasons-and-updates/) |
| S04 | Assimilation | 2020-02-04 | 2020-05-11 | 98 | revenant | sentinel | no | [official](https://help.ea.com/en/articles/apex-legends/seasons-and-updates/) |
| S05 | Fortune's Favor | 2020-05-12 | 2020-08-17 | 98 | loba |  | no | [official](https://help.ea.com/en/articles/apex-legends/seasons-and-updates/) |
| S06 | Boosted | 2020-08-18 | 2020-11-03 | 78 | rampart | sheila; volt-smg | no | [official](https://help.ea.com/en/articles/apex-legends/seasons-and-updates/) |
| S07 | Ascension | 2020-11-04 | 2021-02-01 | 90 | horizon |  | yes | [official](https://help.ea.com/en/articles/apex-legends/seasons-and-updates/) |
| S08 | Mayhem | 2021-02-02 | 2021-05-03 | 91 | fuse | 30-30-repeater | no | [official](https://help.ea.com/en/articles/apex-legends/seasons-and-updates/) |
| S09 | Legacy | 2021-05-04 | 2021-08-02 | 91 | valkyrie | bocek-compound-bow | yes | [official](https://help.ea.com/en/articles/apex-legends/seasons-and-updates/) |
| S10 | Emergence | 2021-08-03 | 2021-11-01 | 91 | seer | rampage-lmg | no | [official](https://help.ea.com/en/articles/apex-legends/seasons-and-updates/) |
| S11 | Escape | 2021-11-02 | 2022-02-07 | 98 | ash | car-smg | yes | [official](https://help.ea.com/en/articles/apex-legends/seasons-and-updates/) |
| S12 | Defiance | 2022-02-08 | 2022-05-09 | 91 | mad-maggie |  | no | [official](https://help.ea.com/en/articles/apex-legends/seasons-and-updates/) |
| S13 | Saviors | 2022-05-10 | 2022-08-08 | 91 | newcastle |  | yes | [corroborated](https://www.ea.com/en-gb/news/saviors-patch-notes) |
| S14 | Hunted | 2022-08-09 | 2022-10-31 | 84 | vantage | throwing-knife | yes | [corroborated](https://www.ea.com/able/news/hunted-patch-notes) |
| S15 | Eclipse | 2022-11-01 | 2023-02-13 | 105 | catalyst |  | yes | [official](https://help.ea.com/en/articles/apex-legends/seasons-and-updates/) |
| S16 | Revelry | 2023-02-14 | 2023-05-08 | 84 |  | nemesis-burst-ar | yes | [corroborated](https://help.ea.com/en/articles/apex-legends/seasons-and-updates/) |
| S17 | Arsenal | 2023-05-09 | 2023-08-07 | 91 | ballistic |  | no | [corroborated](https://apexlegends.wiki.gg/wiki/Season) |
| S18 | Resurrection | 2023-08-08 | 2023-10-30 | 84 |  |  | no | [official](https://www.ea.com/news/resurrection-patch-notes) |
| S19 | Ignite | 2023-10-31 | 2024-02-12 | 105 | conduit |  | no | [official](https://www.ea.com/news/ignite-patch-notes) |
| S20 | Breakout | 2024-02-13 | 2024-05-06 | 84 |  |  | yes | [official](https://help.ea.com/en/articles/apex-legends/seasons-and-updates/) |
| S21 | Upheaval | 2024-05-07 | 2024-08-05 | 91 | alter |  | no | [official](https://www.ea.com/games/apex-legends/news/upheaval-patch-notes) |
| S22 | Shockwave | 2024-08-06 | 2024-11-04 | 91 |  | akimbo-mozambique; akimbo-p2020 | yes | [official](https://www.ea.com/games/apex-legends/news/shockwave-patch-notes) |
| S23 | From the Rift | 2024-11-05 | 2025-02-10 | 98 |  | epg-1 | no | [official](https://help.ea.com/en/articles/apex-legends/seasons-and-updates/) |
| S24 | Takeover | 2025-02-11 | 2025-05-05 | 84 |  |  | yes | [3rd-party](https://help.ea.com/en/articles/apex-legends/seasons-and-updates/) |
| S25 | Prodigy | 2025-05-06 | 2025-08-04 | 91 | sparrow |  | no | [official](https://help.ea.com/en/articles/apex-legends/seasons-and-updates/) |
| S26 | Showdown | 2025-08-05 | 2025-11-03 | 91 |  | re-45-burst-elite | yes | [official](https://help.ea.com/en/articles/apex-legends/seasons-and-updates/) |
| S27 | Amped | 2025-11-04 | 2026-02-09 | 98 |  |  | no | [official](https://help.ea.com/en/articles/apex-legends/seasons-and-updates/) |
| S28 | Breach | 2026-02-10 | 2026-05-04 | 84 |  | hemlok-breach-elite | yes | [official](https://help.ea.com/en/articles/apex-legends/seasons-and-updates/) |
| S29 | Overclocked | 2026-05-05 | 2026-08-03 | 91 | axle |  | yes | [official](https://help.ea.com/en/articles/apex-legends/seasons-and-updates/) |
| S30 | Marked | 2026-08-04 | 2026-11-02 | 91 |  |  | no | [official](https://help.ea.com/en/articles/apex-legends/seasons-and-updates/) |
| S31 | Cipher | 2026-11-03 |  |  |  | akimbo-wingman | n/a | [official](https://help.ea.com/en/articles/apex-legends/seasons-and-updates/) |


# Appendix B - Legend reference table

| Legend | Released | Class at launch | Class now | Buffs | Nerfs | Reworks | Evidence |
|---|---|---|---|---|---|---|---|
| Bangalore | S00 | Offensive | Assault | 2 | 3 | 1 | [corroborated](https://www.ggrecon.com/guides/apex-legends-remastered-classes/) |
| Bloodhound | S00 | Recon | Recon | 6 | 2 | 4 | [official](https://help.ea.com/en/articles/apex-legends/abilities/) |
| Caustic | S00 | Defensive | Controller | 3 | 3 | 1 | [corroborated](https://esports.gg/news/apex-legends/apex-legends-season-16-unveils-class-rework-no-new-legend-added/) |
| Gibraltar | S00 | Defensive | Support | 3 | 1 | 2 | [official](https://help.ea.com/en/articles/apex-legends/abilities/) |
| Lifeline | S00 | Support | Support | 2 | 2 | 1 | [corroborated](https://esports.gg/news/apex-legends/apex-legends-season-16-unveils-class-rework-no-new-legend-added/) |
| Mirage | S00 | Offensive | Support | 3 | 0 | 3 | [official](https://ea.com/games/apex-legends/news/arsenal-patch-notes) |
| Pathfinder | S00 | Recon | Skirmisher | 2 | 1 | 4 | [corroborated](https://esports.gg/news/apex-legends/apex-legends-season-16-unveils-class-rework-no-new-legend-added/) |
| Wraith | S00 | Offensive | Skirmisher | 1 | 2 | 1 | [corroborated](https://esports.gg/news/apex-legends/apex-legends-season-16-unveils-class-rework-no-new-legend-added/) |
| Octane | S01 | Offensive | Skirmisher | 3 | 2 | 1 | [corroborated](https://esports.gg/news/apex-legends/apex-legends-season-16-unveils-class-rework-no-new-legend-added/) |
| Wattson | S02 | Defensive | Controller | 3 | 1 | 1 | [official](https://help.ea.com/en/articles/apex-legends/seasons-and-updates/) |
| Crypto | S03 | Recon | Recon | 7 | 4 | 9 | [official](https://help.ea.com/en/articles/apex-legends/seasons-and-updates/) |
| Revenant | S04 | Offensive | Skirmisher | 10 | 4 | 5 | [official](https://help.ea.com/en/articles/apex-legends/seasons-and-updates/) |
| Loba | S05 | Support | Support | 3 | 1 | 0 | [official](https://help.ea.com/en/articles/apex-legends/seasons-and-updates/) |
| Rampart | S06 | Defensive | Controller | 3 | 0 | 1 | [corroborated](https://apexdb.gg/timeline/) |
| Horizon | S07 | Offensive | Skirmisher | 2 | 2 | 1 | [DISPUTED](https://esports.gg/news/apex-legends/apex-legends-season-16-unveils-class-rework-no-new-legend-added/) |
| Fuse | S08 | Offensive | Assault | 3 | 2 | 3 | [official](https://help.ea.com/en/articles/apex-legends/abilities/) |
| Valkyrie | S09 | Offensive | Skirmisher | 3 | 5 | 0 | [DISPUTED](https://esports.gg/news/apex-legends/apex-legends-season-16-unveils-class-rework-no-new-legend-added/) |
| Seer | S10 | Recon | Recon | 4 | 5 | 0 | [corroborated](https://esports.gg/news/apex-legends/apex-legends-season-16-unveils-class-rework-no-new-legend-added/) |
| Ash | S11 | Offensive | Assault | 5 | 3 | 3 | [corroborated](https://www.ggrecon.com/guides/apex-legends-remastered-classes/) |
| Mad Maggie | S12 | Offensive | Assault | 7 | 1 | 1 | [corroborated](https://apexdb.gg/timeline/) |
| Newcastle | S13 | Defensive | Support | 14 | 2 | 2 | [official](https://www.ea.com/able/news/saviors-patch-notes) |
| Vantage | S14 | Recon | Recon | 10 | 0 | 0 | [official](https://forums.ea.com/blog/apex-legends-game-info-hub-en/apex-legends%E2%84%A2-hunted-patch-notes/9465063) |
| Catalyst | S15 | Defensive | Controller | 3 | 2 | 0 | [corroborated](https://apexdb.gg/timeline/) |
| Ballistic | S17 | Assault | Assault | 4 | 0 | 1 | [official](https://help.ea.com/en/articles/apex-legends/abilities/) |
| Conduit | S19 | Support | Support | 2 | 7 | 0 | [official](https://help.ea.com/en/articles/apex-legends/seasons-and-updates/) |
| Alter | S21 |  | Skirmisher | 1 | 0 | 0 | [official](https://www.ea.com/games/apex-legends/apex-legends/characters-hub/alter) |
| Sparrow | S25 | Recon | Recon | 0 | 0 | 0 | [official](https://help.ea.com/en/articles/apex-legends/seasons-and-updates/) |
| Axle | S29 | Skirmisher | Skirmisher | 0 | 6 | 0 | [official](https://help.ea.com/en/articles/apex-legends/seasons-and-updates/) |

Counts are *source-backed change rows retrieved*, a lower bound of the official record.


# Appendix C - Current weapon performance (Season 31, theoretical)

Theoretical body-shot values from stored stats (formulas in the data dictionary). They ignore recoil, accuracy, burst/charge/spin-up delay, reload (except the sustained metric) and headshots. **3 of 19 computable weapons have all inputs source-backed;** the rest include disputed, single-source or carried-forward inputs and are marked.

| Weapon | Class | DPS (body) | Damage/mag | Shots to kill (200hp) | TTK 200hp (s) | Input quality | Oldest input (seasons old) |
|---|---|---|---|---|---|---|---|
| havoc | AR | 224.0 | 580.0 | 10 | 0.804 | source-backed | 0 |
| r-301-carbine | AR | 202.5 | 465.0 | 14 | 0.963 | mixed/unverified | 0 |
| car-smg | SMG | 201.5 | 390.0 | 16 | 0.968 | mixed/unverified | 0 |
| r-99 | SMG | 198.0 | 308.0 | 19 | 1.0 | mixed/unverified | 0 |
| l-star-emg | LMG | 190.0 |  | 11 | 1.0 | source-backed | 6 |
| re-45 | Pistol | 182.0 | 350.0 | 15 | 1.077 | mixed/unverified | 0 |
| alternator-smg | SMG | 180.0 | 342.0 | 12 | 1.1 | mixed/unverified | 0 |
| volt-smg | SMG | 180.0 | 405.0 | 14 | 1.083 | mixed/unverified | 0 |
| p2020 | Pistol | 168.0 | 288.0 | 9 | 1.143 | mixed/unverified | 0 |
| prowler-burst-pdw | SMG | 162.68 | 490.0 | 15 | 1.205 | mixed/unverified | 6 |
| flatline | AR | 160.0 | 320.0 | 13 | 1.2 | mixed/unverified |  |
| nemesis-burst-ar | AR | 157.25 | 476.0 | 12 | 1.189 | mixed/unverified | 0 |
| eva-8-auto | Shotgun | 156.8 |  | 4 | 1.071 | mixed/unverified | 0 |
| hemlok-burst-ar | AR | 154.35 | 630.0 | 10 | 1.224 | mixed/unverified | 0 |
| mozambique | Shotgun | 142.8 | 255.0 | 4 | 1.071 | mixed/unverified | 0 |
| wingman | Pistol | 126.0 | 360.0 | 5 | 1.429 | mixed/unverified | 0 |
| mastiff | Shotgun | 104.5 |  | 3 | 1.818 | mixed/unverified | 0 |
| longbow-dmr | Marksman | 78.0 | 720.0 | 4 | 2.308 | source-backed | 0 |
| kraber-50-cal-sniper | Sniper | 62.505 | 600.0 | 2 | 2.4 | mixed/unverified | 14 |


# Appendix D - Rankings (explicit methods)

*Every ranking states its metric, population and evidence filter. Rankings of documentation counts measure what was RETRIEVED, not true change volume. No subjective strength ranking is made.*

**Legends with the most documented buffs** - newcastle (14), revenant (10), vantage (10), mad-maggie (7), crypto (7), bloodhound (6), ash (5), ballistic (4), seer (4), octane (3)

**Legends with the most documented nerfs** - conduit (7), axle (6), valkyrie (5), seer (5), crypto (4), revenant (4), ash (3), caustic (3), bangalore (3), wraith (2)

**Legends with the most reworks / class changes** - crypto (9), revenant (5), mirage (4), pathfinder (4), bloodhound (4), ash (3), fuse (3), ballistic (2), gibraltar (2), newcastle (2)

**Weapons most frequently adjusted** - car-smg (13), wingman (10), nemesis-burst-ar (9), peacekeeper (9), r-99 (9), prowler-burst-pdw (8), mastiff (8), charge-rifle (8), g7-scout (8), 30-30-repeater (8)

**Weapons with the most documented nerfs** - car-smg (13), nemesis-burst-ar (9), wingman (8), 30-30-repeater (8), r-99 (7), g7-scout (7), peacekeeper (5), akimbo-mozambique (5), m600-spitfire (4), hemlok-burst-ar (4)

**Weapons with the most documented buffs** - mastiff (6), havoc (5), prowler-burst-pdw (4), charge-rifle (4), peacekeeper (4), flatline (3), triple-take (3), alternator-smg (3), r-301-carbine (2), r-99 (2)


**Seasons with the most documented Legend adjustments** (documentation density, not true volume): S16 (26), S31 (25), S29 (20), S30 (17), S23 (16), S27 (13), S20 (10), S26 (10)

**Seasons with the most documented weapon adjustments:** S31 (41), S13 (14), S30 (13), S29 (11), S18 (10), S19 (9), S20 (9), S16 (8)

**Pick-rate rankings** are only given inside a single source set (never merged across trackers):

* https://www.sportskeeda.com/esports/apex-legends-pick-rates-all-legends-tierlist-may-2025 (scope general_br, tier all_tiers): highest ash 22.7%, sparrow 12.6%, pathfinder 9.6%, catalyst 0.5%, caustic 0.4%; lowest catalyst 0.5%, caustic 0.4%, seer 0.3%

**Largest popularity changes (same source domain, scope, tier):** no legend has two windows from the same source domain, scope, tier and metric

**Ranked-tier pick rates:** 15 tier-level observations retrieved, covering tiers: bronze, diamond, gold, master_predator_combined, platinum, predator. Status: tier-level coverage is sparse; see pick_rates.sets_excluded_from_concentration.


# Appendix E - Coverage matrix (rows per dataset and season)

Numbers are rows per season (S00-S31 shown as 00-31). A dash means no rows - the research found nothing or did not search; it does not mean nothing happened. Rows with no season are not shown.

| Dataset | 00 | 01 | 02 | 03 | 04 | 05 | 06 | 07 | 08 | 09 | 10 | 11 | 12 | 13 | 14 | 15 | 16 | 17 | 18 | 19 | 20 | 21 | 22 | 23 | 24 | 25 | 26 | 27 | 28 | 29 | 30 | 31 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| competitive_meta | - | - | - | - | - | - | - | 1 | - | 8 | - | - | - | 5 | - | - | - | - | 19 | - | - | - | 3 | 9 | 1 | 1 | 2 | 8 | 1 | 2 | 2 | - |
| equipment | 1 | - | - | - | 1 | 1 | 2 | 1 | - | 2 | - | - | 3 | - | - | 2 | - | - | 1 | - | 4 | 5 | - | - | 3 | - | - | - | 1 | - | 3 | 2 |
| equipment_changes | 13 | 1 | - | 2 | 6 | 1 | 1 | 1 | 2 | 5 | 2 | - | 7 | - | 4 | 6 | - | - | 5 | 1 | 5 | 5 | - | - | 3 | 2 | - | - | - | - | 3 | 3 |
| event_gameplay_changes | - | 1 | 1 | - | - | - | - | - | - | - | 1 | - | - | 1 | 1 | 1 | 2 | - | - | 1 | 1 | - | 6 | - | - | - | - | - | - | - | - | - |
| event_rewards | - | 3 | 3 | - | - | - | - | - | - | 1 | 2 | - | 1 | 1 | 1 | 3 | 2 | - | - | 1 | 2 | - | 10 | - | - | - | - | - | - | - | - | - |
| events | - | 1 | 2 | 3 | 1 | 1 | 1 | 1 | 1 | 1 | 2 | 1 | 2 | 1 | 1 | 1 | 2 | - | 1 | 3 | 1 | - | 3 | 2 | 3 | 3 | 6 | 2 | 2 | - | 2 | 1 |
| game_mode_changes | - | - | - | - | - | - | - | - | - | 1 | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - |
| game_modes | 2 | - | 2 | 2 | - | - | - | - | - | 1 | 2 | - | 1 | - | - | - | 2 | - | - | - | 1 | - | 1 | 1 | - | 1 | 1 | - | - | - | - | 1 |
| gameplay_changes | 4 | 1 | - | - | 3 | 2 | 7 | - | - | - | - | - | 1 | - | 1 | - | 2 | - | 4 | - | 5 | - | 7 | 1 | 12 | 1 | 1 | 6 | 8 | 6 | 2 | 28 |
| legend_abilities | 24 | 3 | 3 | - | - | - | - | - | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 4 | - | 3 | - | 3 | - | 9 | - | - | - | 3 | - | - | 1 | 4 | 4 | 3 |
| legend_changes | 1 | 2 | - | - | - | 2 | 5 | - | 7 | 9 | 3 | - | 5 | 4 | 13 | 2 | 36 | 13 | 15 | 13 | 17 | 6 | 7 | 24 | 13 | 5 | 14 | 18 | 6 | 25 | 21 | 30 |
| legend_compositions | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - |
| legend_performance | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 2 | 1 | 2 | 1 | 1 | 1 | 6 | 22 |
| legend_pick_rates | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 2 | 1 | 1 | 7 | 1 | 1 | 1 | 1 | 7 | 1 | 1 | 1 | 8 | 10 | 7 | 5 | 3 | 7 | 18 | 5 | 3 | 1 | 13 | 35 |
| legend_stats | 2 | 4 | - | - | - | - | 4 | - | 5 | 5 | 4 | 4 | 4 | 2 | 3 | - | - | - | - | 1 | 2 | 11 | - | 6 | - | 2 | - | 6 | - | 5 | 6 | 40 |
| legend_upgrades | - | - | - | - | - | - | - | - | - | - | - | - | - | - | 5 | - | 5 | - | - | - | 4 | 4 | - | 4 | 2 | 2 | 2 | - | 1 | 4 | - | 6 |
| legends | 8 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | - | 1 | - | 1 | - | 1 | - | - | - | 1 | - | - | - | 1 | - | - |
| loot_pools | 1 | - | 1 | 1 | 2 | 2 | 4 | 1 | 1 | 4 | 3 | 1 | 4 | - | 5 | 4 | 1 | - | 2 | - | 3 | 3 | 2 | 1 | 5 | - | 1 | - | 2 | - | 5 | 5 |
| map_changes | - | - | 1 | 3 | 3 | 1 | 2 | 1 | 1 | - | 1 | 1 | 2 | 1 | - | - | - | - | - | 1 | - | - | - | - | - | - | - | 6 | - | - | 2 | 8 |
| map_pois | 16 | - | 2 | 11 | 4 | 1 | - | - | 3 | - | - | - | - | - | - | - | - | - | - | 10 | - | - | - | - | - | - | - | 8 | - | - | 4 | - |
| map_rotations | 1 | - | - | 2 | 3 | 2 | 3 | 2 | 1 | - | - | 1 | 2 | - | - | - | - | - | 1 | 1 | - | 2 | - | - | - | - | - | - | - | - | - | 23 |
| maps | 2 | - | - | 1 | - | - | - | 1 | - | 5 | 4 | 3 | 3 | - | - | 1 | - | - | - | 1 | - | - | 1 | - | - | - | - | 1 | - | - | 1 | 1 |
| matchmaking_changes | - | - | 1 | 1 | - | 1 | - | - | - | - | - | - | - | - | - | - | - | - | - | - | 1 | - | - | - | - | - | 1 | 2 | - | 4 | 1 | 1 |
| patches | 9 | 8 | 6 | 11 | 8 | 9 | 5 | 7 | 7 | 8 | 2 | 3 | 6 | 5 | 4 | 2 | 2 | 3 | 5 | 3 | 4 | 2 | 3 | 2 | 6 | 4 | 4 | 4 | 4 | 5 | 6 | 11 |
| player_population | 7 | 1 | - | - | - | - | - | 3 | 4 | 5 | - | 3 | - | 2 | 3 | 1 | 8 | - | - | 2 | 5 | 3 | 4 | 4 | 1 | 2 | 1 | 2 | 6 | 1 | 4 | 5 |
| ranked_distribution | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | 1 | - | 1 | 4 | 8 | 1 | 1 | 5 | 13 |
| ranked_rules | - | - | 1 | 1 | 2 | 2 | 1 | 1 | 1 | 1 | - | 1 | 3 | 2 | - | - | - | 2 | - | 2 | 2 | - | - | - | - | - | 3 | - | - | 2 | - | 19 |
| seasons | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 |
| technical_changes | - | - | 2 | - | - | - | 1 | - | 1 | 2 | - | - | 1 | 1 | 2 | 1 | 1 | - | 2 | - | 4 | - | 2 | - | - | - | 1 | 1 | 1 | 1 | 7 | 1 |
| weapon_changes | 7 | 2 | 1 | 2 | 3 | - | 3 | - | 1 | 1 | 3 | - | 9 | 21 | 7 | 2 | 11 | 9 | 12 | 16 | 15 | 7 | 16 | 4 | 8 | 11 | 3 | 10 | 3 | 12 | 15 | 61 |
| weapon_stats | 7 | - | - | - | - | - | - | - | - | 1 | - | 3 | 2 | 4 | 5 | - | 17 | 3 | 1 | - | - | - | 25 | 12 | 1 | 69 | 14 | - | 8 | 4 | 5 | 521 |
| weapon_usage | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - |
| weapons | 13 | - | 1 | 1 | 1 | - | 2 | - | 1 | 1 | 1 | 1 | - | - | 1 | - | 1 | - | - | - | - | - | 2 | 1 | - | - | 1 | - | 1 | - | - | 8 |

![Statistical coverage matrix](../figures/F10_coverage_matrix.png)

*Shows where reliable evidence exists. Grey cells mean no source-backed row.*


# Appendix F - Evidence quality by dataset

any_citation_share counts rows that cite a source (single-source rows included); only OFFICIAL_CONFIRMED and CORROBORATED rows meet a verification standard. Shares are over assessable rows (UNAVAILABLE placeholders excluded).

| Dataset | Rows | Placeholders (UNAVAILABLE) | Official share | Corroborated (2+ sources) | Any citation | Disputed | No citation / estimate |
|---|---|---|---|---|---|---|---|
| seasons | 32 | 0 | 0.812 | 0.156 | 1.0 | 0.0 | 0.0 |
| patches | 168 | 23 | 0.455 | 0.172 | 0.972 | 0.131 | 0.028 |
| legends | 28 | 0 | 0.536 | 0.393 | 1.0 | 0.071 | 0.0 |
| legend_changes | 380 | 50 | 0.118 | 0.148 | 0.964 | 0.061 | 0.036 |
| legend_stats | 184 | 114 | 0.171 | 0.057 | 0.9 | 0.043 | 0.1 |
| legend_pick_rates | 213 | 63 | 0.007 | 0.02 | 0.94 | 0.153 | 0.06 |
| legend_performance | 62 | 42 | 0.0 | 0.0 | 0.75 | 0.2 | 0.25 |
| weapons | 37 | 0 | 0.162 | 0.27 | 0.757 | 0.027 | 0.243 |
| weapon_stats | 775 | 285 | 0.022 | 0.141 | 0.878 | 0.282 | 0.082 |
| weapon_changes | 298 | 10 | 0.174 | 0.174 | 0.951 | 0.052 | 0.045 |
| events | 51 | 9 | 0.214 | 0.214 | 0.881 | 0.024 | 0.119 |
| game_modes | 36 | 5 | 0.097 | 0.129 | 0.903 | 0.032 | 0.097 |
| ranked_rules | 52 | 13 | 0.359 | 0.154 | 0.923 | 0.103 | 0.077 |
| ranked_distribution | 36 | 8 | 0.0 | 0.0 | 0.75 | 0.214 | 0.214 |
| competitive_meta | 129 | 14 | 0.017 | 0.252 | 0.878 | 0.13 | 0.113 |
| player_population | 88 | 16 | 0.069 | 0.194 | 0.694 | 0.181 | 0.278 |
| gameplay_changes | 145 | 34 | 0.369 | 0.126 | 0.919 | 0.09 | 0.072 |
| technical_changes | 63 | 16 | 0.234 | 0.213 | 0.83 | 0.085 | 0.149 |
| equipment | 65 | 0 | 0.123 | 0.108 | 0.492 | 0.108 | 0.508 |
| maps | 32 | 0 | 0.031 | 0.406 | 0.781 | 0.031 | 0.219 |

![Evidence composition by dataset](../figures/F11_evidence_quality.png)

*Share of rows per verification status.*


# Appendix G - Independent verification ledger summary

| Dataset | Confirmed | Partially | Contradicted | Unverifiable | Not checked |
|---|---|---|---|---|---|
| competitive_meta | 29 | 7 | 0 | 5 | 5 |
| equipment | 3 | 5 | 0 | 0 | 2 |
| equipment_changes | 7 | 4 | 0 | 5 | 0 |
| events | 11 | 1 | 0 | 3 | 1 |
| game_modes | 2 | 2 | 1 | 0 | 3 |
| gameplay_changes | 6 | 2 | 1 | 2 | 9 |
| legend_abilities | 3 | 3 | 1 | 0 | 1 |
| legend_changes | 27 | 12 | 3 | 18 | 12 |
| legend_performance | 4 | 0 | 0 | 4 | 0 |
| legend_pick_rates | 6 | 6 | 0 | 10 | 0 |
| legend_stats | 2 | 0 | 1 | 5 | 0 |
| legends | 13 | 5 | 0 | 2 | 8 |
| loot_pools | 4 | 3 | 0 | 3 | 0 |
| maps | 2 | 1 | 0 | 0 | 3 |
| matchmaking_changes | 3 | 2 | 0 | 0 | 0 |
| patches | 13 | 6 | 1 | 2 | 10 |
| player_population | 14 | 14 | 2 | 5 | 9 |
| ranked_distribution | 5 | 3 | 0 | 0 | 0 |
| ranked_rules | 2 | 17 | 0 | 0 | 3 |
| seasons | 17 | 25 | 0 | 2 | 8 |
| technical_changes | 13 | 4 | 2 | 3 | 6 |
| weapon_changes | 22 | 20 | 1 | 11 | 6 |
| weapon_stats | 7 | 12 | 2 | 5 | 0 |


**Contradicted claims** (all 15) and what the independent check found:

| Claim row | Dataset | Recorded status | Independent finding | Evidence |
|---|---|---|---|---|
| legends-01-bloodhound-chg-011 | legend_changes | RECALL_UNVERIFIED | Gibraltar became Support in the Season 16 (Revelry) class overhaul, not S09 | https://www.gosugamers.net/entertainment/news/65166-everything-you-want-to-know-about-apex-legends-season-16-revelry |
| gameplay-systems-1-007 | gameplay_changes | RECALL_UNVERIFIED | Evo shield first appeared Season 4 (LTE item); became default armor in Season 6 | https://beebom.com/apex-legends-evo-shield-changes/amp/ |
| gap-weapons-ar-smg-lmg:wc:042 | weapon_changes | ESTIMATE | Base mag 18 unchanged in S22; white mag cut 24->21 (blue 27->24); later S31-era cuts to 20/22 reported | https://www.ea.com/games/apex-legends/news/overclocked-midseason-patch-notes |
| gap-weapons-other-ws-028 | weapon_stats | DISPUTED | 88 total (8 pellets x 11) | https://www.dexerto.com/wikis/apex-legends/weapons/shotgun/mastiff-shotgun/ |
| weapons-02-re-45-stat-019 | weapon_stats | DISPUTED | 18 (Dotesports S25); Liquipedia lists 16 | https://dotesports.com/apex-legends/news/apex-legends-weapon-damage-stats-list |
| catalog-seasons-events-modes-mode-shadow-royale | game_modes | THIRD_PARTY | First introduced in 2020 Fight or Fright event; 2021 run was Oct 26-Nov 2 within Monsters Within (event began Oct 12) | https://charlieintel.com/apex-legends-halloween-event-skins-start-date-ltm/133066 |
| technical-evolution-007 | technical_changes | RECALL_UNVERIFIED | Cross-play beta began 2020-10-06 (Season 6, Aftermarket event); not Season 14/2022 | https://www.windowscentral.com/apex-legends-cross-play-beta |
| technical-evolution-011 | technical_changes | RECALL_UNVERIFIED | Native PS5/Xbox Series X\|S versions launched 2022-03-29 (Warriors Collection event); 120fps deferred to later update | https://www.gematsu.com/2022/03/apex-legends-for-ps5-xbox-series-launches-march-29 |
| gap-weapons-balance-history-p-006 | patches | THIRD_PARTY | 2024-01-09 | https://mp1st.com/news/apex-legends-update-2-41-brings-ff7-rebirth-content-and-ignite-mid-season-changes-this-jan-9 |
| gapfill2-seasons-S18-S20-l-008 | legend_changes | THIRD_PARTY | EA Ignite mid-season notes: Piercing Spikes need line of sight to an enemy before they activate (requirement, not removal) | https://www.ea.com/ea-play/news/ignite-mid-season-patch-notes |
| gapfill2-seasons-S24-S26:lc:009 | legend_changes | DISPUTED | Passive shield regen rate doubled (1/s to 2/s, i.e. faster), not a timer lengthened from 1s to 2s | https://www.thespike.gg/apex-legends/legends/wattson-mid-season-buff |
| gapfill2-population-046 | player_population | ESTIMATE | ~770,000 bans reported ~May 2019 (Season 1 era); 'nearly 800,000' is a headline rounding | https://www.engadget.com/2019/05/03/apex-legends-blocked-cheater-accounts/ |
| gapfill2-population-045 | player_population | THIRD_PARTY | Reported 2019-05-03 (Season 1), not S21/2024-06-30 | https://www.engadget.com/2019/05/03/apex-legends-blocked-cheater-accounts/ |
| gapfill2-legend-perks-current:abil:010 | legend_abilities | THIRD_PARTY | Midseason Split 2 kept Overheat (no longer decays when not firing/swapping; applies to one weapon); no silence/slow found | https://www.ea.com/games/apex-legends/news/overclocked-midseason-patch-notes |
| gapfill2-legend-perks-current:stat:033 | legend_stats | THIRD_PARTY | 20 s (Amped Cover, 3 charges per Dexerto table; wiki.gg 20s) | https://dexerto.com/apex-legends/apex-legends-ultimate-tactical-ability-cooldowns-all-legends-1512776 |

Full ledger: `data/claim_verification.csv`. Sampling was stratified by dataset and weighted to numeric/date claims and to rows labelled official or corroborated; it is not a random sample, so the contradiction rate (3.2% of checked claims) is indicative, not an error rate for the whole database.


# Appendix H - Corrections applied

| ID | Dataset | Op | Target | Reason | Origin |
|---|---|---|---|---|---|
| C001 | patches | set | {"row_id": "gap-weapons-balance-history-p-006"} | Ignite mid-season patch went live 2024-01-09, not the estimated 2023-09-12 (which precedes S19 start 2023-10-31) | AF-03 |
| C002 | patches | set | {"row_id": "seasons-S18-S20-p-s19-mid"} | Undated official row for the same patch as C001; date supplied by independent search result (SportsKeeda/SI); official URL retained | AF-04 |
| C003 | patches | set | {"row_id": "seasons-S24-S26:takeover-game-updates"} | Pre-season announcement article, not a live patch; excluded from patch-cadence statistics | AF-05 |
| C004 | patches | set | {"row_id": "seasons-S18-S20-p-s19-announce"} | Pre-release preview article, not a live patch | AF-05 |
| C011 | legend_changes | set | {"row_id": "legends-01-bloodhound-chg-010"} | Class-system change rows were dated 2021-11-02 (S11 start / S09); independent review places the class-rework change in S16 (2023-02-14). Medium confidence; original date kept in original_values | AF-19 |
| C012 | legend_changes | set | {"row_id": "legends-01-bloodhound-chg-011"} | Class-system change rows were dated 2021-11-02 (S11 start / S09); independent review places the class-rework change in S16 (2023-02-14). Medium confidence; original date kept in original_values | AF-19 |
| C013 | legend_changes | set | {"row_id": "legends-01-bloodhound-chg-012"} | Class-system change rows were dated 2021-11-02 (S11 start / S09); independent review places the class-rework change in S16 (2023-02-14). Medium confidence; original date kept in original_values | AF-19 |
| C014 | legend_changes | set | {"row_id": "legends-01-bloodhound-chg-013"} | Class-system change rows were dated 2021-11-02 (S11 start / S09); independent review places the class-rework change in S16 (2023-02-14). Medium confidence; original date kept in original_values | AF-19 |
| C015 | legend_changes | set | {"row_id": "legends-01-bloodhound-chg-014"} | Class-system change rows were dated 2021-11-02 (S11 start / S09); independent review places the class-rework change in S16 (2023-02-14). Medium confidence; original date kept in original_values | AF-19 |
| C020 | game_modes | set | {"row_id": "gap-s31-cipher-state-game_modes-001", "mode_id": "ranked-br"} | Ranked BR introduced S02 (2019-07-02); 2026-11-03 is the S31 start (current-state snapshot date) | AF-20 |
| C021 | game_modes | set | {"row_id": "gap-maps-modes-current-game_modes-001"} | Keep intro and removal dates in separate fields (removal date was interpreted as intro) | AF-21 |
| C022 | game_modes | set | {"row_id": "game-modes-m06"} | Ranked Arenas intro season reconciled with its own date 2021-05-04 (S09) | AF-21 |
| C023 | game_modes | set | {"row_id": "catalog-seasons-events-modes-mode-ranked-arenas"} | as C022 | AF-21 |
| C030 | events | delete | {"event_id": "overdrive"} | Overdrive is the Season 29 name (EA slug overclocked), not an event; both rows removed | AF-24 |
| C031 | events | delete | {"event_id": "season-31-cipher-launch"} | Season launch context row, not an event | AF-24 |
| C032 | events | set | {"event_id": "galactic-games"} | Wiki end 2025-11-04 is Raise Hell end; EA + 4 outlets say 2025-08-19 to 2025-09-09 | AF-25 |
| C033 | events | set | {"row_id": "events-S11-S21-010"} | FF VII Rebirth crossover ran 2024-01-09 to 2024-01-30 with the Ignite mid-season update | AF-26 |
| C040 | legends | set | {"row_id": "legends-04-fuse:legend:fuse"} | Fuse launched as Offensive (Assault is the S09+ class name) | AF-28 |
| C041 | legends | set | {"row_id": "legends-05-newcastle-legends-001"} | Newcastle launched as Defensive (Support is incorrect for launch class) | AF-29 |
| C042 | legend_changes | set | {"row_id": "legends-05-newcastle-legend_changes-020"} | Source text internally inconsistent (penalty "reduced from 25% to 75%"); numeric direction cannot be determined | AF-32 |
| C050 | weapons | set | {"weapon_id": "havoc"} | Havoc added to the game with the Launch/Season 0 update on 2019-02-20 per independent review (medium confidence) | AF-15 |
| C060 | legend_changes | set | {"row_id": "gapfill2-seasons-S18-S20-l-008"} | Verifier: EA Ignite mid-season notes describe spikes needing line of sight to activate; recorded direction (requirement removed, buff) appears reversed | V11 |
| C061 | legend_changes | set | {"row_id": "gapfill2-seasons-S24-S26:lc:009"} | Two independent sources (The Spike, DBLTap) say the passive regen doubled (faster); the "timer 1s to 2s" metric label was mislabelled | V11 |
| C062 | player_population | set | {"row_id": "gapfill2-population-045"} | The 770K cheater-ban figure dates to early May 2019 (Engadget 2019-05-03), not 2024 | V15 |
| C063 | player_population | delete | {"row_id": "gapfill2-population-046"} | "Nearly 800,000" is a headline rounding of the 2019 770K figure (row 045), not a separate count | V15 |
| C064 | player_population | delete | {"row_id": "gapfill2-population-006"} | Rounded variant (410k) of the same S13 Steam peak as row 007; not an independent observation | V15 |
| C065 | player_population | delete | {"row_id": "gapfill2-population-008"} | Rounded variant (411k) of the same S13 Steam peak as row 007; not an independent observation | V15 |
| C066 | player_population | set | {"row_id": "gapfill2-population-007"} | Three rounded/lower-bound variants of one peak (SteamDB ~412.5k); kept as one rounded observation, "over 412,000" | V15 |
| C067 | competitive_meta | set | {"row_id": "gapfill2-algs-early-007"} | Verifier: 1,000,000 USD was the initial base pool; the final Championship pool was 2,580,590 USD. Kept as DISPUTED/historical announcement figure | V14 |
| C068 | competitive_meta | set | {"row_id": "gapfill2-algs-early-008"} | Verifier: final pool 2,580,590 USD | V14 |
| C069 | competitive_meta | set | {"row_id": "gapfill2-algs-early-009"} | One source says the Winter Circuit start was delayed to 2021-01-29; OFFICIAL_CONFIRMED label overconfident | V14 |
| C079 | competitive_meta | set | {"row_id": "gapfill2-algs-early-029"} | Two different maps carry identical value text (probable copy-paste error); neither verified | V14 |
| C070 | competitive_meta | set | {"row_id": "gapfill2-algs-early-030"} | Two different maps carry identical value text (probable copy-paste error); neither verified | V14 |
| C073 | ranked_distribution | set | {"row_id": "gapfill2-ranked-history-rd-005"} | Single tracker table sums to 99.98% but values implausible against official S26 data (Diamond III+ <2%); tracker population/method unknown | V16 |
| C074 | ranked_distribution | set | {"row_id": "gapfill2-ranked-history-rd-006"} | as C073 | V16 |
| C075 | ranked_rules | set | {"row_id": "gapfill2-ranked-history-rr-001"} | Verifier correction of overstated claim | V16 |
| C076 | ranked_rules | set | {"row_id": "gapfill2-ranked-history-rr-018"} | Apparent conflict is a scale, not two competing values | V16 |
| C077 | legend_abilities | set | {"row_id": "gapfill2-legend-perks-current:abil:010"} | Verifier contradicted silence+slow rework | V18 |
| C078 | legend_stats | set | {"row_id": "gapfill2-legend-perks-current:stat:033"} | Two sources (Dexerto cooldown table, wiki.gg) give Amped Cover cooldown 20 s, not 25 s | V18 |
| C080 | seasons | set | {"season_id": "S24"} | Season row text concludes transformative=true on inference; stored flag contradicted its own reasoning (flag remains an INFERENCE, not a published classification) | V10 |
| C081 | seasons | set | {"season_id": "S29"} | as C080 (medium-low confidence per the researcher) | V10 |
| C082 | seasons | set | {"season_id": "S31"} | Season ongoing; significance provisional; flag not assessed | V10 |
| C090 | events | delete | {"event_id": "techno-terror-end-alt"} | Alternate-end-date row for Techno Terror: a 1-day difference (timezone/inclusive day) is a convention artefact, not a separate event | AF-27 |
| C091 | legends | set | {"legend_id": "revenant"} | Official S18 notes: Revenant reworked from Assault to Skirmisher; class_current was stale | AF-31 |
| C100 | weapons | set | {"weapon_id": "hemlok-burst-ar"} | Hemlok is a launch weapon (Liquipedia, metabot.gg); the S31 value recorded the return to floor loot, not release (gapfill4-weapon-release). | AF-16/gapfill4 |
| C101 | legends | set | {"legend_id": "ballistic"} | Ballistic debuted in S17 as Assault (GameSpot guide, EA help guide); earlier 'Support' original had no source (AF-30, gapfill4-legend-classes). | AF-30 |
| C102 | legends | set | {"legend_id": "alter"} | EA characters hub and Fandom list Alter as Skirmisher; earlier 'Support'/'Controller' original values were unsupported, so class_original is left null (debut class not retrieved). | gapfill4 |


# Appendix I - Adversarial review findings and resolution

| ID | Severity / confidence | Topic | Resolution | Where |
|---|---|---|---|---|
| M01 | methodology / high | Popularity vs strength (Q1) | LIMITATION STATED: No popularity-implies-strength claim is made anywhere; report states the only joint snapshots show no positive pick/win association (n=3-4). | report ch. Statistics; analysis METHODS |
| M02 | methodology / high | Low pick vs weak (Q2) | LIMITATION STATED: Low pick rate is never read as weakness. | report |
| M03 | methodology / high | Buff/nerf -> popularity causality (Q3) | FIXED: Pre/post analysis restricted to same-source pairs on both sides of a dated change; 0 eligible pairs; reported as insufficient data, no causal claim. | analysis.py pre_post_balance_effect |
| M04 | methodology / high | Confounding by simultaneous changes (Q4) | LIMITATION STATED: Confounding by simultaneous changes disclosed; no single-cause attributions. | report |
| M05 | methodology / high | Metric-definition mixing (Q5) | FIXED: Four pick metrics kept separate; sets grouped per source article, scope, tier, window and metric; tracker_name strings not used for grouping. | analysis.py; consolidate.py DEDUPE_EXTRA_IGNORE |
| M06 | methodology / high | Tracker selection bias (Q5) | LIMITATION STATED: Tracker populations are labelled self-selected subsets; no whole-player-base claims. | report; figure captions |
| M07 | methodology / high | Analysis over-claim: concentration statistics (audit) | FIXED: Concentration computed only for sets with >=8 unique legends summing to 85-115; none currently qualify, so reported as insufficient data. | analysis.py |
| M08 | methodology / high | Analysis over-claim: population percentages (audit) | FIXED: first_to_last_pct_change deleted; population shown as isolated observations per metric and scope. | analysis.py; figures F14; dashboard |
| M09 | methodology / high | Analysis over-claim: weapon TTK carries stale inputs forward (audit, Q7) | FIXED: TTK trend dropped; S31 values only, each flagged with input provenance and oldest-input age. | analysis.py; consolidate.py compute_ttk |
| M10 | methodology / high | Theoretical DPS/TTK vs practical effectiveness (Q7) | FIXED: Theoretical-only caveat on every table; source-backed vs mixed inputs marked. | report Appendix C; analysis |
| M11 | methodology / medium | Weapon usage evidence (Q7/Q8) | LIMITATION STATED: Weapon usage evidence is thin (9 rows); no claims about meta weapons beyond what rows state. | report |
| M12 | methodology / high | Ranked statistics comparability (Q6) | LIMITATION STATED: Rank distributions shown per source and season; ranked systems are not comparable across seasons. | report |
| M13 | methodology / high | Pro (ALGS) vs ranked translation (Q8) | LIMITATION STATED: ALGS presence is not translated into pubs/ranked strength. | report |
| M14 | methodology / medium | Steam CCU vs cross-platform population (Q9) | FIXED: Steam CCU labelled Steam-only; kept separate from EA-reported and other metrics. | data dictionary; dashboard; F14 |
| M15 | methodology / medium | Population figure F14 and time-series construction (audit) | FIXED: F14 re-drawn as separate observations per metric/scope, no connecting lines; dashboard same. | figures.py; dashboard template |
| M16 | methodology / medium | Events vs engagement (Q10) | LIMITATION STATED: No claim that events changed engagement. | report |
| M17 | methodology / medium | Event duration statistics (audit) | FIXED: Non-event rows (Overdrive, S31 launch) removed; duplicates merged by event_id; duration stats rerun with n reported. | corrections C030/C031/C090; consolidate.py |
| M18 | methodology / medium | Season ranking / balance counts (audit) | FIXED: Season rankings relabelled documentation density. | analysis.py; dashboard |
| M19 | methodology / medium | Developer intent vs outcome (Q12) | LIMITATION STATED: "Worked/failed" judgements about balance decisions are not made from popularity data. | report |
| M20 | methodology / medium | Historical vs current comparability (Q11) | LIMITATION STATED: Cross-era comparisons carry explicit comparability warnings. | report |
| M21 | methodology / medium | Patch cadence statistics (audit) | FIXED: Patch cadence excludes announcements, future-dated rows and placeholders. | analysis.py |
| M22 | methodology / medium | Season duration statistics (audit) | FIXED: One end-date convention; first vs second half tested (Mann-Whitney) and reported. | consolidate.py; analysis.py |
| M23 | methodology / medium | Duplicate / mislabeled observations inflating n (audit) | FIXED: Pick-rate dedupe ignores tracker_name/population_note text; source_article grouping added. | consolidate.py |
| M24 | methodology / medium | Predator 'win rate' definition and mixed scopes (audit) | LIMITATION STATED: Predator win rates labelled with scope; not used as legend-strength evidence. | report |
| M25 | methodology / medium | Weekly-change and blended-snapshot figures (audit) | LIMITATION STATED: Weekly-change blended snapshots are not used in any statistic. | report |
| M26 | methodology / low | Metabot and secondary-site pick rates (Q5) | LIMITATION STATED: Secondary-site pick rates labelled with their own definitions. | report |
| M27 | methodology / low | Coverage-derived 'evidence quality' shares (audit) | FIXED: Evidence-quality shares split into any-citation vs 2+-source corroboration, over assessable rows. | analysis.py |
| M28 | methodology / low | Class-level and legend-count conclusions (Q1/Q2 extension) | LIMITATION STATED: No class-level balance conclusions are drawn. | report |
| AF-01 | factual / medium | seasons: end_date / duration_days | FIXED: Season end = next start - 1 day (S01 now ends 2019-07-01). | consolidate.py postprocess |
| AF-02 | factual / medium | patches: season_id (audit flag: date outside window) | RESOLVED: Consequence of AF-01: June-20 update now falls inside S01. | consolidate.py |
| AF-03 | factual / high | patches: date / patch_id / season window | FIXED: C001 | corrections |
| AF-04 | factual / high | patches: date / duplicate row | FIXED: C002; the two rows merge on patch_id | corrections |
| AF-05 | factual / low | patches: date vs season window | FIXED: C003/C004 patch_type announcement; excluded from cadence | corrections; analysis.py |
| AF-06 | factual / high | legend_changes: classification (audit flag: direction mismatch) | NO CHANGE (false positive): Mad Maggie fire damage taken 100->50 is a buff as recorded. | - |
| AF-07 | factual / high | weapon_changes: classification (audit flag: direction mismatch) | NO CHANGE (false positive): Charge Rifle selectfire penalty 40->25 is a buff as recorded. | - |
| AF-08 | factual / high | seasons: new_map_ids | FIXED: new_legend/weapon/map ids are now derived from the legends/weapons/maps tables (BR maps only) | consolidate.py postprocess |
| AF-09 | factual / high | seasons: new_weapon_ids | FIXED: new_legend/weapon/map ids are now derived from the legends/weapons/maps tables (BR maps only) | consolidate.py postprocess |
| AF-10 | factual / high | seasons: new_weapon_ids | FIXED: new_legend/weapon/map ids are now derived from the legends/weapons/maps tables (BR maps only) | consolidate.py postprocess |
| AF-11 | factual / high | seasons: new_weapon_ids | FIXED: new_legend/weapon/map ids are now derived from the legends/weapons/maps tables (BR maps only) | consolidate.py postprocess |
| AF-12 | factual / medium | seasons: new_weapon_ids | FIXED: new_legend/weapon/map ids are now derived from the legends/weapons/maps tables (BR maps only) | consolidate.py postprocess |
| AF-13 | factual / medium | seasons: new_weapon_ids | FIXED: new_legend/weapon/map ids are now derived from the legends/weapons/maps tables (BR maps only) | consolidate.py postprocess |
| AF-14 | factual / low | seasons: new_weapon_ids | FIXED: new_legend/weapon/map ids are now derived from the legends/weapons/maps tables (BR maps only) | consolidate.py postprocess |
| AF-15 | factual / medium | weapons: release_date | FIXED (medium confidence): C050 Havoc 2019-02-20, S00 | corrections |
| AF-16 | factual / low | weapons: release_season_id / release_date | FIXED: alias hemlok -> hemlok-burst-ar; Hemlok release corrected to S00 2019-02-04 (C100, gap-fill 4); 15 launch weapons remain RECALL_UNVERIFIED at S00 with the launch date and Devotion has a null date | WEAPON_ALIAS; corrections C100 |
| AF-17 | factual / high | weapons: weapon_id (duplicate variant ids) | FIXED: Weapon id alias map; 46 -> 37 weapon rows | consolidate.py |
| AF-18 | factual / medium | maps: map_id (variant ids inflating BR map count) | FIXED: parent_map_id and map_category; only 6 BR maps count | consolidate.py |
| AF-19 | factual / high | legend_changes: season_id / date | FIXED (medium confidence): C011-C015 class-change rows moved to S16/2023-02-14 | corrections |
| AF-20 | factual / high | game_modes: date | FIXED: C020 | corrections |
| AF-21 | factual / low | game_modes: season_id vs date | FIXED: C021-C023 | corrections |
| AF-22 | factual / high | seasons: end_date convention / duration_days | FIXED: single end-date convention | consolidate.py |
| AF-23 | factual / high | seasons: meta_summary | FIXED: S12-S31 profiles filled by gap-fill 2; richest narrative kept on merge | raw/gapfill2-*; consolidate.py RICHEST_FIELDS |
| AF-24 | factual / medium | events: row (not an event) | FIXED: C030/C031 | corrections |
| AF-25 | factual / high | events: verification_status / field_conflicts | FIXED: C032 | corrections |
| AF-26 | factual / medium | events: season_id / start_date / end_date | FIXED: C033 | corrections |
| AF-27 | factual / high | events: event_id duplicates | FIXED: Events merged on event_id; C090 removes the alternate-end row; events 59 -> 51 | consolidate.py; corrections |
| AF-28 | factual / medium | legends: class_original | FIXED: C040 | corrections |
| AF-29 | factual / medium | legends: class_original | FIXED: C041 | corrections |
| AF-30 | factual / low | legends: class_original -> class_current | FIXED: Ballistic class_current Assault is corroborated (GameSpot, EA help guide); class_original corrected to Assault (C101); Alter original left null (C102) | corrections C101/C102 |
| AF-31 | factual / low | legend_changes: new_value vs legends.class_current | PARTLY FIXED: Revenant (C091) and Ballistic corrected; Valkyrie and Horizon pre-S16 classes remain DISPUTED (Offensive per a Gamerant-attributed list vs Recon per apexdb); Mirage history unresolved | corrections |
| AF-32 | factual / low | legend_changes: previous_value / new_value / classification | FIXED: C042 | corrections |
| AF-33 | factual / low | player_population: season_id vs date | FIXED: date->season rule with 1-day tolerance; originals in season_id_reported | consolidate.py postprocess |
| AF-34 | factual / medium | matchmaking_changes: season_id | FIXED: same rule | consolidate.py postprocess |
| AF-35 | factual / low | game_modes\|map_changes\|gameplay_changes: date semantics | FIXED: future-dated rows flagged temporal_status; leaks flagged is_leak_or_rumour | consolidate.py |
| AF-36 | factual / medium | patches: field_conflicts / verification_status DISPUTED | PARTLY FIXED: patch_name removed from conflict fields; the Eclipse merged-facts row not split | consolidate.py |
| AF-37 | factual / medium | seasons: start_date (field_conflicts) | FIXED: S11 forum-thread date ignored as a competing start date | consolidate.py IGNORE_CONFLICT_VALUES |


# Appendix J - Source registry summary

803 distinct URLs. Top domains by rows supported:

| Domain | Rows supported | Official EA |
|---|---|---|
| ea.com | 477 | yes |
| dotesports.com | 216 |  |
| metabot.gg | 186 |  |
| esports.gg | 173 |  |
| sportskeeda.com | 114 |  |
| dexerto.com | 113 |  |
| forums.ea.com | 102 | yes |
| apexlegends.wiki.gg | 94 |  |
| apexlegends.fandom.com | 88 |  |
| gamespot.com | 82 |  |
| liquipedia.net | 58 |  |
| gfinityesports.com | 56 |  |
| help.ea.com | 56 | yes |
| gameriv.com | 47 |  |
| allthings.how | 39 |  |
| games.gg | 30 |  |
| timesaver.gg | 25 |  |
| upcomer.com | 25 |  |
| si.com | 25 |  |
| talkesport.com | 25 |  |
| charlieintel.com | 21 |  |
| esportsinsider.com | 21 |  |
| pcgamer.com | 19 |  |
| pley.gg | 18 |  |
| videogames.si.com | 17 |  |

Full registry with per-URL tier, datasets and status mix: `data/sources.csv`.
