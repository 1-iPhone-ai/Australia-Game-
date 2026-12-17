# Gemini 4 Neon: canonical dataset

This folder holds a curated, source-traced dataset built from the research dossiers in `../dossiers/`. Information cutoff: **2026-12-17**.

**Precedence when sources conflict:**
1. Remediation dossiers 10–14 (claim prefixes RA, RB, RC, RD, RE).
2. The "Independent Verification" corrections in dossiers 01–09.
3. The original findings in dossiers 01–09.

**What is excluded:** values that no dossier could verify, single-source items the remediation passes flagged "still unverified", and anything the curators would have had to calculate or guess. These are listed in `DATA_GAPS.md`, together with every known conflict and the sources on both sides.

## Conventions (all files)

- **Format.**
  - Files are UTF-8 CSV with a header row.
  - Fields that contain a comma are double-quoted (Python `csv`, `QUOTE_MINIMAL`).
- **Required columns.** Every row has `status`, `source_url` and `claim_ref`.
- **`source_url`.**
  - One URL, or several separated by ` | `. The first URL is the main source.
  - All URLs come from the source lists in the dossiers.
- **`claim_ref`.** Finding IDs separated by `;`.
  - **Finding prefixes and their dossiers:**

    | Prefix | Dossier |
    |---|---|
    | `REL` | 01 Release |
    | `TEC` | 02 Technical |
    | `CMP` | 03 Competitive |
    | `ADO` | 04 Adoption |
    | `ECO` | 05 Ecosystem |
    | `INF` | 06 Infrastructure |
    | `FIN` | 07 Financial |
    | `STR` | 08 Strategy |
    | `IND` | 09 Industry |
    | `RA` | 10 Infrastructure remediation |
    | `RB` | 11 Strategy/regulatory remediation |
    | `RC` | 12 Competitor economics and adoption remediation |
    | `RD` | 13 Benchmark re-verification |
    | `RE` | 14 Alphabet financials remediation |

  - **IDs with `X`** (e.g. `REL-X03`, `TEC-X1`) are findings that the independent verifier added.
  - **`Dnn-Qmm`** means row `mm` of the "Quantitative Data" table in dossier `nn`. It is used where a value has no narrative finding ID.
  - **`D03-TL`** means dossier 03's "Competitive Release Timeline" table.
- **Dates.**
  - ISO `YYYY-MM-DD` where a day is known. `YYYY-MM` or `YYYY` where only the month or year is reported.
  - Quarter-level adoption metrics are dated by the earnings call that disclosed them. For example, Q3 2025 is 2025-10-29.
- **Numbers.**
  - Reported qualifiers such as "more than", "approx." and "nearly" go in the `unit` text, not in the value.
  - Where only a range was reported, the value is stored as the range string (e.g. `80-81`) rather than a computed midpoint.
- **Index versions.** Artificial Analysis (AA) Intelligence Index scores are **not comparable across index versions**. The version is in brackets in the model name in `aa_index_snapshots.csv`:

  | Version | Period |
  |---|---|
  | v4.x | Before Oct 2026 |
  | v5.0 | 2026-10-27 |
  | v5.0.1 | About 2026-11-17/18 |
  | v5.0.2 | Dec 2026 |

## Status taxonomy (`status` column)

| Value | Meaning | Dossier tags mapped here |
|---|---|---|
| `observed_confirmed` | Verified against a primary source: company filing or blog, official benchmark operator page, SEC filing. For company-reported operating metrics (users, tokens), it means the figure is confirmed as stated by the company in a primary source. The figure itself is unaudited. | confirmed |
| `observed_corroborated` | Reported consistently by two or more independent secondary sources, or a primary source seen only via search snippet and corroborated | corroborated |
| `vendor_claim` | Stated by the company about its own product or business; not independently measured | vendor_claim |
| `estimate` | Third-party estimate, chart reading, single-source secondary report, or simple arithmetic inference from reported figures | estimate, inference |
| `forecast` | Forward-looking projection or target | forecast |
| `disputed` | Sources give conflicting values, or the claim is contested (see `DATA_GAPS.md`) | disputed |

## Files

### 1. `release_timeline.csv`
Dated events from 2025-11 to 2026-12-17: model releases, rollouts, pricing changes, financial results, market moves, organizational changes and regulatory actions, for Google and its main competitors.

| Field | Description |
|---|---|
| `date` | Event date (ISO; month-only where the day is unknown) |
| `organization` | Google, OpenAI, Anthropic, xAI, Meta, DeepSeek, or Other (Apple, GitHub, Moonshot) |
| `event` | Short description |
| `category` | model_release, rollout, pricing, financial, market, organizational, regulatory. Hardware launches and compute deals are filed under `market` |
| `significance` | high, medium, low (curator judgement of relevance to the Neon story) |
| `status`, `source_url`, `claim_ref` | See conventions |

