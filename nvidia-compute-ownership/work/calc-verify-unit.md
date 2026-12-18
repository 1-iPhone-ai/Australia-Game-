# Calculation verification: per-GPU unit economics (M1–M4)

Verifier: independent re-derivation. Date: 2026-12-18.
Independent scripts (written from `models/MODEL_SPEC.md` §A only, before opening the `.py` files):
- `/tmp/claude-0/s/879449878272/scratchpad/calc_unit_indep.py`: core model, base results, breakevens, grid
- `/tmp/claude-0/s/879449878272/scratchpad/calc_unit_indep2.py`: other breakevens, life×util table, tornado, financing table
- `/tmp/claude-0/s/879449878272/scratchpad/calc_unit_indep3.py`: Monte Carlo replication and conceptual stress tests
- `/tmp/claude-0/s/879449878272/scratchpad/calc_unit_indep4.py`: low/high cases and ROIC

**Bottom line.** Every number in `data/unit_economics_results.json` and the four sensitivity CSVs reproduces from the spec to floating-point precision. I found no arithmetic or timing bug at the base settings. The findings below are about how to read the numbers:
- the financing-arbitrage chart and table
- an unenforced participation constraint for the host cloud under M4
- the base case sitting above the 75th percentile of the model's own Monte Carlo
- a few inconsistencies in the buyer view, comments and dormant code

---

## 1. Step 1–2: Independent re-derivation vs model outputs

Spec timing used: capex or sale cash at t=0 with no discounting; operating flows mid-year with factor (1+r)^-(t+0.5) for t=0..L-1; residual at t=L; price p_t = p1(1−d)^t.

### 1.1 Base case (r = 9%)
| Item | Model output | Independent | Match |
|---|---|---|---|
| NPV M1 | 54,000.00 | 54,000.00 | yes |
| NPV M2 | 55,480.20 | 55,480.20 | yes |
| NPV M3 | 87,702.41 | 87,702.41 | yes |
| NPV M4 | 84,534.90 | 84,534.90 | yes |
| M4 nominal Nvidia take (gross waterfall revenue) | 183,819.80 | 183,819.80 | yes |
| Incremental NPV M4−M1 | 30,534.90 | 30,534.90 (identical computed directly from −(P+X) flows) | yes |
| Incremental NPV M3−M1 | 33,702.41 | 33,702.41 | yes |
| Opportunity-cost IRR M4 | 20.310% | 20.310% | yes |
| Opportunity-cost IRR M3 | 23.557% | 23.557% | yes |
| Buyer NPV @11% | 23,777.86 | 23,777.86 (only if maintenance = 2% of A; with 2% of K it is 27,983) | yes* |
| Buyer IRR | 21.70% | 21.70% (2% of A); 23.56% (2% of K) | yes* |
| Project IRR on own capex, M3 / M4 | 82.77% / 65.38% | 82.77% / 65.38% | yes |
| Payback on own capex, M3 / M4 | 1.40 / 1.81 yr | 1.40 / 1.81 yr | yes |
| Avg after-tax ROIC, M3 / M4 | 52.3% / 61.3% | 52.3% / 61.3% | yes |
| Lifetime net cash, M3 / M4 | 119,782.92 / 120,719.80 | same | yes |
| Cumulative cash paths (6 points × 4 models) | as in JSON | same | yes |

\* The spec says only "2% maintenance" for the buyer. The code applies it to the buyer's $120k capex ($2,400/yr), while Nvidia's ownership models apply it to $66k ($1,320/yr). See §3, finding F5.

### 1.2 Breakevens (M4 vs M1 / M3 vs M1)
| Breakeven | Model M4 | Indep. M4 | Model M3 | Indep. M3 |
|---|---|---|---|---|
| Starting price p1 | $5.2727 | $5.2727 | $6.8754 | $6.8754 |
| Utilization | 67.711% | 67.711% | 68.754% | 68.754% |
| Price decline | 30.985% | 30.985% | 27.125% | 27.125% |
| Discount rate (= opp-cost IRR) | 20.310% | 20.310% | 23.557% | 23.557% |
| Sale price P | $104,856 | $104,856 | $107,953 | $107,953 |
| Minimum integer life | 4 yr | 4 yr | 4 yr | 4 yr |

