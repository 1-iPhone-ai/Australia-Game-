# Workstream: Infrastructure ownership, leasing and revenue sharing

**Project:** Nvidia: From Selling Compute to Owning Compute (recurring revenue, infrastructure ownership, economic value capture)
**Research date:** 18 Dec 2026. Historical scope 2015 to present.
**Author role:** research agent, "ownership" workstream. Companion file: `work/ws-transcript.md` (verification of the 17 Dec 2026 broadcast claims). I avoid repeating that file and cross-reference it where useful.

**Evidence labels used throughout**
- `verified_fact`: a primary source (SEC filing, company release, filed exhibit) or at least two independent credible outlets.
- `reported`: a single credible outlet, or anonymous-source reporting (for example Bloomberg, WSJ or The Information relayed by aggregators).
- `inference`: my own analytical conclusion from facts.
- `speculation`: forward-looking or hypothetical.

**Access notes (they affect confidence).**
- Primary SEC documents were downloaded directly from `www.sec.gov/Archives` and text-searched: Nvidia 10-Ks FY2016–FY2026, 10-Qs Q1 FY2026 through Q3 FY2027, 8-Ks, and the Q3 FY27 CFO commentary. I also used CoreWeave's 8-Ks and 10-K/10-Q, Nscale's S-1 (18 Sep 2026), Anthropic's S-1 (26 Oct 2026) and SpaceX's Q3 2026 10-Q.
- WebFetch could not resolve most news hosts from this sandbox (nasdaq.com, datacenterdynamics.com, blogs.nvidia.com, storagereview.com, chipdispatch.com, technology.org and others). News items therefore rest on search-engine summaries of the articles, not on a full read.
- Bloomberg, WSJ and The Information pieces are paywalled. They are reconstructed from multiple syndications and labelled `reported`.

---

## 0. Executive summary

1. **Nvidia already sits in the capital stack of AI compute in at least six distinct ways.** Its own filings show this. I treat the overseas Vera Rubin rental plan as the next rung on that ladder, not a bolt from the blue. The ways are:
   - a lessee of compute from CSPs and neoclouds ($28B of "cloud service agreements" plus $32B of "neocloud cloud service agreements" at 25 Oct 2026);
   - a backstop buyer of unsold capacity (CoreWeave, $6.3B through Apr 2032);
   - a revenue-share participant (neocloud agreements: "if certain criteria are met, we will participate in a revenue share");
   - a guarantor of leases, power and GPU systems ($118.0B maximum gross exposure);
   - a residual-value guarantor ($105B SB Energy/OpenAI RVG; up to 25% under the $500B financing platform);
   - a data-centre lessee that intends to reassign leases to third parties ($74B of leases not yet commenced).

   All of this is `verified_fact` (10-Q Q3 FY27, filed 9 Dec 2026).
2. **What the 10 Dec 2026 plan changes is title.** Huang's prepared remarks to the House Intelligence Committee said Nvidia will **retain ownership, for their useful life, of systems it supplies to "regional cloud providers", starting with Vera Rubin**. Supply is conditional on inspections, Fleet Intelligence location and identity verification, end-user disclosure and Commerce licences (`verified_fact`: many outlets quoting the prepared remarks). Bloomberg (17 Dec) reported the commercial terms:
   - Nvidia takes roughly the first **$5/GPU-hour**;
   - the cloud keeps revenue up to roughly **$8**;
   - revenue above that is **shared**;
   - multi-year commitments on **"Vera Rubin 200"**;
   - Nvidia may rent idle capacity back;
   - Nvidia bears depreciation, maintenance and compliance monitoring;
   - Nvidia is also considering some US deployments.

   These terms are `reported` and preliminary. No Nvidia 8-K, press release or 10-Q note formalises the model as of 18 Dec 2026. The last Nvidia 8-K was filed on 9 Dec (`verified_fact`, EDGAR filing list).
3. **The operational model is "Nvidia owns, the regional cloud hosts and operates, and Nvidia polices".**
   - The cloud provides site, power, staff and customers.
   - Nvidia keeps title, so the cloud cannot resell. It also runs mandatory **Fleet Intelligence** identity and location checks (made mandatory for non-US neoclouds on 30 Nov 2026), carries out physical inspections and requires end-user disclosure.
   - This maps directly onto the BIS **remote-access rule effective 19 Nov 2026**. That rule requires licences for covered products in Brazil, Indonesia, Malaysia, Singapore and Thailand, and for data centres serving specified foreign entities.

   The pieces are `verified_fact` (10-Q, multiple outlets). How they combine is my `inference`.
4. **Nvidia already ran a revenue-share program and paused parts of it.** On 1 Jul 2026 an Nvidia blog co-authored by CFO Kress launched credit support plus revenue share for AI clouds. Sharon AI (~40k GB300) and Firmus (up to 170k GPUs, Batam, Indonesia) were the first partners. The 10-Q shows $36B of such commitments (Jul 2026), falling to $32B (Oct 2026). WSJ (27 Aug 2026) reported that Nvidia **paused** some of these deals over antitrust concerns and partner objections. The WSJ said the deals gave Nvidia **50% of revenue above a threshold**. The program and the commitments are `verified_fact`; the pause and the 50% are `reported`. Bloomberg (17 Dec) says the new ownership terms partly replace those paused arrangements (`reported`).
5. **Precedents for Nvidia as tenant and backstop buyer go back to 2023.**
   - DGX Cloud (launched March 2023, $36,999 per 8-GPU instance per month, hosted at OCI, Azure and Google) was funded by multi-year cloud service agreements. These grew from $2.23B (Jan 2023) to $10.9B (Jan 2025) and $26–30B (Oct 2025 to Apr 2026). All `verified_fact` from 10-Ks and 10-Qs.
   - DGX Cloud was then scaled back to internal use (The Information, ~Sep 2025, `reported`).
   - Specific leasebacks: CoreWeave $6.3B residual-capacity order (8-K, `verified_fact`); Nscale $1.2B MSA (S-1, `verified_fact`); Lambda ~$1.5B / 18,000 GPUs (The Information, `reported`).
