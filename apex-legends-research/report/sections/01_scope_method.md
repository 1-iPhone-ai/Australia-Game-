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