### 1.3 Grids and tables
- `sensitivity_grid_util_x_decline_M4.csv`: all 49 cells match. Maximum absolute difference is 2.9e-11. Sign boundary at 85% utilization: positive at a 30% decline (+$1.9k) and negative at 40% (−$15.4k).
- `breakeven_rate_by_life_util_M4.csv`: all 16 cells match. For example, L=5/u=85% gives $5.2727, L=3/u=60% gives $16.91 and L=6/u=95% gives $4.33.
- `financing_arbitrage.csv`: all 4 rows match under this reading:
  - the Nvidia row is M3 at 8% on its own $66k capex: $90,728;
  - the other rows are a buyer paying $120k, with maintenance at 2% of $120k, at 8% / 9.5% / 13.5%: $32,247 / $27,893 / $17,404.
- `sensitivity_tornado_M4_vs_sale.csv` and `..._M3_vs_sale.csv`: all 24 rows match.
- Low and high unit cases: all M1–M4 NPVs, incremental NPVs, opportunity-cost IRRs (low −19.8% / high +39.1% for M4) and buyer NPV/IRR match.
- Monte Carlo: I replicated it exactly by re-implementing it with `random.Random(7)` and the same draw order.
  - M4: P(own > sell) 63.96%, mean $10,484, p5 −$29,870, p50 $9,054, p95 $55,239.
  - M3: 59.77%, mean $13,397, p50 $9,351.

All values agree with the spec's "expected base results" line.

---

## 2. Step 3: Code review (`unit_economics.py`, `sensitivity.py`)

Things checked and found correct:
- **Timing.** M1/M2 sale rows carry no `mid` flag, so they are undiscounted at t=0. Operating rows use mid-year discounting. Capex is at t=0 and the residual at t=L with end-of-year discounting. This matches the spec.
- **Residual.** R = 10% × all-in price is received once at t=L. It enters NPV, the cumulative paths and the incremental flows (the `elif r["t"] > 0` branch keeps the residual and drops the t=0 capex row, which is replaced by −(P+X)). Correct.
- **Incremental identity.** NPV(Mx) − NPV(M1) = [−C − X + ops + R] − [P − C] = −(P+X) + ops + R. The code's direct flows give exactly the same figure. C cancels, so gross margin only enters through maintenance (2% × K). The tornado shows this: the GM swing is only $426.
- **Waterfall.** `min(p, T1) + s·max(p − T1 − T2, 0)` is correct. In the base case only year 0 ($8.50) is above $8. By year 3 ($5.22) Nvidia keeps $5.00 of $5.22, and in year 4 ($4.44) it keeps 100%. That is why `share_above` has almost no effect ($1.4k swing) while `tier1` is the third-largest driver ($42k swing).
- **Monte Carlo.** The `tri(lo, mode, hi)` wrapper correctly reorders arguments into `random.triangular(low, high, mode)`. The percentile index is a floor index, which is fine at n=20,000.
- **Tornado chart.** `make_charts.chart_tornado` colours each bar by comparing it with the base, not by the column name, so the reversed gross-margin ordering does not mislabel the chart.

