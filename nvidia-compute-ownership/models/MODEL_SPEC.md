# Model specification, v2 (for independent re-derivation)

All models are **hypothetical** analytical constructs calibrated to public estimates (`work/ws-valuecapture.md` §10, `work/ws-longterm.md` §2 and §5, `work/redteam-econ.md`). They are not Nvidia guidance.

**Version history.** v1 (first draft) was independently recalculated (`work/calc-verify-unit.md`, `work/calc-verify-scenarios.md`) and attacked by two red teams (`work/redteam-econ.md`, `work/redteam-strategic.md`). v2 adopts their corrections: a market-consistent price calibration, a risk-adjusted discount rate, maintenance on one basis for every owner, frictions (compliance, loss hazard, channel defection), the host-cloud participation constraint (M4c), and fixes to the company model (impairments carried in net book value, working capital, corporate depreciation timing). The v1 base case survives as the **"favourable / reported-terms headline"** case.

## A. Per-GPU unit economics (`unit_economics.py`, `sensitivity.py`)

Unit = one Vera Rubin GPU **package** (72 per VR NVL72 rack). Annual periods. USD.

### Base parameters (market-consistent)
| Symbol | Meaning | Base | Favourable case |
|---|---|---|---|
| P | Nvidia revenue per GPU if sold (GPU + attached CPU/NVLink/NIC/switch content) | $75,000 | same |
| GM | Nvidia gross margin on its content → COGS C = P(1−GM) | 72% → $21,000 | same |
| X | Non-Nvidia server content Nvidia must buy if it owns the system | $45,000 | same |
| K | Nvidia cash capex to own = C + X | $66,000 | same |
| A | All-in installed market value = P + X | $120,000 | same |
| R | Residual at end of life = ρ·A | ρ = 5% → $6,000 | ρ = 10% |
| p₁ | Market price per GPU-hour, year 1 | $8.00 | $8.50 |
| d | Annual price decline; pₜ = p₁(1−d)^t, t = 0..L−1 | 18% | 15% |
| u | Billable utilization; H = 8,760·u | 85% | same |
| L | Economic life | 5 years | same |
| r | Discount rate for ownership flows | 12% | 9% |
| m | Maintenance, % of **A** per year, any owner | 2% | same |
| c | Compliance / location verification per GPU-year | $1,500 | $500 |
| h | Annual loss hazard (seizure, licence loss, host default) | 1% | 0% |
| δ | Channel defection: sales lost per GPU retained | 0 | 0 |
| T1, T2, s | Waterfall: Nvidia first $5, host next $3, Nvidia share above $8 | 5, 3, 50% | same |
| μ | Host minimum margin per billable hour (M4c) | $0.50 | same |
| Software (M2) | $4,500 list × 15% attach × 60% realization = $405/yr revenue, 90% margin ($364.50/yr) | | |
| Hosting | 1.9 kW × PUE 1.2 × $0.09/kWh × 8,760 h + $170/kW-month × 1.9 kW × 12 | ≈ $5,674/yr = $0.76 per billable hour | |
| Ops | 10% of rental revenue (paid by the operator) | | |

### Cash-flow timing
- t = 0 (start of year 0): sale cash (M1, M2) or ownership capex −K; not discounted.
- Operating flows in years t = 0..L−1 at mid-year: factor 1/(1+r)^(t+0.5), multiplied by mid-year survival (1−h)^(t+0.5).
- Residual R·(1−h)^L at t = L (end of last year): factor 1/(1+r)^L.

### Models (Nvidia's cash flows)
- **M1 sale:** NPV = P − C = $54,000.
- **M2 sale + software:** M1 + Σ $364.50 per year (mid-year), L years.
- **M3 own & operate:** −K; each year pₜ·H − hosting − 10%·pₜ·H − m·A − c; + R.
- **M4 own + revenue share:** −K; each year Nvidia take wₜ·H − m·A − c, with wₜ = min(pₜ, T1) + s·max(pₜ − T1 − T2, 0); + R. The host pays hosting and ops from its share.
- **M4c incentive-compatible:** as M4, but Nvidia's take is capped so the host covers hosting, ops and μ: wₜ = min(wₜ(M4), 0.9·pₜ − hosting/H − μ); if that cap ≤ 0 the host exits, Nvidia earns nothing and pays 25% of maintenance plus compliance on the idle unit.
- **Defection:** NPV of any ownership model is reduced by δ·(P − C).
- **Incremental (ownership vs sale):** forgo P and also pay X (C is incurred either way): flows −(P + X) at t = 0 plus the ownership operating flows and residual. Incremental NPV = NPV(Mx) − NPV(M1). Opportunity-cost IRR and payback use these flows.
- **Buyer view (market-consistency check):** an outside buyer pays A and operates like M3 without compliance or hazard. At base its IRR is ≈ 13%, i.e. the hardware is priced at its rental value at a 12–13% cost of capital.
- **Host-cloud view:** host revenue (pₜ − wₜ)·H − hosting − 10%·pₜ·H per year, discounted at 13%.

