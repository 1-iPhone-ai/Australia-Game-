# Workstream: Competitive Intelligence: Nvidia Moving from Selling Compute to Owning It (as of 18 Dec 2026)

Author: competition research agent. Date: 2026-12-18. Scope: competitive landscape for Nvidia's proposed retained-ownership / rental (revenue-share) model, 2015 to present, with forward views to 2040.

**Evidence labels**

| Label | Meaning |
|---|---|
| `verified_fact` | Primary source (SEC filing, company release, earnings-call transcript) or at least two independent credible outlets |
| `reported` | One credible outlet, an anonymous-source report, or an aggregator relaying Bloomberg/WSJ/Reuters |
| `inference` | My analytical conclusion from facts |
| `speculation` | Forward-looking or hypothetical |

**Method and limits**

- Primary documents were downloaded from `www.sec.gov/Archives` and text-searched:
  - Nvidia FY26 10-K, Q3 FY27 10-Q and CFO commentary.
  - Alphabet Q3 2026 10-Q and release.
  - Amazon Q3 2026 release.
  - AMD Q3 2026 release, 10-Q and Dec 2026 8-Ks.
  - Broadcom Q4 FY26 release and 8-Ks (Apr 2026, Oct 2026).
  - Anthropic S-1 (Oct 2026).
  - Dell Q3 FY27 release and 10-Q.
  - Supermicro Q1 FY27 release.
  - Nebius Q3 2026 6-K.
- Everything else comes from web search result pages. Many publisher sites were unreachable by direct fetch from this session (for example investing.com, aboutamazon.com, techblog.comsoc.org). For those claims I relied on search-engine extracts and labelled them accordingly.
- **The session's web-search budget ran out before I could run the final follow-ups.** Specifically:
  - Chanos and analyst commentary on neoclouds;
  - direct statements by Volozh, Intrator or Michael Dell;
  - Foxconn/Quanta reactions;
  - Humain and G42 reactions.
- Several of these items are therefore flagged as gaps. I have not filled any of them from memory.
- Cross-references: `ws-bizmodel.md`, `ws-ownership.md`, `ws-financing.md`, `ws-transcript.md` and `ws-valuecapture.md` in this folder. They cover the deal terms, financing and P&L mechanics in depth. This file covers competitors and channel partners.

---

## 0. Executive summary (decision-relevant)

