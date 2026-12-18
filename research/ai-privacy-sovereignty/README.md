# AI and the Future of Privacy: The Economics of Information Sovereignty

An institutional research report (information cutoff: 18 December 2026; history 2000–2026; forecast 2027–2040). It asks whether AI is destroying privacy itself, or the older assumption that information is private because it is hard to access, compile and interpret.

**Start here:** `REPORT.pdf` (full report), or `EXECUTIVE_SUMMARY.pdf` (standalone summary).

## Deliverables

| Path | What it is |
|---|---|
| `REPORT.pdf` | The full report, with figures, a claim reference appendix and a disclosure appendix |
| `REPORT.md` | The canonical Markdown report. It is the source of truth for the PDF and has the same text. |
| `REPORT.html` | Self-contained HTML rendering, the intermediate file for the PDF |
| `EXECUTIVE_SUMMARY.md` / `.pdf` | Standalone executive summary |
| `charts/` | 17 figures, PNG (200 dpi) and SVG (vector) |
| `data/canonical/canonical_dataset.csv` | The verified dataset (456 rows) that every quantitative chart is drawn from. Refuted claims are excluded. |
| `data/raw/` | Structured claims and datasets as produced by each research workstream, before verification |
| `ledger/claim_verification_ledger.csv` / `.json` | Claim ledger: all 484 claims with status, verification verdict, verifier note, original and corrected text, and source |
| `ledger/source_registry.csv` | Source registry (500 unique sources) |
| `ledger/verification_summary.json` | Verdict counts by workstream |
| `ledger/*.verification.json`, `ledger/1[2-9]-*.json` | Raw verifier verdicts and later override passes: re-verification and remediation audit |
| `dossiers/` | Eleven research dossiers, one per workstream plus a gap-fill dossier |
| `synthesis/` | Cross-domain syntheses: economics framework and Capture Gap, sovereignty and power, retroactive vulnerability, architectures and governance, final assessment |
| `scenarios/` | Scenario model, its method, its outputs (`scenarios.json`) and the post-review re-run scripts |
| `review/` | Deflationary and escalatory red-team reviews, the adjudication, and the publication audit (`R4-publication-audit.json`) |
| `report/chapters/` | Chapter sources (13 chapters) and the disclosure appendix |
| `build/` | Scripts that rebuild everything below |

## Rebuild

The build needs Python 3 with matplotlib and pandas, pandoc, and Playwright with Chromium.

```bash
python3 build/build_canonical.py      # ledger + canonical dataset + source registry
python3 build/charts_evidence.py      # evidence charts (from canonical data)
python3 build/charts_synthesis.py     # framework/scenario charts (from synthesis JSON)
python3 build/assemble.py             # REPORT.md, EXECUTIVE_SUMMARY.md, appendices
python3 build/build_pdf.py report/report_build.md REPORT.pdf "AI and the Future of Privacy" report/cover.html
python3 build/build_pdf.py EXECUTIVE_SUMMARY.md EXECUTIVE_SUMMARY.pdf "AI and the Future of Privacy — Executive Summary" "" 0
```

## Reading the evidence

- Every bracketed ID, such as `[ECO-44]`, is a row in the claim ledger.
- Each claim carries an evidence status. The statuses are confirmed fact, corroborated, experimental demonstration, estimate, analytical inference, disputed and forecast.
- Each claim also carries a verification verdict. The verdicts are verified, corrected, unverifiable, remediated and refuted.
- Appendix D of the report states what the research did and could not do. This includes the network limits, the search budget and the claims left unverifiable. It also includes a conflict-of-interest note: the report was produced by AI research agents built on an Anthropic model, and Anthropic is itself an actor discussed in the report.
- No surveillance of, or data extraction about, real private individuals was carried out.
