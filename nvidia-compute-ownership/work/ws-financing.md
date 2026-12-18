# Workstream: AI infrastructure financing and Nvidia as financier ("Bank of Nvidia")

**Research date:** 18 Dec 2026. Anything after early 2026 comes from live search or from SEC EDGAR documents downloaded today, not from memory.
**Labels:**
- `verified_fact`: a primary source (SEC filing, company release, pricing term sheet) or at least two independent credible outlets.
- `reported`: a single credible outlet, or anonymous-source reporting.
- `inference`: my own analysis built on facts.
- `speculation`: forward-looking.

**Access caveat:** WebFetch could not resolve any non-SEC host from this session. That includes cnbc.com, nvidianews.nvidia.com, bis.org, tikr.com and thenextweb.com, all of which failed DNS. Non-SEC facts below therefore come from search-engine syntheses of the cited pages. I list the URLs, but I could not open them to check exact wording. SEC documents were downloaded with curl and read directly:
- Nvidia 10-Ks FY2016–FY2026 and 10-Qs through Q3 FY27;
- Nvidia 13F-HR filings, Q3 2025 to Q3 2026;
- Nvidia June 2026 bond pricing term sheet (FWP);
- CoreWeave Q3 2026 10-Q;
- Broadcom FY2026 10-K.

**Fiscal-year key:** Nvidia FY2027 = Feb 2026 to Jan 2027. Q3 FY27 ended **25 Oct 2026**, and its 10-Q was filed late, on **9 Dec 2026**.

Primary-document links used throughout:
- Nvidia Q3 FY27 10-Q: https://www.sec.gov/Archives/edgar/data/1045810/000104581026000101/nvda-20261025.htm (hereafter "Q3 FY27 10-Q")
- Nvidia Q2 FY27 10-Q: https://www.sec.gov/Archives/edgar/data/1045810/000104581026000075/nvda-20260726.htm
- Nvidia Q1 FY27 10-Q: https://www.sec.gov/Archives/edgar/data/1045810/000104581026000052/nvda-20260426.htm
- Nvidia FY26 10-K: https://www.sec.gov/Archives/edgar/data/1045810/000104581026000021/nvda-20260125.htm
- Nvidia Q3 FY26 10-Q: https://www.sec.gov/Archives/edgar/data/1045810/000104581025000230/nvda-20251026.htm
- Nvidia Q3 FY27 CFO commentary: https://www.sec.gov/Archives/edgar/data/1045810/000104581026000088/q3fy27cfocommentary.htm
- Nvidia 13F-HR (Q3 2026, filed 16 Nov 2026): https://www.sec.gov/Archives/edgar/data/1045810/000104581026000084/information_table.xml
- Nvidia June 2026 notes FWP: https://www.sec.gov/Archives/edgar/data/1045810/000119312526271326/d49394dfwp.htm
- CoreWeave Q3 2026 10-Q: https://www.sec.gov/Archives/edgar/data/1769628/000176962826000465/crwv-20260930.htm
- Broadcom FY2026 10-K: https://www.sec.gov/Archives/edgar/data/1730168/000173016826000094/avgo-20261101.htm

---

## 0. Executive summary