1. **Nvidia's position is still dominant but declining.**
   - In the Aug–Oct 2026 quarter, Data Center revenue was **$107.6B** ([Q3 FY27 CFO commentary](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000088/q3fy27cfocommentary.htm), `verified_fact`).
   - The two nearest rivals were far smaller:
     - Broadcom AI semiconductors: **$22.3B** (Aug–Oct 2026) ([AVGO Q4 FY26 release](https://www.sec.gov/Archives/edgar/data/1730168/000173016826000089/avgo-11012026x8kxex99.htm)).
     - AMD Data Center (CPUs plus GPUs): **$8.5B** (Jul–Sep 2026) ([AMD Q3 2026 release](https://www.sec.gov/Archives/edgar/data/2488/000000248826000188/q32026991.htm)).
   - My estimate of Nvidia's share of AI-accelerator vendor revenue is **~80–84%** (`inference`, §6).
   - Measured by **committed compute capacity at the largest frontier labs**, the share is much lower. In Anthropic's S-1, roughly **38%** of ~$657B of disclosed compute commitments run on Nvidia GPUs, against **~42% on Google TPUs** (`inference` from `verified_fact` figures, §1.5).
2. **Google is the closest analog to "an accelerator designer that owns and rents its chips". It is now moving the other way, toward selling.**
   - Alphabet's Q3 2026 10-Q introduces **"product revenues primarily from the sale of TPU systems"**.
   - Those sales come with **repurchase options at pre-set prices** (maximum exposure **$6.6B**).
   - Data-center credit-backstop derivatives reached **$48.0B** notional (from $16.9B at end-2025).
   - Google also has a **Blackstone compute-as-a-service JV (Crux AI)**, with $16.8B of backlog and $10B of Google backstops.
   - All `verified_fact` ([Alphabet 10-Q Q3 2026](https://www.sec.gov/Archives/edgar/data/1652044/000165204426000084/goog-20260930.htm)).
   - Amazon says it will **sell Trainium outside AWS from late 2027**. Jassy has framed the trade-off as external sales realizing revenue sooner, against internal use generating more revenue and free cash flow over a 5–6 year life (`reported`, §1.2).
   - **The industry is converging on a hybrid "sell + lease + rent + backstop" menu from both ends.** Nvidia is the seller moving toward ownership; Google and Amazon are the owners moving toward selling (`inference`).
3. **The Dec 2026 ownership model is aimed at the most contestable part of Nvidia's book.**
   - The target is regional, neocloud and sovereign clouds, which sit inside "AI Clouds, Industrial & Enterprise" (ACIE): **$47.5B, 44% of Q3 FY27 Data Center revenue** (`verified_fact`; see `ws-bizmodel.md`).
   - Hyperscalers (56%) are not the stated target. They are both Nvidia's biggest customers and its strongest silicon competitors.
   - Gartner reportedly sizes the near-term impact at **$5–7B per quarter (~5%)** (`reported`). StoneX puts it at **~$31B/yr (~4.2% of FY28 revenue)** (`reported`).
4. **Channel losers and winners.**
   - OEMs are the clearest losers: Dell −8.85% on 11 Dec. Dell carries a **$132.3B AI backlog** and booked **$22.0B AI-server revenue in one quarter** ([Dell Q3 FY27](https://www.sec.gov/Archives/edgar/data/1571996/000157199626000050/exhibit991earnings8kq3fy27.htm), `verified_fact`).
   - Neoclouds become operators earning a thin, leveraged ~$3/GPU-hr band. Nebius fell ~10–14% and CoreWeave ~6–7% (`reported`).
   - AMD is the natural "you own it" alternative and rose **+11.6% on 17 Dec** (`verified_fact` via ws-transcript).
5. **Effect on the moat (`inference`).**
   - Ownership **strengthens** Nvidia's control points:
     - supply allocation, backed by $390B of supply commitments;
     - price discipline, via the senior $5/hr strip;
     - fleet telemetry;
     - a regulatory moat, positioning Nvidia as the export-compliance operator after the 19 Nov 2026 remote-access rule.
   - It **weakens** the coalition that sells Nvidia:
     - OEMs and neoclouds have new reasons to promote AMD Helios and TPU systems;
     - hyperscalers already treat custom silicon as strategic;
     - an earlier revenue-share program was reportedly **paused over antitrust concerns** (`reported`).
   - CUDA's lock-in is eroding at the frontier labs. Anthropic says it trains and serves natively on four chip families. PyTorch front-ends exist for Trainium (TorchNeuron), TPU (Torch TPU with Meta) and AMD (ROCm 10). These are a frontier-lab phenomenon, not yet an enterprise one.
6. **China is effectively a lost market for Nvidia accelerators.**
   - Nvidia announced in Nov 2026 that it is no longer shipping H200 to China. Its Q4 FY27 guide assumes **zero** China Data Center compute revenue (`verified_fact`).
   - Huawei's China share was **28% vs Nvidia 34% in H1 2026** (IDC via Reuters, `reported`) and is rising.
   - The ownership model is partly a response: it lets Nvidia certify where its chips are in SE Asia and the Gulf under the new BIS licensing for Brazil, Indonesia, Malaysia, Singapore and Thailand.

---

## 1. Hyperscalers: customers and competitors

### 1.1 Customer concentration at Nvidia (primary)

| Period | Direct customers ≥10% of revenue | Sum | Source | Label |
|---|---|---|---|---|
| FY2024 (to Jan 2024) | one at 13% | 13% | [FY26 10-K](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000021/nvda-20260125.htm) | `verified_fact` |
| FY2025 | 12%, 11%, 11% | 34% | FY26 10-K | `verified_fact` |
| FY2026 (to 25 Jan 2026) | **22%, 14%** | 36% | FY26 10-K | `verified_fact` |
| Q3 FY2026 (Oct 2025) | 22%, 15%, 13%, 11% | 61% | [Q3 FY27 10-Q](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000101/nvda-20261025.htm) | `verified_fact` |
| 9M FY2027 | 13%, 12%, 12%, 11% | 48% | Q3 FY27 10-Q | `verified_fact` |
| **Q3 FY2027 (Oct 2026)** | **14%, 11%, 11%** | **36%** | Q3 FY27 10-Q | `verified_fact` |
| Accounts receivable, 25 Oct 2026 | two customers 18% and 17% of AR | n/a | Q3 FY27 10-Q | `verified_fact` |

Notes:

- "Direct customers" are mostly ODMs, OEMs and system integrators (Foxconn, Quanta, Wistron, Dell and others), not end users. Nvidia states that indirect customers, "some individually representing 10% or more", buy through them. In FY26, "one AI research and deployment company" contributed "a meaningful amount of our revenue purchasing cloud services from our customers" (FY26 10-K, `verified_fact`). The obvious candidate is OpenAI, but that is `inference`; the company is not named.
- Geography, Q3 FY27: US $72.9B; Taiwan-HQ $30.3B; China incl. HK **$11.05B** (of which DC Hopper $2.4B); Other $1.6B. Customers headquartered outside the US were 37% of revenue (`verified_fact`, Q3 FY27 10-Q).
- Concentration has **fallen** from 61% (four customers, Q3 FY26) to 36% (three customers, Q3 FY27). This is consistent with ACIE (neoclouds, sovereign, enterprise) growing **195% y/y** to 44% of Data Center (`verified_fact`, see `ws-bizmodel.md`). **Implication (`inference`):** the customers targeted by the ownership model are the fastest-growing *and* least concentrated part of the book. Retaining ownership there trades a diversified product-sale stream for a rental stream concentrated in Nvidia's own balance sheet.

### 1.2 Amazon / AWS: Trainium 2/3, Project Rainier, external sales from late 2027

| Item | Figure | Date | Source | Label |
|---|---|---|---|---|
| AWS Q3 2026 revenue | $46.0B, +39% y/y; $184B run rate | 29 Oct 2026 | [Amazon Q3 2026 release](https://www.sec.gov/Archives/edgar/data/1018724/000101872426000038/amzn-20260930xex991.htm) | `verified_fact` |
| AWS operating income | $17.8B (vs $11.4B) | Q3 2026 | same | `verified_fact` |
| AWS backlog | $578B | Q3 2026 | [datastudios](https://www.datastudios.org/post/amazon-q3-2026-results-aws-39-percent-growth-46-billion-220-billion-capex); [sec-api.io](https://sec-api.io/insights/amazon-amzn-q3-2026-earnings-sec-filing-analysis) | `reported` (≥2 secondary) |
| Amazon TTM free cash flow | **−$42.4B**; property and equipment purchases up $94.8B y/y | TTM to 30 Sep 2026 | release | `verified_fact` |
| Chips business growth | "continues to grow triple digit percentages"; Graviton and Trainium revenue commitments each up >20x y/y; customers saved >$2B in Q3 using custom silicon | Q3 2026 call | [Yahoo transcript](https://finance.yahoo.com/quote/AMZNCL.SN/earnings/AMZNCL.SN-Q3-2026-earnings_call-720308.html); [singjupost](https://singjupost.com/amazon-com-inc-q3-2026-earnings-call-transcript/) | `reported` (call transcript via search extracts) |
| Chips run rate | "$20B run rate" ([Yahoo Finance](https://finance.yahoo.com/sectors/technology/articles/amazons-chip-business-tops-20-171945017.html)) vs "$25B Trainium+Graviton" (other summaries). **Conflicting; Amazon publishes no audited chip revenue.** | 2026 | as cited | `reported`, low confidence |
| "Trainium could be a $50B/yr business" | Hypothetical external-price figure (2026 shareholder letter) | Apr 2026 | [TNW](https://thenextweb.com/news/amazon-custom-chips-jassy-letter-fifty-billion-trainium); [TIKR](https://www.tikr.com/blog/andy-jassy-says-trainium-could-bring-in-50-billion-a-year-thats-a-lifeline-for-amazons-cash-flow) | `reported` |
| Selling Trainium outside AWS | "We intend to do so late in 2027" | Q3 2026 call | [TechTimes 30 Oct 2026](https://www.techtimes.com/articles/329735/20261030/amazon-commits-selling-trainium-chips-outside-aws-late-2027-target-set.htm); [TIKR](https://www.tikr.com/blog/amazon-will-sell-trainium-outside-aws-in-late-2027-its-220-billion-capex-bill-needs-it) | `reported` (≥2 outlets) |
| **Sell vs rent trade-off** | Jassy: external sales realize revenue sooner; using chips internally in EC2/Bedrock drives more absolute revenue and FCF over a 5–6-year life | 2026 | [Benzinga](https://www.benzinga.com/node/62727953); search extracts of call | `reported` (paraphrase, wording approximate) |
| Bedrock | "the majority… of Bedrock today is being run on top of Trainium" | Q3 2026 call | transcript extracts | `reported` |
| PyTorch on Trainium | "TorchNeuron lets developers run existing PyTorch code… on Trainium without rewriting" | Q3 2026 | Amazon release | `verified_fact` |
| Project Rainier | ~500k Trainium2 activated for Anthropic, Oct 2025 | Oct 2025 | search extracts | `reported` |
| Anthropic–Amazon commitment | **≥$110.0B, May 2026–Apr 2036**, take-or-pay true-up | Apr 2026 | [Anthropic S-1](https://www.sec.gov/Archives/edgar/data/2130357/000162828026067168/anthropicpbc-sx1.htm) | `verified_fact` |
| Amazon also a Nvidia partner | "Signed new AWS agreements with Meta, NVIDIA, OpenAI…" | Q3 2026 | Amazon release | `verified_fact` |

**Reading (`inference`):** Amazon's management has stated the "selling a productive asset monetizes its transfer; owning it monetizes its productivity" thesis almost verbatim, in the reverse direction. AWS keeps most Trainium for rental because rental yields more lifetime cash flow. It will sell externally because its FCF is negative and selling pulls cash forward. Nvidia is in the opposite position: FCF-rich, so it can afford to wait for productivity cash flows. **Balance-sheet capacity, not technology, decides which side of the sell/own line each company chooses.**

### 1.3 Google: TPU v7 Ironwood; the closest analog to "owner-renter of its own accelerator"

| Item | Figure | Date | Source | Label |
|---|---|---|---|---|
| Google Cloud Q3 2026 revenue | **$30.7B, +103% y/y**; "TPU systems sales were also a meaningful contributor" | 29 Oct 2026 | [Alphabet Q3 release](https://www.sec.gov/Archives/edgar/data/1652044/000165204426000080/googexhibit991q32026.htm) | `verified_fact` |
| Google Cloud operating income | **$11.1B** Q3 2026 (36% margin) vs $3.6B Q3 2025; 9M $26.5B | Q3 2026 | [Alphabet 10-Q](https://www.sec.gov/Archives/edgar/data/1652044/000165204426000084/goog-20260930.htm) | `verified_fact` |
| New revenue type | "Google Cloud generates product revenues primarily from the sale of TPU systems" (hardware, software, installation, support, extended warranty) | Q3 2026 | 10-Q | `verified_fact` |
| **Repurchase options** | Customer arrangements "may include options requiring us to repurchase the hardware… at pre-set prices, over a multi-year term", accounted for as rights of return. Where the customer assigns the systems to a third party, the repurchase obligation is treated as a **financial guarantee**. **Maximum potential repurchase payments $6.6B**; Google says counterparties have no economic incentive to exercise | 30 Sep 2026 | 10-Q | `verified_fact` |
| Inventory (mainly TPU systems hardware for sale) | **$13.3B** vs $2.4B at 31 Dec 2025 | 30 Sep 2026 | 10-Q | `verified_fact` |
| Data-center credit backstops (credit derivatives) | Notional **$48.0B** vs $16.9B at end-2025. Terms up to 15 years. On default Google may assume the leases | 30 Sep 2026 | 10-Q | `verified_fact` |
| Crux AI JV (Blackstone) | Formed May 2026 as US "compute-as-a-service" JV. Blackstone commits up to $5.0B equity; Google up to **$10.0B** of data-center and energy backstops. **$16.8B** of Google backlog is with Crux AI (related party) | Q3 2026 | 10-Q | `verified_fact` |
| Google Cloud backlog | **$560.8B** (of Alphabet's $567.7B). Just over 55% to be recognized within 24 months | 30 Sep 2026 | 10-Q | `verified_fact` |
| Alphabet capex | $51.4B in Q3 2026; $132.0B in 9M 2026 | Q3 2026 | 10-Q | `verified_fact` |
| Named TPU customers | Anthropic (direct and via Broadcom), Apple; capital-markets firms (Citadel Securities, Jump Trading); Meta collaboration on "Torch TPU" | Q3 2026 call | [Alphabet IR event page](https://abc.xyz/investor/events/event-details/2026/2026-Q3-Earnings-Call-2026-Ujou16CTw9/default.aspx) via search extract; [Benzinga transcript](https://www.benzinga.com/news/26/10/62679903/alphabet-q3-2026-earnings-call-transcript) | `reported` (transcripts disagree on some names) |
| First TPU sales into customer data centers | Delivered from Q2 2026; most expected in 2027 | 2026 | search extract (comsoc techblog, unreachable) | `reported`, medium |
| Third-party TPU sales forecast | Barclays: ~$20B (2026) → ~$67B (2027) | 2026 | relayed via [comsoc techblog](https://techblog.comsoc.org/2026/09/08/googles-tpu-business-outpaces-rivals-as-hyperscalers-accelerate-custom-ai-silicon-strategies/) | `reported`, low (secondary) |
| Anthropic–Google commitment | **≥$114.5B, Apr 2026–Jul 2033**, non-cancelable, true-up; plus est. **$125–150B** of additional TPU compute 2028–31 (contingent; excluded from the commitments table) | Oct 2026 | [Anthropic S-1](https://www.sec.gov/Archives/edgar/data/2130357/000162828026067168/anthropicpbc-sx1.htm) | `verified_fact` |
| Anthropic–Broadcom TPU leases | Five-year master equipment leases, **$161.2B** rent excl. interest; finance leases; some capacity online 2026, more from 2027 | Oct 2026 | S-1 | `verified_fact` |
| Broadcom 3.5 GW for Anthropic | "Anthropic, beginning in 2027, will access through Broadcom approximately 3.5 gigawatts" of TPU-based compute | Apr 2026 | [Broadcom 8-K](https://www.sec.gov/Archives/edgar/data/1730168/000119312526144028/d87999d8k.htm) | `verified_fact` |
| Meta TPU deal | Multibillion, multi-year rental of Google TPUs (reported signed ~26 Feb 2026); possible purchases for Meta DCs from ~2027 | Feb–Mar 2026 | [WinBuzzer 3 Mar 2026](https://winbuzzer.com/2026/03/03/meta-signs-multibillion-dollar-deal-rent-google-tpus-xcxwbn/); [BISI](https://bisi.org.uk/reports/metas-multibillion-dollar-deal-with-google-a-strategic-shift-in-the-ai-chip-market); [CloudsPress (sceptical)](https://www.cloudspress.com/google-meta-tpu-deal-reported-2026-rental-and-potential-2027-purchases-explained/) | `reported` (sources disagree on firmness) |

**Quantifying Google as an owner-renter (`inference`)**

- Google earns on the same chip family in three ways:
  - **renting** TPU capacity (GCP consumption, 36% segment operating margin, blended with non-AI services);
  - **selling** TPU systems with guarantees (product revenue, inventory of $13.3B);
  - **intermediating** via Broadcom-leased racks and the Crux JV.
- The 10-Q gives no TPU split, so a precise TPU revenue figure is **not available**.
- Two bounds:
  - Google Cloud revenue rose **$15.6B y/y** in Q3, "primarily driven by" GCP infrastructure, platform services and TPU system sales.
  - Inventory build of ~$11B in 9 months suggests TPU systems shipments of **several billion dollars per quarter** going into 2027 (`inference`).
- **What this means for the Nvidia thesis:**
  - Google has shown that a chip designer can run *both* models at once.
  - When it sells, it still supports residual value (repurchase at pre-set prices) and credit (lease backstops). The "sale" therefore keeps much of the ownership risk.
  - Nvidia's Dec 2026 proposal does the mirror image: it keeps title but gives the operator the upside above $5/hr.
  - In economic substance the two converge. **Both put the designer's balance sheet behind deployed compute.** The difference is accounting (product revenue now vs rent over time) and control (title).

### 1.4 Microsoft (Maia) and Meta (MTIA; TPU purchases; AMD warrant)

| Item | Figure | Date | Source | Label |
|---|---|---|---|---|
| Maia 200 | In production, serving Microsoft Copilot; GitHub Copilot and Foundry to follow by year-end; deployed in US, Europe, Australia; Microsoft claims up to 1.7x tokens/watt vs "leading GPU infrastructure" for built-in AI features | 12 Oct 2026 | [Microsoft blog](https://blogs.microsoft.com/blog/2026/10/12/microsoft-to-expand-azure-maia-system-to-multi-gigawatt-deployments/) | `verified_fact` (company claim; efficiency figure unaudited) |
| Maia 300 | Multi-gigawatt deployments starting 2027 | 12 Oct 2026 | same | `verified_fact` (plan) |
| Microsoft–Anthropic | ≥$44.9B of Azure spend, Nov 2026–May 2033 (amended Feb and Oct 2026); original Nov 2025 deal tied to up to 1 GW of Nvidia Grace Blackwell / Vera Rubin | Oct 2026 | Anthropic S-1; [GeekWire](https://www.geekwire.com/2026/whos-getting-anthropics-compute-spending-ipo-filing-shows-where-the-tech-giants-really-stand/) | `verified_fact` |
| Meta MTIA | In-house accelerator used mainly for recommendation workloads | 2026 | [hashrateindex](https://hashrateindex.com/blog/hyperscaler-ai-asic-market-report-part-1/) | `reported` |
| **AMD warrants to Meta** | AMD has issued warrants to **OpenAI and Meta** for up to a **combined 320 million shares** (customer warrants). The fair value of shares probable of vesting is booked as a **reduction of revenue**; non-cash impact $1,179M in 9M 2026 | Q3 2026 | [AMD 10-Q](https://www.sec.gov/Archives/edgar/data/2488/000000248826000191/amd-20260926.htm) | `verified_fact` |
| Meta–AMD MI450 | Reported 5-year, ~$60B MI450 deployment starting 2H 2026 | 2026 | [BISI](https://bisi.org.uk/reports/metas-multibillion-dollar-deal-with-google-a-strategic-shift-in-the-ai-chip-market) | `reported` (the Meta warrant in the 10-Q corroborates the existence of a large deal) |
| Meta capex | 2026 guidance ~$115–135B | 2026 | search extracts | `reported` |

**Reading (`inference`):** every hyperscaler now runs four supply lines: Nvidia, AMD, its own ASIC, and in Meta's case a rival hyperscaler's ASIC. Nvidia's pricing power with these buyers is bounded by the credible threat of a switch at the margin. **Nvidia did not aim the ownership model at hyperscalers, and they would not accept it.** Their cost of capital is below Nvidia's hurdle for asset ownership, and they are building their own rental franchises. Ownership is a tool for the segment of the market that lacks cheap capital.

### 1.5 Anthropic as a case study of frontier-lab multi-sourcing (primary data)

Anthropic's S-1 says it trains and serves "natively across four major chip families (AWS Trainium, Google TPUs, NVIDIA GPUs, and AMD GPUs) using a proprietary orchestration layer… reduces dependence on any single vendor" (`verified_fact`).

| Vendor / chip | Disclosed commitment | Term | Cancellability | My chip attribution |
|---|---|---|---|---|
| Google (TPU) | ≥$114.5B | Apr 2026–Jul 2033 | Non-cancelable | TPU |
| Broadcom equipment leases (TPU racks) | $161.2B rent | 5-year leases | Non-cancelable | TPU |
| Amazon | ≥$110.0B | May 2026–Apr 2036 | Non-cancelable | Mostly Trainium (`inference`; AWS also offers Nvidia) |
| SpaceXAI (ex-xAI) | up to $120.5B (~$3.1B/month at full delivery, Dec 2026) | to 2029 | **90-day cancellation after Jan/Mar 2027** | Nvidia GPU |
| Microsoft Azure | ≥$44.9B | Nov 2026–May 2033 | Non-cancelable (per tranche) | Nvidia GPU (`inference` from the Nov 2025 deal) |
| Nscale | up to ~$44.6B | into 2033 | Fees on delivery | Nvidia GPU |
| Lambda | ~$41.3B | into 2034 | Fees on delivery | Nvidia GPU |
| AMD Hardware Supply Agreement | >$20.0B (initial tranche, 2027), plus option of roughly the same again; AMD commits to buy up to $5.0B of Anthropic Class N stock on milestones | from 2027 | Non-cancelable by Anthropic | AMD |
| Additional TPU 2028–31 (contingent) | $125–150B est. | 2028–31 | Conditions apply | TPU |

Source: [Anthropic S-1, 26 Oct 2026](https://www.sec.gov/Archives/edgar/data/2130357/000162828026067168/anthropicpbc-sx1.htm) (`verified_fact`).

Computed split of the ~$657B of disclosed, non-contingent commitments (`inference`, my attribution):

| Chip | All disclosed | Excluding cancellable SpaceXAI | Including $125–150B contingent TPU |
|---|---|---|---|
| TPU | **42.0%** ($275.7B) | 51.4% | 51–53% |
| Nvidia | **38.2%** ($251.3B) | 24.4% | 31–32% |
| Trainium / AWS | 16.7% | 20.5% | 14% |
| AMD | 3.0% | 3.7% | 2.5–3% |

**Reading (`inference`):**

- At the second-largest frontier lab, Nvidia supplies well under half of *contracted* compute.
- The Nvidia portion is the **least committed**:
  - SpaceXAI can be cancelled on 90 days' notice;
  - Nscale and Lambda fees accrue only on delivery and depend on financing.
- The TPU and Trainium portions are long-dated take-or-pay.
- Nvidia's backstop, and its reported ~25% support of Anthropic's $17B chip financing (see `ws-financing.md`), are competitive responses to Broadcom's 72.5% residual-value support on TPU leases (§2.3).
- **Nvidia is now competing on financing terms, not just FLOPS.**

---

## 2. Merchant and custom-silicon rivals

### 2.1 AMD: MI355 → MI450/Helios; OpenAI 6 GW; Oracle, Meta, Anthropic

| Item | Figure | Date | Source | Label |
|---|---|---|---|---|
| Q3 2026 revenue | $13.4B (+45% y/y); GAAP GM 54%, non-GAAP 56% | 3 Nov 2026 | [AMD Q3 release](https://www.sec.gov/Archives/edgar/data/2488/000000248826000188/q32026991.htm) | `verified_fact` |
| Data Center segment | **$8.5B, +97% y/y** (EPYC plus "launch of AMD Instinct MI450 Series"); 9M $21.0B; Q3 op. income $2.9B | Q3 2026 | release; [10-Q](https://www.sec.gov/Archives/edgar/data/2488/000000248826000191/amd-20260926.htm) | `verified_fact` |
| Q4 2026 guide | ~$17B ±3% (+66% y/y, +27% q/q); non-GAAP GM ~55% | 3 Nov 2026 | release | `verified_fact` |
| Helios customers | "Anthropic, Meta, Microsoft, OpenAI and Oracle Cloud Infrastructure are running models and workloads on the first AMD Helios rackscale solutions"; HPE/Vultr first "Helios by HPE" | 3 Nov 2026 | release | `verified_fact` |
| ROCm 10 | Released, "AI-native developer experiences" | Q3 2026 | release | `verified_fact` |
| OpenAI deal | 6 GW over multiple generations; first 1 GW of MI450 in 2H 2026; warrant up to **160M shares at $0.01**, vesting on GW milestones and AMD share-price targets (last tranche at $600) | 6 Oct 2025 | [AMD IR](https://ir.amd.com/news-events/press-releases/detail/1260/amd-and-openai-announce-strategic-partnership-to-deploy-6-gigawatts-of-amd-gpus); [The Register](https://www.theregister.com/2025/10/06/openai_and_amd_join_forces) | `verified_fact` |
| Customer warrants outstanding | OpenAI and Meta, up to **320M shares combined** | Q3 2026 | 10-Q | `verified_fact` |
| Anthropic supply agreement | July 2026; >$20B initial tranche in 2027; AMD to buy up to $5.0B of Anthropic stock on milestones | Oct 2026 | Anthropic S-1 | `verified_fact` |
| Mass-production timing dispute | SemiAnalysis claimed slip to Q2 2027; AMD maintained 2H 2026 | 2026 | search extracts | `reported` |
| Acquisitions | World Labs ~$8.2B in stock (closed 13 Nov 2026); Taalas pending | Nov 2026 | [AMD 8-K/A](https://www.sec.gov/Archives/edgar/data/2488/000119312526462340/d105780d8ka.htm); Q3 release | `verified_fact` |
| Management change | Mark Papermaster named President (8 Dec 2026). **Forrest Norrod (DC GM) to retire Sep 2027**, now EVP Networking and Systems Strategy | 8 Dec 2026 | [AMD 8-K](https://www.sec.gov/Archives/edgar/data/2488/000000248826000223/amd-20261202.htm) | `verified_fact` |
| Stock on 17 Dec | +11.6% | 17 Dec 2026 | ws-transcript (CNBC/AP via aggregators) | `verified_fact` per ws-transcript |

**How AMD would respond to Nvidia ownership (`inference`/`speculation`):**

1. **Position as the ownable, financeable alternative.** Pitch to regional clouds and sovereigns: "own your racks, keep 100% of the rent." Dell, HPE and Supermicro all build Helios. They have every incentive to steer neocloud customers who want title (for sovereignty, or as collateral for their own financing) toward AMD.
2. **Keep paying for share with equity.** AMD has already paid customers in stock: 320M warrant shares to OpenAI and Meta, plus a $5B Anthropic stock-purchase commitment. Nvidia pays with balance sheet (backstops, ownership). Both are customer acquisition costs. **AMD's is booked as a revenue reduction; Nvidia's ownership shows up as deferred revenue and capex** (`inference`).
3. **Possibly copy the rental model via partners.** AMD lacks Nvidia's balance sheet. A "Helios-as-a-service" would need a financier (an Oracle- or Crusoe-style partner). No such announcement was found (`speculation`).

### 2.2 Broadcom: custom XPUs (Google TPU, Meta, OpenAI, Anthropic racks)

| Item | Figure | Date | Source | Label |
|---|---|---|---|---|
| Q4 FY26 AI semiconductor revenue | **$22.3B, +245% y/y** | Q ended 1 Nov 2026; 8-K Dec 2026 | [Broadcom release](https://www.sec.gov/Archives/edgar/data/1730168/000173016826000089/avgo-11012026x8kxex99.htm) | `verified_fact` |
| Q1 FY27 AI semi guide | **$26.0B**; total revenue $38.7B (+100% y/y) | Dec 2026 | release | `verified_fact` |
| FY26 total revenue | $106.5B; semiconductor solutions $74.9B (+103%) | FY26 | release | `verified_fact` |
| XPU share of AI revenue | ~75%; XPU revenue +270% y/y | Q4 FY26 call | [Benzinga transcript](https://www.benzinga.com/content/64020567/broadcom-q4-2026-earnings-call-transcript); [futunn](https://news.futunn.com/en/post/1006967313/the-xpu-wave-is-here-broadcom-earnings-call-highlights-strong) | `reported` |
| XPU customers | FY26: 3 XPUs in high-volume production for 3 customers. FY27: 4 XPUs for 4 frontier-model customers. 2028: ≥5 XPUs at 4 customers. Working with all 5 frontier model builders on 2029+ roadmaps | Q4 FY26 call | transcripts via search | `reported` |
| Residual-value backstop | 26 Oct 2026: SPV buys AI racks "based on custom AI accelerators designed by the Company" and leases them to "the Company's customer". Broadcom covers the gap between **72.5% of outstanding lease** and rack resale value. **Max ~$43B** | 26 Oct 2026 | [Broadcom 8-K](https://www.sec.gov/Archives/edgar/data/1730168/000119312526434271/d148323d8k.htm) | `verified_fact` (customer unnamed; Anthropic per S-1 lease disclosure is `inference`) |
| OpenAI–Broadcom | 10 GW custom accelerator collaboration (announced Oct 2025) | Oct 2025 | widely reported | `reported` (primary not re-fetched this session) |

**Reading (`inference`):**

- Broadcom is the arms dealer behind everyone's custom silicon, and it now underwrites asset value too.
- A 72.5% residual-value guarantee is a much stronger financing aid than Nvidia's reported ~25% Anthropic backstop.
- If Nvidia owns systems outright, it out-bids Broadcom on financing (100% asset risk). But that makes it a lessor competing against an ASIC designer plus a lessee plus banks, with thinner margins than chip sales.

### 2.3 Marvell, Intel, Qualcomm, startups (Groq, Cerebras)

| Company | Latest facts | Date | Source | Label |
|---|---|---|---|---|
| **Marvell** | Q3 FY27 revenue $3.155B (+52%); data center $2.65B (~84%); Q4 guide ~$3.9B; custom revenue to grow >20% in FY27, >2x in FY28, >3x and >$12B in FY29; FY28 revenue outlook ~$22B | 1 Dec 2026 | [Marvell Q3 FY27 release (PDF)](https://investor.marvell.com/_assets/_31e263373cb81aaa44b876594988ce59/marvell/news/2026-12-01_Marvell_Technology_Inc_Reports_Third_Quarter_of_1045.pdf); [Motley Fool transcript](https://www.fool.com/earnings/call-transcripts/2026/12/02/marvell-mrvl-q3-2027-earnings-call-transcript/) | `reported` (company figures via search extracts; PDF not fetched) |
| **Intel** | Listed by Nvidia as a current competitor. Nvidia invested ~$5B in Intel (2025) and later sold part of the position (see `ws-financing.md`). **I found no verified 2026 data-center GPU (Crescent Island / Jaguar Shores) shipment data**: gap | n/a | [Nvidia FY26 10-K](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000021/nvda-20260125.htm) | `verified_fact` (competitor listing); gap otherwise |
| **Qualcomm** | AI200 (2026) / AI250 (2027) rack-scale inference; Humain launch customer targeting 200 MW from 2026. No evidence found of volume AI200 shipments or a Western hyperscaler win | Oct 2025 to 2026 | [Qualcomm release](https://www.qualcomm.com/news/releases/2025/10/humain-and-qualcomm-to-deploy-ai-infrastructure-in-saudi-arabia-); [Bloomberg 27 Oct 2025](https://www.bloomberg.com/news/articles/2025-10-27/qualcomm-unveils-chip-to-rival-nvidia-in-ai-accelerator-market) | `verified_fact` (announcement); shipments unverified |
| **Groq** | Dec 2025: Nvidia **non-exclusive license** to Groq inference (LPU) technology, plus hiring of founder Jonathan Ross, President Sunny Madra and others; Groq stays independent (CEO Simon Edwards); GroqCloud continues. CNBC reported **$20B** (not confirmed by the companies). Nvidia filings: "significant, nonrefundable payments"; **$2,944M paid in 9M FY27** (financing cash flows); **$1.0B** remaining accrued liability at 25 Oct 2026 | Dec 2025; Oct 2026 | [TechCrunch 24 Dec 2025](https://techcrunch.com/2025/12/24/nvidia-acquires-ai-chip-challenger-groq-for-20b-report-says/); [Tom's Hardware](https://www.tomshardware.com/tech-industry/semiconductors/nvidia-confirms-20-billion-groq-deal-to-bolster-ai-inference-dominance); FY26 10-K; Q3 FY27 10-Q | Structure and payments `verified_fact`; $20B `reported` |
| **Cerebras** | IPO 2026 (CBRS), $6.4B gross proceeds; OpenAI 750 MW multi-year deal (company says >$20B, earlier reported >$10B); Q1 2026 revenue $193.4M; 2026 "core" revenue guide ~$880–890M | 2026 | [Cerebras S-1](https://www.sec.gov/Archives/edgar/data/2021728/000162828026025762/cerebras-sx1april2026.htm); [Cerebras results 8-K](https://www.sec.gov/Archives/edgar/data/2021728/000162828026044941/cbrsannouncesfinancialresu.htm) | `reported` (search extracts of primary docs; not re-read) |
| **Huawei** | See §4 | | | |

**Reading (`inference`):**

- Nvidia neutralized the most credible inference-specialist threat (Groq) through a license-plus-acquihire that avoids merger review. It also announced the **$11.9B Hugging Face acquisition** (Sep 2026, pending) to anchor open-model distribution. The 10-Q says plainly: "If these models and applications are primarily deployed on competitors' platforms, they could reduce demand for our offerings" (`verified_fact`).
- These are moat-defense moves at the software and ecosystem layer. Ownership of compute is the same strategy at the infrastructure layer.

---

## 3. Neoclouds and OEM/ODMs: channel conflict

### 3.1 What the Dec 2026 model does to a neocloud's economics

Reported terms ([TipRanks/TheFly relaying Bloomberg, 17 Dec 2026](https://www.tipranks.com/news/the-fly/nvidia-proposes-revenue-share-model-to-cloud-providers-bloomberg-says-thefly-news); [Seeking Alpha](https://seekingalpha.com/news/4684035-nvidia-considers-revenue-sharing-with-cloud-firms-under-its-new-gpu-leasing-plan-report); [GuruFocus](https://www.gurufocus.com/news/9262934/nvidia-nvda-proposes-new-gpu-rental-revenuesharing-model), all `reported`):

- Nvidia keeps title and collects the first ~$5/GPU-hr.
- The cloud keeps ~$5–8.
- Revenue above $8 is split in an undisclosed ratio.
- Multi-year Vera Rubin 200 commitments are required.
- Nvidia may rent idle servers back.
- The model is aimed at non-US regional clouds and possibly some US deployments.

| Dimension | Status quo (buy GPUs with debt) | Nvidia-owned rev-share | Direction for neocloud | Label |
|---|---|---|---|---|
| Capex per GW | Neocloud bears GPU and system capex; Nebius 9M 2026 PP&E purchases **$15.4B** ([Nebius 6-K](https://www.sec.gov/Archives/edgar/data/1513845/000110465926126238/nbis-ex99d1.htm)) | Neocloud bears shell, power and operations only | Much lower capital need | `verified_fact` / `inference` |
| Financing cost | Unsecured neocloud bonds yielded ~15–18% in Oct–Nov 2026 (CoreWeave); IG-rated contract-backed DDTL ~7.4% (see `ws-financing.md`) | Nvidia's balance sheet replaces GPU debt | Removes the most expensive tranche | `reported` / `inference` |
| Revenue capture per GPU-hr | 100% of rent (e.g., $8–10/hr) less D&A and interest | ~$3/hr band plus a share above $8 | Revenue falls; margin % on smaller base may rise | `inference` |
| Price risk | Cloud bears all of it | Cloud bears the *junior* tranche: a 30% fall from $8.60 cuts Nvidia's take ~6% and the cloud's ~75% (ws-ownership §4) | **More leveraged to price** | `inference` |
| Residual and obsolescence risk | Cloud | Nvidia | Removed | `inference` |
| Customer control | Cloud chooses customers | Earlier program reportedly let Nvidia approve end customers (partner pushback) | Loss of autonomy | `reported` |
| Strategic moat | Access to GPUs plus financing | Nvidia controls both | Moat largely transfers to Nvidia (Chanos: "Please explain that neocloud moat to me again") | `reported` ([TIKR](https://www.tikr.com/blog/nvidia-will-rent-its-own-chips-please-explain-that-neocloud-moat-to-me-again-says-jim-chanos-bad-news-for-coreweave-and-nebius)) |

**Who wins and who loses among neoclouds (`inference`):**

- **Relative winners:** capital-starved, sub-scale or non-US operators (Nscale, Firmus, Yotta, regional sovereign clouds), whose alternative is no deployment at all. Nscale's IPO and financing difficulties are documented in `ws-ownership.md`.
- **Relative losers:** scaled US neoclouds that have built IG-contract-backed financing machines and earn the spread (CoreWeave, Nebius, Lambda, Crusoe). Their edge was raising capital against hyperscaler and lab contracts. An Nvidia-owned fleet competes with them for the same lab and enterprise demand, with Nvidia's cost of capital and first call on supply.
- **Notable:** Nebius already runs an "**asset-light model**, in which we can earn revenues from… go-to-market and infrastructure development activities" ([Nebius Q3 2026 6-K](https://www.sec.gov/Archives/edgar/data/1513845/000110465926126238/nbis-ex99d1.htm), `verified_fact`). About $325M of its $980.8M Q3 revenue was reportedly non-recurring partner revenue ([dev.to analysis](https://dev.to/dicaria_data/nebiuss-best-quarter-ever-a-third-of-it-wont-repeat-1hk1), `reported`). Neoclouds were already moving toward operator/asset-light roles; Nvidia is formalizing that.

**Market reaction (stock moves):**

- 10 Dec: Nebius −9.9%, CoreWeave −6.4% (on Huang's testimony, the 10-Q warning and the Nscale pause).
- 11 Dec: Nebius −6.6%, CoreWeave −7.2%.
- Combined Nebius move: −10–14% ([cryptobriefing](https://cryptobriefing.com/nebius-shares-fall-nvidia-rental-model/)).
- Labels: `reported` (ws-transcript §1).

**Nvidia already owns pieces of the channel:**

- ~47.2M CoreWeave shares, including $2B at $87.20 in Jan 2026.
- A $6.3B residual-capacity backstop for CoreWeave to 2032.
- A Nebius stake reported at 8.3–9.3%, plus pre-funded warrants.
- Lambda and Nscale leasebacks.
- $32B of neocloud cloud-service agreements, with a revenue-share participation "if certain criteria are met" ([Q3 FY27 10-Q](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000101/nvda-20261025.htm), `verified_fact`). See `ws-ownership.md` and `ws-financing.md`.
- **Ownership is the next step in a deepening vertical relationship, not a sudden break** (`inference`).

**Antitrust precedent:** WSJ reported that Nvidia **paused parts of its "AI Compute Partnership"** (revenue-share plus credit-support program, launched ~1 Jul 2026, ~$36B commitments, ~6-year deals). The reasons given were employee warnings about regulatory scrutiny and partner pushback on a clause letting Nvidia approve end customers. Sources: [Yahoo Finance](https://finance.yahoo.com/technology/ai/articles/nvidia-pauses-ai-cloud-revenue-120700044.html); [Techstrong.ai](https://techstrong.ai/articles/nvidia-pauses-36-billion-revenue-sharing-financing-model-amid-antitrust-scrutiny-partner-pushback/). Labelled `reported`; the exact date and scope are unverified, and Nvidia's position is described inconsistently. The Q3 FY27 10-Q (filed 9 Dec) still describes the revenue-share participation as live.

### 3.2 OEM/ODM exposure (Dell, Supermicro, HPE, Foxconn, Quanta)

| Company | Exposure data | Reaction to the Dec 2026 report | Source | Label |
|---|---|---|---|---|
| **Dell** | Q3 FY27 (to 30 Oct 2026): revenue $54.9B; **AI-optimized servers $22.0B (+291%)**; **AI backlog $132.3B** after $60.2B orders; FY27 AI server guide **$78B**; ISG op. margin 17.0%. Dell Financial Services originations $6.5B in the quarter (vs $3.1B) | **−8.85% to $300.80 on 11 Dec** (alt. −8.18%). No Dell company statement found. Jefferies: ~12% of Dell FY28 revenue at risk. CFO said 9 Dec that the "majority of revenue is neocloud-based" | [Dell Q3 FY27 release](https://www.sec.gov/Archives/edgar/data/1571996/000157199626000050/exhibit991earnings8kq3fy27.htm); [Dell 10-Q](https://www.sec.gov/Archives/edgar/data/1571996/000157199626000054/dell-20261030.htm); [mlq.ai](https://mlq.ai/news/dell-falls-885-as-nvidia-says-it-will-keep-ownership-of-ai-systems/); [FourWeekMBA](https://fourweekmba.com/ai-dell-sheds-14-6b-after-nvidia-says-it-will-keep-its-systems/); ws-transcript | Financials `verified_fact`; stock move `verified_fact` (≥2); Jefferies and CFO quote `reported` |
| **Supermicro** | Q1 FY27 (to 30 Sep 2026): revenue **$19.9B** (vs $5.0B a year earlier); **GAAP GM 12.7%**; operating cash flow −$434M | ~−2.6% on 11 Dec | [SMCI Q1 FY27 release](https://www.sec.gov/Archives/edgar/data/1375365/000137536526000026/exhibit991_20260930.htm); [chipdispatch](https://chipdispatch.com/articles/nvidia-will-own-its-ai-systems-and-dell-just-lost-30-a-share) | `verified_fact` / `reported` |
| **HPE** | Builds "Helios by HPE" (AMD) for Vultr | ~−2.6% to −4% on 11 Dec | AMD Q3 release; ws-transcript | `verified_fact` / `reported` |
| **Foxconn, Quanta, Wistron (ODMs)** | Among Nvidia's ≥10% direct customers (Taiwan-HQ revenue $30.3B in Q3 FY27; 76% of FY26 Taiwan DC revenue attributed to US/EU end customers) | **No reaction found (search budget exhausted)**: gap | Nvidia 10-Q, 10-K | `verified_fact` (exposure) |

**Reading (`inference`):**

- If Nvidia owns systems, it chooses the integrator.
- The likely path is ODM contract manufacturing (Foxconn, Quanta, Wistron) of complete Nvidia-spec racks, with Nvidia as the customer.
- That removes the OEM's system margin. SMCI GM is 12.7%; Dell ISG operating margin is 17%. Rack value is several million dollars per NVL72/NVL144.
- **OEM financing arms (DFS) become direct competitors of Nvidia's ownership offer.** Nscale already uses Dell Financial Services lease frameworks (`ws-ownership.md`).
- OEMs' natural response is to:
  - lean into AMD Helios and multi-vendor "AI factory" offerings;
  - offer their own as-a-service and lease programs;
  - argue to sovereign buyers that owning the asset is a sovereignty requirement.

### 3.3 DGX Cloud lesson

Nvidia's first attempt to retail compute (DGX Cloud, 2023) was scaled back in 2025 after channel conflict with hyperscalers and uncompetitive pricing (`reported`, see `ws-ownership.md` §5). It was refocused on internal R&D and replaced by DGX Cloud Lepton, a marketplace with no capacity risk.

**Lesson (`inference`):** wholesale ownership, with the cloud as retailer, avoids competing with hyperscalers for end customers. It does not avoid competing with neoclouds and OEMs.

---

## 4. China and sovereign AI

### 4.1 China

| Item | Figure | Date | Source | Label |
|---|---|---|---|---|
| Nvidia China (incl. HK) revenue by HQ | Q3 FY27 **$11.05B** (9M $23.5B); top five China customers 77% of China revenue; China described as "a large OEM, distributors, and enterprise customers… gaming, networking, automotive and licensed accelerated compute" | Q3 FY27 | [Nvidia 10-Q](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000101/nvda-20261025.htm) | `verified_fact` |
| DC Hopper to China | $2.4B in Q3 FY27 | Q3 FY27 | CFO commentary | `verified_fact` |
| H200 program | Licensed shipments restricted by PRC government; $0.4B charge; 25% US tariff on inspected H200s; **"In November 2026, we announced that we are no longer shipping H200 into the China market… not pursuing licenses to ship a successor"** | Nov 2026 | 10-Q | `verified_fact` |
| Q4 FY27 guide | "Not assuming any Data Center compute revenue from China" | 17 Nov 2026 | CFO commentary | `verified_fact` |
| FY26 history | H20 $4.5B charge (Q1 FY26); ~$60M H20 revenue under licenses; USG expected ≥15% of licensed revenue; China revenue $19.7B (FY26) vs $25.0B (FY25) | FY26 | [FY26 10-K](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000021/nvda-20260125.htm) | `verified_fact` |
| Remote-access rule | Effective **19 Nov 2026**: licensing for overseas data centers (including neoclouds) giving significant compute to specified foreign entities. **BIS license required for exports to and transfers within Brazil, Indonesia, Malaysia, Singapore, Thailand** regardless of end use. AI Diffusion IFR rescinded | Nov 2026 | 10-Q | `verified_fact` |
| China market share (IDC) | H1 2026: Nvidia **34%** (678k units, −44% y/y); Huawei **28%** (572k, ~2x); Nvidia ~55% for 2025 | Oct 2026 | Reuters/IDC via [temperature2](https://temperature2.com/p/2026-10-13-nvidia-china-chip-share-falls-huawei-gains/); [BigGo](https://finance.biggo.com/news/1156d043-8753-41ec-9a86-a28fd9ed14c2) | `reported` (≥2 secondary relays of one IDC dataset) |
| Forecasts | Bernstein: Nvidia ~8%, Huawei ~50% of China in 2026. Epoch AI: Huawei ~1.5M Ascend in 2026 vs ~5.9M Nvidia Blackwell+Rubin globally; Huawei <4% of Nvidia compute output | 2026 | [marketscale](https://www.marketscale.com/industries/transportation/nvidias-china-ai-chip-share-is-forecast-to-collapse-from-40-to-8-as-huawei-scales); search extracts | `reported`, low |
| Huawei shipment claims | ">1M Ascend units" in 2026; reported 10x shipment target | Dec 2026 | [longbridge](https://longbridge.com/en/news/308582427); [Sulat](https://news.sulat.com/2026/12/13/huawei-targets-a-tenfold-jump-in-ascend-chip-shipments/) | `reported`, low |
| Lutnick testimony | Commerce Secretary on closing loopholes, including Chinese firms renting compute in Malaysia/Singapore | 17 Dec 2026 | transcript (`sources/transcript_2026-12-17.txt`, ~10:02) | `reported` (show discussion) |
| Megaspeed | Securities suits allege misstatements about Megaspeed International (Singapore) and Huang's relationships (class period 19 Dec 2024 to 12 Nov 2026) | Nov 2026 | 10-Q | `verified_fact` (allegations) |

**Reading (`inference`):**

- The ownership model is partly a regulatory-competitive play.
- After the remote-access rule, any operator in SE Asia needs BIS licenses and end-user diligence. An Nvidia-owned, Nvidia-monitored fleet (location verification, inspections, end-user disclosure, per Huang's 10 Dec testimony) is the easiest way to win licenses. That gives Nvidia an advantage over AMD and Broadcom-based systems sold outright in those jurisdictions, unless they adopt similar controls.
- It also cedes China. Huawei's domestic scale (and SMIC capacity) is now the main long-run competitive risk in a market that was ~25% of Nvidia revenue at the peak (FY24–25 by billing location).

### 4.2 Sovereign AI buyers

| Item | Fact | Source | Label |
|---|---|---|---|
| GTC Berlin (Oct 2026) | Nvidia frames partner expansion as "sovereign AI". Named: Aleria, Cassava, Firebird, G42, Radiant, SWI Compute, Vultr; Nscale to deploy Vera Rubin across five European markets; Mistral's Vera Rubin capacity for 2027 delivery | [Nvidia blog](https://blogs.nvidia.com/blog/cloud-partners-europe-sovereign-safety-open-agents/); [HPCwire 21 Oct 2026](https://www.hpcwire.com/2026/10/21/nvidia-embraces-european-sovereignty-at-gtc-berlin/) | `verified_fact` (company) |
| Humain (Saudi) | Multi-vendor: Qualcomm AI200/AI250 (200 MW target from 2026); also Nvidia and AMD | [Qualcomm release](https://www.qualcomm.com/news/releases/2025/10/humain-and-qualcomm-to-deploy-ai-infrastructure-in-saudi-arabia-) | `verified_fact` (Qualcomm deal) |
| Sovereign reaction to Nvidia keeping title | **No published reaction found** (search budget exhausted): gap | n/a | n/a |

**Reading (`speculation`):**

- Sovereign buyers face a contradiction. "Sovereign AI" implies national control of the asset, while Nvidia ownership puts title (and a kill-switch-like compliance capability) with a US company.
- Two expected responses:
  - (a) Gulf and EU sovereigns with cheap capital will push to **buy** and accept heavier compliance, or switch part of their demand to AMD, Qualcomm or TPU systems;
  - (b) capital-light emerging-market sovereigns will accept the Nvidia-owned model as the price of access.
- Washington's preference for the owned model (anti-diversion) may make it a de facto licensing condition. That would turn a commercial choice into a regulatory moat.

---

## 5. Timeline of competitive milestones (2015 to Dec 2026)

Pre-2025 entries are well-documented history and were not re-verified against primary URLs in this session. They are labelled `verified_fact` only where a filing was re-read.

| Date | Event | Relevance | Label / source |
|---|---|---|---|
| 2015–16 | Google deploys first-generation TPU internally (disclosed May 2016) | First hyperscaler ASIC; owner-renter model starts | well-documented history (not re-fetched) |
| 2018 | Cloud TPU rentals; AWS Inferentia announced | Hyperscalers rent their own silicon | history (not re-fetched) |
| 2020 | AWS Trainium announced | | history |
| 2023 (Mar) | Nvidia DGX Cloud (rented inside OCI, Azure, GCP) | First Nvidia attempt at renting | `verified_fact` (ws-ownership) |
| 10 Apr 2023 | Nvidia–CoreWeave MSA | Nvidia as capacity buyer | `verified_fact` (CoreWeave 8-K) |
| Oct 2023 to 2025 | US export rules; H20 licence regime; $4.5B H20 charge (Q1 FY26) | China erosion begins | `verified_fact` (10-K) |
| May 2025 | DGX Cloud Lepton marketplace | Retreat from retail | `verified_fact` |
| Sep 2025 | Nvidia–OpenAI 10 GW LOI (up to $100B investment, progressive) | | [Nvidia newsroom](https://nvidianews.nvidia.com/news/openai-and-nvidia-announce-strategic-partnership-to-deploy-10gw-of-nvidia-systems) `verified_fact`; later reported pared to ~$30B equity ([TechTimes](https://www.techtimes.com/articles/317839/20260605/nvidia-openai-investment-shrinks-100b-30b-compute-lock-war-continues.htm), `reported`) |
| 9 Sep 2025 | CoreWeave $6.3B residual-capacity order | Backstop buyer | `verified_fact` |
| 6 Oct 2025 | AMD–OpenAI 6 GW plus 160M-share warrant | Equity-for-share competition | `verified_fact` |
| Oct 2025 | OpenAI–Broadcom 10 GW; Anthropic up to 1M TPUs; Qualcomm AI200 / Humain | ASIC wave | `reported` / `verified_fact` (Qualcomm) |
| Nov 2025 | Microsoft–Nvidia–Anthropic ($30B Azure, up to 1 GW Nvidia) | | `verified_fact` (S-1) |
| Dec 2025 | Nvidia–Groq license plus acquihire | Neutralize inference ASIC | `verified_fact` (10-K); $20B `reported` |
| Jan 2026 | Maia 200 introduced | | [Microsoft EMEA](https://news.microsoft.com/source/emea/2026/01/microsoft-introduces-maia-200-new-inference-accelerator-enhances-ai-performance-in-azure/) `verified_fact` |
| Feb 2026 | Meta–Google TPU rental deal (reported) | Hyperscaler buying a rival's ASIC | `reported` |
| Mar–Aug 2026 | Anthropic–Google ≥$114.5B; Anthropic–Amazon ≥$110B; Broadcom 3.5 GW; AMD supply agreement (Jul); Lambda, Nscale, SpaceXAI Nvidia-GPU deals | Multi-sourcing at the frontier | `verified_fact` (S-1, Broadcom 8-K) |
| May 2026 | Google–Blackstone compute-as-a-service JV (Crux AI) | Google as owner-operator with financial partner | `verified_fact` |
| Q2 2026 | Google begins delivering TPU systems into customers' data centers | Google turns seller | `verified_fact` (10-Q product revenue) / timing `reported` |
| ~1 Jul 2026 | Nvidia "AI Compute Partnership" (rev-share plus credit support), later reportedly partly paused | Precursor; antitrust flag | `reported` |
| Aug 2026 | Nvidia MOUs with capital providers (>$500B platforms) | Financing moat | `verified_fact` (10-Q) |
| Sep 2026 | Nvidia agrees to acquire Hugging Face ($11.9B) | Ecosystem moat | `verified_fact` (10-Q) |
| 12 Oct 2026 | Maia moves to multi-GW plan (Maia 300 from 2027) | | `verified_fact` |
| 26 Oct 2026 | Broadcom $43B residual-value backstop (72.5%) | ASIC financing | `verified_fact` |
| 29–30 Oct 2026 | Google Cloud +103% with TPU system sales; Amazon to sell Trainium externally late 2027 | Hyperscalers become merchant sellers | `verified_fact` / `reported` |
| 3 Nov 2026 | AMD: MI450/Helios launched; DC +97% | | `verified_fact` |
| Nov 2026 | Nvidia exits H200 China; BIS remote-access rule (19 Nov) | China lost; SE Asia licensing | `verified_fact` |
| 1 Dec 2026 | Marvell raises FY28 to ~$22B; custom >$12B in FY29 | | `reported` |
| ~9–10 Dec 2026 | Broadcom Q4 FY26: AI semi $22.3B; Q1 guide $26.0B | | `verified_fact` |
| 10 Dec 2026 | Huang to House Intelligence: retain ownership of systems for regional clouds, starting with Vera Rubin | **The pivot** | `verified_fact` (multiple outlets; see ws-transcript) |
| 11 Dec 2026 | Dell −8.85%; neoclouds fall | Channel conflict priced | `verified_fact` / `reported` |
| 17 Dec 2026 | Bloomberg: $5 / $3 / split terms; NVDA +11.75%; AMD +11.6% | | `reported` / `verified_fact` |

---

## 6. Market share: estimates, my reconstruction, forecasts

### 6.1 Published estimates (all secondary; wide methodological dispersion)

| Source (as relayed) | Metric | Nvidia | AMD | Custom ASIC | Date | Label |
|---|---|---|---|---|---|---|
| Various, citing IDC / Silicon Analysts | AI accelerator revenue | 73–86% | 5–8% | 12–20% | 2026 | `reported`, low ([alatirok](https://alatirok.com/ai-chip-market-share-2026/); [presenc](https://presenc.ai/research/ai-chip-market-share-2026); [tensorcore](https://tensorcore.si/ai-gpu-statistics/)) |
| Aggregator Q2 2026 breakdown | Revenue | 83.5% | 8.2% | TPU 4.1%, Trainium 2.0% | Q2 2026 | `reported`, low |
| TrendForce (May 2026) | Unit growth 2026 | GPUs +16.1% | | ASIC +44.6% | May 2026 | `reported` |
| JPMorgan (as relayed) | Units | Nvidia+AMD GPUs ~58% | | ~42% | 2026 | `reported`, low |
| IDC (China only) | Units, H1 2026 | 34% | n/a | Huawei 28% | Oct 2026 | `reported` |

### 6.2 My reconstruction from primary filings, calendar Q3 2026 (`inference`)

| Vendor | Reported revenue | Period | Assumption | AI-accelerator revenue used |
|---|---|---|---|---|
| Nvidia Data Center | $107.6B | Aug–Oct 2026 | Includes networking (~15–20%, assumption) | $107.6B (or $86–91B compute-only) |
| Broadcom AI semis | $22.3B | Aug–Oct 2026 | XPU ~75% (`reported`) | ~$16.7B |
| AMD Data Center | $8.5B | Jul–Sep 2026 | Instinct ~40–55% of DC (assumption; not disclosed) | $3.5–4.5B |
| Marvell custom | (DC $2.65B) | Aug–Oct 2026 | Custom XPU ~$0.5–1.2B (assumption) | ~$0.8B |
| Others (Intel, Cerebras, Qualcomm, etc.) | small | | | $0.3–1.0B |

Result:

- Nvidia ≈ **82–84%** of vendor-level AI-accelerator revenue (incl. networking), or **~80%** compute-only.
- Broadcom XPU ≈ 13%; AMD ≈ 3%.
- Caveats:
  - Broadcom XPU revenue values TPU, MTIA and OpenAI chips at the *component* price. A TPU system's deployed value is several times higher.
  - On a deployed-compute or capex basis, custom silicon's share is materially higher than its revenue share.
  - The Anthropic S-1 split (Nvidia ~38%, TPU ~42%) shows the frontier-lab end of that spectrum.

### 6.3 Forecasts (`speculation`, my scenarios; inputs for modelling)

| Metric (share of AI-accelerator vendor revenue) | 2026 | 2028 | 2030 | 2035 | 2040 |
|---|---|---|---|---|---|
| Nvidia, base | 81% | 70% | 62% | 55% | 50% |
| Nvidia, bear | 78% | 62% | 50% | 40% | 35% |
| Nvidia, bull | 84% | 77% | 72% | 68% | 65% |
| Custom ASIC (Broadcom, Marvell, MediaTek, Alchip; hyperscaler in-house), base | 15% | 22% | 28% | 32% | 35% |
| AMD, base | 3% | 7% | 9% | 10% | 10% |
| China domestic (Huawei and others) share of China market, base | 30–40% | 60% | 75% | 85% | 90% |

Anchors:

- Broadcom's guided path (4 XPU customers in FY27, ≥5 XPUs in 2028).
- Marvell's >$12B custom revenue in FY29.
- Amazon external Trainium sales from late 2027.
- Google third-party TPU sales (Barclays ~$67B in 2027, `reported`).
- AMD's 6 GW OpenAI deal plus the Meta and Anthropic deals.
- Huawei's IDC trajectory.

Revenue-share decline is slower than unit-share decline because of Nvidia's price premium.

---

## 7. How each group responds if Nvidia expands ownership, and the moat question

### 7.1 Response matrix (`inference` unless noted)

| Group | Likely response | Evidence of pre-positioning | Net effect on Nvidia |
|---|---|---|---|
| **Hyperscalers (AWS, Google, Microsoft, Meta, Oracle)** | Treat Nvidia as a competing landlord in the regional-cloud segment. Accelerate ASIC roadmaps. **Become merchant sellers and lessors themselves**: Google TPU systems with repurchase options and backstops; Crux JV; Trainium external from late 2027. Offer regional clouds "buy with guarantee" as an alternative to "rent from Nvidia" | Alphabet 10-Q ($48B credit derivatives, $6.6B repurchase guarantees); Amazon late-2027 plan; Maia 300 multi-GW 2027 | Moderate negative at the margin. Hyperscalers' 56% of DC revenue is not directly affected, but their ASIC programs gain a new sales channel |
| **AMD** | Market "own your compute"; channel-partner alliance with Dell, HPE, Supermicro and Vultr; equity sweeteners (warrants); possibly partner-financed Helios-as-a-service | Helios by HPE/Vultr; 320M warrant shares; Anthropic $5B equity commitment | Negative: AMD becomes the OEM/neocloud ally |
| **Broadcom / custom ASIC** | Compete on financing (72.5% RVG) and total cost of ownership. Ownership raises Nvidia's cost base but not Broadcom's | $43B backstop | Neutral to negative |
| **Neoclouds** | Bifurcate. Weak ones accept the operator role ($3/hr band). Strong ones keep buying with IG contract-backed debt, diversify to AMD or TPU (e.g., Fluidstack-style TPU hosting, `speculation`), and lobby against end-customer approval clauses | Nebius asset-light model; CoreWeave IG DDTL at SOFR+300 | Mixed. Nvidia gains control and margin; channel goodwill erodes |
| **OEMs (Dell, SMCI, HPE)** | Push AMD, offer DFS-style leases and as-a-service, sell "sovereign ownership" | Dell DFS originations $6.5B/qtr; Dell AI backlog $132.3B (largely neocloud) | Short-term OEM pain; long-term Nvidia risk if OEMs redirect enterprise demand |
| **ODMs (Foxconn, Quanta, Wistron)** | Likely beneficiaries as Nvidia's contract builders (`speculation`; no evidence found) | Already ≥10% direct customers | Positive for Nvidia control |
| **China / Huawei** | Unaffected. Domestic substitution continues | IDC 28% → rising | Ownership does not recover China |
| **Sovereigns** | Split between buying (control) and renting (capital-light). Some diversify to AMD, Qualcomm or TPU | Humain multi-vendor; EU partners | Mixed |
| **Regulators (US antitrust, EU)** | Scrutiny of vertical integration: chip supplier as owner, financier, end-customer approver and competitor of its own customers | Reported pause of the 2026 program over antitrust concerns; Groq-style deals flagged by commentators | Tail risk to the model |

### 7.2 Does ownership strengthen or weaken the moat?

| Moat element | Effect of retaining ownership | Direction | Confidence |
|---|---|---|---|
| **CUDA / software** | Neutral to slightly positive. Owned fleets run Nvidia's full stack (NIM, Dynamo, Lepton) and give Nvidia direct telemetry of workloads. CUDA's frontier-lab lock-in is already eroding: Anthropic's four-chip orchestration; TorchNeuron; Torch TPU; ROCm 10. Ownership does not reverse that | Slightly + | medium |
| **NVLink / rack-scale systems** | Positive. Nvidia ships complete NVL racks it designs, owns and maintains, which deepens system-level integration. AMD Helios (UALink/Ethernet) is the open alternative OEMs will favor | + | medium |
| **Supply allocation** ($390B supply commitments, HBM and CoWoS) | Strongly positive. Nvidia can route scarce Vera Rubin capacity to its own fleet first; rivals' customers face longer lead times. This is the most powerful lever, and the one most exposed to antitrust | ++ | medium |
| **Pricing power** | Positive in the short run: the senior $5/hr strip sets a floor and makes Nvidia, not the cloud, the price-setter (Patel: "you don't tend to depress the price of compute artificially," transcript ~52:17). Negative in the long run: Nvidia's annual cadence now depreciates its *own* fleet, so new-generation launches cannibalize its rental yield | + now / − later | medium |
| **Regulatory / compliance moat** | Strongly positive in export-controlled geographies: owned, monitored systems are the easiest to license under the 19 Nov 2026 rule | ++ | medium |
| **Channel coalition (OEMs, neoclouds)** | Negative. Partners that sold Nvidia now compete with Nvidia, so their incentive to steer customers to AMD, TPU or Trainium rises | − | high |
| **Financial moat (cost of capital)** | Positive vs neoclouds (Nvidia's AA-type balance sheet vs 15–18% unsecured neocloud debt). **Neutral vs hyperscalers**, whose capital is as cheap and who are now offering guarantees themselves | + / 0 | high |
| **ROIC and valuation multiple** | Negative. Asset-heavy rental returns (`ws-valuecapture.md`) are below 70%+ gross-margin chip sales; recurring revenue may earn a multiple premium only if utilisation and pricing hold | − | medium |

**Net assessment (`inference`):**

- Ownership **strengthens the parts of the moat that depend on control**: supply, price floor, compliance, telemetry.
- It **weakens the parts that depend on goodwill**: the channel, antitrust tolerance, and customers' willingness to be single-sourced.
- It is a **targeted** strategy for the ~44% ACIE segment where Nvidia's competitors are weakest (no in-house ASIC, expensive capital). It is not a substitute for chip leadership against hyperscaler ASICs.
- If Nvidia extended ownership to hyperscaler-scale customers, it would most likely **accelerate** their ASIC substitution.

---

## 8. What is verified vs reported vs inferred

**Verified (primary filings or ≥2 independent outlets)**

- Nvidia customer concentration:
  - Q3 FY27: 14/11/11%;
  - FY26: 22/14%;
  - Q3 FY26: 22/15/13/11%.
- Nvidia geography (China $11.05B in Q3 FY27).
- Nvidia's H200 exit from China (Nov 2026) and the Q4 guide with zero China DC compute.
- The 19 Nov 2026 BIS remote-access rule and licensing for Brazil, Indonesia, Malaysia, Singapore and Thailand.
- Groq: $2,944M paid in 9M FY27; $1.0B remaining liability.
- Hugging Face: $11.9B.
- Nvidia's $32B neocloud agreements with revenue-share participation; $390B supply commitments.
- Alphabet:
  - Google Cloud Q3 $30.7B (+103%), operating income $11.1B;
  - TPU systems product revenue, with repurchase options (max $6.6B);
  - credit derivatives $48.0B;
  - inventory $13.3B;
  - Crux AI JV ($5B Blackstone, $10B Google backstops, $16.8B backlog);
  - Google Cloud backlog $560.8B.
- Amazon: AWS $46.0B (+39%); AWS operating income $17.8B; TTM FCF −$42.4B; TorchNeuron.
- AMD:
  - Q3 revenue $13.4B; DC $8.5B (+97%); Q4 guide ~$17B;
  - Helios customers (Anthropic, Meta, Microsoft, OpenAI, OCI);
  - OpenAI and Meta warrants for 320M shares;
  - World Labs closing; Norrod retirement; Papermaster as President;
  - OpenAI 6 GW deal terms.
- Broadcom: Q4 FY26 AI semis $22.3B; Q1 guide $26.0B; $43B / 72.5% RVG; 3.5 GW Anthropic from 2027.
- Anthropic S-1 commitments by vendor: Google, Amazon, Microsoft, SpaceXAI, Nscale, Lambda, Broadcom leases, AMD.
- Dell: Q3 FY27 AI servers $22.0B; backlog $132.3B; FY27 AI server guide $78B; DFS originations $6.5B. Dell −8.85% on 11 Dec.
- Supermicro: Q1 FY27 $19.9B revenue; 12.7% GM.
- Nebius: Q3 revenue $980.8M; 9M PP&E purchases $15.4B; asset-light model.
- Microsoft: Maia 200 in production; Maia 300 multi-GW from 2027 (company blog).
- Huang's 10 Dec ownership statement (multiple outlets; ws-transcript).

**Reported (single outlet, aggregator relays, or anonymous sources)**

- Bloomberg $5 / $3 / split terms, and idle rent-back.
- Gartner $5–7B/quarter impact; StoneX $31B/yr; Jefferies 12% of Dell FY28 revenue.
- Nebius −10–14%; Chanos quote.
- WSJ: pause of the AI Compute Partnership over antitrust concerns.
- Amazon chips run-rate ($20B vs $25B, conflicting); Trainium external sales late 2027; Jassy's sell-vs-rent framing.
- Meta–Google TPU deal; Meta–AMD ~$60B.
- Barclays TPU sales forecasts.
- Broadcom XPU ~75% share of AI revenue and customer counts.
- Marvell custom guidance.
- Groq $20B price.
- Cerebras figures.
- IDC China shares; Bernstein and Epoch forecasts; Huawei >1M units.
- Market-share aggregator estimates.
- Nvidia–OpenAI LOI pared to ~$30B.

**Inferred (my analysis)**

- Nvidia ≈ 80–84% of vendor AI-accelerator revenue in calendar Q3 2026.
- Anthropic compute split: Nvidia ~38%, TPU ~42%, Trainium ~17%, AMD ~3%.
- Convergence thesis: Google and Amazon moving toward selling while Nvidia moves toward owning.
- Winners and losers among neoclouds and OEMs.
- Moat scorecard.
- ODMs as beneficiaries.

**Speculation**

- Share forecasts for 2028–2040.
- Sovereign responses.
- AMD rental copycat.
- Ownership becoming a de facto export-licensing condition.

**Gaps (not found; search budget exhausted)**

- Direct statements from Volozh, Intrator or Michael Dell.
- Foxconn/Quanta reactions.
- Humain and G42 views on Nvidia keeping title.
- Intel 2026 DC GPU volumes.
- A TPU revenue split inside Google Cloud.
- AMD Instinct revenue split.
- Status of the OpenAI warrant first tranche.

---

## 9. Implications for the thesis: "selling a productive asset monetizes its transfer; retaining ownership monetizes its productivity repeatedly"

1. **The thesis is not hypothetical. The industry's largest asset owners have stated it, and they are moving the other way because of cash needs.**
   - Amazon's framing: internal use "drives more absolute revenue and FCF over five [to six years]", while external sales realize revenue sooner (`reported`).
   - Amazon is choosing to *sell* some Trainium because TTM FCF is −$42.4B (`verified_fact`).
   - Google now books TPU *product* revenue (`verified_fact`).
   - Nvidia, with abundant FCF ($48.3B of Q3 operating cash flow, see ws-bizmodel/CFO commentary), can afford to move toward ownership.
   - **Inference:** who owns compute is set by the cost and abundance of each player's capital, not by an absolute superiority of renting.
2. **Competition limits the productivity rent Nvidia can capture by owning.**
   - The rental yield above Nvidia's $5 strip is contestable. Google (TPU systems with guarantees), AMD (equity-sweetened Helios), Broadcom (72.5% RVG leases) and hyperscaler rental all compete for the same regional-cloud and lab demand.
   - A 100%-owned Nvidia fleet earns monopoly-like rents only as long as Nvidia systems keep a clear performance-per-TCO lead. Anthropic's ~42% TPU / ~38% Nvidia commitment split shows that lead is not decisive at the frontier (`inference`).
3. **Ownership converts the moat from a product moat into a control moat** (supply allocation, price floor, compliance, telemetry). That is more durable against merchant rivals and in export-controlled regions. It is more fragile against antitrust and channel defection (`inference`).
4. **Segment targeting matters.**
   - The model fits ACIE (44% of DC revenue; lower concentration; fastest growth; customers with the most expensive capital).
   - It does not fit hyperscalers (56%), whose cheap capital and own ASICs make them rival owner-renters.
   - The realistic recurring-revenue pool is therefore a subset of ACIE: Gartner $5–7B/quarter initially; StoneX ~$31B/yr by FY28 (`reported`). It is not Nvidia's whole data-center business (`inference`).
5. **Long-run risk: self-obsolescence.**
   - Under ownership, each annual architecture launch (Rubin → Rubin Ultra → Feynman) devalues Nvidia's own rental fleet.
   - Competitors on slower cadences (ASICs depreciated over 5–6 years inside hyperscalers) do not face that conflict.
   - Expect Nvidia to manage it through redeployment (residual value to sovereign or edge markets), multi-year commitments, and the senior-strip structure. Investors should model higher depreciation volatility (`speculation`).

---

## 10. Key sources (primary first)

- Nvidia Q3 FY27 10-Q (filed 9 Dec 2026): https://www.sec.gov/Archives/edgar/data/1045810/000104581026000101/nvda-20261025.htm
- Nvidia FY2026 10-K: https://www.sec.gov/Archives/edgar/data/1045810/000104581026000021/nvda-20260125.htm
- Nvidia Q3 FY27 CFO commentary (17 Nov 2026): https://www.sec.gov/Archives/edgar/data/1045810/000104581026000088/q3fy27cfocommentary.htm
- Alphabet Q3 2026 10-Q: https://www.sec.gov/Archives/edgar/data/1652044/000165204426000084/goog-20260930.htm
- Alphabet Q3 2026 release: https://www.sec.gov/Archives/edgar/data/1652044/000165204426000080/googexhibit991q32026.htm
- Amazon Q3 2026 release: https://www.sec.gov/Archives/edgar/data/1018724/000101872426000038/amzn-20260930xex991.htm
- AMD Q3 2026 release: https://www.sec.gov/Archives/edgar/data/2488/000000248826000188/q32026991.htm
- AMD Q3 2026 10-Q: https://www.sec.gov/Archives/edgar/data/2488/000000248826000191/amd-20260926.htm
- AMD 8-K 8 Dec 2026: https://www.sec.gov/Archives/edgar/data/2488/000000248826000223/amd-20261202.htm
- Broadcom Q4 FY26 release: https://www.sec.gov/Archives/edgar/data/1730168/000173016826000089/avgo-11012026x8kxex99.htm
- Broadcom 8-K (RVG, 26 Oct 2026): https://www.sec.gov/Archives/edgar/data/1730168/000119312526434271/d148323d8k.htm
- Broadcom 8-K (Anthropic 3.5 GW, Apr 2026): https://www.sec.gov/Archives/edgar/data/1730168/000119312526144028/d87999d8k.htm
- Anthropic S-1 (Oct 2026): https://www.sec.gov/Archives/edgar/data/2130357/000162828026067168/anthropicpbc-sx1.htm
- Dell Q3 FY27 release: https://www.sec.gov/Archives/edgar/data/1571996/000157199626000050/exhibit991earnings8kq3fy27.htm
- Dell Q3 FY27 10-Q: https://www.sec.gov/Archives/edgar/data/1571996/000157199626000054/dell-20261030.htm
- Supermicro Q1 FY27 release: https://www.sec.gov/Archives/edgar/data/1375365/000137536526000026/exhibit991_20260930.htm
- Nebius Q3 2026 6-K (OFR): https://www.sec.gov/Archives/edgar/data/1513845/000110465926126238/nbis-ex99d1.htm
- Microsoft Maia blog (12 Oct 2026): https://blogs.microsoft.com/blog/2026/10/12/microsoft-to-expand-azure-maia-system-to-multi-gigawatt-deployments/
- AMD–OpenAI release (6 Oct 2025): https://ir.amd.com/news-events/press-releases/detail/1260/amd-and-openai-announce-strategic-partnership-to-deploy-6-gigawatts-of-amd-gpus
- Nvidia–OpenAI release (Sep 2025): https://nvidianews.nvidia.com/news/openai-and-nvidia-announce-strategic-partnership-to-deploy-10gw-of-nvidia-systems
- Secondary: TipRanks/TheFly (Bloomberg relay), Seeking Alpha, GuruFocus, TIKR (Chanos), cryptobriefing (Nebius), mlq.ai and FourWeekMBA (Dell), Yahoo/Techstrong (program pause), TechCrunch / Tom's Hardware (Groq), temperature2 / BigGo (IDC China), WinBuzzer / BISI (Meta TPU), TechTimes / TIKR / Benzinga (Trainium), Benzinga / futunn (Broadcom call), Marvell IR PDF, Cerebras SEC filings. All URLs are given inline above.
