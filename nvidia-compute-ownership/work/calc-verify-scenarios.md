# Calculation verification: company scenario model and historical dataset

Verifier: independent calculation check, 18 Dec 2026. Scope: (a) `models/scenarios.py` + `scenario_inputs.json` and outputs `data/forecast_*.csv`; (b) `data/nvidia_annual_FY2015_FY2026.csv` and `data/nvidia_quarterly_FY2025Q1_FY2027Q3.csv`.
No files under `models/` or `data/` were modified. `counterfactual_compare()` was run on a copy in the scratchpad, because the function writes `forecast_*_sell_only.csv` into `data/` as a side effect. The copies it produced are byte-identical to the files already in `data/`.

Scripts (scratchpad):
- `/tmp/claude-0/s/879449878272/scratchpad/calc_scen_indep.py`: re-derivation from MODEL_SPEC §B, written without importing project code.
- `/tmp/claude-0/s/879449878272/scratchpad/calc_scen_dcf.py`: DCF, terminal value and extended-horizon test; NBV and corporate D&A variants.
- `/tmp/claude-0/s/879449878272/scratchpad/calc_scen_csvident.py`: identities checked using CSV columns only.
- `/tmp/claude-0/s/879449878272/scratchpad/calc_scen_nwc.py`: effect of working capital on the value delta.
- `/tmp/claude-0/s/879449878272/scratchpad/calc_scen_realism.py`: envelope anchors, host-cloud waterfall economics and implied magnitudes.

## Verdict

- **Arithmetic: reproduces.** My re-derivation from the spec matches every column of `forecast_base/conservative/accelerated.csv` for all 14 years. The maximum relative difference is 4e-16.
- **CSV-only identities: all hold.** These are revenue sum, recurring %, operating margin, ROIC, tax and FCF.
- **counterfactual_compare(): reproduces exactly.**
- **Model logic:**
  - One real NBV bug. It affects the conservative case for 2030–2032 only.
  - Two minor inconsistencies: working capital, and the timing of the corporate D&A add-back.
- **Interpretation risks:** these are bigger than the bugs.
  - In the base case, 97% of the ownership value delta is terminal value.
  - The revenue-share waterfall loses money for the host cloud in late life, and for the whole life in the conservative case.
  - In the base and accelerated cases, fleet size versus Nvidia's balance sheet and versus the AI cloud market quickly becomes extreme.
- **Historical dataset:** clean.
  - All identities hold to rounding.
  - Quarterly FY2025 and FY2026 sums equal the annual figures to within $0–2M.
  - 20 values spot-checked against SEC filings on www.sec.gov all match.

## (a) Company scenario model

### A1. Independent recomputation of selected outputs (my values; identical to the CSVs)

$B unless stated; ROIC and recurring are in %.

| Scenario | CY | Total rev | Rental rev | Fleet capex | Fleet NBV (CSV) | FCF | ROIC % | Recurring % |
|---|---|---|---|---|---|---|---|---|
| Base | 2027 | 714.8 | 14.4 | 24.3 | 20.3 | 355.1 | 305.9 | 2.74 |
| Base | 2030 | 1,180.0 | 130.9 | 99.9 | 157.1 | 533.0 | 179.5 | 11.93 |
| Base | 2035 | 1,940.2 | 466.3 | 225.8 | 477.5 | 880.3 | 120.9 | 25.03 |
| Base | 2040 | 2,651.4 | 714.7 | 300.0 | 702.2 | 1,223.3 | 110.2 | 28.08 |
| Conservative | 2027 | 723.4 | 2.8 | 6.1 | 4.7 | 369.1 | 345.2 | 1.03 |
| Conservative | 2030 | 577.2 | 10.1 | 10.5 | 14.3 (true 12.7) | 235.7 | 213.3 | 2.87 |
| Conservative | 2035 | 794.4 | 23.3 | 22.3 | 34.3 | 301.8 | 179.2 | 4.06 |
| Conservative | 2040 | 990.3 | 31.3 | 27.4 | 44.9 | 378.9 | 173.5 | 4.30 |
| Accelerated | 2040 | 6,130.1 | 3,435.6 | 1,240.3 | 3,362.8 | 2,906.4 | 75.6 | 56.96 |

