## 4. Nvidia as owner, lessee, guarantor and financier

**Conclusion: Nvidia already carries a large amount of AI-infrastructure risk, but almost none of it comes from owning compute.** At 25 October 2026 Nvidia held $114B of equity investments, $20B of equity commitments and $118.0B of maximum guarantee exposure [Verified] ([Nvidia 10-Q, Q3 FY2027](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000101/nvda-20261025.htm)). Counted once, its unfunded credit-type exposure to customers is about $170B gross, or 0.64 times shareholders' equity of $266.7B. Of the guarantees, only about $13B is plausibly in force today [Inference]. Revenue-earning compute that Nvidia owns is approximately zero [Inference]. Today Nvidia is a financier and guarantor that is preparing to become an owner.

### 4.1 One direction, six rungs

**Since 2023, each step has given up part of the upfront sale for a claim on the asset's later cash flows, and has added to the asset risk Nvidia carries.** The corrected order of steps is [Inference, on Verified filings]:

| Rung | Role | Instrument | Date |
|---|---|---|---|
| 1 | Tenant | Cloud capacity for DGX Cloud and R&D | Second half of FY2023 |
| 2 | Backstop buyer | Purchase of CoreWeave's unsold capacity | September 2025 |
| 3 | Guarantor | Neocloud data-centre lease guarantees (Nscale) | October 2025 |
| 4 | Revenue sharer | AI Compute Partnership | July 2026 |
| 5 | Residual-value guarantor | SB Energy/OpenAI guaranty | August 2026 |
| 6 | Owner | Vera Rubin regional-cloud framework | Announced December 2026 |

The $105B SB Energy instrument appears in different sources as both the "OpenAI guarantee" and the "residual value guaranty". It is one instrument and one rung.

### 4.2 Owner: the Vera Rubin regional-cloud framework