### Bugs / defects found
| # | Severity | File | Issue |
|---|---|---|---|
| F1 | material (interpretation) | `sensitivity.py` `financing_arbitrage()`; chart 12 | **The "financing arbitrage" mixes capex basis with cost of capital.** Nvidia's $90.7k is M3 on its $66k cash cost. Everyone else pays $120k. About $54k of the $58.5k gap is Nvidia's own manufacturing margin (P − C), which it forgoes by not selling, not a financing advantage. At the same 8% rate a hyperscaler's NPV ($32.2k) equals Nvidia's *incremental* NPV once you remove the maintenance-basis difference: Nvidia M3@8% − M1 = **$36,728**, which equals buyer@8% with maintenance on K = **$36,728** to the dollar. The real funding-cost effect at equal capex basis is 8% vs 13.5% = $32.2k − $17.4k ≈ **$14.8k/GPU**. That agrees with `ws-ownershipecon.md` §5.4 (~$15k). The chart title "Same GPU, same rents, different owner" invites the wrong reading. **Fix:** put every row on the $120k basis, or show Nvidia's incremental NPV (−(P+X) basis), and label the bar "funding-cost difference ≈ $15k". Also note that 8% here differs from the 9% base rate. |
| F2 | minor | `unit_economics.py` `buyer_view`, `sensitivity.scenario_units` | `all_in_price` is fixed at $120k while P and X vary. In the low case P+X = $100k but the buyer pays $120k. In the high case P+X = $140k but the buyer pays $120k and the residual is 20% × $120k. The buyer view and residual are therefore internally inconsistent in the low/high cases and in the sale-price/third-party-capex tornado rows. **Fix:** set A = P + X (plus OEM margin) wherever P or X is flexed, or flex A explicitly. |
| F3 | minor | `unit_economics.py` `flows()` (debt line) | **Dormant double-count.** With `debt_funded_share > 0`, interest is deducted from cash flows that are still discounted at the program cost of capital, and principal draw/repayment is never modelled. That mixes the WACC and equity-flow methods. It is inactive at base (share = 0) and I found no output that uses it. **Fix:** remove it, or switch to equity-flow discounting with principal flows. |
| F4 | minor | `unit_economics.py` `breakeven()` | Edge cases: (a) the default bracket [0.05×base, 5×base] lets utilization go up to 425%, and for parameters with base = 0 (`take_or_pay`, `debt_funded_share`) it collapses to [0, 0] and returns None silently; (b) applying a continuous bisection to an integer `life_years` returns a step location rather than a life; (c) IRR bisection assumes a single sign change. The shipped callers in `sensitivity.py` pass explicit brackets and use an integer search for life, so **no reported output is affected**. Guard or document this. |
| F5 | minor | `unit_economics.py` `buyer_view`; spec §A | **Maintenance basis differs.** For identical hardware, the buyer pays 2% × $120k = $2,400/yr and Nvidia pays 2% × $66k = $1,320/yr. That alone moves buyer IRR from 23.6% to 21.7% and buyer NPV@11% from $28.0k to $23.8k, and it adds ~$4.5k to the apparent arbitrage in F1. Also, the docstring says the buyer "BUYS at sale_price" but the code charges `all_in_price`. **Fix:** use one maintenance basis (e.g. % of replacement value) for every owner and correct the docstring. |
| F6 | minor | `unit_economics.py` `payback_years`, `irr`; JSON `M3/M4.irr`, `payback` | The "IRR" (65%/83%) and "payback" (1.8/1.4 yr) are measured against Nvidia's cash cost K, not against the forgone sale. Against the economically relevant −(P+X) basis, M4 payback is **3.34 yr** (not 1.81) and IRR is 20.3% (not 65%). These metrics are correct as defined, but they must not be quoted as the return from choosing ownership over selling. |
| F7 | cosmetic | `sensitivity.py` line 31 | The comment "higher GM -> sale more attractive" is wrong for the incremental metric. GM cancels except via maintenance, so higher GM (lower K) slightly *raises* ownership's advantage: 75% GM gives $30,718, above the base $30,535. In the CSV, `low_case` > `high_case` for GM only. The chart handles this correctly. |
| F8 | cosmetic | `sensitivity_tornado_M3_vs_sale.csv` | `tier1` and `share_above` show a $0 swing in the M3 tornado because they do not apply to M3. Drop them from that file. |
| F9 | cosmetic | `MODEL_SPEC.md` §A | "Software (M2) … $405/yr" is the *revenue* (4,500×15%×60%). The cash margin used in NPV is $364.50/yr. The NPV is right; the label is ambiguous. |

---

## 3. Conceptual assessment

**C1. Is charging −(P+X) at t=0 the right counterfactual?**
- Yes, if supply is the binding constraint: every package Nvidia keeps is one it could have sold immediately at P, and C is spent either way. Under that assumption the identity and the 20.3% opportunity-cost IRR are correct.
- In two cases the counterfactual is different and the model should show it:
  - **Demand-constrained, or a sale that cannot be licensed** (the Megaspeed/BIS 19 Nov 2026 context: the regional-cloud sale may not be allowed at all). The alternative is then no sale, and the relevant figure is NPV(M4) = **$84.5k** vs 0, not $30.5k.
  - **Cannibalisation.** If a retained unit displaces a sale that would otherwise go to a hyperscaler at P, the −(P+X) framing holds. If it instead displaces the regional cloud's *own purchase*, the cloud's avoided capex matters for its willingness to sign.
- Timing is a small effect: sale cash arrives after DSO (~50 days) while ownership capex goes out up front.

**C2. Host-cloud participation constraint (material, not modelled).**
- Under M4 the cloud pays hosting (~$5,674/yr) and sales/ops from its tranche. At base prices the cloud's tranche is $24.2k, $16.6k, $8.5k, $1.6k, $0 in years 0–4.
- With 10% ops the cloud's net cash is **+$12.2k, +$5.5k, −$1.7k, −$7.9k, −$9.0k**. Without ops costs years 3–4 are still negative (−$4.0k, −$5.7k).
- The cloud's lifetime PV@11% is only ≈ +$3.8k. So the base case needs the cloud to keep operating at a loss once p < ~$6.5. Without a take-or-pay or minimum term, a rational cloud would exit or deprioritise.
- If the cloud quits after year 2, Nvidia's years 3–4 flows (PV ≈ $47.6k) are at risk:
  - if it can redeploy under M3-like costs, incremental NPV falls to roughly $18k;
  - if it cannot redeploy, incremental NPV turns negative (≈ −$15k).