6. **The thesis-relevant question, compliance device or strategic shift, has evidence on both sides. My reading is that it is a compliance-triggered extension of a pre-existing strategic drift** (`inference`).
   - *Compliance side:* timing (Megaspeed indictment on 8 Dec, Huang's hearing on 10 Dec, the 19 Nov remote-access rule); scope limited to "regional cloud providers" and non-US deployments; Huang framing it as anti-diversion; Nvidia's own admission that "many customers would push back".
   - *Strategic side:* two years of rising rent-back, revenue-share and guarantee commitments; the July 2026 revenue-share launch (pre-scandal) described by Nvidia as a "recurring, usage-linked earnings stream"; consideration of US deployments; the neocloud credit crunch that makes Nvidia's balance sheet the cheapest funding source.
7. **Accounting.** Nvidia's balance sheet is not yet that of a compute owner, but it is moving.
   - P&E net went from $466M (FY2016) to $10.4B (Jan 2026) and **$19.2B (Oct 2026)**.
   - Operating-lease ROU assets rose from $2.9B to $6.4B in 9 months. Weighted lease term lengthened from 8.8 to 11.1 years. The lease horizon now runs to FY2075.
   - The depreciation policy for "equipment, compute hardware and software" is 2–7 years, straight-line.
   - 9-month FY27 D&A was $3.38B against $183B net income.

   For scale: if Nvidia owned the StoneX-estimated ~$31B/yr of rental systems, that alone would roughly **triple** P&E within a year (`inference`). The new 2026 note disclosures are listed in §8.4.
8. **Implication for the thesis.** Retaining ownership turns a one-time gross margin into a senior, usage-linked annuity:
   - At $5/hr and 75–85% utilisation, each GPU yields ~$33–37k/yr to Nvidia. Over five years that is ~$164–186k undiscounted, or ~$125–149k PV at 8–10%. That is a multiple of plausible per-GPU sale value. The per-GPU price is not disclosed (`inference`).
   - In exchange Nvidia absorbs utilisation, obsolescence and residual-value risk, funds capex, and gives up upfront cash. Reported revenue growth would also slow (The Information estimated Q3 FY27 growth of ~65% instead of 103% under a 5-year rental convention; `reported`).

---

## 1. Master map: every known arrangement where Nvidia owns, leases, rents, guarantees or shares revenue

| # | Arrangement | Nvidia role | Counterparty | Dates | Size | Status (18 Dec 2026) | Label | Source |
|---|---|---|---|---|---|---|---|---|
| 1 | **Overseas Vera Rubin "end-to-end compliance" model** | **Owner/lessor** of systems; senior revenue claim (~first $5/GPU-hr); revenue share above ~$8 | "Regional cloud providers", non-US first; some US being considered | Policy 10 Dec 2026; terms reported 17 Dec 2026 | StoneX est. ~$31B/yr shifting to rental (~4.2% of FY28 revenue) | Policy stated; terms preliminary; not in any filing | Policy `verified_fact`; terms `reported`; sizing `reported` | [Tom's Hardware](https://www.tomshardware.com/tech-industry/big-tech/nvidia-to-tackle-chip-smuggling-by-leasing-advanced-ai-chips-to-regional-cloud-providers-rather-than-selling-them-end-to-end-compliance-business-model-means-nvidia-will-retain-ownership-of-chips-for-entire-useful-lifespan-starting-with-vera-rubin); [Yahoo](https://finance.yahoo.com/technology/article/nvidia-ceo-huang-lays-out-sweeping-export-controls-in-statement-to-house-intelligence-committee-191504873.html); [TipRanks/TheFly (Bloomberg)](https://www.tipranks.com/news/the-fly/nvidia-proposes-revenue-share-model-to-cloud-providers-bloomberg-says-thefly-news); [longbridge](https://longbridge.com/en/news/309106498); [Stocktwits (StoneX)](https://stocktwits.com/news-articles/markets/equity/nvidia-faces-31-b-revenue-shift-under-vera-rubin-rental-plan-stone-x-says-as-it-cuts-price-target/cN58XY6R9yF) |
| 2 | **DGX Cloud** | **Lessee** of CSP capacity; reseller to enterprises (2023–25); now mainly internal R&D | Oracle OCI (first), Microsoft Azure, Google Cloud, AWS | Launched 21 Mar 2023 | $36,999 per 8-GPU instance per month at launch | Scaled back to internal use (~2025) | Launch `verified_fact`; step-back `reported` | [Nvidia newsroom](https://nvidianews.nvidia.com/news/nvidia-launches-dgx-cloud-giving-every-enterprise-instant-access-to-ai-supercomputer-from-a-browser); [Tom's Hardware](https://www.tomshardware.com/tech-industry/nvidia-steps-back-from-dgx-cloud) |
| 3 | **Multi-year cloud service agreements (own R&D and DGX Cloud)** | **Lessee** | CSPs and neoclouds (not named) | Since 2H FY2023 | $2.23B (Jan 2023) to $27B (Jan 2026) to **$28B (Oct 2026)** | Ongoing | `verified_fact` | 10-K/10-Q series (§3) |
| 4 | **CoreWeave residual unsold capacity order** | **Backstop buyer** of unsold capacity | CoreWeave | Order form 9 Sep 2025, under MSA of 10 Apr 2023; runs to 13 Apr 2032 | Initial value **$6.3B** | In force (no termination disclosed) | `verified_fact` | [CoreWeave 8-K 15 Sep 2025](https://www.sec.gov/Archives/edgar/data/1769628/000176962825000047/0001769628-25-000047-index.htm) |
| 5 | **Lambda leaseback** | **Lessee** of ~18,000 GPUs (its own chips) | Lambda | Reported Sep 2025; 4 years | ~$1.5B ($1.3B for 10k GPUs + $200M for 8k) | Funded in Aug 2026 by a Lambda $917M/$926M term loan | `reported` | [RCR Wireless](https://rcrwireless.com/20250908/ai-infrastructure/nvidia-lambda); [TNW](https://thenextweb.com/news/lambda-917-million-gpu-leveraged-loan-nvidia-morgan-stanley); [Latham](https://www.lw.com/en/news/2026/08/latham-advises-on-lambda-senior-secured-term-loan-b-facility) |
| 6 | **Nscale reserved capacity MSA** | **Lessee** | Nscale (Iceland, UK, Norway) | Jul 2025; terms 12–48 months | **$1.2B** | In force | `verified_fact` | [Nscale S-1, 18 Sep 2026](https://www.sec.gov/Archives/edgar/data/2110365/000119312526395475/ck0002110365-20260918.htm) |
| 7 | **AI cloud / neocloud revenue-share and credit-support program** | Buys back capacity (cloud service agreements); **revenue share** "if certain criteria are met"; credit support | Sharon AI (~40k GB300, Australia), Firmus (up to 170k GPUs, Batam), others | Blog 1 Jul 2026; ~6-year terms | **$36B (Jul 2026), $32B (Oct 2026)**; "substantial majority" not yet effective | Some deals paused (WSJ 27 Aug 2026) | Commitments `verified_fact`; pause and 50% split `reported` | 10-Q Q2/Q3 FY27; [TNW (WSJ)](https://thenextweb.com/news/nvidia-pauses-ai-cloud-revenue-sharing-deals); [US News/Reuters](https://money.usnews.com/investing/news/articles/2026-08-27/nvidia-pauses-revenue-sharing-deals-with-ai-cloud-companies-wsj-reports) |
| 8 | **Land, power and shell (LPS) guarantees for neoclouds** | **Guarantor** of data-centre leases; receives warrants | Early-stage neoclouds, incl. Nscale (Ward County, TX: up to $860.3M, first 5 years) | FY2026 onward | **$3.5B** max; $712M partner escrow; 5–7-year terms | In force; no payments to date | `verified_fact` | FY26 10-K; 10-Q Q3 FY27; Nscale S-1 |
| 9 | **SB Energy / OpenAI PORTS-Pike residual value guaranties** | **Residual-value guarantor** to landlord; site exclusively hosts Nvidia | SB Energy (lessor), OpenAI affiliate (tenant) | 17 Aug 2026; first phase FY2029; 20-year leases | **$105B** cap for 4.25 GW; option on ~3.8 GW more | Signed; effective as leases commence | `verified_fact` | [8-K 17 Aug 2026](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000069/0001045810-26-000069-index.htm); [Form of RVG, Ex. 10.1](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000075/nvda2027q2ex101.htm) |
| 10 | **Power and systems credit-support guarantees** | **Guarantor** to two SPVs (VIEs) that build power or **acquire GPU systems leased to a third party** (5–20 years). Nvidia may assume the lease, ESA or **the GPU systems** on default. | Unnamed SPVs and lessee | Q3 FY27 (Aug–Oct 2026) | **$9.5B** max | In force | `verified_fact` (counterparty unnamed) | 10-Q Q3 FY27 |
| 11 | **xAI / Valor Compute Infrastructure SPV** | **Equity investor** (~$2B, later reported $1.9B) in SPV that buys Nvidia GPUs and leases them to xAI (5-year triple-net) | Valor; Apollo and Diameter (debt); xAI, now SpaceXAI | Oct 2025 onward | ~$20B package ($7.5B equity + $12.5B debt, reported); SpaceX books **$12.9B** debt for three Valor failed sale-leasebacks | Executed; SPV leases on SpaceX books | Structure `reported`; SpaceX debt `verified_fact` (Nvidia not named in SpaceX 10-Q) | [Tom's Hardware](https://tomshardware.com/pc-components/gpus/nvidia-backs-20-billion-xai-chip-deal); [SpaceX 10-Q Q3 2026](https://www.sec.gov/Archives/edgar/data/1181412/000162828026066880/spcx-20260930.htm) |
| 12 | **OpenAI 10 GW LOI (up to $100B)** | Planned equity investor; reported talks on OpenAI **leasing** Nvidia GPUs via a borrowing entity | OpenAI | LOI 22 Sep 2025 | Up to $100B, not finalised; replaced by **$30B equity** (Feb/Mar 2026) plus the $105B RVG (row 9) | LOI lapsed in substance ("probably not in the cards", Huang, Mar 2026) | LOI `verified_fact`; lease talks `reported`; $30B `verified_fact` (≥2 outlets) | [Nvidia newsroom](https://nvidianews.nvidia.com/news/openai-and-nvidia-announce-strategic-partnership-to-deploy-10gw-of-nvidia-systems); [Tom's Hardware](https://www.tomshardware.com/openai-may-lease-nvidia-gpus-instead-of-buying-them); [PC Gamer](https://www.pcgamer.com/software/ai/nvidias-jensen-huang-i-think-the-opportunity-to-invest-usd100-billion-in-openai-is-probably-not-in-the-cards) |
| 13 | **Anthropic $17B chip debt package** | ~**25% backstop** via support for the chips' future value (RVG-type) | Anthropic; Goldman, Apollo, Blackstone | Talks reported 16–17 Dec 2026 | $17B (~$4.25B implied Nvidia support) | Early talks; first deal under the $500B platform | `reported` | [Bloomberg](https://www.bloomberg.com/news/articles/2026-12-16/goldman-apollo-weigh-17-billion-chip-debt-deal-for-anthropic); Semafor 17 Dec (via `ws-transcript.md`) |
| 14 | **Nueces County, TX (Lambda for Anthropic)** | **Lessee of the data-centre building**, reportedly ~15 years, ~$20B; Lambda deploys GPUs and sells compute to Anthropic | Hut 8 (builder/landlord), Lambda, Anthropic | Aug 2026 | Anthropic–Lambda Aug 2026 agreement ~$34.9B (S-1) | Building under construction | Lease `reported`; Anthropic contract `verified_fact` | [Capacity](https://capacityglobal.com/news/nvidia-becomes-landlord-in-anthropics-175bn-compute-spree/); [Forbes](https://www.forbes.com/sites/jonmarkman/2026/09/01/anthropic-books-35-billion-to-nvidia-backed-lambda-for-cloud-capacity/); Anthropic S-1 |
| 15 | **Data centre leases not commenced** (incl. "for third party") | **Lessee**; "we may assign some of these leases to third parties" | Unnamed landlords | Commence Q4 FY27 to FY2033; terms up to 20 years | $20B "for third party" (Jul 2026); combined **$74B** (Oct 2026) | Not commenced | `verified_fact` | 10-Q Q2 and Q3 FY27 |
| 16 | **Nscale West Virginia credit support** | Potential **residual-value guarantee** / co-signer on construction debt | Nscale (460 MW building for Anthropic) | Talks reported 29–30 Oct 2026 | Undisclosed; Anthropic contract ~$45B | Unsigned; Nscale IPO delayed to 2027 | `reported` | [TechCrunch](https://techcrunch.com/2026/10/30/nvidia-weighs-playing-the-cosigner-for-nscales-ai-data-center-in-west-virginia); [investinglive](https://investinglive.com/stock-market-update/nvidia-in-talks-to-guarantee-nscale-debt-tied-to-45-billion-anthropic-compute-deal/) |
| 17 | **$500B compute financing platforms** | Optional **residual-value support up to 25%** per project (Huang: up to $125B) | Apollo, BlackRock, Blackstone, Brookfield, Goldman Sachs, KKR (MOUs) | Aug 2026 | >$500B third-party capital target | MOUs only; first deal is Anthropic (row 13) | MOUs `verified_fact` (10-Q); 25%/$125B `reported` | 10-Q Q3 FY27; [Fortune](https://fortune.com/2026/08/11/nvidia-500-billion-ai-financing/); [Axios](https://axios.com/2026/08/11/nvidia-chip-securitization-wall-street) |
| 18 | **Equity-method stakes in "infrastructure financiers"** | Equity in vehicles that finance AI infrastructure (VIEs) | Unnamed | FY2027 | $3.9B carrying value; **$4.7B max loss exposure** | In force | `verified_fact` | 10-Q Q3 FY27, Note 6 |
| 19 | **Extended payment terms** | Vendor credit | Investment-grade customers | 2026 | 90 days to 1 year | In force | `verified_fact` | 10-Q Q3 FY27, Note 7 |
| 20 | **DGX Cloud Lepton** | Marketplace and router; **not** an owner or lessee of the routed capacity | CoreWeave, Crusoe, Firmus, Foxconn, GMI, Lambda, Nebius, Nscale, SoftBank, Yotta; later AWS and Azure | Announced 19 May 2025 | n/a | Live | `verified_fact` | [Nvidia newsroom](https://nvidianews.nvidia.com/news/nvidia-announces-dgx-cloud-lepton-to-connect-developers-to-nvidias-global-compute-ecosystem) |

**Not in this map but adjacent.** Nvidia's 2026 equity stakes in customers:
- CoreWeave: $2B at $87.20/share, Jan 2026 ([CoreWeave 8-K Ex.99.1](https://www.sec.gov/Archives/edgar/data/1769628/000176962826000044/ex991pressrelease_final.htm));
- Nscale: $400M Series B, $300M SAFE + $477.4M Series C, and a $1.0B "NVIDIA Sale" at IPO (Nscale S-1);
- Anthropic: up to $10B (Nov 2025);
- OpenAI: $30B (2026);
- SB Energy: $1.5B (8-K 17 Aug 2026).

All `verified_fact`. These are vendor-financing adjacent but are not ownership of compute.

---

## 2. Timeline 2015–2026 (ownership, leasing and credit-support milestones)

| Date | Event | Label | Source |
|---|---|---|---|
| FY2016 (Jan 2016) | Nvidia P&E net **$466M**; no compute-leasing activity disclosed | `verified_fact` | FY2016 10-K |
| 2H FY2023 (Aug 2022–Jan 2023) | Nvidia "entered into multi-year cloud service agreements" to support DGX Cloud and R&D; **$2.23B** at 29 Jan 2023 | `verified_fact` | [FY2023 10-K](https://www.sec.gov/Archives/edgar/data/1045810/000104581023000017/nvda-20230129.htm) |
| 21 Mar 2023 | DGX Cloud launched on OCI; Azure and Google to follow; $36,999 per instance per month | `verified_fact` | [Nvidia newsroom](https://nvidianews.nvidia.com/news/nvidia-launches-dgx-cloud-giving-every-enterprise-instant-access-to-ai-supercomputer-from-a-browser) |
| 10 Apr 2023 | Nvidia–CoreWeave Master Services Agreement (Nvidia as CoreWeave customer) | `verified_fact` | CoreWeave 8-K 15 Sep 2025 |
| 28 Jan 2024 | Cloud service agreements **$3.5B** (within $4.6B other non-inventory obligations) | `verified_fact` | [FY2024 10-K](https://www.sec.gov/Archives/edgar/data/1045810/000104581024000029/nvda-20240128.htm) |
| 26 Jan 2025 | Cloud service agreements **$10.9B**, "to support R&D … as well as our DGX Cloud offerings" | `verified_fact` | [FY2025 10-K](https://www.sec.gov/Archives/edgar/data/1045810/000104581025000023/nvda-20250126.htm) |
| 19 May 2025 | DGX Cloud Lepton marketplace announced | `verified_fact` | Nvidia newsroom |
| Jul 2025 | Nvidia–Nscale MSA: $1.2B reserved GPU capacity, 12–48 months | `verified_fact` | Nscale S-1 |
| 14 Jul 2025 | Malaysia requires Strategic Trade Permits for export/transit of US-origin AI chips | `verified_fact` | [MITI statement](https://www.miti.gov.my/miti/resources/Media%20Release/[FINAL]%5FMITI%5FPress%5FStmt%5FMalaysia%5FRegulates%5FTrade%5Fof%5FUS%5FAI%5FChips%5F2025-07-14.pdf); [The Star](https://www.thestar.com.my/news/nation/2025/07/14/malaysia-tightens-export-controls-on-us-origin-ai-chips) |
| Q2 FY26 (Jul 2025) | 10-Q stops attributing cloud commitments to DGX Cloud; The Information reports DGX Cloud scaled back (~$13B committed to rent back GPUs from AWS/Google etc.) | Disclosure change `verified_fact`; $13B `reported` | [Tom's Hardware](https://www.tomshardware.com/tech-industry/nvidia-steps-back-from-dgx-cloud); [DCD](https://www.datacenterdynamics.com/en/news/nvidia-pulls-back-on-its-own-cloud-platform-report/) |
| Sep 2025 | Lambda leaseback ~$1.5B / 18k GPUs (The Information) | `reported` | [RCR Wireless](https://rcrwireless.com/20250908/ai-infrastructure/nvidia-lambda) |
| 9 Sep 2025 | CoreWeave order form: Nvidia obligated to buy **residual unsold capacity** through 13 Apr 2032; initial value **$6.3B** | `verified_fact` | CoreWeave 8-K |
| 22 Sep 2025 | OpenAI–Nvidia LOI: ≥10 GW, Nvidia to invest up to $100B progressively | `verified_fact` | Nvidia newsroom |
| ~25 Sep 2025 | The Information: OpenAI in talks to **lease** Nvidia GPUs over 5 years via an entity borrowing against the chips | `reported` | [Tom's Hardware](https://www.tomshardware.com/openai-may-lease-nvidia-gpus-instead-of-buying-them) |
| Oct 2025 | xAI ~$20B SPV (Valor): Nvidia up to ~$2B equity; GPUs leased to xAI for 5 years | `reported` | [Tom's Hardware](https://tomshardware.com/pc-components/gpus/nvidia-backs-20-billion-xai-chip-deal) |
| 14 Oct 2025 | Nvidia guarantees Nscale Ward County, TX lease up to **$860.3M** (first 5 years) for warrants; Nscale escrows $470M | `verified_fact` | Nscale S-1 |
| 26 Oct 2025 | Cloud service agreements **$26B** ($1B/$6B/$6B/$5B/$4B/$4B by FY) | `verified_fact` | [Q3 FY26 10-Q](https://www.sec.gov/Archives/edgar/data/1045810/000104581025000230/nvda-20251026.htm) |
| 18 Nov 2025 | Nvidia to invest up to $10B in Anthropic; Anthropic to use up to 1 GW of Grace Blackwell/Vera Rubin | `verified_fact` | [Microsoft blog](https://blogs.microsoft.com/blog/2025/11/18/microsoft-nvidia-and-anthropic-announce-strategic-partnerships/) |
| Nov 2025 | Commerce authorises G42 (UAE) and Humain (KSA) up to 35k GB300-equivalents each, with security and reporting conditions | `reported` (≥2 secondary) | [Middle East AI News](https://www.middleeastainews.com/p/us-approves-up-to-70000-advanced) |
| Dec 2025 | Nvidia previews opt-in fleet-management software able to infer GPU location (latency-based, confidential computing; "no kill switch") | `verified_fact` | [The Register](https://www.theregister.com/2025/12/10/nvidia_chip_tracking/); [Tom's Hardware](https://www.tomshardware.com/pc-components/gpus/nvidia-details-new-software-that-enables-location-tracking-for-ai-gpus-opt-in-remote-data-center-gpu-fleet-management-includes-power-usage-and-thermal-monitoring) |
| Dec 2025 | US allows H200 to approved China buyers with a 25% government take; chips routed through US inspection | `verified_fact` | [TechCrunch](https://techcrunch.com/2025/12/08/department-of-commerce-may-approve-nvidia-h200-chip-exports-to-china); 10-Q Q3 FY27 |
| 25 Jan 2026 | Cloud service agreements **$27B**; **$3.5B LPS guarantees** to early-stage companies "in exchange for warrants"; FY26 10-K states it is "finalizing" the OpenAI agreement | `verified_fact` | [FY2026 10-K](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000021/nvda-20260125.htm) |
| 26 Jan 2026 | Nvidia invests $2B in CoreWeave; "leverage NVIDIA's financial strength to accelerate CoreWeave's procurement of land, power and shell" | `verified_fact` | [CoreWeave Ex.99.1](https://www.sec.gov/Archives/edgar/data/1769628/000176962826000044/ex991pressrelease_final.htm) |
| Feb–Mar 2026 | Nvidia commits $30B to the OpenAI round; Huang: $100B "probably not in the cards" | `verified_fact` (≥2 outlets) | [PC Gamer](https://www.pcgamer.com/software/ai/nvidias-jensen-huang-i-think-the-opportunity-to-invest-usd100-billion-in-openai-is-probably-not-in-the-cards); [Tom's Hardware](https://www.tomshardware.com/tech-industry/artificial-intelligence/openai-raises-110-billion-in-largest-ever-private-tech-funding-round) |
| 26 Apr 2026 | Cloud service agreements **$30B** | `verified_fact` | [Q1 FY27 10-Q](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000052/nvda-20260426.htm) |
| 1 Jul 2026 | Nvidia blog (Kress co-author) launches **credit support + revenue share** for AI clouds; Sharon AI and Firmus named | `verified_fact` (Nvidia blog + trade press) | [Nvidia blog](https://blogs.nvidia.com/blog/nvidia-unlocks-ai-compute-at-scale/); [HotHardware](https://hothardware.com/news/nvidia-new-gpu-revenue-sharing-model) |
| 10 Jul 2026 | UAE moved to Country Group A:5; approved recipients (G42/Core42) can receive advanced computing items licence-free | `reported` (≥2 secondary) | [TechTimes](https://www.techtimes.com/articles/320682/20260716/uae-gets-license-free-nvidia-ai-chips-congress-probes-trump-crypto-conflict.htm) |
| 26 Jul 2026 | 10-Q introduces "**AI cloud agreements**" ($36B, ~6-year, revenue share) and "**data center leases not commenced for third party**" ($20B, ~15-year, "expect to reassign … to third parties") | `verified_fact` | [Q2 FY27 10-Q](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000075/nvda-20260726.htm) |
| Aug 2026 | MOUs with six capital providers for >$500B financing platforms; optional residual-value support | `verified_fact` (10-Q) | 10-Q Q3 FY27 |
| Aug 2026 | Anthropic signs Lambda (~$34.9B) and Nscale (~$44.6B) GPU-services agreements; Nvidia reportedly holds the Nueces County building lease | Contracts `verified_fact`; lease `reported` | Anthropic S-1; [Capacity](https://capacityglobal.com/news/nvidia-becomes-landlord-in-anthropics-175bn-compute-spree/) |
| 17 Aug 2026 | SB Energy/OpenAI **residual value guaranties**, $105B cap, 4.25 GW | `verified_fact` | 8-K |
| 27 Aug 2026 | WSJ: Nvidia **pauses** some revenue-sharing deals (antitrust worries; clouds object to Nvidia influence over customer selection) | `reported` | [US News/Reuters](https://money.usnews.com/investing/news/articles/2026-08-27/nvidia-pauses-revenue-sharing-deals-with-ai-cloud-companies-wsj-reports) |
| 29–30 Oct 2026 | The Information: Nvidia in talks to back Nscale's West Virginia construction debt; total exposure to neoclouds >$170B | `reported` | [TechCrunch](https://techcrunch.com/2026/10/30/nvidia-weighs-playing-the-cosigner-for-nscales-ai-data-center-in-west-virginia); [TNW](https://thenextweb.com/news/nvidia-170bn-neoclouds-firmus) |
| Nov 2026 | Nvidia stops shipping H200 to China | `verified_fact` | 10-Q Q3 FY27 |
| 19 Nov 2026 | **BIS remote-access controls** effective; AI Diffusion IFR rescinded | `verified_fact` | 10-Q Q3 FY27 |
| 30 Nov 2026 | Nvidia makes **Fleet Intelligence** identity/location verification **mandatory for non-US neoclouds** (for BIS audits) | `verified_fact` (≥2 outlets, same announcement) | [TechPowerUp](https://www.techpowerup.com/355350/nvidia-makes-gpu-location-checks-mandatory-for-non-us-ai-cloud-providers); [Guru3D](https://www.guru3d.com/story/nvidia-makes-gpu-location-verification-mandatory-for-overseas-ai-cloud-providers) |
| 8–9 Dec 2026 | DOJ indicts three men over an alleged ~$2.5B diversion of Nvidia-equipped servers to China via Megaspeed (Singapore) | `verified_fact` (≥2 outlets) | [Washington Times](https://www.washingtontimes.com/news/2026/dec/8/doj-says-chinese-executive-diverted-nvidia-chips-china-megaspeed/); [PBS](https://www.pbs.org/newshour/nation/chinese-ceo-working-on-behalf-of-megaspeed-diverted-nvidia-ai-chips-to-china-u-s-indictment-alleges) |
| 9 Dec 2026 | Q3 FY27 10-Q filed late: $118.0B guarantees; $32B neocloud; $28B cloud services; $74B DC leases; new "credit derivative" and VIE policies; material weaknesses | `verified_fact` | [Q3 FY27 10-Q](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000101/nvda-20261025.htm) |
| 10 Dec 2026 | Huang's prepared statement: **retain ownership** of systems to regional clouds, starting with Vera Rubin | `verified_fact` | see §4.1 |
| 10–11 Dec 2026 | House fails to advance the NDAA (197–224) carrying the Chip Security Act, MATCH Act and AI Overwatch Act; Remote Access Security Act passed the House but not the Senate | `reported` (≥2) | [CNBC](https://www.cnbc.com/2026/12/10/congress-tries-to-squeeze-chip-export-controls-through-year-end-logjam.html); [TechTimes](https://www.techtimes.com/articles/332349/20261208/chip-export-controls-vance-urges-congress-act-bill-renting-nvidia-chips-abroad-not-cleared.htm) |
| 16–17 Dec 2026 | Anthropic $17B chip debt talks with ~25% Nvidia value support; Bloomberg rental terms; Lutnick says a location-verification rule is coming "within weeks" | `reported` | §6; [WHTC](https://whtc.com/2026/12/17/lutnick-says-chip-tracking-requirement-in-the-works/) |

---

## 3. "Cloud service agreements": Nvidia's commitments to rent compute, by period

### 3.1 Totals over time (all `verified_fact`, Nvidia 10-K/10-Q)

| Balance date | Nvidia's own multi-year cloud service agreements | AI-cloud / neocloud cloud service agreements (separate line) | Stated purpose | Source |
|---|---|---|---|---|
| 29 Jan 2023 (FY23) | **$2.23B** (of $3.14B other non-inventory obligations) | — | DGX Cloud + R&D | FY23 10-K |
| 28 Jan 2024 (FY24) | **$3.5B** (of $4.6B) | — | "primarily to support our research and development" | FY24 10-K |
| 26 Jan 2025 (FY25) | **$10.9B** (of $14.3B) | — | "R&D … as well as our DGX Cloud offerings" | FY25 10-K |
| 27 Apr 2025 (Q1 FY26) | **$10.6B** (of $13.7B) | — | R&D + DGX Cloud | [Q1 FY26 10-Q](https://www.sec.gov/Archives/edgar/data/1045810/000104581025000116/nvda-20250427.htm) |
| 27 Jul 2025 (Q2 FY26) | not separately quantified | — | DGX Cloud no longer cited | [Q2 FY26 10-Q](https://www.sec.gov/Archives/edgar/data/1045810/000104581025000209/nvda-20250727.htm) |
| 26 Oct 2025 (Q3 FY26) | **$26B** | — | R&D and DGX Cloud; "capacity may be reduced, terminated or sold to others by the CSPs" | Q3 FY26 10-Q |
| 25 Jan 2026 (FY26) | **$27B** | — | "to support our research and development efforts" (DGX Cloud dropped) | FY26 10-K |
| 26 Apr 2026 (Q1 FY27) | **$30B** | — | primarily R&D | Q1 FY27 10-Q |
| 26 Jul 2026 (Q2 FY27) | **$29B** | **$36B** "AI cloud agreements" (~6-year; revenue share) | Own: open models (Nemotron, Cosmos, GR00T), AV software. AI cloud: capacity buy-back | Q2 FY27 10-Q |
| 25 Oct 2026 (Q3 FY27) | **$28B** | **$32B** "neocloud cloud service agreements" (renamed; contingent on neocloud financing; "substantial majority … not yet taken effect") | same | Q3 FY27 10-Q |

**Growth:** own cloud commitments rose ~12.6× from Jan 2023 to Oct 2026. Including the neocloud line, total rent-back commitments are **$60B** at Oct 2026 (`inference`, arithmetic).

### 3.2 Maturity profile (billions; `verified_fact`)

| As of | Rem. FY | FY+1 | FY+2 | FY+3 | FY+4 | Thereafter | Total |
|---|---|---|---|---|---|---|---|
| 26 Oct 2025 (own) | 1 (Q4 FY26) | 6 (FY27) | 6 (FY28) | 5 (FY29) | 4 (FY30) | 4 (FY31+) | 26 |
| 25 Jan 2026 (own) | — | 7 (FY27) | 6 (FY28) | 5 (FY29) | 5 (FY30) | 2 (FY31) + 2 (FY32+) | 27 |
| 26 Apr 2026 (own) | 6 (rem. FY27) | 7 | 7 | 5 | 3 | 2 | 30 |
| 26 Jul 2026 (own) | 3 | 8 | 7 | 6 | 4 | 1 | 29 |
| 26 Jul 2026 (AI cloud) | — | 6 | 8 | 7 | 6 | 9 | 36 |
| 25 Oct 2026 (own) | 2 | 7 | 7 | 6 | 4 | 2 | 28 |
| 25 Oct 2026 (neocloud) | — | 6 | 7 | 6 | 5 | 8 | 32 |

### 3.3 Key contract language (verbatim from 10-Q Q3 FY27, `verified_fact`)

- Neocloud agreements: *"neoclouds procure our data center infrastructure products, and we commit to cloud service agreements, under which the neoclouds can unilaterally stop providing capacity to us and sell it to third-party customers at more advantageous rates. Our commitments take effect only if the neoclouds secure financing … and the related compute capacity is deployed, made operational, and accepted by us … If certain criteria are met, we will participate in a revenue share generated by the neoclouds from third-party customers."*
- CFO commentary (17 Nov 2026): *"Under these agreements, we will earn revenue on the upfront sale of our infrastructure and if certain criteria are met, we will participate in revenue share"*. Also: *"Neoclouds and frontier labs … are growing faster than their balance sheets and long-term credit profiles can support."* ([CFO commentary](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000088/q3fy27cfocommentary.htm))

**Interpretation** (`inference`): the neocloud model is economically a **sale plus put option plus revenue participation**. Nvidia books the upfront hardware sale. It then gives the neocloud a "floor" (Nvidia will rent the capacity), which the neocloud can walk away from whenever the market pays more. Nvidia keeps an upside share. The cloud's lenders underwrite against Nvidia's rent commitment. The Dec 2026 Vera Rubin model *inverts title*: Nvidia no longer books the upfront sale, keeps the asset, and takes a **senior** first-dollar claim rather than a residual share.

**Mapping of specific deals to lines** (`inference`, not disclosed): the CoreWeave $6.3B, Nscale $1.2B and Lambda ~$1.5B leasebacks (all 2025) coincide with the jump from $10.6B (Apr 2025) to $26B (Oct 2025) in the "own" line. The $36B AI-cloud line first appears after the 1 Jul 2026 program launch (Sharon AI, Firmus). Nvidia does not allocate amounts by counterparty.

---

## 4. The December 2026 overseas Vera Rubin ownership / rental-revenue-share plan

### 4.1 What was said, by whom, when

| Item | Detail | Label | Source |
|---|---|---|---|
| Primary statement | Huang's **prepared written statement** for the closed House (Permanent Select) Intelligence Committee hearing, **10 Dec 2026**. Nvidia will supply complete systems to *regional cloud providers* and **retain ownership for the systems' useful life**, starting with **Vera Rubin**. The Vera Rubin generation will be offered to regional cloud providers **only under this framework**, "effective immediately and in coordination with the U.S. government". | `verified_fact` (multiple outlets quoting the statement); committee published no transcript or readout | [Tom's Hardware](https://www.tomshardware.com/tech-industry/big-tech/nvidia-to-tackle-chip-smuggling-by-leasing-advanced-ai-chips-to-regional-cloud-providers-rather-than-selling-them-end-to-end-compliance-business-model-means-nvidia-will-retain-ownership-of-chips-for-entire-useful-lifespan-starting-with-vera-rubin); [Yahoo](https://finance.yahoo.com/technology/article/nvidia-ceo-huang-lays-out-sweeping-export-controls-in-statement-to-house-intelligence-committee-191504873.html); [IBTimes](https://www.ibtimes.com/nvidia-ai-systems-chip-diversion-china-3810765); [piqmarkets](https://piqmarkets.com/story/nvidia-to-rent-vera-rubin-chips-abroad-retain-ownership-huang-says) |
| Rationale | Anti-diversion: "a cloud provider cannot resell systems it does not own". Huang said that had these rules applied, Nvidia could have verified the location and users of the Megaspeed systems. | `verified_fact` / `reported` | as above; [Inquisitr](https://www.inquisitr.com/jensen-huang-nvidia-ownership-megaspeed/) |
| Compliance package | Periodic **physical inspections**; **Fleet Intelligence** software to verify GPU **identity and location**; regional clouds must **disclose end users** and obtain **Commerce licences** before granting remote access; a new corporate-intelligence function led by ex-intelligence-community staff shares findings with the USG | `verified_fact` (≥2 outlets) | as above; [CNBC 3 Dec](https://www.cnbc.com/2026/12/03/jensen-huang-nvidia-congress-testimony.html) |
| Commercial terms | **Bloomberg, 17 Dec 2026** (bylines per TheFly: Brody Ford, Mackenzie Hawkins, Ed Ludlow): see §4.2 | `reported` | [TipRanks/TheFly](https://www.tipranks.com/news/the-fly/nvidia-proposes-revenue-share-model-to-cloud-providers-bloomberg-says-thefly-news); [longbridge](https://longbridge.com/en/news/309106498); [cryptobriefing](https://cryptobriefing.com/nvidia-revenue-sharing-cloud-providers/); [Investing.com](https://ng.investing.com/news/stock-market-news/nvidia-mulls-revsharing-for-nonus-data-centers-to-avoid-chip-diversions-2866871); [tokenpost](https://www.tokenpost.com/news/technology/77826) |
| Formal disclosure | **None.** No 8-K after 9 Dec 2026 (EDGAR 8-K list checked 18 Dec). The Q3 FY27 10-Q (filed 9 Dec, before the hearing) does not mention it. | `verified_fact` (absence) | [EDGAR filing index](https://www.sec.gov/cgi-bin/browse-edgar?action=getcompany&CIK=0001045810&type=8-K) |

### 4.2 Reported commercial terms (Bloomberg 17 Dec; preliminary, "subject to change")

| Term | Reported | Label |
|---|---|---|
| Title | Nvidia keeps ownership of data-centre servers **outside the US** | `reported` (consistent with the 10 Dec policy, `verified_fact`) |
| Product | **Vera Rubin 200** systems | `reported` |
| Geography | Mainly non-US; **also being considered for some US deployments** | `reported` |
| Waterfall | Nvidia takes roughly the **first $5 per GPU-hour** of rental revenue; the cloud keeps revenue **from $5 to about $8**; revenue **above $8 is shared** (split undisclosed) | `reported` |
| Tenor | **Multi-year commitments** sought; length not disclosed | `reported` |
| Idle capacity | Nvidia may reserve the right to **rent capacity from the provider when servers are idle** | `reported` |
| Costs | Nvidia responsible for **depreciation, maintenance and compliance monitoring** | `reported` |
| Relationship to earlier deals | Nvidia "has paused or adjusted some of the earlier revenue-sharing agreements over concerns that partners were relying too heavily on the company and that the arrangements could draw regulatory scrutiny" | `reported` |
| Customer reaction | "Many customers will push back against renting and want ownership" (quoted as Huang in some outlets and as analyst Dan Ives in others; attribution inconsistent) | `reported` |
| Hyperscalers | Several outlets (citing the FT) say US hyperscalers (Amazon, Google, Meta, Microsoft) **continue to buy outright**; Nvidia has **not defined "regional cloud provider"** | `reported`, inconsistent |

### 4.3 How it would work operationally (pieces `verified_fact`; assembly `inference`)

```
           Nvidia (title-holder / lessor)
   - owns VR200 racks for useful life; capitalises and depreciates them
   - Fleet Intelligence: GPU identity + location attestation (mandatory for non-US neoclouds since 30 Nov 2026)
   - periodic physical inspections; corporate-intelligence team; reports to USG
   - senior claim on ~first $5/GPU-hr; share above ~$8; may rent idle capacity back
                     |  (lease / hosting & revenue-share contract, multi-year)
                     v
     Regional cloud provider (host / operator / seller)
   - supplies land, power, shell, cooling, staff, network (its capex and opex)
   - sells GPU-hours to end customers; keeps $5-8/hr band; shares above $8
   - must disclose end users; must hold BIS authorisation before granting
     remote access to specified foreign entities (rule effective 19 Nov 2026)
   - cannot resell or relocate hardware (no title)
                     |
                     v
          End users (AI natives, enterprises, sovereigns)
```

- **Who hosts and operates:** the regional cloud. Nothing reported suggests Nvidia staffs these sites (`inference` from the cost allocation: facilities, power and staff sit with the cloud).
- **Who monitors:** Nvidia, through Fleet Intelligence and inspections. On 30 Nov 2026 Nvidia said non-US neoclouds must use Fleet Intelligence to verify GPU identity and location for BIS audits, and that the tool already covered >100,000 data-centre GPUs. Compliance deadline, covered generations and penalties were not disclosed ([TechPowerUp](https://www.techpowerup.com/355350/nvidia-makes-gpu-location-checks-mandatory-for-non-us-ai-cloud-providers); [Windows Report](https://windowsreport.com/nvidia-makes-gpu-location-verification-mandatory-for-affected-foreign-cloud-providers/)) (`verified_fact`).
- **Location verification technique:** latency-based estimates to Nvidia-operated servers, using GPU confidential-computing attestation. Precision is described as comparable to internet geolocation. Nvidia says there is **no kill switch** (Dec 2025; [The Register](https://www.theregister.com/2025/12/10/nvidia_chip_tracking/); [TweakTown](https://www.tweaktown.com/news/109296/nvidias-new-gpu-location-verification-feature-for-ai-gpus-to-stop-smuggling-no-kill-switches/index.html)) (`verified_fact`). Lutnick said on 17 Dec that a Commerce rule requiring location verification is coming "within weeks", and that products found in China would have to be "shut down" ([WHTC/Reuters](https://whtc.com/2026/12/17/lutnick-says-chip-tracking-requirement-in-the-works/)) (`reported`). That would require more than the current no-kill-switch design (`inference`).
- **Why ownership adds to monitoring** (`inference`): telemetry shows *where* a chip appears to be. Title gives Nvidia the *legal* right to repossess, inspect and refuse transfer, and it removes the cloud's ability to sell the hardware (the Megaspeed fact pattern). It also makes Nvidia, not the cloud, the exporter of record and the party whose licence conditions bind. That is easier to police for BIS than hundreds of downstream owners.
- **Financing effect** (`inference`, echoing [The Information](https://dealroom.co/news/info-1uftl1m-nvidia-shift-to-renting-out-chips-could-ease-neoclouds-credit-crisis/) and The Factum): if the cloud never takes title, there is **no GPU-backed loan to syndicate**. Nvidia's balance sheet (cash and marketable debt ~$53.5B and 9-month FCF $113.7B per the CFO commentary; its issuer rating was not re-checked in this workstream) replaces neocloud junk credit. CoreWeave unsecured notes yielded ~15–18% in Oct–Nov 2026 (see `ws-transcript.md` §5).

### 4.4 Economics (illustrative; `inference` on `reported` inputs)

**Waterfall at different market rents** (split above $8 assumed 50/50 for illustration only):

| Market rent ($/GPU-hr) | To Nvidia | To cloud (gross, before its power and opex) | Nvidia share |
|---|---|---|---|
| 4.00 | 4.00 | 0.00 | 100% |
| 5.00 | 5.00 | 0.00 | 100% |
| 6.00 | 5.00 | 1.00 | 83% |
| 8.00 | 5.00 | 3.00 | 62% |
| 10.00 | 6.00 | 4.00 | 60% |
| 12.00 | 7.00 | 5.00 | 58% |
| 15.00 | 8.50 | 6.50 | 57% |

**Nvidia gross rent per GPU at the $5 senior strip:**

| Utilisation | Annual | 5-yr undiscounted | 5-yr PV @8% | 5-yr PV @10% | 6-yr PV @8% |
|---|---|---|---|---|---|
| 60% | $26.3k | $131k | $105k | $100k | $121k |
| 75% | $32.9k | $164k | $131k | $125k | $152k |
| 85% | $37.2k | $186k | $149k | $141k | $172k |
| 95% | $41.6k | $208k | $166k | $158k | $192k |

Notes and caveats:
- Reports say the $5 is the first $5 of *rental revenue per hour*. Idle hours therefore pay Nvidia nothing unless a minimum commitment applies, so **utilisation risk sits with Nvidia** too (`inference`).
- "GPU" may count packages or dies (Rubin NVL144 naming counts dies), which could change per-rack revenue by 2×. The reports do not resolve this.
- Per-GPU VR200 prices are not disclosed. Secondary analyses cite $5–8M per rack (`reported`, low confidence; see `ws-transcript.md` §2.4).
- Market context (`reported`, single sources): reserved Vera Rubin quotes of $6.15–12.11/GPU-hr (Nov 2026); B200 spot ~$8.25–8.60. A $5 senior strip is below current Rubin quotes, so Nvidia's tranche is "in the money" unless rental prices collapse.
- **Risk allocation:** Nvidia holds the senior, lower-volatility revenue tranche *and* the equity-like asset risk (depreciation, obsolescence, residual value). The cloud holds a thin, leveraged price tranche on top of its fixed power and facility costs. A 30% drop in rent from $8.60 cuts Nvidia's take by ~6% and the cloud's by ~75% (`inference`).

### 4.5 Scope, sizing and market reaction (summary; detail in `ws-transcript.md`)

- StoneX (Cody Acree, 11 Dec): ~**$31B/yr (~4.2% of FY28 revenue)** shifts to rental; PT cut from $270 to $200 (`reported`).
- The Information: had a 5-year rental convention applied to the October quarter, reported growth would be ~65% rather than 103% (`reported`).
- Dell fell ~9% on 11 Dec. Jefferies says ~12% of Dell FY28 revenue is at risk. Rationale: OEMs lose the integrator role if Nvidia ships complete owned systems (`reported`).

---

## 5. DGX Cloud and capacity leasing: Nvidia as tenant (2023–2026)

### 5.1 DGX Cloud lifecycle

| Phase | Facts | Label | Source |
|---|---|---|---|
| Launch (Mar 2023) | Nvidia leases DGX infrastructure inside OCI first, then Azure and Google, and sells it to enterprises at $36,999 per 8×A100/H100 instance per month; GA July 2023 | `verified_fact` | [Nvidia newsroom](https://nvidianews.nvidia.com/news/nvidia-launches-dgx-cloud-giving-every-enterprise-instant-access-to-ai-supercomputer-from-a-browser); [SiliconANGLE](https://siliconangle.com/2023/07/25/nvidias-dgx-cloud-platform-now-available-offering-instant-access-generative-ai-infrastructure/) |
| Funding | Multi-year cloud service agreements from 2H FY23 ($2.23B, growing to $10.9B by Jan 2025) | `verified_fact` | 10-Ks |
| Economics | The Information: ≥$13B committed to rent back Nvidia's own GPUs from AWS, Google and others; DGX Cloud priced above going direct to CSPs; slow external uptake | `reported` | [DCD](https://www.datacenterdynamics.com/en/news/nvidia-pulls-back-on-its-own-cloud-platform-report/) |
| Step-back (2025) | DGX Cloud refocused on internal R&D; team folded under SVP Dwight Diercks; Nvidia stops pitching it against AWS/Azure. DGX Cloud head Alexis Bjorlin disputed the framing ("fully utilized and oversubscribed"). | `reported`; Nvidia rebuttal `reported` | [Tom's Hardware](https://www.tomshardware.com/tech-industry/nvidia-steps-back-from-dgx-cloud); [Tom's Hardware (restructure)](https://www.tomshardware.com/tech-industry/nvidia-restructures-dgx-cloud-team-refocuses-cloud-efforts-internally) |
| Filing evidence of the shift | FY25 10-K: "R&D … as well as our DGX Cloud offerings". FY26 10-K: "to support our research and development efforts". Q2–Q3 FY27: "research and development of our open models, such as NVIDIA Nemotron, Cosmos, and GR00T, and our autonomous vehicle software" | `verified_fact` | 10-K/10-Q |
| Successor | DGX Cloud Lepton (May 2025): a marketplace routing developers to partner GPUs. Nvidia does not take capacity risk. | `verified_fact` | [Nvidia newsroom](https://nvidianews.nvidia.com/news/nvidia-announces-dgx-cloud-lepton-to-connect-developers-to-nvidias-global-compute-ecosystem) |

**Lesson for the thesis** (`inference`): Nvidia's first attempt to *retail* compute under its own brand (DGX Cloud) ran into channel conflict with its largest customers, the hyperscalers, and priced uncompetitively. The 2025–26 pivot went *upstream*: Nvidia as backstop tenant and financier, not retailer. The Dec 2026 model is **wholesale ownership with the cloud as retailer**, which sidesteps the DGX Cloud channel-conflict problem but brings back asset risk.

### 5.2 Specific leasebacks and backstops

| Deal | Mechanics | Amount / term | Label | Source |
|---|---|---|---|---|
| **CoreWeave (9 Sep 2025)** | Order form under the 10 Apr 2023 MSA. Nvidia gets access to residual unsold capacity and "is obligated to purchase the residual unsold capacity through April 13, 2032, subject to any termination … and satisfaction of delivery and availability of service requirements". Either party may terminate on uncured breach or insolvency. | Initial value **$6.3B**; to Apr 2032 | `verified_fact` | [CoreWeave 8-K](https://www.sec.gov/Archives/edgar/data/1769628/000176962825000047/0001769628-25-000047-index.htm) |
| CoreWeave 2026 update | Nvidia invested $2B (Jan 2026). Plan for CoreWeave to build >5 GW by 2030, using "NVIDIA's financial strength" for land, power and shell. CoreWeave closed a $4.3B IG non-recourse DDTL (14 Dec 2026). No 2026 amendment of the $6.3B order found in CoreWeave's 8-K list. | — | `verified_fact` | CoreWeave Ex.99.1; [CoreWeave IR](https://investors.coreweave.com/news/news-details/2026/CoreWeave-Closes-4-3-Billion-Investment-Grade-Financing-Facility-Further-Capitalizing-on-the-Strength-of-its-Contracted-Customer-Demand/default.aspx) |
| **Lambda (Sep 2025)** | Nvidia rents ~18,000 GPUs: $1.3B for 10k GPUs + $200M for 8k older/lower-end; ~4 years; Nvidia became Lambda's largest customer. Funded Aug 2026 via a Lambda $917M leveraged loan (Morgan Stanley; ~S+375; ~$2B orders), reported closed as a **$926M TLB** for "a committed customer with an investment-grade offtaker". | ~$1.5B | `reported` (The Information, Bloomberg); TLB close `verified_fact` (Latham release) | [RCR](https://rcrwireless.com/20250908/ai-infrastructure/nvidia-lambda); [TNW](https://thenextweb.com/news/lambda-917-million-gpu-leveraged-loan-nvidia-morgan-stanley); [Latham](https://www.lw.com/en/news/2026/08/latham-advises-on-lambda-senior-secured-term-loan-b-facility) |
| **Nscale (Jul 2025)** | "NVIDIA MSA": Nscale provides reserved GPU cluster capacity to Nvidia in Iceland, UK and Norway | **$1.2B**, 12–48 months | `verified_fact` | Nscale S-1 |
| **Sharon AI / Firmus (Jul 2026)** | New program: Nvidia sells hardware, gives credit support, commits to buy back capacity, and takes a revenue share. Sharon AI: ~40k GB300, 6-year, up to $4.88B contract value (72 MW, Australia). Firmus: up to 170k GPUs, 360 MW Batam (Indonesia), 2027–28 deliveries, through 2034. | Program total $36B to $32B | Program `verified_fact`; partner sizes `reported` | Nvidia blog; [HotHardware](https://hothardware.com/news/nvidia-new-gpu-revenue-sharing-model); [TNW](https://thenextweb.com/news/firmus-nvidia-indonesia-batam-data-center-30-billion) |
| **Pause (27 Aug 2026)** | WSJ: some deals paused. Reasons: internal antitrust concerns about Nvidia's influence over cloud operations; clouds objected that customer selection should remain theirs. Reported split: **50% of revenue above a threshold** to Nvidia. | — | `reported` | [US News/Reuters](https://money.usnews.com/investing/news/articles/2026-08-27/nvidia-pauses-revenue-sharing-deals-with-ai-cloud-companies-wsj-reports); [Wccftech](https://wccftech.com/nvidia-quietly-freezes-its-cloud-credit-support-deals-after-internal-talks-warn-of-antitrust-exposure/) |

**Observation** (`inference`): the July 2026 program's revenue share sat *above* a threshold, so Nvidia was junior to the cloud. The Dec 2026 terms make Nvidia **senior** (first $5), with the cloud in the middle. The shift in seniority goes with the shift in title. Note also that Firmus's Batam site is in **Indonesia**, one of the five countries where the 19 Nov 2026 BIS rule now requires a licence regardless of end use (10-Q). Existing revenue-share partners in licence-required jurisdictions are natural first candidates for conversion to Nvidia-owned systems (`speculation`).

---

## 6. Guarantees, backstops and SPV structures

### 6.1 Disclosed guarantee exposure (Q3 FY27 10-Q, `verified_fact`)

| Category | Max gross exposure, 25 Oct 2026 | Mechanics | Terms |
|---|---|---|---|
| Land, power and shell guarantees for neoclouds | **$3.5B** | Guarantee neocloud data-centre lease payments on default. Partners escrowed **$712M**. Nvidia may assume leases for internal use or sublease. Warrants received (FY26 10-K). | 5–7 years (Q2 FY27); declines as rent is paid |
| SB Energy credit support (OpenAI tenant) | **$105.0B** | Residual value guaranties (8-K): Nvidia pays the shortfall between a "guaranteed minimum value" of each lease and amounts recovered by re-letting or sale. Nvidia may assume the lease, force reletting, sell, or defer up to 1 year. OpenAI reimburses and indemnifies. Terminates when OpenAI achieves a satisfactory rating. Site exclusively hosts Nvidia. Option on ~3.8 GW more. | 9 phases from FY2029; 20-year leases |
| Power and systems credit support | **$9.5B** | Two SPVs (VIEs, not consolidated) that "develop power infrastructure or **acquire GPU systems that are leased to a third party**". On default, Nvidia "may assume the underlying lease, electric service agreement, or **GPU systems**". The GPU guarantee amortises with lease payments; the power guarantee steps up 2032–2037. | 5–20 years |
| **Total** | **$118.0B** | Classified as **credit derivatives** (asset $450M; Q3 loss $216M, 9-month loss $250M in Other income). "To date, we have not made any payments." | — |

Also disclosed: "infrastructure financiers" equity-method investments of $3.9B, with VIE max loss $4.7B. Equity commitments to "a frontier lab, infrastructure financiers, and other private companies" were $20B, plus $11B of new investments between quarter-end and 7 Dec 2026.

**Why the $9.5B line matters for the thesis** (`inference`): it is the first filing evidence of Nvidia standing behind a **GPU-systems lease SPV**, the exact xAI/Valor-type structure. Its remedy (take back the GPU systems) means Nvidia can already become the *owner* of leased compute through default. The counterparty is unnamed. Candidates consistent with public reporting are the Valor/xAI (SpaceXAI) vehicles or an Anthropic-related vehicle. This is `speculation`; no source names it.

### 6.2 Deal-specific structures

| Structure | Facts | Label | Source |
|---|---|---|---|
| **xAI / Valor Compute Infrastructure** | SPV buys Nvidia GB200 GPUs and leases them to an xAI subsidiary on a 5-year triple-net lease, with an xAI purchase option at end. Debt is collateralised by the GPUs. Valor leads the equity, with ~$2B (later reported $1.9B) from Nvidia; Apollo/Diameter provide debt (~$7B in two tranches, Jan–Feb 2026, per one source). Reported sale of >100k GB200 to the SPV for $5.4B. | `reported` | [Tom's Hardware](https://tomshardware.com/pc-components/gpus/nvidia-backs-20-billion-xai-chip-deal); [Yahoo](https://finance.yahoo.com/news/elon-musk-xai-raise-20-124933356.html); [Cryptonomist (Burry)](https://en.cryptonomist.ch/2026/06/01/nvidia-valor-gpu-deal-structure/) |
| — lessee accounting (primary) | SpaceX (xAI parent after the merger; xAI now "SpaceX.AI LLC") Q3 2026 10-Q: CTC Property LLC's equipment leases with **Valor** for "SI infrastructure hardware" are **failed sale-leasebacks**. Debt **$2,181M current + $10,716M non-current = $12.9B** (30 Sep 2026), up from $4.5B (31 Dec 2025). Interest $864M over 9 months. Assets stay in SpaceX P&E. Nvidia not named. | `verified_fact` | [SpaceX 10-Q](https://www.sec.gov/Archives/edgar/data/1181412/000162828026066880/spcx-20260930.htm) |
| **Anthropic $17B** | Goldman, Apollo and Blackstone arranging; Nvidia ~25% support for the chips' future value; likely SPV-lessor structure with tranching; first deal under the $500B platform | `reported` | [Bloomberg 16 Dec](https://www.bloomberg.com/news/articles/2026-12-16/goldman-apollo-weigh-17-billion-chip-debt-deal-for-anthropic); see `ws-transcript.md` §3 |
| Anthropic compute supply via Nvidia-backed clouds (context) | Anthropic S-1 (26 Oct 2026): up to **$120.5B** with SpaceXAI for compute on Nvidia GPUs (~$3.1B/month at full delivery, Dec 2026; 90-day cancellation after Jan/Mar 2027); **$44.6B** Nscale (to 2033); **$41.3B** Lambda (to 2034; Aug 2026 agreement ~$34.9B) | `verified_fact` | [Anthropic S-1](https://www.sec.gov/Archives/edgar/data/2130357/000162828026067168/anthropicpbc-sx1.htm) |
| **Nueces County, TX** | Nvidia reportedly holds the ~15-year, ~$20B building lease (Hut 8 build, ~350 MW). Lambda deploys GPUs and sells to Anthropic. This matches the 10-Q's "data center leases not commenced for third party … expect to reassign". | Lease `reported`; 10-Q category `verified_fact` | [Capacity](https://capacityglobal.com/news/nvidia-becomes-landlord-in-anthropics-175bn-compute-spree/); [Parameter](https://parameter.io/anthropic-secures-massive-35b-cloud-agreement-with-nvidia-nvda-backed-lambda/) |
| **OpenAI** | LOI (Sep 2025) for ≥10 GW and up to $100B of equity "progressively as each GW is deployed". Reported lease talks (5-year GPU lease via a borrowing entity). FY26 10-K: "finalizing … no assurance". Outcome: $30B equity (2026) + $105B RVG on the PORTS-Pike leases. Semafor/Tom's Hardware had reported a ~$250B guarantee under consideration; final was $105B for 4.25 GW. | LOI/10-K/8-K `verified_fact`; lease talks and $250B `reported` | Nvidia newsroom; FY26 10-K; [Tom's Hardware](https://www.tomshardware.com/tech-industry/data-centers/nvidia-weighs-250-billion-guarantee-so-openai-can-lease-softbanks-10-gigawatt-ohio-campus) |
| **Nscale** | Ward County, TX lease guarantee up to **$860.3M** for 5 years, with non-default warrants (9.48M Series B, FV $60.0M) and default warrants (FV $11.3M); $470M escrow; indemnity agreement. West Virginia construction-debt backing in talks (Oct 2026). | Ward County `verified_fact`; WV `reported` | Nscale S-1; TechCrunch |
| **$500B platforms** | Independent vehicles borrow to buy Nvidia GPUs and infrastructure. Nvidia "may provide limited residual-value support for a portion of specific projects" (10-Q), up to 25% (Huang: up to $125B). SemiAnalysis describes it as an RVG attachable to a mezzanine tranche, not first loss. | 10-Q `verified_fact`; 25% `reported`; tranche detail `reported` | 10-Q; [Axios](https://axios.com/2026/08/11/nvidia-chip-securitization-wall-street); [FourWeekMBA](https://fourweekmba.com/ai-semianalysis-nvidia-could-back-46-gw-of-a-240-gw-ai-build/) |

**Aggregate** (`reported`): The Information estimates Nvidia's investments and credit support to neoclouds and large customers at **>$170B**, of which ~$164.5B is guarantees and commitments backing new data centres (through the July quarter). Separately it estimates ~$99B of equity in chip-buying companies ([TNW](https://thenextweb.com/news/nvidia-170bn-neoclouds-firmus)).

---

## 7. Export-control context that may require or encourage ownership

| Rule / event | Date | Content relevant to ownership | Status | Label | Source |
|---|---|---|---|---|---|
| Malaysia STP on US-origin AI chips | 14 Jul 2025 | Permit for export, transhipment and transit (catch-all, STA 2010 s.12) | In force | `verified_fact` | [MITI](https://www.miti.gov.my/miti/resources/Media%20Release/[FINAL]%5FMITI%5FPress%5FStmt%5FMalaysia%5FRegulates%5FTrade%5Fof%5FUS%5FAI%5FChips%5F2025-07-14.pdf) |
| Singapore server-fraud cases (Dell/Supermicro servers possibly with Nvidia chips moved to Malaysia) | 2025–2026 | ~US$390M of transactions; multiple individuals and companies charged | Ongoing | `verified_fact` (≥2) | [The Edge](https://theedgemalaysia.com/node/825609); [VnExpress](https://e.vnexpress.net/news/tech/personalities/singapore-tech-executive-charged-with-fraud-conspiracy-in-case-linked-to-nvidia-chips-export-probe-5058281.html) |
| Malaysia KLIA seizure of 72 servers | Jun 2026 | Declared as parts, bound for re-export | — | `reported` | [TNW](https://thenextweb.com/news/malaysia-customs-ai-chip-seizure-klia) |
| G42 / Humain authorisations | Nov 2025 | Up to 35k GB300-equivalents each, with security and reporting conditions | Granted | `reported` | [Middle East AI News](https://www.middleeastainews.com/p/us-approves-up-to-70000-advanced) |
| UAE to Country Group A:5 | 10 Jul 2026 | Licence-free for approved recipients (G42/Core42); diversion controls remain; Humain reportedly not covered | In force | `reported` | [TechTimes](https://www.techtimes.com/articles/320682/20260716/uae-gets-license-free-nvidia-ai-chips-congress-probes-trump-crypto-conflict.htm); [Startup Fortune](https://startupfortune.com/us-grants-the-uae-license-free-access-to-advanced-ai-chips-after-reclassifying-its-export-status/) |
| H20 / H200 China policy | H20 15% revenue-share idea (Aug 2025). H200 allowed with **25% US take**, inspection in US (Dec 2025–Jan 2026). **Nvidia stops H200 shipments to China, Nov 2026**; not pursuing a successor licence. ~127k H200s licensed (Lutnick, 17 Dec). | — | China H200 ended | Policy `verified_fact`; 127k `reported` | 10-Q Q3 FY27; [Tom's Hardware](https://www.tomshardware.com/tech-industry/semiconductors/us-eases-nvidia-export-restrictions-h200-cleared-for-china-under-tight-controls) |
| **BIS remote-access controls** | Effective **19 Nov 2026** | Licences for overseas data centres (incl. neoclouds) giving significant compute to specified foreign entities. BIS licence for covered products to or within **Brazil, Indonesia, Malaysia, Singapore, Thailand** regardless of end use. Operators may have to cut off access; non-compliant data centres face "future export restrictions". AI Diffusion IFR rescinded. | In force | `verified_fact` | 10-Q Q3 FY27 |
| Megaspeed (Singapore) | Commerce probe since 2024; DOJ indictment 8 Dec 2026 (~$2.5B alleged diversion) | The fact pattern of a cloud customer owning and moving servers is the one ownership is designed to stop | Prosecution ongoing; not entity-listed as of reporting | `verified_fact` | [PBS](https://www.pbs.org/newshour/nation/chinese-ceo-working-on-behalf-of-megaspeed-diverted-nvidia-ai-chips-to-china-u-s-indictment-alleges); 10-Q |
| Nvidia Fleet Intelligence mandate | 30 Nov 2026 | Mandatory identity/location verification for non-US neoclouds | Announced | `verified_fact` | TechPowerUp; Guru3D |
| **Chip Security Act** (location verification) | HFAC 42–0 (26 Mar 2026); folded into FY27 NDAA | Commerce to mandate location verification (180 days or 1 year depending on text) | Not law; NDAA failed House vote 10–11 Dec 2026 | `reported` (≥2) | [CNBC](https://www.cnbc.com/2026/12/10/congress-tries-to-squeeze-chip-export-controls-through-year-end-logjam.html); [verifiable.pro](https://verifiable.pro/articles/chip-security-act-committee-approval/) |
| Commerce location-verification rule | Announced 17 Dec 2026 ("within weeks") | Chips must carry location verification; shut down if found in China | Pending | `reported` | [WHTC/Reuters](https://whtc.com/2026/12/17/lutnick-says-chip-tracking-requirement-in-the-works/) |
| **GAIN AI Act** | Senate FY26 NDAA; dropped from final; FY27 inclusion "unlikely" | US-customer right of first refusal before export licences | Not law | `reported` (≥2) | [Nextgov](https://www.nextgov.com/policy/2025/12/bill-prioritizing-american-customers-ai-chips-not-expected-make-it-final-ndaa-sources-say/409920/); [cryptobriefing](https://cryptobriefing.com/nvidia-chip-restrictions-unlikely-final-ndaa/) |
| Remote Access Security Act | Passed House; stuck in Senate (Dec 2026) | Would extend export controls to remote cloud access | Not law | `reported` | [TechTimes](https://www.techtimes.com/articles/332349/20261208/chip-export-controls-vance-urges-congress-act-bill-renting-nvidia-chips-abroad-not-cleared.htm) |

**Reading** (`inference`): ownership by the US vendor is a *private-ordering* substitute for rules that Congress has not passed (Chip Security Act, Remote Access Security Act) and that Commerce is only now writing (location verification). It gives Nvidia a defensible "we control every system" posture in the five licence-required ASEAN/LatAm markets and with Gulf sovereign clouds. If Commerce mandates location verification for *all* exported chips, part of the compliance rationale for ownership weakens, because telemetry would then apply to sold chips as well.

---

## 8. Accounting: how Nvidia accounts (and would account) for owned and leased compute

### 8.1 Balance-sheet history (`verified_fact`, Nvidia 10-K/10-Q)

| Period end | P&E net ($M) | of which equipment, compute hardware & software, gross ($M) | Operating lease ROU ($M) | Capex (FY or YTD, $M) | Depreciation ($M) |
|---|---|---|---|---|---|
| Jan 2016 (FY16) | 466 | n/a | — | n/a | 124 |
| Jan 2017 | 521 | n/a | — | n/a | 118 |
| Jan 2018 | 997 | n/a | — | n/a | 144 |
| Jan 2019 | 1,404 | n/a | — | n/a | 233 |
| Jan 2020 | 1,674 | n/a | — (pre-ASC 842 presentation) | n/a | 355 |
| Jan 2021 | 2,149 | n/a | 707 | 1,128 | 486 |
| Jan 2022 | 2,778 | 2,852 | 829 | 976 | 611 |
| Jan 2023 | 3,807 | 4,303 | 1,038 | 1,833 | 844 |
| Jan 2024 | 3,914 | 5,200 | 1,346 | 1,069 | 894 |
| Jan 2025 | 6,283 | 7,568 | 1,793 | 3,236 | 1,300 |
| Jan 2026 | 10,383 | 12,619 | 2,867 | 6,042 | 2,400 |
| Apr 2026 | 12,403 | n/d | 4,258 | 1,757 (Q1) | n/d |
| Jul 2026 | 14,285 | n/d | 5,390 | 4,434 (H1) | n/d |
| **Oct 2026** | **19,227** | n/d | **6,383** | **8,856 (9M)** | D&A 3,378 (9M) |

Other primary details:
- **Depreciation policy:** straight-line, **2–7 years** for equipment, compute hardware and software (3–5 years in FY23, 3–7 in FY24, 2–7 from FY25); buildings up to 30 years (FY26 10-K).
- **Leases (Q3 FY27):** operating leases mainly data centres and offices, expiring FY2027–**FY2075**. PV of lease liabilities $6,342M. Weighted remaining term **11.1 years** (8.8 at Jan 2026). Discount rate 4.84%. Undiscounted $8,433M.
- **Not yet on balance sheet:** $74B of data-centre leases not commenced (up to 20 years; some to be assigned to third parties) and $28B of cloud service agreements. Cloud service agreements are service contracts, not leases on the balance sheet (`inference` from presentation as purchase commitments).
- **Finance leases:** small; amortisation is included in depreciation (FY26 10-K).

### 8.2 What a rental fleet would do to the accounts (`inference`; no Nvidia policy disclosed yet)

1. **Is it a lease?** Under ASC 842, an arrangement contains a lease if there is an identified asset and the customer controls its use. Here the "customer" is the regional cloud, which decides how to use the racks and which end customers to serve within licence limits. So the Nvidia-to-cloud contract probably *contains a lease*, with Nvidia as **lessor**. Alternatively, if Nvidia's control rights (inspection, end-user vetting, idle lease-back, relocation bans) are strong enough that the cloud does not direct use, the contract is a **hosting/service arrangement** in which Nvidia is principal for compute sold through the cloud. Revenue would then be recognised over time as compute is consumed, possibly gross of the cloud's share.
2. **Operating versus sales-type.** If the lease term covers the "major part of the useful life", a lessor would normally classify it as a **sales-type lease** and book selling profit up front. But nearly all consideration here is **variable** (a share of hourly revenue, not index-linked). Under ASU 2021-05, a lessor must classify a lease with predominantly variable payments as an **operating lease** if sales-type treatment would produce a day-one loss. With no fixed rent, the PV of lease payments is near zero, so a loss would arise. **Expected result: operating-lease classification.** The systems stay in Nvidia's P&E, are depreciated over ~4–6 years, and rental income is recognised as earned. Any fixed minimum commitments could change this.
3. **P&L effects:**
   - Revenue shifts from point-in-time product revenue to rental/usage revenue over multiple years. The Information's ~65% versus 103% illustration shows the optical slowdown.
   - Gross margin structure changes: COGS is replaced by depreciation plus maintenance and compliance cost.
   - Capex rises sharply. At StoneX's ~$31B/yr, owned systems at Nvidia's *cost* (perhaps ~30–40% of list, not disclosed) would add ~$9–12B/yr of capex. At list-equivalent value they would add the full ~$31B, which is about 1.5× Nvidia's entire Oct 2026 P&E (`speculation`; cost basis unknown).
   - Inventory transfers to P&E on deployment. Impairment testing (ASC 360) becomes a live issue given the annual product cadence (Moorhead's concern).
4. **Segment/KPI disclosure:** expect a new revenue category or disclosure (e.g., "rental"/"cloud and services") and lessor disclosures under ASC 842-30 (maturity of fixed lease receipts, variable lease income). None exist yet (`speculation`).
5. **Tax and residual value:** Nvidia would hold the residual value directly, the same exposure it already takes synthetically through the $105B RVG and the platform's 25% RVS.

### 8.3 Analogue: how lessees and SPVs book these deals today (`verified_fact`)

- SpaceX treats the Valor GPU leases as **failed sale-leasebacks**: debt plus P&E on the lessee's books (SpaceX 10-Q).
- CoreWeave finances GPUs with non-recourse DDTL facilities secured by the assets and contracts (CoreWeave IR).
- Nscale uses Dell Financial Services equipment-lease frameworks (40 payment schedules by Sep 2026; Nscale S-1).

The market has a well-worn template for *someone else* to own Nvidia GPUs and lease them. The Dec 2026 plan makes **Nvidia** that someone (`inference`).

### 8.4 2026 note changes relevant to leased and owned compute (`verified_fact`, 10-Qs)

1. **New accounting policy: "Guarantees Classified as Credit Derivatives"** (Q3 FY27). Initial fair value is attributed to the related commercial agreement. Subsequent changes go through Other income. Level 3 inputs: PD, LGD, remedies, term.
2. **New VIE policy disclosure** (Q3 FY27). Nvidia is not the primary beneficiary of any VIE (SB Energy subsidiaries, two power/GPU SPVs, equity-method infrastructure financiers).
3. **Commitments table restructured** (Q2 FY27). Separate lines for supply and capacity, cloud service agreements, data-centre leases not commenced, equity investments and capex. New "Additional Commitments": AI cloud agreements (renamed "neocloud cloud service agreements" in Q3) and "data center leases not commenced for third party" (Q2; merged into the $74B line in Q3 with "may assign … to third parties").
4. **Guarantee table** expanded from $3.5B (FY26) to $118.0B (Q3 FY27).
5. **Exhibit 10.1 (Q2 FY27): Form of Residual Value Guaranty.**
6. **Extended payment terms** of 90 days to 1 year for investment-grade customers with large builds (Q3 FY27).
7. **Equity-method "infrastructure financiers"** of $3.9B, VIE max loss $4.7B (Q3 FY27).
8. **Material weaknesses** in ICFR (tone at the top / conflict-of-interest reporting) disclosed with the late Q3 10-Q. This is relevant to the governance of any new lessor business (`verified_fact`; see [TechCrunch](https://techcrunch.com/2026/12/09/nvidia-just-issued-a-slew-of-new-warnings-about-problems-with-its-business/)).
9. **No** lessor policy, rental revenue line or owned-fleet disclosure yet. The first possible appearance is the FY2027 10-K (~late Feb/Mar 2027) or a Q4 FY27 8-K.

---

## 9. Compliance device or strategic shift? Evidence on both sides

### 9.1 Evidence that it is primarily a regulatory/compliance device

| Evidence | Label |
|---|---|
| Announced in a **congressional statement about chip diversion**, two days after the Megaspeed indictment, during a board investigation and Huang's reinstatement crisis | `verified_fact` |
| Framed by Huang as "end-to-end compliance"; rationale "cannot resell systems it does not own" | `verified_fact` |
| Scope is **regional/overseas** clouds only; hyperscalers reportedly still buy outright; Nvidia has not defined the scope | `reported` |
| Directly addresses the **19 Nov 2026 remote-access rule** (licences in MY/SG/ID/TH/BR, end-user diligence) and the pending location-verification rule | `verified_fact` (rules); `inference` (link) |
| Comes bundled with inspection, Fleet Intelligence and end-user disclosure, which are compliance tools, not revenue tools | `verified_fact` |
| Nvidia **paused** its earlier revenue-share program in Aug 2026 over antitrust fears. A management voluntarily seeking rental economics would not have retreated then. | `reported` |
| StoneX sizes the impact at only ~4% of FY28 revenue | `reported` |
| Huang (or Ives) concedes that many customers will push back. Ownership is being imposed, not demanded. | `reported` |

### 9.2 Evidence that it is a broader strategic shift

| Evidence | Label |
|---|---|
| Rent-back commitments compounded for four years: $2.2B (Jan 2023) to $60B (Oct 2026, own + neocloud) | `verified_fact` |
| The **July 2026 revenue-share launch predates the scandal** and was pitched as giving Nvidia "a recurring, usage-linked earnings stream" | `verified_fact` (blog via trade press) |
| Nvidia already takes **asset-value risk** at scale ($105B RVG; 25% RVS platform; $9.5B GPU-systems SPV guarantee with the right to take the GPUs) | `verified_fact` |
| Bloomberg: the model is **also considered for some US deployments** | `reported` |
| Neocloud credit crisis (CoreWeave unsecured ~15–18%; Nscale IPO delayed; Lambda/Nscale/Firmus financing strains). Nvidia's balance sheet is the cheapest capital in the chain, and owning the asset is the logical end-state of guaranteeing it. | `verified_fact` / `reported` |
| Huang's PORTS-Pike quote: "securing long-lived infrastructure for NVIDIA compute so OpenAI can deploy … AI factories that can be upgraded repeatedly with each new generation". This is a landlord/platform mindset. | `verified_fact` (8-K Ex.99.1) |
| $74B of data-centre leases not commenced, some intended for **reassignment to third parties**: Nvidia is becoming a real-estate intermediary | `verified_fact` |
| A senior first-$5 claim plus an upside share mimics a royalty or franchise. It locks in an effective price floor and protects Nvidia's pricing against falling GPU-hour rates. | `inference` |

### 9.3 Assessment (`inference`)

- **Proximate cause:** compliance. The timing, venue, scope and accompanying controls all point that way.
- **Underlying direction:** strategic, and the compliance shock accelerated an existing trend. Nvidia had already moved from *selling* to *selling + renting back + guaranteeing + sharing revenue*. Title retention is the remaining step and is now justified on national-security grounds.
- **What would confirm the broad shift:**
  1. extension to US deployments or hyperscalers;
  2. a formal lessor accounting policy and a rental revenue line in the FY27 10-K;
  3. Nvidia-owned capacity in the $500B platform vehicles;
  4. conversion of existing revenue-share partners (Firmus, Sharon AI) to owned systems.
- **What would show it is mainly compliance:**
  1. a Commerce location-verification rule that accepts telemetry on *sold* chips;
  2. the model confined to the five licence-required countries and Gulf sovereigns;
  3. quiet reversion to sales once diversion scrutiny fades.

---

## 10. What is verified vs reported vs inferred

**Verified (primary filings or ≥2 independent outlets)**
- Cloud service agreement commitments: $2.23B (Jan 2023), $3.5B (Jan 2024), $10.9B (Jan 2025), $10.6B (Apr 2025), $26B (Oct 2025), $27B (Jan 2026), $30B (Apr 2026), $29B (Jul 2026), $28B (Oct 2026). Maturity schedules as tabled.
- AI-cloud/neocloud agreements of $36B (Jul 2026) and $32B (Oct 2026): ~6-year, contingent on financing, unilateral cloud exit, Nvidia revenue share if criteria met.
- Guarantees: $118.0B total ($3.5B LPS; $105.0B SB Energy RVG; $9.5B power and systems including **GPU systems leased to a third party**); credit-derivative accounting; no payments to date.
- 8-K of 17 Aug 2026: RVG mechanics, remedies, OpenAI indemnity, $105B cap, option on ~3.8 GW.
- CoreWeave $6.3B residual-unsold-capacity order (to 13 Apr 2032). Nvidia $2B CoreWeave equity (Jan 2026).
- Nscale: $1.2B Nvidia MSA; $860.3M Nvidia lease guarantee for warrants; Nvidia equity.
- Anthropic S-1: SpaceXAI up to $120.5B, Nscale $44.6B, Lambda $41.3B (all Nvidia-GPU compute).
- SpaceX 10-Q: Valor equipment leases are failed sale-leasebacks with $12.9B of debt.
- P&E, lease, capex and depreciation history; 2–7-year useful life policy; 2026 note changes.
- Huang's 10 Dec statement on retaining ownership for regional clouds starting with Vera Rubin, with inspections, Fleet Intelligence, end-user disclosure and licences.
- BIS remote-access rule effective 19 Nov 2026 (5 countries); Nvidia halted H200 to China (Nov 2026); Fleet Intelligence mandatory for non-US neoclouds (30 Nov 2026); Malaysia STP (Jul 2025); Megaspeed indictment (Dec 2026).
- DGX Cloud launch facts; DGX Cloud Lepton; the 1 Jul 2026 revenue-share program and its first partners.
- OpenAI LOI (Sep 2025); Nvidia $30B OpenAI investment; Huang's "probably not in the cards".

**Reported (single source or anonymous)**
- Bloomberg 17 Dec terms: first ~$5 to Nvidia, cloud to ~$8, above shared; VR200; multi-year; idle lease-back; US under consideration; Nvidia bears depreciation, maintenance and compliance.
- Hyperscaler exemption; the "customers will push back" quote (attribution inconsistent).
- WSJ 27 Aug 2026 pause and 50%-above-threshold split.
- Lambda ~$1.5B / 18k GPU leaseback; $917M/$926M loan funding it.
- DGX Cloud ~$13B rent-back commitment and step-back.
- xAI/Valor equity (~$2B / $1.9B), $20B size, 5-year triple-net, purchase option.
- Anthropic $17B with ~25% Nvidia value support.
- Nvidia as lessee of the Nueces County building (~15 years, ~$20B).
- Nscale West Virginia backing talks; The Information's >$170B exposure estimate.
- $500B platform 25% / $125B; StoneX $31B/yr; The Information's 65%-vs-103% growth illustration.
- G42/Humain approvals; UAE A:5 reclassification; Chip Security Act, GAIN and Remote Access Security Act legislative status; Lutnick's "within weeks" rule.

**Inferred (my analysis)**
- The ladder: tenant, backstop buyer, revenue sharer, guarantor, residual-value guarantor, owner/lessor.
- The Dec 2026 terms invert seniority (from junior share above a threshold to senior first-dollar).
- Ownership substitutes Nvidia's credit for neocloud credit and removes the GPU-loan syndication problem.
- Likely **operating-lease** lessor accounting because consideration is variable (ASU 2021-05).
- The unnamed $9.5B GPU-systems SPV is consistent with Valor-type structures, but the identity is unknown.
- Proximate cause is compliance; the direction is strategic.

**Speculation**
- Conversion of Firmus/Sharon AI-type partners to owned systems; extension to US hyperscalers.
- Capex and P&E scale-up of ~$9–31B/yr depending on cost basis.
- A new rental revenue line in the FY27 10-K.

---

## 11. Implications for the thesis

**Thesis: selling a productive asset monetises its transfer; retaining ownership monetises its productivity repeatedly.**

1. **Nvidia is on a measurable ownership ladder, and Dec 2026 is the top rung.** Each rung captures more of the GPU's lifetime cash flow *and* more of its risk:
   - (i) tenant (DGX Cloud, cloud service agreements; 2023–);
   - (ii) backstop buyer of unsold capacity (CoreWeave 2025);
   - (iii) junior revenue sharer (neocloud program, Jul 2026);
   - (iv) guarantor of leases, power and GPU-system leases ($118B, 2026);
   - (v) residual-value guarantor ($105B RVG; 25% RVS);
   - (vi) **owner/lessor with a senior first-dollar claim** (Vera Rubin, Dec 2026).

   Each step is documented in primary filings except (vi), which rests on Huang's statement plus Bloomberg. (`inference` on `verified_fact` inputs)
2. **The economics fit the thesis directionally.** At the reported $5 senior strip, an owned GPU earns ~$33–37k/yr at 75–85% utilisation, or ~$125–149k PV over five years at 8–10%. That is likely above the per-GPU transfer value, which is not disclosed, and Nvidia also keeps a share above $8. Nvidia monetises *productivity* repeatedly. The cost is upfront cash, utilisation and obsolescence risk, and lower reported growth. Under an annual product cadence, the value of a retained asset decays fast. The thesis holds only if hourly rates for older generations stay above Nvidia's $5 strip for long enough. (`inference`)
3. **Seniority is the key innovation, not ownership per se.** A first-dollar $5/hr claim is closer to a **royalty or toll** than to a landlord's equity. It insulates Nvidia from GPU-hour price deflation until rates fall below $5, and it disciplines cloud pricing (a soft floor). That differs from the July 2026 design, where Nvidia was junior. (`inference`)
4. **The value capture is bounded by regulation and channel power.**
   - Antitrust: the WSJ-reported pause shows that deeper involvement in clouds' customer selection draws scrutiny.
   - Customer resistance: Huang/Ives concede it.
   - Hyperscalers, the largest buyers, reportedly stay on outright purchase.
   - Near term, rental is a **minority channel** (StoneX ~4% of FY28 revenue). The thesis should model it as an expanding option, not the base case. (`inference`)
5. **Balance-sheet transformation is the observable lead indicator.** Watch for:
   - P&E (now $19.2B) and operating-lease assets ($6.4B) rising faster than revenue;
   - a lessor accounting policy and rental revenue line;
   - the depreciation life chosen for owned fleets (2–7 years is the current range; a shorter life means less recurring profit per dollar of revenue);
   - conversion of contingent commitments ($32B neocloud; $74B DC leases; $118B guarantees) into on-balance-sheet assets.

   The FY2027 10-K (expected ~Feb–Mar 2027) is the first test. (`speculation` on timing)
6. **Risk is concentrated in one place.** Nvidia would hold the hardware *and* the residual-value guarantees *and* the revenue-share upside on a single product family it also prices. A GPU-hour price collapse or a technology step-change would hit product revenue, rental yield and guarantee marks at once. This correlation is the thesis's main downside. (`inference`)

---

## 12. Open questions and what would change the picture

1. The full Bloomberg 17 Dec terms: split above $8; tenor; minimum volume or take-or-pay; whether $5 accrues per *rented* or per *available* hour; who pays power if utilisation is low; end-of-life (return, buyout, redeploy).
2. Nvidia's definition of "regional cloud provider", and whether US hyperscalers, Gulf sovereigns (G42/Humain) or US neoclouds are in scope.
3. Whether any regional cloud has **signed**. No signed agreement had been reported as of 18 Dec 2026.
4. Identity of the two SPVs behind the $9.5B power and systems guarantees, and of the GPU-systems lessee.
5. The accounting policy Nvidia will adopt (operating-lease lessor or principal-agent service) and the depreciable life for owned VR200 fleets.
6. How the July 2026 revenue-share partners (Sharon AI, Firmus) and the $32B neocloud commitments convert, especially Firmus Batam under the Indonesia licence requirement.
7. The final Commerce location-verification rule. If telemetry on sold chips satisfies BIS, the compliance rationale for ownership weakens.
8. Final Anthropic $17B terms (RVG versus tranche guarantee, borrower entity).
9. Whether DGX Cloud-style internal capacity ($28B) is redeployed to commercial rental.

---

## 13. Source list (primary first)

**SEC EDGAR (downloaded and read)**
- Nvidia 10-Q Q3 FY27 (filed 9 Dec 2026): https://www.sec.gov/Archives/edgar/data/1045810/000104581026000101/nvda-20261025.htm
- Nvidia 10-Q Q2 FY27: https://www.sec.gov/Archives/edgar/data/1045810/000104581026000075/nvda-20260726.htm; Form of RVG Ex.10.1: https://www.sec.gov/Archives/edgar/data/1045810/000104581026000075/nvda2027q2ex101.htm
- Nvidia 10-Q Q1 FY27: https://www.sec.gov/Archives/edgar/data/1045810/000104581026000052/nvda-20260426.htm
- Nvidia 10-K FY26: https://www.sec.gov/Archives/edgar/data/1045810/000104581026000021/nvda-20260125.htm
- Nvidia 10-K FY25: https://www.sec.gov/Archives/edgar/data/1045810/000104581025000023/nvda-20250126.htm
- Nvidia 10-K FY24: https://www.sec.gov/Archives/edgar/data/1045810/000104581024000029/nvda-20240128.htm
- Nvidia 10-K FY23: https://www.sec.gov/Archives/edgar/data/1045810/000104581023000017/nvda-20230129.htm
- Nvidia 10-Qs FY26: Q1 https://www.sec.gov/Archives/edgar/data/1045810/000104581025000116/nvda-20250427.htm; Q2 https://www.sec.gov/Archives/edgar/data/1045810/000104581025000209/nvda-20250727.htm; Q3 https://www.sec.gov/Archives/edgar/data/1045810/000104581025000230/nvda-20251026.htm
- Nvidia 8-K 17 Aug 2026 (RVG): https://www.sec.gov/Archives/edgar/data/1045810/000104581026000069/0001045810-26-000069-index.htm; Ex.99.1: https://www.sec.gov/Archives/edgar/data/1045810/000104581026000069/sbeoainvidia-portsrelease.htm
- Nvidia Q3 FY27 CFO commentary: https://www.sec.gov/Archives/edgar/data/1045810/000104581026000088/q3fy27cfocommentary.htm
- CoreWeave 8-K 15 Sep 2025: https://www.sec.gov/Archives/edgar/data/1769628/000176962825000047/0001769628-25-000047-index.htm
- CoreWeave Ex.99.1 26 Jan 2026: https://www.sec.gov/Archives/edgar/data/1769628/000176962826000044/ex991pressrelease_final.htm
- Nscale S-1 (18 Sep 2026): https://www.sec.gov/Archives/edgar/data/2110365/000119312526395475/ck0002110365-20260918.htm
- Anthropic S-1 (26 Oct 2026): https://www.sec.gov/Archives/edgar/data/2130357/000162828026067168/anthropicpbc-sx1.htm
- SpaceX 10-Q Q3 2026: https://www.sec.gov/Archives/edgar/data/1181412/000162828026066880/spcx-20260930.htm

**Company releases and government**
- Nvidia DGX Cloud launch: https://nvidianews.nvidia.com/news/nvidia-launches-dgx-cloud-giving-every-enterprise-instant-access-to-ai-supercomputer-from-a-browser
- Nvidia DGX Cloud Lepton: https://nvidianews.nvidia.com/news/nvidia-announces-dgx-cloud-lepton-to-connect-developers-to-nvidias-global-compute-ecosystem
- Nvidia–OpenAI 10 GW LOI: https://nvidianews.nvidia.com/news/openai-and-nvidia-announce-strategic-partnership-to-deploy-10gw-of-nvidia-systems
- Nvidia AI cloud program blog (1 Jul 2026): https://blogs.nvidia.com/blog/nvidia-unlocks-ai-compute-at-scale/ (could not be fetched from the sandbox; content via trade press)
- Microsoft–Nvidia–Anthropic (18 Nov 2025): https://blogs.microsoft.com/blog/2025/11/18/microsoft-nvidia-and-anthropic-announce-strategic-partnerships/
- CoreWeave IR (14 Dec 2026): https://investors.coreweave.com/news/news-details/2026/CoreWeave-Closes-4-3-Billion-Investment-Grade-Financing-Facility-Further-Capitalizing-on-the-Strength-of-its-Contracted-Customer-Demand/default.aspx
- Malaysia MITI (14 Jul 2025): see §7
- Latham & Watkins (Lambda TLB): https://www.lw.com/en/news/2026/08/latham-advises-on-lambda-senior-secured-term-loan-b-facility

**News and analysis** (`reported` unless corroborated). The URLs are given inline above. Key items:
- Tom's Hardware (10 Dec 2026 ownership; DGX Cloud step-back; OpenAI lease; xAI SPV; $250B guarantee)
- Yahoo Finance (Huang statement)
- TipRanks/TheFly, longbridge, cryptobriefing, Investing.com, tokenpost (Bloomberg 17 Dec)
- US News/Reuters and TNW (WSJ pause)
- RCR Wireless and TNW (Lambda)
- TechCrunch (Nscale WV; 10-Q warnings)
- TNW (The Information >$170B)
- Capacity and Forbes (Nueces/Lambda/Anthropic)
- TechPowerUp, Guru3D and Windows Report (Fleet Intelligence mandate)
- The Register and TweakTown (location verification)
- CNBC and TechTimes (NDAA/Chip Security Act)
- WHTC/Reuters (Lutnick rule)
- Nextgov (GAIN AI)
- PBS and Washington Times (Megaspeed)
- Fortune and Axios (the $500B platform)
- Stocktwits/StoneX
- `work/ws-transcript.md` for market reactions and the Anthropic/Semafor details
