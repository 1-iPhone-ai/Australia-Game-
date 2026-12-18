## 5. Unit economics: four ways to monetize one GPU

**Conclusion first.** Owning a Vera Rubin GPU instead of selling it multiplies the revenue Nvidia collects from it, but at market-consistent prices it adds almost no economic value. Under the reported revenue-share terms Nvidia would collect about $167k over five years from a GPU it would otherwise sell for $75k [Estimate]. Yet once the hardware is priced at its rental value and the rents are discounted at a risk-adjusted 12%, the incremental net present value (NPV: the value today of future cash flows, discounted at a rate that reflects their risk) of ownership against a sale is −$5.9k for own-and-operate, −$1.2k for the reported revenue share, and −$26.4k if the host cloud must cover its own costs [Estimate]. The large gains in commentary, and in our own first model, came mostly from discounting five years of risky GPU rents as if they were AA-rated cash and from hardware priced below its rental value. Ownership beats selling clearly in one case: where a sale is not allowed at all. That is the case the regional-cloud framework addresses [Inference].

All figures in this section are hypothetical model outputs per Vera Rubin GPU package. They come from `models/unit_economics.py` and `models/sensitivity.py` (version 2), unless a source is given.

### 5.1 The models compared

We compare five ways for Nvidia to earn from one GPU. The last is a variant of the fourth.

