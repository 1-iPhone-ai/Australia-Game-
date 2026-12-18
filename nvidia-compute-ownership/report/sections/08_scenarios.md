## 8. Scenarios to 2040

**Conclusion first.** At company scale, retaining ownership of GPUs lowers Nvidia's value in every scenario except one that depends on conditions not yet met. In our base scenario Nvidia retains 3% of data-centre (DC) output in 2027, rising to 8% by 2035. Recurring revenue reaches 13% of revenue by 2040, cumulative free cash flow (FCF) is $183B lower over 2027–2032, and the owned fleet's net book value reaches $332B. Value falls by $263B at a 12% discount rate [Speculative]. The sign turns positive (+$101B) only if the retained GPUs serve demand that Nvidia could not otherwise reach, such as licence-gated markets [Speculative].

A conditional "accelerated" path adds about $2.55T at 12%. It assumes ownership spreads beyond export-controlled markets, the reported revenue-share terms hold, and half the retained units reach otherwise-unserved demand. It needs a $2.8T owned fleet and about 15.8M GPUs retained in 2040, and three-quarters of its value lies beyond 2040 [Speculative]. An "overreach" path, which retains at scale and then meets a price bust, destroys about $2.73T [Speculative]. These are scenarios, not forecasts; their use is to show which assumptions decide the answer. Unless a source is given, all forecast figures are hypothetical outputs of `models/scenarios.py` and `models/scenario_inputs.json` (version 2), in calendar years (CY2027 ≈ Nvidia FY2028).

### 8.1 Method

**A cohort model compared with a sell-only twin.** Each year Nvidia's DC system output follows a revenue envelope, and a share of it, the **retained share**, is kept under an ownership model instead of sold, at a nominal $75k per Vera Rubin GPU package. Each year's retained units form a **cohort** that earns, depreciates and retires together. A cohort earns Nvidia's per-GPU take from the Section 5 unit model, survival-adjusted for an annual loss hazard (seizure, licence loss, host default). Nvidia capitalizes its own manufacturing cost plus $45k of non-Nvidia content, depreciates it straight-line to the residual, writes off hazard losses, books any impairment, and receives the residual at end of life [Estimate].

Two frictions link ownership to lost sales:

- **Displacement** is the share of retained units that Nvidia could otherwise have sold. The remainder is demand only ownership can reach, such as buyers in licence-gated countries.
- **Channel defection** is the number of sales lost to rivals per retained GPU, because customers resent competing with their supplier.

**The counterfactual.** The sell-only twin retains nothing: it sells the displaced share and does not serve the remainder. The difference between the runs is the value of ownership. The sell-only line therefore depends on the retained share and displacement; in 2040 it is $2,216B in the base and $2,259B in the overreach case, which share one envelope [Estimate].