### A2. Counterfactual (ownership vs sell-only) re-derived

PV at 9%, mid-year convention, Gordon terminal value with g = 3.5% on 2040 FCF. All arithmetic in `counterfactual_compare()` is confirmed.

| Scenario | Δ NPV total | of which 2027–40 FCF | of which terminal | Terminal share | 2040 FCF Δ | First year own FCF > sell |
|---|---|---|---|---|---|---|
| Conservative | −134.8 | −68.4 | −66.4 | 49% | −11.3 | never |
| Base | +794.7 | +23.8 | +770.9 | **97%** | +131.1 | 2034 |
| Accelerated | +5,530.9 | +805.9 | +4,725.0 | **85%** | +803.7 | 2033 |

**Terminal-value check.** I replaced the Gordon TV with 100 explicit extra years: DC growth 3.5%, with retained share and unit parameters held at their 2040 values.
- Resulting deltas: base +929, accelerated +8,483, conservative −133.
- So, within the model's own assumptions, the Gordon shortcut understates the value delta rather than overstates it. Reason: at 3.5% growth the fleet's reinvestment drag falls.
- The base-case conclusion "ownership adds ~$0.8T" therefore rests almost entirely on post-2040 perpetuity assumptions:
  - Retention stays at 15% forever.
  - Every vintage earns $8.50/GPU-hr per $75k of forgone sale value.
  - The waterfall persists.

### A3. Logic review: what was checked and what was found

| Item | Result |
|---|---|
| Cohort aging | Correct. A cohort earns ages 0..L−1 and receives its residual at age L. The deployment year earns a **full** year of age-0 revenue (see methodology note). |
| Depreciation vs NBV | NBV reconciles to cumulative capex − cumulative depreciation − impairments − retired residuals **in every year except after an impairment**. See bug 1. |
| Retirement | NBV at end of life equals the residual, and residual proceeds equal NBV, so there is no gain or loss. Correct. |
| Impairment, P&L side | Lifetime charges per impaired cohort = cost − (1−s)·residual, and proceeds = (1−s)·residual. Total = cost. Consistent. Impairment is added back in FCF and is tax-deductible through EBIT. Consistent. |
| Impairment, balance-sheet side | **Bug.** `nbv` is rebuilt each year as cost − straight-line accumulated depreciation, so the prior year's impairment is not carried forward. |
| COGS double counting | None. Hardware COGS applies only to the (1−f) sold share. Retained Nvidia COGS is capitalized in fleet capex (K = P(1−GM) + X) and recovered via depreciation. |
| FCF identity | FCF = NOPAT + fleet D&A + impairments + residual proceeds + corp D&A − corp capex − fleet capex. Verified from the CSV columns. Guarantee losses are cash and tax-deductible. |
| Corporate D&A | Add-back = 15% × **closing** corporate IC, which already includes the current year's capex. It should use opening IC. Corporate D&A is also never expensed in EBIT, so the add-back implicitly assumes it sits inside opex%/COGS. Effect on base Δ NPV: −$4.0B (−0.5%). |
| Working capital | IC includes NWC = 10% of revenue, but FCF ignores ΔNWC. The spec acknowledges this; it is internally inconsistent all the same. Omitted ΔNWC in 2027 is about $29–32B per scenario. Including it changes Δ NPV to base 767 (−27), accelerated 5,395 (−136) and conservative −135. |
| Terminal value / discounting | Mid-year flows discounted at (1+r)^(i+0.5). TV = FCF₂₀₄₀(1+g)/(r−g) discounted at (1+r)^13.5. Consistent with the mid-year convention. |
| `expand()` interpolation | Correct. Conservative impairment anchors (0 in 2028 and 2030) correctly confine the 25% shock to 2029. |
| DC envelopes vs ws-longterm §2 | All anchors match exactly, with CY = FY − 1. Base: 690/860/1,020/1,110/1,559/2,038. Bear: 690/518/492/531/698/859. Bull: 720/1,000/1,300/1,550/2,482/3,646. |
| Envelope differences | (i) The model's "2040" column is FY2041, one year beyond the ws-longterm table, extrapolated at the last growth rate. (ii) ws-longterm describes growth decaying linearly from 10% to 4%, but the model uses two flat steps (8.86%, then 5.51%). Endpoints are identical. Cumulative FY2027–40 is 18.77T vs "~18.9T", 9.11T vs "~9.2T" and 29.08T vs "~29.5T". |
| Retained-share overlay vs ws-longterm §2 | Within the ranges for all three scenarios. Base 2027 = 4% ($27.6B retained in CY2027) is aggressive for a program first described on 10 Dec 2026 and still preliminary per Bloomberg on 17 Dec. |