- **M1 — one-time sale.** Nvidia sells the GPU package and its attached Nvidia content (CPU, NVLink, networking) for $75k and is paid at shipment. Its gross profit is $54k [Estimate].
- **M2 — sale plus recurring software.** M1 plus an NVIDIA AI Enterprise-style subscription. The list price was $4,500 per GPU-year in 2024–25 [Verified] ([NVIDIA AI Enterprise licensing guide](https://docs.nvidia.com/ai-enterprise/planning-resource/licensing-guide/latest/pricing.html)). We assume 15% attach and 60% price realization, which gives $405 of revenue per GPU-year at a 90% margin [Estimate].
- **M3 — Nvidia-owned rental (own and operate).** Nvidia keeps the system, buys the non-Nvidia server content, pays hosting, power and operations, and sells GPU-hours at the market price.
- **M4 — ownership plus revenue share (reported waterfall).** Nvidia keeps title and a regional cloud hosts, operates and sells the capacity. Rental revenue is split in a waterfall, an order of priority in which each party is paid from successive slices of the hourly price. Nvidia takes roughly the first $5 per GPU-hour, the cloud keeps revenue up to about $8, and revenue above $8 is shared at an undisclosed ratio (we assume 50%) [Reported] ([Bloomberg via Finimize](https://finimize.com/content/nvidia-wants-to-own-overseas-servers-and-split-cloud-revenue)). The terms are preliminary and Nvidia has not confirmed them. The title-retention leg is on record: Huang told the House Intelligence Committee on 10 December 2026 that Nvidia would offer Vera Rubin to regional cloud providers only under a framework in which the systems remain Nvidia's property for their useful life [Verified] ([Huang prepared statement](https://www.courthousenews.com/wp-content/uploads/2026/12/jensen-huang-house-intel-cmte-opening-statement.pdf)). Bloomberg did not report who bears which costs; we assume Nvidia pays maintenance and compliance and the host pays hosting and operations [Estimate].
- **M4c — incentive-compatible revenue share.** Same as M4, except the host cloud must cover its hosting cost, 10% of revenue for sales and operations, and a minimum margin of $0.50 per GPU-hour each year. When the reported $5 would leave the host short, Nvidia's take bends down. If the market price falls below the host's floor, the unit goes idle [Estimate].

**The comparison is incremental.** We assume Nvidia is supply-constrained, so every GPU it keeps is a GPU it could have sold. Choosing ownership therefore costs Nvidia, at shipment, the $75k sale price it forgoes plus the $45k of non-Nvidia server content it must buy. Its own $21k manufacturing cost is spent either way and cancels [Inference]. "Incremental NPV" below means NPV(ownership) − NPV(sale) on that basis. Where a sale is impossible, the right comparison is ownership against zero (Section 5.6).

### 5.2 Assumptions

The base case is **market-consistent**. At these inputs an outside buyer who pays the full $120k for an installed system and rents it at market earns an internal rate of return (IRR: the discount rate at which NPV is zero) of 13.0%. This is an ordinary buyer outside the export framework. A buyer that bears the framework's compliance cost and loss hazard earns about 9.0%, and its NPV at 12% (−$5.9k) equals Nvidia's M3 incremental NPV [Estimate]. The 13.0% is close to a neocloud's cost of capital, so the hardware is priced at roughly its rental value [Estimate]. The **favourable** case reproduces the reported-terms headline case that market commentary implicitly assumes, and which was our own first base. At favourable inputs the same buyer earns 22.6%, so the hardware is under-priced relative to its rents [Estimate].

| Input | Market-consistent base | Favourable (reported-terms headline) | Basis |
|---|---|---|---|
| Nvidia revenue if sold (P), $ per GPU | 75,000 | 75,000 | Morgan Stanley ~$55k GPU plus CPU/network attach [Reported] |
| Nvidia gross margin; manufacturing cost (C) | 72%; $21,000 | same | Q4 FY27 guide 71–72% [Verified] ([CFO commentary](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000088/q3fy27cfocommentary.htm)) |
| Non-Nvidia server content (X), $ | 45,000 | same | Analyst NVL72 rack estimates of $7.8M (Morgan Stanley) to $9.1M (Bernstein) ÷ 72, less P; press figures as low as ~$5M exist [Reported] ([PC Gamer](https://www.pcgamer.com/hardware/a-single-nvidia-vera-rubin-rack-is-estimated-to-cost-usd7-803-148-with-over-usd2-million-of-that-figure-spent-on-memory-alone)). Our all-in $120k per GPU implies ~$8.6M per rack [Estimate] |
| All-in installed value A = P + X, $ | 120,000 | same | [Estimate] |
| Nvidia cash outlay to own K = C + X, $ | 66,000 | same | [Estimate] |
| Upfront revenue to Nvidia, $ | M1/M2: 75,000; M3/M4: 0 | same | — |
| Market price, year 1, $ per GPU-hour | 8.00 | 8.50 | Rubin reserved quotes $6.15–12.11; 3-year committed >$8.50 [Reported] |
| Annual price decline | 18% | 15% | Cadence and history (Section 5.9) [Estimate] |
| Billable utilization | 85% (7,446 h/yr) | 85% | [Estimate] |
| Economic life | 5 years | 5 years | Peers use 5–6-year book lives [Verified] |
| Residual value (resale value at end of life) | 5% of A ($6,000) | 10% of A ($12,000) | [Estimate] |
| Maintenance, any owner | 2% of A ($2,400/yr) | same | [Estimate] |
| Compliance (inspection, location checks, KYC) | $1,500/yr | $500/yr | [Estimate] |
| Annual loss hazard (seizure, licence loss, host default) | 1% | 0% | [Estimate] |
| Hosting (power at 1.9 kW, PUE 1.2, $0.09/kWh; colocation $170/kW-month) | $5,674/yr = $0.76 per billable hour | same | [Estimate] |
| Sales and operations | 10% of rental revenue | same | [Estimate] |
| Discount rate for ownership cash flows | 12% (risk-adjusted) | 9% (an AA-issuer financing rate, below Nvidia's WACC) | Section 5.7 |
| Tax rate (after-tax view only) | 15% | 15% | [Estimate] |

**Monthly recurring revenue and costs per GPU.** The model is annual. Expressed per month (year 1 = deployment year), the recurring streams look like this [Estimate]:

| $ per GPU per month, base | Year 1 | Year 3 | Year 5 |
|---|---|---|---|
| M2 software revenue to Nvidia | 34 | 34 | 34 |
| M3 gross rental revenue to Nvidia | 4,964 | 3,338 | 2,244 |
| M4 Nvidia take (reported waterfall) | 3,102 | 3,102 | 2,244 |
| M4c Nvidia take (host must break even) | 3,102 | 2,221 | 1,237 |
| Owner costs: maintenance / compliance | 200 / 125 | 200 / 125 | 200 / 125 |
| Hosting (paid by Nvidia in M3, by the host in M4) | 473 | 473 | 473 |
| Straight-line depreciation of Nvidia's $66k outlay to a $6k residual | 1,000 | 1,000 | 1,000 |

Before survival-hazard adjustments, the year-1 take of $3,102 a month is $5.00 × 7,446 hours ÷ 12. Software is worth about 1% of that, which is why M2 barely moves value: M2 NPV is $55.4k against M1's $54.0k [Estimate]. Under M4, Nvidia's take stays flat at $5 as long as the market price stays above $5. The waterfall pushes price declines onto the host until the market falls to Nvidia's tranche [Inference].

### 5.3 What changed after verification

The headline numbers in our first model (v1) were revised after an independent recalculation and an economic red-team review. The v1 arithmetic reproduced exactly. The objections were about calibration and framing [Inference]. v1 reported an incremental NPV for M4 of about +$30.5k at 9%, and ownership winning in 64% of Monte Carlo draws. **Both figures are superseded.** The bridge from v1 to the v2 results runs as follows [Estimate]:

| Step | M4 incremental NPV, $ per GPU |
|---|---|
| v1 headline (maintenance charged on Nvidia's $66k cost, 9% discount) | ≈ +30,500 (superseded) |
| Same maintenance basis for every owner (2% of the $120k installed value) = v2 favourable case | +26,149 |
| Favourable inputs, discounted at a risk-adjusted 12% | +17,018 |
| Market-consistent inputs ($8.00, −18%/yr, 5% residual, $1.5k compliance, 1% hazard) at 12% = v2 base | −1,230 |
| Host must cover its costs plus $0.50/hr (M4c) | −26,389 |

The four reasons for the revision:

1. **Market-consistent calibration.** v1 priced the hardware well below its rental value: an outside buyer earned over 20%. Any model that under-prices the sale makes ownership look good, but the cure for under-pricing is a higher price, which needs no balance sheet [Inference].
2. **Risk-adjusted discounting.** The sale is cash at shipment. The ownership flows are a five-year exposure to GPU-hour prices, utilization, a non-US counterparty and export policy. Discounting both at Nvidia's corporate rate flattered ownership [Inference].
3. **Maintenance basis.** v1 charged Nvidia maintenance on its $66k cash cost and the buyer on $120k. The hardware is the same, so v2 uses 2% of the installed value for every owner [Inference].
4. **Frictions.** v2 adds compliance cost, an annual loss hazard and optional channel defection. It also reports paybacks and IRRs against the forgone sale, not against Nvidia's cash cost, and adds the host participation constraint (M4c) and a per-die stress [Inference].

### 5.4 Results: NPV, lifetime revenue and cash

**At base, own-and-operate and the reported waterfall are worth slightly less than a sale and the incentive-compatible version much less; at favourable inputs the reported waterfall is worth about $26k more.**

| NPV to Nvidia, $ per GPU (incremental vs sale) | M1 sale | M2 sale + software | M3 own & operate | M4 reported waterfall | M4c host breaks even | Buyer IRR at $120k |
|---|---|---|---|---|---|---|
| Low | 54,000 | 55,116 | −40,570 (−94,570) | −24,684 (−78,684) | −48,820 (−102,820) | −41.4% |
| **Market-consistent base** | 54,000 | 55,391 | 48,061 (−5,939) | 52,770 (−1,230) | 27,611 (−26,389) | 13.0% |
| Favourable (reported-terms headline) | 54,000 | 55,480 | 83,317 (+29,317) | 80,149 (+26,149) | 58,507 (+4,507) | 22.6% |
| High | 54,000 | 55,707 | 198,251 (+144,251) | 139,944 (+85,944) | 138,649 (+84,649) | 59.5% |

The low case is $6.50 falling 30%/yr, 65% utilization, a 4-year life, a 15% discount rate, no residual, $3k compliance, 3% hazard and 0.15 lost sales per owned GPU. The high case is $10 falling 8%/yr, 95% utilization, a 6-year life, 9%, a 15% residual and minimal frictions [Estimate].

![Figure 6. NPV to Nvidia per Vera Rubin GPU, by business model and case ($k).](../charts/06_npv_by_model_cases.png)

Take from Figure 6 that ownership models swing from far below the sale to far above it as the inputs move, while the sale and software bars never move: ownership turns a fixed payment into a leveraged bet on the rental market.

**Lifetime revenue and cash (base, undiscounted).**

| Base, $ per GPU | M1 | M2 | M3 | M4 | M4c |
|---|---|---|---|---|---|
| Lifetime revenue to Nvidia | 75,000 | 77,025 | 203,894 | 167,472 | 130,733 |
| Lifetime net cash (after capex, costs, residual) | 54,000 | 55,823 | 76,526 | 88,160 | 51,421 |
| NPV ÷ sale NPV ("value-capture multiple") | 1.00 | 1.03 | 0.89 | 0.98 | 0.51 |

Ownership more than doubles revenue per GPU (M4: 2.2× the sale price) and adds $34k of undiscounted cash. Most of that is payment for capital, time and risk [Estimate].

![Figure 5. Cumulative Nvidia net cash per Vera Rubin GPU, by business model (undiscounted, market-consistent base).](../charts/05_lifetime_cumulative_cash.png)

Take from Figure 5 that ownership is still about $33k in the hole after its first year of rent and passes the sale's $54k only in its fourth year, so its extra cash sits at the risky end of the GPU's life.

Figure 8 (Section 6) shows who captures the lifetime rental revenue of one Rubin GPU under a sale and under ownership with revenue share. Ownership raises Nvidia's share of about $208k of lifetime rental revenue from 36% to 61%, net of the server content it must buy, and leaves the host cloud with a negative margin of about $12k [Estimate].

**IRR, payback and return on capital: two bases.** Two bases give very different answers, and only one is right for the own-or-sell decision.

- **Cash-cost basis.** Measured on Nvidia's $66k cash outlay, ownership looks superb. The IRR is 57.7% for M3, 51.5% for M4 and 35.6% for M4c. Average after-tax return on invested capital (ROIC, operating profit after tax over net book value) is 31.3%, 48.5% and 17.7% [Estimate]. These figures ignore the $54k of gross margin Nvidia gives up by not selling. Nvidia's low cash cost is not an advantage: the margin forgone is the true cost [Inference].
- **Opportunity-cost basis.** Measured on the $120k actually given up (the forgone $75k sale plus the $45k of content bought), the IRR is 9.0% for M3, 11.5% for M4 and −1.0% for M4c. The payback against the sale is 3.9, 3.8 and never years respectively [Estimate]. This is the basis for the decision. At base, M4's 11.5% sits just below the 12% hurdle, which is why its incremental NPV is slightly negative.

**Residual value plays a small role.** The base residual is 5% of installed value ($6,000), received after five years. Moving it from 0% to 15% shifts M4's incremental NPV only from −$4.5k to +$5.2k [Estimate]. Its strategic role is larger than its NPV. Under the 19 November 2026 remote-access rule, Brazil, Indonesia, Malaysia, Singapore and Thailand need licences [Verified] ([Nvidia 10-Q, Q3 FY2027](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000101/nvda-20261025.htm)). Resale of retained systems may therefore be limited to compliant buyers, which argues for a low residual. On the other side, retaining title lets Nvidia decide when and where used GPUs re-enter the market [Inference].

### 5.5 Breakevens

**At base, ownership needs only small improvements to break even, but each one has to come with low frictions.** The table shows the value of each input at which incremental NPV equals zero, holding the others at their case values [Estimate].

| Breakeven input | M3 base | M4 base | M4c base | M4 favourable |
|---|---|---|---|---|
| Starting price, $ per GPU-hour (base $8.00) | 8.32 | 8.15 | 10.12 | 5.55 |
| Billable utilization (base 85%) | 88.4% | 85.8% | none ≤100% | 70.2% |
| Annual price decline (base 18%) | 15.7% | 17.2% | 7.5% | 28.8% |
| Discount rate (base 12%) | 9.0% | 11.5% | none ≥0% | 18.7% |
| Forgone sale price, $ (base 75,000) | 69,331 | 73,825 | 49,810 | 100,732 |
| Nvidia senior tranche, $ per GPU-hour (base 5.00) | — | 5.07 | — | 3.87 |
| Minimum economic life, years (base 5) | 7 | 6 | none | 4 |

Two points stand out [Inference]:

- **M4c cannot be rescued by utilization or a lower discount rate.** It needs a higher price path: a start of about $10 or declines of 7.5% a year or less. Even undiscounted, its lifetime cash ($51.4k) is below the sale's $54k.
- **The sale-price breakeven shows the under-pricing effect directly.** At favourable inputs ownership wins unless Nvidia could sell the GPU for more than about $101k. In other words, the favourable case's advantage is rent that a higher hardware price would also capture.

**Breakeven starting price by life and utilization (M4, base; other inputs at base)** [Estimate]:

| Life \ utilization | 65% | 75% | 85% | 95% |
|---|---|---|---|---|
| 3 years | $18.49 | $15.71 | $13.58 | $11.90 |
| 4 years | $15.72 | $13.07 | $10.59 | $8.08 |
| 5 years | $13.65 | $10.55 | $8.15 | $6.23 |
| 6 years | $11.92 | $9.08 | $7.00 | $5.73 |

Against reported Rubin reserved quotes of $6.15–12.11 per GPU-hour [Reported] ([enzu.com summary of GetDeploying](https://enzu.com/nvidia-vera-rubin.php)), ownership is comfortably in the money only for 6-year lives or utilization above 90% [Inference].

![Figure 9. What decides it: incremental NPV of owning (reported waterfall) vs selling one Rubin GPU ($k).](../charts/09_tornado_own_vs_sell.png)

Take from Figure 9 that utilization, the forgone sale price, the size of Nvidia's senior tranche and the rate of price decline dominate the answer. Each swings the result by $30–46k, more than any financing assumption.

The largest one-at-a-time swings for M4 at base are: utilization 65%/95% (−$31.8k/+$14.1k); forgone sale price $100k/$60k (−$27.4k/+$14.5k); tranche $4/$6 (−$18.4k/+$14.0k); price decline 30%/8% (−$22.4k/+$7.5k); starting price $6/$10 (−$16.2k/+$13.1k) [Estimate]. Nvidia's share above $8 has no effect at base, because the market price never exceeds $8 after year 1 [Estimate].

![Figure 10. Own (reported waterfall) minus sell: incremental NPV per Rubin GPU by utilization and price decline ($k), base vs favourable.](../charts/10_heatmap_util_x_decline.png)

Take from Figure 10 that at market-consistent inputs ownership wins only where utilization is at least 85% and prices fall no faster than 15% a year (18% at 90% utilization, 25% at 95%), while the favourable panel is blue in more than half the grid: the inputs, not the business model, produce the headline.

### 5.6 Why ownership is roughly a wash: the Miller–Upton logic

The base result follows from a standard theorem. Miller and Upton (1976) showed that in a competitive capital market, leasing an asset and buying it have the same value. By extension, a vendor is indifferent between selling an asset and renting it out: the sale price is the present value of the rents, net of operating costs, plus the residual [Inference]. Ownership then adds value only through frictions [Inference]:

1. **Cheaper capital than buyers.** Applying the same owner economics at each owner's cost of capital gives NPVs per GPU of +$1.1k at 8.5% (hyperscaler or Nvidia-grade funding), −$2.0k at 10% (investment-grade, contracted neocloud), −$7.8k at 13% (corporate neocloud) and −$14.6k at 17% (distressed neocloud) [Estimate] (`data/funding_cost_comparison.csv`, Figure 12). Every owner bears the same compliance cost and loss hazard. Nvidia's edge over a 13% neocloud is therefore about $9k per GPU, and about $3k against a contracted neocloud financed with investment-grade debt at about 10% [Estimate]. Against investment-grade structured debt the gap shrinks to 100–200bp. CoreWeave's $4.347B DDTL 4.5, entered on 11 December 2026, prices at about SOFR+300, roughly 7.4% [Verified] ([CoreWeave IR](https://investors.coreweave.com/news/news-details/2026/CoreWeave-Closes-4-3-Billion-Investment-Grade-Financing-Facility-Further-Capitalizing-on-the-Strength-of-its-Contracted-Customer-Demand/default.aspx)). Unsecured neocloud bonds, by contrast, yielded about 14.5–17.9% in October–November 2026 [Reported] ([TIKR](https://www.tikr.com/blog/coreweave-bonds-now-yield-over-17-lenders-are-pricing-a-neocloud-in-distress)). Owning instead of selling at the same 8.5% adds +$1.1k for Nvidia, identical by construction to the 8.5% buyer's NPV [Estimate]. The funding edge belongs to whoever holds the asset, and a buyer with cheap debt captures it too.
2. **Market power the sale price does not capture.** If buyers earn more than their cost of capital, Nvidia could raise prices rather than build a fleet [Inference].
3. **The durable-goods monopoly problem.** Coase (1972) and Bulow (1982) showed that a monopolist selling durable goods competes with its own installed base, and that leasing removes that competition. Keeping title stops used Rubin GPUs from undercutting Rubin Ultra and Feynman. The benefit is real but partial, because Nvidia would own only a subset [Inference]. Leasing-only strategies have drawn antitrust remedies before: United Shoe (1953) and IBM (1956 consent decree) were both required to offer machines for sale, not only to lease them [Reported].
4. **Better information.** Nvidia may know more than buyers about real utilization, useful life and residual values [Inference].
5. **Sales that are otherwise impossible.** Where export licensing blocks a sale, ownership competes with zero. At base, the per-GPU NPV of ownership is then +$48.1k (M3), +$52.8k (M4) and +$27.6k (M4c) [Estimate]. This is the situation the 10 December framework creates for regional clouds in licence-gated markets [Inference]. The caveat: in the low case even these are negative, at −$24.7k for M4 [Estimate].

### 5.7 Discount-rate dependence

**Most of the reported-terms advantage is the discount rate.** The sale is cash at shipment, so the rate only touches ownership [Estimate].

| Discount rate | 7% | 9% | 11% | 12% | 13% | 15% | 18% |
|---|---|---|---|---|---|---|---|
| M4 incremental, base ($k) | +11.5 | +6.1 | +1.1 | −1.2 | −3.5 | −7.8 | −13.8 |
| M4 incremental, favourable ($k) | +32.9 | +26.1 | +19.9 | +17.0 | +14.2 | +8.9 | +1.6 |
| M4c incremental, base ($k) | −17.7 | −21.4 | −24.8 | −26.4 | −27.9 | −30.9 | −35.0 |
| M3 incremental, base ($k) | +4.4 | +0.0 | −4.0 | −5.9 | −7.8 | −11.3 | −16.2 |

![Figure 19. Incremental NPV of owning vs selling, by discount rate applied to ownership cash flows.](../charts/19_discount_rate_curve.png)

Take from Figure 19 that at market-consistent inputs the sign flips at about 9% for own-and-operate and 11.5% for the reported waterfall, and M4c is negative at every rate. Moving the favourable case from 9% to 12% removes about $9k of its $26k advantage.

We use 12% because these flows carry GPU-price, utilization, counterparty and sovereign risk that a sale does not. Nvidia's weighted average cost of capital is roughly 12–13%, because its capital is almost entirely equity (cost of equity about 13%; debt about 1% of capital) [Estimate]; its 9% AA-issuer borrowing rate is used only in the favourable case. Neocloud unsecured debt traded at 14.5–17.9% [Reported]. Nvidia's cheap debt does not make the asset safe: in Modigliani–Miller terms the discount rate follows the asset's risk, not the owner's credit rating [Inference].

### 5.8 Monte Carlo

**When all inputs vary together, owning beats selling in about one draw in five.** We drew 20,000 combinations from triangular distributions:

- starting price $5.50–11 (mode $8);
- decline 5–40% (18%);
- utilization 55–97% (85%);
- residual 0–15% (5%);
- discount rate 9–15% (12%);
- life 4–6 years;
- sale price $60–100k;
- non-Nvidia content $34–50k;
- compliance $0.5–5k;
- loss hazard 0–5%;
- share above $8 of 30–70%.

A Gaussian copula links price to utilization (+0.5), price to decline (−0.4) and utilization to residual (+0.3). In a glut, prices and utilization fall together [Estimate].

| Model and setting | P(own > sell) | Mean ($k) | P5 ($k) | Median ($k) | P95 ($k) |
|---|---|---|---|---|---|
| M4, correlated, 9–15% | 20.8% | −21.5 | −63.9 | −21.7 | +21.7 |
| M4, independent inputs, 9–15% | 15.3% | −21.9 | −56.0 | −22.2 | +13.9 |
| M4, correlated, 7–12% | 27.9% | −16.4 | −61.1 | −16.6 | +29.6 |
| M4c, correlated, 9–15% | 9.4% | −42.8 | −91.8 | −44.2 | +10.7 |
| M3, correlated, 9–15% | 26.8% | −23.0 | −81.8 | −26.1 | +46.4 |

![Figure 11. Monte Carlo (20,000 draws): incremental NPV of owning (reported waterfall) vs selling a Rubin GPU.](../charts/11_monte_carlo.png)

Take from Figure 11 that the distribution is wide and centred well below zero, and that even the deterministic base (−$1.2k) sits near the 78th percentile of the correlated draws. The base case is not pessimistic [Estimate].

The median is far below the base because the plausible ranges are skewed against ownership: price declines can be much faster than 18%, utilization much lower than 85%, and compliance much costlier than $1.5k, but not symmetrically better [Inference]. M3 has the fattest tails in both directions because Nvidia takes the whole price risk without a host to absorb it [Inference].

### 5.9 Stress tests

**Every stress the red-team reviews proposed, applied one at a time to the base, pushes ownership further below the sale** [Estimate].

| Stress (incremental NPV vs sale, $k) | M3 | M4 | M4c |
|---|---|---|---|
| Market-consistent base | −5.9 | −1.2 | −26.4 |
| Reported-terms favourable case | +29.3 | +26.1 | +4.5 |
| Price falls 30%/yr (annual cadence: Rubin Ultra 2027, Feynman 2028) | −32.2 | −22.4 | −52.7 |
| 4-year economic life | −13.9 | −14.0 | −32.2 |
| Utilization 70% (no take-or-pay) | −31.8 | −24.2 | −47.7 |
| Compliance $3k per GPU-year | −11.5 | −6.8 | −32.0 |
| Loss hazard 5%/yr (seizure, licence loss, host default) | −14.2 | −11.3 | −33.3 |
| Channel defection: 0.25 lost sales per owned GPU | −19.4 | −14.7 | −39.9 |
| Residual 0% (export-restricted resale) | −9.2 | −4.5 | −29.6 |
| "$5 per die" reading ($10 per package) | −5.9 | +31.5 | −19.8 |
| Antitrust cap: senior tranche $3 | −5.9 | −39.3 | −45.0 |
| Combined moderate frictions (compliance $2k, hazard 3%, defection 0.25) | −25.4 | −21.7 | −45.2 |
| Combined moderate frictions + 30% decline | −50.1 | −41.4 | −69.9 |

![Figure 20. Stress tests: incremental NPV of owning vs selling one Rubin GPU ($k).](../charts/20_stress_cases.png)

Take from Figure 20 that the only clear ownership gains come from the favourable headline inputs and the per-die reading, and the per-die gain disappears once the host must break even.

The 30% decline stress reflects Nvidia's annual product cadence. Per unit of compute, prices fall roughly 38% per generation (AWS prices Rubin about 60% above B300 for about 2.6× the compute; Section 6.4) [Inference]. December 2026 data point the same way: Ornn's B200 settled price fell 12.2% in the 30 days to 13 December [Reported] ([beri.net](https://www.beri.net/article/gpu-rental-prices-december-2026-ornn-b200-h100-down-12-percent-silicon-data-list-prices-up-neocloud-reservation-repricing-checklist)). Against that, Nvidia said in November that rents were rising across generations [Reported] ([TrendForce](https://www.trendforce.com/news/2026-11-19/news-nvidia-highlights-rising-gpu-rental-rates-hopper-up-to-2x-b300-up-over-60/)). Each lost sale costs about $54k of gross profit, so defection of 0.25 GPUs per owned GPU costs about $13.5k per owned GPU [Estimate].

### 5.10 The host cloud's participation constraint

**The reported waterfall only works while prices stay high, because the host pays its costs out of its own tranche.** Hosting costs about $0.76 per billable hour, plus 10% of revenue for sales and operations. Under the reported terms the host therefore loses money whenever the market price is below about $6.40 per GPU-hour, or $6.96 if it needs a $0.50/hr margin [Estimate]. On the base path ($8.00 → $6.56 → $5.38 → $4.41 → $3.62), the price is below $6.96 from the second year and below $6.40 from the third [Estimate].

| Host cloud, $ per GPU (survival-adjusted) | Yr 1 | Yr 2 | Yr 3 | Yr 4 | Yr 5 | NPV at 13% |
|---|---|---|---|---|---|---|
| Base, reported waterfall (M4) | +10,654 | +1,042 | −6,685 | −8,648 | −7,997 | −4,288 |
| Base, host guaranteed costs + $0.50/hr (M4c) | +10,654 | +3,667 | +3,631 | +3,594 | +3,558 | +20,147 |
| Favourable, M4 | +12,197 | +5,514 | −1,749 | −7,922 | −8,977 | +4,432 |

![Figure 21. The host cloud's side of the deal: NPV per Rubin GPU hosted, at 13% ($k).](../charts/21_host_cloud_economics.png)

Take from Figure 21 that the host's NPV is negative under the reported terms at base (−$4.3k) and in the low case (−$16.5k). The arrangement is stable only if the terms flex or prices hold up.

A rational host facing years 3–5 of losses would exit, renegotiate or deprioritize Nvidia-owned capacity. Making the deal incentive-compatible lowers Nvidia's take path from a flat $5.00 to $5.00, $4.64, $3.58, $2.71 and $1.99 [Estimate]. That costs Nvidia about $25k of NPV per GPU at base, taking incremental NPV from −$1.2k to −$26.4k [Estimate]. Take-or-pay commitments would not remove the risk. They turn price risk into credit risk on a small, often non-US counterparty [Inference]. The reported option for Nvidia to lease idle capacity back would move utilization risk back to Nvidia [Inference]. The WSJ reported in August 2026 that Nvidia had paused some earlier revenue-sharing deals, which shows these terms can be renegotiated [Reported] ([The Star, citing WSJ](https://www.thestar.com.my/tech/tech-news/2026/08/28/nvidia-pauses-revenue-sharing-deals-with-ai-cloud-companies-wsj-reports)).

### 5.11 After-tax view

Taxes do not change the ranking [Estimate]. The rough after-tax increment uses a 15% rate: the sale's gross profit is taxed at shipment, and ownership income is taxed after straight-line depreciation of the $66k outlay to the residual. On that basis it is:

- base: −$7.6k (M3), −$3.6k (M4) and −$25.0k (M4c);
- favourable: +$22.8k, +$20.1k and +$1.7k.

Two effects are not modelled. Ownership defers tax on Nvidia's manufacturing margin, which helps it a little. Foreign-located assets would be depreciated on slower straight-line schedules and foreign rental income could attract withholding, which hurts it [Inference].

### 5.12 Per-package or per-die?

Nobody has said whether the reported "$5 per GPU-hour" refers to a Rubin package (72 per NVL72 rack) or a die (two per package). We use packages, consistent with Nvidia's "Vera Rubin NVL72" naming. That is most likely, but not confirmed [Inference]. The difference is a factor of two. On a per-die reading Nvidia would take $10 per package-hour, more than the $8.00 starting market price. The host would get nothing, which makes the reading implausible as a stable contract [Inference]. Taken literally, it lifts M4's incremental NPV to +$31.5k. Once the host must break even (M4c), the result falls to −$19.8k [Estimate]. Any final terms should be read first for this unit.

### 5.13 Summary

> **Ownership beats selling when…** (thresholds [Estimate]; conditions [Inference])
> - **the sale is not allowed** (licence-gated markets): ownership then competes with zero and is worth +$27.6k (M4c) to +$52.8k (M4) per GPU at base;
> - **rents hold up**: a starting price of at least $8.15 at an 18% decline, or declines of 17% a year or less at $8.00 (M4). If the host must break even, about $10.12, or declines of 7.5% a year or less;
> - **utilization stays at or above about 86% billable** (M4; 88% for own-and-operate), ideally under take-or-pay from creditworthy hosts;
> - **GPUs earn for 6 years or more** (M4; 7 for own-and-operate): at 6 years and 85% utilization the breakeven start price falls to $7.00;
> - **the risk-adjusted discount rate on rents is 11.5% or less** (M4; 9.0% for own-and-operate), for example because contracts are long, senior and with strong counterparties;
> - **Nvidia under-prices the hardware**: at base, ownership wins if the GPU could otherwise sell for less than about $73.8k (M4);
> - **frictions stay low**: compliance at or below about $1.5k per GPU-year, loss hazard at or below about 1%, no customer defection, and a host willing to accept losses late in the GPU's life;
> - **Nvidia's capital is materially cheaper than buyers'**: worth ~$9k per GPU against a 13% neocloud, but only about $3k against a contracted neocloud on investment-grade debt at about 10%.
>
> **Selling wins when…** (thresholds [Estimate]; conditions [Inference])
> - **Nvidia is supply-constrained** and could sell the unit anyway: owning then costs the forgone $75k plus $45k of content at shipment;
> - **the host must earn a living**: M4c is −$26.4k at base and negative at every discount rate;
> - **rental prices fall with the annual cadence**: a 30% decline gives −$22.4k (M4);
> - **utilization or life disappoint**: 70% utilization gives −$24.2k; a 4-year life gives −$14.0k;
> - **frictions accumulate**: moderate compliance, hazard and defection together give −$21.7k, or −$41.4k with a 30% decline;
> - **customers retaliate**: 0.25 lost sales per owned GPU gives −$14.7k;
> - **regulators cap the senior tranche**: at $3 the result is −$39.3k;
> - **rents are discounted for their risk** at 13% or more: M4 is −$3.5k at 13% and −$7.8k at 15%.

Sources for this section: `models/unit_economics.py`, `models/sensitivity.py`, `data/unit_economics_results.json`, `data/sensitivity_*.csv`, `data/funding_cost_comparison.csv`, `work/model_results_digest.md`, `work/calc-verify-unit.md`, `work/redteam-econ.md`, `work/ws-valuecapture.md`, `work/verify-valuecapture.md`.