**As a policy, the ownership channel is real; in the accounts it does not yet exist.** In prepared remarks to the House Intelligence Committee on 10 December 2026, Huang said Nvidia will offer Vera Rubin to regional cloud providers only under a framework in which it retains ownership of the systems for their useful life. The framework includes inspections, Fleet Intelligence location checks, end-user disclosure and Commerce licences [Verified] ([Tom's Hardware](https://www.tomshardware.com/tech-industry/big-tech/nvidia-to-tackle-chip-smuggling-by-leasing-advanced-ai-chips-to-regional-cloud-providers-rather-than-selling-them-end-to-end-compliance-business-model-means-nvidia-will-retain-ownership-of-chips-for-entire-useful-lifespan-starting-with-vera-rubin)). He did not define "regional cloud provider" and gave no price, tenor or country list [Verified].

Bloomberg's preliminary terms come from anonymous sources, and Nvidia declined to comment [Reported] ([TheFly, citing Bloomberg](https://www.tipranks.com/news/the-fly/nvidia-proposes-revenue-share-model-to-cloud-providers-bloomberg-says-thefly-news)):
- Nvidia takes roughly the first $5 per GPU-hour;
- the host keeps revenue up to about $8;
- revenue above $8 is shared;
- commitments are multi-year;
- Nvidia may rent idle capacity back;
- some US deployments are being explored.

Bloomberg did **not** report that Nvidia bears maintenance and compliance costs. Depreciation follows from holding title [Inference].

As owner, Nvidia would bear the full asset risk [Inference]:
- utilisation, since the $5 accrues only on rented hours unless a minimum is agreed;
- prices falling below the senior tranche;
- obsolescence and residual value;
- host default, seizure and loss of licences.

None of this is on the balance sheet yet. No 8-K, 10-Q note or lessor accounting policy formalises the model [Verified] ([EDGAR filing index](https://www.sec.gov/cgi-bin/browse-edgar?action=getcompany&CIK=0001045810&type=8-K)). Property and equipment rose from $10.4B in January 2026 to $19.2B in October 2026 [Verified]. That growth reflects Nvidia's own facilities and R&D compute, not a rental fleet [Inference].

StoneX estimates that about $31B a year (~4.2% of FY2028 revenue) could shift from sales to rentals [Reported; single source, unconfirmed] ([Stocktwits/StoneX](https://stocktwits.com/news-articles/markets/equity/nvidia-faces-31-b-revenue-shift-under-vera-rubin-rental-plan-stone-x-says-as-it-cuts-price-target/cN58XY6R9yF)). Customers headquartered in the five licence-required countries were under 1% of revenue [Verified]. In our model, owning one GPU costs Nvidia $66k of cash: $21k of its own manufacturing cost plus $45k of non-Nvidia content. The economic cost, though, is the $54k sale margin it gives up [Estimate] (`models/unit_economics.py`).

### 4.3 Revenue sharer and capacity buyer: the AI Compute Partnership

**The July 2026 programme is the commercial forerunner of the December framework. Its $32B of commitments are contingent purchase obligations, not revenue.** On 1 July 2026 Nvidia launched a "revenue-sharing and credit-support model" for AI clouds. The launch partners were Sharon AI (up to ~40,000 GB300) and Firmus (up to 170,000 GPUs at Batam, Indonesia) [Verified] ([Nvidia blog](https://blogs.nvidia.com/blog/nvidia-unlocks-ai-compute-at-scale/)).

The 10-Q describes the mechanics [Verified]:
- **Sale and commitment.** Neoclouds buy Nvidia infrastructure, and Nvidia commits to cloud service agreements, typically for six years.
- **Exit.** The neoclouds "can unilaterally stop providing capacity to us and sell it to third-party customers at more advantageous rates".
- **Trigger.** The commitments take effect only once the neocloud has secured financing and the capacity has been accepted.
- **Revenue share.** Nvidia shares in revenue "if certain criteria are met".
- **Size and status.** Commitments fell from $36B (26 July) to $32B (25 October). "The substantial majority" had not taken effect, and the amounts sit outside the $518B commitments table.

The CFO commentary confirms that Nvidia "will earn revenue on the upfront sale of our infrastructure" [Verified] ([CFO commentary, Q3 FY2027](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000088/q3fy27cfocommentary.htm)). In economic terms, each deal is a sale, plus a put option written to the cloud, plus a share of upside. The cloud's lenders underwrite against Nvidia's commitment to rent the capacity [Inference]. Nvidia's own explanation is that neoclouds "are growing faster than their balance sheets and long-term credit profiles can support" [Verified].

The WSJ reported that Nvidia paused some deals over antitrust and control concerns, and that the deals gave Nvidia 50% of revenue above a threshold [Reported] ([The Star/WSJ](https://www.thestar.com.my/tech/tech-news/2026/08/28/nvidia-pauses-revenue-sharing-deals-with-ai-cloud-companies-wsj-reports)). The December terms make two changes. Title moves to Nvidia, and Nvidia's claim changes from a share of upside to a senior first-dollar claim [Inference]. Firmus's site is in a licence-required country, so partners like it are the natural first candidates for conversion [Speculative].

### 4.4 Lessee: cloud service agreements and data-centre leases

**Nvidia is already a large renter of GPU capacity. It is also becoming a head lessee of data centres for third parties.**

- **Own cloud service agreements.** These grew from $2.23B (January 2023) to $28B (October 2026). They are now used mainly for R&D [Verified].
- **Capacity deals likely included in that line** [Inference on allocation]:
  - CoreWeave: a $6.3B order to buy its residual unsold capacity through April 2032 [Verified] ([CoreWeave 8-K](https://www.sec.gov/Archives/edgar/data/1769628/000176962825000047/0001769628-25-000047-index.htm));
  - Nscale: $1.2B of reserved capacity [Verified] ([Nscale S-1](https://www.sec.gov/Archives/edgar/data/2110365/000119312526395475/ck0002110365-20260918.htm));
  - Lambda: a ~$1.5B leaseback [Reported] ([RCR Wireless](https://rcrwireless.com/20250908/ai-infrastructure/nvidia-lambda)).
- **Data-centre leases not yet commenced.** These total $74B, with terms of up to 20 years [Verified].
  - In Q2, $20B of them were "for third party" leases that Nvidia "expect[s] to reassign" [Verified] ([Q2 FY2027 10-Q](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000075/nvda-20260726.htm)).
  - Nvidia warns that delays in assignment "could cause us to bear the related lease costs longer than anticipated" [Verified].
  - The reported ~$20B Nueces County lease for Lambda and Anthropic fits this pattern [Reported] ([Capacity](https://capacityglobal.com/news/nvidia-becomes-landlord-in-anthropics-175bn-compute-spree/)).
  - Nvidia is the lessee and intended assignor, not the landlord.

### 4.5 Guarantor: $118.0B, counted once

**Of the $118.0B maximum, $105.0B is a single instrument on real estate and power, not GPUs, and it is not yet effective.** The guarantee book grew from $0.86B (October 2025) to $3.5B (January 2026) and then $118.0B. The guarantees are classified as credit derivatives (asset $450M), and some earn fees. Nvidia states: "To date, we have not made any payments related to our guarantees" [Verified]. Losses of $216M (quarter) and $250M (nine months) are sometimes attributed to these guarantees. They in fact relate to a $1.0B equity forward contract [Verified].

**Table 4.1. Nvidia's guarantee book at 25 October 2026**

| Component | Max exposure ($B) | What it covers | Status | Label |
|---|---|---|---|---|
| Land, power and shell (neoclouds) | 3.5 | Lease payments on default; $712M partner escrow; warrants received; includes Nscale Ward County (up to $860.3M) | In force | [Verified] |
| Power and systems credit support | 9.5 | Two VIEs, one for power and one that acquires GPU systems leased to a third party; Nvidia may assume the GPU systems | In force; GPU part amortises, power part steps up 2032–2037 | [Verified] |
| SB Energy residual value guaranty (OpenAI tenant) | 105.0 | Shortfall on data-centre, power and transmission value, not GPUs; OpenAI reimburses and indemnifies | Not yet effective; phased in from FY2029 (which begins in calendar 2028), first phase "originally scheduled" for FY2029 | [Verified] |
| **Total** | **118.0** | | **~13.0 in force** | [Verified]/[Inference] |

Sources: [Nvidia 10-Q, Q3 FY2027](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000101/nvda-20261025.htm); [Nvidia 8-K, 17 Aug 2026](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000069/nvda-20260817.htm). That the Nscale guarantee sits inside the first line is our [Inference].

**The $105B guaranty is less risky than its size suggests.** It is indemnified, it is secured on relettable land and power, and it amortises over 20-year leases. Lease commencement also "requires SB Energy to successfully finance the project" [Verified].

**The $9.5B guarantee matters more than its size.** It is the first filed case of Nvidia standing behind a GPU-leasing vehicle, and it gives Nvidia a contractual route to owning GPU fleets if the vehicle defaults [Inference].

**Two further supports are optional:**
- **Financing platforms.** In August 2026 Nvidia signed MoUs for platforms intended to mobilise more than $500B. Under them it "may provide limited residual-value support" at its option [Verified]. The "up to 25%" figure is Huang's verbal ceiling [Reported] ([Fortune](https://fortune.com/2026/08/11/nvidia-500-billion-ai-financing/)).
- **Anthropic.** For Anthropic's ~$17B chip-debt talks, Nvidia's support is reported as up to 25% of the chips' residual value. On that basis $4.25B is a ceiling, not the exposure [Reported; Nvidia's participation unconfirmed] ([investingLive/FT](https://investinglive.com/stocks/nvidia-eyes-17-billion-anthropic-chip-deal-but-the-stock-is-still-below-key-levels/)).

### 4.6 Equity holder and credit provider to customers

**Nvidia's largest funded exposure to AI infrastructure is equity in its own customers.**
- **Size.** Equity investments were $114B, with $20B more committed and $11B added through 7 December [Verified].
- **Composition.** Non-marketable holdings were $65.5B. That comprises $61.65B of securities and $3.9B of equity-method stakes in "infrastructure financiers", whose maximum loss is $4.7B [Verified].
- **Earnings effect.** Equity gains were $25.5B in the first nine months of FY2027, about 14% of net income. Q3 also included a $1.8B impairment [Verified]. These gains move with the same AI cycle as product revenue [Inference].

**Two customers show how the roles stack up.**
- **CoreWeave.** Nvidia invested $2B in January 2026 so that CoreWeave could "leverage NVIDIA's financial strength" for land, power and shell [Verified] ([CoreWeave Ex. 99.1](https://www.sec.gov/Archives/edgar/data/1769628/000176962826000044/ex991pressrelease_final.htm)). It held 47.2M shares worth $4.11B at 30 September [Verified] ([13F](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000084/information_table.xml)). Nvidia is therefore exposed to CoreWeave as shareholder, customer and buyer of its unsold capacity at once [Inference].
- **Anthropic.** Nvidia committed up to $10B in November 2025. It also agreed to buy 120,481,927 IPO shares for about $10.0B at $83.00 [Verified] ([Anthropic 424B4](https://www.sec.gov/Archives/edgar/data/2130357/000162828026074944/anthropicpbc-424b4.htm)). One private stake showed a $12.7B unrealised gain in November [Verified]; CNBC reports it is Anthropic [Reported].

**Other exposures:**
- OpenAI: $30B [Reported].
- SpaceX: 130.5M shares worth $19.7B, from the xAI stake [Verified holding].
- Vendor credit: receivables were $81.0B, and payment terms run from 90 days to one year for investment-grade customers [Verified] ([CFO commentary](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000088/q3fy27cfocommentary.htm)).

Nvidia's November 2025 memo said it used no SPVs and had one immaterial guarantee ([Yahoo Finance](https://finance.yahoo.com/news/read-nvidias-rebuttal-michael-burrys-073704833.html)). That is no longer true [Inference].

### 4.7 The exposure map

**Table 4.2. Every channel by which Nvidia carries AI-infrastructure risk (25 October 2026 unless stated)**

| Instrument | Amount ($B) | Status | Risk Nvidia bears | Label | Source |
|---|---|---|---|---|---|
| Owned systems (Vera Rubin regional-cloud framework) | Not disclosed (StoneX: ~31/yr of revenue could shift) | Announced; terms preliminary; nothing on books | Full asset risk: utilisation, price, obsolescence, residual, host default, seizure | [Verified] policy; [Reported] terms | [Tom's Hardware](https://www.tomshardware.com/tech-industry/big-tech/nvidia-to-tackle-chip-smuggling-by-leasing-advanced-ai-chips-to-regional-cloud-providers-rather-than-selling-them-end-to-end-compliance-business-model-means-nvidia-will-retain-ownership-of-chips-for-entire-useful-lifespan-starting-with-vera-rubin); [TheFly/Bloomberg](https://www.tipranks.com/news/the-fly/nvidia-proposes-revenue-share-model-to-cloud-providers-bloomberg-says-thefly-news) |
| AI Compute Partnership revenue share (Jul 2026) | Not disclosed (WSJ: 50% above a threshold) | Contingent on criteria; some deals paused | Upside only; antitrust and channel conflict | [Verified] programme; [Reported] split | [Nvidia blog](https://blogs.nvidia.com/blog/nvidia-unlocks-ai-compute-at-scale/); [The Star/WSJ](https://www.thestar.com.my/tech/tech-news/2026/08/28/nvidia-pauses-revenue-sharing-deals-with-ai-cloud-companies-wsj-reports) |
| Neocloud capacity purchase commitments (same programme) | 32.0 | Contingent; "substantial majority" not effective | Buys capacity the market will not; cloud can exit when prices are high | [Verified] | [10-Q](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000101/nvda-20261025.htm) |
| Own cloud service agreements | 28.0 | Effective | Pays for compute it may not need; likely includes CoreWeave's 6.3 | [Verified] | [10-Q](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000101/nvda-20261025.htm) |
| Data-centre leases not commenced | 74.0 | Contingent (start Q4 FY27–FY2033) | Lease cost if assignment is delayed | [Verified] | [10-Q](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000101/nvda-20261025.htm) |
| Land, power and shell guarantees | 3.5 | Effective | Neocloud lease default (net of 0.7 escrow) | [Verified] | [10-Q](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000101/nvda-20261025.htm) |
| Power and systems guarantees | 9.5 | Effective | VIE default; may take GPU systems | [Verified] | [10-Q](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000101/nvda-20261025.htm) |
| SB Energy/OpenAI residual value guaranty (one instrument) | 105.0 | Contingent (phased in from FY2029, which begins in calendar 2028) | Real estate and power shortfall; indemnified by OpenAI | [Verified] | [8-K](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000069/nvda-20260817.htm) |
| Financing-platform residual-value support | Optional ("up to 25%") | MoUs only | Residual value of financed GPUs | [Verified] MoUs; [Reported] 25% | [Fortune](https://fortune.com/2026/08/11/nvidia-500-billion-ai-financing/) |
| Anthropic chip-debt support | ≤4.25 (ceiling) | Talks | GPU residual value | [Reported] | [investingLive/FT](https://investinglive.com/stocks/nvidia-eyes-17-billion-anthropic-chip-deal-but-the-stock-is-still-below-key-levels/) |
| Equity investments (CoreWeave, Anthropic, OpenAI, SpaceX/xAI and others) | 114.0 | Funded | Customer equity risk, correlated with chip demand | [Verified] | [10-Q](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000101/nvda-20261025.htm) |
| Equity commitments | 20.0 (+11 to 7 Dec) | Committed, unfunded | As above | [Verified] | [10-Q](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000101/nvda-20261025.htm) |
| Extended payment terms | Part of 81.0 receivables | Effective | Customer credit, 90 days to 1 year | [Verified] | [CFO commentary](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000088/q3fy27cfocommentary.htm) |

**Table 4.3. Exposure total, double count removed ($B, 25 October 2026)**

| Bucket | Items | Amount |
|---|---|---|
| Funded | Equity investments at carrying value | 114.0 |
| Effective, unfunded (credit-type) | Guarantees in force 13.0 + equity commitments 20.0 | 33.0 |
| Contingent, not yet effective (credit-type) | SB Energy guaranty 105.0 + neocloud commitments 32.0 | 137.0 |
| *Subtotal: unfunded credit-type* | | *170.0 (0.64× equity)* |
| Own operating commitments | Cloud agreements 28.0 (effective) + leases 74.0 (contingent) | 102.0 |
| **Total** | | **386.0** |
| *of which funded or effective* | 114.0 + 33.0 + 28.0 | *175.0* |
| *of which contingent* | 137.0 + 74.0 | *211.0* |

**How Table 4.3 was built.** The amounts are filed figures [Verified]; the buckets are our classification [Inference]. We put the whole neocloud line under "contingent" because its effective portion is undisclosed.

**What is excluded, and why:**
- the CoreWeave, Nscale and Lambda deals and the likely Anthropic placement, because they sit inside lines already counted;
- the optional financing-platform support, because Nvidia has not committed to it;
- $390B of supply commitments, because they are inventory risk rather than customer risk.

**Double counts to avoid.** Counting the SB Energy "guarantee" and "residual value guaranty" separately would add a spurious $105B. The widely quoted $164.5B equals exactly the Q2 contingent maximums ($36B + $20B + $3.5B + $105B). It is not funded exposure [Inference].

![Figure 3. Nvidia's commitments, guarantees and investments at 25 October 2026 ($B).](../charts/03_commitments_guarantees.png)

Figure 3 shows that Nvidia's commitments far exceed its $97.7B of cash and marketable securities. The categories overlap, however, and most are contingent: of the $118B guarantee bar, about $13B is in force.

### 4.8 The financing stack around AI infrastructure

**AI infrastructure is financed by four layers of capital, and the cost rises sharply down the stack. Nvidia's credit sits near the top.**

1. **Hyperscaler balance sheets.**
   - **Capex.** Amazon, Alphabet, Meta and Microsoft guide to roughly $720–740B of 2026 capex [Reported]; Amazon's figure is checked against its filing [Verified] ([Amazon Q3 Ex. 99.1](https://www.sec.gov/Archives/edgar/data/1018724/000101872426000038/amzn-20260930xex991.htm)). Goldman puts five-hyperscaler capex near $1.2T in 2027 [Reported] ([NextFin](https://www.nextfin.ai/en/news/goldman-sees-hyperscaler-ai-capex-rising-50-to-1-2-trillion-cef5ee436b)).
   - **Free cash flow.** Amazon's trailing-twelve-month FCF is −$42.4B, and Alphabet and Meta were FCF-negative in Q3 2026 [Verified].
   - **Debt.** Bond issuance by these companies plus Oracle reached ~$279–289B in 2026, against $109B in 2025 [Reported] ([mlq.ai](https://mlq.ai/news/hyperscaler-bond-issuance-reaches-about-220-billion-as-ai-financing-costs-rise/); [yieldtheory](https://www.yieldtheory.app/research/hyperscaler-bond-issuance)). The ~$220B in the mlq.ai headline was an earlier year-to-date figure.
   - **Off-balance-sheet vehicles.** Meta's Hyperion SPV issued $27.3B of A+ bonds at 6.581% [Verified] ([Fortune](https://fortune.com/2025/10/31/metas-27-billion-bet-turns-ai-compute-into-wall-streets-hottest-new-investment/)).
2. **Investment-grade structured neocloud debt.** CoreWeave's DDTL 4.5 is a $4.347B delayed-draw term loan [Verified] ([CoreWeave Ex. 99.1](https://www.sec.gov/Archives/edgar/data/1769628/000176962826000496/ex991ddtl45.htm)).
   - **Dates:** entered 11 December; closed 14 December.
   - **Price and rating:** SOFR+300, about 7.4%; rated A-/Baa1/A(low).
   - **Recourse:** non-recourse except for a bad-acts guarantee.
   - **Collateral:** GPUs under a Meta take-or-pay contract [Reported].

   Lenders fund GPUs cheaply when an investment-grade offtaker stands behind them [Inference].
3. **Sub-investment-grade neocloud debt.**
   - **Secured loans.** CoreWeave's recourse GPU loans carry 9–11% effective rates [Verified] ([CoreWeave 10-Q](https://www.sec.gov/Archives/edgar/data/1769628/000176962826000465/crwv-20260930.htm)).
   - **Unsecured bonds.** These yielded about 14.5–17.9% in October–November, then partly recovered in December [Reported] ([mlq.ai](https://mlq.ai/news/coreweaves-2031-bonds-yield-179-as-its-shares-fall-10-in-the-ai-sell-off/)).
   - **Refinancing.** CoreWeave has $10.97B of principal due in 2027, against $5.7B of undrawn availability [Verified].
4. **Private credit and vendor finance.**
   - **Private credit.** Apollo, Blackstone, Blue Owl, Brookfield, KKR and BlackRock fund GPU SPVs and joint ventures. Six of them are partners in Nvidia's financing-platform MoUs [Verified] ([Blackstone release](https://www.blackstone.com/news/press/nvidia-partners-with-apollo-blackrock-blackstone-brookfield-goldman-sachs-and-kkr-to-establish-ai-compute-infrastructure-financing-platforms-to-mobilize-over-500-billion-of-third-party-capital/)). The BIS calls these structures "shadow borrowing" [Verified] ([BIS Quarterly Review, Mar 2026](https://www.bis.org/publ/qtrpdf/r_qt2603u.htm)).
   - **Vendor finance is industry-wide** [Verified]:
     - Broadcom: residual value guaranties of 85% (cap $29B) and 72.5% (cap $43B) on AI rack leases, a $15.7B secured loan and up to $42B of lessee convertible notes ([Broadcom 10-K](https://www.sec.gov/Archives/edgar/data/1730168/000173016826000094/avgo-20261101.htm));
     - Amazon: an Anthropic facility of up to $20B, now $15B ([Amazon 10-Q](https://www.sec.gov/Archives/edgar/data/1018724/000101872426000040/amzn-20260930.htm));
     - Alphabet: $75.7B of data-centre backstop obligations ([Alphabet 10-Q](https://www.sec.gov/Archives/edgar/data/1652044/000165204426000084/goog-20260930.htm)).

**Nvidia's own position:**
- **Ratings.** Moody's rates it Aa1 (stable). S&P placed its AA rating on CreditWatch Negative on 25 November, citing governance [Verified] ([CNBC](https://www.cnbc.com/2026/12/08/nvidia-credit-rating-jensen-huang.html)).
- **Cost of debt.** Its June 2026 ten-year notes priced at 4.973% (T+50) [Verified] ([FWP](https://www.sec.gov/Archives/edgar/data/1045810/000119312526271326/d49394dfwp.htm)). Its marginal cost of debt is now about 5.6–5.9% [Inference].
- **Cash.** In the first nine months of FY2027, buybacks, dividends and equity purchases exceeded free cash flow of $113.7B, and the $25B bond filled the gap [Verified]. Financing customers competes with buybacks for the same cash [Inference].

![Figure 12. NPV of owning one Rubin GPU bought at $120k all-in, by owner's cost of capital ($k per GPU).](../charts/12_financing_arbitrage.png)

Figure 12 shows that the same rental asset, with the framework's compliance cost and loss hazard applied to every owner, is worth +$1.1k to an owner funded at 8.5%, −$2.0k at 10%, −$7.8k to a corporate neocloud at 13% and −$14.6k to a distressed neocloud at 17%. The funding edge is about $9k per GPU against a 13% owner [Estimate] (`data/funding_cost_comparison.csv`).

Two qualifications narrow that gap (figures [Estimate]; interpretation [Inference]):
- **Better-funded buyers.** A contracted investment-grade neocloud at about 10% is at −$2.0k, so Nvidia's edge over it is only about $3k per GPU. Nvidia's own gain from owning rather than selling at 8.5% is +$1.1k, identical by construction to the cheaply funded buyer's NPV: with the same frictions, owning and selling have the same value (the Miller–Upton result).
- **Debt cost alone.** The chart uses whole-capital rates. On debt alone, Nvidia's ~5.6–5.9% against DDTL-style 7.4% is a gap of only ~100–200bp. On a $120k GPU at 7,446 billable hours a year (85% utilisation), that is about $0.16–0.32 per GPU-hour on the full balance, or roughly $0.08–0.16 on the average balance of an amortising loan [Estimate].

Nvidia's funding edge is large against stressed neoclouds, which is why its balance sheet is in demand. It is small against contracted structured debt, which is why it does not by itself make ownership valuable [Inference].

### 4.9 Why vendor financing has been dangerous

**Vendor financing tends to fail just when it is most needed, because the vendor's customer risk, its collateral value and its own sales all fall at the same time.** The historical-analogues section gives the full comparison; two cases set the scale:

- **Lucent** had $8.1B of customer-financing commitments in September 2000. Its FY2001 10-K shows a reserve balance of $2.1B against $3.0B of drawn customer financing, about 70% of funded exposure, as revenue fell 26%. That reserve balance differs from the $2.25B FY2001 P&L provision "for uncollectibles and customer financings", which also includes bad debt on trade receivables [Verified] ([Lucent 10-K FY2001](https://www.sec.gov/Archives/edgar/data/1006240/000095011701501896/a31752.txt)).
- **Nortel**'s revenue fell 62% from 2000 to 2002. Its provisions reached about 66% of drawn financing, and its ability to place loans with third parties "was significantly reduced during 2001" [Verified] ([Nortel 10-K 2001](https://www.sec.gov/Archives/edgar/data/72911/000113031902000168/t06646e10-k.htm); [Nortel 10-K 2002](https://www.sec.gov/Archives/edgar/data/72911/000090956703000343/t09107e10vk.htm)).

**Four mechanisms carry over** [Inference]:
1. Financing pulls forward revenue from customers who could not otherwise pay.
2. Losses concentrate in a few names. Nvidia's $105B exposure to a single campus is far larger than anything Lucent held.
3. Third-party lenders withdraw in a downturn.
4. Used equipment loses value at the same moment.

**Nvidia differs in three ways** [Inference]:
- Most of its exposure is not yet effective, and none has paid out.
- Its largest guarantee is indemnified and secured on real estate.
- Its unfunded credit exposure is below its equity.

**Warning signs are nonetheless visible in its own filings** [Verified]:
- DSO rose from 45 to 64 days during FY2027.
- Inventory reached $39.7B.
- Private stakes took a $1.8B impairment.
- Guarantees are valued with Level 3 inputs, under internal controls that Nvidia has itself found to have material weaknesses ([NT 10-Q](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000095/q3fy27nt10-q.htm)).

### 4.10 Conclusion

**Today Nvidia is mainly a financier, guarantor and capacity buyer, not an owner.** The verified shift is in the risks its balance sheet carries for customers:
- $114B of funded equity in customers;
- $170B of unfunded credit-type exposure, of which about $33B is in force;
- $102B of its own cloud and lease commitments.

The amounts are [Verified]; the classification is [Inference]. Owned, revenue-earning compute contributes approximately nothing yet [Inference].

The December framework would move Nvidia from contingent claims, mostly senior or indemnified, to the full first-loss risk of ownership. Whether that pays depends less on Nvidia's funding cost, which gives only a modest edge against structured debt, than on the frictions examined in the following sections: licence-gated demand, pricing power and the host cloud's willingness to take part [Inference].

*Sources for this section: `work/ws-ownership.md`, `work/verify-ownership.md`, `work/ws-financing.md`, `work/verify-financing.md`, `data/claim_verification_ledger.csv` (OWNERSHIP-01 to -34, FINANCING-01 to -33), `data/verifier_added_facts.csv`, `data/funding_cost_comparison.csv`.*
