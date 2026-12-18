# Statistical Methods and Limits

All analysis is produced by `scripts/analysis.py` from `data/*.json` and written to `analysis/analysis_results.json` plus CSV tables in `analysis/`. Each statistic carries its `n`. When data is too thin the result is `{"status": "insufficient_data", "reason": ...}` instead of an estimate.

## What was computed

| Analysis | Method | Guardrail |
|---|---|---|
| Balance-change counts | Count `legend_changes` / `weapon_changes` rows by classification, season, entity; "source-backed" subset uses OFFICIAL_CONFIRMED, CORROBORATED, THIRD_PARTY only. Group rows (`is_group_row`) and UNAVAILABLE placeholders are excluded. | Counts are **lower bounds** of retrieved changes, not the full official history. |
| Patch cadence | Distinct dated live patches; gap in days between consecutive distinct dates; mean, median, SD, bootstrap 95% CI (5,000 resamples, seed 12345) of the mean. | Announcements, future-dated rows and placeholders are excluded. The registry holds retrieved patches, so gaps are upper bounds. |
| Season duration | Days from season start to the day before next season start. First half (S01-S15) vs second half (S16-S30) compared with a two-sided Mann-Whitney U test. | Descriptive; no causal interpretation. Running season excluded. |
| Events | Counts per season; duration where both dates exist. | Season launches and season names are not events (rows removed by correction C030/C031). |
| Game-mode longevity | `removed_date` (or today for permanent/returning modes) minus `intro_date`. | LTMs with unknown end are excluded. |
| Pick-rate concentration | One **set** = one source article x scope x tier x observation window x metric. HHI = sum(share^2) x 10,000 and exp(Shannon entropy) over listed legends, re-normalised. | Only for sets with >=8 unique legends, metric `pick_rate`, and a total within 85-115 (a share-of-players distribution). Values are only comparable within a set. Tracker free-text names are never used for grouping. |
| Cross-tier correlation | Pearson and Spearman between two scopes/tiers **of the same article, window and metric** with >=8 common legends. | Otherwise reported as insufficient. No pooling across trackers. |
| Pre/post balance effect | A balance change qualifies only if the same source/scope/tier/metric has an observation entirely before and entirely after the change date. | Zero eligible pairs were found; **no claim is made that any buff or nerf changed popularity.** Correlation would not prove causation in any case. |
| Weapon lethality | Theoretical DPS, damage per magazine, shots to kill and body-shot TTK from `weapon_stats` valid in S31 (formulas in the data dictionary). Reported for weapons whose inputs are all source-backed, with an `inputs_carried_forward` age. | Ignores recoil, accuracy, burst/charge/spin-up delay, reload (except in the sustained metric), and headshots. Not a measure of in-game effectiveness. |
| TTK trend | **Not computed.** The weapon set and stat coverage differ per season, so a mean across weapons is not like-for-like. | Per-weapon calculated series are in `weapon_ttk`. |
| Population | Series shown per metric and scope; no percent-change between first and last observation. | Steam CCU != cross-platform players; EA-reported counts are a separate metric; observations differ in definition and window. |
| Season ranking | Rows retrieved per season (patches + legend changes + weapon changes). | Labelled **documentation density**; it reflects retrieval effort and coverage, not true volume of change. |
| Evidence quality | Shares over assessable rows (UNAVAILABLE placeholders excluded). `any_citation_share` (a source is attached) is reported separately from `corroborated by 2+ sources` (CORROBORATED). | A cited row is not necessarily a verified row. |

## Things deliberately not done

* No extrapolation of pick rates, win rates or populations to periods or populations that were not observed.
* No combination of the four different "pick" metrics: player pick share, squad presence, ALGS team-game presence, Predator-lobby share.
* No causal language about balance changes, events or marketing and engagement.
* No ranking of Legends or weapons by "strength" from popularity.

## Independent checks

* `verification/` holds a 258-claim stratified sample verified by independent agents (verdict + evidence URL), the adversarial methodology review (28 issues) and the adversarial factual review (37 items). The correction layer (`corrections/corrections.json`) and several derived rules in `scripts/consolidate.py` implement the accepted findings; each applied correction is stamped on the affected row.
