## 10. The economics of time sovereignty

**Conclusion first.** Owning productive systems decouples income from the owner's hours, and a growing share of income goes to holders of scarce productive capability. That does not mean owning *assets* as such pays: the rising share has gone mainly to rents from market power, while owners of reproducible, fast-depreciating hardware often earn less than their cost of capital. The asset worth owning is the bottleneck. A short-lived asset bought at a competitive price is a treadmill: it turns one payment into a stream of similar value, with more risk and capital tied up. Nvidia's choice fits this rule. It keeps the bottleneck (design, CUDA, supply relationships) by selling, and it plans to own hardware only where ownership gives access that a sale cannot [Inference].

"Time sovereignty" here means earning income that does not depend on selling one's own hours. Whether that is *desirable* is a value judgement, not a finding.

### 10.1 Four ways to earn from productive capacity

**Each way of earning differs in duration, ceiling and who bears risk.**

**Table 10.1. Four income structures.**

| Mode | Income pattern | Scales with | Who bears asset risk | Nvidia / AI example |
|---|---|---|---|---|
| Sell the asset | Once, at transfer; the price capitalizes expected output | Units sold; supply | Buyer | Rubin GPU at ~$75k; $54k gross profit [Estimate] |
| Own and rent the asset | Every period over the asset's life | Installed base × utilization × price | Owner (obsolescence, utilization, price, financing) | Nvidia's first ~$5 per GPU-hour [Reported] |
| Sell labour time | Wage × hours, capped by hours | Hours and skill scarcity | Worker (skill obsolescence, displacement) | Nvidia's ~42,000 employees [Verified] |
| Own productive systems | Sum of many assets' streams, no owner hours | Capital and reinvestment | Owner | A hyperscaler or neocloud fleet; a retained Rubin fleet |

Sources: [Nvidia FY2026 10-K](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000021/nvda-20260125.htm) for headcount; Sections 2 and 5 for sale and waterfall figures.

A year has 8,760 hours; a full-time schedule is about 2,000, so a GPU can bill about 4.4 times a worker's hours. At the reported $5 senior take and 85% utilization, one Rubin GPU yields about $37.2k a year to its owner. That owner works no hours, although the host cloud supplies labour and Nvidia bears maintenance and compliance cost [Estimate]. But the GPU earns for about five years, while a worker's human capital lasts about forty (Section 10.4) [Inference].

### 10.2 What the macro evidence says, and what it does not

**Labour's share is at a record low, but the gain went mostly to rents, not capital as such, and part of the fall is measurement.**