1. **Nvidia is now a large-scale financier of its own demand, and the filings say so.** At 25 Oct 2026 the Q3 FY27 10-Q shows:
   - **$114B of equity investments** plus **$20B of equity commitments**;
   - **$118.0B of maximum guarantee exposure** ($105B of it for SB Energy/OpenAI's PORTS-Pike campus);
   - **$32B of neocloud capacity buy-back commitments**, which carry a **revenue-share** feature;
   - **$81.0B of receivables** at 64 days DSO, with payment terms of up to one year for some investment-grade customers.

   Together, equity, commitments, guarantees and neocloud buy-backs come to ≈ **$284B**, about **1.07× shareholders' equity of $266.7B** (`verified_fact` components; ratio is `inference`). Twelve months earlier the same items were ≈ $8B of private equity stakes, $0.86B of guarantees and $26B of cloud agreements.
2. **Non-marketable (private) equity went from rounding error to a major asset.** It was **$0.08B (FY2020) → $3.4B (Jan 2025) → $22.3B (Jan 2026) → $61.7B (Oct 2026)**, plus $3.9B of equity-method stakes in "infrastructure financiers". Marketable equity went from $12.9B to $44.2B over FY27 YTD (`verified_fact`). Equity gains of **$25.5B in 9M FY27** were a material part of net income (`verified_fact`).
3. **The marquee customer deals were resized, not abandoned.**
   - **OpenAI:** the "up to $100B" LOI (Sep 2025) was never made definitive. Nvidia instead put **$30B** into OpenAI's Feb 2026 round, and in Aug 2026 took on **$105B of lease credit support** at PORTS-Pike.
   - **Anthropic:** about **$10B** went in by early 2026, plus a **~$10B IPO private placement** (≈120.5M shares at $83) in Nov 2026. Nvidia disclosed a **$12.7B unrealized gain** in Nov 2026 on one private stake, which CNBC's source says is Anthropic.
   - **xAI:** the stake became **130.5M SpaceX shares worth $19.7B** at 30 Sep 2026, now Nvidia's largest listed holding.
4. **"Circular financing" is the core bear critique.** It comes from Burry (depreciation; $176B understatement claim), from short sellers comparing Nvidia to Lucent and Nortel, and from the BIS, which calls these structures "shadow borrowing". Nvidia's Nov 2025 memo rebutted it by saying investments were small ($3.7B in the quarter) and that it used no SPVs. **That rebuttal is now out of date.** By Q3 FY27 Nvidia guarantees SPV lessors, holds credit derivatives and equity-method stakes in financiers, and buys back capacity under revenue-share terms (`inference` from `verified_fact` filings).
5. **GPU-backed credit split in two during 2026.**
   - **Contracted, ring-fenced, investment-grade-offtaker paper is cheap.** CoreWeave's $4.3B DDTL 4.5 priced at SOFR+300 (~7.4%) and was rated Fitch A-, Moody's Baa1 and DBRS A(low). DDTL 4.0 priced at SOFR+225. Meta's Hyperion bonds were rated A+ at 6.58%.
   - **Corporate neocloud credit is distressed.** CoreWeave's 9.75% 2031 notes yielded **~17.9%** on 25 Nov 2026. Oracle (BBB-) bonds yielded ~8.5–9%, with CDS of ~375–400bp.

   For thesis purposes the spread between Nvidia's own funding cost (~5.4–6%) and sub-investment-grade neocloud funding (9–18%) is **~400–1,200bp**. That gap is the balance-sheet arbitrage that makes "Nvidia owns the servers" economically rational (`inference`).
6. **Nvidia has capacity, but less than its cash pile suggests.**
   - Cash plus marketable debt securities is **$53.5B**, alongside **$44.2B** of marketable equity. Debt is **$32.4B**, after a **$25B bond issue in June 2026** at T+20–65bp.
   - Q3 FY27 FCF was **$43.8B** (9M: **$113.7B**).
   - 9M uses were **$62.1B** of buybacks, **$12.3B** of dividends and **$58.1B** of equity purchases. These exceeded FCF, and debt filled the gap.
   - Ratings: **Moody's Aa1 (stable, cut from positive 18 Nov 2026)** and **S&P AA on CreditWatch Negative (25 Nov 2026)**. Nvidia's 5-year CDS rose from ~39bp (end 2025) to a record ~146–147bp (Nov 2026).
7. **Rates are higher, not lower.** The Fed **hiked** 25bp to **4.00–4.25% on 9 Dec 2026** (second hike of 2026; median dot 4.6% for end-2027). The 10-year Treasury is ~**4.84–4.98%** (15–17 Dec), the IG OAS **1.03%** and the HY OAS **3.89%** (16 Dec). A higher discount rate penalises long-dated rental annuities relative to upfront sales, which is a headwind to the "own compute" model (`inference`).

---

## 1. Nvidia's balance sheet: from cash hoard to investment book

### 1.1 Time series (all `verified_fact` from the 10-K/10-Q cited unless noted; $B)

| Period end | Cash + cash equiv. + marketable securities | of which marketable equity | Non-marketable equity securities (measurement alternative) | Equity-method stakes | Long-term debt (carrying) | Source |
|---|---|---|---|---|---|---|
| Jan 2016 (FY16) | 5.04 | – | n/a (immaterial) | – | n/a | FY16 10-K |
| Jan 2017 (FY17) | 6.80 | – | n/a | – | n/a | FY17 10-K |
| Jan 2018 (FY18) | 7.11 | – | n/a | – | n/a | FY18 10-K |
| Jan 2019 (FY19) | 7.42 | – | n/a | – | n/a | FY19 10-K |
| Jan 2020 (FY20) | 10.90 | – | 0.077 ("investment in non-affiliated entities") | – | n/a | FY21 10-K |
| Jan 2021 (FY21) | 11.56 | – | 0.144 | – | n/a | FY21 10-K |
| Jan 2022 (FY22) | 21.21 | 0.058 (public) | 0.208 | – | n/a | FY22 10-K |
| Jan 2023 (FY23) | 13.30 | 0.011 | 0.288 | – | n/a | FY23 10-K |
| Jan 2024 (FY24) | 26.0 | n/a | 1.321 | – | n/a | FY24/FY25 10-K |
| Jan 2025 (FY25) | 43.2 | n/a | 3.387 | – | n/a | [FY25 10-K](https://www.sec.gov/Archives/edgar/data/1045810/000104581025000023/nvda-20250126.htm) |
| Oct 2025 (Q3 FY26) | n/a | n/a | 8.187 | – | n/a | Q3 FY26 10-Q |
| **Jan 2026 (FY26)** | **62.6** (10.6 cash + 39.1 debt securities + 12.9 equity) | 12.886 | **22.251** | – | 7.469 (+0.999 short-term) | FY26 10-K / Q3 FY27 10-Q comparatives |
| Apr 2026 (Q1 FY27) | n/a | 30.237 | 42.336 (net additions in Q1: $17.9B) | (non-marketable total 43.364) | n/a | Q1 FY27 10-Q |
| Jul 2026 (Q2 FY27) | n/a | 42.783 | 47.898 | (non-marketable total 51.157) | n/a | Q2 FY27 10-Q |
| **Oct 2026 (Q3 FY27)** | **53.5** (cash, equivalents and marketable debt) + **44.2** marketable equity (+4.7 locked-up public equity in other assets) | **44.219** | **61.650** | **3.9** (in "infrastructure financiers"; VIE max loss $4.7B) | **32.371** | Q3 FY27 10-Q |

Notes:
- Pre-FY2020 private holdings were immaterial ("non-affiliated investments" generated only ~$12M of gains in FY2019, per the FY19 10-K). I did not extract exact FY2016–FY2019 balances.
- Roll-forward for 9M FY27 of non-marketable equity (Q3 FY27 10-Q Note 6): opening **$22.251B**, net additions **+$46.436B**, unrealized gains **+$8.308B**, reclassified to public on IPO or acquisition **−$13.349B** (e.g., SpaceX/xAI; `inference`), impairments **−$1.996B** (of which **−$1.846B in Q3**), closing **$61.650B**. Cumulative gross unrealized gains on held positions are $9.9B; cumulative gross losses and impairments $2.2B.
- **Subsequent event:** "In November 2026, one of our non-marketable equity securities had an estimated unrealized gain of **$12.7 billion**, based on an observable transaction" (Q3 FY27 10-Q). CNBC, citing a person familiar, says this is the **Anthropic** stake, with the IPO as the observable transaction ([CNBC 9 Dec 2026](https://www.cnbc.com/2026/12/09/nvidia-files-delayed-10-q-after-jensen-huang-return.html)). The figure is `verified_fact`; the attribution is `reported`.
- The MD&A states "**equity investments of $114 billion and equity investment commitments of $20 billion** as of October 25, 2026", plus **$11B** purchased or committed between 25 Oct and 7 Dec 2026 (`verified_fact`). The trend:

| Date | Equity investments | Equity commitments | Source |
|---|---|---|---|
| Oct 2025 | n/a | $6.5B (incl. $5B Intel) | Q3 FY26 10-Q |
| Jan 2026 | n/a | $11.4B | FY26 10-K |
| Jul 2026 | $99B | $25B | Q2 FY27 10-Q |
| Oct 2026 | $114B | $20B | Q3 FY27 10-Q |

- **Correction to ws-transcript.md:** the $216M (Q3) and $250M (9M) fair-value losses in the 10-Q relate to a **$1.0B-notional equity forward contract**, not to the guarantees. The guarantee **credit-derivative asset is $450M** and the liability is "not significant" (Q3 FY27 10-Q Note 8). Nvidia also holds **$4.8B notional of public-company warrants** received in Q2 FY27 (fair value $501M), with net valuation losses of $323M in Q3 and $625M in 9M (`verified_fact`).

### 1.2 Cash-flow capacity (`verified_fact` unless noted)

| $B | FY2024 | FY2025 | FY2026 | Q3 FY27 | 9M FY27 |
|---|---|---|---|---|---|
| Operating cash flow | 28.09 | 64.09 | 102.72 | 48.25 | 122.68 |
| Capex (PP&E and intangibles) | 1.07 | 3.24 | 6.04 | 4.42 | 8.86 |
| Free cash flow (company definition) | ~27.0 (`inference`) | ~60.9 (`inference`) | ~96.7 (`inference`) | **43.78** | **113.67** |
| Share repurchases | 9.53 | 33.71 | 40.09 | 22.2 | 62.1 (303M shares) |
| Dividends | n/a | n/a | n/a | 6.0 | 12.3 (quarterly dividend raised from $0.01 to **$0.25** on 18 May 2026) |
| Purchases of equity securities | 0.86 (non-marketable) | 1.49 (non-marketable) | 17.50 (non-marketable) | n/a | **58.10** (all equity) |
| Proceeds from equity sales | n/a | n/a | n/a | n/a | 9.49 |
| Debt issued (net) | – | – | – | – | 24.90 |

Sources: FY24–FY26 10-K cash-flow statements; Q3 FY27 10-Q; [Q3 FY27 CFO commentary](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000088/q3fy27cfocommentary.htm).

- **Buyback authorization remaining:** $227.3B. The board added $80B in May 2026 and $150B in Sep 2026.
- **Capital-return policy:** Kress on the Q3 call: Nvidia returned ~65% of FCF YTD, intends to return "excess free cash flow after strategic uses", and called buybacks a "super top priority" (`reported`, e.g. [emergent.sh](https://emergent.sh/news/nvidia-q3-revenue-hits-115-8b-projects-130b), [borsite](https://borsite.net/en/nvidia-q3-fiscal-2027-earnings-commitments-kress/)). The 65% figure checks against the filing: (62.1 + 12.3) / 113.7 = 65% (`inference`, consistent).
- **Q4 FY27 revenue guidance:** ~$130B ±3% (`reported`, multiple outlets).
- **Inference: Nvidia is cash-flow-constrained at the margin, not cash-rich.**
  - In 9M FY27, capital returns ($74.4B) plus net equity purchases ($48.6B) totalled $123B, against $113.7B of FCF. The **$25B June bond** filled the gap.
  - Cash plus marketable debt securities *fell* from $56.6B (Q2) to $53.5B (Q3).
  - "Owning compute" competes directly with buybacks for the same FCF.
  - StoneX's estimate of ~$31B a year of Rubin revenue moving to rentals (`reported`) would equal ~18% of annualized Q3 FCF ($175B), before counting the capex Nvidia would then fund itself.

### 1.3 Debt and credit ratings

| Item | Detail | Source | Label |
|---|---|---|---|
| June 2026 notes | **$25.0B** across 7 tranches, priced 15 Jun 2026. First corporate bond sale in ~5 years. Order book ~$85B. | [FWP term sheet](https://www.sec.gov/Archives/edgar/data/1045810/000119312526271326/d49394dfwp.htm); [Reuters via StreetInsider](https://www.streetinsider.com/Reuters/Nvidia+to+raise+$25+billion+in+first+corporate+bond+sale+in+five+years/26645322.html) | `verified_fact` |
| Tranche detail | Coupon / YTM / spread: 2028 4.25% / 4.273% / T+20; 2029 4.35% / 4.367% / T+25; 2031 4.50% / 4.543% / T+35; 2033 4.75% / 4.776% / T+45; **2036 4.95% / 4.973% / T+50**; 2046 5.55% / 5.581% / T+60; 2056 5.625% / 5.628% / T+65. Principal $3.5B / 3.5 / 4.0 / 3.5 / 4.0 / 3.0 / 3.5B. Benchmark 10-year UST yield at pricing: 4.473%. | FWP; Q3 FY27 10-Q Note 9 | `verified_fact` |
| Ratings at issue | **Moody's Aa1 (Positive); S&P AA (Stable)** | FWP | `verified_fact` |
| Total debt (25 Oct 2026) | $32.371B carrying ($15.0B due in 1–5 years, $7.5B in 5–10 years, $10.0B beyond 10 years). Fair value $29.4B. The 3.20% 2026 notes were repaid in Q3. **CP program $25B, none outstanding.** | Q3 FY27 10-Q | `verified_fact` |
| Moody's | Confirmed Aa1 and cut the outlook to **stable from positive** after market close on 18 Nov 2026, tied to Huang's resignation. After his reinstatement it said the rating and outlook were unaffected. It had upgraded Nvidia to Aa1 in Jan 2026. | [cryptobriefing](https://cryptobriefing.com/moodys-lowers-nvidia-outlook-stable/); [investinglive](https://investinglive.com/stocks/s-p-puts-nvidia-s-aa-rating-on-watch-for-a-possible-cut-as-moody-s-holds-steady/) | `reported` (multiple secondary outlets; agency release not read) |
| S&P | **AA placed on CreditWatch Negative**, 25 Nov 2026, citing governance and reliance on Huang. Any cut expected to be limited to **one notch (to AA-)**. | [Bloomberg Gov](https://news.bgov.com/artificial-intelligence/nvidia-at-risk-of-rating-cut-by-s-p-over-governance-concerns-3); [NST](https://www.nst.com.my/amp/business/corporate/2026/11/1586014/sp-flags-nvidia-board-risks-puts-rating-downgrade-watch); [24/7 Wall St](https://247wallst.com/investing/2026/11/26/nvidias-reliance-on-huang-could-now-hurt-its-credit-rating/) | `verified_fact` (≥2 outlets) |
| 5-year CDS | ~39bp at end 2025, record **~146bp on 20 Nov** and **147.27bp intraday on the S&P watch day**, ~135.7bp later (ICE data via press) | [cryptobriefing](https://cryptobriefing.com/nvidia-credit-default-swaps-sp-rating-watch/); [The Factum headline](https://thefactum.ai/articles/f9a7bf51-93fd-4b2f-ba50-ffe8a8e4b0f6) | `reported` |
| Covenants | In compliance. Notes are senior unsecured; subsidiary liabilities are structurally senior. | Q3 FY27 10-Q | `verified_fact` |

**Inference:** Nvidia's marginal 10-year unsecured cost is about **5.4–6.0%**: 10-year UST ~4.9% plus a spread of 50bp (the June issue level) to ~100bp (if bond spreads tracked part of the CDS widening). I found no secondary-market quote for the 2036 notes after November.

---

## 2. Equity investments in customers and partners: deal-by-deal

### 2.1 Positions disclosed on 13F (primary: Nvidia 13F-HR filings) — `verified_fact` for share counts and values

| Issuer | 30 Sep 2025 shares | 31 Dec 2025 | 31 Mar 2026 | 30 Jun 2026 | **30 Sep 2026 shares (value)** | Implied cost / note |
|---|---|---|---|---|---|---|
| **SpaceX (Class A)**, from xAI | – | – | – | 122.76M ($20.98B) | **130.47M ($19.68B)**, largest holding | From a reported **$10B** xAI Series E investment (Jan 2026), swapped into SpaceX shares when SpaceX acquired xAI (Feb 2026) (`reported`) |
| **Intel** | – | 214.78M ($7.93B) | 214.78M ($9.48B) | 214.78M ($29.99B) | **161.08M ($19.37B)** | **$5B at $23.28/share**, closed 26 Dec 2025. **~53.7M shares (25%) sold in Q3 2026.** |
| **CoreWeave** | 24.28M ($3.32B) | 24.28M ($1.74B) | 47.21M ($3.66B) | 47.21M ($4.70B) | **47.21M ($4.11B, ≈$87.12/share)** | Pre-IPO stake, plus **$2.0B at $87.20 (~22.9M shares) in Jan 2026**. The 30 Sep 2026 price is ≈ Nvidia's 2026 entry price. |
| **Coherent** | – | – | 7.79M ($1.86B) | 7.79M ($3.07B) | **7.79M ($2.24B)** | Bought in Q1 2026 (amount not separately confirmed) |
| **Synopsys** | – | 4.82M ($2.26B) | 4.82M ($1.91B) | 4.82M ($2.15B) | **4.35M ($1.89B)** | $2B at ≈$414.79 (implied) |
| **Nokia (ADR)** | – | 166.39M ($1.08B) | 166.39M ($1.34B) | 166.39M ($2.21B) | **72.86M ($0.74B)** | **$1B at $6.01**. **56% sold in Q3 2026.** |
| **Nebius** | 1.19M ($0.13B) | 1.19M ($0.10B) | 1.19M ($0.12B) | 1.19M ($0.33B) | **1.19M ($0.28B)** | The **$2B** investment of Mar 2026 does *not* appear as common shares on 13F. It is presumably held as convertible or preferred instruments (`inference`). The 10-Q shows $3.47B of "debt securities convertible into publicly held equity" and $10.5B of "unregistered warrants and preferred stock convertible into common stock in public companies". |
| Applied Digital, Arm, Recursion, WeRide | small (Q3 2025) | exited/not listed | – | – | – | – |
| Generate Biomedicines | – | – | 0.83M | 0.83M | 0.83M ($0.01B) | – |
| **Total 13F value** | **$3.84B** | **$13.10B** | **$18.37B** | **$63.44B** | **$48.33B** | 13F values are point-in-time. |

13F sources: [Q3 2025](https://www.sec.gov/Archives/edgar/data/1045810/000104581025000219/information_table.xml), [Q4 2025](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000011/information_table.xml), [Q1 2026](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000042/information_table.xml), [Q2 2026](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000065/information_table.xml), [Q3 2026](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000084/information_table.xml).

Corroboration: Intel close and price per [Yahoo/Intel 8-K coverage](https://finance.yahoo.com/news/nvidia-finalizes-roughly-4-5-155937431.html). CoreWeave $2B at $87.20 per CoreWeave Q3 10-Q, [Bloomberg 26 Jan 2026](https://www.bloomberg.com/news/articles/2026-01-26/nvidia-invests-another-2-billion-in-coreweave-offers-new-chip) and [TechCrunch](https://techcrunch.com/2026/01/26/nvidia-invests-2b-to-help-debt-ridden-coreweave-add-5gw-of-ai-compute). Nokia $6.01 per [Inderes](https://www.inderes.fi/en/analyst-comments/nvidia-sold-over-half-of-its-nokia-stake-after-share-price-peak). Q3 sales per [Yahoo](https://finance.yahoo.com/markets/stocks/articles/nvidia-sold-quarter-intel-shares-190610594.html) and [Benzinga](https://www.benzinga.com/trading-ideas/movers/26/11/63346535/intel-extends-slide-as-nvidia-trims-stake-25-shareholder-suit-adds-pressure).

**Inference:** Nvidia is now *monetising* strategic stakes. Selling Intel and Nokia stock that had roughly quintupled raised cash: 9M FY27 proceeds from equity sales were $9.5B. This makes it a recycling investor, not a passive holder. Strategic ties (e.g., the Intel x86/NVLink partnership) survive smaller stakes.

### 2.2 Private and other strategic investments

| Counterparty | Amount / terms | Date | Status (as of 18 Dec 2026) | Source | Label |
|---|---|---|---|---|---|
| **OpenAI** | LOI for "up to $100B", invested progressively per GW across 10 GW of Nvidia systems | 22 Sep 2025 | **Never made definitive.** The Q3 FY26 10-Q and FY26 10-K said "letter of intent… no assurance". Huang (Feb 2026): "never a commitment". In March 2026 he said $100B is "probably not in the cards". | [Nvidia FY26 10-K](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000021/nvda-20260125.htm); [Fortune 2 Feb 2026](https://fortune.com/2026/02/02/jensen-huang-nvidia-ceo-on-openai-investment-never-a-commitment/); [PC Gamer](https://www.pcgamer.com/software/ai/nvidias-jensen-huang-i-think-the-opportunity-to-invest-usd100-billion-in-openai-is-probably-not-in-the-cards) | `verified_fact` |
| **OpenAI** | **$30B** equity in OpenAI's $110B round (Amazon $50B, SoftBank $30B; $730B pre-money). The round was later reported closed at $122B / $852B post. | 27 Feb 2026 | **Funded** (reported as finalized) | [TechCrunch 27 Feb 2026](https://techcrunch.com/2026/02/27/openai-raises-110b-in-one-of-the-largest-private-funding-rounds-in-history/); [Seeking Alpha](https://seekingalpha.com/news/4558700-openai-confirms-110b-funding-round-with-50b-from-amazon-and-30b-from-nvidia-softbank); [Engadget](https://www.engadget.com/ai/openai-secures-another-110-billion-in-funding-from-amazon-nvidia-and-softbank-171006356.html) | `verified_fact` (≥2 outlets) |
| **OpenAI (indirect)** | **$105B cap** on credit-support guarantees for SB Energy's PORTS-Pike campus (≈4.25 GW). 20-year OpenAI leases, nine phases, first in FY2029. Exclusive Nvidia hosting. Option on a further 3.8 GW. Terminates if OpenAI reaches a satisfactory credit rating. OpenAI indemnifies Nvidia. | Aug 2026 | Signed; not yet effective (no lease has commenced) | [8-K 17 Aug 2026](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000069/nvda-20260817.htm); Q3 FY27 10-Q | `verified_fact` |
| **Anthropic** | Up to **$10B** (alongside Microsoft's up to $5B; Anthropic commits $30B to Azure and up to 1 GW of Nvidia systems) | 18 Nov 2025 | Partly funded via the **Series G ($30B at $380B post, 12 Feb 2026)**, which "includes a portion of previously announced investments from Microsoft and NVIDIA". CNBC says Nvidia "said on its February call that it had invested $10 billion". | [Q3 FY26 10-Q](https://www.sec.gov/Archives/edgar/data/1045810/000104581025000230/nvda-20251026.htm); [Anthropic](https://www.anthropic.com/news/anthropic-raises-30-billion-series-g-funding-380-billion-post-money-valuation); [Bloomberg 12 Feb 2026](https://www.bloomberg.com/news/articles/2026-02-12/anthropic-finalizes-30-billion-funding-at-380-billion-value) | Commitment `verified_fact`; amount funded `reported` |
| **Anthropic IPO** | **~$10B private placement** (≈120.5M shares at the $83 IPO price), part of a $26B placement alongside **Alphabet's matching $10B** | 19 Nov 2026 | Agreed and reported on IPO day; closes after the IPO. Anthropic closed at a record $131.40 on 16 Dec (per ws-transcript), which would value that tranche at ≈$15.8B (`inference`). | [Bloomberg 12 Nov 2026](https://www.bloomberg.com/news/articles/2026-11-12/nvidia-s-10-billion-anthropic-ipo-pledge-in-focus-with-ceo-exit); [financefeeds](https://financefeeds.com/alphabet-and-nvidia-to-invest-10-billion-each-in-anthropic-at-its-ipo-price/); [Yahoo](https://finance.yahoo.com/markets/stocks/articles/nvidia-stocks-rise-4-63-173629544.html) | `reported` (multiple outlets; prospectus not read) |
| **Anthropic chip debt** | ~**$17B** debt package (Goldman, Apollo, Blackstone) to buy Nvidia chips. Nvidia **~25% value support**. | 16–17 Dec 2026 | Early talks; likely to close in 2027 | [Investing.com/Reuters](https://www.investing.com/news/stock-market-news/goldman-apollo-in-talks-for-anthropics-17-billion-chip-financing-bloomberg-news-reports-5090601); [Semafor](https://www.semafor.com/article/12/17/2026/anthropics-17b-chip-deal-takes-shape) | `reported` |
| **xAI** | Equity in xAI's **$20B Series E** (Jan 2026). Amount **disputed**: Bloomberg said "as much as $2B" pre-close; later outlets say **$10B**. Separately, Nvidia is an **anchor LP in Valor Compute Infrastructure** (the GPU-lease SPV; Apollo led a $3.5B capital solution for a $5.4B GB200 acquisition and lease to an xAI subsidiary). | Oct 2025 – Jan 2026 | Converted to SpaceX shares (Feb 2026 all-stock merger). 130.47M SpaceX shares at 30 Sep 2026 ($19.68B, 13F). | [xAI](https://x.ai/news/series-e); [SiliconANGLE](https://siliconangle.com/2026/01/06/xai-raises-20b-funding-round-backed-nvidia-cisco/); [Apollo PR](https://www.apollo.com/insights-news/pressreleases/2026/01/apollo-backs-5-4-billion-valor-and-xai-data-center-compute-infrastructure-transaction-with-3-5-billion-capital-solution-3214463); [Yahoo $21B stake](https://finance.yahoo.com/markets/stocks/articles/nvidia-reveals-21-billion-spacex-135000618.html) | 13F position `verified_fact`; cost basis `reported`, **conflicting** |
| **CoreWeave** | Pre-IPO stake plus **$2B at $87.20** (Jan 2026). Plus a **$6.3B** capacity-purchase agreement through 2032 (2025). | Jan 2026 | Held (47.2M shares) | CoreWeave Q3 10-Q; 13F | `verified_fact` |
| **Nebius** | **$2B** investment plus a partnership to build >5 GW by 2030 (Rubin, Vera, BlueField) | 11 Mar 2026 | Funded (instrument type not confirmed) | [Bloomberg 11 Mar 2026](https://bloomberg.com/news/articles/2026-03-11/nvidia-to-invest-2-billion-in-ai-data-center-specialist-nebius); [Nasdaq PR](https://www.nasdaq.com/press-release/nvidia-and-nebius-partner-scale-full-stack-ai-cloud-2026-03-11) | `verified_fact` |
| **Intel** | $5B common at $23.28 | Announced Sep 2025, closed 26 Dec 2025 | 75% retained | 13F; Intel 8-K coverage | `verified_fact` |
| **Nokia** | $1B at $6.01 | Announced Oct 2025 | 44% retained | 13F; Inderes | `verified_fact` |
| **Synopsys** | $2B | Announced Dec 2025 | ~90% retained | 13F | `verified_fact` (share count); price `inference` |
| **Lambda** | Equity in a $480M Series D (2025). **$1.5B GPU leaseback** (Nvidia leases back ~18k GPUs from Lambda; $1.3B over 4 years for 10k servers plus $200M for 8k), making Nvidia Lambda's largest customer. | Feb 2025; Sep 2025 | Ongoing | [RCR Wireless](https://rcrwireless.com/20250908/ai-infrastructure/nvidia-lambda) | `reported` |
| **Crusoe** | Participated in the Series E ($1.4B at $10B valuation, 2025). Later reported participation in a $3.9B Series F (Sep 2026). | 2025–2026 | n/a | [TechCrunch tracker](https://techcrunch.com/2026/01/02/nvidias-ai-empire-a-look-at-its-top-startup-investments/); aggregators | `reported`, low confidence on the 2026 round |
| **Mistral** | Participated in the €1.7B Series C (Sep 2025, €11.7B post). Later reported in a €3B Series D (2026). | 2025–2026 | n/a | TechCrunch tracker; aggregators | `reported` |
| **Nscale** | Participated in the $1.1B round (Sep 2025) and a $433M SAFE (Oct 2025). In 2026 Nscale sought an **Nvidia-guaranteed bridge loan**, which has **not been agreed**. Nscale **paused construction** of its 1.37 GW Monarch campus in West Virginia (tied to Anthropic, ~$45B) in Dec 2026 and expects financing in Q1 2027. | 2025; Dec 2026 | Stalled | [CNBC 11 Dec 2026](https://www.cnbc.com/2026/12/11/the-tech-download-nscale-financing.html); [Latitude Media](https://www.latitudemedia.com/news/nscale-is-pausing-its-neocloud-bid-what-does-that-mean-for-the-market/); [Yahoo](https://finance.yahoo.com/technology/ai/articles/nscale-funding-squeeze-halts-giant-040414614.html) | `reported` (≥2 outlets on the pause: `verified_fact`) |
| **Corning** | Up to **$3.2B** plus a U.S. manufacturing commitment (three plants) | H1 2026 | n/a | [CNBC 9 May 2026](https://www.cnbc.com/2026/05/09/nvidia-embraces-ai-investor-topping-40-billion-in-equity-bets-2026.html) | `reported` |
| **IREN** | Right to invest up to **$2.1B**; IREN to deploy up to 5 GW of Nvidia DSX designs | H1 2026 | n/a | CNBC 9 May 2026 | `reported` |
| **Marvell** | $2B (listed by aggregators, Mar 2026) | Mar 2026 | Not on 30 Sep 13F as common, so unconfirmed | aggregator via search | `reported`, low confidence |
| **Perplexity** | Backer of a $35B-valuation round | Dec 2026 | n/a | ws-transcript | `verified_fact` per that workstream |
| **Hugging Face** | **Acquisition**, ~$11.9B cash (not an investment) | Sep 2026 | Pending; close 1H 2027 | [8-K](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000078/nvda-20260902.htm) | `verified_fact` |
| **Groq; Poolside** | Non-exclusive license plus acqui-hire structures (Groq payment $2.94B in 9M FY27 financing cash flows) | Dec 2025; Aug 2026 | n/a | Q3 FY27 10-Q | `verified_fact` |
| **Equity-method "infrastructure financiers"** | $3.9B carrying value; VIE max loss $4.7B. Likely includes Valor Compute Infrastructure LP (`inference`). | 2026 | n/a | Q3 FY27 10-Q | `verified_fact` (identity `inference`) |
| Venture activity | Nvidia and NVentures were in **121 startup rounds in 2026** (Crunchbase), vs 91 in 2025. **>$40B of 2026 equity bets by May**. | 2026 | n/a | [CNBC 9 May 2026](https://www.cnbc.com/2026/05/09/nvidia-embraces-ai-investor-topping-40-billion-in-equity-bets-2026.html); [dailyaibrief/Crunchbase](https://dailyaibrief.com/news/nvidia-startup-funding-deals-record-2026-OKmpI2ft) | `reported` |

**Reconciliation (`inference`).** Approximate cost basis of known big tickets:

| Holding | Approx. cost basis |
|---|---|
| OpenAI | $30B |
| Anthropic (pre-IPO) | ~$10B |
| xAI/SpaceX | $2–10B |
| Intel | $5B |
| CoreWeave | ~$2.3B+ |
| Nebius | $2B |
| Synopsys | $2B |
| Nokia | $1B |
| Corning | ≤$3.2B |
| IREN | ≤$2.1B |
| Coherent | ~$1–2B |
| **Total** | **≈ $60–70B** |

Against reported equity investments of $114B, the difference is unrealized gains (e.g. Intel at ~5×, SpaceX) plus many smaller rounds. The $20B commitments at 25 Oct 2026 very likely include the ~$10B Anthropic IPO placement; the 10-Q says commitments are to "a frontier lab, infrastructure financiers, and other private companies".

---

## 3. Guarantees, backstops and quasi-lending ("Bank of Nvidia")

### 3.1 How the guarantee book grew (all `verified_fact`, from Nvidia filings)

| Date | Max gross guarantee exposure | Composition | Other vendor-finance items |
|---|---|---|---|
| Oct 2025 (Q3 FY26) | **$0.86B** | One partner's facility lease guarantee (5 years), in exchange for warrants. $470M escrow. | Multi-year cloud service agreements $26B. Investment commitments $6.5B. |
| Jan 2026 (FY26) | **$3.5B** | Facility lease guarantees for several partners (5–7 years), in exchange for warrants. $712M escrow. | Cloud service agreements $27B. Investment commitments $11.4B. |
| Apr 2026 (Q1 FY27) | $3.5B | unchanged | Cloud service agreements $30B |
| Jul 2026 (Q2 FY27) | $3.53B (+ SB Energy entered Aug 2026) | "Land, power and shell guarantees for AI clouds" | **"AI cloud agreements" (neocloud buy-backs) $36B**; data-centre leases for third parties $20B; equity commitments $25B |
| **Oct 2026 (Q3 FY27)** | **$118.0B** | Neocloud land, power and shell **$3.5B**; **SB Energy credit support $105.0B**; **power and systems credit support (two SPE VIEs; GPU systems leased to a third party; 5–20 years) $9.5B** | **Neocloud cloud service agreements $32B** (typically 6-year; **revenue share** with Nvidia "if certain criteria are met"; contingent on neoclouds securing financing; "substantial majority not yet taken effect"). Own cloud service agreements $28B. Data-centre leases not commenced $74B. Supply $390B. **Total commitments $518B.** |

Key Q3 FY27 10-Q language:
- Guarantees "are classified as credit derivatives".
- "Certain guarantee arrangements include fees payable to us."
- "**To date, we have not made any payments related to our guarantees.**"
- On the power and systems guarantees: "we may assume the underlying lease, electric service agreement, or **GPU systems** in the event a guarantee is triggered". This is a contractual path by which Nvidia could end up **owning GPU fleets**.
- Neoclouds "can unilaterally stop providing capacity to us and sell it to third-party customers at more advantageous rates".

**Trend (`inference`):** the neocloud buy-back book was *trimmed* from $36B (Jul) to $32B (Oct) ([Capacity](https://capacityglobal.com/news/nvidia-trims-neocloud-commitments/)). At the same time the guarantee book jumped 33× in one quarter on the single SB Energy/OpenAI deal. Interim CEO Kress (17 Nov 2026) said Nvidia will be "disciplined and selective" and is "rigorously evaluating future investments, commitments, and guarantees". She noted that if a project is delayed "our guarantee doesn't exist anymore". Commentators called this the end of the "Jensen put" ([Yahoo](https://finance.yahoo.com/technology/ai/articles/no-more-jensen-put-ai-203619106.html); [SiliconANGLE](https://siliconangle.com/2026/11/19/what-we-learned-from-nvidias-first-earnings-call-without-jensen-huang/)) (`reported`).

### 3.2 The $500B financing platform (Aug 2026)

| Item | Detail | Source | Label |
|---|---|---|---|
| Announcement | 10 Aug 2026: "strategic partnerships to establish independent compute financing platforms" with **Apollo, BlackRock, Blackstone, Brookfield, Goldman Sachs and KKR** to mobilise **>$500B** of third-party capital over time | [Blackstone PR](https://www.blackstone.com/news/press/nvidia-partners-with-apollo-blackrock-blackstone-brookfield-goldman-sachs-and-kkr-to-establish-ai-compute-infrastructure-financing-platforms-to-mobilize-over-500-billion-of-third-party-capital/); [GlobeNewswire](https://www.globenewswire.com/news-release/2026/08/10/3342187/0/en/nvidia-partners-with-apollo-blackrock-blackstone-brookfield-goldman-sachs-and-kkr-to-establish-ai-compute-infrastructure-financing-platforms-to-mobilize-over-500-billion-of-third-p.html); [Apollo IR PDF](https://ir.apollo.com/_assets/_39164ed8207c0b3ba7eb6f58047b0d8a/apollo/news/2026-08-10_NVIDIA_Partners_with_Apollo_BlackRock_Blackstone_642.pdf) | `verified_fact` |
| Legal form | **MOUs**. "These and other preliminary arrangements may not lead to definitive agreements." Funding is "independently underwritten and provided by the capital providers". "**At our option, we may provide limited residual-value support for a portion of specific projects**." | Q3 FY27 10-Q MD&A | `verified_fact` |
| 25% / $125B | Huang said Nvidia *may* backstop up to **25%** of deals (≈$125B on $500B). This is an option, not a commitment. | [Fortune 11 Aug 2026](https://fortune.com/2026/08/11/nvidia-500-billion-ai-financing/); [Yahoo/Reuters](https://finance.yahoo.com/technology/ai/articles/wall-street-giants-partner-nvidia-163441421.html); [remio](https://www.remio.ai/post/nvidia-offers-a-25-backstop-as-jensen-huang-takes-the-ai-compute-race-to-wall-st) | `reported` |
| Analyst reaction | BofA: "a pivot away from vendor-financing… that drew circularity fire". Wells Fargo: "In the end NVDA is still a part of the financing." Mizuho skeptical. CreditSights: "pro-cyclical and exacerbates boom-bust potential." | [CNBC 11 Aug 2026](https://www.cnbc.com/2026/08/11/nvidia-tries-to-quiet-circular-financing-accusations-wall-street-unsure-it-will-.html); [aiweekly/Bloomberg summary](https://aiweekly.co/alerts/bond-traders-fret-over-70b-in-ai-shadow-credit-backstops) | `reported` |
| First deal | Anthropic ~$17B (Dec 2026, in talks). One less-established source said no platform deal had closed by late 2026. | Bloomberg/Semafor via aggregators | `reported` |

### 3.3 Comparators: how other vendors and hyperscalers backstop AI hardware

| Backstopper | Structure | Size | Source | Label |
|---|---|---|---|---|
| **Broadcom** (Anthropic TPU racks, Oct 2026) | An SPE (VIE, unconsolidated) buys AI racks and leases them over **5 years**. Broadcom provides an **RVG covering 72.5% of the outstanding lease** net of rack value. **Cap $43B**, peaking at ~$40B in Q2 FY28. Also: a loan facility up to $1.5B, swap guarantees up to $5.5B, and the lessee may issue Broadcom **up to $42B of convertible notes** to fund lease payments. | $63B package (BofA, Blackstone, Citi, Morgan Stanley). ~$43.5B first lien. | [Broadcom FY26 10-K Note 14](https://www.sec.gov/Archives/edgar/data/1730168/000173016826000094/avgo-20261101.htm); [Bloomberg 26 Oct 2026](https://www.bloomberg.com/news/articles/2026-10-26/broadcom-arranges-63-billion-deal-to-finance-anthropic-s-chips) | `verified_fact` (10-K) |
| **Broadcom** (existing leasing entity, Jun 2026) | RVG at **85%** of outstanding lease. **Cap $29B** (~$28B peak by Q3 FY27). Plus a **$15.7B secured DDTL** to a customer for rack purchases (5-year tranches). | – | Broadcom FY26 10-K | `verified_fact` |
| **Meta** (Hyperion, Oct 2025) | Beignet Investor LLC (Blue Owl 80% / Meta 20% JV). **$27.3B of 6.581% senior secured bonds due 2049**, priced at **T+225**, rated **A+ (S&P)**. Meta pays a capped residual-value-style payment. Off Meta's balance sheet. Pimco was reportedly anchor (~$18B). | – | [Fortune 31 Oct 2025](https://fortune.com/2025/10/31/metas-27-billion-bet-turns-ai-compute-into-wall-streets-hottest-new-investment/); [The Register](https://www.theregister.com/2025/10/17/meta_blue_owl_hyperion/); [fourweekmba](https://fourweekmba.com/ai-hyperions-27-3b-bond-pays-6-581-above-every-meta-note/) | `verified_fact` (≥2 outlets) |
| **Google** (Fluidstack leases at bitcoin-miner sites) | Google guarantees Fluidstack's lease payments for the base term in exchange for miner warrants or equity. **TeraWulf $1.8B → ~$3.2B (~14% stake); Cipher $1.4B (~5.4%)**; Hut 8 River Bend 15-year, $7B lease with Google backstop. | – | [Fortune 25 Sep 2025](https://fortune.com/crypto/2025/09/25/google-fluidstack-cipher-mining-bitcoin-miner-ai-data-centers/); [Decrypt](https://decrypt.co/341339/google-dives-deeper-bitcoin-mining-backstopping-ai-hosting?amp=1); [Yahoo $7B Hut 8](https://finance.yahoo.com/news/7b-google-backed-deal-sends-162422862.html) | `verified_fact` (Cipher, TeraWulf initial); later figures `reported` |
| **Aggregate** | ~**$70B** of residual-value guarantees off the balance sheets of Nvidia, Broadcom and Meta (Bloomberg summary). BIS Bulletin 140: **$75–100B** of bonds and ABS linked to AI SPVs placed in 2026 to date. | – | [aiweekly](https://aiweekly.co/alerts/bond-traders-fret-over-70b-in-ai-shadow-credit-backstops); [BIS Bulletin 140](https://www.bis.org/publications/bulletin-140-building-ai-credit-structures-and-spillovers.pdf) | `reported` |

**Inference:** Nvidia's reported ~25% value support on Anthropic's $17B is **far thinner** than Broadcom's 72.5–85% RVGs on Anthropic TPU leases. That explains reports that "some lenders wanted more than 25%". It also means Nvidia's *current* off-balance-sheet support per dollar of hardware financed is low. The PORTS-Pike $105B is credit support on land, power and shell, not GPUs. By contrast, the reported Vera Rubin rental model (Nvidia keeps title) is **100% ownership**, so it is a step-change in risk.

---

## 4. The "circular financing" critique and Nvidia's rebuttals

### 4.1 Timeline

| Date | Event | Source | Label |
|---|---|---|---|
| Sep–Oct 2025 | The OpenAI $100B LOI, AMD–OpenAI warrants and Oracle–OpenAI deals prompt the "circular" narrative: Nvidia → OpenAI equity → OpenAI buys Nvidia chips via Oracle and CoreWeave. | (context) | `reported` |
| ~10–11 Nov 2025 | **Michael Burry** (X, then Substack "Cassandra Unchained") argues hyperscalers understate depreciation by extending server lives to 5–6 years while GPUs turn over in 2–3. Estimated understatement of **~$176B for 2026–2028**; Oracle 2028 earnings overstated **26.9%**, Meta **20.8%**. Later he says ~**$879B** of hyperscaler commitments "circle through Nvidia". | [Burry on X](https://x.com/michaeljburry/status/1987918650104283372?lang=en); [Yahoo](https://finance.yahoo.com/technology/ai/articles/michael-burry-sounds-alarm-again-144154784.html); [useluminix summary](https://www.useluminix.com/reports/market-research/michael-burry-ai-thesis) | `verified_fact` (his statements) / figures are his estimates |
| ~22–25 Nov 2025 | **Nvidia's 7-page memo to sell-side analysts** (leaked; reported by Barron's and others). Points: strategic investments of **~$3.7B in Q3 FY26 (~$4.7B YTD)**, "a small slice of revenue"; the "$610B" circular-financing claim is unfounded; Nvidia does **not use SPVs**, does not rely on vendor financing, and has **one disclosed guarantee** with immaterial fair value; **DSO 53 days** (54 the prior quarter); GPU depreciation over 4–6 years at customers is defensible. Burry replies that the memo "reads like a scam" with "straw man arguments". Bernstein calls the explanations "generally reasonable". | [Yahoo "Read Nvidia's rebuttal"](https://finance.yahoo.com/news/read-nvidias-rebuttal-michael-burrys-073704833.html); [The Star 27 Nov 2025](https://www.thestar.com.my/tech/tech-news/2025/11/27/nvidia-rebuts-critics-in-memo-to-analysts-amid-pushback-campaign-); [FA-Mag](https://www.fa-mag.com/news/burry-defends-his-nvidia-criticism-as-company-pushes-back-84984.html?section=3); [Barchart on DSO](https://www.barchart.com/story/news/36330424/why-is-everyone-worried-about-nvidias-days-sales-outstanding-what-that-means-and-why-it-matters-for-nvda-stock) | `verified_fact` (≥2 outlets) |
| Mar 2026 | **BIS Quarterly Review**, "Financing the AI infrastructure boom: on- and off-balance sheet borrowing". It calls SPV/JV structures **"shadow borrowing"**: economically debt-like, off balance sheet, concentrating exposure "more than what their balance sheets suggest". | [BIS QR Mar 2026](https://www.bis.org/publ/qtrpdf/r_qt2603u.htm); [Bloomberg 16 Mar 2026](https://www.bloomberg.com/news/articles/2026-03-16/ai-hyperscalers-shadow-borrowing-bolsters-private-credit-risks) | `verified_fact` (publication); content via press `reported` |
| Aug 2026 | The $500B platform is framed as moving financing *off* Nvidia's balance sheet. Analysts are split on whether it ends circularity (see §3.2). | CNBC 11 Aug 2026 | `reported` |
| Sep 2026 | Huang at Goldman's Communacopia: Nvidia gets roughly **$100 of orders per $1 it commits** (`reported`, single aggregator; unverified). | [useluminix](https://www.useluminix.com/reports/industry-analysis/ai-circular-deals) | `reported`, low confidence |
| Nov 2026 | Burry reiterates a hyperscaler/Nvidia bear case; reports describe Nvidia and Palantir puts. 24/7 Wall St argues **GPU rental prices rising in 2026 undercut the rapid-obsolescence leg** of his thesis (H100 1-year contracts $1.70 → $2.35/hr Oct 2025 → Mar 2026 per SemiAnalysis; B200 $6.58 → $9.76 Jul → Oct 2026 per Ornn). | [24/7 Wall St 15 Nov 2026](https://247wallst.com/investing/2026/11/15/michael-burry-warned-ai-chips-would-lose-value-fast-new-data-suggests-he-was-wrong/); [SemiAnalysis](https://newsletter.semianalysis.com/p/the-great-gpu-shortage-rental-capacity?open=false); [cryptobriefing B200](https://cryptobriefing.com/nvidia-b200-gpu-rental-rates-surge/) | `reported` |
| Dec 2026 | The Q3 FY27 10-Q's $118B guarantees, $114B investments and "elevated" neocloud financing warning revive the critique. TIKR headline: investments and commitments are "54% of its equity… starting to look like GMAC and Ford Motor Credit". Evercore cuts its 2028 neocloud revenue estimate for Nvidia from **$177B to $64B** (PT $184 → $151). BofA PT $280 → $180. 63-analyst consensus PT −28% to $237 within a week. Evercore: neoclouds could be ~29% of Nvidia's expected 2027 sales. | [finviz/Evercore](https://finviz.com/news/432971/evercore-lowers-nvidia-price-target-to-151-as-neocloud-financing-risks-increase); [Stocktwits](https://stocktwits.com/news-articles/markets/equity/nvda-stock-price-targets-cut-by-evercore-bof-a-amid-neocloud-funding-concerns-rising-scrutiny/cN5vv6nR96I); [TIKR headline](https://www.tikr.com/blog/nvidias-investments-and-commitments-are-now-54-of-its-equity-its-starting-to-look-like-gmac-and-ford-motor-credit) | `reported` (≥2 outlets for Evercore and BofA, so `verified_fact` for those PT moves) |
| Other critics | George Noble and Jim Chanos compared Nvidia to Lucent/Nortel-style vendor financing. I found **no primary Chanos statement**. | aggregator | `reported`, low confidence |

### 4.2 Scorecard: the Nov 2025 memo's claims vs the Dec 2026 filings (`inference`)

| Memo claim (Nov 2025) | Status at Q3 FY27 (Oct 2026) per 10-Q |
|---|---|
| Strategic investments ~$3.7B per quarter | Net additions to non-marketable equity of **$15.4B in Q3 FY27 alone**; equity purchases of $58.1B in 9M |
| No SPVs | Guarantees to **two SPE VIEs** that acquire GPU systems ($9.5B), SB Energy VIEs ($105B), and $3.9B of equity-method "infrastructure financier" stakes |
| Not reliant on vendor financing | Payment terms of **90 days to 1 year** for IG customers; AR up from $38.5B to $81.0B; DSO 64 vs 53 |
| One immaterial guarantee | **$118.0B** maximum exposure (credit-derivative asset $450M) |
| DSO in line with history | DSO 64 days ([CFO commentary](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000088/q3fy27cfocommentary.htm)) |

The memo was accurate *when written*. Policy then changed under the AI-capex financing squeeze. The circularity critique is now **substantively fair on scale**. Two points still cut in Nvidia's favour, and both rest on `verified_fact`:
1. Most guarantees are contingent on assets being built and leased, and none have paid out.
2. Gains on stakes (Intel ~5×, SpaceX, Anthropic +$12.7B) show that the equity book has so far **made** money.

---

## 5. GPU-backed and AI-infrastructure debt markets

### 5.1 CoreWeave: the bellwether (primary: [CoreWeave Q3 2026 10-Q](https://www.sec.gov/Archives/edgar/data/1769628/000176962826000465/crwv-20260930.htm), unless noted)

| Facility | Signed | Size | Pricing | Maturity | Effective rate (10-Q) | Outstanding 30 Sep 2026 ($M) | Notes / label |
|---|---|---|---|---|---|---|---|
| DDTL 1.0 | Jul 2023 | $2.3B | n/a | Mar 2028 | **15%** | 1,139 | Recourse; Blackstone/Magnetar era (`verified_fact`) |
| DDTL 2.0 | May 2024 | $7.6B | n/a | Aug 2030 | 11% | 2,796 | Recourse |
| DDTL 2.1 | Sep 2025 | up to $3.0B | n/a | Mar 2031 | 9% | 2,494 | – |
| DDTL 3.0 | Jul 2025 | $2.6B | **SOFR+400** | Aug 2030 | 9% | 2,323 | Pricing `reported` ([deepquarry](https://deepquarry.substack.com/p/coreweaves-new-debt-facility-beyond)) |
| **DDTL 4.0** | **30 Mar 2026** | **$8.5B** | **SOFR+225** | Mar 2032 | **7%** | 4,583 (**non-recourse**) | Reported as the first IG rating for GPU-plus-contract collateral (Moody's A3, DBRS A(low)); Meta reported as offtaker (`reported`) |
| DDTL 5.0 | 15 May 2026 | $3.1B | SOFR+450 | Nov 2031 | 9% | 2,749 | Pricing `reported` |
| DDTL 5.5 | 7 Aug 2026 | $2.6B | SOFR+550 | Sep 2031 | 11% | 1,555 | Pricing `reported` |
| **DDTL 4.5** | **closed 14 Dec 2026** | **$4.3B ($4.347B)** | **SOFR+300; ~7.4% implied yield** | Dec 2032 | n/a | n/a | Borrower: CoreWeave Financing DDTL IV-V LLC (bankruptcy-remote). Collateral: **59,688 GB300 GPUs** in Dalton, GA, under a **take-or-pay Meta contract** (Meta not a guarantor). **Fitch A-, Moody's Baa1, DBRS A(low)**. >$10B demand. [CoreWeave IR](https://investors.coreweave.com/news/news-details/2026/CoreWeave-Closes-4-3-Billion-Investment-Grade-Financing-Facility-Further-Capitalizing-on-the-Strength-of-its-Contracted-Customer-Demand/default.aspx); [aiaffairs](https://www.aiaffairs.com/markets/coreweave-closes-4-3-billion-loan-meta-contract/); [unite.ai](https://www.unite.ai/coreweave-closes-4-3b-delayed-draw-term-loan-to-expand-ai-infrastructure/). `verified_fact` (close, size, SOFR+300); ratings and collateral `reported` (≥2 secondary outlets). |
| 2030 Senior Notes (9.25%) | May 2025 | $2.0B | 9.25% | Jun 2030 | 10% | 2,000 | – |
| 2031 9.00% Senior Notes | Jul 2025 | $1.75B | 9.00% | Feb 2031 | 10% | 1,750 | – |
| 2031 9.75% Senior Notes | Apr 2026 | $2.75B | 9.75% | Oct 2031 | 10% | 2,750 | Traded at **74.23c / 17.91% YTM on 25 Nov 2026** (Reuters/Tradeweb via [mlq.ai](https://mlq.ai/news/coreweaves-2031-bonds-yield-179-as-its-shares-fall-10-in-the-ai-sell-off/)). ~14.5–15% in mid-Oct 2026. (`reported`) |
| 2032 9.625% Senior Notes | Jun 2026 | $1.25B | 9.625% | Jul 2032 | 10% | 1,250 | – |
| 2032 EUR Senior Notes | Jun 2026 | €2.0B | **8.50%** | Jul 2032 | 9% | 2,272 | – |
| Convertibles 2031 / 2032 / 2033 | Dec 2025 / Apr 2026 / 2026 | $2.6B / $4.0B / $4.2B | 1.75% (2031, 2032) | 2031–2033 | 2–3% | 2,588 / 4,000 / 4,200 | Equity-linked |
| Revolver | – | n/a | n/a | Nov 2029 | 7% | 1,200 | – |
| OEM and software-license financing | – | n/a | n/a | 2026–2030 | 9–10% | 6,891 recourse + 770 non-recourse | Vendor financing *to* CoreWeave |
| **Total principal** | | | | | | **$47.5B** (recourse $41.6B net; non-recourse $5.3B net) | Contractual interest expense: **$766M in Q3 2026** vs $324M a year earlier |

- Weighted-average cost of debt: **7.9% at Q3 2026, versus 12.2% at the Mar 2025 IPO** (`reported`, company remarks via secondary sources).
- 2026 equity raises: Nvidia $2B at $87.20 (Jan); ~9M-share private placement at $109 (Apr) (`verified_fact`, 10-Q).
- **Transcript check:** "bonds were yielding close to 11%" understates the Oct–Nov 2026 stress level of ~15–18% (same conclusion as ws-transcript).
- **Inference:**
  - Financing **$72.8k of debt per GB300 GPU** at ~7.4% shows lenders will advance most of a GPU's cost when the cash flow is an IG take-or-pay contract and the asset is ring-fenced.
  - The same sponsor's unsecured paper trades at ~18%. The **~1,000bp gap is the price of contract and collateral structure versus corporate credit**.
  - **For Nvidia-owned fleets, the question is which side of this gap a rental fleet with a "first $5 per GPU-hour" waterfall falls on.** If backed by multi-year commitments from creditworthy clouds, it resembles DDTL 4.x; if merchant/spot, it resembles neocloud corporate risk.

### 5.2 Other neocloud and lab financings

| Borrower | Deal | Pricing | Date | Source | Label |
|---|---|---|---|---|---|
| **Lambda** | **$1.0B IG-rated delayed-draw term loan** (insurers and fixed-income buyers; first U.S. fixed-rate financing; reported as the first IG rating for a private neocloud). Separately, a **$917M leveraged loan** to fund an Nvidia GPU purchase contract, at up to **SOFR+375, OID 99, 4.4-year life**. | IG loan: n/a. Leveraged: SOFR+375. | Oct 2026 (IG); 2026 | [daily.dev summary](https://daily.dev/posts/lambda-is-borrowing-917m-to-buy-chips-from-the-company-that-invests-in-it-euuz6ffay); [upround](https://upround.xyz/p/compute-became-collateral) | `reported`, low-to-medium confidence (sources conflict) |
| **Nebius** | Converts: **$4.0–4.34B** (Mar 2026; 1.25% due 2031, 2.625% due 2033). **$5.75B** (Aug 2026; 0.50% due 2030, 4.50% due 2034). Capex plan $16–20B for 2026. Meta contract up to ~$27B. | Equity-linked coupons 0.5–4.5% | 2026 | [The Star 23 Mar 2026](https://www.thestar.com.my/tech/tech-news/2026/03/23/nebius-says-well-funded-for-ai-race-after-closing-43-billion-debt-raise); [24/7 Wall St](https://247wallst.com/investing/2026/08/25/nebius-rises-4-despite-adding-5-75b-in-convertible-debt-snapping-a-six-session-slide/) | `verified_fact` (≥2 outlets) |
| **Crusoe / Blue Owl / Primary Digital** (Abilene, OpenAI Stargate) | JV, $15B total. Phase 1: $2.3B JPMorgan construction loan. Phase 2: $11.6B debt and equity (JPMorgan ~$7.1–9.6B debt reported). Crusoe corporate: $750M Brookfield credit facility (Jun 2025). | n/a | 2025 | [Crunchbase News](https://news.crunchbase.com/ai/startup-crusoe-financing-openai-data-center-texas/); [Crusoe](https://crusoe.ai/newsroom/crusoe-secures-usd750-million-credit-facility-from-brookfield-to-accelerate/) | `verified_fact` (headline); debt split `reported`, conflicting |
| **xAI / Valor Compute Infrastructure** | GPU-lease SPV: buys GB200s and leases them to xAI (~5 years). Apollo-led **$3.5B** capital solution for a **$5.4B** acquisition. Nvidia is an anchor LP. Original plan: $20B ($7.5B equity incl. up to $2B Nvidia; $12.5B debt). | n/a | Oct 2025 – Jan 2026 | [Apollo PR](https://www.apollo.com/insights-news/pressreleases/2026/01/apollo-backs-5-4-billion-valor-and-xai-data-center-compute-infrastructure-transaction-with-3-5-billion-capital-solution-3214463); [Tom's Hardware](https://tomshardware.com/pc-components/gpus/nvidia-backs-20-billion-xai-chip-deal) | `verified_fact` (Apollo PR) |
| **Fluidstack** (Google-backstopped) | Lease obligations at TeraWulf, Cipher and Hut 8 guaranteed by Google (see §3.3) | n/a | 2025–2026 | see §3.3 | – |
| **Nscale** | Sought a bridge loan backed by Nvidia guarantees. Not agreed. Construction paused. | n/a | Dec 2026 | see §2.2 | `reported` |
| **Anthropic** (Broadcom TPU SPV) | $63B committed (BofA, Blackstone, Citi, MS); Broadcom 72.5% RVG | not disclosed | Oct 2026 | see §3.3 | `verified_fact` |
| **Anthropic** (Nvidia chips) | ~$17B; Nvidia ~25% value support; Semafor calls Anthropic "junk-rated" | not disclosed | Dec 2026, talks | see §2.2 | `reported` |

### 5.3 Hyperscaler and Oracle debt

| Issuer | Fact | Source | Label |
|---|---|---|---|
| **Oracle** | Notes payable **$134.85B** at 30 Nov 2026 ($9.924B current + $124.927B non-current). "**Fully funded** for fiscal 2027 through fiscal 2030 investment cycle, excluding refinancing". Funding: $20B raise ($10B equity at $116/share + $10B notes). Expects to defer ~$110B of upfront cash via $40B customer prepayments, **$45B customer-provided hardware** and $25B vendor financing. FCF **−$24.4B** in the quarter. RPO $638B. | [Oracle 8-K Ex-99.1, 14 Dec 2026](https://www.sec.gov/Archives/edgar/data/1341439/000119312526495937/orcl-ex99_1.htm) (via ws-transcript) | `verified_fact` |
| Oracle ratings | **S&P BBB- (cut July 2026)**; **Moody's Baa2 negative**; **Fitch BBB stable** | [bondsupermart](https://www.bondsupermart.com/bsm/article-detail/oracle-downgraded-to-bbb-yields-as-high-as-7-8-is-it-an-opportunity-or-a-warning-sign-RSS380); [Benzinga](https://www.benzinga.com/markets/bonds/26/12/64227125/oracle-bonds-9-percent-yield-earnings-beat-credit-spreads) | `verified_fact` (≥2 outlets) |
| Oracle spreads | 2031s yielded a record **8.47%**, 2036s **8.91%** (4 Dec 2026). 5-year CDS record **384.9bp (4 Dec)**, >400bp ~7 Dec, **373.9bp on 15 Dec** after earnings. Context: reports that OpenAI missed its Q4 2026 revenue target by ~20% (`reported`). | [fourweekmba](https://fourweekmba.com/ai-oracle-bond-yields-hit-records-near-9-as-shares-sink-70/); [cryptobriefing](https://cryptobriefing.com/oracle-credit-default-swap-spread-doubles/); [tradingkey](https://tradingkey.com/analysis/stocks/us-stocks/262350002-oracle-cloud-surge-ai-giants-cds-tighten-tradingkey) | `reported` |
| **Meta** | $15B, 5-part USD deal (3 Nov 2026), spreads **T+110 (2031) to T+220 (2056)**. The 30-year was 88bp wider than April's 132bp. 10-year reported at ~T+160 (vs T+90 in April). €53B of orders for a debut euro deal. Concurrent forward equity sale ~$28.7B. | [Dataconomy](https://dataconomy.com/2026/11/09/meta-closes-15-billion-bond-sale-to-fund-ai-buildout/); [timesof.ai](https://timesof.ai/2026/11/meta-15b-bond-sale-wider-spreads-first-euro-notes); [fourweekmba](https://fourweekmba.com/ai-meta-gets-58b-of-bond-orders-as-30-year-spread-widens-0-9pt/) | `verified_fact` (≥2 outlets on headline spreads) |
| **Alphabet** | $25B, 10 tranches (Aug 2026), spreads T+33 to T+130; 10-year IPT ~T+110 | [IFR](https://www.ifre.com/topic-codes/2466934/alphabet-joins-us25bn-club-with-latest-bond-foray) | `reported` |
| **Amazon** | $25B "surprise" deal (7 Jul 2026) with 18–21bp of new-issue concession on long bonds. Earlier record raise (~$54B total, $126B orders). | [Fortune 8 Jul 2026](https://fortune.com/2026/07/08/amazons-25-billion-surprise-bond-sale-dangled-extra-yield-to-lure-in-buyers/); [Yahoo](https://finance.yahoo.com/news/amazon-raises-54b-record-bond-144705950.html) | `reported` |
| Hyperscaler CDS (early Dec 2026) | **Meta 113bp, Alphabet 96bp, Amazon 90bp, Microsoft 46bp** | via search summary of [cryptobriefing](https://cryptobriefing.com/hyperscaler-ai-bond-issuance-stalls/) and others | `reported` |
| Issuance volume 2026 | Amazon, Alphabet, Meta, Microsoft and Oracle: **~$279–289B** of bonds in 2026 YTD, vs $109B in 2025. Issuance slowed in Nov–Dec as spreads widened. | [mlq.ai](https://mlq.ai/news/hyperscaler-bond-issuance-reaches-about-220-billion-as-ai-financing-costs-rise/); [yieldtheory](https://www.yieldtheory.app/research/hyperscaler-bond-issuance) | `reported` |

### 5.4 Private credit

- **Players:** Apollo, Blackstone, Blue Owl, Brookfield, KKR, BlackRock, Pimco and Magnetar.
  - Blue Owl: Hyperion ($27.3B) and Crusoe Abilene ($15B JV).
  - Blackstone: CoreWeave DDTL 1.0/2.0 and the Anthropic TPU second lien.
  - Apollo: xAI VCI $3.5B and the Anthropic $17B arranger role.
  - Brookfield: Crusoe $750M.
  - All six firms are Nvidia's Aug 2026 platform partners (`verified_fact` for named deals above).
- **Stress signals (`reported`, mixed quality):**
  - Blue Owl permanently halted redemptions at OBDC II (Feb 2026), and two Blue Owl funds faced $5.4B of redemption requests by April.
  - Investors in Blackstone's $74.5B BCRED asked to withdraw ~9% in Q4.
  - One report says Blue Owl failed to place a loan for a $4B CoreWeave data centre.
  - Sources: [admiralmarkets](https://admiralmarkets.com/analytics/traders-blog/private-credit-redemptions-ai-debt-december-2026); [The Edge](https://theedgemalaysia.com/node/794720); [beinsure](https://beinsure.com/news/blackstone-apollo-and-blue-owl-expand-private-credit-financing-for-ai/). Treat these as directional.
- **Other datapoints:** an "AI XPV Platform" (Apollo, Blackstone, Broadcom; $35B initial tranche, Jun 2026) is single-source (`reported`, low confidence). JPMorgan sees $30–40B a year of data-centre securitisation in 2026–27 ([LSE Business Review](https://blogs.lse.ac.uk/businessreview/2026/09/25/the-financialisation-of-compute-may-reshape-how-the-ai-industry-itself-operates/), `reported`).

---

## 6. Interest-rate environment (Dec 2026) and cost of capital by borrower type

### 6.1 Base rates

| Rate | Level | Date | Source | Label |
|---|---|---|---|---|
| Fed funds target | **4.00–4.25%** (hiked 25bp, 12-0; second hike of 2026 after September) | 9 Dec 2026 | [CNBC live](https://www.cnbc.com/2026/12/09/fed-rate-decision-december-2026-live-updates.html); [Advisor Perspectives](https://www.advisorperspectives.com/dshort/updates/2026/12/09/feds-interest-rate-decision-december-9-2026); [Truist](https://www.truist.com/wealth/insights/economic-commentary/ec-6) | `verified_fact` |
| Dot plot | Median **4.6% end-2027** (two more hikes), 4.1% end-2028, longer-run 3.4%. Chair Warsh. | 9 Dec 2026 | [raisin](https://www.raisin.com/en-us/news/fed-december-2026-rate-decision-2027-dot-plot-savings/); [dca-calculator](https://dca-calculator.com/en/guides/fomc-december-2026-results) | `reported` (consistent across several outlets) |
| SOFR | ~3.9–4.0% pre-hike (3.91% on 9 Dec ref.); ~4.1–4.2% expected post-hike (`inference`) | Dec 2026 | Kalshi / NY Fed data via search | `reported` |
| 10-year UST | **4.84%** (FRED DGS10, 15 Dec); **~4.98%** (Trading Economics, 17 Dec). June 2026 benchmark was 4.473%. | 15–17 Dec 2026 | [FRED DGS10](https://fred.stlouisfed.org/series/dgs10); [Trading Economics](https://tradingeconomics.com/united-states/government-bond-yield) | `reported` (FRED value via search snippet) |
| IG corporate OAS | **1.03%** (0.95% on 1 Dec) | 16 Dec 2026 | [FRED BAMLC0A0CM](https://fred.stlouisfed.org/series/BAMLC0A0CM) | `reported` |
| HY OAS | **3.89%** (2.60% on 28 Aug → 3.80% on 11 Dec) | 16 Dec 2026 | [FRED BAMLH0A0HYM2](https://fred.stlouisfed.org/series/bamlh0a0hym2) | `reported` |

### 6.2 Cost of capital by borrower type (pre-tax cost of debt unless noted)

| Borrower type | Evidence | Base estimate | Range | Label |
|---|---|---|---|---|
| **Nvidia** (Aa1 / AA watch-negative) | June 2026 10-year at 4.973% (T+50) when the UST was 4.47%. Today's UST is ~4.9%. CDS rose to 136–147bp. | **5.6%** (10-year) | 5.3–6.2% | `inference` |
| **AAA/AA hyperscaler** (Microsoft, Alphabet) | Alphabet 10-year IPT ~T+110 (Aug). MSFT CDS 46bp. | **5.8%** | 5.4–6.2% | `inference` |
| **A-rated hyperscaler** (Meta, Amazon) | Meta 10-year ~T+160 (Nov 2026); reported 10-year coupon ~6.55% | **6.4%** | 6.0–6.8% | `inference` (inputs `reported`) |
| **Hyperscaler-backed SPV/JV** (Hyperion-type, A+) | 6.581% at T+225 (Oct 2025, when the UST was ~4.0–4.3%) | **7.0%** | 6.6–7.5% | `inference` |
| **BBB- AI capex borrower** (Oracle) | 2031–2036 yields 8.5–8.9%; CDS 374–400bp | **8.5%** | 7.5–9.2% | `reported`/`inference` |
| **IG-rated, contract-backed neocloud project debt** (CoreWeave DDTL 4.0/4.5, Lambda IG DDTL) | SOFR+225 to +300; 10-Q effective 7%; 7.4% implied | **7.2%** | 6.5–7.6% | `verified_fact` (spreads) / `inference` (all-in) |
| **Sub-IG neocloud, secured recourse GPU loans** | DDTL 3.0/5.0/5.5 at SOFR+400/+450/+550; Lambda SOFR+375; effective 9–11% (DDTL 1.0 at 15%) | **9.5%** | 8.0–11.0% | `verified_fact` (10-Q effective rates) |
| **Sub-IG neocloud, unsecured corporate bonds** | CoreWeave coupons 8.5–9.75%; secondary YTM 14.5–17.9% (Oct–Nov 2026) | **15%** | 11–18% | `reported` |
| **Frontier lab, asset-backed with vendor support** (Anthropic SPVs) | Pricing not disclosed. Broadcom 72.5% RVG; Nvidia ~25%. Semafor: Anthropic junk-rated. | **8.5%** | 7.0–11.0% | `speculation` |
| **Nvidia cost of equity** (CAPM sketch) | rf 4.9% + β ~1.7–2.0 × ERP 4.5–5.5% | **~13%** | 11–15% | `speculation` |

**Inference: the balance-sheet arbitrage.** Under ownership, Nvidia would fund a Rubin rental fleet at roughly **5.6% debt / ~11–13% WACC**. A sub-IG neocloud buying the same racks pays **9.5–15% debt** and has far scarcer equity. The gap is **~400–1,000bp on debt** alone. On a ~$70–110k-per-GPU asset, every 100bp of financing cost is ~$0.08–0.13 per GPU-hour at 100% utilisation. So the funding gap alone is worth ~$0.35–1.30 per GPU-hour, roughly **7–25% of the reported $5 senior take**. This helps explain why Nvidia can demand a senior first-$5 claim: it is effectively lending its credit rating to the asset.

---

## 7. What is verified vs reported vs inferred

**Verified (primary filings or ≥2 independent outlets)**
- Nvidia (Q3 FY27 10-Q and earlier filings):
  - equity investments $114B and commitments $20B (25 Oct 2026), plus $11B to 7 Dec;
  - non-marketable equity $61.65B (up from $22.25B in Jan 2026 and $3.39B in Jan 2025), equity-method $3.9B, marketable equity $44.2B;
  - $1.85B Q3 impairment; $12.7B Nov 2026 unrealized gain on one stake;
  - guarantees $118.0B (3.5 + 105.0 + 9.5), no payments to date, $450M credit-derivative asset;
  - neocloud buy-backs $32B with revenue share; total commitments $518B;
  - AR $81.0B with up to one-year terms.
- Nvidia cash flows and balance sheet: cash plus marketable debt securities $53.5B; debt $32.4B; $25B June 2026 notes (coupons, spreads and ratings per the FWP); Q3 FCF $43.8B, 9M $113.7B; 9M buybacks $62.1B, dividends $12.3B, equity purchases $58.1B; buyback authorization $227.3B.
- Nvidia 13F positions and changes (SpaceX, Intel, CoreWeave, Coherent, Synopsys, Nokia, Nebius), including the Q3 2026 Intel and Nokia sales.
- Deal terms:
  - OpenAI: LOI not definitive; $30B in the Feb 2026 round; $105B PORTS-Pike guarantees.
  - Anthropic: $10B commitment (Nov 2025); Series G inclusion.
  - CoreWeave: $2B at $87.20.
  - Intel: $5B at $23.28.
  - Nebius: $2B (Mar 2026).
  - Nvidia's $500B platform MOUs with six managers; the "limited residual-value support" option.
- Credit: S&P CreditWatch Negative on Nvidia (25 Nov 2026).
- Financing comparators: Broadcom RVGs ($43B cap at 72.5%; $29B at 85%) and $15.7B loan commitment; CoreWeave debt stack, effective rates and DDTL 4.5 close.
- Oracle: debt $134.85B, "fully funded", BBB-.
- Rates: Fed hike to 4.00–4.25%.
- The Nov 2025 Nvidia memo and its key claims; Burry's depreciation claims as his own statements.

**Reported (single source or anonymous)**
- Anthropic $17B package and Nvidia's ~25% support.
- Anthropic $10B IPO placement (multiple outlets, but prospectus not read).
- xAI investment size ($2B vs $10B conflict).
- Corning $3.2B; IREN $2.1B; Marvell $2B.
- Crusoe and Mistral 2026 rounds.
- Lambda IG loan and $917M leveraged loan.
- CoreWeave bond yields (17.9%) and DDTL 4.5 ratings and collateral.
- Moody's outlook change; Nvidia CDS levels.
- Oracle and hyperscaler CDS and bond yields; Meta and Alphabet spreads.
- Huang's 25% / $125B backstop option.
- "$100 of orders per $1 committed".
- Private-credit redemption figures; the $70B aggregate RVG figure.
- SOFR, 10-year and OAS levels (FRED values seen only through search snippets).

**Inferred (my analysis)**
- Financing-like exposure ≈ $284B ≈ 1.07× equity.
- Nvidia is FCF-constrained at the margin (uses of $123B exceeded FCF of $113.7B in 9M FY27; debt filled the gap).
- Nvidia's marginal cost of debt is ~5.4–6.0%.
- The cost-of-capital ladder in §6.2.
- The ~400–1,000bp funding arbitrage worth ~$0.35–1.30 per GPU-hour.
- The Nov 2025 memo's claims are now outdated on scale.
- The Nebius $2B is held in non-common instruments.
- The $20B commitment likely includes the Anthropic IPO placement.

**Speculation**
- Frontier-lab SPV pricing.
- Nvidia's cost of equity.
- How the platform and the Rubin-rental model scale (see §8).

---

## 8. Implications for the thesis: "Selling a productive asset monetizes its transfer; retaining ownership monetizes its productivity repeatedly"

1. **Nvidia already sits in the capital stack, so ownership is the last rung of a ladder it has been climbing since 2025.** The progression (`inference` on `verified_fact` disclosures):

   | Step | Date | What Nvidia did |
   |---|---|---|
   | 1 | 2023–25 | Equity in customers (CoreWeave, Lambda, Nebius) |
   | 2 | 2025 | Capacity buy-backs (Lambda $1.5B leaseback; CoreWeave $6.3B) |
   | 3 | FY26 | Lease guarantees in exchange for warrants ($0.86B → $3.5B) |
   | 4 | Q2 FY27 | Neocloud buy-backs **with revenue share** ($36B → $32B) |
   | 5 | Q3 FY27 | Credit support for GPU-leasing SPEs, with the right to **assume the GPU systems** on default ($9.5B), plus $105B of site credit support |
   | 6 | Aug 2026 | Residual-value support option on the $500B platform |
   | 7 | Dec 2026 | Proposed retained ownership of overseas Vera Rubin fleets, with a senior first-~$5 per GPU-hour claim |

   Each rung trades upfront transfer value for a share of the asset's *productivity* (fees, revenue share, rents). Each also takes on more of the asset's *risk*.
2. **The economic case for owning rests on Nvidia's cost of capital, not only on recurring revenue.** Today the cheapest dollar in the GPU economy is Nvidia's own:
   - Nvidia: AA/Aa1, ~5.6% 10-year;
   - hyperscalers: 5.8–6.4%;
   - IG-structured neocloud SPVs: ~7.2%;
   - sub-IG neoclouds: 9.5–18%.

   When the buyer's funding cost is far above the seller's, **the seller captures more value by retaining the asset and renting it**. The debt-cost gap alone is worth ~7–25% of the reported $5 senior take. Retained ownership internalises that spread (`inference`).
3. **Credit markets reward contracted, ring-fenced cash flows and punish merchant exposure.** Nvidia's rental fleet will be financed, and valued, like DDTL 4.5 (7.4%, A-/Baa1) only if the clouds' multi-year commitments are firm and creditworthy. If revenue depends on spot GPU-hour pricing above $5, the cash flows look like neocloud equity. Under the reported waterfall Nvidia is **senior on price but first-loss on residual value and utilisation**. The thesis's "repeated productivity" is therefore conditional on (i) commitment tenor and counterparty quality, and (ii) the residual-value curve. 2026 rental indices are supportive (H100, H200 and B200 rents rose), but this has not been tested through a down-cycle (`inference`).
4. **The rate regime cuts against annuities at the margin.** With the Fed hiking (4.00–4.25%, dots at 4.6% for 2027) and the 10-year near 4.9–5.0%, a five-year rental stream is worth less relative to an upfront sale than it was in 2024–25. At a 12% WACC, a 5-year level stream of $X a year has a PV ≈ 3.6X. At 9% it is ≈ 3.9X. For "retain ownership" to beat "sell", total rents (net of Nvidia-borne depreciation, maintenance and compliance) must exceed the sale price by a margin that widens as rates rise (`inference`).
5. **Balance-sheet capacity is real but finite, and contested by buybacks and ratings.**
   - Q3 FY27 FCF of $43.8B (~$175B annualised) could fund StoneX's ~$31B a year of rental fleet. But 9M FY27 capital returns plus equity purchases already *exceeded* FCF.
   - S&P has Nvidia on watch. Adding owned fleets and lessor-style assets, plus $118B of guarantees, will draw rating-agency adjustments (Broadcom's 10-K explicitly flags RVG-driven downgrade risk).
   - A one-notch cut to AA- barely changes funding cost. A multi-notch erosion would shrink the arbitrage in point 2 (`inference`/`speculation`).
6. **Accounting optics will mask value capture in the near term.** Ownership moves revenue from point-in-time to over-time recognition. It puts PP&E and depreciation on Nvidia's books (PP&E is already $19.2B vs $10.4B in Jan 2026). It also invites the same depreciation-life debate Burry aimed at hyperscalers, now aimed at Nvidia. Reported growth will look worse even if lifetime value captured rises (`inference`; The Information's 65% vs 103% illustration is in ws-transcript).
7. **The equity book shows how "owning" can monetise productivity.** Nvidia's stakes in its customers have produced large paper and realised gains:
   - Intel ~5× on $5B;
   - SpaceX, from a $2–10B xAI cost basis, worth $19.7B;
   - Anthropic +$12.7B in November;
   - $25.5B of equity gains in 9M FY27.

   That is a different form of "retaining ownership": Nvidia captures the *customer's* productivity, not the GPU's. It is volatile, with a $1.8B Q3 impairment and a −$6.7B paper swing reported on Intel in Q3. For valuation, these gains should be modelled separately from operating rental economics (`inference`).

---

## 9. Open questions and data gaps

- Exact Nvidia cost basis for xAI ($2B vs $10B) and for Corning, IREN, Marvell and Coherent. Which "frontier lab" makes up the $20B of commitments?
- Instrument form of the Nebius $2B; which public companies issued the $4.8B notional of warrants.
- Secondary-market spreads on Nvidia's June 2026 notes after the November governance shock (no TRACE access).
- Pricing, tenor and borrower entity of the Anthropic $17B package, and whether Nvidia's 25% is first-loss, mezzanine or residual-value.
- Whether any deal under the $500B platform has signed.
- Whether S&P resolves the CreditWatch (90-day window → ~late Feb 2027).
- Nvidia lessor accounting policy and useful life for any retained Rubin fleet (expected FY27 10-K, ~Feb 2027).
- Agency releases (Moody's, S&P, Fitch) and the full BIS QR box could not be opened. FRED and Treasury values seen only via search snippets; confirm before publication.
- Lambda's 2026 financings: sources conflict on size and type.
