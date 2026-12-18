# Verification report: Unit economics & lifetime value capture (VALUECAPTURE-01 to -32)

Verifier: independent adversarial check. Date: 2026-12-18.
Notes checked: `work/ws-valuecapture.md` and the researcher's model, `/tmp/claude-0/s/879449878272/scratchpad/model/vc.py`, which I re-ran.
My re-computation script: `/tmp/claude-0/s/879449878272/scratchpad/verify_vc_checks.py`.

## Access limits (read first)

- **Web search ran out almost immediately.** The 200-call budget shared across agents was exhausted after 2 queries. Those 2 queries did return useful results: the Huang resignation/reinstatement, and a Bloomberg-syndication cluster.
- **WebFetch could not reach any third-party host.** finimize.com, aws.amazon.com, nvidianews.nvidia.com, pcgamer.com and newsletter.semianalysis.com all failed DNS. These hosts would need to be allowed in the session's network settings to re-open the cited pages.
- **What I re-read in full, from www.sec.gov via curl:**
  - Nvidia Q3 FY27 press release, CFO commentary and 10-Q (filed 2026-12-09)
  - Nvidia 8-Ks dated 2026-11-12, 2026-11-23 and 2026-12-09
  - CoreWeave Q3 2026 8-K Ex-99.1
  - Nebius Q3 2026 6-K Ex-99.1 and Ex-99.2
  - Oracle 10-Q (Aug 2026) and 10-K (May 2026)
  - Amazon FY2025 10-K (cached)
- **Third-party figures.** For these I relied on cross-checks already recorded by other verifiers in `work/`, plus background knowledge for pre-2026 facts. Each case is flagged.
- **Consequence:** most analyst and index numbers (SemiAnalysis, Ornn, AWS P7, Morgan Stanley and others) are **unverifiable** this session. They are *not* refuted.

## Verdict table

