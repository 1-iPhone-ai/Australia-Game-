# Workstream: The Economics of Time Sovereignty — ownership vs. sale vs. labor (economic grounding)

**Project:** Nvidia: From Selling Compute to Owning Compute — Recurring Revenue, Infrastructure Ownership & Economic Value Capture
**Author:** ownership-economics research agent. **As of:** 2026-12-18.
**Claim-ID prefix:** `OWNERSHIPECON-`

**Evidence labels** (used on every claim)

| Label | Meaning |
|---|---|
| `[V]` **verified_fact** | A primary source (SEC filing, company release, the journal or NBER abstract page), or at least two independent credible outlets |
| `[R]` **reported** | One credible outlet, an anonymous-source report, an analyst estimate, or a literature citation I could not re-open in this session |
| `[I]` **inference** | My own arithmetic or analysis built on cited facts. Reproducible code is in the session scratchpad (`calc/econ.py`); every input is listed in §6 and §12 |
| `[S]` **speculation** | Forward-looking or hypothetical |
| `[N]` **normative** | A value judgement, not an empirical claim. Kept separate on purpose (see §1.3) |

**Method and access limits (read first)**
- **SEC EDGAR, read directly with `curl`:**
  - Amazon 10-Ks for FY2015, FY2018, FY2021, FY2024 and FY2025 (AWS segment tables)
  - Anthropic S-1 (Oct 2026)
  - CoreWeave Q3 2026 10-Q
  - Air Lease Corp FY2025 10-K (aircraft lessor economics)
  - Lucent FY2001 10-K (vendor financing in the telecom bust)
  - Nvidia FY2024 and FY2026 10-Ks (headcount)
- **Live web search**, used for BLS/ILO labor-share data and the core academic papers. This came from search-engine extracts; WebFetch was blocked by the network policy for fred.stlouisfed.org and bls.gov.
- **Search budget ran out partway through.** The shared 200-call limit was exhausted. Some classic literature (Rognlie; Elsby–Hobijn–Şahin; Koh–Santaeulàlia-Llopis–Zheng; Haskel & Westlake; Nordhaus 2004; Coase 1972; Bulow 1982; Miller & Upton 1976; Perez 2002; Acemoglu 2024) and the historical bust facts (Global Crossing, WorldCom, fiber utilization, railway manias, airline returns) are therefore cited **from the established record without being re-opened this session**. They are labelled `[R]` with confidence noted, and **no URL is given where I could not confirm one.** No URL in this file was invented.
- **Reuse from sibling notes.** Nvidia's Q3 FY27 figures, the Bloomberg/WSJ ownership-model reports and GPU-hour price data come from sibling workstream notes, which cite primary SEC documents and outlets: `ws-valuecapture.md`, `ws-history.md`, `ws-competition.md`, `ws-financing.md` and `ws-bizmodel.md` in `/home/user/Australia-Game-/nvidia-compute-ownership/work/`. They are cross-referenced, not repeated.

---

## 0. Executive summary (decision-relevant)

1. **Four ways to earn income have different structures** `[I]`:
   - **(a) Selling a productive asset** earns its value **once**, at transfer. The buyer keeps every future unit of output and the surplus above the price.
   - **(b) Owning and renting it out** earns its productivity **every period**, but the owner keeps the risks of depreciation, utilization, obsolescence and financing.
   - **(c) Selling labor time** earns income that rises **linearly in hours**. Hours are capped (8,760 a year in principle, about 2,000 on a full-time schedule), cannot be stored and cannot be pledged as collateral.
   - **(d) Owning productive systems** earns income that rises with the **number and productivity of assets**, not with the owner's hours.

   One Rubin-class GPU runs up to 8,760 hours a year, about 4.4× a full-time worker. At the reported $5/GPU-hour senior take and 85% utilization, it yields **about $37k a year** to its owner. At the about $8.5 three-year committed market rent it yields **about $63k a year**, without its owner working an hour `[I]`.
