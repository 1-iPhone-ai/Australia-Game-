# Workstream 06: Infrastructure Advantage (INF)

Project: Gemini 4 Neon, Google's AI Leadership and Strategic Impact. Information cutoff: 2026-12-17.

> **Read this first: evidence base.** This workstream got **no live web searches**. The session-wide WebSearch budget (200 calls shared by all agents in the turn) ran out before this workstream's first query. All 3 attempted searches were refused, and direct HTTP fetches are blocked by the network proxy. This dossier therefore draws on three inputs, and each finding says which one it rests on:
> 1. **Sibling dossiers** in this project (01-release, 02-technical, 03-competitive, 04-adoption). They were built from live searches earlier in the same run. I re-cite the URLs they recorded, but I have **not** re-checked those pages myself.
> 2. **Background knowledge up to about June 2026**, covering well-documented 2023–early-2026 events (TPU launches, the Anthropic TPU deal, capex guidance). These are labelled "BK" and were **not re-verified this session**. Their confidence is capped at medium unless the fact is very widely documented.
> 3. **Inference**, with the basis stated.
>
> Nothing in this dossier is invented. Where a number could not be sourced, it is listed under Unresolved Questions. The most important gaps for the central question are TPU v8 status, Alphabet's 2026 capex actuals and 2027 guidance, and Neon's serving hardware. They should be the first items for a follow-up search pass.

---

## Summary

Google has the deepest vertically integrated AI compute stack of any frontier lab:
- custom silicon (TPU, now in its 7th generation, Ironwood);
- its own data centers and network;
- its own models (Gemini);
- its own distribution (Search, Android, Workspace, Cloud).

That stack is a real, structural cost and supply advantage. It also existed **before** Gemini 4 Neon and does not depend on it.

What the evidence supports:
- **TPU roadmap.** Gains per generation are large. Trillium (v6e, 2024) claimed 4.7x peak compute per chip over v5e and 67% better energy efficiency [2]. Ironwood (v7, announced April 2025, GA November 2025) claimed 2x perf/watt over Trillium, 192 GB HBM per chip and 9,216-chip pods at 42.5 FP8 exaflops [1][23]. All of these are **vendor claims**.
- **External TPU deals.** Third-party demand for TPUs became real in late 2025. Anthropic committed to **up to 1 million TPUs**, worth "tens of billions of dollars", with **well over 1 GW** coming online in 2026 [4]. Meta was reported to be in talks to rent and later buy TPUs [16]. Broadcom tied large custom-accelerator orders to Anthropic [17]. In 2025–26 the TPU turned from an internal cost advantage into a potential **merchant compute business**.
- **Capex.** Spending scaled steeply:
  - 2024 actual: about $52.5B (BK) [5].
  - 2025: guidance raised from $75B to $85B to $91–93B through the year (BK) [5].
  - 2026: initially guided to **$175–185B** (BK, February 2026) [5][6].
  - Late 2026: coverage of Q3 2026 results says capex is "surging toward $205 billion" (sibling-recorded headline, not re-verified) [9].
  - 2027: no official guidance figure found. Alphabet typically gives it with Q4 results, which would be about early February 2027.
- **Inference efficiency.** Google's own disclosures describe a steep fall in cost and energy per query. Between May 2024 and May 2025, energy per median Gemini Apps text prompt fell 33x [15]. Google earlier said AI-Search serving costs fell about 80% within roughly a year (BK) [5]. Scale also grew sharply: first-party API throughput went from about 7B tokens/min (Q3 2025) to about 32B tokens/min (Q3 2026) [7][8]. All of this is vendor-reported.
- **Neon's hardware link is indirect.** The Neon model card defers hardware details to the Carbon card, and through it to the Argon card [13][14]. No source found by this project names the TPU generation used to train or serve Neon. Training on TPUs is a strong **inference**: every prior Gemini generation trained on TPUs [22].
- **Neon's price point.** At $3/$15 per 1M tokens (corrected from the scouting lead; see sibling 01/03), Neon is the kind of product where low serving cost matters most. Its low cost per task on Artificial Analysis and Vals benchmarks is consistent with an infrastructure cost advantage. However, the same data show verbose token use, and GPT-6.3 Astra matched Neon's cost per AA task within 23 days [sibling 02/03]. So the advantage is **real but not exclusive or decisive at the product level**.

**Bottom line (inference).** The infrastructure advantage is the most durable part of Google's AI position. It is a company-level and Gemini-4-family asset, not a Neon-specific achievement. Neon is one channel through which Google monetises it, as cheap near-frontier tokens. Whether the advantage becomes sustainable economic advantage depends on three things:
1. Capex returns: Cloud revenue and backlog growth versus depreciation growth.
2. Whether external TPU sales scale beyond Anthropic.
3. Whether competitors close the gap through their own custom silicon: OpenAI–Broadcom, AWS Trainium, Microsoft Maia, Meta MTIA.

---

## Key Findings

### A. TPU generations and specifications

**INF-01 [vendor_claim; BK, high confidence on existence, medium on exact figures] Ironwood (TPU v7) specs.** Google announced Ironwood on 2025-04-09 as "the first Google TPU for the age of inference" [1]. Stated specs:
- 4,614 TFLOPS peak (FP8) per chip.
- 192 GB HBM per chip, 6x Trillium.
- About 7.2 TB/s HBM bandwidth.
- About 1.2 TB/s bidirectional inter-chip interconnect (ICI).
- Pods of 256 or 9,216 chips. The 9,216-chip pod is quoted at **42.5 exaflops** of FP8 compute.
- **2x performance per watt vs Trillium** and nearly **30x vs the first Cloud TPU (2018)** [1].

These are Google figures and have not been independently benchmarked here. Note that the 42.5 EF pod figure was compared at launch with supercomputer FP64 figures, a comparison critics called apples-to-oranges (BK).

**INF-02 [vendor_claim; BK, medium confidence] Ironwood general availability.** Google announced Ironwood GA, alongside new Arm-based Axion VMs, in early November 2025 (about 2025-11-06). It cited Anthropic among planned large-scale users [23]. Pre-Neon context: Ironwood was the newest broadly available TPU during the period when the Gemini 4 family was being trained and launched.

**INF-03 [vendor_claim; BK, medium-high confidence] Trillium (TPU v6e).** Announced 2024-05-14 (I/O), with GA in December 2024. Google claimed:
- 4.7x peak compute per chip vs TPU v5e;
- 2x HBM capacity and bandwidth;
- 2x ICI bandwidth;
- 67% better energy efficiency than v5e [2].

