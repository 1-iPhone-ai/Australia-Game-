# Nvidia: From Selling Compute to Owning Compute

Independent research on whether Nvidia is shifting from selling AI hardware to owning compute and earning recurring revenue from it. Information cutoff: 18 December 2026.

## Deliverables
| What | Where |
|---|---|
| Research report (PDF) | `report/nvidia_compute_ownership_report.pdf` |
| Canonical report (Markdown) | `report/nvidia_compute_ownership_report.md` (built from `report/sections/`) |
| Figures (22 charts) | `charts/` |
| Historical datasets (SEC filings) | `data/nvidia_annual_FY2015_FY2026.csv`, `data/nvidia_quarterly_FY2025Q1_FY2027Q3.csv` |
| Lifetime asset-monetization model | `models/unit_economics.py`, outputs in `data/unit_economics_results.json` |
| Sensitivity, breakeven, stress and Monte Carlo analysis | `models/sensitivity.py`, outputs `data/sensitivity_*.csv`, `data/breakeven_*.csv`, `data/funding_cost_comparison.csv`, `data/monte_carlo_percentiles.json` |
| Company scenarios 2027–2040 | `models/scenarios.py`, `models/scenario_inputs.json`, outputs `data/forecast_*.csv`, `data/scenario_value_*.{csv,json}` |
| Model specification | `models/MODEL_SPEC.md` |
| Claim-verification ledger | `data/claim_verification_ledger.csv`, `data/verifier_added_facts.csv`, `data/verifier_assessments.json` |
| Source registry | `data/source_registry.csv` |
| Research and verification notes | `work/ws-*.md` (research), `work/verify-*.md` (verification), `work/redteam-*.md` (adversarial review), `work/calc-verify-*.md` (independent recalculation) |
| Catalyst transcript | `sources/transcript_2026-12-17.txt` |

## Rebuild
```bash
cd models && python3 sensitivity.py && python3 scenarios.py && python3 make_charts.py && python3 build_appendices.py
```
```bash
python3 build/assemble.py
```
The second command needs pandoc, Node.js and Playwright's Chromium.

All model outputs are hypothetical and are not Nvidia guidance. Not investment advice.