2. **Capital's share of income is rising.** This is an empirical fact, not a slogan.
   - **US:** the BLS nonfarm-business labor share hit **52.8% in Q2 2026**, the lowest since the series began in 1947 ([Fortune, 4 Sep 2026](https://fortune.com/2026/09/04/ai-productivity-labor-share/); [IndexBox](https://www.indexbox.io/blog/us-workers-share-of-economic-output-falls-to-record-low-of-528-lowest-since-1947/)) `[V]`. Secondary reports of the **8 Dec 2026 revised Q3 release** put it at **52.7%**, a new record low ([mlq.ai](https://mlq.ai/news/us-productivity-revised-up-to-49-as-labors-share-hits-a-record-low/); [The Company Chronicle](https://thecompanychronicle.com/story/us-productivity-revised-4-9-percent-labor-share-record-low-unit-labor-costs-fall-december-8-2026)) `[R]`. Vintages conflict; see §2.
   - **Global:** the ILO labour income share fell from **53.0% to about 52.4–52.6%** over 2014/15–2024/25 ([UN News, Sep 2024](https://news.un.org/en/story/2024/09/1153906); [ILO](https://www.ilo.org/resource/news/global-labour-income-share-declines-putting-upward-pressure-inequality-sdg)) `[V]`.
3. **Leading research agrees the labor share is falling, but disagrees on why.**
   - **Cheaper capital:** Karabarbounis & Neiman find cheaper investment goods explain **about half** of the global decline ([NBER w19136](https://www.nber.org/papers/w19136)) `[V]`.
   - **Superstar firms:** Autor et al. find reallocation toward high-markup, low-labor-share "superstar" firms ([QJE 2020](https://lkatz.scholars.harvard.edu/publications/fall-labor-share-and-rise-superstar-firms)) `[V]`.
   - **Markups:** De Loecker–Eeckhout–Unger find average markups rose from **21% to 61%** above marginal cost from 1980 ([QJE 2020](https://econpapers.repec.org/RePEc:oup:qjecon:v:135:y:2020:i:2:p:561-644)) `[V]`.
   - **Pure profits:** Barkai finds the **pure-profit share rose about 14 pp**, so neither labor *nor capital* gained; rents did ([J. Finance 2020](https://econpapers.repec.org/RePEc:bla:jfinan:v:75:y:2020:i:5:p:2421-2463)) `[V]`.
   - **Automation:** Acemoglu & Restrepo attribute **50–70%** of changes in the US wage structure to automation-driven task displacement ([NBER w28920](https://www.nber.org/papers/w28920)) `[V]`.

   **The lesson for Nvidia is that what gets paid is market power over a bottleneck, not ownership as such** `[I]`.
4. **AI-specific theory says compute ownership may become the main claim on output.**
   - Korinek & Suh (2024) model wages as a "race between automation and capital accumulation". **If full automation is reached, wages collapse**, and task complexity is measured in *compute* ([NBER w32255](https://www.nber.org/papers/w32255)) `[V]`.
   - Korinek & Stiglitz describe how AI redistributes income through innovator rents and factor-price changes ([NBER w24174](https://www.nber.org/papers/w24174)) `[V]`.
   - Both are scenario models, not forecasts `[S]`.
5. **Today's AI stack shows the bottleneck *seller* capturing most of the value, not the asset *owner*.**

   | Layer | Company and period | Margin | Source |
   |---|---|---|---|
   | Chip seller | Nvidia, Q3 FY27 | **74.9% gross / about 67% operating** | `[V]` |
   | Hyperscaler | AWS, Q3 2026 | **about 39% operating** (35.4% FY2025) | `[V]` |
   | Hyperscaler | Google Cloud, Q3 2026 | **36% operating** | `[V]` |
   | Neocloud **asset owner** | CoreWeave, Q3 2026 | **5.7% operating**; interest **23% of revenue**; **net margin −19%** | `[V]` |
   | Model/app layer | Anthropic, H1 2026 | **−4% operating**, improved from −176% in 2025; compute is **55% of revenue** | `[V]` |

   **Owning the asset is not enough.** The owner earns only the spread between rent and the price it paid the bottleneck seller, minus financing cost. Nvidia's proposed model is unusual because the bottleneck seller *becomes* the owner, at its own production cost and its own (investment-grade) cost of capital `[I]`.
6. **Finance theory puts a discipline on the thesis** `[I]`:
   - **In frictionless markets, leasing and selling are equivalent.** The sale price equals the present value of rents (Miller & Upton 1976; Myers–Dill–Bautista 1976) `[R]`. Ownership creates value *only* through frictions:
     - cost-of-capital differences: Nvidia's investment-grade balance sheet vs. neocloud bonds at about 11% (transcript);
     - market power and price discrimination;
     - the **durable-goods-monopoly commitment problem** (Coase 1972; Bulow 1982: leasing lets a monopolist avoid competing with its own second-hand units) `[R]`;
     - control and compliance (anti-smuggling);
     - residual-value expertise;
     - taxes.
   - **Breakeven, base case.** The sale alternative is about $75k of Nvidia revenue plus about $45k of third-party content Nvidia would otherwise not buy, about $120k of opportunity cost per GPU. Ownership beats selling only if the PV of Nvidia's take exceeds that. At 9%, 5 years and 85% utilization this needs **about $4.14/GPU-hour**. The reported "first $5" clears it by about 20% `[I]`, consistent with `ws-valuecapture.md` (about $4.2).
7. **Ownership converts market risk into balance-sheet risk.** History shows owners of fast-improving infrastructure often lose:
   - British railway mania (1840s), US railroad receiverships (1870s–90s), the **2001–02 telecom fiber glut** (Global Crossing and WorldCom bankruptcies), and chronic airline value destruction `[R]`.
   - **Lucent** had **$8.1B** of customer-financing commitments at FY2000 (28% of revenue). It booked a **$2.25B** provision in FY2001 as revenue fell **26%** ([Lucent FY2001 10-K](https://www.sec.gov/Archives/edgar/data/1006240/000095011701501896/a31752.txt)) `[V]`.
   - Nvidia's own guarantee exposure is **$118B** (`ws-history.md`, Q3 FY27 10-Q) `[V]`. That is about 55% of FY2026 revenue and about 28% of implied FY2027 revenue `[I]`. Nvidia's balance sheet is far stronger than Lucent's was, but the *mechanism* rhymes.
8. **Where the "time sovereignty" thesis holds, and where it fails** `[I]`/`[N]`:
   - **Holds:** ownership turns an asset's productivity into a repeating claim that needs no further labor.
   - **Fails as a free lunch:** the claim is worth only what scarcity, contracts and market power defend. With a 5-year GPU life and annual product cadence, the "perpetuity" is really a **short annuity**. A 5-year annuity at 9% is worth only **35% of a perpetuity** paying the same amount `[I]`.
   - **For Nvidia, ownership means making that annuity renewable** by owning *successive generations* in a fleet. That depends on continuing technical leadership, the same thing that sustains its sale margins today.

---

## 1. The conceptual framework: four ways to earn from a productive asset

### 1.1 Taxonomy

| Mode | Income formula (per period t) | Scales with | Who bears asset risk | Who captures future productivity / scarcity | Collateralizable? | Nvidia / AI example |
|---|---|---|---|---|---|---|
| **(a) Sell the asset (transfer)** | One-time: Π = P − c at t=0; then 0 | Units sold per period (flow of new sales) | Buyer | **Buyer** (above P) | Seller holds a receivable at most | Nvidia's historical model: FY2026 revenue $215.9B, GM 71.1%; capex only 2.8% of revenue (`ws-history.md`) `[V]` |
| **(b) Own and rent (continuous monetization)** | R_t = p_t × u_t × H − opex_t, repeated over life n; minus depreciation and financing | Installed base × utilization × rental price | **Owner** (obsolescence, utilization, residual value) | **Owner** (rental upside); also shared with operator under a waterfall | Yes: the asset and its contracted cash flows back debt (ABS, GPU-backed loans) | Reported Vera Rubin overseas model: Nvidia keeps title, first ~$5/GPU-hr, cloud keeps ~$5–8, above ~$8 shared (`ws-valuecapture.md`, Bloomberg via aggregators) `[R]` |
| **(c) Sell labor time** | W_t = w_t × h_t, with h_t ≤ 8,760 (practically ~2,000) | Hours × wage rate; wage tied to scarcity of skill | Worker (human-capital depreciation, displacement) | Employer captures output above wage | **No.** Future labor cannot be sold forward or pledged; human capital is inalienable | Data-center technicians, ML engineers. Nvidia employs ~42,000 people (FY2026 10-K) `[V]` |
| **(d) Own productive systems (passive, scalable)** | Σ_assets (R_i,t) without owner's hours; value = PV of the stream | Number of assets, financing capacity, reinvestment | Owner | Owner | Yes | Hyperscalers' fleets; neocloud fleets; a fleet of Nvidia-owned Rubin racks |

### 1.2 Structural differences in one line each `[I]`
- **Duration.** (a) is a point-in-time payoff. (b) and (d) are annuities whose length equals the asset's economic life. (c) is an annuity bounded by working life and daily hours.
- **Scalability.**
  - (c) is bounded by the worker's time: one worker, one set of hours.
  - (b) and (d) scale with capital, so the binding constraint becomes **financing**, not time.
  - (a) scales with production capacity, and Nvidia's binding constraint has been TSMC/CoWoS/HBM supply.
- **Who keeps the surplus.**
  - In (a), the buyer keeps every dollar of output value above P.
  - In (b), the owner keeps it, net of operator splits.
  - In (c), the employer keeps output above the wage.
- **Risk.** Ownership is never just "more income". It is **income plus risk**: obsolescence, utilization, price, counterparty, leverage. A sale transfers all of these risks to the buyer at t=0.
- **Option value.** The owner holds a real option on future scarcity: if rents rise, the owner benefits. The seller has given this option away.
  - Evidence that the option can be valuable: H100 rental prices **rose 40–65% through 2026**, and Nebius reported Q3 2026 prices **up >20% per GPU-hour vs Q2** (`ws-valuecapture.md` §1) `[V]`/`[R]`.

### 1.3 Separating empirical and normative content
- **Empirical claims** (testable):
  - Capital income needs no proportional owner labor time.
  - The labor share has fallen.
  - Owners of scarce assets earn rents.
  - Rental income streams can be valued as annuities.
- **Normative claims** (`[N]`, value judgements the report should flag as such):
  - "Time sovereignty" is *desirable*.
  - Individuals or firms *ought* to prefer ownership to labor.
  - Capital income is *deserved* or *undeserved*.
- The report can say "**ownership decouples income from hours worked**" as fact. Saying "**ownership is the path to freedom**" is a normative framing, not a finding. Owners also bear risk that wage earners do not; a worker who loses a job still has their human capital, but a leveraged GPU owner whose rents collapse can be wiped out (see §8).

---

## 2. Evidence: labor share and capital share (data)

### 2.1 United States: BLS nonfarm business labor share

| Period / vintage | Labor share | Note | Source | Label |
|---|---|---|---|---|
| Q2 2026 (first published, Sep 2026 coverage) | **52.8%** (some coverage: 52.8–52.9%) | "Lowest since the government started counting in 1947"; margins a record **14.9% of GDP** (EY-Parthenon's Daco) | [Fortune 4 Sep 2026](https://fortune.com/2026/09/04/ai-productivity-labor-share/); [IndexBox](https://www.indexbox.io/blog/us-workers-share-of-economic-output-falls-to-record-low-of-528-lowest-since-1947/); [Fortune 16 Sep 2026 (Goldman)](https://fortune.com/2026/09/16/goldman-middle-class-labor-share-income-record-low/) | `[V]` (≥2 outlets) |
| Q3 2026 preliminary (early Nov 2026) | **53.0%** | One report says Q2 was revised up to 53.3%, so 53.0% was still a record on revised data | Search extracts from [makerstations](https://www.makerstations.io/us-worker-productivity-revised-up-to-4-9-in-q3-as-labor-share-hits-record-low/), [thestreet pro](https://pro.thestreet.com/market-commentary/q3-productivity-hands-fed-doves-some-ammo-but-workers-share-hits-a-record-low) | `[R]` (vintages conflict) |
| **Q3 2026 revised (BLS release 8 Dec 2026)** | **52.7%**, lowest in series since 1947 | Productivity revised up to **4.9%** annualized (from 3.6%); unit labor costs **−2.0%** (from −0.7%); hourly compensation +2.8% | [BLS release archive](https://www.bls.gov/news.release/archives/prod2_12082026.htm) (exists; labor-share line not visible to me); [mlq.ai](https://mlq.ai/news/us-productivity-revised-up-to-49-as-labors-share-hits-a-record-low/); [The Company Chronicle](https://thecompanychronicle.com/story/us-productivity-revised-4-9-percent-labor-share-record-low-unit-labor-costs-fall-december-8-2026); [Le Private Banker](https://leprivatebanker.com/2026/12/08/us-productivity-revised-up-to-4-9-the-fastest-since-2020-as-unit-labor-costs-fall-2-and-labors-share-hits-a-record-low/) | Productivity and ULC `[V]`; 52.7% `[R]` (several secondary outlets agree; BLS table not read directly) |

**Interpretation and context**
- **Goldman Sachs.** Abhay Duggirala estimates that about **40% of the 7.5 pp fall in labor share since the 1990s** can be attributed to three factors, and expects AI to continue the trend ([Fortune 16 Sep 2026](https://fortune.com/2026/09/16/goldman-middle-class-labor-share-income-record-low/); search extract) `[R]`.
- **JPMorgan.** Michael Feroli is reported to suggest the BLS measure could fall **below 50% by end of decade** ([Axios 6 Aug 2026](https://axios.com/2026/08/06/ai-boom-labor-workers-income), as summarized in search extracts) `[R]`/`[S]`.
- **S&P Global Market Intelligence** (30 Jun 2026): "Labor share of economic growth hits new low; AI adoption could further the trend" ([S&P Global](https://www.spglobal.com/market-intelligence/en/news-insights/articles/2026/6/labor-share-of-economic-growth-hits-new-low-ai-adoption-could-further-the-trend-103271014)) `[R]`.
- **Counterpoint.** A Tax Foundation tabulation that excludes depreciation and taxes finds the labor share "within historical levels" (search extract of IndexBox/Fortune coverage) `[R]`.
- **Counterpoint.** Daco argues the productivity gains behind the divergence **largely predate AI** (Fortune) `[R]`.
- **Measurement caveat** `[I]`: the BLS measure is a share of *nonfarm business* output, not GDP. It is sensitive to the self-employment imputation and to capitalizing intellectual property (see §3.3).
- **Why this matters for Nvidia** `[I]`: in Q3 2026 output rose much faster than hours and unit labor costs fell 2%. That is the macro signature of value moving to the owners of productive capital. AI compute is the fastest-growing category of that capital.

### 2.2 Global: ILO labour income share

| Vintage | Figure | Source | Label |
|---|---|---|---|
| Sep 2024 | 52.3% in 2022, flat in 2023–24; fell **0.6 pp 2019–22**; **1.6 pp** decline 2004–24. Workers would have earned **US$2.4 trillion more in 2024** had the share stayed at its 2004 level. Technology/automation named a key driver | [UN News 2024](https://news.un.org/en/story/2024/09/1153906) | `[V]` |
| May 2025 | **53.0% (2014) → 52.4% (2024)**; largest declines in Africa and the Americas | [ILO news](https://www.ilo.org/resource/news/global-labour-income-share-declines-putting-upward-pressure-inequality-sdg) | `[V]` |
| Latest ILOSTAT blog | **53.0% (2015) → 52.6% (2025)**, about **US$196 (PPP) less per worker per year** | [ILOSTAT blog](https://ilostat.ilo.org/blog/the-world-of-work-and-the-2030-agenda-a-ten-year-) (URL truncated in search result) | `[R]` (vintage differences) |

### 2.3 Profits as a share of the pie
- US corporate margins reached a **record 14.9% of GDP** (EY-Parthenon, via [Fortune](https://fortune.com/2026/09/04/ai-productivity-labor-share/)) `[R]`.
- **Firm-level example of capital-light, IP-intensive value capture** `[V]`/`[I]`:
  - **Nvidia FY2026:** net income **$120.1B** with **~42,000 employees**, about **$2.86M of net income per employee**. In FY2024 it was **$29.8B on ~29,600**, about $1.0M per employee.
  - Sources: [FY2026 10-K](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000021/nvda-20260125.htm) and [FY2024 10-K](https://www.sec.gov/Archives/edgar/data/1045810/000104581024000029/nvda-20240128.htm) for headcount; `ws-history.md` CSV for income.
  - This is the "superstar firm" pattern at its extreme: Nvidia is a low-labor-share, high-markup firm *within* a supply chain.

---

## 3. The academic literature: why the labor share falls and who captures the rent

### 3.1 Core papers (verified via abstract/NBER pages)

| Paper | Key finding | Relevance to the Nvidia thesis | Source | Label |
|---|---|---|---|---|
| **Karabarbounis & Neiman (2014)**, "The Global Decline of the Labor Share", *QJE* 129(1):61–103 | Global corporate labor share fell significantly from the early 1980s (WP: about 5 pp over 35 years). The falling **relative price of investment goods** (IT and computers) explains **about half** | Cheaper compute substitutes for labor. AI accelerators are the newest, steepest case of falling price per unit of capability. Note the twist: price *per unit of compute* falls while Nvidia's *gross margin* stays about 75% | [NBER w19136](https://www.nber.org/papers/w19136); [EconPapers](https://econpapers.repec.org/RePEc:oup:qjecon:v:129:y:2014:i:1:p:61-103); [NBER Reporter 2017](https://www.nber.org/reporter/2017number4/trends-factor-shares-facts-and-implications) | `[V]` (the "about half" is in the abstract; the 5 pp is in the WP version) |
| **Autor, Dorn, Katz, Patterson & Van Reenen (2020)**, "The Fall of the Labor Share and the Rise of Superstar Firms", *QJE* 135(2):645–709 | Industries whose concentration rises most show the largest labor-share declines. Output is reallocating toward "superstar" firms with high markups and low labor shares. All seven predictions supported (US Census micro data since 1982, plus international) | Nvidia (data-center GPU share commonly estimated at 80–90%) is a superstar firm in the AI-capex value chain. The question is whether ownership extends its superstar rent into the rental layer | [Harvard/Katz page](https://lkatz.scholars.harvard.edu/publications/fall-labor-share-and-rise-superstar-firms); [BFI PDF](https://bfi.uchicago.edu/wp-content/uploads/fall-of-labor.pdf) | `[V]` |
| **De Loecker, Eeckhout & Unger (2020)**, "The Rise of Market Power and the Macroeconomic Implications", *QJE* 135(2):561–644 | Average markups rose from **21% to 61%** above marginal cost since 1980. The rise is driven by the upper tail; the **median is unchanged**. Average profit rate rose from **1% to 8%** | Nvidia's markup is extreme: at about 75% GM, price is about 4× COGS. App-layer and neocloud margins are thin. The fat right tail is where the value sits | [EconPapers](https://econpapers.repec.org/RePEc:oup:qjecon:v:135:y:2020:i:2:p:561-644); [NBER w23687](https://www.nber.org/papers/w23687) | `[V]` (published-version numbers; the WP said 18%→67%) |
| **Barkai (2020)**, "Declining Labor and Capital Shares", *J. Finance* 75(5):2421–2463 | Both labor and **capital** shares fell. The **pure-profit share rose about 14 pp** of GVA (>12 pp in all specifications; about $1.1T in 2014, about $14k per employee). Linked to concentration | Key nuance: **owning capital is not what earns the rising share; economic rent (market power) is.** Neocloud asset owners (CoreWeave) illustrate it: lots of capital, little profit | [EconPapers](https://econpapers.repec.org/RePEc:bla:jfinan:v:75:y:2020:i:5:p:2421-2463); [LBS](https://www.london.edu/faculty-and-research/academic-research/d/declining-labor-and-capital-shares) | `[V]` |
| **Acemoglu & Restrepo (2022)**, "Tasks, Automation, and the Rise in US Wage Inequality", *Econometrica* 90(5):1973–2016 | **50–70%** of changes in the US wage structure over four decades are accounted for by relative wage declines of groups specialized in routine tasks in rapidly automating industries. Robust to controls for market power and deunionization | Automation shifts income from displaced labor to the owners of automating capital. AI widens the set of automatable tasks | [NBER w28920](https://www.nber.org/papers/w28920); [MIT PDF](https://economics.mit.edu/sites/default/files/2022-10/Tasks%20Automation%20and%20the%20Rise%20in%20US%20Wage%20Inequality.pdf) | `[V]` (MIT News frames it as between-group inequality, a narrower wording) |
| **Korinek & Stiglitz (2018/2017 WP)**, "Artificial Intelligence and Its Implications for Income Distribution and Unemployment", in *The Economics of AI: An Agenda* (NBER/U. Chicago Press), ch. 14 | AI can be Pareto-improving only with redistribution. Two inequality channels: **innovator surplus** and **factor-price changes**. Discusses technological unemployment and a "singularity" case where machines dominate labor | Nvidia's ownership model moves Nvidia from the innovator-surplus channel (one-time) toward a **factor-income channel** (a continuing return on compute capital) | [NBER w24174](https://www.nber.org/papers/w24174); [NBER chapter](https://www.nber.org/chapters/c14018) | `[V]` |
| **Korinek & Suh (2024)**, "Scenarios for the Transition to AGI", NBER WP 32255 | Wages depend on a **race between automation and capital accumulation**. If task complexity is unbounded, wages can rise forever. **If it is bounded and full automation is reached, wages collapse**. Tasks are indexed by the **compute** needed to automate them | In AGI scenarios the scarce, income-earning factor is **compute capital**. Whoever owns it claims output that labor formerly earned. This is the strongest theoretical case for "owning compute" `[S]` | [NBER w32255](https://www.nber.org/papers/w32255); [arXiv 2403.12107](https://arxiv.org/abs/2403.12107) | `[V]` (the paper's claims); scenario relevance `[S]` |

### 3.2 Returns to capital vs growth (Piketty and successors)

| Source | Finding | Label |
|---|---|---|
| Piketty, *Capital in the Twenty-First Century* (2014) | Long-run return on capital about **4–5%**, above growth for most of history. When **r > g**, inherited wealth grows faster than output and incomes | `[V]` via [Liberty Street Economics (NY Fed) discussion](https://libertystreeteconomics.newyorkfed.org/2015/07/a-discussion-of-thomas-pikettys-capital-in-the-twenty-first-century-by-how-much-is-r-greater-than-g) and [TED explainer](https://www.ted.com/ideas/thomas-pikettys-capital-in-the-twenty-first-century-explained/) |
| NY Fed Liberty Street (2015) | Pre-20th-century r − g about **3.5–4.5%**; negative for part of the 20th century; if frontier growth stays fast, r − g could be about 1% rather than Piketty's 3% | `[V]` (same link) |
| Jordà, Knoll, Kuvshinov, Schularick & Taylor (2019), "The Rate of Return on Everything, 1870–2015", *QJE* 134(3):1225–1298 | 16 economies over 145 years. Risky returns (equity, housing) average about **6–8% real** across eras; safe assets much lower (about 2.5% bonds, about 1% bills in an earlier draft). **r > g in most periods**; r − g does not co-move systematically with growth | `[V]` (paper) via [NBER w24112](https://www.nber.org/papers/w24112) and [NBER Reporter](https://www.nber.org/reporter/2018number4/rate-return-everything); the specific % levels are `[R]` from summaries |

**Relevance** `[I]`: r > g is the macro version of the micro thesis. A claim on productive assets compounds faster than labor income, which grows with g (wages track productivity at best). The literature also shows that the *risky* return (equity-like, 6–8%) is what beats g. **Ownership earns r only by bearing risk**, which is exactly the risk Nvidia would take onto its balance sheet.

### 3.3 Counter-literature and measurement critiques (cited from the record, not re-opened this session: `[R]`)
- **Rognlie (2015, Brookings Papers)**, "Deciphering the fall and rise in the net capital share". Much of the long-run rise in the *net* capital share comes from **housing**. Net of depreciation, the productive-capital share rose much less. Medium-high confidence.
  - **Relevance:** GPUs depreciate fast, so the *gross* capital share overstates what compute owners keep. Depreciation on AI hardware is large: CoreWeave's D&A was about 52% of revenue in Q3 2026 (`ws-valuecapture.md`) `[V]`.
- **Elsby, Hobijn & Şahin (2013, Brookings Papers)**, "The Decline of the U.S. Labor Share". About a third of the measured decline is an artifact of how self-employment income is imputed. Offshoring of labor-intensive supply-chain stages is the leading explanation of the rest. Medium-high confidence.
- **Koh, Santaeulàlia-Llopis & Zheng (2020, *Econometrica*)**, "Labor Share Decline and Intellectual Property Products Capitalization". Much of the measured US decline follows the BEA's 1999/2013 decisions to **capitalize IP (software, R&D)**. Medium-high confidence.
  - **Relevance:** Nvidia's own value is largely intangible: CUDA, architectures, software.
- **Haskel & Westlake (2017)**, *Capitalism without Capital*. Intangible investment (software, R&D, design, data, organization) has overtaken tangible investment in several advanced economies. It has "4 S" properties: **scalability, sunkenness, spillovers, synergies**. High confidence on the framework.
  - **Relevance:** Nvidia's historical model monetized a **scalable intangible** (chip design plus the CUDA ecosystem) by selling tangible embodiments. Owning the servers adds **sunk tangible capital** to a business whose edge is intangible. That raises capital intensity and lowers measured ROIC, even if it raises absolute profit `[I]`.
- **Nordhaus (2004)**, "Schumpeterian Profits in the American Economy: Theory and Measurement" (NBER WP). Innovators capture only about **2.2%** of the social surplus from their innovations; most goes to users. Medium confidence on the exact figure.
  - **Relevance:** historically, *users* of general-purpose technologies, not the vendors, captured most of the value. Nvidia's 75% GM is a striking exception that ownership tries to prolong.
- **Acemoglu (2024)**, "The Simple Macroeconomics of AI" (NBER WP; later *Economic Policy*). Projects modest aggregate TFP gains from AI over 10 years (about 0.7% cumulative in the baseline). Medium confidence on the figure.
  - **Relevance:** if aggregate AI productivity gains are modest, the rent pool that compute owners can capture is smaller than the bull case assumes.

---

## 4. Evidence on who captures value in the AI stack today

### 4.1 Margin ladder (most recent primary figures)

| Layer | Company / period | Revenue | Margin metric | Source | Label |
|---|---|---|---|---|---|
| Chip/system seller (bottleneck IP owner) | **Nvidia Q3 FY27** (to 25 Oct 2026) | $115.8B | GM **74.8% GAAP / 74.9% non-GAAP**; operating income $77.5B, operating margin **~66.9%** `[I]`; Q4 guide GM 71–72% | [Q3 FY27 release](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000088/q3fy27pr.htm) (via `ws-history.md`, `ws-valuecapture.md`) | `[V]` |
| Hyperscaler (owns and rents a diversified fleet) | **AWS Q3 2026** | $46.0B (+39%) | Operating income $17.8B, about **38.7%** `[I]` | [Amazon Q3 2026 release](https://www.sec.gov/Archives/edgar/data/1018724/000101872426000038/amzn-20260930xex991.htm) (via `ws-competition.md`) | `[V]` |
| Hyperscaler | **Google Cloud Q3 2026** | $30.7B (+103%) | Operating income $11.1B, **36%**; includes TPU *system sales* | [Alphabet 10-Q](https://www.sec.gov/Archives/edgar/data/1652044/000165204426000084/goog-20260930.htm) (via `ws-competition.md`) | `[V]` |
| Pure-play GPU **owner/lessor** (neocloud) | **CoreWeave Q3 2026** | $3,661M | Operating income $207M (**5.7%**); interest expense $846M (**23.1%** of revenue); net loss $709M (**−19.4%**). 9M 2026: op income $14M on $8,314M (about 0.2%); net loss $2,075M | [CoreWeave 10-Q Q3 2026](https://www.sec.gov/Archives/edgar/data/1769628/000176962826000465/crwv-20260930.htm) (read directly) | `[V]` |
| Model/app layer | **Anthropic** | 2024 $386M; 2025 $4,585M; H1 2026 $16,286M | Compute and infrastructure as % of revenue: **653% → 160% → 55%**. Operating margin: **−772% → −176% → −4%** | [Anthropic S-1](https://www.sec.gov/Archives/edgar/data/2130357/000162828026067168/anthropicpbc-sx1.htm) (read directly) | `[V]` (numbers); ratios `[I]` |

**Reading** `[I]`:
1. **The bottleneck seller captures the most.** Nvidia's ~67% operating margin is about 1.7× AWS's and about 12× CoreWeave's. Nvidia earned this by **selling**: the transfer itself was highly profitable because scarcity let it price close to the buyer's whole expected rent.
2. **Asset ownership without a bottleneck earns a thin spread.** CoreWeave holds billions of dollars of GPUs and earns a 62% EBITDA margin (`ws-valuecapture.md`), but depreciation and interest take nearly all of it. That is the Barkai result in one income statement: **capital earns its cost; rents go to market power.**
3. **The app layer is moving from deep losses to near break-even** as revenue grows faster than committed compute. Compute is still 55% of Anthropic's revenue. Model labs are the end-payers for the compute rent, and they are diversifying chips: Anthropic's compute commitments split roughly 38% Nvidia and 42% Google TPU (`ws-competition.md`) `[I]`.
4. **Implication for the thesis.** Nvidia does not need ownership to capture value today; selling already captures most of it. Ownership is a hedge for when scarcity fades. It lets Nvidia:
   - **keep a senior claim** on each GPU's earnings after the sale price would otherwise have fallen;
   - **control the secondary-market price of compute** (Patel: "you don't tend to depress the price of compute artificially too quickly", transcript lines 460–466) `[V that it was said]`;
   - **substitute its cheap capital** for neoclouds' expensive capital.

### 4.2 Hyperscaler evidence that owning and renting compute earns durable returns: AWS 2013–2025

| Year | AWS net sales ($M) | AWS operating income ($M) | Operating margin `[I]` | Source (10-K, read directly) |
|---|---|---|---|---|
| 2013 | 3,108 | 673 | 21.7% | [FY2015 10-K](https://www.sec.gov/Archives/edgar/data/1018724/000101872416000172/amzn-20151231x10k.htm)* |
| 2014 | 4,644 | 660 | 14.2% | same* |
| 2015 | 7,880 | 1,863 | 23.6% | same* |
| 2016 | 12,219 | 3,108 | 25.4% | [FY2018 10-K](https://www.sec.gov/Archives/edgar/data/1018724/000101872419000004/amzn-20181231x10k.htm) |
| 2017 | 17,459 | 4,331 | 24.8% | same |
| 2018 | 25,655 | 7,296 | 28.4% | same |
| 2019 | 35,026 | 9,201 | 26.3% | [FY2021 10-K](https://www.sec.gov/Archives/edgar/data/1018724/000101872422000005/amzn-20211231.htm) |
| 2020 | 45,370 | 13,531 | 29.8% | same |
| 2021 | 62,202 | 18,532 | 29.8% | same |
| 2022 | 80,096 | 22,841 | 28.5% | [FY2024 10-K](https://www.sec.gov/Archives/edgar/data/1018724/000101872425000004/amzn-20241231.htm) |
| 2023 | 90,757 | 24,631 | 27.1% | [FY2025 10-K](https://www.sec.gov/Archives/edgar/data/1018724/000101872426000004/amzn-20251231.htm) |
| 2024 | 107,556 | 39,834 | 37.0% | same |
| 2025 | 128,725 | 45,606 | 35.4% | same |
| Q3 2026 | 46,000 | 17,800 | ~38.7% | Amazon Q3 2026 release (via `ws-competition.md`) |

\*In the FY2015 10-K, segment operating income **excluded stock-based compensation**. From the 2016 10-K onward, Amazon allocated SBC to segments, so 2013–2015 margins are not strictly comparable (overstated against later years) `[V]`.

**Reading** `[I]`:
- A diversified owner-operator of compute (AWS) has kept **25–39% operating margins for a decade** while continually reinvesting.
- Owning productive infrastructure *plus* a software/services layer *plus* customer lock-in produces the durable annuity the thesis describes.
- This is evidence that **ownership can work when combined with a platform**, not that raw GPU ownership works. CoreWeave shows the raw-ownership case.

**AWS's own view of the trade-off** (as summarized in `ws-competition.md`, `[R]`):
- Jassy framed selling Trainium externally (planned from late 2027) as realizing revenue sooner, against internal rental yielding more lifetime cash flow over a 5–6-year life.
- That is a near-verbatim statement of "sell to monetize the transfer vs own to monetize productivity". **Balance-sheet capacity**, not technology, decides the choice `[I]`.

---

## 5. Finance concepts: annuities, perpetuities, lessor spreads, and when owning beats selling

### 5.1 Valuation identities (standard finance; formulas exact)
- **Present value of a level perpetuity:** PV = C / r. At r = 8%, $1/yr is worth **$12.50** `[I]`.
- **Growing perpetuity (Gordon):** PV = C / (r − g). At r = 8%, g = 3%, $1/yr is worth **$20.00** `[I]`.
- **Level annuity for n years:** PV = C × [1 − (1+r)^−n] / r.
  - 5 years at 9%: factor **3.890**. So a 5-year annuity is worth **35%** of a perpetuity paying the same amount.
  - 25 years at 6%: factor **12.78**, closer to perpetuity-like.
- **Capital recovery factor (rent needed to recover an investment K):** CRF = r / [1 − (1+r)^−n]. The capital-only rent per year is K × CRF.
- **Sale price as discounted rents.** In a competitive, frictionless rental market, P_sale = Σ E[rent_t − opex_t] / (1+r)^t + PV(residual). **Selling and owning have equal value; the seller simply receives the PV up front** (Miller & Upton 1976, "Leasing, buying, and the cost of capital services", *J. Finance*; Myers, Dill & Bautista 1976) `[R]`.

**What this means for the "chips go SaaS" claim** `[I]`:
- Recurring revenue is not more valuable than a sale *per se*. A rent stream with PV equal to the sale price is worth exactly the sale price.
- Recurring revenue from owned **capital-heavy** assets is valued like **leasing/utility/REIT** cash flows: depreciation-heavy, financing-sensitive. It is not valued like software SaaS, which has about 75–80% gross margins and little capex.
- Patel's "chips go SaaS" (transcript line 449) captures the *recurrence*, not the *economics*.

### 5.2 Capital-only rent needed per GPU-hour (excludes power, facility, operations)

Inputs: K = **$66k**, Nvidia's estimated cash outlay per Rubin GPU slot, or K = **$120k**, the all-in market price a third-party buyer pays. Both come from `ws-valuecapture.md` and are `[R]`/`[I]`.

| K | Life n | r = 6% | r = 9% | r = 12% |
|---|---|---|---|---|
| $66k (Nvidia cost basis) | 4 yr | $2.56/billable-hr | $2.74 | $2.92 |
| $66k | 5 yr | $2.10 | **$2.28** | $2.46 |
| $66k | 6 yr | $1.80 | $1.98 | $2.16 |
| $120k (market price) | 4 yr | $4.65 | $4.97 | $5.31 |
| $120k | 5 yr | $3.83 | **$4.14** | $4.47 |
| $120k | 6 yr | $3.28 | $3.59 | $3.92 |

Billable hours = 8,760 × 85% utilization. All cells `[I]`.

**Key interpretation** `[I]`:
- The reported **"first $5/GPU-hour"** to Nvidia is roughly the **capital recovery on the full market value of the GPU** (about $4–5 at 9–12%, 4–5 years). In other words, **Nvidia is pricing its senior tranche to recover what it would have earned from selling, with a small premium**, and leaving the operator the band above.
- Measured against Nvidia's **production cost** ($66k), $5 looks like a large spread (about 2.2× capital recovery). But the relevant **opportunity cost** for a supply-constrained seller is the **forgone sale price**, not production cost.
- The cost-basis advantage is real only for units Nvidia **could not otherwise sell at full price**: in a demand-constrained world, for price-discriminated segments, or for export-restricted markets where a sale is not allowed but ownership with compliance monitoring is.

### 5.3 Own vs sell: break-even

The sale alternative is about $54k of gross profit; the ownership alternative needs about $66k of cash. Equivalently, ownership must return PV(take) ≥ $120k at the chosen discount rate.

| Case | Nvidia take | Life | Utilization | r | PV of take | PV − $66k outlay | vs sale GP $54k |
|---|---|---|---|---|---|---|---|
| Base | $5 flat | 5 | 85% | 9% | $144.8k | **$78.8k** | Own wins by ~$25k (1.46×) |
| Short life / low utilization | $5 | 4 | 70% | 9% | $99.3k | $33.3k | **Sell wins** |
| Long life / high utilization | $5 | 6 | 95% | 9% | $186.7k | $120.7k | Own wins 2.2× |
| Higher discount rate | $5 | 5 | 85% | 12% | $134.2k | $68.2k | Own wins 1.26× |
| Market price falls 30%/yr from $8.5 (take = min(P, $5)) | declining | 5 | 85% | 9% | $119.7k | $53.7k | **≈ breakeven** |

Break-even level take (PV = $120k at 9%): **$4.14/hr** (5 yr, 85%); **$6.04/hr** (4 yr, 70%); **$3.59/hr** (6 yr, 85%). All `[I]`, consistent with `ws-valuecapture.md` §0.

**Structural insight on the waterfall** `[I]`:
- Nvidia's "first $5" makes it **both owner and senior claimant**. It is protected against price declines until the market rent falls below $5. The 30%/yr-decline row shows the senior tranche only starts to bind in year 3.
- The cloud operator holds the **first-loss operating band ($5–8)**. Nvidia also keeps an **equity-like kicker** (a share above about $8).
- In capital-structure terms, Nvidia holds **senior debt plus residual title plus upside warrants** on each GPU. The operator holds a thin mezzanine position without owning the asset.
- This allocation of risk is far more favorable to Nvidia than plain ownership. It is closer to a vendor-financed lease with a revenue-share kicker, like aircraft OEM/lessor structures.

### 5.4 Why lessors earn a spread over their cost of capital, and how thin it is

**Air Lease Corp FY2025 10-K** (read directly; [10-K](https://www.sec.gov/Archives/edgar/data/1487712/000162828026007707/al-20251231.htm)) `[V]`:

| Metric | Value |
|---|---|
| Total rental of flight equipment revenue | **$2,684.5M**; lease rentals $2,615.4M |
| Fleet net book value | $28.2B (end-2024) → **$29.1B** (end-2025); 490 owned aircraft |
| Depreciation | **$1,223.5M** |
| Interest expense | **$890.6M** |
| Composite cost of funds | **4.15%** |
| Strategy | Own each aircraft for about the **first third of its 25-year useful life**, "to maximize residual values and minimize the risk of obsolescence" |
| Pitch to airlines | Leasing provides "fleet flexibility while eliminating residual value risk for lessees" |

Derived ratios `[I]`:
- Gross rental yield **about 9.4%** of average NBV.
- Depreciation **about 4.3%** of NBV.
- Net lease yield after depreciation **about 5.1%**, against a **4.15%** debt cost.
- **The spread over cost of debt is about 1 pp on assets.** Leverage turns that into an equity return.

**Why lessors exist at all**, ranked by relevance to Nvidia `[I]`/`[R]`:
1. **Cost-of-capital arbitrage.**
   - Investment-grade lessors fund more cheaply than many lessees.
   - Nvidia's case: Nvidia is investment grade with $32.4B of debt (`ws-history.md`). CoreWeave's bonds yielded about 11% before its $4.3B investment-grade loan (transcript claim (d); `ws-financing.md`) `[R]`. Oracle is about one notch above junk with about $135B of debt (transcript) `[R]`.
   - Valuing the same $5 × 85% × 5-year stream at **7% vs 11%** gives PVs of **$152.7k vs $137.6k**. **About $15k per GPU (~10%) of value comes purely from the funding-cost difference** `[I]`.
2. **Residual-value expertise and remarketing.** The owner who controls redeployment (second-life inference, other regions) realizes higher residuals. Nvidia knows its own roadmap and software stack better than anyone `[I]`.
3. **Risk transfer to the party best able to bear it.** Air Lease markets leasing as removing residual risk from airlines `[V]`. Nvidia's pitch removes GPU residual and financing risk from regional clouds `[R]`.
4. **Tax** (depreciation shields): jurisdiction-specific, not analyzed here.
5. **Market power and price discrimination.** See §5.5.

**Crucial contrast: asset life** `[I]`:
- An aircraft lessor recovers capital over a **25-year** asset, so annual capital recovery is a small fraction of cost.
- A GPU lessor must recover capital over about **4–6 years** while the vendor ships a better product **every year**.
- So the required rent is a much larger share of asset value each year: CRF about 26% a year at 9% over 5 years, vs about 7.8% a year at 6% over 25 years. The **margin for error on utilization and price is correspondingly smaller**.

### 5.5 The durable-goods-monopoly logic: why a dominant vendor may *prefer* leasing (`[R]` theory; application `[I]`)
- **Coase (1972), "Durability and Monopoly" (*J. Law & Econ.*).** A monopolist selling a durable good cannot commit not to cut prices later. Rational buyers wait, which pushes prices toward competitive levels. **Leasing restores the monopolist's ability to price** because it keeps ownership of the stock.
- **Bulow (1982), "Durable-Goods Monopolists" (*JPE*).** A monopolist that **sells** competes with its own used units and has incentives to make goods *less* durable. A monopolist that **leases** internalizes the whole stock.
- **Historical precedents (legal record, `[R]`):**
  - United Shoe Machinery's lease-only policy was found to be monopolization: *United States v. United Shoe Machinery Corp.*, 110 F. Supp. 295 (D. Mass. 1953).
  - IBM's 1956 consent decree required it to **offer machines for sale** as well as lease.
  - Xerox's leasing practices drew a 1975 FTC consent order.
- **Application to Nvidia** `[I]`:
  - Under the sale model, every Hopper/Blackwell sold becomes a future competitor to Nvidia's next generation in the rental market. Huang's widely reported GTC 2025 quip: once Blackwell ships, "you couldn't give Hoppers away" `[R]`.
  - Under ownership, Nvidia controls the stock and the price floor. Patel's remark that the first-$5 structure means "you don't tend to depress the price of compute artificially too quickly because you keep the price at a point that they want to keep it" (transcript lines 460–466) is **exactly the Coase/Bulow mechanism** in plain language.
  - **Implication:** ownership can raise Nvidia's lifetime rent extraction *beyond* the sale-equivalent PV. That is where its real economic gain lies, and also its **antitrust exposure** `[S]`.

### 5.6 Risks of ownership (where owners historically lose)

| Risk | Mechanism | AI-compute evidence | Label |
|---|---|---|---|
| **Technological obsolescence** | New generations cut the market value of old capacity. The owner's own product cadence becomes its enemy | Annual Nvidia cadence. Rubin claims up to 10× lower cost per token vs Blackwell (`ws-valuecapture.md`). Token prices fall 10–40×/yr at fixed capability, while GPU-hour prices for a given chip fall about 15–30%/yr (same) | `[R]` |
| **Utilization** | Rent accrues only on billed hours; fixed costs accrue on all hours | Break-even swings from $4.14 to $6.04/hr between the (5 yr, 85%) and (4 yr, 70%) cases (§5.3) | `[I]` |
| **Price risk** | Spot and contract rents are volatile | H100 1-yr index $1.70 (Oct 2025) → $2.35 (Mar 2026) → about $2.80 (Oct 2026). B200 rent fell 12.2% in 30 days to 13 Dec 2026. SMM reports ex-China multi-year high-end contract prices fell 30–40% in two weeks in late Nov 2026 (`ws-valuecapture.md`) | `[R]` |
| **Leverage / financing** | Fixed interest against variable rents; refinancing risk | CoreWeave interest 23% of revenue, net loss Q3 2026 `[V]`. Oracle about one notch above junk with about $135B of debt (transcript) `[R]` | mixed |
| **Counterparty** | Lessee or operator default | Lucent FY2001: customer-financing provision **$2.25B**, about 60% from three customers incl. One.Tel and Winstar `[V]` | `[V]` |
| **Regulatory / geopolitical** | Export rules, seizure, diversion | The ownership model is itself pitched as anti-smuggling. Lutnick testimony on closing Malaysia/Singapore rental loopholes (transcript claim (g)) | `[R]` |
| **Accounting / valuation** | Depreciation-life assumptions drive reported profit | Burry's "$176B understatement" depreciation critique (`ws-financing.md`) | `[R]` |
| **Conflict of interest** | As seller Nvidia benefits from fast obsolescence; as owner it suffers from it | Structural `[I]` | `[I]` |

---

## 6. Labor vs ownership at the unit level: GPU-hours vs worker-hours (illustration)

| Quantity | Value | Derivation | Label |
|---|---|---|---|
| Hours in a year | 8,760 | 365 × 24 | arithmetic |
| Full-time schedule | ~2,000 h | 40 h × 50 weeks (definitional, not a survey figure) | arithmetic |
| GPU productive hours / worker hours | **~4.4×** | 8,760 / 2,000 | `[I]` |
| Nvidia's annual take per Rubin GPU at first-$5, 85% utilization | **$37,230** | 5 × 8,760 × 0.85 | `[I]` |
| Market rent per Rubin GPU at $8.5 (3-yr committed), 85% utilization | **$63,291** | 8.5 × 8,760 × 0.85 | `[I]` (price `[R]` from `ws-valuecapture.md`) |
| Nvidia net income per employee, FY2026 | **≈$2.86M** | $120,067M / ~42,000 | `[I]` from `[V]` inputs |

**Interpretation** `[I]`/`[N]`:
- One GPU earns rent in the same range as the annual earnings of a typical full-time US worker: roughly mid-$60k. I did not verify the BLS median-earnings figure this session (BLS blocked), so treat that comparison as approximate.
- The GPU needs **no owner hours**, runs 4.4× the hours, and can be replicated by spending capital. That is the empirical core of "time sovereignty": **income decoupled from the owner's hours**.
- The normative reading ("therefore own rather than work") does not follow without accounting for risk, required capital, and the fact that the GPU's earning life is about 5 years, while a worker's human capital lasts about 40.

---

## 7. Intangible capital and the platform/rentier frame
- **Nvidia's historical model is intangible capital monetized through tangible sales** `[V]`/`[I]`:
  - Capex was **1.7–6.8% of revenue every year FY2015–FY2026**, and net PP&E was only about 5% of assets at FY2026 (`ws-history.md`).
  - Cumulative FY2015–FY2026 capex was **$16.4B** against cumulative FCF of **$214.9B**.
  - The intangible assets (architecture, CUDA, NVLink, software libraries) scale at near-zero marginal cost: Haskel–Westlake's "scalability".
- **Moving to ownership is a deliberate shift toward tangible, sunk capital** `[I]`:
  - Through 9M FY2027, net PP&E rose 85% to $19.2B, Q3 capex was $4.4B, and $518B of off-balance-sheet commitments plus $118B of guarantees were disclosed (`ws-history.md`) `[V]`.
  - In rentier/platform terms, Nvidia moves from **collecting a toll on access to its IP** (a one-time toll per chip) to **collecting a recurring toll on the flow of compute** (per GPU-hour).
  - Platform economics says recurring tolls are most defensible when the platform controls a complementary bottleneck. Here that is the software stack (CUDA), the interconnect (NVLink) and, newly, **export-compliance legitimacy** for overseas deployment `[I]`.
- **Revenue-share participation already exists in filings** `[V]`. The Q3 FY27 CFO commentary discloses $32B of "neocloud agreements": Nvidia "will earn revenue on the upfront sale of our infrastructure and if certain criteria are met, … participate in revenue share generated by the neoclouds from their third-party customers" (via `ws-valuecapture.md`). The reported overseas model extends this from **sale + revenue share** to **retained title + revenue share** `[R]`.

---

## 8. Counter-evidence: infrastructure owners who lost, and why

| Episode | What happened | Mechanism | Relevance to Nvidia owning compute | Label |
|---|---|---|---|---|
| **British Railway Mania (1840s)** | Speculative capital poured into railway companies; many failed or merged at large losses. The network was built and society benefited | Overbuilding and duplicate routes; returns competed away; financing ran ahead of traffic (Odlyzko's work on the mania) | Socially valuable infrastructure ≠ privately profitable ownership | `[R]` |
| **US railroads (1873, 1893 panics)** | Waves of railroad receiverships; ownership passed to bondholders and reorganizers | Fixed debt against volatile traffic and rate wars | Leverage plus a capacity glut transfers ownership to creditors | `[R]` |
| **Telecom fiber glut (1998–2002)** | Carriers laid huge fiber capacity. A small fraction was lit by 2001–02 (commonly cited in single-digit %). **Global Crossing** (Jan 2002) and **WorldCom** (Jul 2002, with accounting fraud) filed for bankruptcy. Bandwidth prices collapsed | Optics improvements (DWDM) multiplied the capacity of *existing* fiber, an obsolescence-by-efficiency shock; debt-financed overbuild | **The closest analogue.** Rubin's claimed 10× cost-per-token gain is a DWDM-like shock to the value of installed Blackwell/Hopper capacity. Owners of the old generation lose; the *user* (model labs, app layer) gains | `[R]` (dates high confidence; lit-fiber % medium) |
| **Lucent and vendor financing (2000–01)** | Customer-financing commitments **$8.1B** at Sep 2000 (28% of FY2000 revenue $28.9B); FY2001 provision for uncollectibles and customer financings **$2.25B**; revenue fell to **$21.3B (−26%)**. Lucent called itself "vulnerable to downturns in our customers' businesses as a result of our customer financing arrangements" | The vendor's balance sheet propped up customers' demand; when customer credit failed, the vendor took the loss *and* the revenue drop | Nvidia's $118B guarantees, equity stakes in customers, and now proposed ownership move it toward the same exposure. Nvidia's position is much stronger (cash generation, 75% GM vs Lucent's crisis), but the **reflexivity is the same** | `[V]` ([Lucent FY2001 10-K](https://www.sec.gov/Archives/edgar/data/1006240/000095011701501896/a31752.txt)); comparison `[I]` |
| **Airlines** | Persistently low returns on capital over decades. Buffett's Berkshire letters joke that a capitalist at Kitty Hawk should have shot Orville down | Commoditized service, high fixed costs, cyclical demand, capacity added by competitors | Owning the *operating* asset in a commoditized service market earns little. Note that the **lessors** (Air Lease) and engine OEMs did better than the airlines: the capital-provider niche earns a thin but steady spread | `[R]` (quote from memory, not re-verified); Air Lease `[V]` |
| **Perez cycle (installation vs deployment)** | Carlota Perez (2002), *Technological Revolutions and Financial Capital*: in the "installation" phase financial capital over-builds infrastructure, a crash follows, and gains then accrue in the "deployment" phase | Infrastructure owners in the frenzy often lose; users and later entrants gain | Puts AI capex 2023–2026 in the installation frenzy `[S]`. Whether Nvidia's ownership is acquired near a peak is the central risk | `[R]` framework; application `[S]` |

**Cases where infrastructure owners did win** (for balance) `[I]`:
- **AWS** (§4.2): a decade of 25–39% margins `[V]`.
- **Aircraft lessors**: a thin but steady spread (§5.4) `[V]`.
- Long-lived regulated assets (utilities, towers, toll roads): not re-verified here `[R]`.

**Common factors in the wins** `[I]`:
1. Asset life long relative to the technology cycle.
2. Long contracted cash flows with creditworthy counterparties.
3. Constrained supply (permits, spectrum, slots, or a technology bottleneck).
4. A software/service layer that differentiates the rental.
5. Moderate leverage.

**Common factors in the losses** `[I]`:
1. Rapid efficiency gains that obsolete installed capacity.
2. Debt-financed overbuild.
3. Commoditized output.
4. Vendor or customer financing that hides true demand.

**Nvidia scores mixed** `[I]`:
- **Strong** on (3) and (4) of the win list: CUDA and NVLink give it a bottleneck and a differentiated layer.
- **Weak** on (1): a 4–6-year life against an annual cadence.
- **Strong** on (5): low leverage.
- **Exposed** to loss-factors (1) and (4).

---

## 9. Implications for the thesis: "selling a productive asset monetizes its transfer; retaining ownership monetizes its productivity repeatedly"

1. **The statement is true as an accounting and economic identity, but not as a value claim** `[I]`.
   - A sale books the PV of expected productivity once, at the price the market will bear. Ownership books realized productivity each period.
   - In frictionless markets the two have equal value (Miller–Upton). The thesis creates value **only through frictions**, which must be named:
     - Nvidia's cost-of-capital edge: about 10% of PV per GPU in the 7% vs 11% example.
     - Durable-goods-monopoly pricing control (Coase/Bulow).
     - Upside capture if scarcity persists (the 2026 re-inflation of H100 rents shows this option has value).
     - The regulatory legitimacy of compliant overseas deployment.
     - Residual-value control.
2. **Evidence says rents go to bottlenecks, not to ownership per se** `[V]`/`[I]`.
   - Barkai, De Loecker et al. and Autor et al. at the macro level; CoreWeave's thin margins vs Nvidia's 67% operating margin at the micro level.
   - Nvidia's ownership model is powerful because the **bottleneck owner is also the asset owner**: it buys the asset at production cost, funds it at investment-grade rates, and takes a senior claim on the cash flow.
   - If Nvidia's bottleneck erodes (TPU, Trainium, AMD Helios, custom ASICs; `ws-competition.md`), the ownership annuity degrades into CoreWeave-style economics, earning the cost of capital and not much more.
3. **The macro tailwind is real but disputed in size** `[V]`/`[R]`/`[S]`.
   - The labor share is at series lows (52.7–52.8%, BLS 2026), and AGI-scenario theory (Korinek–Suh) makes compute the residual claimant on output.
   - Measurement critiques (housing, IP capitalization, self-employment, depreciation) and modest-TFP views (Acemoglu 2024) temper the "capital takes all" narrative.
   - The report should present the labor-share facts as **context**, not as proof that Nvidia's ownership model will earn super-normal returns.
4. **Recurring ≠ perpetual** `[I]`.
   - A single GPU is a 4–6-year annuity; a 5-year annuity is worth only 35% of a perpetuity at 9%.
   - The "recurring" claim becomes perpetuity-like only at the **fleet** level, through reinvestment in each new generation. That depends on continued technical leadership: the same foundation as the sale model, now with balance-sheet leverage on top.
5. **Ownership changes Nvidia's risk profile and should change how it is valued** `[I]`/`[S]`.
   - Capital intensity, depreciation and lessor-type risks (utilization, obsolescence, counterparty, regulation) come onto Nvidia's books.
   - The cash-flow profile shifts from front-loaded (sale) to back-loaded (rental). Reported revenue growth slows at first even if lifetime value rises.
   - Markets may price these cash flows on lessor/utility multiples rather than SaaS multiples. Patel's "chips go SaaS" is a framing to scrutinize, not to adopt.
6. **The time-sovereignty framing in one sentence** `[N]`/`[I]`: owners of productive systems earn without trading their hours. That privilege is paid for with risk, and **its durability depends on scarcity that the owner must keep defending.**

---

## 10. What is verified vs reported vs inferred

**Verified (`[V]`; primary documents read directly, or ≥2 independent outlets)**
- Amazon AWS segment sales and operating income 2013–2025 (10-Ks, read directly), plus Q3 2026 (sibling, SEC release).
- CoreWeave Q3 2026: revenue $3,661M, operating income $207M, interest $846M, net loss $709M. 9M: revenue $8,314M, operating income $14M, net loss $2,075M (10-Q, read directly).
- Anthropic S-1: revenue 2023–H1 2026; compute and infrastructure expense; operating loss (read directly).
- Air Lease FY2025: rental revenue, depreciation, interest, cost of funds 4.15%, 25-year life, first-third ownership strategy (10-K, read directly).
- Lucent FY2001: customer financing commitments ($8.1B → $5.3B), provision $2.249B, revenue $28.9B → $21.3B, risk-factor language (10-K, read directly).
- Nvidia headcount: ~42,000 (FY2026) and ~29,600 (FY2024) (10-Ks, read directly). FY2026 financials and Q3 FY27 margins (sibling notes from SEC filings).
- Labor share 52.8% for Q2 2026, record low since 1947 (≥2 outlets). ILO global labour income share 53.0% → 52.4% (2014–24), with US$2.4T foregone in 2024 (ILO/UN).
- Academic findings at abstract level: Karabarbounis–Neiman (about half from investment-goods prices), Autor et al. (superstar firms), De Loecker et al. (21% → 61%), Barkai (+14 pp pure profit), Acemoglu–Restrepo (50–70%), Korinek–Suh (wage collapse under bounded complexity plus full automation), Korinek–Stiglitz (channels), Jordà et al. (r > g; risky returns 6–8%).

**Reported (`[R]`)**
- Q3 2026 revised labor share 52.7% (several secondary outlets; BLS table not read). Q3 preliminary 53.0% and Q2 revision to 53.3% (conflicting vintages).
- Goldman (40% of 7.5 pp); JPMorgan Feroli (below 50% by end of decade); EY-Parthenon (profits 14.9% of GDP); Tax Foundation counter-tabulation.
- Nvidia ownership-model terms (first $5, $5–8 to cloud, shared above about $8): Bloomberg/WSJ via aggregators (sibling notes).
- GPU rental price indices; Rubin cost estimates ($55k GPU, $66k Nvidia outlay, $120k all-in): sibling notes, analyst estimates.
- Literature not re-opened this session: Rognlie, Elsby–Hobijn–Şahin, Koh et al., Haskel–Westlake, Nordhaus (2.2%), Acemoglu (2024), Coase, Bulow, Miller–Upton, Perez, Odlyzko.
- Legal precedents: United Shoe 1953, IBM 1956, Xerox 1975.
- Historical busts: Global Crossing, WorldCom, lit-fiber share, railroad receiverships, Buffett airline quip.
- Huang's "couldn't give Hoppers away" quip.
- Transcript claims: CoreWeave bonds about 11%, Oracle about $135B debt (the transcript records that they were *said*; the facts themselves are reported).

**Inferred (`[I]`)**
- All margin ratios computed from filings: AWS margins by year, CoreWeave 5.7% / 23.1% / −19.4%, Anthropic ratios, Nvidia 66.9%, Air Lease yields.
- Capital-recovery tables, own-vs-sell break-evens ($4.14 / $6.04 / $3.59), cost-of-capital arbitrage (about $15k per GPU), the 35% annuity-to-perpetuity ratio.
- GPU-hour vs worker-hour comparison.
- Nvidia guarantees at about 55% of FY2026 revenue and about 28% of implied FY2027 revenue.
- The interpretation that rents accrue to bottlenecks, and the application of Coase/Bulow to Nvidia.

**Speculative (`[S]`)**
- Labor share falling below 50%.
- AGI-scenario relevance of compute ownership.
- Antitrust exposure of a lease-centric Nvidia.
- AI capex being in a Perez "installation frenzy".
- Market multiple re-rating (lessor vs SaaS).

**Normative (`[N]`)**
- Whether "time sovereignty" is desirable.
- Whether capital income is deserved.
- Whether individuals or firms *should* prefer ownership.

---

## 11. Open questions
1. **BLS Table B/labor-share line for the Q3 2026 revised release.** I could not read it directly (bls.gov blocked). The 52.7% and the Q2 revision (52.8% → 53.3%?) need confirmation from the primary table.
2. **The GPU-hour definition.** Is the reported "$5 per GPU-hour" per Rubin *package* or per *die*? A per-die definition doubles the take (flagged in `ws-valuecapture.md`).
3. **Revenue-share split above about $8/hr, contract length, and the termination/repricing provisions** that determine whether Nvidia's take is truly senior.
4. **Accounting treatment.** Would Nvidia-owned fleets be operating-lease lessor assets (rental revenue plus depreciation) or service revenue? And how will Nvidia set depreciation lives against its own annual cadence?
5. **Antitrust.** Would regulators view a lease-only or ownership-first model for export markets through the United Shoe / IBM lens, especially with Nvidia's market share?
6. **Re-verifying the literature this session could not re-open** (search budget exhausted): Rognlie, Elsby et al., Koh et al., Nordhaus's 2.2%, Acemoglu (2024) TFP figure, historical fiber-utilization and railroad-receivership statistics.
7. **Fleet-level renewability.** What reinvestment rate keeps a fleet annuity "perpetual" once Rubin Ultra and Feynman ship, and how much of each generation would Nvidia retain rather than sell?
8. **Comparable valuation evidence.** How do public markets value lessor cash flows (e.g. AerCap, data-center REITs) against hardware-sale earnings? Not collected here.

---

## 12. Sources (all URLs used above)

**SEC EDGAR (read directly via curl)**
- Amazon 10-K FY2015: https://www.sec.gov/Archives/edgar/data/1018724/000101872416000172/amzn-20151231x10k.htm
- Amazon 10-K FY2018: https://www.sec.gov/Archives/edgar/data/1018724/000101872419000004/amzn-20181231x10k.htm
- Amazon 10-K FY2021: https://www.sec.gov/Archives/edgar/data/1018724/000101872422000005/amzn-20211231.htm
- Amazon 10-K FY2024: https://www.sec.gov/Archives/edgar/data/1018724/000101872425000004/amzn-20241231.htm
- Amazon 10-K FY2025: https://www.sec.gov/Archives/edgar/data/1018724/000101872426000004/amzn-20251231.htm
- CoreWeave 10-Q Q3 2026: https://www.sec.gov/Archives/edgar/data/1769628/000176962826000465/crwv-20260930.htm
- Anthropic S-1 (Oct 2026): https://www.sec.gov/Archives/edgar/data/2130357/000162828026067168/anthropicpbc-sx1.htm
- Air Lease 10-K FY2025: https://www.sec.gov/Archives/edgar/data/1487712/000162828026007707/al-20251231.htm
- Lucent 10-K FY2001: https://www.sec.gov/Archives/edgar/data/1006240/000095011701501896/a31752.txt
- Nvidia 10-K FY2026: https://www.sec.gov/Archives/edgar/data/1045810/000104581026000021/nvda-20260125.htm
- Nvidia 10-K FY2024: https://www.sec.gov/Archives/edgar/data/1045810/000104581024000029/nvda-20240128.htm

**SEC EDGAR (via sibling notes)**
- Nvidia Q3 FY27 release: https://www.sec.gov/Archives/edgar/data/1045810/000104581026000088/q3fy27pr.htm
- Nvidia Q3 FY27 CFO commentary: https://www.sec.gov/Archives/edgar/data/1045810/000104581026000088/q3fy27cfocommentary.htm
- Amazon Q3 2026 release: https://www.sec.gov/Archives/edgar/data/1018724/000101872426000038/amzn-20260930xex991.htm
- Alphabet Q3 2026 10-Q: https://www.sec.gov/Archives/edgar/data/1652044/000165204426000084/goog-20260930.htm

**Labor share data and coverage**
- BLS release archive (8 Dec 2026): https://www.bls.gov/news.release/archives/prod2_12082026.htm
- Fortune 4 Sep 2026: https://fortune.com/2026/09/04/ai-productivity-labor-share/
- Fortune 16 Sep 2026: https://fortune.com/2026/09/16/goldman-middle-class-labor-share-income-record-low/
- IndexBox: https://www.indexbox.io/blog/us-workers-share-of-economic-output-falls-to-record-low-of-528-lowest-since-1947/
- Axios 6 Aug 2026: https://axios.com/2026/08/06/ai-boom-labor-workers-income
- S&P Global 30 Jun 2026: https://www.spglobal.com/market-intelligence/en/news-insights/articles/2026/6/labor-share-of-economic-growth-hits-new-low-ai-adoption-could-further-the-trend-103271014
- mlq.ai: https://mlq.ai/news/us-productivity-revised-up-to-49-as-labors-share-hits-a-record-low/
- The Company Chronicle: https://thecompanychronicle.com/story/us-productivity-revised-4-9-percent-labor-share-record-low-unit-labor-costs-fall-december-8-2026
- Le Private Banker: https://leprivatebanker.com/2026/12/08/us-productivity-revised-up-to-4-9-the-fastest-since-2020-as-unit-labor-costs-fall-2-and-labors-share-hits-a-record-low/
- makerstations: https://www.makerstations.io/us-worker-productivity-revised-up-to-4-9-in-q3-as-labor-share-hits-record-low/
- TheStreet Pro: https://pro.thestreet.com/market-commentary/q3-productivity-hands-fed-doves-some-ammo-but-workers-share-hits-a-record-low

**ILO**
- UN News 2024: https://news.un.org/en/story/2024/09/1153906
- ILO news 2025: https://www.ilo.org/resource/news/global-labour-income-share-declines-putting-upward-pressure-inequality-sdg

**Academic**
- Karabarbounis & Neiman: https://www.nber.org/papers/w19136 ; https://econpapers.repec.org/RePEc:oup:qjecon:v:129:y:2014:i:1:p:61-103
- Autor et al.: https://lkatz.scholars.harvard.edu/publications/fall-labor-share-and-rise-superstar-firms
- De Loecker et al.: https://econpapers.repec.org/RePEc:oup:qjecon:v:135:y:2020:i:2:p:561-644
- Barkai: https://econpapers.repec.org/RePEc:bla:jfinan:v:75:y:2020:i:5:p:2421-2463
- Acemoglu & Restrepo: https://www.nber.org/papers/w28920
- Korinek & Stiglitz: https://www.nber.org/papers/w24174
- Korinek & Suh: https://www.nber.org/papers/w32255
- Jordà et al.: https://www.nber.org/papers/w24112
- Piketty discussion (NY Fed): https://libertystreeteconomics.newyorkfed.org/2015/07/a-discussion-of-thomas-pikettys-capital-in-the-twenty-first-century-by-how-much-is-r-greater-than-g

**Transcript**
- `/home/user/Australia-Game-/nvidia-compute-ownership/sources/transcript_2026-12-17.txt`, lines 447–466 (Patel on "chips go SaaS", first $5, price support, cost of capital).

**Sibling workstream notes cross-referenced**
- `ws-valuecapture.md`, `ws-history.md`, `ws-competition.md`, `ws-financing.md`, `ws-bizmodel.md`, all in `/home/user/Australia-Game-/nvidia-compute-ownership/work/`.