Google said Gemini 2.0 was trained and served on Trillium (BK).

**INF-04 [vendor_claim; BK, medium confidence] TPU v5e / v5p.**
- v5e (August 2023) was positioned for cost-efficient training and inference.
- v5p (December 2023) offered about 459 TFLOPS (bf16) per chip and 95 GB HBM, in pods of 8,960 chips. Google claimed about 2.8x faster LLM training than TPU v4 [3].
- Gemini 1.0 was trained on TPU v4/v5e [3] (BK).

Across five years, the claimed per-chip compute gain from v5e (about 197 TFLOPS bf16, BK) to Ironwood (4,614 TFLOPS FP8) is more than 20x. Part of that gain comes from moving to lower precision, so the comparison is not like-for-like (inference).

**INF-05 [disputed/unverified; low confidence] TPU v8 / eighth generation.**
- 2025 press reports said Google was splitting its next TPU into training- and inference-oriented variants, with Broadcom and MediaTek as design partners. Codenames such as "Sunfish" and "Zebrafish" were reported (BK, low confidence).
- **This workstream could not confirm** whether an eighth-generation TPU was formally announced in 2026 (for example at Google Cloud Next 2026 or I/O 2026), or give its specs or availability.
- No specs are given here so as not to fabricate them.
- This is a top-priority unresolved question.

**INF-06 [inference; corroborated that the card defers] Hardware used for Gemini 4 Neon.**
- The DeepMind Neon model card (2026-11-18) says Neon is "adapted from Gemini 4 Carbon". For architecture, pre-training data and **hardware**, it defers to the Carbon card, and through Carbon to the Argon card [13][14] (recorded by sibling TEC dossier, TEC-02).
- No source found in this project names the TPU generation (Trillium vs Ironwood vs v8) used to train or serve Neon.
- Every prior Gemini model card (1.0, 1.5, 2.x, 2.5, 3) stated training on TPUs [22] (BK). It is therefore **highly likely, but unverified,** that Neon was trained on TPUs and is served on TPUs.
- Generation-level attribution is not possible.

### B. External TPU deals and third-party availability

**INF-07 [confirmed (BK, primary source), high confidence] Anthropic up-to-1M TPU deal.** On 2025-10-23, Anthropic announced plans to expand its use of Google Cloud TPUs to **up to one million TPUs**. The deal is worth "tens of billions of dollars" and is expected to bring **well over a gigawatt** of capacity online in **2026** [4]. Anthropic cited TPU price-performance and efficiency. It is the largest publicly disclosed external TPU commitment.

Distinguish: this deal predates Neon by more than a year. It also means Google's TPUs are powering a direct competitor (Claude Opus 5.5 and Fable 5.2 in 2026), which complicates the "TPU moat" story (see INF-20).

**INF-08 [corroborated (BK); medium confidence] Broadcom orders tied to Anthropic.** On its December 2025 (fiscal Q4 2025) earnings call, Broadcom said:
- the previously undisclosed roughly $10B custom-accelerator customer was Anthropic;
- Anthropic had placed an additional order of about $11B for Ironwood-based TPU racks, for delivery in late 2026 [17] (BK).

So some external TPU supply flows as Broadcom-built rack sales, not only as Google Cloud rentals. This has implications for how much of the value Google captures (inference).

**INF-09 [estimate (press report); BK, medium confidence] Meta TPU talks.** In late November 2025, The Information reported that Meta was in talks to:
- rent TPUs via Google Cloud from 2026; and
- potentially deploy TPUs in its own data centers from 2027, in a deal worth billions [16].

Nvidia shares fell on the report. Nvidia publicly responded that it was "a generation ahead of the industry" (BK). **This workstream found no confirmation of a signed Meta–Google TPU contract as of 2026-12-17.** Status unresolved.

**INF-10 [corroborated (BK); medium confidence] Google placing TPUs outside its own data centers.**
- During 2025 Google began offering TPUs through third-party "neocloud" and data-center partners. Most notably, it backstopped Fluidstack leases at former bitcoin-mining sites (TeraWulf, Cipher Mining) and took equity warrants (BK).
- Reports also said OpenAI rented some Google TPUs in mid-2025, though it later said it had no plans to deploy them at scale (BK).
- Inference: these moves mark a strategic shift from "TPUs only inside Google Cloud" toward merchant-style distribution.

**INF-11 [estimate; low confidence (BK, not re-verified)] Analyst TPU cost-advantage estimates.**
- SemiAnalysis (late 2025, "TPUv7" analysis) estimated that Ironwood's all-in total cost of ownership (TCO) per chip is substantially lower than Nvidia GB200/GB300 systems. It put the advantage at roughly 40%+ for Google internally and a smaller but still large amount (around 30%+) for external customers buying through Google Cloud [18] (BK).
- Sell-side analysts (for example Morgan Stanley, December 2025) published scenarios valuing external TPU sales in the tens of billions of dollars of potential annual revenue by 2027–28 (BK, low confidence).
- **These are third-party estimates.** I could not retrieve the exact figures this session, so no precise number is entered in the quantitative table.
- The usual mechanism is avoiding Nvidia's data-center gross margin (about 70–75%), which the "Nvidia tax" framing refers to (inference based on Nvidia's reported margins, BK).

### C. Capex and data-center buildout

**INF-12 [confirmed (BK; Alphabet filings), medium-high confidence] 2024 capex actual.** Alphabet's 2024 capital expenditures were about **$52.5B**, up from about $32B in 2023. Spending was mainly on technical infrastructure: servers, then data centers and networking [5].

**INF-13 [confirmed (BK; Alphabet earnings calls), medium confidence] 2025 capex guidance path.** Alphabet raised its 2025 guidance through the year:
- **$75B** (February 2025);
- **$85B** (July 2025);
- **$91–93B** (October 2025) [5].

The reported 2025 full-year actual was in the low $90Bs (BK, medium-low confidence on the exact figure). Management attributed the increases to Cloud demand and capacity constraints.

**INF-14 [vendor_claim (BK); medium confidence] 2026 capex guidance.** With Q4 2025 results (2026-02-04), Alphabet guided **2026 capex to $175B–$185B**, roughly double 2025 [5][6] (BK).

**INF-15 [vendor_claim via secondary headline; low confidence] Late-2026 capex trajectory.**
- Coverage of Alphabet's Q3 2026 results (2026-10-28) recorded by the sibling adoption dossier includes a GuruFocus headline: "…Cloud Revenue Doubles, Gemini Hits 1 Billion Users and **Capex Surges Toward $205 Billion**" [9].
- If accurate, 2026 capex guidance was raised from $175–185B to about $205B.
- I could **not** verify the exact figure, whether it is guidance or a run-rate, or any 2027 guidance.
- Distinguish: this guidance was set before Neon launched (2026-11-18) and reflects the whole AI and Cloud program.

