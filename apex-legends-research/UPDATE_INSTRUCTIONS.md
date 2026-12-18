# How to update the database

The pipeline is deterministic: raw agent/human evidence files go in, canonical datasets, analysis, figures, the encyclopedia and the dashboard come out.

```bash
python3 scripts/consolidate.py          # raw/*.json + corrections/ + verification/  ->  data/*.csv|json, apex_database.xlsx
python3 scripts/build_dictionary.py     # data/DATA_DICTIONARY.md
python3 scripts/analysis.py             # analysis/analysis_results.json + tables
python3 scripts/figures.py              # figures/*.png|svg + manifest.json
python3 scripts/build_encyclopedia.py   # report/encyclopedia, report/legends, report/weapons
python3 scripts/build_dashboard.py      # dashboard/apex_dashboard.html (standalone)
node scripts/test_dashboard.cjs         # Playwright smoke test of all 15 views
```

## Adding a new season or patch
1. Read the official patch notes (ea.com). Add rows to a new `raw/<label>.json` shaped `{"agent": "<label>", "datasets": {"patches": [...], "legend_changes": [...], ...}}` following `00_data_contract.md` (every row needs `row_id`, `verification_status`, `source_url`).
2. Use `RECALL_UNVERIFIED` only for structural facts. Statistics (pick rates, win rates, population, ALGS, rank distributions) need a retrieved source or must be recorded as `UNAVAILABLE`.
3. Run the pipeline. Look at `data/consolidation_report.json` (`problems`, `quarantined_rows`, `postprocess`) and `data/quarantine.csv`.
4. Add a season row (start date; the previous season's end is derived automatically as start - 1 day).

## Fixing a wrong value
Never edit `raw/`. Add an entry to `corrections/corrections.json`:
```json
{"id": "C100", "dataset": "events", "op": "set", "match": {"event_id": "x"}, "set": {"end_date": "2027-01-01"},
 "evidence_url": "https://...", "reason": "why", "origin": "who/what found it"}
```
`op` may be `set` or `delete`. Matches are on exact field values of raw rows. The change is stamped on the row (`correction_id`, `original_values`); deleted rows are listed in `data/corrections_deleted_rows.csv`.

## Adding observations with sample sizes
Pick-rate / win-rate rows must carry tracker name, scope, observation window, `sample_size` and a `population_note`. Use a different `source_url` per article so the analysis keeps sets separate.

## Re-running independent verification
Sample claims into `verification/claims_V*.json`, have verifiers write verdicts to `verification/V*.json` (`row_id`, `verdict`, `evidence_url`, `independent_of_original_source`, `note`); consolidation joins them into `claim_verification`.