| id | verdict | corrected claim / note | evidence | sources |
|---|---|---|---|---|
| 01 | confirmed (verified_fact) | No change. GAAP cost of revenue was $29,168M. | Every figure appears verbatim in the press release and in the CFO commentary reconciliation. | [PR](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000088/q3fy27pr.htm); [CFO](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000088/q3fy27cfocommentary.htm) |
| 02 | partially_confirmed (verified_fact) | Q4 FY27 guidance is $130.0B ±3% and 71.0–72.0% GAAP/non-GAAP GM, for a **14-week** quarter. **Correction:** "reflecting the initial Rubin ramp" explains the *Q3-vs-Q2* GM dip (75.0% to 74.8%), not the Q4 guide. The CFO commentary gives no driver for the Q4 guide. Also, non-GAAP has **included SBC since Q1 FY27**, which limits comparability with history. | CFO commentary text: "GAAP and non-GAAP gross margins decreased slightly sequentially, reflecting the initial Rubin ramp" sits in the Q3 Gross Margin paragraph. | [CFO](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000088/q3fy27cfocommentary.htm) |
| 03 | confirmed with material nuance (verified_fact) | The $32B is **Nvidia's contingent purchase commitment for cloud-service capacity** from neoclouds. These commitments are "typically six years in duration", decrease as capacity is sold to third parties or used by Nvidia, and are down from $36B in Q2. Revenue share applies only "if certain criteria are met" and "may contribute to revenue in the future". It is **not $32B of revenue**. The model was "introduced in Q2 FY27". | CFO commentary and 10-Q MD&A wording. | [CFO](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000088/q3fy27cfocommentary.htm); [10-Q](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000101/nvda-20261025.htm) |
| 04 | confirmed (reported) | The terms ($5 / ~$8 / shared above, multiyear, terms not final, some US deployments considered) agree across many syndications of one anonymous-source Bloomberg report, which Nvidia declined to comment on. **Corroborating context:** in Huang's 10 Dec 2026 prepared House Intelligence remarks (relayed by press), systems for regional clouds "remain Nvidia's property for their useful life". The unit (package vs die) is not disclosed. | My search hit GuruFocus, TokenPost, Longbridge and TipRanks; verify-ownership and verify-transcript list further syndications. | [TipRanks/TheFly](https://www.tipranks.com/news/the-fly/nvidia-proposes-revenue-share-model-to-cloud-providers-bloomberg-says-thefly-news); [GuruFocus](https://www.gurufocus.com/news/9262466/nvda-unveils-revenuesharing-model-for-overseas-vera-rubin-chips); [TokenPost](https://www.tokenpost.com/news/technology/77826); [Tom's Hardware](https://www.tomshardware.com/tech-industry/big-tech/nvidia-to-tackle-chip-smuggling-by-leasing-advanced-ai-chips-to-regional-cloud-providers-rather-than-selling-them-end-to) |
| 05 | unverifiable (reported) | Keep as single-publisher (SemiAnalysis). Both pages come from the same source, so they are not independent. verify-transcript argues the Rubin base rent should be about $7.0–7.5. | Host blocked; search exhausted. | cited |
| 06 | unverifiable (reported) | Proprietary model output; Rubin figure is a "preview". | Host blocked. | cited |
| 07 | unverifiable (reported) | Vendor index. The H100 figure has internal dispersion: $2.64 on Dec 16 vs $2.98 on Dec 2 on another Ornn page. | Hosts blocked (the researcher also could not fetch them). | cited |
| 08 | partially_confirmed (reported) | $1.70 → $2.35 is SemiAnalysis data relayed by at least two outlets (Seeking Alpha; 24/7 Wall St, per ws-financing). The ~$2.80 for Oct 2026 comes from a single secondary source (FourWeekMBA, from a talk transcript). | ws-financing row citing 24/7 Wall St, 15 Nov 2026. | cited |
| 09 | unverifiable (reported, low) | Both are single sources. A 30–40% fall in *multi-year contract* prices in two weeks is extraordinary; treat it as anecdotal. | Hosts blocked. | cited |
| 10 | unverifiable (reported) | The arithmetic is right: 206.67 / 8 = 25.83. The AWS page itself could not be opened, and the number rests on FourWeekMBA. Capacity Blocks are short-term prepaid premium pricing, not a committed benchmark. | — | cited |
| 11 | confirmed (verified_fact, background) | AWS blog (5 Jun 2025): "up to 45%" reduction; P5 on-demand −44%. $98.32 → $55.04 = −44.0%. The post-cut hourly price is from a third-party listing (DoiT). | Arithmetic plus background knowledge; host blocked. | cited |
| 12 | confirmed with nuance (verified_fact) | DGX Cloud launched "**starting at** $36,999 per instance per month", with 8 **H100 or A100 80GB** GPUs and AI Enterprise included. $6.34/GPU-hr assumes 730 h/month and the *entry* configuration, which was likely A100-based, so it is not an H100 price. | Corroborated by verify-bizmodel and verify-ownership. | cited Nvidia release |
| 13 | partially_confirmed; **downgrade to reported** | These are analyst estimates relayed by press. Several outlets repeating one bank's estimate does not make it a verified fact. **Inconsistency:** the researcher's own Tom's Hardware source says memory rose "**485%**" and Rubin GPUs cost "**$50,000**", while PC Gamer says +435% and $55k. $2.0M / $374k = +435%. $7.8M / 72 = $108.4k and $9.1M / 72 = $126.4k (arithmetic OK). | Researcher's §2.1 URLs; arithmetic. | cited |
| 14 | partially_confirmed (reported) | GB200 at about $3M (HSBC, 2024) matches my background knowledge. GB300 at $4.2–4.3M and the $6.5M outlier could not be re-checked. The GB200 row in the notes was labelled [V]; it should be [R]. | — | cited |
| 15 | partially_confirmed (reported) | Raymond James's ~$3,320 H100 cost matches background knowledge (Aug 2023). Epoch's $6.4k (B200) and UBS's $9,247 (Rubin; second-hand via Wccftech) could not be re-checked. | — | cited |
| 16 | confirmed (verified_fact) | Huang told CNBC (Mar 2024) "$30,000 to $40,000". Nvidia later clarified that pricing varies because it sells systems. The H100 $25–40k range is an analyst/street range, so it is reported. | Background knowledge; multiple outlets. | cited |
| 17 | unverifiable (reported) | These are spoken vendor claims from two venues, and the figures are inconsistent ($40B vs $50B). **Context missed:** on the Q2 FY26 call (Aug 2025), Nvidia described about $35B of Nvidia content within a $50–60B per-GW build. That conflicts with the "~$25B for Grace Blackwell" step in this claim. The Aug 2025 figure is my background recall; I did not re-open it. | verify-bizmodel also could not re-search. | cited; [Q2 FY26 call PDF](https://s201.q4cdn.com/141608511/files/doc_financials/2026/q2/NVDA-Q2-2026-Earnings-Call-27-August-2025-5_00-PM-ET.pdf) (not re-opened) |
| 18 | confirmed (verified_fact) | All figures match. **Wording fix:** the "~68% gross margin" is revenue less cost of revenue *excluding D&A* (CoreWeave books D&A in Technology & infrastructure). It is not a GAAP gross margin. D&A $1,889M is from the cash-flow statement (51.6%); interest is 23.1% of revenue. | 8-K Ex-99.1, read directly. | [CRWV 8-K](https://www.sec.gov/Archives/edgar/data/1769628/000176962826000461/coreweave3q26earningspress.htm) |
| 19 | confirmed with missing context (verified_fact) | All figures match, with these qualifiers:<br>• Payback is "on a revenue basis… does not factor in any prepayment".<br>• ACV/MW is a "weighted avg. of deals up to 5 years".<br>• **Missed:** Q3 revenue includes about **$325M of non-recurring "asset-light" revenue**, roughly a third of the quarter. That flatters the 53.2% AI-cloud margin and the 36% D&A ratio; on about $656M of recurring revenue D&A is about 54%. | 6-K Ex-99.1 and Ex-99.2, read directly. | [Ex-99.1](https://www.sec.gov/Archives/edgar/data/1513845/000110465926126008/tm2629571d1_ex99-1.htm); [Ex-99.2](https://www.sec.gov/Archives/edgar/data/1513845/000110465926126008/tm2629571d1_ex99-2.htm) |
| 20 | partially_confirmed (mixed) | The claim mixes verified and reported items:<br>• **Verified:** Oracle "servers and networking equipment with estimated useful life of six years" (10-Q, Aug 2026); Amazon changed a subset of servers from 6 to 5 years effective 1 Jan 2025 (10-K); Nebius 4 → 5 years (6-K).<br>• **Background-verified:** CoreWeave 6 years (from 5, Jan 2023).<br>• **Reported:** Alphabet and Meta (secondary roundup); Burry's $176B; Huang's "8+ years".<br>• **Add:** Nvidia's own 10-K uses 2–7 years for compute hardware, and its neocloud commitments are typically 6 years. | Filings read directly. | [Oracle 10-Q](https://www.sec.gov/Archives/edgar/data/1341439/000119312526389274/orcl-20260831.htm); [Nebius Ex-99.2](https://www.sec.gov/Archives/edgar/data/1513845/000110465926126008/tm2629571d1_ex99-2.htm); [Nvidia 10-Q](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000101/nvda-20261025.htm) |
| 21 | unverifiable (reported, low) | These are vendor trackers with wide dispersion ($14k–27k for H100). Calling them "retention vs new" also mixes list and street prices. | — | cited |
| 22 | partially_confirmed (reported) | Epoch's (Mar 2025) 40x/yr is for one capability threshold (GPT-4-level on PhD-science questions), with a 9–900x range across thresholds. It is not an overall median. The "13x / 75x / 4.7x" update could not be checked. | Background knowledge. | cited |
| 23 | partially_confirmed; **downgrade to reported (mixed)** | **Verified:** Nvidia *claimed* "up to 10x" (CES 2026 release; background knowledge); CoreWeave's 4.8x (Cognition, first workloads) is verbatim in its 8-K. **Not checkable:** SemiAnalysis's 62% and 1.4–3x. The claim as a whole is not a verified_fact. | CoreWeave 8-K. | cited |
| 24 | partially_confirmed; **downgrade to reported (mixed)** | EIA and CBRE are primary publishers but could not be opened. Rubin TDP 2.3 kW and 136 kW/rack come from SemiAnalysis and a search-extracted Nvidia blog, so they are reported. **Caveats:**<br>• CBRE's ~$196/kW-mo is for 250–500 kW requirements; wholesale AI deployments price lower.<br>• 136 kW / 72 = 1.89 kW IT per GPU, which with PUE 1.2 gives about 2.3 kW facility, below the 2.8 kW model base. | — | cited |
| 25 | partially_confirmed (inference) | **Input mismatch:** `vc.py` uses **$0.75/hr** facility in the TCO, not the stated $0.59. With $0.59, TCO is **$4.52/installed hr and $5.32/billable hr**; the claimed $4.68/$5.51 requires $0.75. Capital annuity alone is 75–78% of TCO; including 3% maintenance it is 84–87%. | Re-run of vc.py; my script. | vc.py |
| 26 | partially_confirmed (inference) | Arithmetic is right: 0.28 × 75k + (120k − 75k) = $66k = 55% of $120k. **Weaknesses:**<br>• A blended company COGS ratio is applied to a rack-level product. Memory-heavy Rubin COGS is likely above 28%; HBM4 alone is about $5k per package, per UBS (reported).<br>• The $120k all-in includes scale-out networking that is partly Nvidia content.<br>• The low/high cases hold third-party content at $40k vs $45k in base, which is inconsistent.<br>Treat $66k as ±15%. | Re-run. | vc.py |
| 27 | partially_confirmed (inference) | Outputs reproduce exactly ($183,820 / $77,076 / −$4,495 / +$193,258). **Not enforced:** the cloud's participation constraint. In base years 4–5 (rent $5.22, $4.44) the cloud keeps ≤ $0.22/hr, below its $0.59–0.75 facility cost. If the cloud must at least cover facility cost, base NPV falls to about **$70.7–72.3k** (nominal take $174–177k). **Also:** this differs from the project's canonical model (MODEL_SPEC M4 NPV $84.5k, mid-year discounting). The 1.43x vs sale GP is valid only if Nvidia is supply-constrained. | My script. | vc.py; [calc-verify-unit.md](calc-verify-unit.md) |
| 28 | confirmed (inference) | Reproduces exactly ($4.17 / $5.06 / $4.92 / $5.97; 6-year row $3.67–4.46). The breakeven is a flat take with zero decline, 9% discount and $66k capex. | Re-run. | vc.py |
| 29 | partially_confirmed (inference) | Arithmetic reproduces ($13.3B; capex $23.6B; sale $26.8B). The 2.8 kW/GPU base looks high versus 1.89 kW IT × PUE ~1.2 plus networking (~2.3–2.5 kW). At 2.27 kW the figures become $16.4B/yr take, $29B capex and $33B sale per GW. | My script. | vc.py |
| 30 | partially_confirmed (inference) | Arithmetic is right. **Nebius:** whether ACV/MW is per IT or facility MW is undisclosed, and it may include non-GPU services. **CoreWeave:** "over 1.7 GW" is end-of-period active power, and >200 MW was added in-quarter; at ~1.6 GW average the figure is ≈ $9.2B/GW-yr. **Huang's figure:** his $40–50B is a vendor "rent" claim, likely at retail/token pricing, so it is not like-for-like. | 8-K / 6-K. | cited |
| 31 | partially_confirmed (inference) | The logic is sound, and Nvidia's own Q3 PR uses "Vera Rubin NVL72" (a package count). But the unit is undisclosed, so "almost certainly" is too strong. Restate as "most likely per package". | Q3 PR. | [PR](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000088/q3fy27pr.htm) |
| 32 | partially_confirmed (speculation) | The price ladder rests on one publisher (SemiAnalysis). The −15%/yr base is a judgment. The 2026 re-inflation, followed by the Dec 2026 B200 softening, supports a wide range. | — | cited |

## Model inputs I would adjust

| Input | Proposed | My suggestion | Reason / source |
|---|---|---|---|
| Rubin committed price at start | 8.50 (6–12) | Keep 8.50 as the list-based base, but run **7.0–7.5** as an alternative base. Low 5.5. | Rests on a single SemiAnalysis figure; B200 indices softening in Dec 2026; verify-transcript argues for 7.0–7.5. |
| Nvidia senior take | 5.00 (5–5) | **4.5–5.5**, plus a package/die flag | "Roughly $5"; base = low = high hides the uncertainty. |
| Share above $8 | 50% (30–50%) | Base 50%, **low 0–25%** | Undisclosed. The WSJ (Aug 2026) 50% above-threshold figure is a different programme. |
| Waterfall mechanics | min(P,5) | **Add a participation constraint**: Nvidia take ≤ P − cloud facility cost (~$0.6–0.9) | Otherwise years 4–5 overstate the take; NPV −$5–6k. |
| Facility + power | 0.59 (0.40–0.90) | Make the TCO code and the stated input consistent. The code uses 0.75 in base; colocation is 150 in the code vs 175 in the input table. | Internal inconsistency. |
| Per-GPU facility power | 2.8 (2.2–3.5) kW | **2.4 (2.1–3.0)** | 136 kW / 72 = 1.89 kW IT; PUE 1.15–1.3; networking +10%. |
| Neocloud cost of capital | 11% (9–13%) | **9% (7.5–13%)** | CoreWeave DDTL 4.5: SOFR+300, ~7.4% implied, IG-rated (Dec 2026). Weighted average cost of debt 7.9% at Q3 2026 (ws-financing). Equity cost raises WACC above debt cost. |
| Economic life | 5 (4–6) | Keep, but add 6 as a co-base | Nvidia neocloud commitments are "typically six years" (10-Q); Oracle and CoreWeave use 6; Nvidia's 10-K uses 2–7. |
| Neocloud EBITDA margin / D&A% | 62% (40–62%) / 52% (36–52%) | Raise the D&A low end to **~50%** | Nebius's 36% is flattered by $325M of non-recurring revenue (≈54% ex-asset-light). |
| Nvidia GM on content | 72% (71–75%) | Keep; add a 65–68% downside for rack-level, memory-heavy Rubin | Blended margin ≠ Rubin system margin. FY28 GM guide 72–73% (reported, call coverage). |
| Nvidia cash capex/GPU | 66k (55–69k) | **66k (58–78k)** | A higher COGS ratio and Nvidia also paying for networking/installation widen the high end. CoreWeave lent $72.8k of debt per GB300 GPU (ws-financing), which suggests all-in GB300 cost was well above rack/72. |
| Residual value | 10% (0–20%) | Keep; tie the low case to export-licensing frictions | The 19 Nov 2026 BIS rule requires licences for Brazil, Indonesia, Malaysia, Singapore and Thailand (10-Q), which limits resale markets. |
| VR200 rack price | 7.8 (7.0–9.1) | Keep; note the source conflict (485% vs 435%; $50k vs $55k per GPU) | Tom's Hardware vs PC Gamer. |
| Ownership NPV output | 77,076 | Report about **$71k** with the participation constraint, and reconcile with the canonical model's $84.5k | My script; calc-verify-unit. |

## Material facts the researcher missed

1. **CEO turmoil.**
   - Huang resigned 11 Nov 2026 (8-K, 12 Nov); Kress was interim CEO.
   - He was reinstated 22 Nov 2026 (8-K/PR, 23 Nov).
   - The 9 Dec 8-K states the resignation was "due to his violations of the Company's Code of Conduct and Conflict of Interest Policy". He forfeited about $189M of unvested equity, and his salary is $1 through FY2028.
   - Board investigation into Huang's relationship with a former Megaspeed executive. Key-person and governance risk bears directly on a multi-decade ownership model.
   - Sources: [8-K Nov 12](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000082/nvidiaannouncesceotransiti.htm), [PR Nov 23](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000090/nov23pressrelease.htm), [8-K Dec 9](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000100/nvda-20261207.htm).
2. **Material weaknesses.**
   - Nvidia's Q3 FY27 10-Q says disclosure controls were **not effective** as of 25 Oct 2026, due to material weaknesses in ICFR.
   - Management's FY26 ICFR conclusion and PwC's ICFR opinion "should no longer be relied upon".
   - A Form 12b-25 (late filing) was filed 4 Dec 2026.
   - This matters for any new lease/revenue-share accounting.
   - Source: [10-Q](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000101/nvda-20261025.htm).
3. **What the neocloud model really is.**
   - Neoclouds buy Nvidia hardware, and Nvidia commits to buy cloud services back.
   - The neoclouds "can unilaterally stop providing to us and sell to third-party customers at more advantageous rates".
   - Commitments are "typically six years"; the model was introduced in Q2 FY27; the total was trimmed from $36B to $32B.
   - Source: [10-Q](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000101/nvda-20261025.htm).
4. **Remote-access export rule (19 Nov 2026).**
   - It adds licensing for overseas data centers, including neoclouds, that serve specified foreign entities.
   - It requires BIS licences for Brazil, Indonesia, Malaysia, Singapore and Thailand.
   - Nvidia has stopped shipping H200 to China.
   - This is the regulatory driver behind the ownership pitch.
   - Source: [10-Q](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000101/nvda-20261025.htm).
5. **Huang's 10 Dec 2026 prepared remarks to the House Intelligence Committee.**
   - Integrated systems for regional cloud providers remain Nvidia's property for their useful life.
   - Vera Rubin is offered to them only under this "end-to-end compliance" model.
   - This is reported (multiple outlets); it is the closest thing to an on-record confirmation of the title-retention leg.
   - Sources: [Axios](https://www.axios.com/2026/12/10/nvidia-jensen-huang-congress-chip-diversion), [Tom's Hardware](https://www.tomshardware.com/tech-industry/big-tech/nvidia-to-tackle-chip-smuggling-by-leasing-advanced-ai-chips-to-regional-cloud-providers-rather-than-selling-them-end-to) (both via ws-bizmodel; not re-opened).
6. **Nebius Q3 revenue includes ~$325M of non-recurring asset-light revenue.**
   - Other Nebius figures: 2026 capex about $27B; 2027 revenue $12–13B; 2027 capex $40–45B; pre-tax breakeven in Q4 2027, assuming 5-year depreciation.
   - Source: [Ex-99.2](https://www.sec.gov/Archives/edgar/data/1513845/000110465926126008/tm2629571d1_ex99-2.htm).
7. **Investment-grade neocloud debt is far cheaper than 11%.**
   - CoreWeave's $4.3B DDTL 4.5 closed 14 Dec 2026 at SOFR+300 (~7.4% implied).
   - Rated A-/Baa1/A(low); secured by 59,688 GB300s under a Meta take-or-pay contract; about $72.8k of debt per GPU.
   - This shrinks the "financing arbitrage" leg of the ownership thesis.
   - Source: [CoreWeave IR](https://investors.coreweave.com/news/news-details/2026/CoreWeave-Closes-4-3-Billion-Investment-Grade-Financing-Facility-Further-Capitalizing-on-the-Strength-of-its-Contracted-Customer-Demand/default.aspx) (via ws-financing / verify-financing).
8. **Nvidia vendor-financing signals.**
   - DSO rose to 64 days from 60, on "extended payment terms on large, multi-quarter agreements with certain investment-grade customers".
   - Inventory rose to $39.7B.
   - Source: [CFO commentary](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000088/q3fy27cfocommentary.htm).
9. **Q4 FY27 is a 14-week quarter, and non-GAAP measures include SBC from Q1 FY27.** Both affect GM and revenue comparisons used for the COGS ratio.
   - Source: [CFO commentary](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000088/q3fy27cfocommentary.htm).
10. **WSJ (28 Aug 2026): Nvidia paused some revenue-sharing deals with AI clouds.**
    - The July 2026 programme reportedly took 50% above a threshold.
    - This is precedent for the above-$8 share, and evidence that such deals have stalled before.
    - Sources: [The Star](https://www.thestar.com.my/tech/tech-news/2026/08/28/nvidia-pauses-revenue-sharing-deals-with-ai-cloud-companies-wsj-reports), [DCD](https://www.datacenterdynamics.com/en/news/nvidia-pauses-some-cloud-revenue-sharing-deals-report/) (via verify-transcript).

## Overall assessment

**Primary-sourced financials are accurate.** Nvidia Q3 FY27 and the CoreWeave and Nebius Q3 figures match the SEC documents exactly. Two framing errors:
- The Q4 GM-decline attribution.
- The $32B is a purchase commitment, not revenue.

**Several claims are over-labelled as verified_fact:**
- 13: analyst rack estimates.
- 23: SemiAnalysis throughput figures.
- 24: TDP and rack power.
- The GB200 [V] in the notes.

These should be `reported`.

**The model arithmetic reproduces exactly**, but:
- The stated $0.59 facility input does not match the $0.75 used in the code.
- The waterfall lets Nvidia take the cloud's entire revenue in late years, which overstates NPV by about $5–6k per GPU.
- The 2.8 kW/GPU assumption understates GPUs per GW.
- The neocloud cost of capital (11%) is stale against December 2026 IG financing (~7.4%).

**Material governance, accounting-control and export-rule developments were omitted:** Huang's resignation and reinstatement, the ICFR material weaknesses, and the 19 Nov 2026 remote-access rule.

**Third-party price and estimate claims could not be re-checked** (blocked hosts, exhausted search). They are marked unverifiable, not refuted.