**INF-16 [corroborated at headline level; low-medium confidence] Google Cloud growth in Q3 2026.**
- Two independent secondary sources recorded by sibling 04 say Google Cloud revenue roughly **doubled** year over year in Q3 2026. AICoder headline: "Google Cloud up 103%". GuruFocus: "Cloud revenue doubles" [8][9].
- CNBC coverage and Alphabet's earnings release are also cited [7][10].
- The absolute revenue, operating margin and backlog for Q3 2026 were not retrievable this session.
- Pre-period baseline (BK, medium confidence): Cloud revenue was about $15.2B (+34%) in Q3 2025 and about $17.7B (+48%) in Q4 2025. Backlog was about $155B at Q3 2025 and reported at about $240B at Q4 2025 [5][6].
- Inference: Cloud demand is the main monetisation channel for the infrastructure advantage, and it was accelerating **before** Neon.

**INF-17 [vendor_claim (BK); medium confidence] Data-center buildout announcements (2025).** Google announced multi-billion-dollar regional builds, including:
- about $40B in Texas through 2027;
- about $25B across the PJM grid region;
- $9B each in Oklahoma, Virginia and South Carolina;
- a roughly $15B, gigawatt-scale AI hub in Visakhapatnam, India;
- about €5.5B in Germany [5] (BK).

**Total Google data-center capacity in GW is not publicly disclosed** and was not found. Anthropic's "well over 1 GW" in 2026 [4] is the only hard GW figure tied to TPUs found here.

### D. Inference cost and efficiency trends

**INF-18 [vendor_claim (BK; Google technical paper), medium-high confidence] Energy per prompt.**
- In August 2025 Google published a methodology paper and blog post on Gemini inference. It reported that the **median Gemini Apps text prompt used about 0.24 Wh**, about 0.03 gCO2e and about 0.26 mL of water.
- Over 12 months (May 2024 to May 2025), **energy per median prompt fell 33x** and **carbon footprint per prompt fell 44x**. Google attributed this to model, software and hardware (TPU) efficiency [15].
- This is a vendor methodology. Critics noted it uses the median prompt and Google's market-based carbon accounting (BK).

**INF-19 [vendor_claim (BK); medium confidence] Serving-cost reductions.**
- Alphabet management said in 2024 that the machine cost of serving generative-AI Search results had fallen about **80%** in roughly a year, through hardware, engineering and model improvements [5] (BK).
- On later earnings calls, management described further large reductions in Gemini serving unit costs (BK, low confidence on the exact percentage, so no number is given).
- Neon-specific: Google's launch claim is **32% lower cost per task than Gemini 4 Carbon** at the default high level (sibling 01/02). Independent Artificial Analysis data show Neon (high) at about $3.74 per index task vs Carbon (high) at $7.76 (sibling 02, TEC). These are **price-based** cost-per-task metrics. They reflect Google's pricing decisions, not disclosed serving cost.

**INF-20 [vendor_claim; corroborated by sibling data] Inference scale.**
- Google's first-party API throughput rose from about 7B tokens/min (Q3 2025) to about 10B (Q4 2025), about 16B (Q1 2026), about 22B (Q2 2026) and **about 32B tokens/min (Q3 2026)** [7][8][11][12].
- Monthly tokens across all surfaces reached about 3.2 quadrillion by May 2026 (sibling 04).
- Inference: serving this volume at Neon/Hydrogen price points (Hydrogen $1.50/$7.50) without visible capacity rationing on the core API implies a large, low-cost serving fleet. There *were* quota complaints for Neon in Antigravity and AI Pro (sibling 04), which suggests capacity or margin management at the consumer and agent layer.

### E. Vertical integration vs Nvidia-dependent competitors

**INF-21 [inference, based on INF-07–INF-11 and competitor disclosures] Structural position.**
- Google is the only frontier lab that owns chip design (with Broadcom and MediaTek as partners), data centers, the model and mass distribution.
- Competitors depend more on Nvidia or on partners:
  - **OpenAI:** the Stargate joint venture (announced 2025-01-21, $500B / 10 GW ambition) [19]. A September 2025 letter of intent with Nvidia for 10 GW and up to $100B of Nvidia investment [20]. A 6 GW AMD agreement and a 10 GW custom-accelerator program with Broadcom (October 2025). A $38B AWS deal (November 2025) (BK).
  - **Microsoft:** primarily Nvidia, with its own Maia accelerators (BK).
  - **Meta:** Nvidia plus in-house MTIA, and the TPU talks above.
  - **Anthropic:** deliberately **multi-platform**: Google TPUs, AWS Trainium (Project Rainier) and Nvidia GPUs. It added a Microsoft Azure / Nvidia arrangement in November 2025: $30B Azure compute commitment, up to 1 GW, and up to $5B / $10B investments by Microsoft and Nvidia [21] (BK).
- Implication: Google's per-token cost floor is plausibly the lowest in the industry. However, by 2027–28 OpenAI (Broadcom ASIC) and Anthropic/AWS (Trainium) will also have non-Nvidia silicon. The size of Google's lead over time is uncertain.

**INF-22 [inference] The "coopetition" paradox.** The Anthropic deal (INF-07/08) means Google's TPU advantage is partly **leased to its strongest model competitor**. Anthropic's Claude Fable 5.2 led the Artificial Analysis index above Neon in December 2026 (sibling 03). For Alphabet, this hedges the outcome: it earns Cloud revenue whichever lab wins. It also weakens the claim that TPUs give *Gemini* an exclusive edge. The advantage accrues to Alphabet the company more than to Gemini the product.

**INF-23 [inference] Linking infrastructure to Neon's economics.**
- Neon is priced at $3/$15. That is 25% below Carbon/Argon after 2026-12-01, below Opus 5.5 ($4/$20), and well below GPT-6.3 Astra and Fable 5.2 ($8/$40) (siblings 01/03).
- A lab with a structurally lower serving cost can sustain such pricing with positive gross margin. A lab renting Nvidia capacity may have to subsidise.
- Two observations temper this:
  - Neon is token-hungry: about 15% more output tokens than Carbon at xhigh, and a reported 283M output tokens across the AA index vs a 65.1M median (siblings 02/03). That erodes the per-task advantage.
  - GPT-6.3 Astra reached $6.13 per AA task vs Neon's $6.44 (sibling 03) despite OpenAI's heavier reliance on Nvidia.
