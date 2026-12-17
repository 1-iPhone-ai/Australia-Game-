# Workstream 10: Remediation — Infrastructure Gaps (RA)

**Prepared:** 2026-12-17 (information cutoff).
**Purpose:** targeted live-search remediation of dossier 06 (Infrastructure), which ran zero live searches of its own, and of related gaps in 07 and 08.
**Search budget used:** 28 WebSearch calls (the maximum allowed). No direct page fetches.

**Method and caveats**
- Every figure below comes from a live search run on 2026-12-17.
- Most results were **search-engine summaries of the linked pages**, not full-text reads. Primary Google pages (blog.google, abc.xyz, sec.gov) could not be fetched directly. Where a figure rests only on secondary coverage, it is labelled that way.
- Tags: confirmed (primary/official text surfaced), corroborated (2+ independent credible sources), vendor_claim, estimate, inference, disputed, forecast.

---

## Summary

1. **TPU roadmap.**
   - Google announced its **eighth-generation TPUs on 2026-04-22 at Google Cloud Next**. For the first time the line splits into two chips: **TPU 8t** for training and **TPU 8i** for inference [1][2][3][4].
   - Google claims **up to 2x performance per watt vs Ironwood** [1][3].
   - TPU 8t: 12.6 FP4 PFLOPs per chip, 216 GB HBM3e, and 9,600-chip superpods at 121 FP4 exaflops [2][5].
   - TPU 8i: 10.1 FP4 PFLOPs, 288 GB HBM3e, and 384 MB on-chip SRAM [2][5].
   - General availability (GA) of the 8th generation is **not confirmed** as of 2026-12-17.
   - Ironwood's (v7) exact GA date is **disputed**. Google announced GA on 2025-11-06 with availability "in the coming weeks" [6][7]. One outlet instead places GA at Cloud Next 2026 [8].
2. **External TPU customers.** TPUs became a merchant product in 2026.
   - **Anthropic** signed a second, **multi-gigawatt** agreement with Google and Broadcom on **2026-04-06**, for capacity coming online **from 2027** [9][10]. CNBC put it at about **3.5 GW** (secondary) [10]. This adds to the October 2025 plan for up to 1M TPUs and more than 1 GW in 2026 [10][11].
   - **Meta** reportedly signed a **multi-billion-dollar, multi-year deal to rent TPUs** via Google Cloud on 2026-02-26. Neither company confirmed it, and talks to buy TPUs outright were unresolved [12][13].
   - **OpenAI** has rented TPUs since mid-2025. The Information reported on 2026-10-27 that OpenAI **plans to buy TPUs directly**. This is unconfirmed [14][15].
   - **Apple** is named by Google as a public reference customer scaling pre-training on the latest TPUs (secondary) [16].
   - Google said **nearly 100 customers** use TPUs (Q3 2026 remarks, secondary) [16].
   - Google began **selling TPU systems into customers' own data centers**. It announced this on the Q1 2026 call, recognised its first revenue in Q2 2026, and expects a "more meaningful" ramp in 2027 [17][18][19].
3. **Alphabet capex.**
   - FY2025 actual: **$91.4B** (Reuters: $91.45B) [20][21].
   - 2026 guidance path: **$175–185B** (2026-02-04) [20][22] → **$180–190B** (Q1, 2026-04-29) [23][24] → **$195–205B** (Q2, 2026-07-22) [25][26], held at Q3 (2026-10-28) [19][27].
   - Quarterly capex in 2026: **Q1 $35.7B, Q2 $44.9B, Q3 $51.4B**, so year-to-date (YTD) **$132.0B** [23][25][19].
   - 2027: management said capex will "**increase significantly**". **No company figure exists.** The ~$300B (BofA) and ~$315B (Ives) figures are **analyst estimates**, not guidance [27][28].
4. **Power and energy.**
   - Google gives **no company-wide data-center GW figure**.
   - Its 2026 Environmental Report says Google contracted **more than 12 GW of net-new clean energy in 2025**, and nearly 35 GW since 2010 [29][30].
   - Electricity use rose about 37% to **43.6 TWh** in 2025, of which **data centers were 42.4 TWh** (secondary) [31][32].
   - Nuclear: the Duane Arnold restart (615 MW, 25-year power purchase agreement (PPA), online about early 2029) [33]; Elementl, 1.8 GW of advanced sites [34]; Constellation uprates, **890 MW, October 2026** [35].
   - Intersect: acquired for **$4.75B**, announced 2025-12-22 [36][37], reported closed in March 2026 [23].
5. **Gemini 4 hardware.** The Gemini 4 Argon model card says the model was **trained on Google TPUs** but names no generation. The Carbon card defers to Argon [38][39]. **No source names the TPU generation used to train or serve Neon.**
6. **Peers.**
   - 2026 capex guidance, as last reported (mostly secondary):
     - Amazon about $200B → **about $220B**.
     - Meta $125–145B → **$135–145B**.
     - Microsoft: **disputed**. About $190B (April) vs about $170B after an October trim.
   - The four-hyperscaler total is about **$720–740B** [40][41][42].
   - Stargate: **about 7 GW planned** (September 2025) [43]. Epoch put operating capacity at only **0.3–0.6 GW (Abilene) as of April 2026** [44]. **No December 2026 status was found.**
   - OpenAI's custom Broadcom chip (10 GW) was due to start deploying in H2 2026. Deployment is **unverified** [45].
7. **Inference efficiency.**
   - Google said it cut **Gemini serving unit costs 78% over 2025** (Q4 2025 call) [46].
   - Token volume grew from **480T/month to 3.2 quadrillion/month** (I/O, May 2026) [46][47].
   - First-party APIs processed **about 32B tokens/min in Q3 2026** (Q3 call, via secondary) [48].
   - **No new 2026 cost-per-token reduction figure** was found.

---

## Verified / Corrected Findings

### A. TPU roadmap