- **Recommendation:** add a cloud-NPV/annual-margin check, and either a floor/minimum-term assumption or an early-termination scenario.

**C3. Is "$5 per GPU-hour" per package or per die?**
- The model assumes per *package* (spec §A, "72 per NVL72 rack"). That is the right base: Nvidia's Q3 FY27 materials use "Vera Rubin NVL72".
- If the $5 were per die ($10/package), at an $8.50/package market price Nvidia would take 100% of revenue and the cloud $0, which is implausible. Per-die would also lift incremental NPV to ~$76k.
- The ambiguity is documented in the research notes (`verify-transcript.md`, `verify-bizmodel.md` asked for a unit flag), but **no unit flag or per-die scenario exists in the code or outputs**. Add one to the outputs so readers can see it.

**C4. Is M3 vs M4 a fair comparison?**
- M3 gives Nvidia 100% of revenue for wholesale colo ($170/kW-mo), power at full draw (conservative), and only 10% of revenue for sales/support/ops.
- It also assumes Nvidia, with no cloud partner, reaches the same 85% utilization and price. It ignores networking/bandwidth, insurance, property tax, customer acquisition and channel conflict with its own customers.
- The 10% ops figure is light for a direct cloud.
- M3 beats M4 by only $3.2k, so **the M3-vs-M4 ranking is not robust**. Neither should be read as "M3 is better".
- The M4 treatment (Nvidia pays maintenance and compliance, the cloud pays hosting) is consistent with the reported structure.

**C5. Is a 9% discount rate appropriate?**
- The sale is near-riskless cash at t=0. The incremental ownership flows are a levered, undiversified bet on GPU-hour prices, utilization, counterparty and residual value, plus export-policy risk.
- Discounting both at Nvidia's corporate 9% flatters ownership. At 11% / 13.5% / 15% the M4 incremental NPV is $24.1k / $16.8k / $12.8k. The breakeven rate is 20.3%.
- The sign survives reasonable risk adjustment at base inputs, but the base inputs are themselves optimistic (C6).
- The "financing arbitrage" idea depends on the asset's risk differing by owner. By Modigliani–Miller logic, the risk of an asset does not depend on who holds it. Only real frictions (funding spreads, ~$15k/GPU) are an advantage.

**C6. Is the base case representative?**
- The Monte Carlo uses skewed triangular distributions: decline tail to 40%, utilization tail to 55%, sale price tail to $100k. The draws are independent, so price and utilization are not positively correlated.
- Its median is **$9.1k**, mean $10.5k and P(own > sell) 64%. The deterministic base of **$30.5k sits above the MC's 75th percentile ($27.5k)**.
- `tier1`, the third-largest tornado driver and only "reported/preliminary" (Bloomberg 17 Dec 2026), is held fixed in the MC. Adding a 4/5/6 triangular barely changes the results (P 63%, p50 $8.7k).
- Present $30.5k as a favourable-case point estimate, not the central case.

**C7. Taxes.**
- Pre-tax treatment is acceptable for ranking, and the spec says so. A rough after-tax check (τ = 15%, straight-line depreciation to zero, residual fully taxed, same 9% rate) gives incremental M4 $24.1k (τ = 21%: $21.5k). The sign is unchanged and the size is ~20–30% lower.
- Not modelled, and flagged as such in `ws-ownershipecon.md`: ownership defers tax on the manufacturing margin. Foreign-located assets (regional clouds) would get ADS straight-line rather than bonus depreciation, and foreign-source income or withholding could apply.

**C8. Other small points.**
- The model's 72% GM vs the 10-Q's 74.8% is immaterial, because GM nearly cancels in the incremental metric.
- Residual at 10% of A assumes the asset can be remarketed. Under "retain for useful life" plus export controls, resale may be restricted to compliant buyers, so a 0% residual (−$7.8k) is a plausible downside.
- Average ROIC is a simple mean of annual ROICs on a declining NBV, which over-weights the late years. It is not a key output.

---

## 4. Verdict

- **Arithmetic: verified.** Everything reproduces exactly.
- **Logic: sound at base**, and the counterfactual is correctly implemented for a supply-constrained world.
- **Fix before publication:**
  - F1: relabel or rebase the financing-arbitrage table and chart.
  - C2: add the host-cloud participation check.
  - C6: present the base case as optimistic relative to the MC.
  - C3: add the package/die unit flag.
  - F2/F5: make the buyer-view capex and maintenance basis consistent.