### Expected base results (v2)
NPV M1 $54,000; M2 $55,391; M3 $48,061; M4 $52,770; M4c $27,611. Incremental vs sale: M3 −$5,939; M4 −$1,230; M4c −$26,389. Buyer IRR 13.0%. Breakevens (M4): p₁ $8.15, utilization 85.8%, price decline 17.2%, discount rate 11.5%, life 6 years. Favourable case incremental: M3 +$29,317; M4 +$26,149; M4c +$4,507. Host break-even price under reported terms (5 + 0.76)/0.9 = $6.40/hr.

### Sensitivity (`sensitivity.py`)
Tornado (13 inputs + life), utilization × decline grids for base and favourable, breakeven table by life × utilization, discount-rate curve, stress table, funding-cost comparison (same buyer economics at different costs of capital), and Monte Carlo: 20,000 draws, seed 7, triangular marginals with a Gaussian copula (price–utilization +0.5, price–decline −0.4, utilization–residual +0.3, decline–utilization −0.3, decline–residual −0.3, price–residual +0.2), discount triangular 9–15% (mode 12%).

## B. Company scenarios (`scenarios.py`, `scenario_inputs.json`)

Calendar years 2027–2040 (≈ Nvidia FY2028–FY2041). Base year (CY2026 ≈ FY2027): Data Center system value $393B, other revenue $30.7B, software & services $4B (estimate), total revenue $423.7B, corporate operating invested capital $26B.

For each year y:
1. DC system value Dᵧ = Dᵧ₋₁·(1+gᵧ) (envelopes from ws-longterm §2).
2. Retained share fᵧ; retained value Rᵧ = fᵧ·Dᵧ; retained GPUs = Rᵧ/P.
3. Defection: sold DC = Dᵧ(1−fᵧ) − δ·Rᵧ.
4. Fleet capex = Rᵧ·K/P (with K computed at that year's gross margin).
5. Each cohort earns, at age a < L, the per-GPU revenue and cash opex of the scenario's unit model (M4c or M4; survival-adjusted), scaled by (1 − cumulative impairment share).
6. Per-cohort net book value: starts at cost; each year hazard write-off h·NBV, optional impairment share, then depreciation (NBV − residual book)/(remaining life); residual book value received in cash at age L.
7. EBIT = hardware gross profit + software gross profit (88%) + rental (revenue − cash opex − depreciation) − opex%·revenue − impairments − hazard write-offs − guarantee losses.
8. NOPAT = EBIT − 16% tax if positive. Corporate D&A = 15% of opening corporate IC; corporate capex 1.5% of revenue. ΔNWC = 10% × change in revenue (base-year revenue $423.7B).
9. FCF = NOPAT + fleet depreciation + impairments + hazard write-offs + corporate D&A + residual proceeds − corporate capex − fleet capex − ΔNWC.
10. ROIC = NOPAT / opening invested capital (corporate IC + fleet NBV + NWC).
11. **Counterfactual (sell-only):** nothing retained, no defection; the non-displaced part of the retained volume, Dᵧ·fᵧ·(1 − displacementᵧ), is not served (it was reachable only through ownership).
12. **Value delta** = PV of FCF difference 2027–2040 (mid-year) + PV of the difference in Gordon terminal values (g = 3%) on 2040 FCF; reported separately, at 9% and 12%.
13. Overlays on the base scenario: M4 instead of M4c, displacement 100% / 0%, no defection, favourable unit terms (with and without M4).

| Scenario | Retained share | Displacement | Defection | Unit model and terms | Other |
|---|---|---|---|---|---|
| Conservative | 2% (2027) → 3% (2028) → 2% (2030) → 1% (2035–40) | 100% | 0.25 | M4c; $6.50, −30%/yr, 70% util, 4 yrs, 0% residual, $3k compliance, 3% hazard | 2029: 25% fleet impairment, $20B guarantee losses (both cases) |
| Base | 3% → 4% → 6% (2030) → 8% (2035–40) | 75% | 0.10 | M4c; $8.00, −18%, 85%, 5 yrs, 5% residual, $1.5k, 1% | |
| Accelerated (conditional) | 4% → 6% → 15% (2030) → 25% (2035) → 30% (2040) | 50% | 0 | M4; $9.00, −12%, 88%, 6 yrs, 12% residual, $1k, 0.5% | requires ownership to extend beyond export-controlled markets |
| Overreach stress | 4% → 8% → 15% (2030) → 20% (2035–40) | 100% | 0.25 | M4c; $6.50, −30%, 70%, 4 yrs, 0% residual, $3k, 3% | base DC growth; 30% fleet impairment in 2030 |