**RA-01 [vendor_claim; corroborated by 5+ outlets] Eighth-generation TPU announced 2026-04-22.**
- Google introduced **TPU 8t** (training) and **TPU 8i** (inference) at Google Cloud Next 2026 in Las Vegas. This is the first time the TPU line has split [1][3][4][49].
- Both chips are claimed to deliver "up to two times better performance-per-watt" vs Ironwood [1][3].
- ITPro reports TPU 8t is "approximately 2.8x more powerful" than Ironwood [4].
- Press names Anthropic as an anchor customer [3].
- **Corrects INF-05.** The 8th generation is no longer "unverified/disputed": it was formally announced. The 2025 press codenames are reported as Sunfish = 8t (Broadcom-designed) and Zebrafish = 8i (MediaTek-designed) [3][49]. Those design-partner attributions are press reports, not Google statements.

**RA-02 [vendor_claim; Google technical deep-dive via search summary + secondary] TPU 8t / 8i specifications** [2][5][49]:

| Spec | TPU 8t | TPU 8i |
|---|---|---|
| Peak compute per chip | 12.6 FP4 PFLOPs | 10.1 FP4 PFLOPs |
| HBM | 216 GB HBM3e | 288 GB HBM3e |
| HBM bandwidth | 6,528 GB/s | 8,601 GB/s |
| On-chip SRAM | not stated | 384 MB (about 3x Ironwood) |
| Pod size | 9,600-chip superpod (Ironwood: 9,216) | up to 1,152 chips (from 256) |
| Pod memory | about 2 PB shared HBM | — |
| Pod compute | 121 FP4 EF | 11.6 EF |

- The 121 FP4 EF for an 8t pod is "nearly 3x" an Ironwood superpod's compute. Much of the gain comes from native FP4: the Ironwood baseline of 42.5 EF is FP8, so the comparison is not like-for-like.
- The **number format of the 8i pod's 11.6 EF is disputed**: TechRadar gives no format, while Heise says FP8/INT8. Wccftech's "331.8 EF" is unverified and should not be used.

**RA-03 [disputed] TPU 8t / 8i availability.**
- At launch, Google said the chips would be "available to Cloud customers soon". TechRadar expected GA "in the coming months", and Heise expected systems "operational later in 2026" [3][49][50].
- One search summary says the Google Cloud TPU product page lists TPU 8t as "Generally available". That page could not be read directly, and its rendering was described as jumbled [50].
- **Status: GA not confirmed as of 2026-12-17.**

**RA-04 [disputed] Ironwood (TPU v7 / "TPU7x") GA date.**
- The Google Cloud post of 2025-11-06 is headlined as a GA announcement, but says Ironwood "will be generally available in the coming weeks". Constellation Research reported the same [6][7].
- Google's 2025-11-25 post says "our seventh-gen TPU is here!" [7].
- TheNextWeb says Ironwood was "made generally available at Cloud Next 2026" [8].
- Google's TPU7x docs list it as available [7].
- **Best reading (inference):** customer availability began in late 2025, possibly with wider GA in April 2026. No exact GA date was confirmed.
- **Ironwood specs:** already confirmed by the 06 verifier (4,614 TFLOPS FP8, 192 GB, 7.37 TB/s, 9,216-chip / 42.5 EF pods) and not re-searched here.

### B. External TPU customers and merchant sales

**RA-05 [confirmed (Anthropic primary); vendor_claim] Anthropic: second, multi-GW deal (2026-04-06).**
- Anthropic: "We have signed a new agreement with Google and Broadcom for multiple gigawatts of next-generation TPU capacity that we expect to come online starting in 2027", mostly sited in the US [9].
- CFO Krishna Rao called it the company's "most significant compute commitment to date" [9][10].
- It builds on the October 2025 expansion: up to 1M TPUs and more than 1 GW during 2026 [10][11].
- **Size:** about **3.5 GW** per CNBC, via ITPro and Network World. This is **secondary**; the figure is not in Anthropic's own text [10][17].
- **No dollar value** was disclosed for the 2026 deal. The 2025 deal was "tens of billions of dollars" [11].
- The TPU generation is unspecified [10].
- In the same post Anthropic says its run-rate revenue "has now surpassed $30 billion", up from about $9B at end-2025, and that **Amazon remains its primary cloud and training partner** [9].
- **Partly closes INF-07.** The 1M-TPU / >1 GW figures for 2026 are corroborated by ITPro and The Register [10][11]. Actual delivered GW in 2026 was **not found**.

**RA-06 [estimate (single-source press report, unconfirmed)] Meta TPU rental deal.**
- On 2026-02-26 The Information reported that Meta had signed a "multi-billion dollar", multi-year deal to **rent** Google TPUs via Google Cloud to develop AI models. Reuters, The Decoder, SiliconANGLE and The Star re-reported it [12][13].
- Meta and Google **declined to comment**.
- Separate talks for Meta to **buy** TPUs for its own data centers (from 2027) were unresolved at the time [12][13].
- **No later confirmation was found** (one search only).
- **Updates INF-09:** from "talks" to a "reported signed rental deal".

**RA-07 [estimate (single-source press report, unconfirmed)] OpenAI.**
- OpenAI began renting TPUs via Google Cloud in mid-2025 (Reuters/The Information, 2025) [14].
- On **2026-10-27** The Information reported, citing one unnamed source, that OpenAI **plans to buy Google TPUs directly**. Terms, volume, generation and timing were undisclosed, and neither company confirmed [15][51].
- In 2025 OpenAI had said it had "no active plans" to use TPUs in its products [15].

**RA-08 [vendor_claim via secondary] Apple, Citadel Securities and others; about 100 TPU customers.**
- Secondary write-ups of Google's Q3 2026 remarks quote: "Nearly 100 customers use TPUs today ... In addition to our work with Anthropic, both directly and via Broadcom and public reference customers like Apple, who are scaling pre-training of their foundation models on the latest generation of TPUs" [16].
- Citadel Securities and Jump Trading are named as capital-markets TPU users [16].
- The Next Web says Google sold its chips to "Anthropic, Apple, and Citadel Securities earlier in 2026" [15].
- No purchase agreements, values or volumes were disclosed for Apple or Citadel.
- **SSI and xAI:** no evidence found.