**Valuation.** We discount the annual FCF difference, mid-year, at 9% (an AA-issuer financing rate, below Nvidia's equity-dominated WACC of about 12–13%) and 12% (a risk-adjusted rate for GPU rents, as in Section 5). Terminal value (TV), the value of all cash flows after 2040, is a perpetuity on the 2040 FCF difference growing at 3% a year, reported separately from the explicit period. At 3.5% growth the base total at 12% would be −$267B rather than −$263B, and the accelerated total would be +$2.67T rather than +$2.55T [Estimate].

Return on invested capital (ROIC) here is net operating profit after tax divided by opening operating capital: corporate capital, net working capital at 10% of revenue, and fleet net book value (NBV, cost less accumulated depreciation and write-downs).

**What is confirmed, estimated and hypothetical.**

- **Confirmed.** The FY2027 base year is built from nine months of reported revenue ($293.7B) plus the fourth-quarter guide of $130.0B ±3% [Verified] ([Nvidia Q3 FY2027 press release](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000088/q3fy27pr.htm)). That gives FY2027 revenue of about $423.7B, of which DC is about $393B [Inference]. The first forecast year applies the ~75% FY2028 growth outlook given on the November 2026 call [Verified] ([GuruFocus call summary](https://www.gurufocus.com/news/9206596/nvidia-corp-nvda-q3-2027-earnings-call-highlights-record-116-billion-revenue-vera-rubins-historic-ramp-and-a-raised-fy2028-outlook)).
- **Estimated.** The unit calibration comes from Section 5. Corporate invested capital starts at $26B and base-year software and services revenue at $4.0B [Estimate]. The last official software and services run-rate was ~$1.5B in November 2024 [Verified] ([Q3 FY2025 call via AOL](https://www.aol.com/finance/nvidia-nvda-q3-2025-earnings-020011460.html)), so the $4.0B is an assumption.
- **Hypothetical.** Everything after FY2028: the envelopes, the retained shares, displacement, defection, margins and shocks [Speculative].

### 8.2 Assumptions by scenario

The four scenarios differ in how much is retained, on what terms, and in what demand environment [Speculative].

| Assumption | Conservative | Base | Accelerated (conditional) | Overreach stress |
|---|---|---|---|---|
| DC envelope (Nvidia FY) | Bear: −25% digestion year in FY2029 | Consensus to FY2031, then normalising growth | Bull: Nvidia's $3–4T spend thesis | Same as base |
| DC system value, CY2027 / 2030 / 2040 ($B) | 690 / 531 / 895 | 690 / 1,110 / 2,150 | 720 / 1,550 / 3,938 | 690 / 1,110 / 2,150 |
| Retained share, 2027 → 2030 → 2035 → 2040 | 2% → 2% → 1% → 1% (3% peak in 2028) | 3% → 6% → 8% → 8% | 4% → 15% → 25% → 30% | 4% → 15% → 20% → 20% |
| Displacement / defection | 100% / 0.25 | 75% / 0.10 | 50% / 0 | 100% / 0.25 |
| Unit model | M4c (host must break even) | M4c | M4 (reported waterfall) | M4c |
| Start price, annual decline ($/GPU-hr) | $6.50, −30% | $8.00, −18% | $9.00, −12% | $6.50, −30% |
| Utilization / life / residual | 70% / 4 yrs / 0% | 85% / 5 yrs / 5% | 88% / 6 yrs / 12% | 70% / 4 yrs / 0% |
| Compliance ($/GPU-yr) / loss hazard | $3,000 / 3% | $1,500 / 1% | $1,000 / 0.5% | $3,000 / 3% |
| Hardware gross margin, 2027 → 2040 | 71% → 58% | 72% → 67% | 73% → 70% | 72% → 67% |
| Shocks | 25% fleet impairment and $20B guarantee losses in 2029 (losses in both runs) | None | None | 30% fleet impairment in 2030 |

The accelerated case requires ownership to be offered beyond export-controlled markets, for example to US or allied neoclouds, for three years or more [Speculative]. Today the disclosed owned fleet is about zero [Inference]; nine-month FY2027 purchases of property, equipment and intangibles were $8.9B [Verified] ([CFO commentary, Q3 FY2027](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000088/q3fy27cfocommentary.htm)). The base 2027 retention of $21B (3% of $690B of DC system value) is about two-thirds of StoneX's estimate that ~$31B a year of FY2028 revenue could shift to rentals [Reported] ([Stocktwits on StoneX](https://stocktwits.com/news-articles/markets/equity/nvidia-faces-31-b-revenue-shift-under-vera-rubin-rental-plan-stone-x-says-as-it-cuts-price-target/cN58XY6R9yF)).

### 8.3 Revenue, recurring share and margins

**Ownership changes the mix of revenue much more than its level.** Each cell shows the ownership case and, in brackets, the sell-only twin [Speculative]. Recurring revenue is rental or revenue-share revenue plus software and services.

**2027**

| Scenario | Revenue ($B) | Recurring (% of rev.) | Gross margin | Operating margin | FCF ($B) | Capex, total (fleet) ($B) | ROIC |
|---|---|---|---|---|---|---|---|
| Conservative | 715 (727) | 1.3% | 70.3% (70.6%) | 62.2% (62.6%) | 329 (345) | 23 (12) | 546% (560%) |
| Base | 716 (723) | 2.2% | 71.4% (71.6%) | 63.3% (63.6%) | 330 (349) | 29 (18) | 557% (565%) |
| Accelerated | 746 (744) | 2.9% | 72.5% (72.5%) | 65.0% (65.0%) | 346 (367) | 36 (25) | 596% (595%) |
| Overreach | 703 (728) | 2.1% | 70.8% (71.6%) | 62.7% (63.6%) | 318 (351) | 35 (24) | 542% (569%) |

**2030**

| Scenario | Revenue ($B) | Recurring | Gross margin | Operating margin | FCF ($B) | Capex, total (fleet) ($B) | ROIC |
|---|---|---|---|---|---|---|---|
| Conservative | 572 (578) | 2.4% | 59.9% (61.5%) | 48.8% (50.5%) | 227 (238) | 19 (10) | 223% (265%) |
| Base | 1,160 (1,144) | 7.2% | 68.6% (69.8%) | 60.0% (61.3%) | 533 (570) | 77 (60) | 265% (377%) |
| Accelerated | 1,616 (1,487) | 16.0% | 71.6% (71.8%) | 63.9% (64.2%) | 672 (767) | 229 (205) | 250% (436%) |
| Overreach | 1,045 (1,160) | 9.8% | 64.5% (69.8%) | 48.0% (61.3%) | 397 (578) | 166 (150) | 164% (378%) |

**2035**

| Scenario | Revenue ($B) | Recurring | Gross margin | Operating margin | FCF ($B) | Capex, total (fleet) ($B) | ROIC |
|---|---|---|---|---|---|---|---|
| Conservative | 790 (793) | 1.9% | 57.5% (58.5%) | 46.4% (47.5%) | 302 (309) | 19 (7) | 215% (241%) |
| Base | 1,768 (1,688) | 12.0% | 65.6% (68.4%) | 56.7% (59.7%) | 793 (827) | 147 (120) | 177% (325%) |
| Accelerated | 3,450 (2,433) | 40.1% | 70.3% (71.0%) | 62.3% (63.2%) | 1,474 (1,258) | 648 (596) | 111% (359%) |
| Overreach | 1,526 (1,721) | 15.5% | 52.6% (68.4%) | 42.5% (59.7%) | 482 (843) | 324 (301) | 92% (326%) |

**2040**

| Scenario | Revenue ($B) | Recurring | Gross margin | Operating margin | FCF ($B) | Capex, total (fleet) ($B) | ROIC |
|---|---|---|---|---|---|---|---|
| Conservative | 981 (986) | 1.8% | 57.7% (58.5%) | 46.7% (47.5%) | 376 (385) | 24 (9) | 215% (235%) |
| Base | 2,347 (2,216) | 13.1% | 63.8% (67.0%) | 54.6% (58.0%) | 1,035 (1,058) | 195 (160) | 155% (299%) |
| Accelerated | 5,699 (3,482) | 50.2% | 69.5% (70.1%) | 61.2% (62.1%) | 2,533 (1,772) | 1,149 (1,063) | 87% (334%) |
| Overreach | 2,018 (2,259) | 16.2% | 49.6% (67.0%) | 39.2% (58.0%) | 614 (1,079) | 430 (400) | 78% (299%) |

![Figure 13. Total revenue by scenario, with ownership and sell-only, 2027–2040.](../charts/13_scenario_revenue.png)

Take from Figure 13 that ownership lifts reported revenue clearly only in the accelerated case, where stacked rents from six-year cohorts on favourable terms, half of them serving demand the sell-only twin cannot reach, outrun the sales forgone.

![Figure 14. Recurring revenue (rental or revenue share, plus software and services) as a share of total revenue.](../charts/14_scenario_recurring_pct.png)

Take from Figure 14 that recurring revenue stays below a fifth of the total except on the accelerated path.

**Margins fall wherever ownership grows.**

- Base 2040 operating margin is 54.6% against 58.0% sell-only, because rental revenue carries depreciation, maintenance, compliance and hazard losses that a sale does not [Speculative].
- Overreach 2040 gross margin is 49.6% against 67.0% [Speculative].
- The accelerated case holds margins near sell-only levels only because it assumes the reported terms, a six-year life and a 12% residual, the favourable side of most Section 5 parameters [Inference].

### 8.4 Cash flow, capex and returns

**Owning creates a lessor's J-curve, and only the accelerated case climbs out of it.** Capex is paid at deployment and rents arrive over four to six years, so FCF falls while the fleet grows [Estimate].

![Figure 15. Free cash flow with ownership (solid) and sell-only (dashed), 2027–2040.](../charts/15_scenario_fcf_jcurve.png)

Take from Figure 15 that the base case never earns back its early FCF shortfall. The accelerated case crosses over in 2033 because each GPU returns about three times its sale price and half the units add new demand.

| Scenario | Cum. FCF change 2027–32 ($B) | Cum. FCF change 2027–40 ($B) | First year own FCF > sell-only | 2040 FCF change ($B) |
|---|---|---|---|---|
| Conservative | −79 | −148 | Never | −9 |
| Base | −183 | −406 | Never | −23 |
| Accelerated | −295 | +2,827 | 2033 (cumulative breakeven 2035) | +761 |
| Overreach | −908 | −3,978 | Never | −465 |

All figures are [Speculative].

![Figure 16. ROIC on operating capital (left) and owned-fleet net book value on a log scale (right).](../charts/16_scenario_roic_fleet.png)

Take from Figure 16 the trend, not the level: every owned fleet dilutes returns. In 2040 base ROIC is 155% against 299% sell-only, and accelerated ROIC is 87% against 334% [Speculative].

### 8.5 Ownership requirements, obsolescence and financing exposure

**Ownership turns a capital-light seller into a fleet owner whose book can rival its annual cash generation.** The table shows what each scenario requires and what it puts at risk [Speculative]. "Write-downs" are impairments plus hazard write-offs in that year.

| Scenario, year | Fleet capex ($B) | Fleet NBV ($B) | Retained GPUs that year (M) | Write-downs ($B) | Fleet NBV ÷ FCF |
|---|---|---|---|---|---|
| Conservative 2027 / 2030 / 2035 / 2040 | 12 / 10 / 7 / 9 | 9 / 14 / 11 / 13 | 0.18 / 0.14 / 0.10 / 0.12 | 0.4 / 0.7 / 0.6 / 0.6 | 0.03 / 0.06 / 0.04 / 0.03 |
| Base 2027 / 2030 / 2035 / 2040 | 18 / 60 / 120 / 160 | 15 / 95 / 233 / 332 | 0.28 / 0.89 / 1.75 / 2.29 | 0.2 / 1.2 / 3.2 / 4.6 | 0.04 / 0.18 / 0.29 / 0.32 |
| Accelerated 2027 / 2030 / 2035 / 2040 | 25 / 205 / 596 / 1,063 | 22 / 308 / 1,419 / 2,823 | 0.38 / 3.10 / 8.93 / 15.75 | 0.1 / 1.8 / 8.6 / 17.3 | 0.06 / 0.46 / 0.96 / 1.11 |
| Overreach 2027 / 2030 / 2035 / 2040 | 24 / 150 / 301 / 400 | 18 / 121 / 400 / 550 | 0.37 / 2.22 / 4.39 / 5.73 | 0.7 / 83.6 / 19.6 / 27.6 | 0.06 / 0.30 / 0.83 / 0.90 |

**Cumulative requirements, 2027–2040** [Speculative]:

| Scenario | Fleet capex | Hazard write-offs | Impairments |
|---|---|---|---|
| Conservative | $136B | $9B | $6.9B (2029) |
| Base | $1.34T | $35B | none |
| Accelerated | $6.79T | $100B | none |
| Overreach | $3.31T | $211B | $75.8B (2030) |

**Scale against today's balance sheet.** At 25 October 2026 Nvidia had total assets of $372.2B and equity of $266.7B [Verified] ([Nvidia Q3 FY2027 press release](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000088/q3fy27pr.htm)). The base 2040 fleet alone ($332B) is close to today's total assets. The accelerated fleet ($2.8T) is about 7.6 times them, a lessor larger than any that exists [Inference].

**Obsolescence exposure.** With an annual architecture cadence, the fleet's value depends on prices for GPUs Nvidia itself makes obsolete (Section 6.4). In the overreach case the 2030 bust, modelled as a 30% impairment of the live fleet, costs $76B in one year, and hazard losses cost $211B over the period [Speculative].

**Financing exposure.** The model funds the fleet from FCF, with no debt or financing cost. By 2040 fleet NBV is 0.32× annual FCF in the base case and 1.11× in the accelerated case, where fleet capex absorbs 30% of pre-fleet FCF ($1,063B of $3,596B) [Estimate]. That cash competes with buybacks: Nvidia plans to use $227.3B of authorisation through fiscal 2028 [Verified] ([CFO commentary, Q3 FY2027](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000088/q3fy27cfocommentary.htm)). Any fleet financed with debt or third-party capital would add interest costs and counterparty exposure that the model leaves out [Inference].

### 8.6 Value per computing asset

**A retained GPU yields more revenue than a sold one, but less cash per dollar invested, except on accelerated terms.** The table applies each scenario's unit terms to its 2027 cohort, per GPU, survival-adjusted [Estimate]. "Incremental NPV" is the net present value of owning minus selling the same GPU at 12%, assuming the unit would otherwise have been sold (100% displacement) and including that scenario's channel defection.

| Per GPU, 2027 cohort | Lifetime Nvidia revenue ($k) | × $75k sale | PV of revenue at 12% ($k) | Lifetime net cash after capex ($k) | Incremental NPV vs sale at 12% ($k) |
|---|---|---|---|---|---|
| Sold GPU (M1) | 75.0 | 1.0× | 75.0 | 54.0 | — |
| Sold GPU + software (M2) | 77.0 | 1.03× | — | 55.8 | +1.4 |
| Conservative (M4c) | 53.8 | 0.72× | 46.8 | −33.3 | −103.0 |
| Base (M4c, incl. 0.10 defection) | 130.7 | 1.74× | 104.9 | 51.4 | −31.8 |
| Base, reported waterfall (M4, incl. 0.10 defection) | 167.5 | 2.23× | 130.1 | 88.2 | −6.6 |
| Accelerated (M4) | 229.8 | 3.06× | 168.1 | 158.4 | +40.6 |
| Accelerated with host constraint (M4c) | 201.1 | 2.68× | 151.3 | 129.8 | +23.8 |
| Overreach (M4c) | 53.8 | 0.72× | 46.8 | −32.6 | −103.1 |

Lifetime net cash deducts Nvidia's capitalized cost of about $66k per owned unit. Under base M4c terms a retained GPU brings in 1.7× the revenue of a sale yet is worth $31.8k less: Nvidia forgoes $75k at shipment, buys $45k of other content, waits five years and loses 0.1 of a sale to defection [Estimate]. The accelerated terms ($9.00 start, −12% a year, six-year life, 12% residual) make each owned GPU worth more than a sale; the accelerated scenario rests on that assumption [Inference]. The base rows (−$6.6k under M4, −$31.8k under M4c) differ from the base headlines used elsewhere in the report (−$1.2k and −$26.4k) only because they include the base scenario's 0.10 channel defection; the headlines assume none [Estimate]. These per-GPU figures exclude the 8–9% corporate operating expense the company model charges on rental revenue [Estimate].

### 8.7 The value delta: explicit period and terminal value

**In the base case most of the value lost is lost within the forecast period. In the accelerated case most of the value gained lies beyond it.** The table gives the present value (PV) of ownership minus selling, in $B [Speculative].

| Scenario | Explicit 2027–40 at 12% | TV at 12% | Total at 12% | Explicit at 9% | TV at 9% | Total at 9% |
|---|---|---|---|---|---|---|
| Conservative | −82 | −23 | −106 | −93 | −50 | −143 |
| Base | −206 | −57 | −263 | −239 | −124 | −363 |
| Accelerated | +667 | +1,885 | +2,552 | +956 | +4,079 | +5,036 |
| Overreach | −1,578 | −1,152 | −2,730 | −1,941 | −2,492 | −4,433 |

![Figure 17. Value added or destroyed by ownership against sell-only: present value of 2027–2040 FCF change and of terminal-value change, at 12% and 9%.](../charts/17_scenario_value_delta.png)

Take from Figure 17 that only the accelerated path adds value, and 74% of its 12% total (81% at 9%) comes from the perpetuity after 2040 [Estimate].

That perpetuity assumes a 30% retained share, the reported waterfall and half the retained units reaching otherwise-unserved demand, indefinitely [Speculative]. A lower discount rate enlarges both gains and losses, so the 9% figures are the wider range, not the more optimistic one.

### 8.8 What flips the answer

**Displacement and the host's participation decide the sign; defection changes only the size, and the discount rate matters mainly for cases already near zero.** We re-ran the base and accelerated scenarios with one change each, in $B [Speculative].

| Case | Explicit at 12% | TV at 12% | Total at 12% | Total at 9% | Cum. FCF change 2027–32 |
|---|---|---|---|---|---|
| Base as published (M4c, displacement 75%, defection 0.10) | −206 | −57 | −263 | −363 | −183 |
| Base, reported waterfall, no host constraint (M4) | −81 | +77 | −4 | +88 | −141 |
| Base, fully supply-constrained (displacement 100%) | −277 | −108 | −385 | −559 | −223 |
| Base, licence-gated markets only (displacement 0%) | +6 | +95 | +101 | +227 | −60 |
| Base, no channel defection | −178 | −37 | −215 | −284 | −166 |
| Base, favourable unit terms ($8.50, −15%, 10% residual, low frictions), M4c | −86 | +72 | −14 | +69 | −141 |
| Base, favourable unit terms + M4 | +8 | +179 | +186 | +422 | −114 |
| Accelerated as published (M4) | +667 | +1,885 | +2,552 | +5,036 | −295 |
| Accelerated with host constraint (M4c) | +380 | +1,364 | +1,744 | +3,526 | −318 |
| Accelerated, fully supply-constrained (displacement 100%) | −16 | +1,149 | +1,133 | +2,579 | −573 |

![Figure 22. Base scenario: what flips the company-level answer (PV at 12%, $B).](../charts/22_base_value_drivers.png)

Take from Figure 22 that the base case turns positive only when owned GPUs reach buyers who cannot legally buy, or when generous unit terms and an unconstrained host are both assumed.

Four points follow [Inference]:

1. **Displacement is the main lever.** If every retained GPU would otherwise have been sold, base value falls by $385B; if none would have been, it rises by $101B. This is the Miller–Upton result at company scale: ownership adds value through access a sale cannot provide, not through ownership itself (Section 5.6).
2. **The host-cloud constraint matters as much as price.** The favourable unit terms move the base result from −$263B to −$14B when the host must break even (M4c), and to +$186B without that constraint (M4). Under the base price path the host loses money on the reported terms from year 3 (Section 5.10). The positive M4 figures assume hosts accept those losses.
3. **The accelerated value depends on its two conditions.** Enforcing host break-even cuts it from +$2.55T to +$1.74T at 12%, and the explicit-period gain from +$667B to +$380B. Making all retained units displace sales pushes the explicit period negative (−$16B), and the remaining value is terminal.
4. **Channel defection is second-order.** Removing it improves the base by $48B at 12%, which leaves the result negative.

### 8.9 Caveats

- **The ROIC level is an artifact.** Corporate invested capital starts at $26B, against $266.7B of equity at Q3 FY2027, and excludes cash, ~$65.5B of non-marketable equity investments and $118.0B of maximum guarantees [Verified] ([CFO commentary, Q3 FY2027](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000088/q3fy27cfocommentary.htm)). ROIC of several hundred per cent means only that the denominator is small, and the own-versus-sell gap is largely the fleet's added capital [Inference]. Read the direction, not the level.
- **The base DC envelope rests on thin consensus.** It follows sell-side consensus to FY2031 and then normalises. That consensus is pre-November 2026, comes from as few as eight analysts for FY2030, and could not be confirmed against a primary provider [Reported]. The conservative envelope models one −25% year. Nortel's revenue fell 62% from 2000 to 2002 [Verified] ([Nortel 10-K 2002](https://www.sec.gov/Archives/edgar/data/72911/000090956703000343/t09107e10vk.htm)), so a deeper bust is possible. The model's "2040" column is Nvidia FY2041, one year beyond the source envelope [Estimate].
- **Fixed nominal unit economics.** Retained dollars convert to GPUs at a flat $75k and every cohort starts at the same nominal rent ($8.00 in the base), so GPU counts are Rubin-equivalents and each future generation is assumed to earn the same rent per $75k of Nvidia content. Reported AWS prices ($25.83 per GPU-hour for Rubin against $16.15 for B300, for about 2.6 times the FP4 compute) imply compute about 38% cheaper per generation even at the newest tier [Inference]; if that flows into rents per dollar of hardware, later cohorts earn less.
- **No financing cost, no renegotiation.** The fleet is funded from FCF. In the M4 cases the host accepts loss-making late-life years. Under M4c a cohort goes idle when the price falls below the host's floor, and it is not redeployed [Estimate].
- **Modelling simplifications.** Impaired units still earn in the impairment year, and each cohort earns a full year of revenue in its deployment year; a half-year convention would deepen the early J-curve. The assumed $4.0B base-year software revenue adds slightly to every recurring percentage [Estimate].

### 8.10 What the scenarios say

The scenarios support the report's verdict: ownership at Nvidia is real but narrow, and value-accretive only where it reaches otherwise-unreachable demand [Inference]. The base case already assumes a retained share above the 3–5% that the verified evidence supports for about 2030 (we use 6%). Even so, it only grazes the structural thresholds in our house view. Its retained share peaks at 8%, below the 10% threshold. Rental revenue first reaches 10% of total revenue in 2034 and levels off near 12%, the bottom of the 10–15% band, and it does so at a negative value delta [Speculative]. The accelerated case crosses the 10% retention threshold in 2029 and the rental threshold in 2030 [Speculative].

Crossing them decisively needs the accelerated world: ownership beyond export-controlled markets, hosts that accept the reported terms, and a multi-trillion-dollar fleet whose value Nvidia erodes with each annual launch [Speculative]. The overreach case shows the cost of building that fleet without those conditions: −$2.73T at 12%, with 2040 operating margin of 39% [Speculative].

*Sources for this section: `models/scenarios.py`, `models/scenario_inputs.json`, `models/unit_economics.py`, `data/forecast_*.csv`, `data/scenario_value_overlays.csv`, `data/scenario_value_summary.json`, `work/model_results_digest.md`, `work/calc-verify-scenarios.md`, `work/calc-verify-v2.md`, `work/ws-longterm.md`, `work/verify-longterm.md`.*
