# Calculation verification, model v2 (unit economics and company scenarios)

Independent audit, 18 Dec 2026. No project file was changed except this note.

Scripts are in the scratchpad:
- `/tmp/claude-0/s/879449878272/scratchpad/audit_v2.py` is the independent implementation of §A (M1–M4c, breakevens, buyer and host views) and §B (cohort scenario model, counterfactual, value delta).
- `/tmp/claude-0/s/879449878272/scratchpad/t1.py` … `t9.py` are convention probes, stress, overlay and digest cross-checks.
- `/tmp/claude-0/s/879449878272/scratchpad/audit_v2_imp.py` is the impairment-timing variant.

## 0. Method, and the first finding

**`models/MODEL_SPEC.md` is not a v2 specification.**
- Its timestamp is 03:37, earlier than the v2 code (03:56–04:01).
- It still states the v1 base: $8.50, −15%, 9% discount, 10% residual, $500 compliance, maintenance implicitly on K, no hazard, no defection, no M4c, no displacement, no ΔNWC, and g = 3.5%.
- Its "Expected base results" are the v1 numbers: M3 87,700; M4 84,535; increment 30,535; opportunity-cost IRR 20.3%; buyer IRR 21.7%; breakeven p₁ $5.27; breakeven utilisation 67.7%. My implementation reproduces all of these exactly under the v1 parameters, so the file is internally consistent, but for v1.
- No "Expected base results (v2)" section exists anywhere.

How I proceeded:
- I took the v2 parameter set from the v2 documentation (`work/model_results_digest.md`, `work/report_brief.md`, the v1 audit notes and the red-team notes), not from the code.
- Where the documents left a convention open, I tried each alternative. Before opening the `.py` files, I recorded which alternative reproduces the published outputs.
- Only then did I read `unit_economics.py`, `sensitivity.py` and `scenarios.py`.

Conventions the v2 spec must state, because none of them is written down anywhere except in the code:

| # | Convention used by v2 | Alternatives that give different numbers |
|---|---|---|
| a | Survival on operating flows is (1−h)^(t+0.5); on the residual it is (1−h)^L | (1−h)^t gives M3 48,619 and M4 53,352; (1−h)^(t+1) gives 47,505 and 52,190 |
| b | M4c: Nvidia take = min(waterfall, 0.9p − hosting/hr − $0.50). It is zero (host exits) when that cap is ≤ 0, and Nvidia's idle opex is then 25% of maintenance plus compliance | With a $0 margin, base M4c is 37,618 and favourable 66,789 |
| c | Maintenance is 2% of A = P + X for every owner, and A moves with P in the sale-price breakeven | With A fixed: P* 73,770 vs 73,825 (M4 base), and 48,611 vs 49,810 (M4c base, 2.4%) |
| d | The buyer view excludes compliance and hazard | Including them gives buyer IRR 9.0% and NPV@12% −5,939 |
| e | The host-cloud NPV at 13% has no survival adjustment | With survival: M4 −4,288 vs −4,765; M4c 20,147 vs 20,490 |
| f | Defection = defection × (P − C) at t = 0, inside NPV(own) | — |
| g | After-tax increment: SL depreciation of (K − R)/L, no survival on the shield, residual untaxed, τ = 15% | — |
| h | Scenario terminal growth g = 3% | Spec: 3.5% |
| i | Sell-only counterfactual sells D·(1 − f(1−disp)) | Spec: "f = 0" |

## 1. §A reproduction: per-GPU, v2 base (12%) and favourable case (9%)

All values agree with `data/unit_economics_results.json` and the digest to the dollar once conventions (a)–(g) are applied.

| Item | Project | Mine | Δ |
|---|---|---|---|
| NPV M1 / M2 | 54,000 / 55,391 | 54,000 / 55,390.5 | 0 |
| NPV M3 / M4 / M4c | 48,061 / 52,770 / 27,611 | 48,060.9 / 52,769.5 / 27,610.8 | 0 |
| Increment M3 / M4 / M4c | −5,939 / −1,230 / −26,389 | same (also computed directly from −(P+X) flows) | 0 |
| M4 nominal take (lifetime revenue) | 167,472 | 167,472.3 | 0 |
| Opportunity-cost IRR M3 / M4 / M4c | 9.0% / 11.5% / −1.0% | 9.02% / 11.47% / −1.02% | 0 |
| Buyer @ $120k: IRR, NPV@12% | 13.0%, 1,942 | 12.96%, 1,941.7 (convention d) | 0 |
| M4 breakevens: p₁, utilisation, decline, discount rate | 8.152, 0.858, 0.172, 0.115 | 8.1519, 0.8580, 0.1721, 0.1147 | 0 |
| M4 breakevens: sale price, tier1, minimum life | 73,825, 5.066, 6 | 73,825.4 (A = P+X), 5.0659, 6 | 0 |
| M3 / M4c breakevens | as digest | identical (M4c utilisation and rate: none) | 0 |
| Favourable increment M3 / M4 / M4c | 29,317 / 26,149 / 4,507 | 29,316.6 / 26,149.1 / 4,507.5 | 0 |
| Favourable IRRs | 21.7% / 18.7% / 10.9% | same | 0 |
| Host break-even price, reported terms / with $0.50 margin | $6.40 / $6.96 | $6.402 / $6.958 | 0 |
| Host NPV@13%, M4 / M4c (base) | −4,765 / 20,490 | same (convention e) | 0 |
| After-tax increment M3 / M4 / M4c | −7,596 / −3,593 / −24,978 | same (convention g) | 0 |