- **United States.** The BLS nonfarm-business labour share fell to **52.7% in Q3 2026**, the lowest since the series began in 1947. Productivity was revised up to 4.9% annualized and unit labour costs fell 2.0% [Reported] ([BLS release, 8 Dec 2026](https://www.bls.gov/news.release/archives/prod2_12082026.htm); [Le Private Banker](https://leprivatebanker.com/2026/12/08/us-productivity-revised-up-to-4-9-the-fastest-since-2020-as-unit-labor-costs-fall-2-and-labors-share-hits-a-record-low/)). The 52.8% first reported for Q2 2026 is superseded. We could not read the BLS table directly; several secondary reports agree on 52.7%.
- **World.** The ILO estimates the global labour income share fell from 53.0% in 2014 to 52.4% in 2024 [Verified] ([ILO](https://www.ilo.org/resource/news/global-labour-income-share-declines-putting-upward-pressure-inequality-sdg)). The ILO names automation and AI as a *possible* driver, not an established one.
- **Measurement.** Goldman Sachs attributes about 40% of the roughly 7.5 percentage-point fall since the 1990s to measurement: depreciation in the gross-value-added denominator, taxes, equity compensation and pass-through firms. It does not treat that part as a real shift of income to capital [Reported] ([Fortune, 16 Sep 2026](https://fortune.com/2026/09/16/goldman-middle-class-labor-share-income-record-low/)). A Tax Foundation tabulation net of depreciation and taxes puts the labour share within its historical range [Reported].

The literature agrees the share has fallen but not on why, and the reasons matter here.

**Table 10.2. Why the labour share fell: the main findings.**

| Study | Finding | What it implies for ownership | Label |
|---|---|---|---|
| Karabarbounis & Neiman (2014) | Cheaper investment goods, IT above all, explain about half of the global decline. Net of depreciation, the fall is 2.6 pp against 4.7 pp gross | Cheap capital replaces labour; depreciation inflates gross figures | [Verified] ([NBER w19136](https://www.nber.org/papers/w19136); [w20606](https://www.nber.org/papers/w20606.pdf)) |
| Autor, Dorn, Katz, Patterson & Van Reenen (2020) | Output shifted to "superstar" firms with high markups and low labour shares | Gains go to dominant firms, not to all owners | [Verified] ([QJE](https://lkatz.scholars.harvard.edu/publications/fall-labor-share-and-rise-superstar-firms)) |
| De Loecker, Eeckhout & Unger (2020) | Average markup rose from 21% to 61% over marginal cost since 1980, driven by the upper tail; the median was unchanged | Rents concentrate in a few firms | [Verified] ([QJE](https://econpapers.repec.org/RePEc:oup:qjecon:v:135:y:2020:i:2:p:561-644)) |
| Barkai (2020) | Labour *and* capital shares fell; the pure-profit share rose about 14 pp | The rising share is economic rent, not a return to capital | [Verified] ([J. Finance](https://econpapers.repec.org/RePEc:bla:jfinan:v:75:y:2020:i:5:p:2421-2463)) |
| Acemoglu & Restrepo (2022) | 50–70% of changes in the US wage structure over four decades come from automation displacing routine tasks | Income moves from displaced workers to owners of automating capital | [Verified] ([NBER w28920](https://www.nber.org/papers/w28920)) |
| Korinek & Suh (2024) | If tasks are bounded and full automation arrives, wages can collapse; tasks are indexed by compute | Strongest case for compute as the main claim on output; a scenario, not a forecast | [Verified] paper; relevance [Speculative] ([NBER w32255](https://www.nber.org/papers/w32255)) |
| Jordà et al. (2019) | Risky assets earned about 7% real over 1870–2015; r > g in most periods | Capital compounds faster than wages, but only by bearing risk | [Verified] ([NBER w24112](https://www.nber.org/papers/w24112)) |

**Reading.** Technological economies have rewarded capital income relative to wages, so the direction of the thesis holds [Inference]. The mechanism is narrower than "own assets": Barkai and De Loecker et al. place the gain in pure profit and a thin upper tail of firms, and part of the measured shift is depreciation, a cost of owning fast-wearing equipment such as GPUs, not a reward for it [Inference].

### 10.3 What must be owned is the bottleneck

**In the AI stack today, value goes to the holder of a scarce capability, not to the holder of the hardware.**

- Nvidia, selling the bottleneck, earned a 74.9% non-GAAP gross margin and ~67% operating margin in Q3 FY2027 [Verified] ([Nvidia release](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000088/q3fy27pr.htm)).
- CoreWeave, which owns the GPUs, earned a 5.7% operating margin in Q3 2026 and 0.2% over nine months, with interest at 23.1% of revenue [Verified] ([CoreWeave 10-Q](https://www.sec.gov/Archives/edgar/data/1769628/000176962826000465/crwv-20260930.htm)). Annualized, that is about 1.5% pre-tax on $56.8B of property and equipment, below any plausible cost of capital, though growth-stage assets explain part of it [Inference].
- AWS earned about 39% because it owns a platform as well as machines (Table 6.2) [Verified].
- Nvidia's net income per employee rose from about $1.0M in FY2024 to about $2.86M in FY2026 [Estimate]. That is the superstar pattern of Autor et al. at its extreme.

A bottleneck is an input that others cannot reproduce at the margin. Nvidia holds three: the design and software ecosystem (CUDA, NVLink), privileged supply (it had $390B of supply commitments at 25 October 2026 [Verified] ([CFO commentary, Q3 FY2027](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000088/q3fy27cfocommentary.htm))), and, since the 10 December 2026 framework, export-compliance legitimacy in licence-gated markets [Inference]. Reproducible capital is competed down to its cost of capital; even where compute becomes the main factor of production, excess returns go to the non-reproducible parts: energy, land, fab capacity and ecosystems [Inference].

Our models show the rule at work [Estimate] (`models/unit_economics.py`; `models/scenarios.py`):

- **Where a sale is possible:** owning a GPU it could have sold is worth −$5.9k (M3), −$1.2k (M4) and −$26.4k (M4c, where the host must break even) per GPU against the sale, at a 12% risk-adjusted rate.
- **Where a sale is not allowed:** ownership competes with zero and is worth +$27.6k to +$52.8k per GPU.
- **At company scale:** the base scenario loses $263B of value at 12%, but turns to +$101B if retained units serve only otherwise-unreachable demand.

Ownership pays where it *is* the bottleneck (access), not where it duplicates a sale.

### 10.4 Depreciation makes some ownership a treadmill

**A short-lived asset is a short annuity. To keep the stream, the owner must keep buying the asset again.**

**Table 10.3. How much of a perpetuity a finite stream is worth.**

| Stream | Discount rate | Annuity factor | Share of a perpetuity of the same payment | Capital recovery per year (% of cost) |
|---|---|---|---|---|
| GPU, 4 years | 9% | 3.24 | 29% | 30.9% |
| GPU, 5 years | 9% | 3.89 | **35%** | 25.7% |
| GPU, 5 years | 12% | 3.60 | 43% | 27.7% |
| GPU, 5 years, rent falling 18%/yr | 9% | 2.81 | 25% | — |
| Aircraft, 25 years | 6% | 12.78 | 77% | 7.8% |
| Working life, 40 years | 9% | 10.76 | 97% | 9.3% |

All rows [Estimate]. Annuity factor = (1 − (1+r)^−n) / r; share of perpetuity = factor × r; capital recovery = 1 / factor. The declining row discounts rents of 1, 0.82, 0.67, 0.55, 0.45.

1. **The "recurring" claim is short.** At 9%, a five-year stream is worth 35% of a level perpetuity, and about 25% once rents fall 18% a year as in our base [Estimate]. One GPU's recurring revenue is mostly a delayed sale.
2. **Staying in place costs capital.** Holding one GPU slot in service indefinitely means buying a new GPU every five years. At 9%, the present value of those purchases is about 2.86 times the first one, before any price change [Estimate]. A perpetual stream needs a constantly renewed fleet, which pays only while the owner's edge lasts.
3. **The treadmill speeds up with cadence.** Nvidia now ships a new architecture every year [Reported]. At a cadence-consistent 30% annual rental decline, M4 falls to −$22.4k per GPU against the sale; with a four-year life it is −$14.0k [Estimate]. Amazon cut a subset of server lives from six to five years in January 2025, citing AI's pace [Verified] ([Amazon FY2025 10-K](https://www.sec.gov/Archives/edgar/data/1018724/000101872426000004/amzn-20251231.htm)).

Even long-lived asset owners earn thin spreads. Air Lease owns each aircraft for about the first third of a 25-year life, and its composite cost of funds is 4.15% [Verified] ([Air Lease 10-K](https://www.sec.gov/Archives/edgar/data/1487712/000162828026007707/al-20251231.htm)). After overhead, its yield net of depreciation is about equal to that cost of funds. Its margin comes largely from gains when it sells aircraft, that is, from residual value [Inference]. A GPU owner must recover about 26% of cost a year against the lessor's 8%, leaving far less margin for error [Estimate].

### 10.5 Ownership converts income into a stream, and adds risk and capital

**Ownership raises cash collected. It does not raise value unless the owner has an edge.**

**Table 10.4. One Rubin GPU, sale vs ownership (market-consistent base, $k per GPU).**

| Measure | M1 sale | M4 own + revenue share |
|---|---|---|
| Revenue to Nvidia | 75.0 | 167.5 (five years) |
| Undiscounted net cash | 54.0 | 88.2 |
| NPV at 12% | 54.0 | 52.8 |
| Upfront cash committed by Nvidia | 0 (cash in at shipment) | 66.0 |

Source: `models/unit_economics.py`; `work/model_results_digest.md` [Estimate].

The stream is 2.2 times the revenue and 1.6 times the cash, yet worth slightly less [Estimate]. In a competitive capital market selling and leasing have the same value (Miller–Upton), so a stream beats a sale only through frictions [Reported]. With correlated uncertain inputs, owning beats selling in about 21% of Monte Carlo draws for M4, and in about 9% if the host must break even [Estimate].

The capital need grows with scale. In the base scenario, ownership lowers cumulative free cash flow by $183B over 2027–2032 and builds a fleet with a net book value of $332B by 2040. ROIC in 2040 is 155%, against 299% if Nvidia only sold [Speculative]. The conditional accelerated scenario needs a $2.8T fleet [Speculative].

Who should own depends on who funds most cheaply. With identical economics, including compliance cost and loss risk, the same rental asset is worth +$1.1k to an owner funded at 8.5%, −$2.0k at 10%, −$7.8k at 13% and −$14.6k at 17% [Estimate] (`data/funding_cost_comparison.csv`). Cheap capital is an edge; expensive capital turns ownership into a transfer to lenders. Ownership also concentrates counterparty risk: in FY2001, as revenue fell 26%, Lucent charged a $2.25B P&L provision for uncollectibles and customer financings (which also covers trade-receivable bad debt), and its reserve balance on drawn customer financing stood at $2.1B against $3.0B drawn [Verified] ([Lucent FY2001 10-K](https://www.sec.gov/Archives/edgar/data/1006240/000095011701501896/a31752.txt)).

### 10.6 Do technological economies increasingly reward ownership of productive infrastructure?

**They increasingly reward ownership of scarce capability, and they penalize ownership of reproducible, fast-obsoleting hardware financed at high cost.**

- **For the thesis:** rising markups, superstar firms and automation-driven wage shifts [Verified], and a record-low US labour share [Reported]. In AI-transition scenarios, compute capital claims output that labour once earned [Speculative].
- **Against a broad reading:** the gains are concentrated in rents, not spread across capital [Verified]. Part of the measured shift is depreciation [Reported]. GPU owners without a platform earn below their cost of capital today [Inference]. Modest estimates of AI's aggregate productivity gain (Acemoglu 2024, not re-verified here) would shrink the rent pool [Reported].

The test is not "own or sell" but "own what". Nvidia sells hardware where a sale is open and keeps title only where title buys access [Inference].

### 10.7 Practical principles

The following are our inferences from the evidence above, not empirical findings [Inference].

**For firms**

1. **Own the bottleneck; sell or rent the commodity.** Keep the non-reproducible layer (IP, ecosystem, supply, licences, customers); hold depreciating hardware only where it reinforces that layer.
2. **Own an asset only with a named edge:** cheaper risk-adjusted capital, better information on life and residuals, access others lack, or control over the price of the installed stock. Without one, take the sale price.
3. **Measure returns against the opportunity cost, not the cash cost.** Nvidia's $66k cash outlay flatters ownership; the $120k it gives up is the right base (Figure 18).
4. **Budget for the treadmill.** Plan the reinvestment needed to keep the stream; match funding and contract length to economic, not accounting, life.
5. **Keep leverage and customer concentration moderate.** Vendor financing imports the customer's credit risk.

**For individuals**

1. **Selling time is a long, capped and relatively safe annuity.** A 40-year earning life is worth 97% of a perpetuity at 9% [Estimate], but hours cap it.
2. **Owning a system beats selling time only when the system is scarce, owner-controlled and outlasts its depreciation.** An asset bought at a competitive price buys a fair return for risk, not freedom from work.
3. **Prefer hard-to-reproduce assets** (skills, intellectual property, distribution, relationships, data) to commodity equipment others can buy on the same terms.
4. **Count returns net of depreciation and capital cost, and expect to re-buy short-lived assets.**
5. **Size the risk.** A worker who loses a job keeps the skills. A leveraged owner of a single depreciating asset can lose the capital.

*Sources for this section: `work/ws-ownershipecon.md`, `work/verify-ownershipecon.md`, `work/model_results_digest.md`, `data/funding_cost_comparison.csv`, `data/claim_verification_ledger.csv` (OWNERSHIPECON-01 to -34).*
