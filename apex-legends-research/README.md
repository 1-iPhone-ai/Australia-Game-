# Apex Legends: The Definitive Historical Encyclopedia & Statistical Intelligence Database

Coverage: launch (2019-02-04) to Season 31 "Cipher" (began 2026-11-03). Research as of 2026-12-18.

## Start here

| Deliverable | Path |
|---|---|
| Publication PDF (report + appendices + encyclopedia volumes) | `report/APEX_LEGENDS_REPORT.pdf` |
| Canonical report (Markdown; chapters 1-11 + appendices A-J) | `report/APEX_LEGENDS_REPORT.md` |
| Standalone executive summary | `report/EXECUTIVE_SUMMARY.md` |
| Final assessment (the 16 questions, with confidence lines) | `report/sections/11_final_assessment.md` |
| Interactive dashboard (15 views, single self-contained file, dark/light) | `dashboard/apex_dashboard.html` |
| Canonical database (CSV + JSON per dataset; all sheets in one workbook) | `data/*.csv`, `data/*.json`, `data/apex_database.xlsx` |
| Data dictionary (columns, formulas, corrections) | `data/DATA_DICTIONARY.md` |
| How to update the database | `UPDATE_INSTRUCTIONS.md` |
| Statistical analysis (results JSON, CSV tables, methods) | `analysis/` |
| Visualizations (PNG 200 dpi + SVG, with `manifest.json`) | `figures/` |
| Encyclopedias (seasons, maps, events, patches, modes, ranked/competitive, population, technical, equipment, game states) | `report/encyclopedia/` |
| One dossier per Legend (28) and per weapon (37) | `report/legends/`, `report/weapons/` |
| Source registry, claim-verification ledger, coverage matrix | `data/sources.*`, `data/claim_verification.*`, `data/data_coverage.*` |
| Independent verification and adversarial reviews | `verification/` |
| Corrections layer (every correction stamped on its row) | `corrections/corrections.json`, `data/corrections_deleted_rows.csv` |
| Raw research-agent output and dossiers (never edited) | `raw/`, `dossiers/` |
| Pipeline code (consolidation, analysis, figures, report, dashboard, PDF) | `scripts/` |

## Honest disclosures (read before using any number)

- **Research method.** All research used web-search summaries. Direct access to ea.com, wikis, stat trackers, Steam and web archives was blocked in the research environment, and a request to open those hosts was declined. Search results often name an official page without showing its text, so many figures are search-summary-level; an "official" label means a search result attributed the fact to an official page, not that the page was read.
- **Search budget.** A shared per-run search budget was exhausted by the first parallel run; later runs capped each agent at roughly 11-14 searches and targeted known gaps.
- **Evidence labels.** `OFFICIAL_CONFIRMED`, `CORROBORATED`, `THIRD_PARTY`, `CALCULATED`, `ESTIMATE`, `INFERENCE`, `DISPUTED`, `RECALL_UNVERIFIED`, `UNAVAILABLE`. Recalled (model-memory) values are never used for statistics; rows that would have been recall-only statistics were quarantined (`data/quarantine.csv`).
- **Coverage is uneven.** No per-ranked-tier pick-rate series for Season 31 was retrievable; only 3 of 37 weapons have fully source-backed DPS/TTK inputs (19 are computable); the Steam-peak series is sparse and mixed-window; many S12-S31 numeric balance changes are recorded only qualitatively; ALGS per-Legend presence for Year 6 was not retrieved.
- **Verification.** 555 claims were sampled (purposively, not randomly); 469 were checked: 215 confirmed, 154 partly confirmed, 85 unverifiable, 15 contradicted; 86 were not checked. Two adversarial reviews raised 65 items; the resolution ledger is in Appendix I of the report.
- **Known limits.** Source dates are sometimes announcement dates rather than go-live dates; ranked systems are not comparable across seasons; popularity is not strength; pick rate, squad presence, ALGS presence and Predator-lobby share are different metrics and are never merged; Steam concurrent players are not total players; theoretical DPS/TTK ignores recoil, accuracy, delays and headshots; documentation counts measure retrieval depth, not the true volume of change; no causal claim links balance changes, events or ranked changes to popularity or engagement.
- **Several questions in the final assessment are "not assessable from the retrieved evidence"** (for example whether balance improved over time, and the causal effect of map design or events on engagement). The report says exactly what is missing.

## Rebuilding

```bash
python3 scripts/consolidate.py && python3 scripts/build_dictionary.py && python3 scripts/analysis.py && python3 scripts/figures.py \
  && python3 scripts/build_encyclopedia.py && python3 scripts/build_report.py && python3 scripts/build_dashboard.py && python3 scripts/build_pdf.py
node scripts/test_dashboard.cjs
```

See `UPDATE_INSTRUCTIONS.md` for adding new seasons, patches and sources.