- So list price and cost per task are only loosely tied to hardware cost. **The infrastructure advantage shows up more clearly in Alphabet's ability to fund $175–205B of capex from operating cash flow than in any single model's benchmark-cost position.**

**INF-24 [forecast] Sustainability of the advantage.** Forward-looking judgement, conditional on unverified 2026 data:
- The advantage is likely to persist through 2027, given TPU generational cadence, Ironwood scale-out and the Anthropic volume commitment.
- Key risks:
  1. Depreciation from 2025–26 capex will pressure margins if Cloud and AI revenue growth slows.
  2. Competitor ASICs (OpenAI–Broadcom, Trainium 3, Maia) narrow the cost gap.
  3. Power and grid constraints limit GW deployment regardless of chip advantage.
  4. External TPU sales could cannibalise Gemini's differentiation (INF-22).

**INF-25 [inference] Neon-specific vs broader effects.** None of the infrastructure facts above was caused by Neon:
- the TPU generations;
- the Anthropic/Meta/Broadcom deals;
- capex guidance (set by October 2026, before Neon's 2026-11-18 launch);
- tokens/min growth through Q3 2026.

Neon's contribution is as a **demand-side proof point**: a near-frontier model at mid-tier pricing that helps fill TPU capacity profitably. It cannot yet be measured, because no post-Neon Alphabet financial disclosure exists before Q4 2026 results (expected about early February 2027).

---

## Quantitative Data

| # | Metric | Entity | Value | Unit | As of | Classification | Basis | Source |
|---|---|---|---|---|---|---|---|---|
| 1 | Peak compute per chip (FP8) | TPU v7 Ironwood | 4,614 | TFLOPS | 2025-04-09 | vendor_claim | BK | [1] |
| 2 | HBM capacity per chip | TPU v7 Ironwood | 192 | GB | 2025-04-09 | vendor_claim | BK | [1] |
| 3 | HBM bandwidth per chip | TPU v7 Ironwood | 7.2 | TB/s | 2025-04-09 | vendor_claim | BK | [1] |
| 4 | Max chips per pod | TPU v7 Ironwood | 9,216 | chips | 2025-04-09 | vendor_claim | BK | [1] |
| 5 | Pod peak compute (FP8) | TPU v7 Ironwood | 42.5 | exaflops | 2025-04-09 | vendor_claim | BK | [1] |
| 6 | Perf/watt vs Trillium | TPU v7 Ironwood | 2 | x | 2025-04-09 | vendor_claim | BK | [1] |
| 7 | Power efficiency vs first Cloud TPU (2018) | TPU v7 Ironwood | ~30 | x | 2025-04-09 | vendor_claim | BK | [1] |
| 8 | Peak compute per chip vs v5e | TPU v6e Trillium | 4.7 | x | 2024-05-14 | vendor_claim | BK | [2] |
| 9 | Energy-efficiency gain vs v5e | TPU v6e Trillium | 67 | % | 2024-05-14 | vendor_claim | BK | [2] |
| 10 | Peak compute per chip (bf16) | TPU v5p | 459 | TFLOPS | 2023-12-06 | vendor_claim | BK | [3] |
| 11 | Chips per pod | TPU v5p | 8,960 | chips | 2023-12-06 | vendor_claim | BK | [3] |
| 12 | External TPU commitment | Anthropic (Google Cloud) | 1,000,000 (up to) | TPUs | 2025-10-23 | confirmed | BK, primary | [4] |
| 13 | Capacity coming online in 2026 | Anthropic TPU deal | >1 | GW | 2025-10-23 | confirmed | BK, primary | [4] |
| 14 | Broadcom custom-accelerator order (initial) | Anthropic | ~10 | USD bn | 2025-12 | corroborated | BK | [17] |
| 15 | Broadcom additional order (Ironwood racks) | Anthropic | ~11 | USD bn | 2025-12 | corroborated | BK | [17] |
| 16 | Capex, actual | Alphabet | ~52.5 | USD bn | FY2024 | confirmed | BK (10-K) | [5] |
| 17 | Capex guidance (initial) | Alphabet | 75 | USD bn | 2025-02 | confirmed | BK | [5] |
| 18 | Capex guidance (raised) | Alphabet | 85 | USD bn | 2025-07 | confirmed | BK | [5] |
| 19 | Capex guidance (raised, low end) | Alphabet | 91 | USD bn | 2025-10 | confirmed | BK (range $91–93B) | [5] |
| 20 | Capex guidance 2026 (low end) | Alphabet | 175 | USD bn | 2026-02-04 | vendor_claim | BK (range $175–185B) | [5][6] |
| 21 | Capex guidance 2026 (high end) | Alphabet | 185 | USD bn | 2026-02-04 | vendor_claim | BK | [5][6] |
| 22 | Capex 2026 trajectory ("toward") | Alphabet | ~205 | USD bn | 2026-10-28 | vendor_claim (headline only; low confidence) | sibling-recorded | [9] |
| 23 | Google Cloud revenue growth YoY | Google Cloud | ~103 | % | Q3 2026 | corroborated (headline level; low-medium) | sibling-recorded | [8][9] |
| 24 | Google Cloud revenue | Google Cloud | ~15.2 | USD bn | Q3 2025 | confirmed | BK | [5] |
| 25 | Google Cloud revenue | Google Cloud | ~17.7 | USD bn | Q4 2025 | confirmed | BK (medium) | [5][6] |
| 26 | Google Cloud backlog | Google Cloud | ~155 | USD bn | Q3 2025 | confirmed | BK (medium) | [5] |
| 27 | Google Cloud backlog | Google Cloud | ~240 | USD bn | Q4 2025 | vendor_claim | BK (medium-low) | [6] |
| 28 | First-party API throughput | Google models | ~7 | bn tokens/min | Q3 2025 | vendor_claim | sibling-recorded | [12] |
| 29 | First-party API throughput | Google models | ~32 | bn tokens/min | Q3 2026 | vendor_claim | sibling-recorded | [7][8] |
| 30 | Monthly tokens, all surfaces | Google | ~3.2 | quadrillion/month | 2026-05 | vendor_claim | sibling-recorded | [24] |
| 31 | Energy per median Gemini Apps text prompt | Gemini Apps | 0.24 | Wh | 2025-05 | vendor_claim | BK | [15] |
| 32 | Reduction in energy per prompt (12 mo) | Gemini Apps | 33 | x | 2025-05 | vendor_claim | BK | [15] |
| 33 | Reduction in carbon per prompt (12 mo) | Gemini Apps | 44 | x | 2025-05 | vendor_claim | BK | [15] |
| 34 | Reduction in AI-Search serving cost | Google Search (SGE/AIO) | ~80 | % | 2024 | vendor_claim | BK (medium) | [5] |
| 35 | Neon cost per task vs Carbon (high) | Gemini 4 Neon | -32 | % | 2026-11-18 | vendor_claim | sibling-recorded | [24] |
| 36 | AA cost per index task (high) | Gemini 4 Neon / Carbon | 3.74 / 7.76 | USD/task | 2026-11 | corroborated / confirmed (AA) | sibling-recorded | [24] |
| 37 | OpenAI Stargate headline commitment | OpenAI/SoftBank/Oracle | 500 | USD bn | 2025-01-21 | vendor_claim | BK | [19] |
| 38 | OpenAI–Nvidia LOI capacity | OpenAI | 10 | GW | 2025-09-22 | vendor_claim | BK | [20] |
| 39 | Anthropic Azure compute commitment | Anthropic | 30 | USD bn | 2025-11-18 | vendor_claim | BK | [21] |

Not entered (could not source precisely): SemiAnalysis TPU vs GB200/GB300 TCO percentages, Morgan Stanley TPU unit and revenue scenarios, total Google data-center GW, TPU v8 specs, 2026 actual capex, 2027 capex guidance, Q3 2026 absolute Cloud revenue and backlog.

---

## Pre-release vs Post-release observations (Neon launch 2026-11-18)

| Dimension | Pre-Neon (to 2026-11-17) | Post-Neon (2026-11-18 to 2026-12-17) | Attributable to Neon? |
|---|---|---|---|
| TPU hardware | Ironwood GA (November 2025); v8 reports (unverified) | No new TPU disclosure found in this session | No |
| External TPU demand | Anthropic up to 1M TPUs / >1 GW (October 2025); Broadcom orders; Meta talks (November 2025) | No new deal found (search budget exhausted) | No |
| Capex | 2026 guide $175–185B, reportedly heading toward about $205B by Q3 2026 | No new guidance until Q4 2026 results (about February 2027) | No |
| Cloud growth | About 2x YoY in Q3 2026 (headline level) | No disclosure yet | No |
| Inference scale | About 32B tokens/min (Q3 2026) | Neon reportedly about 100T cumulative tokens in about 2 weeks (vendor_claim, sibling 04) | Partly (demand signal) |
| Unit economics shown to customers | Carbon/Argon $2/$10 intro, then $4/$20 | Neon at $3/$15; AA cost per task about half of Carbon at high | Yes (pricing choice), but the cost basis is not disclosed |

---

## Contradictions

1. **Capex 2026 figure.** The February 2026 guidance of $175–185B (BK) differs from the "toward $205B" headline at Q3 2026 (sibling-recorded) [5][6][9]. This may be a mid-year raise rather than a contradiction. Unverified.
2. **Scale of Cloud growth.** "Google Cloud up 103%" (AICoder) is very large relative to the roughly 34–48% growth rates of 2025 (BK). Both secondary headlines agree on roughly doubling, but the underlying definition (revenue vs operating income) was not checked [8][9].
3. **Cost-per-task framing vs hardware cost.** Google's "32% lower cost per task" and the scouting lead's "50–80% lower" are **price-based** comparisons. They do not show serving cost. GPT-6.3 Astra matched Neon's AA cost per task despite running mainly on Nvidia/partner hardware (sibling 03). This contradicts any simple claim that TPUs translate directly into product-level cost leadership.
4. **"Moat" vs leasing to rivals.** TPUs are described as Google's moat. Yet Google is selling or leasing up to 1M of them to Anthropic, whose Fable 5.2 outranks Neon [4][sibling 03].
5. **Ironwood "42.5 exaflops"** was compared by Google with supercomputer figures measured at different precision (FP8 vs FP64), a comparison widely criticised (BK).

---

## Limitations

- **No live searches were performed by this workstream** (session search budget exhausted, with 0 of 3 attempted queries executed). Direct page fetches are blocked.
- "BK" findings come from background knowledge up to about June 2026. Exact figures (for example backlog, the 2025 capex actual, the Broadcom order sizes and the SemiAnalysis TCO deltas) could be off and need re-verification against primary sources.
- Sibling-recorded sources were cited without re-reading the pages. Some are low-tier aggregators (AICoder, GuruFocus).
- Some source URLs for BK items (marked "URL not re-verified" in Sources) are given as best-known canonical locations or publisher roots, not checked links.
- No information was obtained for June–December 2026 on TPU v8, new external TPU deals, data-center GW totals, Q2/Q3 2026 capex actuals or 2027 guidance.
- Google does not disclose TPU unit volumes, TPU cost, internal serving cost per token or the hardware used for specific models. Any cost-advantage figure is therefore an outside estimate.

---

## Unresolved Questions

1. Was an eighth-generation TPU (reported codenames Sunfish/Zebrafish, or a "TPU 8" training/inference split) officially announced in 2026? If so, what are its specs, perf/watt and availability date?
2. What TPU generation(s) were used to train Gemini 4 Argon/Carbon (and hence Neon), and to serve Neon? Does the Argon model card name Ironwood?
3. What is Alphabet's exact 2026 capex guidance as of Q3 2026 (is about $205B confirmed)? What are the 2026 year-to-date actuals, and what is the 2027 outlook?
4. What were Q3 2026 Google Cloud revenue, operating margin and backlog in absolute terms?
5. Has Meta signed a TPU rental or purchase agreement? Have other external customers (for example OpenAI, xAI, SSI, Apple, neoclouds) signed material TPU deals in 2026?
6. Did Anthropic expand its Google/Broadcom TPU commitment in 2026? There is an unverified recollection of a multi-gigawatt expansion for capacity from 2027. What are the GW and dollar figures?
7. What is Google's total AI data-center power capacity (GW) online and contracted?
8. What do current (2026) independent estimates say about TPU vs Nvidia Blackwell/Rubin TCO (SemiAnalysis, Morgan Stanley, Bernstein, Epoch AI)?
9. Has Google updated its per-prompt energy or serving-cost disclosures for Gemini 3/4 (after the August 2025 paper)?
10. Did Alphabet attribute any Q4 2026 Cloud or API momentum to Neon specifically? This is only answerable after about February 2027.
11. How does Alphabet's rising depreciation from the 2025–26 capex affect Google Services and Cloud operating margins in 2026–27?

---

## Sources

Status key: **S** = recorded by a sibling dossier in this project from live search (not re-read here). **BK** = cited from background knowledge (pre-June 2026), with the URL given as the best-known canonical location and **not re-verified this session**.

1. "Ironwood: The first Google TPU for the age of inference" — Google (The Keyword) — 2025-04-09 — https://blog.google/products/google-cloud/ironwood-tpu-age-of-inference/ [BK]
2. "Introducing Trillium, sixth-generation TPUs" — Google Cloud Blog — 2024-05-14 — https://cloud.google.com/blog/products/compute/introducing-trillium-6th-gen-tpus [BK]
3. "Introducing Cloud TPU v5p and AI Hypercomputer" — Google Cloud Blog — 2023-12-06 — https://cloud.google.com/blog/products/ai-machine-learning/introducing-cloud-tpu-v5p-and-ai-hypercomputer [BK]
4. "Expanding our use of Google Cloud TPUs and Services" — Anthropic — 2025-10-23 — https://www.anthropic.com/news/expanding-our-use-of-google-cloud-tpus-and-services [BK]
5. Alphabet Investor Relations: Form 10-K 2024, quarterly earnings releases and call transcripts for 2024–2025 — Alphabet — 2024–2026 — https://abc.xyz/investor/ [BK]
6. "Q4 earnings call: Remarks from our CEO" (Q4 2025) — Google blog — 2026-02-04 — https://blog.google/inside-google/message-ceo/alphabet-earnings-q4-2025/ [S; 2026 capex figure from BK]
7. "Alphabet Announces Third Quarter 2026 Results" (earnings release PDF) — Alphabet — 2026-10-28 — https://s206.q4cdn.com/479360582/files/doc_news/2026/Oct/28/attachments/2026q3-alphabet-earnings-release.pdf [S]
8. "Alphabet Q3 2026: revenue up 25%, Google Cloud up 103%, first-party model APIs near 32B tokens per minute" — AICoder — 2026-10-28 — https://aicoder.com/news/news-20261028-alphabet-q3-2026-google-cloud-103-percent-32b-tokens-per-minute-gemini-app-1b-users [S]
9. "Alphabet Inc (GOOG) Q3 2026 Earnings Call Highlights: Cloud Revenue Doubles, Gemini Hits 1 Billion Users and Capex Surges Toward $205 Billion" — GuruFocus — 2026-10 — https://www.gurufocus.com/news/9149651/alphabet-inc-goog-q3-2026-earnings-call-highlights-cloud-revenue-doubles-gemini-hits-1-billion-users-and-capex-surges-toward-205-billion [S]
10. Alphabet Q3 2026 earnings coverage — CNBC — 2026-10-28 — https://www.cnbc.com/2026/10/28/alphabet-googl-earnings-q3-2026.html [S]
11. "Q1 2026 earnings call: Remarks from our CEO" — Google blog — 2026-04-29 — https://blog.google/company-news/inside-google/message-ceo/alphabet-earnings-q1-2026/ [S]
12. "Q2 2026 earnings call: Remarks from our CEO" — Google blog — 2026-07-22 — https://blog.google/company-news/inside-google/message-ceo/alphabet-earnings-q2-2026/ ; Q3 2025 remarks https://blog.google/inside-google/message-ceo/alphabet-earnings-q3-2025/ [S]
13. "Gemini 4 Neon – Model Card" — Google DeepMind — 2026-11-18 — https://deepmind.google/models/model-cards/gemini-4-neon/ [S]
14. "Gemini 4 Argon – Model Card" — Google DeepMind — 2026-09-30 — https://deepmind.google/models/model-cards/gemini-4-argon/ [S]
15. "Measuring the environmental impact of delivering AI at Google scale" (blog and technical paper on Gemini inference energy) — Google Cloud Blog / Google — 2025-08-21 — https://cloud.google.com/blog/products/infrastructure/measuring-the-environmental-impact-of-ai-inference [BK]
16. Report on Meta talks to use Google TPUs (rent from 2026, own data centers from 2027) — The Information (widely re-reported by Reuters, CNBC) — 2025-11-24/25 — https://www.theinformation.com/ (article URL not re-verified) [BK]
17. Broadcom fiscal Q4 2025 earnings call (Anthropic as roughly $10B customer; additional roughly $11B order) — Broadcom — 2025-12-11 — https://investors.broadcom.com/ (transcript URL not re-verified) [BK]
18. "TPUv7: Google Takes a Swing at the King" (TCO analysis) — SemiAnalysis — 2025-11 — https://newsletter.semianalysis.com/ (article URL not re-verified) [BK]
19. "Announcing The Stargate Project" — OpenAI — 2025-01-21 — https://openai.com/index/announcing-the-stargate-project/ [BK]
20. "OpenAI and NVIDIA announce strategic partnership to deploy 10 gigawatts of NVIDIA systems" — OpenAI / NVIDIA — 2025-09-22 — https://openai.com/index/openai-nvidia-systems-partnership/ [BK]
21. "Microsoft, NVIDIA and Anthropic announce strategic partnerships" — Anthropic / Microsoft — 2025-11-18 — https://www.anthropic.com/news/microsoft-nvidia-anthropic-announce-strategic-partnerships [BK]
22. Gemini 3 Pro Model Card (training hardware: TPUs) — Google DeepMind — 2025-11 — https://storage.googleapis.com/deepmind-media/Model-Cards/Gemini-3-Pro-Model-Card.pdf [BK]
23. Ironwood general availability and Axion VMs announcement — Google Cloud Blog — 2025-11-06 — https://cloud.google.com/blog/products/compute/ironwood-tpus-and-new-axion-based-vms-for-your-ai-workloads [BK]
24. Sibling project dossiers (internal cross-references for Neon pricing, cost per task, token usage and adoption): /home/user/Australia-Game-/research/gemini-4-neon/dossiers/01-release-intelligence.md ; 02-technical-advancement.md ; 03-competitive-intelligence.md ; 04-adoption-reception.md [S]

---

## Independent Verification

**Verifier:** an independent adversarial fact-check pass, run 2026-12-17.

**Evidence base.** Only **4 fresh WebSearch queries** ran before the shared session search budget ran out. They covered:
- Ironwood specs;
- Ironwood GA and Axion;
- Trillium specs and GA;
- TPU v5p specs.

All later queries were refused. They would have covered the 2x/30x perf-per-watt claims, TPU v8, the Anthropic TPU deal, the Broadcom orders, Meta, and others. The quarantine rule below therefore applies to them.

Where a fresh search was impossible, I cross-checked against **sibling dossiers that cite primary filings**, mainly 07-financial (SEC 8-K and 10-Q exhibits) and 02/03 (Artificial Analysis pages). Those sibling checks are **not independent fresh searches** and are labelled "sibling-checked". Every claim that rests only on background knowledge (BK) and could be checked in neither way stays **unverified**.

### Verdict counts (25 findings)

| Verdict | Count | IDs |
|---|---|---|
| verified | 1 | INF-25 |
| partially_verified (several with numeric or framing corrections) | 15 | INF-01, 02, 03, 04, 06, 07, 12, 13, 14, 15, 16, 19, 20, 22, 23 |
| reclassify | 2 | INF-05 (disputed to unverified/estimate), INF-10 (corroborated to unsourced BK, unverified) |
| unverified | 7 | INF-08 (label should drop from corroborated), 09, 11, 17, 18, 21, 24 |
| refuted | 0 | none |

Total: 25. **No finding was outright refuted.** Several, however, carry material numeric or framing errors, listed below.

### Corrections and material issues

1. **INF-01: Ironwood HBM bandwidth is wrong.** The Google Ironwood post states **7.37 TB/s** per chip, 4.5x Trillium. The dossier's "about 7.2 TB/s" is wrong. Correct quant row #3 to 7.37.
   - Confirmed fresh: 4,614 TFLOPS, 192 GB (6x Trillium), 9,216 chips per pod, 42.5 EF, and the El Capitan "1.7 EF" comparison.
   - Google's table labels per-chip peaks as FP8, emulated for v4/v5p and native for Ironwood.
   - Not re-checked (search refused): the "2x perf/watt vs Trillium" and "~30x vs first Cloud TPU" figures.
2. **INF-02: GA date overstated.** The 2025-11-06 Google Cloud post is *headlined* "Announcing Ironwood TPUs General Availability". Its body, however, said GA would come "in the coming weeks". Constellation Research and Yahoo Finance reported it the same way.
   - So 2025-11-06 is the **GA announcement**, not a verified GA date.
   - Axion N4A was **in preview**, not GA.
   - Anthropic's role is confirmed: Anthropic's head of compute is quoted in the post, and VentureBeat cites the "up to one million TPUs" plan.
3. **INF-03: Trillium details partly confirmed.**
   - Confirmed: **GA on 2024-12-11**; 4.7x peak compute per chip vs v5e on a **bf16 basis** (Google spokesperson via The Register); 67% better energy efficiency vs v5e.
   - The Gemini 2.0 training link is confirmed via press (TechRadar). I did not confirm it in Google's GA post.
   - Not re-checked: 2x HBM and 2x ICI.
4. **INF-04: v5p details confirmed, with caveats.**
   - Confirmed: 459 TFLOPS bf16 per chip and 8,960-chip pods (Google docs).
   - The 2.8x figure is vs **TPU v4**. Google normalised it per chip on GPT-3 175B. The Register reports the 2.8x may depend on INT8, so treat it as a benchmark-specific vendor claim.
   - Google says the largest single schedulable job is 6,144 chips, not 8,960.
   - Not re-checked: v5e (August 2023) and the ">20x v5e to Ironwood" inference.
5. **INF-05: label is wrong.** "Disputed" requires conflicting sources, and none was found. Reclassify as **unverified / estimate (2025 press reports)**. TPU v8 status in 2026 remains **unresolved**, because my search was refused.
6. **INF-08: label is wrong.** "Corroborated" is unsupported: no transcript was retrieved by the researcher or by me. Downgrade to **unverified (BK)** until the Broadcom FQ4-2025 transcript is checked. Quant rows #14–15 ($10B / $11B) should be labelled unverified.
7. **INF-10: label is wrong.** It is labelled "corroborated" with **zero source URLs**. Reclassify as **unverified background knowledge**. Fluidstack, TeraWulf, Cipher and OpenAI TPU rentals were not checked.
8. **INF-15: guidance figures need correcting (sibling-checked against 07-financial, which cites call transcripts and the 8-K).**
   - 2026 capex guidance moved **$175–185B (Feb 2026) → $180–190B (Apr 2026) → $195–205B (reaffirmed at Q3 on 2026-10-28)**.
   - "Toward $205B" is the **top of a $195–205B guidance range**, not a run-rate.
   - The statement "No 2027 guidance was found" is **incomplete**. Management said 2027 capex will "**increase significantly**". This is qualitative guidance; numbers are due with Q4 2026 results.
   - Quant row #22 should read "2026 capex guidance $195–205B (high end 205)", classified vendor_claim (company guidance), medium confidence.
9. **INF-16: Q3 2026 figures are known and the label is too weak.** The statement that the Q3 2026 absolute figures "are unknown" is **wrong**. Sibling 07 (SEC 8-K Ex. 99.1 and 10-Q) gives:
   - Google Cloud revenue **$30.7B (+103% YoY)**;
   - Cloud operating income **$11.1B**;
   - Cloud backlog **$560.8B** at 2026-09-30, within total RPO of $567.7B, which includes a $16.8B related-party Crux AI agreement;
   - backlog path: $155B (Q3 2025), $240B (Q4 2025), more than $460B (Q1 2026), $514B (Q2 2026).

   The 2025 baselines ($15.2B, and $17.7B at +48%) also match sibling 07. Reclassify from "corroborated (headline level, low)" to **confirmed (filing)**, sibling-checked.
10. **INF-20: source attribution is wrong.** Siblings 04 and 05 found that "~32B tokens/min (Q3 2026)" appears **only in secondary summaries**, not in the primary Q3 2026 earnings release. The dossier cites that release PDF. Re-label as **vendor_claim (secondary-only)**.
11. **INF-23: outdated figure and an unequal comparison.**
    - "$175–205B of capex" should be updated to the current **$195–205B** guidance.
    - The $6.13 (Astra, max) vs $6.44 (Neon, **xhigh**) comparison is confirmed by AA (sibling 02/03). It compares different effort settings, though: Neon at high is about $3.74 per task.
    - The "283M output tokens" verbosity figure is **disputed**. Siblings 02/03 could not trace it to AA. The +15% tokens vs Carbon (AA) is the safer basis.
12. **INF-19: only the Neon figures were checked.**
    - The Neon 32% claim (vendor) and the AA $3.74 (via secondary) / $7.76 (AA) figures match siblings 02/03.
    - The 2024 "80% lower AI-Search serving cost" was **not re-checked**.
13. **INF-12, 13, 14: partially checked via sibling 07.**
    - FY2024 capex of about $52.5B matches sibling 07, which cites the Q4 2024 8-K.
    - **FY2025 actual capex was $91.4B**, per sibling 07 citing the Q4 2025 call.
    - Feb 2026 guidance of $175–185B matches sibling 07.
    - Not re-checked: the 2025 path ($75B → $85B → $91–93B) and the 2023 figure of about $32B.

### Unverified (no fresh evidence obtainable this pass)

These keep their BK status and should not be cited as fact without re-checking:
- INF-07: the GW figure and the "tens of billions" deal value. The 1M-TPU figure is independently echoed by VentureBeat.
- INF-08, INF-09, INF-10, INF-11, INF-17, INF-18.
- The competitor facts in INF-21.
- INF-24, which is a forecast and not testable.

### Missed findings (added by the verifier)

- **INF-X01 [vendor_claim]** At the November 2025 launch, Google claimed Ironwood delivers **10x peak performance vs TPU v5p** and **more than 4x per-chip performance vs Trillium** for training and inference. Superpods scale to 9,216 chips. (Google Cloud blog; HPCwire; VentureBeat.)
- **INF-X02 [vendor_claim]** Trillium GA (2024-12-11) claimed **up to 2.5x training performance per dollar and up to 1.4x inference performance per dollar** vs v5e. Per-dollar figures matter more for the "cost advantage" argument than peak FLOPS. (Google Cloud blog, "Trillium TPU is GA"; InfoQ.)
- **INF-X03 [corroborated, sibling-checked]** Q3 2026 capex was **$51.4B** and free cash flow **−$9.1B**, the first negative-FCF quarter flagged in coverage. This bears directly on whether the infrastructure advantage turns into *sustainable economic* advantage, and it predates Neon. (Sibling 07: GuruFocus, PrimeXBT, StockTitan.)
- **INF-X04 [confirmed via filing, sibling-checked]** Cloud backlog reached **$560.8B** (2026-09-30), up from $155B a year earlier. It includes a **$16.8B related-party Crux AI** agreement, and "just over 55%" is to be recognised within 24 months. This is the strongest evidence of monetisable infrastructure demand, and it predates Neon. (SEC 10-Q via sibling 07.)
- **INF-X05 [vendor_claim]** Alphabet said 2027 capex will "**increase significantly**" over the 2026 guidance of $195–205B. (Q3 2026 call coverage via sibling 07.)
- **INF-X06 [corroborated, sibling-checked]** GOOGL fell **12.6%** on 2026-10-29, its worst one-day close since listing. The cause was a Q3 profit miss and AI-capex concerns. This shows market scepticism about capex returns before Neon launched. (StockTitan; Benzinga, via sibling 07.)
- **INF-X07 [vendor_claim / critique]** At launch, The Register reported v5p list pricing of **$4.20 per chip-hour vs $3.22 for v4**. Per-chip price rose across generations even as Google claimed perf-per-dollar gains.

### Verification sources (fresh searches this pass)

V1. "Ironwood: The first Google TPU for the age of inference" — Google — 2025-04-09 — https://blog.google/innovation-and-ai/infrastructure-and-cloud/google-cloud/ironwood-tpu-age-of-inference/
V2. "Announcing Ironwood TPUs General Availability and new Axion VMs" — Google Cloud Blog — 2025-11-06 — https://cloud.google.com/blog/products/compute/ironwood-tpus-and-new-axion-based-vms-for-your-ai-workloads/
V3. "Google Cloud's Ironwood ready for general availability" — Constellation Research — 2025-11 — https://www.constellationr.com/blog-news/insights/google-clouds-ironwood-ready-general-availability
V4. "Google's Latest AI Chip Puts the Focus on Inference" — Yahoo Finance — 2025-11 — https://finance.yahoo.com/news/googles-latest-ai-chip-puts-114200695.html
V5. "Google debuts AI chips with 4x performance boost, secures Anthropic megadeal" — VentureBeat — 2025-11 — https://venturebeat.com/infrastructure/google-debuts-ai-chips-with-4x-performance-boost-secures-anthropic-megadeal
V6. "Google Cloud introduces Ironwood TPU and new Axion instances" — HPCwire — 2025-11 — https://www.hpcwire.com/off-the-wire/google-cloud-introduces-ironwood-tpu-and-new-axion-instances-for-large-scale-ai/
V7. "Announcing the general availability of Trillium" — Google Cloud Blog — 2024-12-11 — https://cloud.google.com/blog/products/compute/trillium-tpu-is-ga/
V8. "Google Trillium TPU is GA" — InfoQ — 2024-12 — https://www.infoq.com/news/2024/12/google-trillium-tpu-is-ga
V9. "You can now rent Google's most powerful AI chip: Trillium TPU underpins Gemini 2.0" — TechRadar — 2024-12 — https://www.techradar.com/pro/you-can-now-rent-googles-most-powerful-ai-chip-trillium-tpu-underpins-gemini-2-0-and-will-put-amd-and-nvidia-on-high-alert
V10. Google TPU Trillium coverage — The Register — 2024-05-14 — https://www.theregister.com/2024/05/14/google_tpu_trillium/
V11. "v5p training" documentation — Google Cloud — n.d. — https://docs.cloud.google.com/tpu/docs/v5p-training
V12. "Enabling next-generation AI workloads: Announcing TPU v5p and AI Hypercomputer" — Google Cloud Blog — 2023-12-06 — https://cloud.google.com/blog/products/ai-machine-learning/introducing-cloud-tpu-v5p-and-ai-hypercomputer
V13. "Google unveils TPU v5p pods" — The Register — 2023-12-06 — https://www.theregister.com/2023/12/06/google_unveils_tpu_v5p_pods/

**Sibling-checked (primary filings cited in 07-financial, not re-fetched):**
- Alphabet Q3 2026 8-K Ex. 99.1 — https://www.sec.gov/Archives/edgar/data/0001652044/000165204426000080/googexhibit991q32026.htm
- Alphabet 10-Q for the quarter ended 2026-09-30 — https://www.sec.gov/Archives/edgar/data/0001652044/000165204426000084/goog-20260930.htm
- Alphabet Q4 2024 8-K — https://www.sec.gov/Archives/edgar/data/1652044/000165204425000010/googexhibit991q42024.htm
- PrimeXBT Q3 2026 coverage — https://primexbt.com/news/alphabet-shares-fall-10-after-q3-miss-as-2026-capex-holds-and-2027-spending-set/
- StockTitan Q3 2026 coverage — https://www.stocktitan.net/articles/alphabet-q3-2026-earnings-google-cloud-doubles-search-slows