### A4. Unrealistic implications

1. **The host-cloud waterfall is not incentive-compatible late in life.** The cloud's tranche is $min(max(p−5,0),3) + 50%·max(p−8,0)$. My estimate of host power plus colocation cost is about $0.74–0.93/GPU-hr, using the unit model's hosting cost.
   - **Base:** the host gets $3.25, 2.22, 1.14, 0.22 and 0.00/hr in years 1–5. It loses money in years 4–5. Over the life it earns $50.9k against $28.4k of hosting cost.
   - **Conservative** ($6.50, −30%/yr): the host gets $1.50 and then $0 for years 2–4. It earns $9.2k against $22.7k of hosting cost, so it loses money over the life.
   - **Accelerated:** the host loses money in years 5–6.
   - **Consequence:** Nvidia captures 73–91% of gross GPU-hour revenue. In reality hosts would renegotiate, idle or abandon late-life capacity, so late-life Nvidia rental revenue is overstated, most of all in the conservative case.
2. **Fleet size vs the balance sheet.** At Q3 FY27, total assets were $372.2B, equity $266.7B, PP&E $19.2B, and cash plus securities $97.7B, of which $44.2B is marketable *equity* securities.
   - **Base:** fleet NBV is $157B in 2030 (0.4× current total assets) and $702B in 2040 (1.9×). Fleet capex is $300B/yr.
   - **Accelerated:** fleet NBV is $435B in 2030, already above total assets, and $3.36T in 2040. Fleet capex is $1.24T/yr in 2040, about the whole of Goldman's 2027 hyperscaler capex forecast.
   - The model funds all of this from FCF, with no financing cost.
3. **Implied GPU-hour market.** Gross end-customer GPU-hour revenue from the Nvidia-owned fleet alone:
   - Base: $189B (2030), $619B (2035), $925B (2040).
   - Accelerated: $575B (2030), $2.51T (2035), $4.86T (2040).
   - The accelerated 2040 figure is about 80% of Bain's ~$6T/yr *total* AI revenue requirement for 2031, carried by one vendor's retained fleet. That is not plausible.
   - Accelerated 2040 total Nvidia revenue is $6.1T, of which 57% is "recurring". Base 2040 Nvidia rental revenue of $715B is larger than any cloud provider today.
4. **FCF level is optimistic.**
   - Modelled 2027 FCF margin is 49.7% (base) and 51.0% (conservative).
   - Actual figures: FY2026 FCF margin 44.8%; 9M FY2027 FCF margin 38.8%, with OCF of $122.7B against net income of $183.3B because of working capital.
   - Ignoring ΔNWC overstates FCF levels by about $30B in 2027. This is mostly neutral to the ownership delta but not to the "fleet funded from FCF" story.
5. **ROIC is not meaningful in level or comparison.**
   - Corporate IC starts at $26B, compared with equity of $266.7B. It also excludes the $65.5B of non-marketable investments and the $118B of guarantees.
   - The result is ROIC of 75–345%. The own-vs-sell ROIC gap (base 2040: 110% vs 282%) is purely a denominator effect.
6. **Timing.** Each cohort books a full year of revenue in its deployment year. Real deployments ramp through the year, so a half-year convention would deepen the early J-curve and push the crossover year later.

## (b) Historical dataset

**Identities (annual FY2015–FY2026 and quarterly FY2025Q1–FY2027Q3):**
- Gross margin % = GP / revenue: maximum deviation 0.048 pp.
- Operating margin %: maximum deviation 0.045 pp.
- FCF = OCF − capex: exact in all rows.
- Capex % of revenue: within 0.005 pp.
- DC compute + networking = DC revenue: exact for FY2025–FY2026.

**Quarterly sums vs annual:**

