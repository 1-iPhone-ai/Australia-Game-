## 9. Adversarial analysis: where the ownership thesis fails

**Conclusion first.** Of the nine bear arguments we tested, seven hold (antitrust as a tail risk), one holds in part and one is weak (Table 9.1) [Inference]. Financing cost holds only in part: Nvidia's funding is cheap, but that buys little against well-funded buyers. The weak argument is that Nvidia "cannot fund" ownership; at current scale it can. The thesis survives where a sale is not allowed and where regional clouds cannot fund the hardware themselves. There ownership competes with no sale, and Nvidia's control over the deployed base increases [Inference].

Model figures are hypothetical version-2 outputs per Vera Rubin GPU package (`models/unit_economics.py`, `models/sensitivity.py`, `models/scenarios.py`). "Incremental NPV" is the net present value (today's value of future cash flows at a risk-adjusted discount rate) of owning minus selling. M3 is own-and-operate, M4 the reported revenue-share waterfall, M4c the same waterfall with the host cloud kept whole (Section 5.1). Stresses are applied one at a time to the market-consistent base; Figure 20 in Section 5.9 shows them together.

**Table 9.1. Bear arguments: our quantification and verdict**

| Bear argument | Our quantification (v2) | Verdict |
|---|---|---|
| Capital efficiency | Base scenario: cumulative FCF −$183B over 2027–32; 2040 ROIC 155% vs 299% sell-only | Holds |
| Depreciation and obsolescence | 4-year life: M4 −$14.0k per GPU; M4 needs at least 6 years to break even | Holds |
| Declining compute prices | 30%/yr decline: M4 −$22.4k; breakeven decline 17.2%/yr against an 18% base | Holds (timing uncertain) |
| Host-cloud participation | Host NPV under reported terms −$4.3k; keeping the host whole moves Nvidia to −$26.4k | Holds |
| Customer conflict | 0.25 lost sales per owned GPU: M4 −$14.7k; breakeven 0.48 even in the favourable case | Holds |
| Financing costs | Funding edge ~$9k per GPU vs a 13% neocloud, ~$3k vs a contracted 10% borrower, ~0 vs hyperscalers | Partly holds |
| Regulation as primary motive | Licence-gated sales only: base scenario +$101B; at 75% displacement −$263B | Holds |
| Antitrust | $3 senior-tranche cap: M4 −$39.3k, M4c −$45.0k | Holds (tail risk) |
| "Nvidia cannot fund it" | Base fleet capex $18–60B a year over 2027–30, against FCF of $330–533B | Weak |

Sources: `data/sensitivity_stress_cases.csv`, `data/funding_cost_comparison.csv`, `data/forecast_base*.csv` [Estimate].

### 9.1 Capital efficiency

**The argument holds: ownership turns an asset-light, 45%-FCF-margin company into a capital-intensive hybrid, and the extra capital earns about its cost of capital.**

*Argument.* Selling converts a GPU into $54k of gross profit at shipment; owning ties up capital for five years and dilutes returns.

*Evidence.* In FY2026 Nvidia spent $6.0B on capex (2.8% of revenue), generated $96.7B of free cash flow (FCF, a 44.8% margin) and held $10.4B of property and equipment [Verified] ([FY2026 10-K](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000021/nvda-20260125.htm)). Capital intensity is already rising without any fleet. Total assets grew from $206.8B to $372.2B between January and October 2026, and 9M FY2027 FCF of $113.7B was only 62% of net income of $183.3B [Verified] ([Q3 FY2027 10-Q](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000101/nvda-20261025.htm)).

*Quantification.* Per GPU, owning costs $66k of cash ($21k of Nvidia's own cost plus $45k of third-party server content) and forgoes a $75k sale [Estimate]. At 357k–439k GPUs per gigawatt (GW), that is $24–29B of Nvidia capex per GW [Estimate]. In the base scenario's 2030, capex is 6.7% of revenue (1.5% selling only), the FCF margin 46.0% (49.9%) and ROIC, return on invested capital, 265% (377%) [Estimate]. By 2040 ROIC is 155% (299%) and fleet net book value $332B. Cumulative FCF is $183B lower over 2027–32 and $406B lower over 2027–40 (Figure 15) [Speculative].

*Verdict: holds.* Dilution would not matter if the extra capital beat its risk-adjusted cost. At market-consistent prices it does not: M4 earns an opportunity-cost IRR (internal rate of return) of 11.5% against a 12% hurdle [Estimate].

### 9.2 Depreciation and obsolescence

**The argument holds: Nvidia's own one-year cadence shortens the life of every GPU it owns, and ownership needs six or more earning years to break even.**

*Argument.* The owner of a fast-improving asset carries its obsolescence. When the owner also sets the product cadence, each launch writes down its own fleet (the IBM/Itel conflict, Section 7.4).

*Evidence.* Rubin Ultra is expected in the second half of 2027 and Feynman in 2028 [Reported] ([Q3 FY2027 release](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000088/q3fy27pr.htm)). Amazon cut some server lives from six to five years in 2025, citing the pace of technology, adding $1.4B of depreciation [Verified] ([Amazon 10-K 2025](https://www.sec.gov/Archives/edgar/data/1018724/000101872426000004/amzn-20251231.htm)).

*Quantification.* A four-year life moves M4 from −$1.2k to −$14.0k per GPU, and M4c from −$26.4k to −$32.2k. A zero residual value (end-of-life resale price), plausible under export-restricted resale, takes M4 to −$4.5k [Estimate]. M4 breaks even only with a life of six years or more; at six years the breakeven starting price falls to $7.00 [Estimate].

*Verdict: holds.* About 62% of a six-year rental stream arrives in years 1–3 when prices fall 15% a year [Estimate], the years a sale captures at once.

### 9.3 Declining compute prices

**The argument holds, but its timing is uncertain: the base price path is already close to the breakeven, and the cadence points to steeper declines.**

*Argument.* If GPU-hour prices fall faster than assumed, rental income shrinks while the capital is sunk.

*Evidence.* Price per unit of compute falls roughly 38% per generation (AWS Rubin vs B300 pricing; Section 6.4) [Inference]. Ornn's B200 settled price fell 12.2% in the 30 days to 13 December 2026 [Reported] ([beri.net](https://www.beri.net/article/gpu-rental-prices-december-2026-ornn-b200-h100-down-12-percent-silicon-data-list-prices-up-neocloud-reservation-repricing-checklist)). One executive reported multi-year contract rents down 30–40% within weeks; that report is unconfirmed [Reported] ([FourWeekMBA](https://fourweekmba.com/ai-nvidia-chip-rents-fell-30-40-in-weeks-one-executive-says/)). Against this, Nvidia said in November that rents were rising across generations, with Hopper re-contracted at up to twice its original price [Reported] ([TrendForce](https://www.trendforce.com/news/2026-11-19/news-nvidia-highlights-rising-gpu-rental-rates-hopper-up-to-2x-b300-up-over-60/)).

*Quantification.* The base path runs $8.00, $6.56, $5.38, $4.41 and $3.62 per GPU-hour. M4 breaks even at a 17.2% annual decline, so the 18% base is already just past the line [Estimate]. A cadence-consistent 30% annual decline takes M4 to −$22.4k and M4c to −$52.7k. The starting price must be at least $8.15 for M4, or about $10.12 for M4c [Estimate].

*Verdict: holds, timing uncertain.* The annual cadence implies 25–30% annual declines once supply catches up [Inference]; persistent scarcity would delay this.

### 9.4 Host-cloud participation

**The argument holds, and it is the weakness most commentary has missed: the reported $5 senior tranche cannot last a GPU's whole life unless prices stay high.**

*Argument.* The $5 is senior on revenue, not on cash. The host pays hosting, power and operations from its own tranche, so when prices fall it loses money first, then exits or renegotiates.

*Evidence.* The terms are preliminary [Reported] ([TheFly, citing Bloomberg](https://www.tipranks.com/news/the-fly/nvidia-proposes-revenue-share-model-to-cloud-providers-bloomberg-says-thefly-news)), and Nvidia paused some deals under its earlier revenue-share programme within about eight weeks [Reported] ([The Star, citing WSJ](https://www.thestar.com.my/tech/tech-news/2026/08/28/nvidia-pauses-revenue-sharing-deals-with-ai-cloud-companies-wsj-reports)).

*Quantification.* Hosting costs about $0.76 per billable hour, plus 10% of revenue for sales and operations. Under the reported terms the host therefore loses money below about $6.40 per GPU-hour, or $6.96 if it needs a $0.50 margin [Estimate]. On the base path the price is below $6.96 from year 2 and below $6.40 from year 3. The host's survival-adjusted NPV at 13% is −$4.3k per GPU under the reported terms, and −$16.5k in the low case [Estimate]. Keeping the host whole (M4c) lowers Nvidia's incremental NPV from −$1.2k to −$26.4k at base, and from +$26.1k to +$4.5k in the favourable case (Figure 21, Section 5.10). In the correlated Monte Carlo, ownership beats selling in 9.4% of draws under M4c against 20.8% under M4 [Estimate].

*Verdict: holds.* Take-or-pay would only turn price risk into credit risk on small, often non-US hosts [Inference].

### 9.5 Customer conflict

**The argument holds: ownership does not need mass defection to fail. At base, any lost sale makes it worse.**

*Argument.* An owning Nvidia competes with the neoclouds, OEMs and hyperscalers that buy from it, giving them a reason to steer demand to AMD, TPU or Trainium.

*Evidence.* Hyperscalers bought $60.1B (56%) of Q3 FY2027 Data Center revenue [Verified] ([CFO commentary](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000088/q3fy27cfocommentary.htm)). Each already sells or plans to sell its own silicon. Google sells TPU systems with repurchase options [Verified] ([Alphabet 10-Q](https://www.sec.gov/Archives/edgar/data/1652044/000165204426000084/goog-20260930.htm)), and Amazon plans external Trainium sales from late 2027 [Reported] ([TechTimes](https://www.techtimes.com/articles/329735/20261030/amazon-commits-selling-trainium-chips-outside-aws-late-2027-target-set.htm)). AMD's Data Center revenue was $8.5B in its September 2026 quarter, up 97% [Verified] ([AMD release](https://www.sec.gov/Archives/edgar/data/2488/000000248826000188/q32026991.htm)). Market reactions are weaker evidence: Dell's 8.85% fall on 11 December was confounded by its PC outlook, and the Jefferies "12% of FY2028 revenue at risk" refers to Nscale's project pause, not Nvidia ownership [Reported] ([Seeking Alpha](https://seekingalpha.com/news/4681740-dell-falls-nearly-8-amid-nvidias-supply-shift-weakened-pc-market-outlook)).

*Quantification.* Each lost sale costs about $54k of gross profit. In the favourable case, ownership stops adding value at 0.48 lost GPUs per owned GPU (the 0.565 in earlier work is a version-1 figure) [Estimate]. At base, 0.25 lost GPUs moves M4 from −$1.2k to −$14.7k [Estimate]. At company level, a one-point fall in hardware gross margin on 2030 base-scenario hardware revenue of $1,077B costs about $10.8B of operating profit. Ownership's own effect on 2030 operating profit is already −$5.3B [Estimate].

*Verdict: holds.* One mitigant: in the five licence-required countries AMD Instinct faces the same licensing [Inference].

### 9.6 Financing costs

**The argument partly holds: Nvidia's capital is cheap, but its advantage matters only against expensively funded buyers. The real error is discounting risky rents at Nvidia's corporate rate.**

*Argument.* A fleet's cash flows are risky and country-exposed; the relevant cost of capital is the asset's, not Nvidia's.

*Evidence.* S&P placed Nvidia's AA rating on CreditWatch Negative on 25 November 2026 [Verified] ([Yahoo Finance](https://finance.yahoo.com/markets/stocks/articles/p-puts-nvidia-creditwatch-over-192625970.html)). Its five-year CDS spread rose from about 39bp at end-2025 to about 146–147bp [Reported] ([Crypto Briefing](https://cryptobriefing.com/nvidia-credit-default-swaps-sp-rating-watch/)). CoreWeave's unsecured 2031 notes yielded 17.91% on 25 November [Reported] ([mlq.ai/Reuters](https://mlq.ai/news/coreweaves-2031-bonds-yield-179-as-its-shares-fall-10-in-the-ai-sell-off/)). Its contract-backed DDTL 4.5 facility of $4.347B priced at about SOFR+300bp, roughly 7.4% [Verified] ([CoreWeave Ex. 99.1](https://www.sec.gov/Archives/edgar/data/1769628/000176962826000496/ex991ddtl45.htm)).

*Quantification.* Giving every owner the same economics (including compliance and hazard) at its own cost of capital, the NPV per GPU is +$1.1k at 8.5% (Nvidia or a hyperscaler), −$2.0k at 10% (a contracted investment-grade neocloud), −$7.8k at 13% and −$14.6k at 17% [Estimate]. Nvidia's edge is therefore about $9k per GPU against a 13% neocloud, about $3k against a contracted borrower, and zero against a hyperscaler. We regard $7–10k as the defensible range against typical neoclouds [Estimate]. The discount rate decides the result: M4 at base turns positive only below about 11.5%. Moving the favourable case from 9% to 12% cuts its advantage from $26.1k to $17.0k. M4c is negative at every rate down to 7% (Figure 19, Section 5.7) [Estimate].

*Verdict: partly holds.* A related problem is correlation: the fleet's value moves with the same factor as Nvidia's sales, its $118.0B of maximum guarantees (about $13B plausibly effective today) and its ~$65.5B of non-marketable equity (amounts [Verified]; the effective share [Inference]) ([Q3 FY2027 10-Q](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000101/nvda-20261025.htm)). Lucent and Nortel ended up reserving about 66–70% of their funded vendor-finance exposure (Section 4.9) [Verified]. These are reserve balances, not single-year P&L charges: Lucent held $2.1B of reserves against $3.0B drawn at September 2001, while its separate FY2001 P&L provision of $2.25B also covered trade-receivable bad debt; Nortel's $887M was a cumulative provision balance against about $1.35B drawn.

**The weak version: "Nvidia cannot fund it."** Base-scenario fleet capex rises from $18B in 2027 to $60B in 2030, against FCF of $330B and $533B [Estimate]. Funding becomes binding only in the accelerated case, which needs $1,063B of fleet capex in 2040 and a $2.8T fleet [Speculative].

### 9.7 Regulation as primary motivation

**The argument holds: title retention appears only where regulation makes it the condition of supply. Paradoxically, regulation is also the only reason ownership creates value.**

*Argument.* If ownership is mainly a compliance device, it is not a strategic shift and may not outlast the rules behind it.

*Evidence.* Huang announced the framework in prepared remarks to the House Intelligence Committee on 10 December 2026, framing it as anti-diversion [Verified] ([Tom's Hardware](https://www.tomshardware.com/tech-industry/big-tech/nvidia-to-tackle-chip-smuggling-by-leasing-advanced-ai-chips-to-regional-cloud-providers-rather-than-selling-them-end-to-end-compliance-business-model-means-nvidia-will-retain-ownership-of-chips-for-entire-useful-lifespan-starting-with-vera-rubin)). It followed Huang's November resignation and reinstatement, the 19 November BIS remote-access rule for Brazil, Indonesia, Malaysia, Singapore and Thailand, and a late 10-Q disclosing material weaknesses [Verified] ([Q3 FY2027 10-Q](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000101/nvda-20261025.htm)). Customers headquartered in those five countries were less than 1% of revenue [Verified]. StoneX estimates that about $31B a year, about 4.2% of FY2028 revenue, could shift to rentals [Reported] ([Stocktwits/StoneX](https://stocktwits.com/news-articles/markets/equity/nvidia-faces-31-b-revenue-shift-under-vera-rubin-rental-plan-stone-x-says-as-it-cuts-price-target/cN58XY6R9yF)). Given a free choice, Nvidia has avoided carrying capacity: DGX Cloud was scaled back to internal use [Reported] ([Tom's Hardware](https://www.tomshardware.com/tech-industry/nvidia-steps-back-from-dgx-cloud)). Against this, the July 2026 AI Compute Partnership predates the scandal and shows commercial interest [Verified] ([Nvidia blog](https://blogs.nvidia.com/blog/nvidia-unlocks-ai-compute-at-scale/)). Commerce Secretary Lutnick said on 17 December that a chip location-verification rule was coming "within weeks" [Reported] ([WHTC/Reuters](https://whtc.com/2026/12/17/lutnick-says-chip-tracking-requirement-in-the-works/)).

*Quantification.* The base scenario is worth −$263B at 12% when 75% of retained units displace sales Nvidia would otherwise make, and +$101B when they serve only licence-gated demand [Speculative]. Per GPU, ownership against no sale is worth +$27.6k (M4c) to +$52.8k (M4) [Estimate].

*Verdict: holds.* If location verification makes sales compliant again, ownership may prove a temporary compliance bridge [Inference].

### 9.8 Antitrust

**The argument holds as a tail risk, and the risk grows as the model spreads beyond what export control requires.**

*Argument.* A supplier with about 79–80% of AI-accelerator revenue [Inference] holding title, a first-dollar claim that acts as a soft price floor, and allocation control invites tying, discrimination and foreclosure theories.

*Evidence.* China's SAMR found preliminarily in September 2025 that Nvidia's compliance with US export controls "discriminated unfairly" against Chinese customers [Verified] ([Nvidia 10-Q](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000101/nvda-20261025.htm)). The August 2026 pause was reportedly driven partly by internal antitrust warnings [Reported] ([WSJ via US News](https://money.usnews.com/investing/news/articles/2026-08-27/nvidia-pauses-revenue-sharing-deals-with-ai-cloud-companies-wsj-reports)). The historical remedy for dominant lease-only vendors, United Shoe (1953) and IBM (1956), was "must also offer to sell" [Reported].

*Quantification.* A forced cap of $3 on the senior tranche takes M4 to −$39.3k and M4c to −$45.0k per GPU [Estimate]. A must-sell remedy would make ownership optional and remove the price floor [Inference].

*Verdict: holds as a tail risk.* The US national-security rationale weakens a US challenge but does not bind authorities in Brazil, Indonesia, Malaysia, Singapore, the EU, Korea or China [Inference].

### 9.9 Where ownership succeeds and where it fails

**Table 9.2. Conditions for success and failure**

| Ownership succeeds where… | Ownership fails where… |
|---|---|
| A sale is not licensable, so ownership competes with zero: +$27.6k to +$52.8k per GPU [Estimate] | Nvidia could have sold the GPU anyway (supply-constrained): base M4 −$1.2k, M4c −$26.4k [Estimate] |
| The buyer funds at 13–17%: Nvidia's edge is ~$9k, up to ~$16k vs distressed borrowers [Estimate] | The buyer is a hyperscaler or a contracted investment-grade borrower: edge $0–3k [Estimate] |
| Rents hold: start ≥$8.15 and decline ≤17%/yr (M4) [Estimate] | Cadence drives 25–30% annual declines: M4 −$22.4k at 30% [Estimate] |
| GPUs earn for 6+ years at ≥86% billable utilization [Estimate] | Life is 4 years or utilization 70%: M4 −$14.0k / −$24.2k [Estimate] |
| Title stops used GPUs undercutting the next generation (Coase) [Inference] | The host must be kept whole: −$26.4k [Estimate] |
| Scale stays small enough for the balance sheet (base fleet NBV $95B in 2030) [Speculative] | Ownership scales into a price bust: overreach stress −$2.73T at 12% [Speculative] |
| Regulators want vendor control (anti-diversion) [Inference] | Competition authorities impose must-sell or tranche caps: M4 −$39.3k [Estimate] |

### 9.10 The counter-case: the moat strengthens in the capital-poor regional segment

**The strongest pro-ownership case is about control, not economics, and it is strongest exactly where the policy applies.** Regional clouds in licence-gated markets cannot easily buy Vera Rubin, and when they can, they fund it at junk-bond rates [Inference]. For them, Nvidia ownership:

- **opens a closed market**, the only case in which the base scenario turns positive (+$101B) [Speculative];
- **replaces expensive capital**: against buyers funding at 13–17%, Nvidia's edge is about $9k per GPU, up to ~$16k [Estimate];
- **creates a compliance moat**: an Nvidia-owned, monitored fleet is the easiest route to a BIS licence, and rivals selling outright lose out if Commerce treats vendor control as a de facto licence condition [Inference];
- **adds price and data control**: the senior tranche discourages pricing below ~$5, and fleet telemetry informs pricing and the roadmap [Inference];
- **turns hosts into operators of Nvidia's fleet**, not buyers free to switch vendor at each refresh [Inference].

These gains are bought with channel goodwill and antitrust exposure, and they do not extend to hyperscalers or well-funded neoclouds [Inference]. Elsewhere, ownership is a capital-allocation choice that earns about its cost of capital.

### 9.11 Invalidation triggers

**Table 9.3. Signals that would change our verdict**

| Signal | Threshold | Where to observe | What it would mean |
|---|---|---|---|
| Extension beyond export-controlled markets | Ownership deal with a US or allied neocloud, or title kept on hyperscaler systems | Announcements; 10-Q commitments note | Strategic shift; accelerated scenario becomes live |
| Retained share | ≥10% of data-centre system shipments | Capex; property and equipment | Structural threshold crossed |
| Recurring revenue | Rental plus revenue share ≥10–15% of revenue for ≥3 years (early signal: ≥5% for two quarters) | Revenue disaggregation | Structural transformation |
| Disclosure | Separate rental revenue line or lessor accounting policy | FY2027 10-K (due early 2027) | Ownership becoming material |
| Location-verification rule | Sold chips can comply; Nvidia offers purchase | BIS rulemaking | Ownership was a compliance bridge |
| Host terms | Senior tranche below ~$5.07 (M4 base breakeven) or floating | Final terms; partners | Value falls toward M4c (−$26.4k) |
| GPU-hour prices | Rubin contract rates <$6.40 for over a quarter, or <$5; predecessors −30% within 6 months of Rubin Ultra | Ornn, SemiAnalysis | Hosts lose money; 30% decline stress becomes base |
| Antitrust | Formal case (DOJ/FTC, EU, French FCA, KFTC, CADE, KPPU) on ownership or allocation terms; SAMR final decision | Regulators; 10-Q | Must-sell or tranche cap: M4 −$39.3k |
| Channel defection | ACIE growth below hyperscale for ≥2 quarters; regional clouds adopt AMD/TPU citing terms; DC gross margin −2pt | CFO commentary | Defection penalty is live |
| Funding edge | Neocloud unsecured yields below ~10% (from 14.5–17.9%) | Bond markets | Nvidia's financing advantage fades |
| Stranded assets | Seizure, licence revocation or forced shutdown of Nvidia-owned systems | 8-K; press | Hazard above 1% base; at 5%, M4 −$11.3k |

An upgrade to "structural transformation" needs the first four signals together; a compliant-sales rule, renegotiated host terms or prices below $5 would each point the other way [Inference].

Sources for this section: `work/redteam-econ.md`, `work/redteam-strategic.md`, `work/model_results_digest.md`, `work/verify-competition.md`, `work/verify-ownership.md`.