**RA-09 [corroborated (Register/Network World + call coverage)] TPU sales outside Google Cloud.**
- On the Q1 2026 call Google said it would "begin to deliver TPUs to a select group of customers in their own data centers" [17][18].
- On the Q2 2026 call the CFO said Google "began to recognize revenues from TPU system sales, which we delivered to customer data centers for the first time in Q2". She warned these revenues "will fluctuate from quarter to quarter" [17][16].
- At Q3, TPU system sales were described as a meaningful contributor to Cloud growth, "expected to continue scaling in Q4, followed by a more meaningful revenue ramp in 2027" [19].
- **No TPU revenue figure was disclosed.**
- A secondary source cites a Morgan Stanley estimate of "$27 billion" in TPU sales at a 30% gross margin [16]. This is an **estimate**; its timeframe was not shown.
- A FourWeekMBA headline cites TPU-related inventory of $13.3B [52]. This is **unverified**: headline only.
- Q3 free cash flow (FCF) was hit partly by "TPU inventory investment" [19].

**RA-10 [estimate / reported] Distribution channels.**
- Google backs **Fluidstack** deployments (including Anthropic's) by guaranteeing leases and debt, reportedly receiving equity warrants in return. This is from secondary research summaries and needs primary confirmation [18].
- Neoclouds such as CoreWeave, Nebius and Lambda remain largely Nvidia-tied [18].
- **Oracle** will offer Google TPUs via OCI (DCD headline; date not captured) [53].
- A Broadcom long-term agreement to design and supply TPUs and networking "through 2031" was reported [53].
- **Updates INF-10:** Fluidstack is now sourced. The TeraWulf/Cipher details remain unverified.

**RA-11 [corroborated] Google Cloud also sells Nvidia: Thinking Machines Lab.**
- The 2026-04-22 multi-billion-dollar Google Cloud deal with Thinking Machines Lab is for **Nvidia GB300 (A4X Max)**, not TPUs [54][55].
- This counters any claim that every large Google Cloud AI deal is a TPU deal.

### C. Alphabet capex

**RA-12 [corroborated] FY2025 actual capex of $91.4B; initial 2026 guide of $175–185B (2026-02-04).**
- Reuters (via RTÉ) gives $91.45B for 2025 [20][21][22].
- At the time, analysts had expected about $115–120B for 2026 [22].
- The Register reports about 60% of 2026 capex goes to servers [56].
- **FY2024 (about $52.5B):** not re-searched; it remains sibling-checked against the Q4 2024 8-K (dossier 07).
- **The 2025 intra-year path ($75B → $85B → $91–93B):** not re-searched, so it remains unverified.

**RA-13 [corroborated] Q1 2026: capex $35.7B; guide raised to $180–190B (2026-04-29).**
- Q1 capex rose 107% YoY and was slightly below consensus because of TPU/GPU and construction timing [23][24].
- The raise "to include investment tied to the Intersect acquisition", which "closed in March" [23].
- Management already flagged a significant 2027 increase on this call [24][28].

**RA-14 [corroborated] Q2 2026: capex $44.9B; guide raised to $195–205B (2026-07-22).**
- The new guide compared with Visible Alpha consensus of $187.8B [25][26][57].
- FCF fell 74.1% YoY [25].
- Cloud revenue was $24.8B (+82%), and backlog was $514B [25].
- **Note (disputed):** a Tom's Hardware headline says Alphabet "goes cash flow negative for the first time as AI capex doubles to $44.9 billion in a single quarter" [58]. That conflicts with dossiers 06/07, which call Q3 (−$9.1B FCF) the first negative quarter. The underlying definition was not visible, so this is flagged rather than resolved.

**RA-15 [corroborated] Q3 2026: capex $51.4B; guide held at $195–205B (2026-10-28).**
- FCF was **−$9.1B**, reflecting capex, TPU inventory and a $5.2B EC fine payment [19][27].
- **YTD capex was $132.0B** (35.7 + 44.9 + 51.4). Hitting the guide therefore implies **Q4 2026 capex of about $63–73B** (inference, arithmetic).

**RA-16 [vendor_claim (qualitative) + estimate] 2027 capex.**
- Management (CFO Anat Ashkenazi) said capex will "increase significantly" in 2027 and FCF "will remain under pressure" [19][28].
- **No company dollar figure was given.**
- Bank of America forecasts about **$300B**, and Dan Ives about **$315B** [28].
- AI Weekly's headline "2027 capex set to top $300B" conflates these estimates with guidance [27]. **Do not cite $300B as guidance.** Formal 2027 guidance is expected with Q4 2026 results (about early February 2027).

### D. Power, data centers and energy

**RA-17 [vendor_claim (Google report) + secondary] 2026 Environmental Report (published about 2026-06-30).**
- More than **12 GW of net-new clean energy contracted in 2025**, a record. Nearly **35 GW** across 240+ agreements from 2010 to 2025. These are contracted amounts (PPAs, storage, certificates), not generation [29][30].
- Electricity: **43.6 TWh in 2025** (from 31.7 TWh), with **data centers at 42.4 TWh** (from 30.6). S&P gives about 42 TWh, +38.4%. These figures are secondary [31][32].
- 100% annual renewable matching for the ninth year. Total emissions were reported up about 18%, driven by construction and hardware [30][59].
- **Inference:** 42.4 TWh per year equals about **4.8 GW average data-center draw** in 2025.
- **No Google disclosure of total installed or contracted data-center GW for 2026 was found.**

**RA-18 [corroborated] Intersect acquisition.**
- Announced 2025-12-22: **$4.75B cash plus debt**, covering "multiple gigawatts" of co-located energy and data-center projects. Intersect's operating Texas and California assets were excluded [36][37].
- It was reported closed in March 2026 and drove part of the April guidance raise [23].
- Intersect targeted 10.8 GW in operation or development by 2028. That figure is the company's pre-deal plan, not Google's [37].

**RA-19 [corroborated / vendor_claim] Nuclear and firm-power deals.**
- **NextEra, Duane Arnold (Iowa):** a 25-year PPA to restart the **615 MW** plant, targeting early 2029 [33].
- **Elementl Power:** early-stage capital for three advanced nuclear sites, totalling **1.8 GW** (May 2025) [34].
- **Kairos Power:** SMR agreement, with Hermes 2 output via TVA (about 50 MW) and a commercial target around 2030 [33][34].
- **Constellation (2026-10-06):** funds uprates adding **890 MW** across six PJM sites, about $3–4.3B [35][60].

### E. Hardware behind Gemini 4 / Neon

**RA-20 [confirmed (model card), limited] Gemini 4 was trained on TPUs; generation undisclosed.**
- The Gemini 4 Argon model card states the model "was trained using Google's Tensor Processing Units (TPUs)", with no generation named. The Gemini 4 Carbon card points to Argon for hardware [38][39].
- A Google Cloud Ironwood post calls Ironwood "the cutting-edge hardware behind advanced models like Gemini". That is a generic statement, not a Gemini 4 attribution [38].
- **No source names the training or serving generation for Neon.** "Neon trained and served on TPUs" stays an **inference**, now with a confirmed basis at the family level. "Trained on Ironwood" or "trained on TPU 8t" is **speculation**.

### F. Peers and Nvidia dependence

**RA-21 [disputed / secondary] Peer 2026 capex guidance (latest found)** [40][41][42]:
- **Amazon:** about $200B (January) → **about $220B** (2026-07-30, citing memory costs), reaffirmed 2026-10-29. The Q3 figure is secondary.
- **Meta:** raised to $125–145B (Q1) → **$135–145B** (2026-10-21).
- **Microsoft:** **disputed.** Tom's Hardware reports a **$190B** calendar-2026 forecast, with $25B attributed to memory costs [41]. A later secondary source says it was **cut to about $170B** on 2026-10-28 because third-party capacity slipped into 2027 [40]. The two sources also differ on calendar vs fiscal year.
- **Combined:** about $725B (after Q1) [42]; about $720–740B (after Q3, secondary) [40]. On these figures Alphabet's $195–205B is the **largest or second-largest** budget (inference).

**RA-22 [vendor_claim + estimate] OpenAI Stargate.**
- January 2025: $500B / 10 GW ambition.
- September 2025: "nearly 7 GW planned" and more than $400B over three years [43].
- **Epoch AI (April 2026):** Abilene was 0.3 GW (one version) or 0.6 GW (another) operational, of 1.2 GW planned. Milam County (1.2 GW) and Saline Township, Michigan (1.4 GW) were at 0 GW, with Q4 2028 targets. More than 9 GW is projected by 2029 [44].
- **No December 2026 status was found.**

**RA-23 [vendor_claim; deployment unverified] Competitors' custom silicon.**
- OpenAI–Broadcom: 10 GW of custom accelerators, deploying from H2 2026 through end-2029 [45].
- OpenAI–AMD: 6 GW. OpenAI–Nvidia: 10 GW letter of intent (LOI). Both are due to start in H2 2026 [45].
- One October 2026 report says OpenAI plans to deploy its Broadcom chip "by the end of this year" [15].
- Meta also signed an Nvidia deal and an AMD deal reported at up to $60B in February 2026 [12].
- **Not verified this pass:** AWS Trainium 3 and Microsoft Maia 200 status.

### G. Inference cost and efficiency

**RA-24 [vendor_claim; Q4 2025 transcript] Serving costs.** "We were able to lower Gemini serving unit costs by 78% over 2025 through model optimizations, efficiency and utilization improvements" [46].
- This is the most recent quantified Google cost claim found.
- **Supersedes the 2024 "80% AI-Search cost" BK claim (INF-19)** as the current headline number.

**RA-25 [vendor_claim] Token volumes.**
- **I/O (May 2026):** 3.2 quadrillion tokens/month, vs 480T a year earlier and 9.7T two years earlier [46][47].
- **Q3 2026:** first-party APIs at "nearly 32 billion tokens per minute", +40% QoQ and more than 4x YoY. This was surfaced from Q3 call coverage that cites the transcript, which **upgrades INF-20 from "secondary-only" to "vendor_claim, attributed to the call"**. The primary PDF was not read [48].
- **Pricing:** Google lowered Gemini pricing in May 2026, and Pichai pitched mixing Gemini 3.5 Flash with frontier models to save cost [61]. Price cuts are not cost disclosures.
- **No 2026 Google statement of cost per token** was found.

---

## Quantitative Data

| # | Metric | Value | Unit | As of | Classification | Source |
|---|---|---|---|---|---|---|
| 1 | 8th-gen TPU announcement | TPU 8t + TPU 8i | — | 2026-04-22 | corroborated | [1][3][4] |
| 2 | 8th-gen perf/watt vs Ironwood | up to 2 | x | 2026-04-22 | vendor_claim | [1][3] |
| 3 | TPU 8t peak per chip | 12.6 | FP4 PFLOPs | 2026-04 | vendor_claim | [2][5] |
| 4 | TPU 8t HBM / bandwidth | 216 / 6,528 | GB / GB/s | 2026-04 | vendor_claim | [2][5] |
| 5 | TPU 8t superpod | 9,600 chips; 121 FP4 EF; ~2 PB HBM | — | 2026-04 | vendor_claim | [2][49] |
| 6 | TPU 8i peak per chip | 10.1 | FP4 PFLOPs | 2026-04 | vendor_claim | [2][5] |
| 7 | TPU 8i HBM / BW / SRAM | 288 GB / 8,601 GB/s / 384 MB | — | 2026-04 | vendor_claim | [2][5] |
| 8 | TPU 8i pod | 1,152 chips; 11.6 EF (format disputed) | — | 2026-04 | disputed | [49][5] |
| 9 | TPU 8t vs Ironwood (overall) | ~2.8 | x | 2026-04 | vendor_claim (press) | [4] |
| 10 | Ironwood GA | announced 2025-11-06 ("coming weeks"); GA at Next 2026 per one source | — | 2025-11 / 2026-04 | disputed | [6][7][8] |
| 11 | Anthropic 2026 Google/Broadcom deal | "multiple GW" from 2027 (~3.5 GW per CNBC) | GW | 2026-04-06 | confirmed (multi-GW) / corroborated-secondary (3.5) | [9][10] |
| 12 | Anthropic 2025 TPU plan | up to 1M TPUs; >1 GW in 2026 | — | 2025-10-23 | corroborated | [10][11] |
| 13 | Anthropic run-rate revenue | >30 | USD bn | 2026-04-06 | vendor_claim | [9] |
| 14 | Meta TPU rental | "multi-billion" | USD | 2026-02-26 | estimate (unconfirmed report) | [12][13] |
| 15 | Customers using TPUs | ~100 | count | 2026-10 | vendor_claim (secondary) | [16] |
| 16 | First TPU system sales to customer DCs | Q2 2026 | — | 2026-07-22 | corroborated | [17][16] |
| 17 | Morgan Stanley TPU sales estimate | 27 (30% GM) | USD bn | 2026 (timeframe unclear) | estimate (secondary) | [16] |
| 18 | Alphabet FY2024 capex | ~52.5 | USD bn | FY2024 | confirmed (sibling-checked 8-K; not re-searched) | 07 |
| 19 | Alphabet FY2025 capex | 91.4 (91.45) | USD bn | FY2025 | corroborated | [20][21] |
| 20 | 2026 guide (Feb) | 175–185 | USD bn | 2026-02-04 | vendor_claim (corroborated) | [20][22] |
| 21 | 2026 guide (Apr) | 180–190 | USD bn | 2026-04-29 | vendor_claim (corroborated) | [23][24] |
| 22 | 2026 guide (Jul, held Oct) | 195–205 | USD bn | 2026-07-22 / 2026-10-28 | vendor_claim (corroborated) | [25][26][19] |
| 23 | Q1 2026 capex | 35.7 | USD bn | Q1 2026 | corroborated | [23] |
| 24 | Q2 2026 capex | 44.9 | USD bn | Q2 2026 | corroborated | [25][58] |
| 25 | Q3 2026 capex | 51.4 | USD bn | Q3 2026 | corroborated | [19][27] |
| 26 | YTD capex through Q3 2026 | 132.0 | USD bn | 2026-09-30 | inference (sum) | RA-15 |
| 27 | Implied Q4 2026 capex | ~63–73 | USD bn | Q4 2026 | inference | RA-15 |
| 28 | Q3 2026 FCF | −9.1 | USD bn | Q3 2026 | corroborated | [19] |
| 29 | 2027 capex (analysts) | ~300 (BofA); ~315 (Ives) | USD bn | 2026-10 | estimate | [28] |
| 30 | 2027 capex (company) | "increase significantly" | — | 2026-10-28 | vendor_claim (qualitative) | [19][28] |
| 31 | Clean energy contracted in 2025 | >12 | GW | 2026-06 | vendor_claim | [29][30] |
| 32 | Cumulative clean energy contracted 2010–2025 | ~35 | GW | 2026-06 | vendor_claim | [29] |
| 33 | Google electricity 2025 (total / DCs) | 43.6 / 42.4 | TWh | FY2025 | vendor_claim (secondary) | [31][32] |
| 34 | Implied average DC power draw 2025 | ~4.8 | GW | FY2025 | inference | RA-17 |
| 35 | Intersect acquisition | 4.75 + debt | USD bn | 2025-12-22 (closed ~2026-03) | corroborated | [36][37][23] |
| 36 | Duane Arnold restart PPA | 615 | MW | 2025-10 | corroborated | [33] |
| 37 | Elementl advanced nuclear sites | 1.8 | GW | 2025-05 | vendor_claim | [34] |
| 38 | Constellation uprates | 890 | MW | 2026-10-06 | corroborated | [35][60] |
| 39 | Gemini serving unit-cost reduction over 2025 | 78 | % | 2026-02-04 | vendor_claim | [46] |
| 40 | Google tokens/month | 3.2 quadrillion (vs 480T a year earlier) | tokens | 2026-05 | vendor_claim | [46][47] |
| 41 | First-party API tokens/min | ~32 | bn | Q3 2026 | vendor_claim | [48] |
| 42 | Amazon 2026 capex | ~220 | USD bn | 2026-07-30 (reaffirmed 10-29) | vendor_claim (secondary) | [40][41] |
| 43 | Meta 2026 capex | 135–145 | USD bn | 2026-10-21 | vendor_claim (secondary) | [40][41] |
| 44 | Microsoft 2026 capex | 190 vs ~170 | USD bn | 2026-04 / 2026-10-28 | disputed | [41][40] |
| 45 | Big-4 2026 capex total | ~720–740 | USD bn | 2026-10/11 | estimate (secondary) | [40][42] |
| 46 | Stargate planned capacity | ~7 | GW | 2025-09-23 | vendor_claim | [43] |
| 47 | Stargate Abilene operational | 0.3–0.6 | GW | 2026-04 | estimate (Epoch), internally conflicting | [44] |
| 48 | OpenAI–Broadcom custom accelerators | 10 | GW | 2025-10-13 (deploy H2 2026–2029) | vendor_claim | [45] |

---

## Items that remain unverified

- **TPU 8t / 8i GA date.** GA is not confirmed. The product-page "GA" signal comes only via a search summary.
- **Ironwood's exact GA date.** November/December 2025 vs April 2026 is unresolved.
- **The 2x perf/watt (Ironwood vs Trillium) and ~30x vs the first Cloud TPU figures** from dossier 06 were not re-searched.
- **Anthropic.** The dollar value of the April 2026 deal is not disclosed. The 3.5 GW figure is CNBC via secondary sources only. The actual GW delivered in 2026 was not found.
- **Meta.** There is no official confirmation of the rental deal, and the purchase-deal status after February 2026 is unknown.
- **OpenAI.** There is no confirmation of a direct TPU purchase, and no size.
- **SSI and xAI** TPU use: no evidence found.
- **TeraWulf / Cipher TPU hosting** (INF-10): not searched.
- **Broadcom FQ4-2025 $10B / $11B order figures** (INF-08): not searched; they remain unverified.
- **TPU revenue.** No dollar figure was disclosed. The $13.3B TPU-inventory figure is a headline only.
- **Alphabet's 2025 intra-year guidance path** ($75B → $85B → $91–93B) and **2023 capex (~$32B)**: not re-searched.
- **First negative FCF quarter: Q2 or Q3 2026?** This is disputed, and the Tom's Hardware headline was not reconciled.
- **Google total data-center GW** (installed or contracted) for 2026: no disclosure found.
- **Neon / Gemini 4 TPU generation** for training or serving: not disclosed.
- **Microsoft's 2026 capex** ($190B vs about $170B; calendar vs fiscal year): unresolved. All Q3-2026 peer figures are from secondary aggregators.
- **AWS Trainium 3 and Microsoft Maia 200** 2026 deployment status: not searched successfully.
- **OpenAI–Broadcom chip.** Whether first racks shipped in 2026 is unverified.
- **Stargate operating GW as of December 2026**: not found. The latest is April 2026 (Epoch).
- **A 2026 Google cost-per-token or efficiency figure** (as opposed to volume): not found.
- **The Fluidstack lease and debt backstops and equity warrants**: these rest on secondary research summaries.

---

## Sources

All accessed 2026-12-17 via WebSearch result listings and summaries. Page bodies were not fetched directly.

1. Google — "Our eighth generation TPUs: two chips for the agentic era" — 2026-04-22 — https://blog.google/innovation-and-ai/infrastructure-and-cloud/google-cloud/eighth-generation-tpu-agentic-era/
2. Google Cloud Blog — "TPU 8t and TPU 8i technical deep dive" — 2026 — https://cloud.google.com/blog/products/compute/tpu-8t-and-tpu-8i-technical-deep-dive
3. TechRadar — "Google Cloud unveils eighth-generation TPUs built to support an agentic era" — 2026-04-22 — https://www.techradar.com/pro/google-cloud-unveils-eighth-generation-tpus-built-to-support-an-agentic-era
4. ITPro — "Google Cloud announces eighth-generation TPUs, boasting AI training and inference leaps" — 2026-04 — https://www.itpro.com/uk/infrastructure/google-cloud-eighth-generation-tpu-8t-8i-ai-inference-training
5. Tom's Hardware — "Google splits its TPU into two chips for the first time" — 2026-04 — https://www.tomshardware.com/tech-industry/semiconductors/google-splits-its-tpu-into-two-chips-for-the-first-time-with-training-and-inference-variants
6. Google Cloud Blog — "Announcing Ironwood TPUs General Availability and new Axion VMs" — 2025-11-06 — https://cloud.google.com/blog/products/compute/ironwood-tpus-and-new-axion-based-vms-for-your-ai-workloads/
7. Constellation Research — "Google Cloud's Ironwood ready for general availability" — 2025-11-06 — https://www.constellationr.com/insights/news/google-clouds-ironwood-ready-general-availability ; Google — "3 things to know about Ironwood" — 2025-11-25 — https://blog.google/products/google-cloud/ironwood-google-tpu-things-to-know/ ; Google Cloud docs — "TPU7x (Ironwood)" — https://docs.cloud.google.com/tpu/docs/tpu7x
8. The Next Web — "Google splits its next TPU in two, and the AI chip war just became a design philosophy fight" — 2026-04 — https://thenextweb.com/news/google-ironwood-tpu-inference-cloud-next
9. Anthropic — "Google and Broadcom partnership: compute" — 2026-04-06 — https://www.anthropic.com/news/google-broadcom-partnership-compute
10. ITPro — "Anthropic pens multi-gigawatt TPU deal with Google and Broadcom as Claude demand picks up" — 2026-04 — https://www.itpro.com/uk/infrastructure/anthropic-pens-multi-gigawatt-tpu-deal-with-google-and-broadcom-as-claude-demand-picks-up
11. The Register — "Google and Anthropic wave hands about mega TPU deal worth 'tens of billions'" — 2025-10-23 — https://www.theregister.com/2025/10/23/google_anthropic_deal/
12. SiliconANGLE — "Google, Meta reportedly strike new multibillion-dollar AI chip deal" — 2026-02-26 — https://siliconangle.com/2026/02/26/google-meta-reportedly-strike-new-multibillion-dollar-ai-chip-deal/
13. The Star (Reuters) — "Meta signs multi-billion-dollar deal to rent Google AI chips, The Information reports" — 2026-02-27 — https://www.thestar.com.my/tech/tech-news/2026/02/27/google-signs-multibillion-dollar-ai-chip-deal-with-meta-information-reports ; The Decoder — https://the-decoder.com/meta-signs-multi-billion-dollar-deal-to-rent-googles-tpus-in-a-direct-challenge-to-nvidias-ai-chip-dominance/
14. AOL/Reuters — "OpenAI turns to Google's AI chips to power its products, source says" — 2025-06 — https://www.aol.com/news/openai-turns-googles-ai-chips-212622961.html
15. The Next Web — "OpenAI reportedly plans to buy Google's TPU chips alongside Nvidia" — 2026-10-27/28 — https://thenextweb.com/news/openai-google-tpu-chips
16. IEEE ComSoc Techblog — "Google's TPU Business Outpaces Rivals as Hyperscalers Accelerate Custom AI Silicon Strategies" — 2026-09-08 — https://techblog.comsoc.org/2026/09/08/googles-tpu-business-outpaces-rivals-as-hyperscalers-accelerate-custom-ai-silicon-strategies/ (with Q3 2026 remarks quoted in search summaries)
17. Network World — "Google has started selling TPUs but still keeps most for itself" — 2026 — https://www.networkworld.com/article/4200864/google-has-started-selling-tpus-but-still-keeps-most-for-itself.html
18. The Register — Alphabet Q1 FY26 — 2026-04-30 — https://www.theregister.com/2026/04/30/alphabet_google_q1_fy26/ ; Sacra — Fluidstack research — https://sacra.com/research/fluidstack
19. Alphabet — "2026 Q3 Earnings Transcript" (PDF) — 2026-10-28 — https://s206.q4cdn.com/479360582/files/doc_events/2026/Oct/28/2026_Q3_Earnings_Transcript.pdf (via search summaries; Diginomica / LetsDataScience coverage — https://letsdatascience.com/blog/google-cloud-doubled-alphabet-burned-9-billion-cash)
20. Yahoo Finance (Reuters) — "Alphabet says capital spending in 2026 could double, cloud business booms" — 2026-02-04 — https://finance.yahoo.com/news/google-parent-alphabet-forecasts-sharp-210559455.html
21. RTÉ (Reuters) — Alphabet quarterly results — 2026-02-05 — https://www.rte.ie/news/business/2026/0205/1556852-alphabet-quarterly-results
22. Bloomberg — "Alphabet to blow past investor expectations on spending" — 2026-02-04 — https://www.bloomberg.com/news/articles/2026-02-04/alphabet-to-blow-past-investor-expectations-on-spending ; Fortune — https://fortune.com/2026/02/04/alphabet-google-ai-spending-supply-constraints/
23. Yahoo Finance — "Alphabet Q1 earnings call highlights" — 2026-04-29 — https://finance.yahoo.com/markets/stocks/articles/alphabet-q1-earnings-call-highlights-232330137.html ; S&P Global MI — 2026-05-15 — https://www.spglobal.com/market-intelligence/en/news-insights/research/2026/05/alphabet-postq-snapshot-ai-momentum-drives-cloud-surge-capex-outlook-rises1
24. Seeking Alpha — "Alphabet signals 2026 CapEx $180B-$190B while expecting 2027 to rise significantly" — 2026-04-29 — https://seekingalpha.com/news/4582436-alphabet-signals-2026-capex-180b-190b-while-expecting-2027-to-rise-significantly ; Motley Fool transcript — https://www.fool.com/earnings/call-transcripts/2026/04/29/alphabet-googl-q1-2026-earnings-call-transcript/
25. S&P Global MI — "Alphabet post-Q: AI growth accelerates as spending weighs on cash flow" — 2026-07-27 — https://www.spglobal.com/market-intelligence/en/news-insights/research/2026/07/alphabet-postq-ai-growth-accelerates-as-spending-weighs-on-cash-flow
26. DatacenterDynamics — "Google increases 2026 capex to $195-205bn" — 2026-07 — https://www.datacenterdynamics.com/en/news/google-increases-2026-capex-195-205bn-as-it-accelerates-ai-data-center-buildout/
27. AI Weekly — "Alphabet Posts $127.6B Q3 With Google Cloud Up 103% to $30.7B as 2027 Capex Set to Top $300B" — 2026-10 — https://aiweekly.co/alerts/alphabet-posts-1276b-q3-with-google-cloud-up-103-to-307b-as-2027-capex-set-to (headline conflates analyst estimate with guidance)
28. Barchart — "Google just warned of a significant increase in 2027 capex" — 2026 — https://www.barchart.com/story/news/1664867/google-just-warned-of-a-significant-increase-in-2027-capex-why-googl-stock-investors-dont-seem-to-care ; 24/7 Wall St — 2026-05-05 — https://247wallst.com/investing/2026/05/05/a-bigger-2027-capex-wave-may-be-coming-and-googles-hint-could-be-the-first-real-tell-from-the-hyperscalers/
29. Google — 2026 Environmental Report — 2026-06 — https://sustainability.google/google-2026-environmental-report/ ; https://blog.google/company-news/outreach-and-initiatives/sustainability/2026-environmental-report/
30. Axios — "Google's AI boom sends emissions, power use soaring" — 2026-06-30 — https://www.axios.com/2026/06/30/google-ai-boom-emissions-power-use
31. Paperjam — "Google's electricity consumption rose by 37% in 2025" — 2026-07 — https://en.paperjam.lu/article/googles-electricity-consumption-rose-by-37-in-2025
32. S&P Global Energy — "Google's search for power" — 2026-09-03 — https://www.spglobal.com/energy/en/technology-ai-research-insights/blogs/googles-search-for-power-sustainability-is-yielding-results-but-ai-slows-progress
33. DatacenterDynamics — "Google signs power deal with NextEra to restart Iowa's 615MW Duane Arnold nuclear plant" — 2025-10 — https://www.datacenterdynamics.com/en/news/google-signs-power-deal-with-nextenergy-to-restart-iowas-615mw-duane-arnold-nuclear-plant-for-ai-data-centers/ ; WNN — https://wnn.world-nuclear.org/articles/duane-arnold-restart-underpins-nextera-energy-and-google-collaboration
34. TechCrunch — "Google inks deal to develop 1.8 GW of advanced nuclear power" — 2025-05-09 — https://techcrunch.com/2025/05/09/google-inks-deal-to-develop-1-8-gw-of-advanced-nuclear-power/
35. SiliconANGLE — "Google goes nuclear ... committing to purchase 890 megawatts of energy from Constellation" — 2026-10-06 — https://siliconangle.com/2026/10/06/google-goes-nuclear-to-power-its-ai-data-centers-committing-to-purchase-890-megawatts-of-energy-from-constellation/
36. TechCrunch — "Alphabet to buy Intersect Power to bypass energy grid bottlenecks" — 2025-12-22 — https://techcrunch.com/2025/12/22/alphabet-to-buy-intersect-power-to-bypass-energy-grid-bottlenecks
37. Axios — 2025-12-22 — https://www.axios.com/2025/12/22/google-alphabet-data-center-intersect-power-deal ; HPCwire/BigDataWire — 2025-12-30 — https://www.hpcwire.com/bigdatawire/2025/12/30/googles-power-play-what-the-4-75b-intersect-acquisition-means-for-the-future-of-ai-infrastructure/
38. Google DeepMind — Gemini 4 Argon model card — 2026 — https://deepmind.google/models/model-cards/gemini-4-argon/ ; Google Cloud — "Inside the Ironwood TPU codesigned AI stack" — https://cloud.google.com/blog/products/compute/inside-the-ironwood-tpu-codesigned-ai-stack
39. Google DeepMind — Gemini 4 Carbon model card — 2026 — https://deepmind.google/models/model-cards/gemini-4-carbon/
40. ValueAdd VC — "Big Tech Capex 2026: $730B After Q3, Microsoft Trims to $170B" — 2026-11 — https://valueaddvc.com/blog/big-tech-ai-capex-in-2025-microsoft-google-meta-amazon-and-the-spending-race ; Movertape — https://movertape.com/news/big-tech-capex-free-cash-flow-q3-2026 (secondary aggregators)
41. Tom's Hardware — "Microsoft attributed $25 billion of its record AI budget to memory chip costs" — 2026 — https://tomshardware.com/tech-industry/big-tech/microsoft-attributed-25-billion-of-its-record-ai-budget-to-memory-chip-costs
42. Tom's Hardware — "Big Tech's AI spending plans reach $725 billion" — 2026-05 — https://www.tomshardware.com/tech-industry/big-tech/big-techs-ai-spending-plans-reach-725-billion ; Yahoo Finance — https://finance.yahoo.com/markets/article/magnificent-7-earnings-rush-reveals-ai-spending-surge-with-hyperscaler-capex-set-to-reach-725-billion-in-2026-224901707.html
43. OpenAI — "Five new Stargate sites" — 2025-09-23 — https://openai.com/index/five-new-stargate-sites/
44. Epoch AI — "OpenAI Stargate: where the US sites stand" — 2026-04 — https://epoch.ai/publications/openai-stargate-where-the-us-sites-stand
45. NBC News — "OpenAI taps Broadcom to build its first AI processor" — 2025-10-13 — https://www.nbcnews.com/business/business-news/openai-taps-broadcom-build-first-ai-processor-latest-chip-deal-rcna237300 ; Tom's Hardware — https://www.tomshardware.com/uk/openai-broadcom-to-co-develop-10gw-of-custom-ai-chips
46. Alphabet — "2025 Q4 Earnings Transcript" (PDF) — 2026-02-04 — https://s206.q4cdn.com/479360582/files/doc_events/2026/Feb/04/2025_Q4_Earnings_Transcript.pdf ; Tom Tunguz — https://tomtunguz.com/google-earnings-q4-2025/
47. Digit — "Google I/O 2026: Sundar Pichai gave numbers to explain rapid AI adoption" — 2026-05 — https://www.digit.in/features/general/google-io-2026-sundar-pichai-gave-numbers-to-explain-rapid-ai-adoption.html ; Shacknews — https://www.shacknews.com/article/149205/google-3-2-quadrillion-monthly-ai-tokens
48. Alphabet Q3 2026 transcript coverage — 9to5Google — 2026-10-28 — https://9to5google.com/2026/10/28/alphabet-q3-2026-earnings/ ; ROIC.ai transcript — https://www.roic.ai/quote/GOOGL/transcripts/2026-year/3-quarter
49. Heise — "Google introduces two TPUs as alternatives to Nvidia's AI accelerators" — 2026-04 — https://heise.de/-11270454 ; StorageReview — https://www.storagereview.com/news/google-announces-tpu-v8t-sunfish-and-tpu-v8i-zebrafish ; SiliconANGLE — 2026-04-22 — https://siliconangle.com/2026/04/22/google-unveils-new-tpus-power-next-wave-ai-training-inference/
50. Google Cloud — Tensor Processing Units product page — accessed via search 2026-12-17 — https://cloud.google.com/tpu ; Google Cloud — "AI infrastructure at Next '26" — https://cloud.google.com/blog/products/compute/ai-infrastructure-at-next26
51. Decrypt — "OpenAI plans to buy Google AI chips, looks beyond Nvidia: report" — 2026-10 — https://decrypt.co/382090/openai-plans-buy-google-ai-chips-looks-beyond-nvidia-report ; Taipei Times — 2026-10-28 — https://www.taipeitimes.com/News/biz/archives/2026/10/28/2003866778
52. FourWeekMBA — "Apple, Anthropic Use Google TPUs as Inventory Hits $13.3B" — 2026 — https://fourweekmba.com/ai-apple-anthropic-use-google-tpus-as-inventory-hits-13-3b/ (headline only)
53. DatacenterDynamics — "Oracle will offer Google's TPU AI chip via OCI" — 2026 — https://datacenterdynamics.com/en/news/oracle-will-offer-googles-tpu-ai-chip-via-oci ; AOL — "Broadcom's Long-Term Google TPU Deal Is Bigger Than It Looks" — https://www.aol.com/finance/broadcom-long-term-google-tpu-155634665.html
54. TechCrunch — "Google deepens Thinking Machines Lab ties with new multi-billion-dollar deal" — 2026-04-22 — https://techcrunch.com/2026/04/22/exclusive-google-deepens-thinking-machines-lab-ties-with-new-multi-billion-dollar-deal/
55. Google Cloud Press Corner — "Thinking Machines Expands Use of Google Cloud AI Hypercomputer" — 2026-04-22 — https://www.googlecloudpresscorner.com/2026-04-22-Thinking-Machines-Expands-Use-of-Google-Cloud-AI-Hypercomputer
56. The Register — "It's bubble or nothing for Google ... ~$180B into datacenters this year" — 2026-02-05 — https://www.theregister.com/2026/02/05/alphabet_google_q4_2025/
57. The National — "Alphabet increases spending outlook as it races to build AI data centres" — 2026-07-22 — https://www.thenationalnews.com/business/2026/07/22/alphabet-increases-spending-outlook-as-it-races-to-build-ai-data-centres/ ; The Next Web — https://thenextweb.com/news/alphabet-q2-2026-capex-205bn-cloud-82
58. Tom's Hardware — "Alphabet goes cash flow negative for the first time as AI capex doubles to $44.9 billion in a single quarter" — 2026-07 — https://www.tomshardware.com/tech-industry/big-tech/alphabet-goes-cash-flow-negative-for-the-first-time-as-ai-capex-doubles-to-44-9-billion-in-a-single-quarter
59. Trellis — "Google's AI expansion weighs heavily on climate goals" — 2026-07 — https://trellis.net/article/googles-ai-expansion-weighs-heavily-on-climate-goals/
60. TechRepublic — "Google Nuclear Deal to Add 890 MW Through $4.3B Reactor Upgrades" — 2026-10 — https://www.techrepublic.com/article/news-google-nuclear-reactor-upgrades/
61. The National — "Google lowers Gemini pricing and says AI can save companies $1bn a year" — 2026-05-19 — https://www.thenationalnews.com/future/technology/2026/05/19/google-lowers-gemini-pricing-and-says-ai-can-save-companies-1bn-a-year/
