# Workstream: Long-term strategic forecasting and historical analogs (2027–2040)

*Prepared 2026-12-18. Owner: long-term forecasting and analogs workstream. Fiscal-year convention: Nvidia FY ends late January (FY2027 = Feb 2026 to Jan 2027; FY2027 Q3 ended 25 Oct 2026). Hyperscaler figures use each company's own fiscal year unless marked CY.*

**Evidence labels used throughout**

| Label | Meaning |
|---|---|
| **[V] verified_fact** | Primary source (SEC filing, company release) read in this session, or at least two independent credible outlets agree |
| **[R] reported** | A single credible outlet, an anonymous-source report, or secondary coverage of a primary document I could not open |
| **[I] inference** | My analytical conclusion from facts (calculations included) |
| **[S] speculation** | Forward-looking or hypothetical |
| **[B] background** | Historical fact from established literature that I could **not** re-verify in this session (no live source; see the method note). Treat as `reported`, low-to-medium confidence, until checked |

**Method note and constraints (read first).**
- Primary documents were pulled directly from SEC EDGAR Archives with `curl`. That includes 10-Ks for Amazon, Alphabet, Meta, Microsoft, CoreWeave, Caterpillar, American Tower and Adobe; GE's 2007 annual report and April 2015 8-K; the AerCap 2021 6-K and 2025 20-F; Lucent's FY2001 and Nortel's 2001 10-Ks; Boeing Capital's 2002 10-K; Xerox's 2001 10-K; Arm's FY2026 20-F; and Nvidia's Q3 FY27 8-K exhibits.
- **WebFetch was unavailable.** Non-SEC hosts fail DNS resolution in this sandbox, so news, consultant and transcript pages could only be read through **search-result summaries**. Figures from them are labelled `[R]` unless two independent outlets agree.
- **The shared WebSearch budget ran out partway through this workstream.** As a result:
  - pre-EDGAR history (IBM's leasing era, the Xerox 914 and Rolls-Royce TotalCare) is labelled `[B]` and is listed in the open questions for verification;
  - no URLs were invented.
- Other workstreams in this project cover adjacent material, so I cross-reference rather than duplicate: unit economics in `ws-valuecapture.md`, financing in `ws-financing.md`, the ownership plan in `ws-ownership.md`, and the SEC dataset in `ws-history.md`.

---

## 0. Executive summary (decision-relevant)

1. **The near-term demand curve is steeper than almost anyone forecast 12 months ago.**
   - Nvidia's demand claims went from **~$500B of Blackwell+Rubin through CY2026** (Oct 2025) to **≥$1T through CY2027** (Mar 2026).
   - Guidance followed. FY2027 revenue is tracking about **$424B** (Q1–Q3 actual $293.7B plus the Q4 guide of $130B ±3%) [V/I].
   - FY2028 growth guidance was raised to **~75%** (Nov 2026), from ~70% in Aug 2026 [V, multiple outlets]. That implies about **$741B** in FY2028 [I].
2. **Hyperscaler capex roughly doubled in 2025 and is roughly doubling again in 2026.**
   - From 10-K cash flow statements, the Big-4 spent about **$229B (CY2024) → ~$386B (CY2025)** [V/I].
   - Their 2026 guidance sums to **$720–745B** (Amazon ~$220B; Alphabet $195–205B; Meta $135–145B; Microsoft ~$170–175B) [R].
   - All four signalled **higher 2027 spend** without giving numbers. Goldman's Sept 2026 note puts hyperscaler capex at about **$1.2T in 2027 and $1.4T in 2028** [R].
   - Nvidia Data Center revenue equals about **50–55% of Big-4 capex** (FY2026 DC $193.7B vs CY2025 capex ~$386B; est. FY2027 DC ~$393B vs 2026 guidance) [I].
3. **Nvidia's 2030 claim is about twice the independent forecasts.**
   - Nvidia (Kress, Aug 2025; Huang, reaffirmed Sep 2026) says annual AI-infrastructure spend reaches **$3–4T by 2030** [V/R].
   - The independent forecasts land at **~$1.5–1.65T per year around 2031**: Bain 2026 ~$1.5T per year by 2031; Goldman $1.64T total AI capex in 2031 [R]. McKinsey's (Apr 2025) **$5.2T cumulative AI data-center capex through 2030** in its base case is also consistent with low-trillions per year, not $3–4T [R].
   - Sell-side consensus puts Nvidia revenue at **~$1.1T in FY2030** (only 8 analysts) and **~$1.0–1.23T in FY2031** [R]. On Goldman's 2031 base that would be **~73%** of all AI capex, versus **30–40%** of Nvidia's own $3–4T [I]. Either the consensus is too high, or the spend number is nearer Nvidia's than the consultants'.
4. **History is unkind to vendors that finance or own their customers' assets at a cyclical peak.**
   - **Lucent** had $8.1B of customer-financing commitments in Sep 2000. It took **$2.2B of provisions** in FY2001, about 27% of the prior-year commitments, and revenue fell **26%** [V].
   - **Nortel's** revenue fell **37%** and its gross margin fell from **46% to 19%** in 2001 [V].
   - **GE Capital** reached $646B of assets at **8.1:1 debt/equity** in 2007 and generated about **46% of GE's earnings**. In 2015 GE exited ~$200B of it with a **~$16B after-tax charge** [V].
   - **Boeing Capital's** portfolio doubled from 2000 to 2002 into the airline downturn, with $1.37B of impaired receivables concentrated in United [V].
5. **History is kind to owner-operators of productive infrastructure when four conditions hold:**
   - long-lived, fungible assets with liquid secondary markets (AerCap: aircraft depreciated over **25 years to a 15% residual**) [V];
   - contracted, escalating revenue (American Tower: **>$54B** of non-cancellable revenue ≈ **5.1×** annual revenue; ~3% escalators; ~2% churn) [V];
   - the owner controls utilisation through its own demand engine (AWS: **35–37%** operating margin; **~22–30%** pre-tax return on segment assets) [V/I];
   - low leverage relative to residual risk.

   **Caterpillar Financial** earns only about **2.5% pre-tax on assets**. Its job is to sell machines, not to be a profit centre [V/I].
6. **Annual product cadence is the central obstacle for an owned GPU fleet.**
   - The roadmap is Blackwell (2024–25) → Blackwell Ultra (H2 2025) → Vera Rubin (shipping Q3 FY27, i.e. Aug–Oct 2026) [V] → Rubin Ultra/Kyber (H2 2027) [R] → Feynman (2028) [R].
   - Each new generation re-prices the GPU-hour of every older one.
   - Depreciation policies across the industry cluster at **5–6 years** [V]. Amazon *shortened* a subset of servers from 6 to 5 years in 2025, explicitly citing the pace of AI technology [V].
   - With price decay of 20–30% a year, **66–75%** of a 6-year rental stream arrives in years 1–3 [I]. Economic value is front-loaded, and the residual is small and depends on the owner's own next launch.
7. **The owner-vendor conflict of interest is real, and IBM is the cautionary precedent.** As owner, Nvidia would profit from slower obsolescence of its fleet; as seller, from faster upgrades. IBM's rental era and the 1970s collapse of third-party mainframe lessors (Itel) when IBM launched new price/performance generations are the closest precedent [B].
8. **Bottom line for 2027–2040 [I/S].** The evidence supports ownership/revenue-share as a **niche-to-meaningful complement** to sales, roughly a **5–15% retained share** of Data Center output by about 2030 in a base case, concentrated where export control, financing gaps or sovereign demand make it necessary. It does not support a wholesale "chips go SaaS" conversion, for two reasons: the fleet's 5–6-year life and annual cadence cap the multiple of lifetime rent over sale price, and the balance-sheet and cyclical risk replicates GE Capital/Lucent exposures at the peak of a capex supercycle.

---

## 1. Long-term AI infrastructure demand: the evidence base

### 1.1 Nvidia's own demand and visibility claims (chronological)

| Date | Speaker / venue | Claim | Scope / caveat | Source | Label |
|---|---|---|---|---|---|
| 22 Mar 2022 | Investor Day | ~$1T long-term TAM, including $150B AI Enterprise software | Pre-ChatGPT framing | [The Register](https://www.theregister.com/2022/03/25/nvidia_trillion_dollar_revenue/) (via `ws-bizmodel.md`) | [R] |
| 27 Aug 2025 | Q2 FY26 call (Kress; Huang echoed) | AI infrastructure spend of **$3–4 trillion by the end of the decade**; ~$600B annualised hyperscaler AI capex in CY2025 | "Annual" vs "cumulative" was ambiguous in coverage. The transcript wording is "by the end of the decade" | [Nvidia IR transcript PDF](https://s201.q4cdn.com/141608511/files/doc_financials/2026/q2/NVDA-Q2-2026-Earnings-Call-27-August-2025-5_00-PM-ET.pdf); [Seeking Alpha](https://seekingalpha.com/news/4489813-nvidia-outlines-3t-4t-ai-infrastructure-opportunity-through-next-five-years-as-blackwell); [SiliconANGLE](https://siliconangle.com/?p=709215) | [V] (multiple outlets; transcript not opened) |
| 28 Oct 2025 | GTC Washington (Huang) | **$500B of Blackwell + Rubin "bookings"** through CY2026, about **20M GPUs** (Blackwell counted as 2 dies) | Excluded China; "next five quarters" | [Yahoo/Reuters](https://finance.yahoo.com/news/nvidia-build-ai-supercomputers-us-191932227.html); [Next Platform](https://www.nextplatform.com/ai/2025/10/29/as-rackscale-gpu-systems-boom-big-green-is-emphatically-red-white-and-blue/1640768) | [V] (≥2 outlets) |
| 16 Mar 2026 | GTC San Jose (Huang) | **"At least $1 trillion"** of Blackwell + Vera Rubin revenue/demand **through CY2027**, "likely larger"; excludes networking and Groq-derived processors (per Reuters) | Projection, not booked backlog | [Axios](https://axios.com/2026/03/16/nvidia-ceo-jensen-huang-nvidia-gtc); [Tom's Hardware](https://www.tomshardware.com/pc-components/gpus/jensen-huang-expects-nvidia-to-sell-usd1-trillion-of-ai-hardware-through-2027-ai-buildout-intensifies-as-agentic-ai-takes-hold); [The Star/Reuters](https://www.thestar.com.my/tech/tech-news/2026/03/18/nvidia-sales-opportunity-for-blackwell-rubin-chips-more-than-1-trillion-by-2027) | [V] (≥2 outlets) |
| 26 Aug 2026 | Q2 FY27 call (Kress) | Preliminary **FY2028 revenue growth of ~70%**, described as supply-constrained; pre-call consensus was ~44% | Guidance | [CNBC](https://www.cnbc.com/2026/08/26/nvidias-70percent-sales-growth-projection-for-2028-wows-analysts-on-earnings-call.html); [Axios](https://axios.com/2026/08/26/nvidia-earnings-jensen-huang-ai); [S&P Global MI](https://www.spglobal.com/market-intelligence/en/news-insights/research/2026/09/nvidia-postq-growth-outlook-resets-expectations-well-above-preq-consensus) | [V] |
| 10 Sep 2026 | Goldman Sachs Communacopia (Huang) | Reaffirms **$3–4T** AI infrastructure spend by 2030 | Same number, now "repeated for several years" | [Yahoo Finance](https://finance.yahoo.com/technology/ai/articles/nvidia-ceo-jensen-huang-doubles-164700985.html); [Defense World](https://www.defenseworld.net/2026/09/12/nvidia-ceo-sees-4-trillion-ai-infrastructure-boom-as-demand-outpaces-supply.html) | [V] (≥2 outlets) |
| Aug–Oct 2026 | Huang (Q2 call, podcast) | Nvidia content per GW: Hopper ~$18B → Grace Blackwell ~$25B → **Vera Rubin ~$40B+** | Spoken claims | via `ws-valuecapture.md` §2.3 | [R] |
| 17 Nov 2026 | Q3 FY27 release (Kress, **interim CEO**) | Revenue $115.8B (+103% y/y); DC $107.6B; Vera Rubin NVL72 shipped, "fastest product ramp in the company's history"; Q4 guide **$130.0B ±3%** (14-week quarter; no China DC compute assumed) | Primary | [Q3 FY27 press release](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000088/q3fy27pr.htm) | [V] |
| 17 Nov 2026 | Q3 FY27 CFO commentary | Supply commitments up from **$279B to $390B** ("multi-year procurement of memory supply"). Cloud service + data-center lease commitments **$102B**; leases of up to 20 years commencing Q4 FY27–FY2033, which Nvidia "may assign... to third parties". Neocloud agreements **$32B** with revenue share | Primary; commitment = demand signal | [CFO commentary](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000088/q3fy27cfocommentary.htm) | [V] |
| 17 Nov 2026 | Q3 FY27 call (Kress) | **FY2028 growth raised to ~75%** from 70%; FY2028 GM 72–73%; Rubin ~$20B in its first quarter of shipments; "on track" for Vera Rubin Ultra in 2027 and Feynman in 2028 | Call statements via coverage | [GuruFocus](https://www.gurufocus.com/news/9206596/nvidia-corp-nvda-q3-2027-earnings-call-highlights-record-116-billion-revenue-vera-rubins-historic-ramp-and-a-raised-fy2028-outlook); [Yahoo Finance](https://finance.yahoo.com/markets/stocks/articles/nvidia-q3-earnings-call-details-140000492.html); [Constellation Research](https://www.constellationr.com/insights/news/nvidia-posts-strong-q3-ups-q4-fiscal-2028-outlook-amid-huang-resignation) | [V] (≥2 outlets; transcript not opened) |

**Observations [I]**
- The "visibility" claims have **doubled roughly every 12 months**: $500B through 2026, stated Oct 2025; then ≥$1T through 2027, stated Mar 2026. Revenue has kept pace. FY2027E of ~$424B plus FY2028E of ~$741B is about **$1.16T over two fiscal years**, consistent with the ≥$1T claim (FY2028 ≈ CY2027).
- **The $390B supply commitment is the strongest hard evidence of management conviction**, and also the largest downside exposure. $203B of it falls due in FY2028 ([CFO commentary](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000088/q3fy27cfocommentary.htm)) [V]. Lucent's and Nortel's 2001 inventory and commitment write-downs are the relevant historical warning (§3.7).
- **Nvidia has not updated the 2030 number since Aug 2025** despite a much faster ramp. Either the number was already generous, or management prefers not to raise long-dated targets. No source explains why.
- **Governance context:** Huang resigned on 11 Nov 2026 and was reinstated on 23 Nov 2026 (8-Ks; see `ws-history.md` §7). Long-range forecasts carry an unusual key-person and governance overlay.

### 1.2 Nvidia revenue trajectory: actuals, guidance and consensus

| Fiscal year (ends late Jan) | Revenue ($B) | Data Center ($B) | Growth | Basis | Source | Label |
|---|---|---|---|---|---|---|
| FY2015 | 4.7 | 0.3 | — | 10-K | `data/nvidia_annual_FY2015_FY2026.csv` (SEC) | [V] |
| FY2020 | 10.9 | 3.0 | −7% | 10-K | same | [V] |
| FY2023 | 27.0 | 15.0 | 0% | 10-K | same | [V] |
| FY2024 | 60.9 | 47.5 | +126% | 10-K | same | [V] |
| FY2025 | 130.5 | 115.2 | +114% | 10-K | same | [V] |
| FY2026 | 215.9 | 193.7 | +65% | 10-K | same | [V] |
| FY2027E | **~423.7** (419.8–427.6) | **~393** (Q1–Q3 actual $271.9B + ~93% of the Q4 guide) | +96% | 9M actual + Q4 guide | [Q3 FY27 PR](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000088/q3fy27pr.htm); quarterly CSV | [I] |
| FY2028E (guidance) | **~741** (+75% on ~$424B) | n/a | +75% | Company outlook (call) | §1.1 | [I] on [V] guidance |
| FY2028 consensus | ~$692B (TIKR, 2 Nov 2026, 57 analysts, before the 75% raise); ~$709–727B (other sources) | — | — | Consensus | [TIKR](https://www.tikr.com/blog/nvidias-fiscal-2028-revenue-estimate-is-up-25-since-june-heres-what-november-17-has-to-prove) | [R] |
| FY2029 consensus | **~$926B** (one aggregator; may be stale); older FactSet "just under $750B"; one outlier ~$687B | — | ~+25–30% | Consensus (38 analysts per TIKR) | [businessquant](https://businessquant.com/stocks/nvda/estimates/); [TIKR](https://www.tikr.com/blog/wall-street-expects-nvidia-to-sell-a-trillion-dollars-of-chips-in-2029-one-investor-doubts-it) | [R], low-medium |
| FY2030 consensus | **~$1.1T**, from **only 8 analysts** | — | ~+21% | Consensus | [TIKR (Nov 2026)](https://www.tikr.com/blog/wall-street-expects-nvidia-to-sell-a-trillion-dollars-of-chips-in-2029-one-investor-doubts-it) | [R] |
| FY2031 consensus | **~$1.0–1.23T** (one source ~$1.2T with adj. EPS ~$28.79) | — | ~+10% | Consensus, very thin | [Nasdaq/Motley Fool](https://www.nasdaq.com/articles/could-nvidia-generate-2-trillion-revenue-between-now-and-2030-heres-what-wall-street); businessquant | [R], low |

**Derived [I]** (script: `/tmp/claude-0/s/879449878272/scratchpad/ltcalc/calc.py`, a scratch file):
- FY2026 → FY2031 at ~$1.2T is a **~41% CAGR**. FY2028 → FY2031 is only a **~17% CAGR**. In other words, the Street models a sharp deceleration after FY2028.
- Bear voices:
  - D.A. Davidson's Gil Luria: "maybe we grow 25% to 50%" in FY2028, i.e. **~$524–629B** ([Yahoo Finance](https://finance.yahoo.com/markets/stocks/articles/nvidia-guides-75-growth-gil-073337176.html)) [R].
  - Bob Elliott calls the FY2030 ~$1.1T target "easy to miss" ([TIKR](https://www.tikr.com/blog/wall-street-expects-nvidia-to-sell-a-trillion-dollars-of-chips-in-2029-one-investor-doubts-it)) [R].
  - Evercore cut its 2028 neocloud revenue estimate for Nvidia from **$177B to $64B** in Dec 2026 (`ws-financing.md` §4.1) [R].
- The transcript's memory-industry guest summarises the market's mood: demand looks strong "past at least 27 into 28... After that is where I think there's just a lot of unease" (`sources/transcript_2026-12-17.txt`, ~5:48–5:57) [V as quote].

### 1.3 Hyperscaler capex, 2023–2027 (actuals and guidance)

**Actuals (cash purchases of property and equipment, from 10-Ks, $B) [V]**

| Company (fiscal basis) | 2023 | 2024 | 2025 | Source |
|---|---|---|---|---|
| Amazon (CY), gross purchases | 52.7 | 83.0 | **131.8** (net of incentives: 128.3) | [Amazon 10-K 2025](https://www.sec.gov/Archives/edgar/data/1018724/000101872426000004/amzn-20251231.htm) |
| Alphabet (CY) | 32.3 | 52.5 | **91.4** | [Alphabet 10-K 2025](https://www.sec.gov/Archives/edgar/data/1652044/000165204426000018/goog-20251231.htm) |
| Meta (CY), PP&E + finance-lease principal | 27.0 + 1.1 | 37.3 + 2.0 | **69.7 + 2.5** | [Meta 10-K 2025](https://www.sec.gov/Archives/edgar/data/1326801/000162828026003942/meta-20251231.htm) |
| Microsoft (FY to June; cash additions, excl. finance leases) | FY24: 44.5 | FY25: 64.6 | **FY26: 115.9** | [Microsoft 10-K FY2026](https://www.sec.gov/Archives/edgar/data/789019/000119312526323660/msft-20260630.htm) |
| **Big-4 approx. CY total** (Microsoft CY ≈ average of adjacent FYs) | — | **~229** | **~386** | [I] |

- Cross-check: Platformonomics counts **>$416B** for 2025, including leases, up 66% from **$251B** in 2024 ([Platformonomics](https://platformonomics.com/?p=34926)) [R]. My cash-only figure is lower because it excludes most finance leases.

**2026 guidance and 2027 direction (Q3 2026 earnings, late Oct 2026) [R]**

| Company | 2026 capex guidance | 2027 signal | Source |
|---|---|---|---|
| Amazon | ~**$220B** (held). Q3 purchases $77.3B; Q3 FCF −$42.4B | "spend meaningfully more in 2027" (Jassy) | [CNBC 29 Oct 2026](https://www.cnbc.com/2026/10/29/amazon-amzn-q3-earnings-report-2026.html) |
| Alphabet | **$195–205B** (held; raised at Q2 from $180–190B). Q3 capex $51.4B; Q3 FCF −$9.1B; stock −10% | "increase significantly in 2027" (Ashkenazi); Street models >$300B | [CNBC 28 Oct 2026](https://www.cnbc.com/2026/10/28/alphabet-googl-earnings-q3-2026.html) |
| Meta | **$135–145B** (narrowed) | No number; budget "still developing" | [Yahoo Finance](https://finance.yahoo.com/technology/ai/articles/ai-hyperscalers-expected-finish-spending-081101595.html); [Luminix](https://www.useluminix.com/reports/industry-analysis/hyperscaler-capex-q3-2026) |
| Microsoft | FY2027 (Jul 2026–Jun 2027) **~$170B** incl. finance leases. Q1 FY27 $45.2B (third-party capacity delays); Q2 >$50B. ~3/4 of capex is short-lived assets (CPUs/GPUs). Data-center lease accounting changed to 25-year amortisation | Acceleration in H2 FY27 | [InvestingLive](https://investinglive.com/stocks/microsoft-sees-170bn-capex-in-fiscal-2027-but-says-it-will-stay-cash-flow-positive/); [CNBC 28 Oct 2026](https://www.cnbc.com/2026/10/28/microsoft-msft-q1-earnings-report-2027.html) |
| **Big-4 sum** | **~$720–745B** (+87–93% vs ~$386B) [I] | Goldman: hyperscaler capex **~$1.2T in 2027** (base ~$1.1–1.2T, upside $1.4T), **$1.4T in 2028**. Street ~$1.1T | [Startup Fortune on Goldman](https://startupfortune.com/goldman-sachs-says-hyperscalers-will-spend-12-trillion-on-ai-in-2027/); [GS publishing PDF (24 Sep 2026)](https://www.gspublishing.com/content/research/en/reports/2026/09/24/17991761-4354-496a-bf3a-26b281c829fc.pdf) |

**Other primary demand evidence [V]**
- **Microsoft FY2026:** commercial remaining performance obligation (RPO) **$678B (+84%)**; Microsoft Cloud revenue **$214.4B (+27%)**; Azure +41% ([10-K FY2026](https://www.sec.gov/Archives/edgar/data/789019/000119312526323660/msft-20260630.htm)).
- **CoreWeave:** RPO **$60.7B at Dec 2025** (vs $15.1B), weighted-average contract ~**5 years** ([10-K 2025](https://www.sec.gov/Archives/edgar/data/1769628/000176962826000104/crwv-20251231.htm)).
- **AWS** net PP&E rose from **$72.7B (2023)** to **$190.1B (2025)** ([Amazon 10-K](https://www.sec.gov/Archives/edgar/data/1018724/000101872426000004/amzn-20251231.htm)).

**Ratio analysis [I]**
- Nvidia FY2026 DC revenue ÷ Big-4 CY2025 capex = **~50%**.
- Est. FY2027 DC (~$393B) ÷ Big-4 2026 guidance = **~53–55%**.
- Nvidia's DC revenue includes non-hyperscaler buyers. In Q3 FY27, "AI Clouds, Industrial & Enterprise" was **$47.5B vs Hyperscale $60.1B** ([CFO commentary](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000088/q3fy27cfocommentary.htm)) [V]. Nvidia's share of *hyperscaler* capex is therefore well under 50%, nearer **~30%**. Nvidia's share of *total* AI capex is roughly **40–55%**.
- **The cash-flow strain is visible.** Amazon (Q3 FCF −$42.4B) and Alphabet (−$9.1B) are now FCF-negative quarterly [R]. Amazon's 2025 FCF had already fallen to **$11.2B from $38.2B** [V]. This is why third-party capital, vendor support and Nvidia ownership are entering the stack. It mirrors the late-1990s telecom pattern, where carriers' capex outran internal funds (§3.7).

### 1.4 Third-party long-range forecasts

| Forecaster (date) | Metric | Figure | Horizon | Source | Label |
|---|---|---|---|---|---|
| **McKinsey** (Apr 2025, "The cost of compute: a $7 trillion race") | Cumulative data-center capex | **$6.7T** total = **$5.2T AI** + $1.5T traditional IT. AI range **$3.7T** (constrained) to **$7.9T** (accelerated). Excludes some compute-power categories | 2025–2030 cumulative | [McKinsey](https://www.mckinsey.com/mgi/our-research/the-cost-of-compute-a-7-trillion-dollar-race-to-scale-data-centers) | [R] (primary page seen only via search summary) |
| **Bain** (Sep 2025, 6th Global Technology Report) | Annual revenue needed to fund compute | **$2T/yr by 2030**; **~$800B shortfall** even after AI savings; ~**200 GW** incremental compute power by 2030 (US about half) | 2030 | [Bain press release](https://www.bain.com/about/media-center/press-releases/20252/$2-trillion-in-new-revenue-needed-to-fund-ais-scaling-trend---bain--companys-6th-annual-global-technology-report/) | [V] (primary release via search plus multiple outlets) |
| **Bain** (29 Sep 2026, 7th report) | Revenue needed; infra spend | **~$6T/yr of AI revenue by 2031** to fund **$5–6.5T** of data-center spend through 2030. Annual AI infrastructure spend **~$1.5T by 2031**. Current products cover "at most $1.8T" | 2030–31 | [Techrecast](https://techrecast.com/bain-global-technology-report-2026-6-trillion-ai-revenue/); [Post-Cutoff](https://postcutoff.com/e/2026-09-29-bain-6-trillion-ai-revenue-gap/); [Hipther](https://hipther.com/news/2026/09/29/160761/global-ai-market-could-hit-6-trillion-annually-by-2031-through-unlocking-value-and-innovation-bain-c) | [R] (aggregators; Bain primary not opened) |
| **Morgan Stanley** (Jul 2025; still the cited base in Oct 2026) | Global data-center capex | **~$2.9T** over 2025–2028 (~$1.6T IT hardware, ~$1.3T infrastructure). ~$1.4T from hyperscaler cash flow; **~$1.5T financing gap**, of which private credit ~$800B. Financing need >$900B/yr by 2028 | 2025–2028 cumulative | [Morgan Stanley podcast](https://www.morganstanley.com/insights/podcasts/thoughts-on-the-market/data-center-financing-vishy-tirupattur-vishwas-patkar-carolyn-campbell); [Cleary Gottlieb](https://www.clearygottlieb.com/news-and-insights/publication-listing/financing-the-data-center-boom); [Cryptonomist](https://en.cryptonomist.ch/2026/10/24/data-center-spending-ai/) | [R] |
| **Goldman Sachs** (Sep 2026) | Hyperscaler capex; total AI capex | Hyperscaler **$1.2T (2027)**, **$1.4T (2028)**. Total AI capex **$765B (2026) → $1.64T (2031)**; **$7.6T cumulative 2026–2031** (compute, DCs, power). ~**$300B/yr** of AI revenue needed to break even (hyperscalers) | 2026–2031 | [Yahoo Finance](https://finance.yahoo.com/technology/ai/articles/goldman-sachs-says-7-6-111940473.html); [GS PDF](https://www.gspublishing.com/content/research/en/reports/2026/09/24/17991761-4354-496a-bf3a-26b281c829fc.pdf); [NextFin](https://www.nextfin.ai/en/news/goldman-sees-hyperscaler-ai-capex-rising-50-to-1-2-trillion-cef5ee436b) | [R] (≥2 secondary outlets; primary PDF not opened) |
| **Nvidia** (Aug 2025; reaffirmed Sep 2026) | Annual AI infrastructure spend | **$3–4T/yr by 2030** | 2030 | §1.1 | [V] as a claim |

### 1.5 Reconciliation: what has to be true [I]

| Test | Calculation | Result |
|---|---|---|
| Nvidia FY2031 consensus (~$1.2T) as a share of Goldman 2031 total AI capex ($1.64T) | 1.2 / 1.64 | **73%**. Implausible, given Nvidia's ~40–55% share today and growing custom-silicon (TPU, Trainium, MTIA) and memory/power content |
| Same, vs Nvidia's own $3T / $4T | 1.2 / 3.0; 1.2 / 4.0 | **40% / 30%**. Plausible, close to the current share |
| Required growth of AI infra spend from Goldman's 2026 $765B to Nvidia's $3–4T in 2030 | (3.0/0.765)^(1/4)−1; (4.0/0.765)^(1/4)−1 | **~41–51%/yr for four more years** |
| Big-4 capex growth already printed | CY2024 → 2025 → 2026 guide | +68% → +87–93% |
| Bain revenue test | $6T/yr of AI revenue needed by 2031 vs "at most $1.8T" from current products | A **~$4T revenue gap** must be filled by new use-cases |

**Interpretation [I]**
- The consensus Nvidia path to ~FY2031 is internally consistent **only with Nvidia's own spend estimate**, not with the third-party ones.
- The likeliest reconciliation is that (a) the third-party forecasts were set before the 2026 step-up and will be raised, and (b) the outer-year consensus is thin (8–20 analysts) and will be cut if digestion occurs.
- For forecasting, treat the **FY2028–FY2031 revenue band as wide: roughly $0.5T to $1.5T per year**. The low end is a telecom-style digestion; the high end is Nvidia's spend thesis. Use scenarios, not a point estimate.

### 1.6 Signposts that would discriminate between scenarios (2027–2029)

1. **Hyperscaler 2027 capex numbers** (Q4 calls, late Jan/early Feb 2027). Above ~$1.1T confirms the Goldman base; flat would be the first digestion sign.
2. **Supply commitments.** Watch whether the $390B is drawn ($203B due FY2028) or renegotiated.
3. **GPU-hour prices for 2–3-year-old chips.** H100 rents *rose* ~40–65% in 2026 (`ws-valuecapture.md` §1.2) [R], which signals compute scarcity. A reversal to −30%/yr would signal oversupply.
4. **AI revenue at labs and clouds vs Bain's $2T (2030) / $6T (2031) hurdles.** For example, Microsoft's RPO growth (+84%) [V].
5. **Credit markets.** CoreWeave had to pay ~11% bond yields before its $4.3B IG loan (transcript claim (d); `ws-transcript.md`). Oracle sits one notch above junk.
6. **Nvidia's own balance sheet.** PP&E, guarantees ($118B max) and the share of output retained under ownership (`ws-ownership.md`).

---

## 2. Illustrative long-range scaffolding, FY2027–FY2040 [S]

These are **not forecasts**. They are scenario envelopes, anchored on the evidence above and on historical analog magnitudes, for the project's model (`models/scenarios.py`). Nvidia Data Center revenue, $B (script: scratch `ltcalc/scen.py`).

| Nvidia FY | Bear: "telecom-style digestion" | Base: "consensus, then normalisation" | Bull: "Nvidia's $3–4T thesis" |
|---|---|---|---|
| 2027 | 393 | 393 | 393 |
| 2028 | 690 | 690 | 720 |
| 2029 | 518 (−25%, between Lucent −26% and Nortel −37% in 2001) | 860 | 1,000 |
| 2030 | 492 | 1,020 | 1,300 |
| 2031 | 531 | 1,110 | 1,550 |
| 2035 | 698 | 1,559 | 2,482 |
| 2040 | 859 | 2,038 | 3,646 |
| Cumulative FY2027–40 | ~$9.2T | ~$18.9T | ~$29.5T |
| CAGR FY2031–40 | 5.5% | 7.0% | 10.0% |

**Design choices and their evidence**
- **Bear:**
  - A one-year −25% drop after the FY2028 peak, a slow recovery, then 8%→3% growth.
  - The magnitude comes from Lucent (−26%) and Nortel (−37%) in 2001 [V].
  - The shape assumes no customer-financing blow-up. With a Lucent-like **~27% loss on vendor-financing exposure** [I from V], losses on Nvidia's $118B guarantees plus ~$114B of investments (`ws-financing.md`) would be very large in this scenario.
- **Base:**
  - Consensus to FY2031 (FY2029 ~$860B DC, i.e. ~93% of a ~$926B total).
  - Then growth decays linearly from 10% to 4%. That treats AI infrastructure as a large, GDP-plus refresh market. The transcript guest's "refresh a much larger base" argument applies [S].
- **Bull:**
  - Nvidia keeps ~40% of a $3–4T/yr spend market by FY2031, then grows 14%→6%.
- **Ownership overlay (for the model team) [S]:** share of DC system output **retained** under Nvidia ownership or revenue-share:

| Scenario | ~2028 | ~2030 | ~2035–40 | Rationale |
|---|---|---|---|---|
| Bear | 1–3% | 0–3% | 0–3% | Balance-sheet retrenchment in a bust, as GE Capital after 2008 [V] |
| Base | 3–5% | 5–15% | 10–20% | International/export-controlled and sovereign deployments, the $32B neocloud revenue-share book and the $500B platform residual-value support (`ws-ownership.md`) |
| Bull | 5–10% | 15–25% | 25–35% | "Chips go SaaS" becomes a standard option, as at IBM before 1956 or Rolls-Royce TotalCare |

---

## 3. Historical analogs: ownership, leasing, vendor financing and recurring models

### 3.0 Master comparison table

| Analog | Model | Era | Capital intensity / leverage | Returns evidence | Outcome | Label |
|---|---|---|---|---|---|---|
| IBM (tabulators, then mainframes) | Lease-only, then forced sale option | 1930s–1956; leasing persisted into the 1970s | Rental fleet on IBM's balance sheet | Very high returns under monopoly [B] | Antitrust consent decree (1956); third-party lessors crushed by IBM's new generations (1970s) | [B] |
| Xerox 914 | Lease plus per-copy metering | 1959–1970s | Fleet on balance sheet | Explosive growth [B]; 1997–2001 lease-accounting restatement [V] | Patent licensing forced (1975) [B]; share loss to Japanese sellers; $6.4B equipment-sale restatement [V] | [B]/[V] |
| Rolls-Royce TotalCare | Engine maintenance paid per flying hour | 1962 term; TotalCare from the late 1990s | Long-term service liabilities; engines often sold near cost | Aftermarket drives profit [B] | Usage risk exposed in 2020 (flying hours collapsed; rights issue) [B] | [B] |
| GE Capital | Diversified finance plus captive "verticals" | 1980s–2015 | 2007: $646B assets, **8.1:1** D/E | 2007 net earnings $10.3B, ~**46%** of GE [V] | 2008 crisis; 2015 exit of ~$200B with a ~$16B charge; GECAS sold for ~$30B in 2021 [V] | [V] |
| GECAS / AerCap | Operating lessor of aircraft and engines | 1990s–present | Aircraft over 25 yrs to 15% residual; engines 20 yrs to 60% | AerCap 2025 lease revenue $7.37B; net income $3.75B (incl. gains) [V] | Durable, cyclical; AerCap bought GECAS at a COVID trough [V] | [V] |
| Caterpillar Financial | Captive finance to sell machines | 1981–present | FP segment assets **$41.5B**; MTN debt ~$19.7B | FP pre-tax profit $966M, **~2.5% pre-tax ROA** [I from V] | Stable, low-return sales enabler | [V] |
| Boeing Capital / vendor financing | Customer financing of aircraft | 2000–2003 peak | Portfolio $5.5B → **$11.8B** (2000–02); D/E 5.7 | $1.37B impaired receivables, largely United [V] | Losses in the downturn; later shrunk | [V] |
| Lucent / Nortel | Vendor financing to carriers and CLECs | 1998–2001 | Lucent $8.1B of commitments (2000); Nortel $5.2B | Lucent $2.2B provisions (FY01); Nortel $887M reserve [V] | Collapse of the customer base; revenue −26% / −37% [V] | [V] |
| AWS | Own infrastructure, rent capacity by the hour | 2006–present | 2025 net additions **$96.5B** = 75% of AWS sales; PP&E $190B | Op margin **35–37%**; pre-tax return on segment assets **22–30%** [I from V] | The template for "owning compute" profitably | [V] |
| Google TPU / Cloud | Captive silicon, rented through the cloud | 2018–present | Within Alphabet's $91B (2025) capex | Not separately disclosed | Strategic rival to Nvidia ownership; still buys Nvidia (Vera Rubin A5X GA) [V] | [V]/[B] |
| Arm | IP licence plus per-chip royalty | 1990–present | Asset-light (98% gross margin) | FY2026 revenue $4.92B; royalty 53%; op margin 18% [V] | Durable recurring stream, but small value capture vs the ecosystem | [V] |
| Adobe | Perpetual licence → subscription | 2012–2016 | Software | FY2013 op income **−64%**, revenue −8%; revenue 5.4× by FY2025; 96% subscription [V] | Successful J-curve; re-rating [B] | [V] |
| Microsoft | Licence → cloud subscription | 2011–present | FY2026 PP&E cash adds $115.9B | Microsoft Cloud $214.4B; commercial RPO $678B [V] | Successful; now capex-heavy | [V] |
| American Tower | Own passive infrastructure, multi-tenant leases | 1990s–present | Revenue/assets **0.17** | >$54B non-cancellable revenue (5.1× revenue); ~3% escalators; ~2% churn [V] | Utility-like value capture | [V] |
| Utilities / Tesla | Regulated rate base; usage-based software and energy services | — | Very high | Allowed returns near cost of capital [B] | Shows the ceiling on returns once infrastructure is "utility-like" | [B] |

### 3.1 IBM: lease-only machines, the 1956 consent decree, and residual-value wars [B]

**What it was [B].** From the punched-card era through the early mainframe era, IBM largely **leased rather than sold** its machines, bundling maintenance, and tied card sales to machine use.
- The **25 January 1956 consent decree** (*United States v. IBM*) required IBM to:
  - offer its machines **for sale** on terms not more favourable to leasing;
  - license patents;
  - separate its service-bureau business (later the Service Bureau Corporation).
- IBM **unbundled** software and services from hardware in **1969**, under the shadow of a new antitrust suit.
- The decree's provisions were **phased out between 1996 and 2001**.

**Third-party lessors and residual collapse [B].** In the 1970s, independent lessors (most famously **Itel**) bought IBM System/360 and 370 machines and leased them below IBM's rates, betting on long residual lives. IBM's subsequent announcements with sharply better price-performance (the **303x and 4300** series, 1977–79) cut the value of the installed base. Itel reported very large losses in 1979 and filed for Chapter 11 in 1981. IBM itself shifted towards **outright sales** in the late 1970s and early 1980s and formed **IBM Credit** (1981).

**Worked / failed**
- *Worked:* recurring rental plus bundled service gave IBM enormous control of the customer and pricing, plus annuity-like revenue.
- *Failed:*
  - regulators treated lease-only plus tying as monopolisation;
  - rapid generational improvement made fleets (IBM's and third parties') economically obsolete before they were physically worn out;
  - the owner of the roadmap held a structural advantage over every other owner of old units.

**Lesson for Nvidia [I]**
1. **Antitrust:** a dominant vendor that *prefers* to rent, or that bundles hardware with software and service, invites tying and essential-facility scrutiny. The reported Nvidia terms (Nvidia takes the **first ~$5/GPU-hr** before the cloud) look like a price floor set by the dominant supplier. Patel himself notes it keeps the price of compute from being depressed "too quickly" (transcript ~52:17).
2. **Roadmap conflict:** as owner, Nvidia's fleet residuals fall with every Nvidia launch. As seller, Nvidia wants those launches. IBM's history suggests the vendor-owner either slows cadence (bad for its sales franchise) or eats the write-downs.
3. **Third-party owners of Nvidia fleets** (neoclouds, the $500B financing platforms, Anthropic's $17B package) are in **Itel's position**. Nvidia's 25% residual-value backstops put Nvidia back on the hook for its own obsolescence.

### 3.2 Xerox 914: metering the productive output, then the accounting trap [B]/[V]

**What it was [B].**
- The **Xerox 914** (1959) was too expensive to sell widely: a purchase price of about $29,500 is commonly cited. Xerox therefore **leased it for about $95/month including 2,000 copies, plus about 4¢ per extra copy**. Revenue scaled with customer *usage* rather than with unit sales. That is the clearest pre-digital case of "monetising productivity repeatedly".
- Revenue grew from tens of millions in 1959 to hundreds of millions by the mid-1960s.
- A **1975 FTC consent order** forced licensing of the xerography patents. Japanese competitors (Canon, Ricoh, Savin) then attacked the low end with cheaper machines sold outright, and Xerox's share fell sharply into the early 1980s.

**The accounting failure [V].** Xerox's 2001 10-K, filed after an April 2002 SEC settlement, restated 1997–2000:
- It **reduced previously recognised equipment-sale revenue by $6.4B (1997–2001)**, offset by $5.1B of service, rental, document-outsourcing and financing revenue to be recognised later. The **net cumulative reversal was $1.9B**, expected to be re-recognised through 2006.
- The cause: lease transactions had been booked as up-front **sales-type leases**, pulling forward revenue that economically came from multi-year rental and service.
- Xerox had also sold **~$2.0B of finance receivables to SPEs** (1999, 2001) that later failed sale treatment.
- Source: [Xerox 2001 10-K, Exhibit 13](https://www.sec.gov/Archives/edgar/data/108772/000095013002004718/dex13.txt).

**Lesson for Nvidia [I]**
1. Metering usage can capture far more lifetime value than a one-time sale while the owner holds a **technology monopoly**. Once rivals can *sell* a cheaper box, the meter becomes a pricing umbrella that invites entry. For Nvidia the rivals are custom ASICs (TPU, Trainium, MTIA) and AMD.
2. **Accounting is strategy.** If Nvidia structures ownership deals as **sales-type leases**, revenue is front-loaded and the model looks like a sale. If they are operating leases or service contracts, revenue is spread over 5–6 years and reported growth falls in the transition (Adobe's J-curve, §3.11). Investors and regulators will scrutinise which one Nvidia picks, and SPV or receivable-sale structures (the $500B platform) are exactly where Xerox went wrong.

### 3.3 Rolls-Royce TotalCare: "power by the hour" [B]

**What it was [B].**
- "**Power by the Hour**" was coined by **Bristol Siddeley in 1962** (Viper engines) and later adopted by Rolls-Royce.
- **TotalCare**, launched around the late 1990s for the Trent family, charges airlines **per engine flying hour** for maintenance and overhaul, and covers most of RR's widebody fleet.
- New engines are widely reported to be sold **at or below cost**, with profits recovered over 20–25 years of service.

**Stress test [B].** In 2020 widebody flying hours collapsed. Because TotalCare cash is tied to flying hours while overhaul costs persist, RR's cash flow inverted. It raised about **£2B of equity via a rights issue (Oct 2020)** plus large new debt. The 2018 adoption of IFRS 15 also forced RR to restate long-term service-agreement profit timing.

**Worked / failed**
- *Worked:* long-life assets (engines last decades); the OEM controls parts and know-how; data and uptime alignment; very sticky customers.
- *Failed:* the vendor absorbed **utilisation risk** that it could not diversify, and the cash flow was pro-cyclical.

**Lesson for Nvidia [I]**
- The reported "**first $5/GPU-hr to Nvidia**" is structurally a **senior, usage-linked claim**. It is better protected than RR's pure per-hour fee, *if* the $5 is a fixed or minimum payment from the cloud rather than a share of realised revenue. The terms are not final (`ws-ownership.md` §4.2).
- If the take depends on billable hours, a 2020-style utilisation shock (in a compute glut) hits Nvidia directly.
- Engines have **~25-year** lives; Rubin has a ~5–6-year life. Nvidia gets far fewer years over which to amortise the "sell near cost, earn later" bargain.

### 3.4 GE Capital: from crown jewel to near-death [V]

**Scale at peak [V]** ([GE 2007 annual report, Ex. 13](https://www.sec.gov/Archives/edgar/data/40545/000004054508000011/ex13.htm)):
- GECS total assets **$646.1B (2007)**, borrowings **$500.9B**, **debt/equity 8.10:1**, net earnings **$10.3B**.
- GE's earnings from continuing operations before accounting changes were **$22.5B**, so financial services were **~46%** of GE's earnings [I].
- The captive aviation lessor (Aviation Financial Services, later GECAS) had 2007 revenue **$4.6B** and segment profit **$1.16B**.

**Unwinding [V]** ([GE 8-K Ex. 99, 10 Apr 2015](https://www.sec.gov/Archives/edgar/data/40545/000004054515000036/ge8kex99apr10.htm)):
- GE decided to sell "most GE Capital assets", about **$200B of ending net investment (ENI)**, with an **~$16B after-tax charge** ($12B non-cash). ENI had already fallen from **$538B (2008) to $363B (2014)**.
- GE wanted to "terminate GE Capital's SIFI designation" and stated that "the business model for large, wholesale-funded financial companies has changed, making it increasingly difficult to generate acceptable returns".
- GE *retained* the "verticals" tied to its industrial businesses: GECAS, Energy Financial Services and Healthcare Equipment Finance (~$90B ENI). Industrial businesses were to reach **>90% of earnings by 2018, up from 58% in 2014**.
- **GECAS:** sold to AerCap (announced 10 Mar 2021) for **111.5M AerCap shares + $24B cash + $1B of notes/cash**, giving GE **~46%** of AerCap ([AerCap 6-K Ex. 99.1](https://www.sec.gov/Archives/edgar/data/1378789/000095015721000321/ex99-1.htm)) [V].

**Background [B].** In the 2008 crisis GE raised about $15B of equity (including $3B of preferred stock to Berkshire Hathaway) and used the FDIC's temporary debt-guarantee programme. Later long-term-care insurance reserve charges (2017–18) hit GE's equity.

**Lesson for Nvidia [I]**
1. Captive finance **inflates earnings in the up-cycle and concentrates risk in the down-cycle**. GE Capital's wholesale funding at 8:1 leverage made it a systemic risk.
2. Nvidia's current exposure is small relative to GE: **$118B** of maximum guarantees, **~$65.5B** of non-marketable investments and **$32.4B** of debt (`ws-history.md`). It is growing fast, however, and the commentator analogy to "GMAC and Ford Motor Credit" has already appeared (`ws-financing.md` §4.1).
3. GE's own conclusion, in 2015, was to keep **only the verticals that directly support the industrial franchise**. That is the right template for Nvidia: ownership and financing only where they unlock sales that would not otherwise happen (export-controlled geographies, credit-constrained neoclouds). It should not become a general GPU-leasing profit centre.

### 3.5 Aircraft leasing (GECAS / AerCap): why leasing works there [V]

From AerCap's 2025 20-F ([link](https://www.sec.gov/Archives/edgar/data/1378789/000162828026007513/aer-20251231.htm)) [V]:
- **Lease revenue: $7.37B** (basic rents $6.68B plus maintenance rents $0.69B). Total revenues and other income $8.52B, including $0.82B of gains on asset sales.
- **Net income: $3.75B.**
- Fleet: 1,413 owned passenger aircraft, plus managed aircraft and orders.
- **Depreciation policy: passenger aircraft 25 years to a 15% residual; freighters 35 years; helicopters 30 years to 20%; engines 20 years to 60%.**

**Lesson for Nvidia [I].** Aircraft leasing creates value because:
1. assets last **4–5× longer than GPUs**, so the residual is a major and liquid part of value;
2. the lessor **is not the manufacturer**, so it does not obsolete its own fleet;
3. aircraft are **mobile across lessees and jurisdictions**, enabling re-leasing;
4. OEM cadence is slow (new airframe programmes per decade, not per year).

GPUs have none of these properties, except partial mobility, and even that is now constrained by export controls. The **engine** model (20 years to 60% residual) shows the value of an asset whose value lies in its *serviceable life*. GPUs are the opposite.

### 3.6 Caterpillar Financial: the captive-finance baseline [V]

From the [Caterpillar 10-K 2025](https://www.sec.gov/Archives/edgar/data/18230/000001823026000008/cat-20251231.htm) [V]:
- Financial Products segment revenue **$4.22B** (+4%), against consolidated sales and revenues of **$67.6B** (FP ≈ **6%**).
- FP segment profit **$966M**; FP segment assets **$41.5B (2025)** vs $36.9B (2024); FP medium-term notes ~$19.7B.
- 2025 customer-portfolio gross write-offs were **$148M**. Residual values on leased equipment are a named critical estimate.

**Derived [I].** Pre-tax return on average FP assets is **~2.5%**. Cat Financial exists to support sales of Caterpillar equipment, not to earn equity-like returns. Machines are long-lived and have deep used markets, so credit losses are low.

**Lesson for Nvidia [I].** A captive-finance arm that is well run and conservatively levered earns **low single-digit ROA** and is worth having **only for the incremental equipment sales it enables**. If Nvidia's ownership model is mainly a sales-enablement and compliance device, its standalone ROIC will look Cat-like, not AWS-like. The thesis's "monetising productivity repeatedly" upside requires Nvidia to capture **operating (utilisation) margin**, not merely financing spread.

### 3.7 Vendor financing in a bubble: Lucent, Nortel and Boeing [V]

**Lucent** ([10-K FY2001, FY ended 30 Sep 2001](https://www.sec.gov/Archives/edgar/data/1006240/000095011701501896/a31752.txt)) [V]:
- Customer-financing **commitments were $8.1B at 30 Sep 2000** ($6.7B loans, $1.4B guarantees; $2.0B drawn). By 30 Sep 2001 they were $5.3B ($3.0B drawn).
- FY2001 provisions for uncollectibles and customer financings were **$2.2B**, of which ~$1.3B related to three projects, including **Winstar** (Chapter 11, Apr 2001) and **One.Tel** (liquidated).
- Revenue fell **$28.9B → $21.3B (−26%)**.
- Lucent noted that customers "are requiring their suppliers to arrange or provide long-term financing for them as a condition of obtaining or bidding on infrastructure projects", in amounts "to more than a billion dollars". That is almost exactly the language of Nvidia's Q3 FY27 commentary about neoclouds "growing faster than their balance sheets".

**Nortel** ([10-K 2001](https://www.sec.gov/Archives/edgar/data/72911/000113031902000168/t06646e10-k.htm)) [V]:
- Customer financing $5.17B (2000; drawn $1.08B) → $2.08B (2001), with provisions of **$887M**.
- Revenue fell **$27.9B → $17.5B (−37%)**; gross margin fell **45.9% → 19.1%** [I from V].
- Net loss from continuing operations was **$24.3B**, including $15.8B of special charges.
- Nortel's ability to place financing with third-party lenders "was significantly reduced during 2001".

**Boeing Capital** ([10-K 2002](https://www.sec.gov/Archives/edgar/data/711513/000104746903007093/a2104243z10-k.htm)) [V]:
- Boeing consolidated its customer-financing portfolio into BCC from 2000. The portfolio grew **$5.46B → $9.20B → $11.76B (2000–2002)**.
- Debt/equity was **5.71**. The largest customer, **United Airlines** ($1.19B), filed for Chapter 11 on 9 Dec 2002. Impaired receivables were **$1.37B**.
- Boeing recorded **$226M** of charges under intercompany guarantees.

**Lessons for Nvidia [I]**
1. **The vendor-finance book peaks exactly when customer quality is lowest:** at the top of the cycle, when weaker buyers (CLECs then, neoclouds now) need the most help.
2. Third-party lenders' appetite (the "place it with banks" exit) **disappears in the downturn**. Nvidia's $500B financing-platform partners and the Anthropic $17B deal rely on that appetite.
3. Losses come from **concentrated, single-name exposures**: Winstar and One.Tel for Lucent, United for Boeing. Nvidia's largest single exposure is the **$105B SB Energy/OpenAI credit-support guarantee** (Q3 FY27 CFO commentary) [V]. That is an order of magnitude more concentrated than anything Lucent had.
4. **Loss-rate calibration for a bust scenario:** Lucent's FY2001 provisions were ~27% of prior-year commitments. Nortel's 2001 reserve was ~17% of its 2000 total [I]. These rates apply to *financing* exposure. *Owned* fleets add residual-value risk on top.

### 3.8 AWS: owning infrastructure and renting it, done right [V]

From the [Amazon 10-K 2025](https://www.sec.gov/Archives/edgar/data/1018724/000101872426000004/amzn-20251231.htm) [V]:

| AWS ($B) | 2023 | 2024 | 2025 |
|---|---|---|---|
| Net sales | 90.8 | 107.6 | 128.7 |
| Operating income | — | 39.8 | 45.6 |
| Segment assets | 108.5 | 156.0 | 252.6 |
| Net PP&E | 72.7 | 110.7 | 190.1 |
| Net additions to PP&E | 24.8 | 53.3 | 96.5 |
| D&A | 12.5 | 13.3 | 21.5 |

**Derived [I]**
- Operating margin **37.0% (2024) → 35.4% (2025)**.
- Pre-tax operating return on average segment assets **30.1% → 22.3%**. Returns are being diluted by the AI capex surge.
- D&A/sales is **16.7%**, and net additions are **75% of sales** in 2025.
- Amazon **shortened** a subset of server lives from 6 to 5 years (effective 1 Jan 2025), citing "the increased pace of technology development, particularly in the area of artificial intelligence and machine learning". The cost was $1.4B of D&A in 2025, mostly in AWS [V].

**Why AWS works [I]**
1. It owns the **customer relationship and the software layer**: billing, services and lock-in.
2. Its asset base is **diversified across many generations and workloads**: CPUs, storage, networking and GPUs.
3. It can **cascade** older hardware to cheaper tiers.
4. It is the **price-setter for a menu**, not a single SKU.

**Lesson for Nvidia [I]**
- Nvidia's ownership plan gives it a *partial* AWS position: it owns the assets but the cloud partner owns the customer.
- To earn AWS-like returns (~20–30% on assets) rather than Cat-like returns (~2–3%), Nvidia must capture utilisation and software economics, for example through DGX Cloud Lepton, NIM/AI Enterprise subscriptions and the Hugging Face acquisition.
- Even AWS's returns are compressing as GPUs dominate the capex mix.

### 3.9 Google TPU and the vertically integrated alternative [V]/[B]

- **[V]** Alphabet's capex rose from **$32.3B (2023) to $91.4B (2025)**, with 2026 guided to $195–205B [R]. Servers are depreciated over **six years** ([Alphabet 10-K 2025](https://www.sec.gov/Archives/edgar/data/1652044/000165204426000018/goog-20251231.htm)).
- **[V]** Google Cloud still buys Nvidia. The Q3 FY27 Nvidia release cites "general availability of Google Cloud's Vera Rubin-powered A5X instances" ([PR](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000088/q3fy27pr.htm)).
- **[B]** Google has rented TPUs through Google Cloud since 2018. In Oct 2025 it agreed to supply Anthropic with up to ~1M TPUs (a deal reported at "tens of billions of dollars").

**Lesson for Nvidia [I].** The vertically integrated owner-operator (Google, Amazon Trainium, Meta MTIA) captures chip margin, operating margin and customer margin together. Nvidia's move to own compute is partly a **defensive response**. If Nvidia does not offer an "Nvidia-owned, pay-per-hour" option, the clouds with captive silicon can undercut neoclouds and sovereigns that must buy Nvidia outright. Conversely, Nvidia competing more visibly as a cloud owner risks provoking its largest customers (60.1B of Q3 FY27 revenue was Hyperscale [V]) to accelerate custom silicon. This is the classic **channel-conflict** problem of a supplier integrating forward.

### 3.10 Arm: royalties as the asset-light recurring model [V]

From the [Arm FY2026 20-F (FY ended 31 Mar 2026)](https://www.sec.gov/Archives/edgar/data/1973239/000197323926000097/arm-20260331.htm) [V]:
- Revenue **$4.92B** (+23%): royalties **$2.61B (53%)**, licence and other $2.31B.
- Gross margin **~98%**, operating income **$900M (18%)**.
- Royalty growth came from "an improved mix of products with higher royalty rates per chip, such as Armv9".
- Mobile application processors were ~43% of royalty revenue.

**Lesson for Nvidia [I].** Arm shows the **recurring, capital-light** version of "monetising productivity": a per-unit toll on others' production. Its weakness is **scale of capture**. Arm's ~$5B of revenue sits against hundreds of billions of Arm-based chip value. Nvidia already captures far more per unit by selling systems at ~75% gross margin. The relevant analog for Nvidia is therefore **software/IP attach** (CUDA, AI Enterprise at a $4,500/GPU/yr list price [V via `ws-valuecapture.md`]) rather than royalties. It is high-margin and recurring but small relative to hardware unless pricing power is exercised.

### 3.11 Adobe and Microsoft: the subscription transition and re-rating [V]/[B]

**Adobe [V]**

| Adobe ($B) | FY2011 | FY2012 | FY2013 | FY2014 | FY2015 | FY2016 | FY2025 |
|---|---|---|---|---|---|---|---|
| Total revenue | 4.22 | 4.40 | 4.06 | 4.15 | 4.80 | 5.85 | 23.77 |
| Subscription revenue | 0.46 | 0.67 | 1.14 | 2.08 | 3.22 | 4.58 | 22.90 |
| Subscription share | 11% | 15% | 28% | 50% | 67% | 78% | 96% |
| Operating income | 1.10 | 1.18 | 0.42 | — | — | — | — |

Sources: [Adobe 10-K FY2013](https://www.sec.gov/Archives/edgar/data/796343/000079634314000004/adbe10kfy13.htm); [10-K FY2016](https://www.sec.gov/Archives/edgar/data/796343/000079634317000031/adbe10kfy16.htm); [10-K FY2025](https://www.sec.gov/Archives/edgar/data/796343/000079634326000003/adbe-20251128.htm). Remaining performance obligations were $22.5B at FY2025.

**Derived [I].** In the first full transition year, **revenue fell 8% and operating income fell 64%**. Revenue then compounded to **5.4× the FY2012 level by FY2025**. Investors re-rated the stock through the trough because ARR (annual recurring revenue) was disclosed and visible [B on valuation specifics].

**Microsoft [V].**
- FY2026 total revenue **$331.8B**, of which "service and other" is **$267.1B (80%)** vs product $64.7B.
- Microsoft Cloud **$214.4B**; commercial RPO **$678B** ([10-K FY2026](https://www.sec.gov/Archives/edgar/data/789019/000119312526323660/msft-20260630.htm)).
- The recurring model now requires **$115.9B/yr** of PP&E cash additions [V]. Recurring software margins have been converted into a capital-intensive infrastructure business.

**Lesson for Nvidia [I]**
1. A switch from selling to renting causes a **reported-revenue and EPS J-curve**: deferral of revenue and front-loaded depreciation. The market forgave Adobe because (a) ARR was disclosed, (b) churn was low, and (c) capex was trivial.
2. Nvidia's version would have **high capex**, which makes it more like Microsoft's cloud turn. Investors will demand **disclosure of a fleet KPI set**: contracted GPU-hours, take per hour, utilisation, fleet net book value and residual assumptions.
3. **Scale:** even a 10% retained share of ~$700B of DC output would defer ~$70B of FY2028 sale revenue into a multi-year stream [I].

### 3.12 Tower REITs: the utility-like end state [V]

From the [American Tower 10-K 2025](https://www.sec.gov/Archives/edgar/data/1053507/000105350726000035/amt-20251231.htm) [V]:
- Total revenue **$10.64B** (property $10.31B); property cost of operations $2.57B; total assets **$63.2B**; net income $2.63B.
- Tenant leases have initial **non-cancellable terms of 5–10 years** with renewals and escalators **averaging ~3% in the US**.
- **>$54B** of non-cancellable future tenant-lease revenue; churn **~2%**.

**Derived [I].** Revenue/assets is **0.17**; contracted backlog is **~5.1×** annual revenue.

**Lesson for Nvidia [I]**
- Towers earn a modest but highly *valued* return because the asset is long-lived (decades), multi-tenant, non-obsoleting and contracted.
- A GPU fleet is single-tenant per slot, obsoletes in years, and is contracted for ~5 years at best (CoreWeave's weighted-average contract is ~5 years [V]).
- The parts of the AI stack that *are* tower-like are **powered land and shells, and grid interconnects**. That is precisely where Nvidia is already writing guarantees and 20-year leases: the $105B SB Energy guarantee and $74B of not-yet-commenced data-center leases (CFO commentary) [V].
- **A strategic implication worth testing:** if Nvidia wants utility-like recurring value, owning **power, shells and leases** (long life, slow obsolescence) may be better than owning **GPUs** (short life, self-obsolescence). Nvidia's commentary already notes it will "focus on exceptional sites where visible, durable demand can support multiple generations of NVIDIA compute" [V].

### 3.13 Utilities and Tesla-style usage models [B]

- **Regulated utilities [B]:** they earn an allowed return on a rate base, typically close to their cost of capital. Infrastructure that becomes essential and monopolistic tends to be **regulated toward utility returns**. That would cap the upside of an Nvidia-owned "compute utility", especially in sovereign settings.
- **Tesla [B]:** it sells hardware (vehicles, Powerwall/Megapack) and layers recurring software and services on top (FSD subscription, insurance, energy-trading software). This is a hybrid: **sell the asset, rent the intelligence**. It is arguably the most realistic template for Nvidia: sell systems, retain ownership only where policy or financing requires, and monetise recurring software and token services across the installed base.

### 3.14 Cross-analog synthesis: when does "own and rent" beat "sell"? [I]

| Success condition (from the analogs) | Evidence | Nvidia today | Score |
|---|---|---|---|
| Long asset life relative to the product cycle | Aircraft 25 yrs; engines 20; towers decades | GPUs 5–6 yrs (policy); annual cadence | **Fails** |
| Liquid secondary market and redeployability | Aircraft, Cat equipment | Developing (H100 ~60–90% retention after ~3 yrs [R]); export controls restrict mobility | Partial |
| Owner is not the source of obsolescence | AerCap, AMT | Nvidia sets the cadence | **Fails** (IBM conflict) |
| Owner controls demand and utilisation | AWS, Microsoft | Cloud partner controls the customer; Nvidia takes a senior $5 slice | Partial |
| Contracted, escalating revenue | AMT (5.1× backlog) | Multiyear commitments sought; terms not final | Partial |
| Moderate leverage, diversified exposure | Cat (MTN ~$20B vs $41B assets) vs GE (8:1) | Low debt ($32.4B), but $118B of guarantees with one $105B exposure | Partial / concentrated |
| Regulatory acceptability | IBM 1956, Xerox 1975 | Ownership pitched as anti-smuggling (pro-regulator), but a dominant-firm price floor invites antitrust | Mixed |
| Technology monopoly durable over the asset life | Xerox until 1975; IBM in the 1960s | CUDA moat strong; custom silicon rising | Strong, but eroding at the margin |

**Conclusion [I].** Ownership fits Nvidia best as a **targeted, compliance- and financing-driven vertical**, in the GE-2015 "keep the verticals" sense. Its value comes from (i) enabling sales into otherwise blocked or credit-constrained markets, (ii) holding a **senior** cash-flow claim (first $5/hr), and (iii) residual control and redeployment. It fits poorly as a wholesale conversion to rental.

---

## 4. Technology roadmap and obsolescence cadence

### 4.1 Roadmap timeline

| Generation | Announced | Volume shipping | Key system | Notes | Source | Label |
|---|---|---|---|---|---|---|
| Hopper (H100/H200) | GTC 2022 | 2023–24 | HGX 8-GPU | H100 rent ~$2.88/hr in Oct 2026, rising in 2026 | `ws-valuecapture.md` §1.2 | [R] |
| Blackwell (B200/GB200) | GTC Mar 2024 | 2024–25 | GB200 NVL72 | ~6M Blackwell GPUs shipped in the first four or five production quarters (per GTC DC, Oct 2025) | [Investing.com](https://www.investing.com/news/transcripts/nvidia-at-gtc-october-accelerating-ai-and-computing-innovation-93CH-4314585) | [R] |
| Blackwell Ultra (B300/GB300) | GTC 2025 | H2 2025 → FY27 | GB300 NVL72 | "Continued growth of Blackwell Ultra" in Q3 FY27 | [CFO commentary](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000088/q3fy27cfocommentary.htm) | [V] |
| **Vera Rubin** | GTC 2025 (as "NVL144"); GTC 2026 detail | **Shipping in Q3 FY27 (Aug–Oct 2026)**; ~$20B in its first quarter | **Vera Rubin NVL72** | "Fastest product ramp in the company's history"; hyperscalers in production in ~1 month | [Q3 FY27 PR](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000088/q3fy27pr.htm); call coverage | [V] (ramp size [R]) |
| **Rubin Ultra** | GTC 2025; shown at GTC 2026 | **H2 2027** | **Kyber** rack (NVL144 first; NVL576 configuration contested in coverage); 1TB HBM4e | Rack estimated at ~$21M (`ws-valuecapture.md`) [R] | [Heise](https://heise.de/-11213103); [HPCwire](https://www.hpcwire.com/aiwire/2026/03/18/huang-shares-nvidia-roadmap-showing-more-chips-nvl1152-scale-up-cpo/); [TweakTown](https://www.tweaktown.com/news/110521/nvidia-updates-roadmap-with-new-details-on-its-next-gen-gpu-feynman-coming-in-2028/index.html) | [R] |
| **Feynman** | GTC 2025 (name); GTC 2026 detail | **2028** | Kyber main scale-up, toward NVL1152; Rosa CPU; BlueField-5; die stacking and custom HBM; co-packaged optics | Reaffirmed "on track" for 2028 on the Q3 FY27 call | [Tom's Hardware](https://www.tomshardware.com/pc-components/gpus/nvidia-updates-data-center-roadmap-with-rosa-cpu-and-stacked-feynman-gpus-optical-nvlink-groq-lpus-with-nvfp4-and-nvlink-also-on-deck); [TechNews](https://technews.tw/2026/03/18/nvidia-gtc-2026-chips/); [Monoist](https://monoist.itmedia.co.jp/mn/articles/2603/18/news054.html) | [R] |
| Post-Feynman | — | 2029+ | — | No public name or date found | — | — |

**Cadence [R/B].** Nvidia moved to a **one-year rhythm** for data-center architectures, publicly from Computex 2024 [B]. Coverage of GTC 2026 confirms an annual update cadence ([TweakTown](https://www.tweaktown.com/news/110521/nvidia-updates-roadmap-with-new-details-on-its-next-gen-gpu-feynman-coming-in-2028/index.html)) [R].

**Performance-per-cost claims (vendor) [R].** Nvidia claims up to **~10× lower cost per token** for Rubin vs Blackwell (`ws-valuecapture.md` §1.2). Earlier generations carried similar order-of-magnitude marketing claims [B]. Pricing at AWS (Rubin $25.83 vs B300 $16.15 per GPU-hr, **+60% for ~2.6× FP4 compute**) [R] means **price per unit of compute falls ~38% per generation even at the newest tier** [I].

### 4.2 Depreciation policies (what owners assume) [V]

| Owner | Server/GPU life policy | Change and stated reason | Source |
|---|---|---|---|
| Amazon | **5–6 years** | 2024: 5 → 6 yrs. 2025: a subset **6 → 5 yrs** "due to the increased pace of technology development, particularly in... AI and ML"; +$1.4B D&A, −$1.0B net income in 2025 | [10-K 2025](https://www.sec.gov/Archives/edgar/data/1018724/000101872426000004/amzn-20251231.htm) |
| Alphabet | **6 years** (servers and network equipment) | Relies on "expected technology advancements" | [10-K 2025](https://www.sec.gov/Archives/edgar/data/1652044/000165204426000018/goog-20251231.htm) |
| Meta | **5.5 years** (most servers and network assets) | Increased effective 1 Jan 2025 | [10-K 2025](https://www.sec.gov/Archives/edgar/data/1326801/000162828026003942/meta-20251231.htm) |
| Microsoft | **2–6 years** (servers and network equipment) | — | [10-K FY2026](https://www.sec.gov/Archives/edgar/data/789019/000119312526323660/msft-20260630.htm) |
| CoreWeave | **6 years** (technology equipment) | 5 → 6 yrs effective 2023, citing "advancements in hardware performance, software optimization" | [10-K 2025](https://www.sec.gov/Archives/edgar/data/1769628/000176962826000104/crwv-20251231.htm) |
| Nebius / Oracle | 5 yrs (raised from 4 in 2026) / 6 yrs | — | `ws-valuecapture.md` §6.3 [V] |
| Contrast: AerCap aircraft | **25 yrs to 15% residual** | — | [20-F 2025](https://www.sec.gov/Archives/edgar/data/1378789/000162828026007513/aer-20251231.htm) |

**Vendor view [R]:** Huang has said GPUs now "last 8 years or more" (GTC Berlin 2026), per `ws-valuecapture.md` §6.3.

**Market evidence [R]:**
- A100s still rent at ~$1/hr six years after launch.
- H100 rents rose ~44% between Dec 2025 and Oct 2026.
- Used H100 prices retain ~60–90% of 2023 prices after ~3 years (vendor-sourced, wide dispersion).
- Sources: `ws-valuecapture.md` §§1.2, 7.

### 4.3 Front-loading of rental value under cadence-driven price decay [I]

Share of a 6-year rental stream earned in years 1–3, for a constant annual decline in the GPU-hour price (utilisation held constant):

| Annual GPU-hour price decline | Years 1–3 share | Years 4–6 share | Year-6 price as % of year 1 |
|---|---|---|---|
| 10% | 57.8% | 42.2% | 59% |
| 15% (`ws-valuecapture` base) | 62.0% | 38.0% | 44% |
| 20% (A100 observed ~−20%/yr over 6 yrs) | 66.1% | 33.9% | 33% |
| 30% | 74.5% | 25.5% | 17% |
| 40% | 82.2% | 17.8% | 8% |

**Interpretation [I]**
1. Under the annual cadence, **value is concentrated in the first two to three years**, before the generation after next ships. A Vera Rubin fleet deployed in late 2026 faces Rubin Ultra in H2 2027 and Feynman in 2028.
2. The policy lives of 5–6 years are defensible **only if scarcity persists** (2026's pattern). If supply catches up, the 30–40% rows apply and **years 4–6 contribute little**. The **residual** (resale or redeployment) then becomes a minor part of value, unlike aircraft.
3. **Power-slot obsolescence.** In a power-constrained world the binding constraint is the megawatt, not the chip. An old GPU is retired when the **margin per kW** of the newest generation, net of its capital charge, exceeds the old GPU's margin per kW, even if the old GPU still works. Each generation raises tokens per watt sharply (vendor claims). The owner of the power slot (the cloud or landlord) therefore has a strong incentive to swap hardware every 2–4 years. **An Nvidia-owned fleet located in someone else's powered shell is exposed to that landlord's incentive.** The contract terms on refresh rights are therefore critical and undisclosed.
4. **The cannibalisation conflict.** Every Nvidia launch reduces the earning power of Nvidia-owned older fleets. At a 5–15% retained share, the sale franchise dominates, so Nvidia will keep the annual cadence and accept fleet write-downs. At 25–35% the incentive to slow cadence or extend support becomes material. That is IBM's 1970s dilemma.

### 4.4 Implications for owned-fleet design (recommendations for the model and for the thesis) [I]

| Design lever | Analog | Implication |
|---|---|---|
| **Senior first-dollar take** (reported first ~$5/hr to Nvidia) | Rolls-Royce per-hour fee; tower base rent | Protects Nvidia against price decay up to $5. The cloud takes the next ~$3 as mezzanine, and above ~$8 is shared. The waterfall itself handles much of the cadence risk, *if* the $5 is paid regardless of utilisation |
| **Contract tenor matched to economic life** (multi-year commitments sought) | Tower 5–10-yr non-cancellable terms; CoreWeave ~5-yr weighted-average | Minimum tenor should cover ≥3 years, where 60–75% of value sits |
| **Cascade and redeployment rights** | AWS tiering; aircraft re-leasing | Nvidia should retain rights to move older systems to inference, sovereign or edge markets. Export controls restrict cross-border moves, so redeployment within approved jurisdictions matters |
| **Accounting choice** | Xerox restatement; Adobe J-curve | Operating-lease or service treatment spreads revenue. Sales-type-lease treatment front-loads it. Disclose fleet KPIs early |
| **Leverage and concentration limits** | GE Capital 8:1; Lucent/Boeing single-name losses | Cap single-counterparty exposure; keep the fleet funded mostly by equity/FCF and third-party capital; avoid wholesale funding |
| **Own the long-lived layer, not only chips** | AMT; Nvidia's 20-year leases | Long-lived powered shells capture multi-generation value; chips do not |

---

## 5. Quantitative inputs for the model team

| Parameter | Low | Base | High | Unit | Source | Label |
|---|---|---|---|---|---|---|
| Nvidia FY2027 revenue | 419.8 | 423.7 | 427.6 | $B | Q3 FY27 PR + 9M actual | [I] on [V] |
| Nvidia FY2027 DC revenue | 385 | 393 | 398 | $B | Quarterly CSV + guide | [I] |
| FY2028 revenue growth | 25 | 75 | 80 | % | Guidance (Kress, Nov 2026); Luria low | [V]/[R] |
| FY2030 revenue (consensus) | 774 | 1,100 | 1,230 | $B | TIKR; aggregators | [R] |
| FY2031 revenue (consensus) | 1,005 | 1,200 | 1,230 | $B | aggregators | [R] |
| Big-4 hyperscaler capex 2026 | 720 | 733 | 745 | $B | Company guidance | [R] |
| Hyperscaler capex 2027 | 1,000 | 1,200 | 1,400 | $B | Goldman (Sep 2026); Street ~1.1T | [R] |
| Global AI infra spend ~2030–31 | 1,500 | 1,640 | 4,000 | $B/yr | Bain 2026; Goldman; Nvidia | [R] |
| Nvidia DC revenue / Big-4 capex | 45 | 52 | 55 | % | §1.3 | [I] |
| Bust-year revenue decline (digestion) | −15 | −25 | −37 | % | Lucent/Nortel 2001 | [V] analogs |
| Loss rate on vendor-financing exposure in a bust | 10 | 17 | 27 | % | Nortel / Lucent | [I] from [V] |
| GPU-hour price decline per year | 5 | 15 | 30 | % | `ws-valuecapture` | [R]/[I] |
| Economic life of GPU systems | 4 | 5 | 6 | years | Depreciation policies; Huang "8+" as upper outlier | [V]/[R] |
| Share of 6-yr rent earned in yrs 1–3 | 58 | 62 | 75 | % | §4.3 | [I] |
| Captive-finance pre-tax ROA | 2 | 2.5 | 3 | % | Caterpillar FP | [I] from [V] |
| Owned-infrastructure pre-tax return on assets (AWS-like) | 20 | 22 | 30 | % | AWS 2024–25 | [I] from [V] |
| Retained share of DC output, ~2030 | 0 | 10 | 25 | % | §2 | [S] |
| Retained share of DC output, ~2035–40 | 0 | 15 | 35 | % | §2 | [S] |
| Nvidia DC revenue FY2040 (envelope) | 859 | 2,038 | 3,646 | $B | §2 | [S] |
| Transition-year EPS hit if a large switch to rental | −10 | −30 | −64 | % op income | Adobe FY2013 (−64%) as an extreme | [I] |

---

## 6. What is verified vs reported vs inferred

**Verified (primary SEC documents read in this session, or ≥2 independent outlets)**
- **Nvidia Q3 FY27:** revenue $115.8B; DC $107.6B; Hyperscale $60.1B; AI Clouds/Industrial/Enterprise $47.5B; Q4 guide $130B ±3%; Kress as interim CEO; Vera Rubin NVL72 shipped. Commitments: supply $390B (of which $203B in FY2028), cloud + leases $102B, neocloud revenue-share $32B, guarantees $118B including $105B SB Energy ([PR](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000088/q3fy27pr.htm), [CFO commentary](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000088/q3fy27cfocommentary.htm)).
- **Nvidia historical revenue** FY2015–FY2026 (project CSV built from 10-Ks).
- **Nvidia's demand claims, as claims:** $3–4T by 2030 (Aug 2025; Sep 2026); $500B through 2026 (Oct 2025); ≥$1T through 2027 (Mar 2026); FY2028 growth ~70% (Aug 2026) raised to ~75% (Nov 2026). Each confirmed by multiple outlets.
- **Hyperscaler capex actuals 2023–2025** (10-Ks) and depreciation policies (Amazon, Alphabet, Meta, Microsoft, CoreWeave). Microsoft FY2026 Cloud revenue and RPO; CoreWeave RPO.
- **Analog data:**
  - AWS segment financials;
  - Caterpillar FP;
  - GE Capital 2007 scale and the 2015 exit plan;
  - AerCap–GECAS terms and AerCap 2025 financials and depreciation policy;
  - Lucent and Nortel customer financing, provisions and revenue collapse;
  - Boeing Capital portfolio and United exposure;
  - the Xerox 1997–2001 restatement;
  - Adobe's subscription transition;
  - Arm FY2026;
  - American Tower 2025 lease economics.

**Reported (single outlet or secondary coverage)**
- 2026 hyperscaler capex guidance by company (CNBC and others; not checked against 8-Ks). Microsoft's FY2027 ~$170B.
- Goldman: $1.2T (2027), $1.4T (2028), $765B → $1.64T, and $7.6T cumulative.
- Bain 2026: $6T revenue need by 2031; $1.5T/yr spend; $5–6.5T. Morgan Stanley: $2.9T and the $1.5T gap.
- McKinsey's $6.7T / $5.2T (primary page seen only in search summaries).
- Consensus FY2028–FY2031 figures (they vary by source and date).
- Rubin Ultra H2 2027 / Kyber; Feynman 2028 details; Rubin's ~$20B first quarter.
- GPU price and residual data (via `ws-valuecapture.md`).
- The reported Nvidia ownership terms (via `ws-ownership.md` / `ws-transcript.md`).

**Background [B] (not re-verified in this session)**
- The IBM 1956 consent decree terms and 1996–2001 phase-out; the 1969 unbundling; Itel's collapse and IBM Credit.
- Xerox 914 lease pricing; the 1975 FTC order.
- Rolls-Royce TotalCare history, the 2020 rights issue and the IFRS 15 effect.
- GE's 2008 capital raise.
- Google–Anthropic TPU deal size.
- The Computex 2024 "one-year rhythm" statement; utility allowed returns; Tesla FSD subscription.

**Inferred**
- FY2027 ~$424B and FY2028 ~$741B.
- Big-4 CY totals.
- Nvidia's share of capex.
- The reconciliation test (consensus implies 73% of Goldman's 2031 spend).
- Return metrics for the analogs (AWS 22–30%, Cat 2.5%, AMT 0.17 turnover).
- The front-loading table.
- The success-condition scorecard.
- The cannibalisation and power-slot arguments.

**Speculation**
- All FY2029–FY2040 scenario envelopes.
- Retained-share paths.
- Transition EPS effects.

---

## 7. Implications for the thesis: "selling a productive asset monetizes its transfer; retaining ownership monetizes its productivity repeatedly"

1. **The analogs support the thesis's logic, with a duration caveat.**
   - Every successful case monetised productivity repeatedly: IBM's rentals, Xerox's per-copy meter, RR's per-hour fees, AWS, towers and Adobe/Microsoft subscriptions.
   - Each of them either had **long-lived assets** (engines, aircraft, towers, decades-long mainframe relationships) or **near-zero marginal capital** (software).
   - A GPU fleet has neither: ~5–6-year policy lives, 60–75% of rental value in years 1–3 under cadence-driven decay, and residuals that the owner itself erodes with each annual launch.
   - The "repeatedly" in the thesis therefore means **~2–3 high-value years plus a tail**, not decades. `ws-valuecapture.md` puts lifetime Nvidia take at ~**2.45× sale revenue nominal** and ~**1.4× sale gross profit on an NPV basis** in its base case. That is attractive, but not transformational per unit.
2. **The thesis is strongest where the alternative to owning is not selling at all.** In export-controlled overseas markets (the reported Vera Rubin plan; Lutnick's testimony on rented compute in Malaysia/Singapore), ownership lets Nvidia sell productivity where it cannot safely sell transfer. Here the GE-2015 "verticals" logic and the Caterpillar "sales enabler" logic dominate. Low ROA is acceptable because it is incremental.
3. **The thesis is weakest at the cycle peak.** Nvidia is adding ownership, guarantees and residual support **while** hyperscaler capex is roughly doubling for a second year, FCF at Amazon and Alphabet is turning negative, and the credit market for neoclouds is strained (CoreWeave ~11% bonds before its IG loan). Lucent, Nortel, Boeing Capital and GE Capital all show that vendor balance-sheet support **peaks at the worst time**. A 25% revenue drop would turn "monetising productivity repeatedly" into "impairing fleets repeatedly". Lucent's FY2001 provisions were ~27% of prior commitments.
4. **The vendor-owner conflict caps the strategy's size.** Because Nvidia controls the cadence that sets fleet residuals (IBM's position), its owned share must stay **small relative to its sales franchise**, or it will face pressure to slow innovation. The base-case envelope (5–15% retained by ~2030) reflects this.
5. **Where the thesis likely goes next [S].** If Nvidia wants durable, utility-like recurring value, the long-lived layers are the better ownership targets: **powered land and shells, 20-year leases, grid interconnects**, and **software and token services across the whole installed base** (CUDA/AI Enterprise/NIM, the Hugging Face platform, DGX Cloud Lepton). These are the tower/Arm/Microsoft parts of the analog set. Short-lived GPU title is the Xerox/IBM part, which worked brilliantly until competition, regulation or generational change arrived. The 10-Q already shows Nvidia moving into the long-lived layer: $74B of uncommenced leases of up to 20 years, the $105B campus guarantee, and the stated aim to "support multiple generations of NVIDIA compute".
6. **Forecasting stance for 2027–2040 [I].** Model Nvidia as a **seller with a growing recurring overlay**, not as a converted lessor:
   - DC revenue envelopes of $0.9T / $2.0T / $3.6T by FY2040 (bear / base / bull);
   - a retained-ownership share of roughly 0–3% / 10–20% / 25–35%;
   - explicit bust-year stress (−25% revenue, 17–27% loss on financing exposure, accelerated fleet depreciation);
   - an accounting J-curve if the retained share rises fast.

---

## 8. Open questions and data gaps

1. **Re-verify the [B] analogs with primary or academic sources** (search budget exhausted):
   - IBM 1956 decree text (DOJ) and Itel's 1979–81 losses;
   - Xerox 914 pricing and 1959–1966 revenue;
   - Rolls-Royce TotalCare share of the fleet, the 2020 rights issue size, and LTSA balances;
   - GE's 2008 capital raise.
2. **Bain 2026 and Goldman Sep 2026 primary documents.** Confirm the $1.5T (2031) and $1.64T (2031) spend figures and their scope (do they include power and shells?).
3. **Scope of Nvidia's "$3–4T"** (annual vs cumulative; IT only vs total data-center build including power). Nvidia's own wording should be read in the Q2 FY26 transcript PDF.
4. **Hyperscaler 2027 capex numbers** (Jan–Feb 2027 calls) and whether Microsoft's 25-year lease accounting change distorts comparisons.
5. **Contract terms of the Nvidia ownership plan:** whether the $5 take is utilisation-independent; refresh and redeployment rights; tenor; accounting (operating vs sales-type lease).
6. **Consensus for FY2029–FY2031** from a primary consensus provider (FactSet/LSEG/Visible Alpha), dated after 17 Nov 2026.
7. **Post-Feynman roadmap** (2029–2030). Any sign of cadence lengthening, which would materially improve owned-fleet economics.
8. **Whether Nvidia will disclose fleet KPIs.** This is the Adobe precedent for market acceptance.