| Year | Item | Quarterly sum vs annual |
|---|---|---|
| FY2026 | Revenue | 215,938 = 215,938 |
| FY2026 | Net income | 120,067 = 120,067 |
| FY2026 | OCF | 102,719 vs 102,718 (+1, rounding) |
| FY2026 | Capex, GP, operating income, DC revenue | exact |
| FY2025 | Revenue, net income, DC revenue | exact |
| FY2025 | OCF | +2 |
| FY2025 | GP, operating income | +1 |

**Spot checks against SEC filings** (curl from www.sec.gov). All match.

| Item | CSV | SEC | Source |
|---|---|---|---|
| FY2020 revenue | 10,918 | 10,918 | FY2020 10-K |
| FY2020 gross profit | 6,768 | 6,768 | FY2020 10-K |
| FY2019 revenue | 11,716 | 11,716 | FY2020 10-K |
| FY2023 gross margin | 56.9% | 56.9% | FY2023 10-K |
| FY2022 gross margin | 64.9% | 64.9% | FY2023 10-K |
| FY2024 OCF | 28,090 | 28,090 | FY2024 10-K |
| FY2023 OCF | 5,641 | 5,641 | FY2024 10-K |
| FY2022 OCF | 9,108 | 9,108 | FY2024 10-K |
| FY2026 DC revenue | 193,737 | 193,737 | FY2026 10-K |
| FY2026 DC compute / networking | 162,361 / 31,376 | same | FY2026 10-K |
| FY2025 / FY2024 DC revenue | 115,186 / 47,525 | same | FY2026 10-K |
| FY2026 revenue / net income / GM | 215,938 / 120,067 / 71.1% | same | Q4 FY26 press release |
| Q4 FY26 revenue / net income | 68,127 / 42,960 | same | Q4 FY26 press release |
| Q3 FY27 revenue | 115,844 | 115,844 | Q3 FY27 press release |
| Q3 FY27 DC revenue | 107,610 | $107.6B | Q3 FY27 press release |
| Q3 FY27 non-marketable securities | 65,528 | 65,528 | Q3 FY27 press release |
| Q3 FY27 total assets | 372,188 | 372,188 | Q3 FY27 press release |
| Q3 FY27 OCF / capex | 48,253 / 4,422 | same | Q3 FY27 press release |
| Q3 FY27 PP&E / LT debt | 19,227 / 32,371 | same | Q3 FY27 press release |
| Q3 FY27 cash + securities | 97,731 | 29,089 + 24,423 + 44,219 | Q3 FY27 press release |

**Notes:**
- `cash_and_marketable_securities` includes marketable equity securities. That is $44.2B at Q3 FY27 and $12.9B at FY2026. Cash plus debt securities was $53.5B at Q3 FY27. The notes column discloses this, but anyone describing ~$97.7B as "liquidity" should say that.
- Q1 FY27 net income (58,321) exceeds operating income (53,536), consistent with large investment gains. This is not an error.

## Bugs (severity)

1. **Minor. `scenarios.py`, run(): fleet NBV ignores prior-year impairments.** `nbv` is recomputed as cost − SL depreciation × (age+1) each year, so an impairment reduces NBV only in the year it is booked.
   - Conservative 2030 fleet NBV is 14.27 vs a correct 12.72 (+12%). 2031 is 17.6 vs 17.0; 2032 is 21.61 vs 21.52.
   - Conservative 2030 ROIC is understated: 213.3% vs 216.2%.
   - P&L and FCF are unaffected.
   - Fix: track NBV per cohort (`c["nbv"] -= d` each year; `c["nbv"] *= (1−s)` on impairment) and report the sum.
2. **Minor. ΔNWC is omitted from FCF while NWC (10% of revenue) is in invested capital.** FCF is overstated by about $30B in 2027. Base Δ NPV is overstated by about $27B (3.4%) and accelerated by about $136B.
3. **Cosmetic. Corporate D&A add-back uses closing instead of opening corporate IC.** Effect on base Δ NPV is +$4B.
4. **Cosmetic. `counterfactual_compare()` writes `data/forecast_*_sell_only.csv` as a side effect.** Calling a "compare" function from `make_charts.py` silently rewrites data files. Move the write into `__main__` or behind a flag.