### 2. `benchmarks.csv`
Benchmark results for Neon, the Gemini 4 family, Gemini 3.x baselines and competitors:
- ARC-AGI
- Vals Index and Vals sub-indices
- Arena (text, WebDev and Expert)
- Epoch ECI
- Terminal-Bench
- SWE-sweep
- HLE
- GPQA
- FrontierMath
- METR
- vendor-only benchmarks
- AA cost and time per index task

| Field | Description |
|---|---|
| `model` | Model name, with effort setting where it is part of the reported entry |
| `organization` | Developer |
| `benchmark` | Benchmark name (version included) |
| `score` | Numeric score |
| `unit` | %, Elo, index, hours, USD/task, minutes, tokens/s |
| `setting` | Effort level, harness, cost per task, rank, or snapshot notes |
| `measured_by` | Party that ran or published the measurement |
| `independent` | yes, no, or unclear (whether the measurer is independent of the model's developer) |
| `as_of` | Snapshot or publication date |
| `status`, `source_url`, `claim_ref` | See conventions |

**Caveats:**
- Harnesses differ. Terminal-Bench and SWE-sweep values are not comparable across rows with different settings.
- Leaderboard values (Arena, ECI, Vals) are snapshots and change as boards are refit.

### 3. `aa_index_snapshots.csv`
Artificial Analysis Intelligence Index scores by snapshot.

| Field | Description |
|---|---|
| `snapshot_date` | Date of the AA article or page snapshot |
| `model` | Model, setting and **AA index version in brackets** |
| `organization` | Developer |
| `aa_index` | Index score (points) |
| `rank` | Overall rank where AA or the remediation dossier states it; blank otherwise |
| `status`, `source_url`, `claim_ref` | See conventions |

### 4. `pricing.csv`
API list and promotional prices per 1M tokens.

| Field | Description |
|---|---|
| `model` | Model (with price tier qualifier where needed, e.g. cached input, >272K input) |
| `organization` | Developer |
| `input_usd_per_mtok` | Input price, USD per 1M tokens (blank if not applicable) |
| `output_usd_per_mtok` | Output price, USD per 1M tokens (blank if not applicable) |
| `price_type` | list or promo |
| `effective_date` | Date the price took effect |
| `aa_cost_per_index_run_usd` | AA cost per Intelligence Index **task** (USD), filled only where AA's figure is confirmed. Settings: Neon xhigh, Carbon high at standard pricing, GPT-6.3 Astra max, Fable 5.2 max, Argon at launch discount. Estimates are in `benchmarks.csv` only |
| `context_window_tokens` | Context window where documented |
| `status`, `source_url`, `claim_ref` | See conventions |

Note: Neon's $3/$15 is `observed_corroborated`, not confirmed. Google's official pricing page showed only a placeholder when indexed.

### 5. `adoption.csv`
Usage and adoption metrics:
- Gemini app MAU
- Google token volumes
- AI Overviews and AI Mode users
- Neon usage claims
- Antigravity, subscriptions, Gemini Enterprise and developer counts
- T3 Code shares and survey data
- ChatGPT and Claude comparators

| Field | Description |
|---|---|
| `metric` | Metric name |
| `entity` | Product or company measured |
| `date` | As-of or disclosure date |
| `value` | Number |
| `unit` | Unit plus qualifier (more than, approx., nearly) |
| `status`, `source_url`, `claim_ref` | See conventions |

Note: panel estimates from Sensor Tower are not comparable with company-reported MAU.

### 6. `alphabet_quarterly.csv`
Alphabet quarterly fundamentals, Q1 2024 to Q3 2026, in USD billions. Built from dossier 14's clean table; Q3 2026 is confirmed against the 10-Q and 8-K.

| Field | Description |
|---|---|
| `quarter`, `period_end` | Fiscal quarter and its end date |
| `revenue_bn` | Total revenue |
| `search_other_bn` | Google Search & other |
| `youtube_ads_bn` | YouTube ads |
| `cloud_revenue_bn` | Google Cloud revenue |
| `cloud_operating_income_bn` | Google Cloud operating income |
| `operating_income_bn` | Consolidated operating income |
| `operating_margin_pct` | Consolidated operating margin (%) |
| `capex_bn` | Capital expenditures |
| `cloud_backlog_bn` | Google Cloud backlog. Q1 2026 is a lower bound (">460") |
| `status`, `source_url`, `claim_ref` | See conventions |

Cells left blank were not verified. `DATA_GAPS.md` lists each one.

### 7. `alphabet_capex_annual.csv`
Alphabet annual capex actuals and the guidance path.

| Field | Description |
|---|---|
| `year` | Fiscal year |
| `value_low_bn`, `value_high_bn` | Range (equal for point values) in USD billions |
| `kind` | actual or guidance |
| `guidance_date` | Date the guidance was given (earnings call date; for actuals, the date reported) |
| `status`, `source_url`, `claim_ref` | See conventions |

2027 has no company dollar guidance, so it is not stored (see `DATA_GAPS.md`).

### 8. `stock_events.csv`
GOOGL/GOOG closes around key events, and the Anthropic (ANT) IPO.

| Field | Description |
|---|---|
| `date` | Trading date |
| `ticker` | GOOGL, GOOG or ANT |
| `close_usd` | Closing price. For ANT on 11-18 this is the IPO offer price. Blank where no close was found |
| `market_cap_tn` | Market cap in USD trillions where reported |
| `change_pct` | Daily % change as reported. For ANT on 11-19 the change is against the $83 IPO price |
| `event` | Context |
| `status`, `source_url`, `claim_ref` | See conventions |

Note: many late-Nov and Dec prices come from single aggregators and are marked `estimate`.

### 9. `competitor_economics.csv`
Competitor financials and capacity commitments for OpenAI, Anthropic and peer hyperscaler capex.

| Field | Description |
|---|---|
| `company` | Company |
| `metric` | revenue_run_rate, annual_revenue, valuation, cash_burn, capex, compute_commitment, users |
| `value` | Number, or a range string where only a range was reported |
| `unit` | Unit and exact definition |
| `as_of` | Date or period |
| `status`, `source_url`, `claim_ref` | See conventions |

Notes on how the schema's metric names are used:
- `annual_revenue` holds period revenue (H1 or quarterly), because no full-year figure exists.
- `cash_burn` also holds reported net and operating losses and FCF projections.
- `compute_commitment` holds both USD and GW commitments.

The `unit` text always states which of these a row is.

### 10. `openrouter.csv`
OpenRouter spend and token data around the Neon launch.

| Field | Description |
|---|---|
| `date` | Day, week ending, or month of the observation |
| `metric` | Metric description |
| `entity` | Lab, model or group |
| `value` | Number, range string, or 1 for a flag row |
| `unit` | Unit |
| `status`, `source_url`, `claim_ref` | See conventions |

Caveats:
- The 2026-11-29 crossover was a one-day lead, on a Sunday.
- OpenRouter published no dollar totals.
- Spend share and token share are different measures.

### 11. `infrastructure.csv`
Infrastructure items:
- TPU generations: TPU 8t/8i, Ironwood, Trillium, v5p
- TPU business and customer deals
- Google energy and power deals
- Serving-cost claims
- Gemini 4 training hardware

| Field | Description |
|---|---|
| `item` | Chip, deal, program or company area |
| `attribute` | Attribute measured |
| `value` | Number, date or short text |
| `unit` | Unit (number format such as FP4 or FP8 is given where known) |
| `as_of` | Announcement or reference date |
| `status`, `source_url`, `claim_ref` | See conventions |

Notes:
- Chip specifications are vendor claims.
- Cross-generation FLOPS comparisons mix FP4 and FP8 and are not like-for-like.

## Related files (not modified by this curation)
- `claim_verification_ledger.csv`: per-claim verification ledger.
- `source_registry.csv`: source registry.
- `workstream_results.json`: raw structured workstream output.
- `raw_workflow_output.txt`: raw run log.

## Known issue: claim_ref numbering for remediation dossier 13 (RD-xx)
The canonical CSVs' `claim_ref` values for RD-xx items (benchmarks.csv, aa_index_snapshots.csv, pricing.csv, openrouter.csv) are offset from the RD numbering in `claim_verification_ledger.csv` for some rows. For example, the CSV uses RD-13 for Arena 1549 where the ledger has RD-12. The values and source URLs in the CSVs are unaffected. When tracing an RD reference, match on the claim text in the ledger, not the id alone. The report chapters cite ledger ids.

## Primary-source check (17 Dec 2026)

`primary_source_verification_2026-12-17.csv` records one row per check made directly against blog.google, artificialanalysis.ai, www.sec.gov and lmarena.ai. Columns: source, claim, report value, primary value, status, re-check outcome, URL, excerpt. `primary_source_verification_raw.json` holds the full agent output, including the recommended fixes. Rows corrected as a result carry `claim_ref` `PV-AA`, or have their `status` and `source_url` updated in place: `benchmarks.csv`, `aa_index_snapshots.csv` and `infrastructure.csv`. Sources first cited in this check are in `source_registry_additions.csv` (S0809–S0813; the AA leaderboard re-read on 17 Dec is cited as the existing S0106).
