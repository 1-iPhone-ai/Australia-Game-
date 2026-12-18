## 6. Value creation, capture, retention, ownership and scalability

**Conclusion first.** Owning a GPU lets Nvidia collect much more revenue from it than selling it. Ownership does not create much extra value, because the sale price already reflects most of the GPU's expected productivity. Under the reported revenue-share terms, Nvidia's share of a Rubin GPU's lifetime rental revenue rises from 36% to 61%. Its risk-adjusted value from that GPU falls slightly, from $54.0k to $52.8k [Estimate]. Ownership also moves two costs onto Nvidia that a sale leaves with the buyer: capital tied up for five years and the falling price of an ageing GPU. Across the AI value chain today, the money goes to the owner of the bottleneck, not to the owner of the depreciating hardware. Nvidia already holds the bottleneck by selling.

### 6.1 What we measure

We ask five questions of each business model in Section 5: who makes the GPU productive (creation); how much of the resulting revenue Nvidia collects (capture); how long it keeps that revenue and what erodes it (retention); who holds title and the residual value, meaning what the hardware is worth at the end of its working life (ownership); and how much capital each dollar of revenue needs (scalability).

The models are M1 (one-time sale), M2 (sale plus software), M3 (Nvidia owns, operates and keeps all rental revenue), M4 (Nvidia owns and takes a revenue share under the reported waterfall) and M4c (as M4, but Nvidia's take flexes so the host at least breaks even). The reported waterfall gives Nvidia the first ~$5 per GPU-hour, the host cloud up to ~$8, and shares revenue above ~$8. These terms come from a preliminary, anonymously sourced Bloomberg report that Nvidia has not confirmed [Reported] ([TipRanks/TheFly](https://www.tipranks.com/news/the-fly/nvidia-proposes-revenue-share-model-to-cloud-providers-bloomberg-says-thefly-news)).

We measure capture with the logic of Figure 8, at Section 5's market-consistent base: $8.00 per GPU-hour in year 1 falling 18% a year, 85% utilization (7,446 billable hours a year) and a five-year life. On these inputs one Rubin GPU earns about **$208k of rental revenue over its life**, undiscounted. That is the pie we divide among Nvidia, other hardware suppliers, power and facility, and the cloud operator [Estimate] (`models/unit_economics.py`).

### 6.2 The framework

**Table 6.1. Value framework by business model (one Vera Rubin GPU, market-consistent base).**

| Model | Value creation (who creates the productivity) | Value capture (Nvidia's $ and share of ~$208k lifetime GPU-hour revenue) | Value retention (duration; erosion risk) | Value ownership (title, residual) | Scalability (capital per $ of revenue; growth limit) |
|---|---|---|---|---|---|
| **M1 Sale** | Nvidia designs the chip, system and CUDA ecosystem. The buyer supplies power, facility, operations and customers. | $75k of revenue, **36%**, booked at shipment. Gross profit $54k (26%). NPV $54.0k [Estimate] | Cash in hand at once. No exposure to that unit's later price fall. Erosion comes at the franchise level, through competition at the next sale. | Buyer holds title, residual and all upside above the price. | ~$0.28 of COGS (working capital) per $ of revenue, turned in months. Capex was 1.7–6.8% of revenue in FY2015–FY2026 [Verified]. Limited by wafer, packaging and memory supply. |
| **M2 Sale + software** | As M1, plus Nvidia software (AI Enterprise, list $4,500 per GPU-year [Verified]). | ~$77k, **37%**. NPV $55.4k, of which software adds $1.4k [Estimate] | Software stream of about 5 years. Its value depends on the attach rate and the discount buyers get. | Buyer holds the hardware. Nvidia keeps the software IP. | Near-zero extra capital. Limited by attach rates. |
| **M3 Own & operate** | Nvidia supplies the asset and operations and sells to end customers. | Receives all ~$208k. After $45k of non-Nvidia content, $28k of hosting and $21k of operations, it keeps **~$114k, ~55%**. NPV $48.1k: **−$5.9k vs sale** [Estimate] | A five-year annuity that is front-loaded: annual revenue falls from $59.6k in year 1 to $26.9k in year 5. Exposed to price, utilization, life and loss [Estimate]. | Nvidia holds title and the residual (5%, $6k) and keeps all upside and downside. | $66k of cash ($120k of forgone sale plus purchased content) per $59.6k of first-year revenue: 1.1× (2.0×). Limited by balance sheet, data centres, power and channel conflict. |
| **M4 Own + revenue share** | Joint. Nvidia supplies the asset. The host supplies power, facility, operations and customers. | Takes $171k. Net of the $45k of content it must buy, that is **$126k, 61%**. The host's margin is **−$12.4k**. NPV $52.8k: **−$1.2k vs sale**. M4c: $88k, 42%, NPV −$26.4k vs sale [Estimate] | Senior on price, not on volume. The take is $37.2k a year while price ≥ $5. Hosts lose money below ~$6.40/hr, so the $5 tranche may have to give way from year 3 [Estimate]. | Nvidia holds title and the residual. The host holds the customers. Upside above $8 is shared (split undisclosed; we assume 50/50). | $66k ($120k) per $37.2k of first-year take: 1.8× (3.2×). Limited by free cash flow, host solvency, export licences and $24–29B of capex per GW [Estimate]. |

Sources: digest values from `models/unit_economics.py`. Nvidia capex history from `data/nvidia_annual_FY2015_FY2026.csv`. AI Enterprise list price from the [Nvidia licensing guide](https://docs.nvidia.com/ai-enterprise/planning-resource/licensing-guide/latest/pricing.html). Shares are nominal and before Nvidia's maintenance, compliance and loss costs. Model lifetime revenue after a 1%/yr loss hazard is $204k for M3, $167k for M4 and $131k for M4c.

![Figure 8. Who captures the lifetime rental revenue of one Rubin GPU, sale vs ownership with revenue share (nominal, market-consistent base).](../charts/08_value_capture_split.png)

Figure 8 shows that ownership raises Nvidia's share of the same $208k from 36% to 61%. Most of the gain is the $39k operator margin moving to Nvidia, plus a further $12k that the host loses [Estimate].

Three readings follow from the table.

1. **Capture rises with ownership, but the extra revenue pays for capital, time and risk.** M4 collects about $167k of revenue from a GPU Nvidia would sell for $75k, about 2.2× [Estimate]. To get it, Nvidia spends $66k of cash at once, gives up $54k of day-one gross profit, waits five years and carries price, utilization and counterparty risk. At a risk-adjusted 12% discount rate the gain disappears: M3 is −$5.9k and M4 −$1.2k against the sale [Estimate].
2. **Under the reported terms, much of Nvidia's extra share comes out of the host's pocket.** M4 beats M4c by $25k of NPV only because the host absorbs losses from year 3 [Estimate]. That is a transfer, not new value, and it lasts only as long as hosts accept it.
3. **Ownership and capture separate.** In M1 the buyer owns the asset, yet Nvidia books about a quarter of the GPU's lifetime revenue as gross profit on the day of sale [Estimate]. That reflects pricing power, not ownership.

### 6.3 Scalability: from capital-light to capital-heavy

**Selling scales with supply; owning scales with the balance sheet.**

- **Selling is capital-light.** From FY2015 to FY2026 Nvidia's cumulative capex was $16.4B, against $214.9B of cumulative free cash flow (FCF) [Verified] (`data/nvidia_annual_FY2015_FY2026.csv`). Its growth limit has been supply: Nvidia had $390B of supply commitments at 25 October 2026 [Verified] ([Nvidia CFO commentary, Q3 FY2027](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000088/q3fy27cfocommentary.htm)).
- **Owning ties up capital per unit.** Each owned GPU needs about $0.32 (M3) to $0.39 (M4) of upfront cash per dollar of lifetime revenue. That revenue arrives over five years [Estimate].

At company scale our scenarios put numbers on this [Speculative]:

- **Base scenario, 2040:** fleet capex is $160B (6.8% of revenue) and fleet net book value is $332B. Return on invested capital (ROIC) is 155%, against 299% if Nvidia only sold.
- **Accelerated scenario, 2040:** fleet capex is $1,063B (18.7% of revenue), net book value is $2.8T and about 15.8M GPUs are retained that year. ROIC is 87%, against 334% for sell-only.

Owning also adds limits that selling does not have: host capacity, the host's willingness to accept the waterfall, export licences, power and customer goodwill. In our scenarios, ownership lowers ROIC, delays cash, and needs a balance sheet several times larger for the same revenue [Estimate].

### 6.4 The price-decline and obsolescence treadmill: who bears it

**Each new Nvidia generation cuts the rental value of the previous one. Whoever owns the old GPU pays that cost.**

Nvidia now ships a new architecture every year: Rubin in 2026, Rubin Ultra in the second half of 2027, Feynman in 2028 [Reported]. Price history shows how fast rents fall:

- **AWS.** It cut on-demand prices for its H100 instances by 44% in June 2025 [Verified] ([AWS](https://aws.amazon.com/blogs/aws/announcing-up-to-45-price-reduction-for-amazon-ec2-nvidia-gpu-accelerated-instances/)).
- **A100.** Market rent fell about 75% over six years, [Reported]; that is roughly 20% a year [Inference].
- **Rubin.** AWS prices Rubin about 60% above B300 for about 2.6× the compute. That implies roughly 38% less per unit of compute in one generation (prices [Reported]; per-compute decline [Inference]) ([FourWeekMBA](https://fourweekmba.com/ai-aws-prices-nvidia-rubin-60-above-b300-for-2-6x-the-compute/)).
- **B200.** Settled B200 trades fell 12.2% in the 30 days to 13 December 2026 [Reported] ([beri.net](https://www.beri.net/article/gpu-rental-prices-december-2026-ornn-b200-h100-down-12-percent-silicon-data-list-prices-up-neocloud-reservation-repricing-checklist)).

The evidence also cuts the other way. H100 rents rose through 2026, and Nvidia says Hopper capacity has been re-contracted at up to 2× its original price [Reported] ([TrendForce](https://www.trendforce.com/news/2026-11-19/news-nvidia-highlights-rising-gpu-rental-rates-hopper-up-to-2x-b300-up-over-60/)). Our base assumes 18% a year. An annual cadence is more consistent with 25–30% [Inference].

**Who bears the decline:**

- **M1:** the buyer bears all of it. As a seller, Nvidia even gains from it, because obsolescence brings buyers back for the next generation. That replacement cycle is already a form of repeated monetization, and Nvidia gets it without owning anything [Inference].
- **M3:** Nvidia bears all of it.
- **M4:** the host bears it first and Nvidia second. At $8.60 per GPU-hour Nvidia gets $5.30 and the host $3.30. If the price falls by a third, Nvidia's take falls 5.7% and the host's falls 77.8% [Estimate]. Below about $6.40 the host loses money. On the base path that happens in year 3, so the burden then moves to Nvidia: through renegotiation (M4c), host default, or idle capacity [Estimate].

**How much it matters.** At a 30% annual decline, the incremental NPV against the sale falls to −$22.4k for M4, −$32.2k for M3 and −$52.7k for M4c. A four-year life gives −$14.0k for M4. M4 breaks even at a 17.2% decline, just below the 18% base, so the base already sits on the knife-edge [Estimate]. The treadmill also shortens accounting lives: Amazon moved a subset of servers from six to five years from January 2025, citing the pace of AI technology [Verified] ([Amazon FY2025 10-K](https://www.sec.gov/Archives/edgar/data/1018724/000101872426000004/amzn-20251231.htm)).

**Ownership creates a conflict of interest.** As a seller, Nvidia benefits from fast obsolescence. As an owner, it is hurt by it [Inference]. Keeping title does give Nvidia one lever. Under the Coase–Bulow durable-goods logic, a seller of durable goods competes with its own second-hand units. Owning the retained GPUs lets Nvidia decide when they re-enter the market, so they cannot undercut the next generation. The lever is partial, because Nvidia would own only a small share of the installed base [Inference].

### 6.5 Testing the hypothesis

> "Selling a productive asset monetizes its transfer. Retaining ownership creates an opportunity to monetize its productivity repeatedly."

**Verdict: true but incomplete.**

**What is true.** An owner is paid every period, and a seller is paid once. Ownership decouples income from the owner's effort: one Rubin GPU bills up to 7,446 hours a year at 85% utilization without any owner labour [Inference]. Per GPU, Nvidia's revenue rises about 2.2× under M4 [Estimate].

**What is missing.** Four points complete the hypothesis.

1. **The sale price already capitalizes expected productivity.** In a competitive capital market, selling and leasing an asset have the same value. This extends the Miller–Upton (1976) lease-versus-buy result [Reported]. Our base prices the hardware at its rental value: an ordinary outside buyer, outside the export framework, paying $120k all-in earns a 13.0% IRR, close to its cost of capital [Estimate]. So the "repeated" stream is the same value Nvidia already collects at the sale, received later and with more risk. Owning ≈ selling: −$5.9k (M3), −$1.2k (M4), −$26.4k (M4c) [Estimate].
2. **Repeated monetization adds value only when the owner has an edge** [Inference]:
   - **A bottleneck the sale price fails to capture.** If buyers earn excess returns, Nvidia could simply raise its prices.
   - **Cheaper capital.** With the same compliance cost and loss hazard applied to every owner, we estimate about $9k per GPU against a 13% owner and about $3k against a contracted investment-grade neocloud at about 10% [Estimate]. On debt alone the gap is 100–200 basis points against investment-grade structured neocloud debt at about 7.4% [Estimate].
   - **Better information** about life, utilization and residual values.
   - **Access others lack.** Where licences block a sale, ownership competes with zero, and its NPV is +$27.6k to +$52.8k per GPU at base [Estimate]. That is the case the 10 December 2026 framework creates for regional clouds in licence-gated markets. In it, Nvidia keeps ownership of Vera Rubin systems for their useful life [Verified] ([Axios](https://www.axios.com/2026/12/10/nvidia-jensen-huang-congress-chip-diversion)).
3. **The owner carries depreciation and obsolescence.** A single GPU is a short annuity, not a perpetuity. At 9%, a five-year annuity is worth about 35% of a perpetuity paying the same amount [Inference]. Repeated monetization becomes perpetual only at the fleet level, by re-buying each generation. That depends on the same technical leadership that already supports Nvidia's sale margins.
4. **The value chain shows where value sits.** In fast-depreciating technology, value goes to the owner of the bottleneck capability, not to the owner of the hardware (Table 6.2).

**Table 6.2. Margins along the AI value chain (most recent reported periods).**

| Layer | Company, period | Margin | Label |
|---|---|---|---|
| Bottleneck seller | Nvidia, Q3 FY2027 | Gross 74.8% GAAP / 74.9% non-GAAP; operating ~66.9% | [Verified] ([Nvidia release](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000088/q3fy27pr.htm)) |
| Owner-operator with a platform | AWS, Q3 2026 | Operating ~38.7%. Part of AWS's 2024 step-up came from extending server lives | [Verified] ([Amazon](https://www.sec.gov/Archives/edgar/data/1018724/000101872426000038/amzn-20260930xex991.htm)) |
| Owner-operator with a platform | Google Cloud, Q3 2026 | Operating 36%. Includes TPU system sales | [Verified] ([Alphabet 10-Q](https://www.sec.gov/Archives/edgar/data/1652044/000165204426000084/goog-20260930.htm)) |
| GPU owner (neocloud) | Nebius, Q3 2026 | AI-cloud adjusted EBITDA 53.2%, but D&A 36% of revenue (~54% excluding ~$325M of non-recurring revenue). Pre-tax breakeven guided for Q4 2027 | [Verified] ([Nebius letter](https://www.sec.gov/Archives/edgar/data/1513845/000110465926126008/tm2629571d1_ex99-2.htm)) |
| GPU owner (neocloud) | CoreWeave, Q3 2026 | Operating 5.7% (0.2% for nine months); interest 23.1% of revenue; net −19.4% | [Verified] ([CoreWeave 10-Q](https://www.sec.gov/Archives/edgar/data/1769628/000176962826000465/crwv-20260930.htm)) |
| Model / application | Anthropic, H1 2026 | Operating −4%; compute 55% of revenue | [Verified] ([Anthropic S-1](https://www.sec.gov/Archives/edgar/data/2130357/000162828026067168/anthropicpbc-sx1.htm)) |

Nvidia's operating margin is about 12× CoreWeave's. CoreWeave holds $56.8B of property and equipment, and its annualized Q3 operating income of about $0.83B is a pre-tax return of under 2% on that base. That is below any plausible cost of capital on reported figures, although growth-stage assets explain part of the gap (figures [Verified]; comparison [Inference]).

This matches Barkai's (2020) finding that the rising share of US income went to pure profits, meaning market power, not to the owners of capital as such [Verified] ([Barkai, J. Finance](https://econpapers.repec.org/RePEc:bla:jfinan:v:75:y:2020:i:5:p:2421-2463)). AWS and Google Cloud earn durable owner-operator margins because they own a platform as well as the machines [Inference].

![Figure 18. Return on owned assets: Nvidia's modeled fleet vs ownership-model analogs (pre-tax).](../charts/18_analog_returns.png)

Figure 18 shows that, measured on Nvidia's $66k cash outlay (the $21k of Nvidia COGS plus the $45k of non-Nvidia content), the fleet earns about 57% pre-tax and looks like AWS; measured on the $120k actually given up, it earns about 9%, close to a lessor's or tower REIT's return [Estimate]. The Nvidia bars (46–69% and 7–11%) are these base estimates ±20%, a mechanical band rather than a modelled range. The cash-cost figure flatters, because the $54k of gross margin forgone is the true cost of owning.

**The hypothesis, restated.** Selling monetizes the transfer at a price that already reflects expected productivity. Retaining ownership monetizes productivity repeatedly, but it earns more than the sale only where the owner holds an edge that buyers lack: a bottleneck, cheaper capital, better information or access. The owner also carries the asset's depreciation and obsolescence. For Nvidia today, the edge that makes ownership pay is mostly regulatory access, not economics [Inference].

### 6.6 Implications

- **For Nvidia.** Ownership pays where it reaches buyers a sale cannot legally serve, at small scale. Applied to units Nvidia could otherwise sell, it swaps a capital-light toll on intellectual property for a depreciating annuity of similar value that bears the cost of Nvidia's own cadence [Inference].
- **For investors.** Rental revenue from owned GPUs should be valued like lessor or infrastructure cash flows, not like software subscriptions [Inference].
- **For owners of productive systems generally.** Owning a system beats selling one's time when the system is a bottleneck the owner controls and its returns outlast its depreciation. Otherwise ownership mainly converts income into risk, and short-lived assets must be re-bought [Inference].

*Sources for this section:* `work/ws-valuecapture.md`, `work/verify-valuecapture.md`, `work/ws-ownershipecon.md`, `work/verify-ownershipecon.md`, `work/redteam-econ.md`, `work/model_results_digest.md`.