The following also match exactly:
- the low and high cases;
- all 14 stress rows;
- the 7×6 discount-rate curve;
- the M4 tornado;
- the life × utilisation breakeven table;
- the funding-cost rows;
- the cumulative cash paths.

## 2. §B reproduction: base scenario ($B)

**Literal spec construction.** This sells all of D in the counterfactual, nets displacement × R plus defection × R off the ownership case, and uses g = 3.5%.

| CY | Total revenue (proj / mine) | Rental | FCF own | FCF sell-only | Fleet NBV |
|---|---|---|---|---|---|
| 2027 | 715.5 / 720.7 | 10.224 / 10.224 | 329.9 / 332.1 | 349.1 / 351.3 | 14.76 / 14.76 |
| 2030 | 1,160.2 / 1,176.9 | 73.34 / 73.34 | 533.2 / 541.2 | 570.3 / 578.3 | 95.13 / 95.13 |
| 2040 | 2,346.8 / 2,389.8 | 276.81 / 276.81 | 1,035.0 / 1,055.5 | 1,058.1 / 1,078.6 | 331.52 / 331.52 |

- **Revenue and FCF levels differ by 0.7–1.9%.** The whole difference is the counterfactual construction (§3, finding M3).
  - The project treats the DC envelope D as total demand, including a market that only ownership can reach. Its sell-only case therefore sells only D·(1 − f(1−disp)).
  - The missing amount is 0.75% of D in 2027, rising to 2.0% from 2035.
  - Own-minus-sell deltas are identical under both constructions.
- **Value delta at 12%.**
  - Explicit: −206.07 under both constructions.
  - Terminal: project −57.35 vs −61.02 under the spec's g = 3.5%.
  - Total: −263.42 vs −267.09.
  - At 9%: −362.8 vs −374.8.
- **The terminal difference is entirely g.** The code uses `value_delta(..., g=0.03)`; the spec says 3.5% (finding M2).
- **With the project's construction and g = 3%**, my implementation matches every row of `forecast_base.csv`, `forecast_base_sell_only.csv` and `forecast_accelerated*.csv` to < 1e-15 relative. All `scenario_value_summary.json` base entries also match.
- **Conservative and overreach** match exactly once impairment is applied after that year's revenue, before depreciation, and the impaired share is removed from later revenue, opex and residual book (finding L3).
- **Fleet NBV roll-forward** (capex − depreciation − hazard − impairment − residual) holds in all four scenarios. Maximum error is 5e-13, so the v1 NBV bug is fixed.

## 3. Findings

### High
**H1. MODEL_SPEC.md is stale (v1), not v2.** (`models/MODEL_SPEC.md`, all of §A and §B)
- Every parameter changed in v2 is missing or wrong in the spec, and the expected-results line gives v1 numbers.
- Examples: the spec says M4 incremental +30,535 at 9%; v2 gives −1,230 at 12%. The spec says buyer IRR 21.7%; v2 gives 13.0%.
- An independent re-derivation from the spec reproduces v1, not the published outputs.
- **Fix:** rewrite the spec for v2.
  - Include the v2 base table: $8.00, −18%, 12%, 5% residual, maintenance 2% of A, $1,500 compliance, 1% hazard, defection, $0.50 host margin, τ = 15%.
  - State conventions (a)–(i) in §0 explicitly.
  - Add an "Expected base results (v2)" line, using the values in §1 and §2 above.

### Medium
**M1. The "Base, favourable unit terms" overlays silently use −18%/yr, not −15%.** (`scenarios.py` line 56)
- The cause is `{**s["unit_params"], ..., "price_decline": s["rental_price_decline"][i]}`. The scenario-level `rental_price_decline` (0.18) overwrites the override `unit_params.price_decline = 0.15`.
- Published values vs correct values at −15%:

| Overlay | Rate | Published (explicit / terminal) | Correct (explicit / terminal) | Total: published → correct |
|---|---|---|---|---|
| M4c | 12% | −119.7 / +33.9 | −86.0 / +71.6 | −85.7 → −14.4 |
| M4c | 9% | −128.9 / +73.4 | −85.7 / +155.0 | — |
| M4 | 12% | −11.7 / +155.1 | +7.6 / +178.9 | +143.4 → +186.5 |
| M4 | 9% | +9.6 / +335.7 | +34.6 / +387.1 | — |

- Affected: `data/scenario_value_overlays.csv`, the digest overlay lines, and chart 22.
- **Fix:** in `overlays()`, also pass `rental_price_decline=0.15`. Alternatively, let `unit_params.price_decline` take precedence when it is present. Conservative is unaffected, because both keys are 0.30 there.

**M2. Terminal growth is 3% in the code and 3.5% in the spec.** (`scenarios.value_delta` default `g=0.03`; MODEL_SPEC §B step 9)

| Scenario | Rate | Published total (g = 3%) | Total at g = 3.5% |
|---|---|---|---|
| Base | 12% | −263.4 | −267.1 |
| Base | 9% | −362.8 | −374.8 |
| Accelerated | 12% | +2,552 | +2,673 |
| Accelerated | 9% | +5,036 | +5,428 (+7.8%) |

- Chart 17 says g = 3%. The digest and the report brief never state g.
- **Fix:** state g = 3% in the spec and the digest. Optionally show 3.5% as a sensitivity.

**M3. The counterfactual is not what the spec says.** (`scenarios.run`, `sell_only` branch)
- The spec says "same scenario with f = 0". The code instead sells D·(1 − f·(1−disp)), so the non-displaced part of retained volume becomes a market that the sell-only firm cannot serve.
- The value deltas are unaffected; they are the same as a literal "sell all of D, own case loses disp·R + defection·R".
- The sell-only levels are lower than the DC envelope: 2040 revenue 2,216 vs 2,259; FCF 1,058 vs 1,079.
- Base and overreach share the same envelope yet have different sell-only baselines: 2040 revenue 2,216 vs 2,259.
- This is a spec ambiguity, not a bug.
- **Fix:** document in the spec that D includes ownership-only demand, and that the sell-only line therefore depends on f and displacement.

**M4. The accelerated scenario ignores the host participation constraint that the house view calls the key weakness.** (`scenario_inputs.json` accelerated `ownership_mix_model: "M4"`)
- With $9.00, −12%, 88% utilisation and a 6-year life, the host's break-even is $6.37 ($6.93 with margin). The host's cash per GPU is +14.4k, +10.7k, +4.1k, **−1.7k, −6.8k, −9.3k** in years 1–6.
- Rerun with M4c, the value delta falls to **+1,744** at 12% (explicit +380), from +2,552 (explicit +667). At 9% it falls to +3,526 from +5,036.
- The `_condition` text discloses the "reported-term economics" assumption, but no M4c number is shown.
- **Fix:** add an accelerated-M4c overlay, or quote the range +$1.7T to +$2.6T.

**M5. Funding-cost table and "market-consistent" buyer: the frictions are applied to one side only.** (`sensitivity.funding_cost_comparison`, `unit_economics.buyer_view`)
- The buyer view omits compliance ($1,500) and the 1% hazard. Its docstring says "operating like M3", and M3 includes compliance.
- At 8.5%, a buyer with the same frictions is worth **$1,098.75**, which is exactly the Nvidia row. The displayed gap of $9,623 vs $1,099 is therefore entirely the friction assumption, not funding and not ownership. The docstring claim of "SAME owner economics" is false.
- Likewise, "buyer IRR 13.0%" (the market-consistency anchor) becomes 9.0% if the buyer bears the same compliance and hazard.
- **Fix:** either apply the frictions to all rows, or label the buyer rows "unrestricted-market buyer (no compliance/hazard)" and add a like-for-like row.

### Low
**L1. Host-cloud NPV has no survival adjustment.** (`cloud_view`)
- Nvidia's flows are survival-weighted; the host's are not.
- Base M4 −4,765 vs −4,288 with survival (10%). M4c 20,490 vs 20,147. Low case −17,707 / 9,002 vs −16,525 / 8,514.
- **Fix:** multiply by (1−h)^(t+0.5).

**L2. M4c floor is discontinuous.** (`nvidia_take_per_hour`, `flows`)
- Just above the exit floor ($1.40/hr at base), Nvidia's take is about $0 and it pays full maintenance plus compliance: −$3,900/yr.
- Just below the floor, the host exits and Nvidia pays 25% of maintenance plus compliance: −$2,100/yr.
- Nvidia's flow therefore rises when the price falls. A rational owner would idle the unit once take × H < 0.75 × maintenance (≈ $0.24/hr).
- There is also no early resale or redeployment after exit.
- The floor does not bind in the base or favourable case (year-5 price $3.62), so published point results are unaffected. It can touch low-price Monte Carlo draws and the conservative/overreach cohorts.
- **Fix:** make the idle rule continuous, e.g. idle when take × H < 0.75 × maintenance.

**L3. Impairment timing.** (`scenarios.run`)
- In the impairment year, impaired units still earn full revenue, yet their NBV is written off before that year's depreciation.
- Cohorts deployed in the impairment year are impaired on day one, while fleet capex continues at full scale.
- Moving the impairment to the start of the year changes overreach explicit@12% from −1,578.3 to −1,587.9 (0.6%) and conservative from −82.3 to −83.1.
- **Fix:** document the timing, or exempt the current-year cohort.

**L4. The scenario model charges corporate opex% (8–9%) on rental revenue.** The unit model does not. Lost hardware sales also save opex% in the scenario model. As a result, company-level and unit-level economics of the same GPU are not identical. Document this.

**L5. `after_tax_incremental` simplifications.** The depreciation shield is not survival-weighted, and lost units' book value is not deducted. The effect is about $150 per GPU. It is labelled "rough", so this is acceptable.

**L6. `work/report_brief.md` house view item 4 states the wrong year.** It says the price is "below $6.40 from year 2". The path is $8.00, $6.56, $5.38, …, so it is below $6.40 from **year 3**; year 2 is only below the $6.96 floor that includes the margin. The same holds in any report text copied from it.

**L7. "Favourable = v1 base" is not exact.** (digest, report brief)
- The maintenance basis moved from 2% of K to 2% of A, which costs $4,386 of PV.
- The v1 base M4 increment was +30,535; the v2 favourable case is +26,149.
- The brief's defection breakeven of 0.565 is v1. In v2 favourable it is 26,149 / 54,000 = **0.484**, and in the v2 base it is below 0.
- **Fix:** say "v1 base parameters with v2 maintenance basis".

**L8. Value-summary lines in the digest round fractions to one decimal.** For example, conservative `recurring_pct_2040=0.0` (true 1.8%), base `op_margin_2040_own=0.5`, and `roic_2040_own=1.6`. These read as wrong. Print them as percentages.

**L9. Cosmetic code issues.**
- The Monte Carlo docstring lists 3 correlations, but the matrix has 6 non-zero off-diagonals: price–residual 0.2, decline–utilisation −0.3, decline–residual −0.3.
- The MC life draw has a mean of 4.83 years, against a base of 5.
- The `unit_curves` docstring mentions "survival at end of life", which it does not return.

### Checked and found correct
- **Survival is applied once.** Unit curves are survival-weighted, units are not decremented, and NBV and residual book are reduced by h once per year. Survival at retirement is (1−h)^L in both models.
- **Signs and timing.** Sale at t0 undiscounted, operations mid-year, residual at end of year L. The increment −(P+X) − defection·(P−C) equals NPV(own) − NPV(M1) to 1e-11.
- **No double counting.** Hardware COGS falls only on sold units; retained COGS is capitalised in K; defection carries no COGS.
- **Fleet capex and depreciation.** Fleet capex uses the year's GM. Depreciation is re-based on remaining NBV after hazard and impairment.
- **FCF.** It includes ΔNWC, and corporate D&A is on opening IC.
- **Discounting.** Explicit flows use mid-year factors (1+r)^(i+0.5). The terminal value is discounted (1+r)^13.5 on FCF₂₀₄₀·(1+g), which is consistent with mid-year flows.

## 4. Digest transcription check (`work/model_results_digest.md`)

Programmatic comparison against the CSV and JSON outputs, at the displayed precision:
- all 4 scenario tables (24 rows × 12 columns);
- the 4 value-summary lines;
- the 7 overlay lines;
- the discount-rate curve;
- all 14 stress rows;
- the M4 tornado;
- the life × utilisation table;
- the funding rows;
- the Monte Carlo summary;
- the low/base/favourable/high NPV table, including host and buyer columns;
- the breakevens;
- cumulative cash.

**No transcription errors were found.** The only digest-level problems are presentational (L8) or inherited (M1 overlay values, L7 labelling).

The house-view figures in `report_brief.md` match the outputs: −$263B, −$206B / −$57B, +$101B at displacement 0%, +$2.55T, −$2.73T, −$106B, 15.8M GPUs and the 2.2× ratio. The exceptions are L6 and the 0.565 defection breakeven (L7).
