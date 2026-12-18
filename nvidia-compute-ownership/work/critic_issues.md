# Critic issues (report sections)

The house view comes through consistently overall. Every chart path resolves to an existing file in charts/. All 135 unique URLs in the sections appear in data/source_registry.csv, and a spot-check of 18 against registry context found nothing that looks invented; the only mismatch is the mlq.ai slug. The Appendix A ledger totals (293/156/107/30; 160/84/43/6) and the counts of 108 added facts and 695 URLs reconcile with the data files.

The main problems are stale model numbers in sections written before the 04:20 v2 regeneration. Sections 02, 04 and 05 were written at 04:12–04:17, before funding_cost_comparison.csv and the survival-adjusted host-cloud NPVs were regenerated.
- **Funding comparison.** §4.8 and §5.6 quote +$9.6k / +$6.2k / −$0.1k / −$7.5k and a $9.7–10k edge. These contradict Figure 12 and the digest (+1.1 / −2.0 / −7.8 / −14.6; edge ~$9k). §6 and Table 7.1 also carry $9.7k.
- **Host-cloud NPVs.** §5.10 and §2.5 use −$4,765 / +$20,490 / −$17.7k, which contradict Figure 21 and §9 (−$4.3k / +$20.1k / −$16.5k).
- **Defection breakeven.** §7.3 still uses the superseded v1 figure of 0.565 instead of 0.48.
- **Price path.** §2.5 says the price is below $6.40 from year 2; it is year 3.

Other substantive issues:
- §3.1 labels the Q4 margin guide as caused by the Rubin ramp [Verified], against the verifier's finding.
- §3.6 understates the capital needed per 10% of retained volume by leaving out the $45k of non-Nvidia content.
- §7.6 attaches the −$263B base result to the narrow, licence-gated strategy that the model actually values at +$101B.
- Figure 8 is embedded twice (§5 and §6).
- Appendix B's key-filings list is malformed Markdown, with nested empty links, labels attached to the wrong URLs and raw ledger text as link text.
- The `../../models/` links break in the assembled report.

Minor inconsistencies in the SB Energy effective date, rack price, the Lucent figure and the +$186B/+$187B overlay should be harmonised. Section 9 and the Front matter are the cleanest against the digest and can serve as the reference when fixing the others.

- [high] 04_owner_financier.md | §4.8, lines 195-199 (text after Figure 12) | These funding-comparison numbers are stale and contradict both the chart they describe and the digest. The text says +$9.6k at 8.5%, +$6.2k at 10% and −$0.1k at 13%, a gap of $9.7k. Chart 12 and data/funding_cost_comparison.csv (regenerated 04:20, after this section was written at 04:17) show +$1.1k at 8.5%, −$2.0k at 10%, −$7.8k at 13% and −$14.6k at 17%. The text also says the 8.5% buyer earns +$9.6k while Nvidia's increment is $1.1k, but the chart's whole point is that the two are equal. | FIX: Use the v2 figures: +$1.1k / −$2.0k / −$7.8k / −$14.6k, a gap of about $9k against a 13% owner and about $3k against a contracted 10% borrower. Rewrite the 'Better-funded buyers' bullet: a 10% contracted neocloud is at −$2.0k, and Nvidia's +$1.1k equals the cheaply funded buyer's NPV.
- [high] 05_unit_economics.md | §5.6 item 1 (line 163) and §5.13 box (line 283) | The same stale funding-cost numbers appear here: +$9.6k at 8.5%, +$6.2k at 10%, −$0.1k at 13%, −$7.5k at 17%, and an edge of about $10k per GPU. They are cited to data/funding_cost_comparison.csv, which actually says +1.1 / −2.0 / −7.8 / −14.6. The paragraph also contradicts itself: +$9.6k for the buyer at 8.5%, but '+$1.1k for Nvidia at the same 8.5%'. House view item 3 and §9.6 give ~$9k and ~$3k. | FIX: Replace with the v2 values. The edge is about $9k against a 13% owner and about $3k against a 10% contracted borrower. Change '$10k' in the §5.13 box to '~$9k'.
- [high] 05_unit_economics.md | §5.10 host-cloud table (lines 250-251) and Figure 21 takeaway (line 256) | The host-cloud NPVs are the pre-audit figures without the survival adjustment. Base M4 is −$4,765 with annual +10,708 / +1,058 / −6,855 / −8,958 / −8,367; M4c is +$20,490; the low case is −$17.7k. The digest, unit_economics_results.json and Figure 21 itself show −$4,288 (≈−$4.3k), M4c +$20,147 and low −$16,525. Annual flows should be 10,654 / 1,042 / −6,685 / −8,648 / −7,997, and M4c years 2–5 are about 3,667 / 3,631 / 3,594 / 3,558. The takeaway sentence contradicts the chart printed directly above it. Section 9 uses −$4.3k / −$16.5k, so the sections disagree. | FIX: Update the table rows and the takeaway to the survival-adjusted v2 values: base M4 −$4.3k, M4c +$20.1k, low −$16.5k.
- [high] 02_catalyst.md | §2.5 item 3 (line 93) | The text says the base price path 'is below $6.40 from year 2'. That is wrong: year 2 is $6.56, which is above $6.40. The path is below $6.96 from year 2 and below $6.40 from year 3, as the digest, the house view (item 4), Front finding 5, §5.10 and §9.4 all say. The same sentence gives the host NPV under M4 as −$4,765, a stale pre-survival-adjustment figure; v2 is −$4,288 (≈−$4.3k). | FIX: Write: 'It is below $6.96 from year 2 and below $6.40 from year 3, and the host's survival-adjusted NPV under M4 is about −$4.3k per GPU at 13%.'
- [high] 07_platform_competition_analogs.md | §7.3, line 68 | The text uses the superseded v1 channel-defection breakeven: 'ownership stops adding value once each owned GPU costs Nvidia about 0.565 GPUs'. The digest and house view item 6 state that 0.565 is a v1 figure and that the v2 favourable-case breakeven is 0.484. §9.5 correctly uses 0.48, so the sections conflict. This also contradicts the writer's own return note, which calls 0.565 'house view'. | FIX: Replace 0.565 with ~0.48 (v2 favourable case; 0.484 in the digest).
- [high] 12_appendices.md | Appendix B, lines 73-102 ('Key primary filings') | The list is malformed and will render as broken links:
- Nested link syntax with empty targets, e.g. `[[Nvidia Q3 FY27 10-Q](); [Q3 FY27 CFO commentary]()](url)`.
- The same two-label string is attached to two different URLs, so the 10-Q label points at the CFO commentary and the Nebius label at the CoreWeave 10-Q.
- The 'Lucent; Nortel; GE' label is reused for three different URLs.
- Lines 86-102 use raw ledger rows ('BIZMODEL-01 | confirmed | — | FY16 10-K…') as link text. Some point at unrelated filings: BIZMODEL-01 text links to the FY2026 10-K, and BIZMODEL-05 text links to the Mellanox closing 8-K. | FIX: Rebuild the list as one clean `[Document name](url)` per line, with each label matching its own URL. Drop the raw ledger text.
- [medium] 03_business_model_evolution.md | §3.1 bullet 2 (line 28) | The text says 'Q4 FY2027 is guided at 71.0–72.0% on the Vera Rubin ramp [Verified]'. The brief's corrections and ledger VALUECAPTURE-02 (also quoted in Appendix A) say the CFO commentary gives no driver for the Q4 guide. Nvidia linked only the Q3-vs-Q2 dip to the Rubin ramp, and the guide 'is not explained by Rubin ramp alone'. This attaches a Verified label to a causal claim the verifier rejected. | FIX: Write: 'Q4 FY2027 is guided at 71.0–72.0% [Verified]; Nvidia attributed the Q3 dip to the initial Rubin ramp but gave no driver for the Q4 guide.'
- [medium] 03_business_model_evolution.md | §3.6 point 3 (line 142) | The text says each 10% of Data Center volume retained 'would need roughly $8.4–9.7B a year of capital at Nvidia's cost'. That counts only Nvidia's own COGS (~28% of $33B). It omits the $45k of non-Nvidia server content per $75k of Nvidia content, which the unit model (K = $66k) and §§4, 5 and 9 treat as part of Nvidia's cash outlay. On the report's own basis, $33B ≈ 440k GPUs × $66k ≈ $29B a year, about 3× LTM capex, not 0.8–1.0×. The error understates capital intensity in the section that argues the company is capital-light. | FIX: Recompute on the $66k basis (≈$29B a year, ≈2.5–3× LTM capex), or state explicitly that the figure excludes third-party server content and give both numbers.
- [medium] 06_value_framework.md | §6.5 point 2 'Cheaper capital' (line 86) | The text says 'about $9.7k per GPU at 8.5% against 13%'. That is the pre-audit funding gap. The v2 comparison, with compliance and hazard applied to every owner, gives +1.1 − (−7.8) ≈ $8.9k. The house view, Front finding 6 and §9.6 use ~$9k. The brief's own 'added' note still says ~$9.7k, but the later audit note supersedes it. | FIX: Change to '~$9k per GPU against a 13% owner, ~$3k against a contracted 10% borrower'.
- [medium] 07_platform_competition_analogs.md | Table 7.1, Financing partner row (line 17) | The table gives the funding edge as '~$9.7k per GPU better than a 13% neocloud funder'. This is the stale pre-audit figure; v2 is ~$9k, about $3k against a contracted borrower, as used in §9.6 and the Front matter. | FIX: Replace with '~$9k vs a 13% neocloud; ~$3k vs contracted IG debt'.
- [medium] 07_platform_competition_analogs.md | §7.6 'Worth keeping narrow' bullet (line 121) | The bullet recommends the GE-2015/Caterpillar template: ownership only where it unlocks otherwise-impossible sales. It then says 'In our base scenario that path still lowers value by $263B'. The −$263B base assumes 75% displacement, which is the opposite of that narrow path. The narrow path corresponds to the 0% displacement case, +$101B. As written, the sentence implies the recommended strategy destroys value, which contradicts house view items 3 and 5. | FIX: Write: 'Applied broadly (base scenario, 75% displacement) ownership lowers value by $263B at 12%; confined to licence-gated demand (0% displacement) it adds about +$101B [Estimate].'
- [medium] 05_unit_economics.md / 06_value_framework.md | 05 line 108 and 06 line 26 | Figure 8 (08_value_capture_split.png) is embedded twice with an identical caption, in §5.4 and §6.2. The brief requires each figure once. | FIX: Keep the embed in one section, preferably §6.2 where the framework uses it. In the other, refer to it in text ('see Figure 8, Section 6').
- [low] 02_catalyst.md, 06_value_framework.md, 10_time_sovereignty.md | Links of the form `../../models/*.py` (02 line 91 and 93; 06 lines 11 and 24; 10 lines 59 and 103) | In the assembled report (report/nvidia_compute_ownership_report.md), `../charts/` resolves correctly to the project-root charts/, but `../../models/...` resolves outside the project root, to /home/user/Australia-Game-/models. build/assemble.py rewrites only `](../charts/`. All these model-file links are therefore broken in the final document. | FIX: Change them to `../models/...`, matching the assembled file's location, or use plain code-formatted paths without links as the other sections do.
- [low] 05_unit_economics.md | §5.1 M4 definition (line 14) | 'Nvidia pays maintenance and compliance; the host pays hosting and operations' is stated as a fact of the arrangement with no label. §4.2 notes that Bloomberg did not report that Nvidia bears maintenance and compliance costs, so this is a modelling assumption. | FIX: Rephrase as 'We assume Nvidia pays… [Estimate]' or 'model assumption'.
- [low] 02_catalyst.md vs 03/04/07 | 02 line 38; 03 line 99; 04 Table 4.1/4.2; 07 Table 7.1 | The effective date of the SB Energy residual value guaranty is described inconsistently. §2 says 'payments are expected from 2028'; §§3, 4 and 7 say it becomes effective phase by phase 'from FY2029' or 'originally scheduled for FY2029'. The brief says 'mostly effective from FY2029'. | FIX: Use 'phased in from FY2029' everywhere, or explain that FY2029 begins in calendar 2028.
- [low] 03_business_model_evolution.md vs 05_unit_economics.md | 03 line 60; 05 Table §5.2 line 27 | The Vera Rubin NVL72 rack price is inconsistent. §3 cites $5–8.8M (Tom's Hardware). §5 bases X = $45k on 'rack estimates $7.8–9.1M ÷ 72' (Morgan Stanley, DigiTimes, Bernstein per VALUECAPTURE-13). The model's $120k × 72 = $8.64M implicitly sits at the top of §3's range. | FIX: Harmonise. Cite the $7.8M (Morgan Stanley) to $9.1M (Bernstein) range in §3, or note that the lower press estimates exist and that the model uses ~$8.6M.
- [low] 04_owner_financier.md vs 10_time_sovereignty.md | 04 §4.9 line 207; 10 §10.5 line 109 | Lucent's customer-financing loss is given as 'reserved $2.1B against $3.0B drawn' in §4 and as 'a $2.25B customer-financing provision in FY2001' in §10, with the same source. A reader will see two different numbers for the same event. | FIX: Use one figure, or explain the difference (e.g. reserve balance vs P&L provision).
- [low] 08_scenarios.md | §8.8 table line 194 and point 2 (line 206) | 'Base, favourable unit terms + M4' is given as +$186B. The brief's correction note and the digest's rounded components (+8 + 179) give +$187B. The unrounded data are 186.48, so +$186B is arithmetically right but differs from the brief. | FIX: Keep +$186B, since it is correct to the data, and make sure no other section or summary quotes +$187B; or align on one figure throughout.
- [low] 08_scenarios.md | §8.6 table, row 'Base, reported waterfall (M4)' (line 158) | This row shows M4 incremental NPV of −$6.6k, while every other section gives the base M4 headline as −$1.2k. The difference is the scenario's 0.10 channel defection. That is stated in the table lead-in but not in the row, so a skimming reader will see a contradiction. | FIX: Add '(incl. 0.10 defection)' to the row labels, or add a footnote reconciling −$6.6k with the −$1.2k headline.
- [low] 06_value_framework.md | Figure 18 takeaway (line 109) | The text says the fleet earns '46–69% pre-tax' on Nvidia's $66k cash cost. The chart footnote says the Nvidia ranges are the modelled average ±20%, a mechanical band rather than a modelled range, and that the basis is 'manufacturing cost' ($21k), which conflicts with the $66k in the text. A skeptical reader would question presenting a ±20% band as a result. | FIX: State that the Nvidia ranges are the base estimate ±20%. Align 'cash cost ($66k)' with the chart's wording, or regenerate the chart footnote.
- [low] 04_owner_financier.md | §4.8 'Debt cost alone' bullet (line 199) | The claim that 100–200bp is 'worth roughly $0.05–0.15 per GPU-hour' is unsourced and unlabelled. On $120k at 7,446 billable hours, 100–200bp is about $0.16–0.32/hr on the full balance, or roughly half that on an amortising average. The stated range sits at the low end and its basis is not given. | FIX: Show the basis (an average amortising balance) and label it [Estimate], or drop the per-hour translation.
- [low] 04_owner_financier.md | §4.8 bullet 'Debt' (line 168) | The claim of hyperscaler bond issuance of '~$279–289B in 2026' links to an mlq.ai article whose slug reads 'hyperscaler-bond-issuance-reaches-about-220-billion'. The registry context attributes the $279–289B to mlq.ai plus yieldtheory. A reader following the link may find $220B and judge the figure unsupported. | FIX: Add the second source (yieldtheory) from the registry, or say that $220B was an earlier YTD figure and $279–289B is later.
- [low] 08_scenarios.md | §8.2 last paragraph (line 45) | The text calls the base 2027 retention of $21B 'close to' StoneX's ~$31B a year. That gap is about a third and is not 'close'. StoneX's figure is also expressed as FY2028 revenue, not DC system value. | FIX: Write 'about two-thirds of StoneX's ~$31B estimate [Reported]' or similar.

# Writer notes on contradictions

## write:2
 value, so $4.25B is a ceiling (TRANSCRIPT-12).

Contradictions and points to note:
- **Fed hike (9 Dec, 25bp to 4.00–4.25%).** `ws-transcript.md` labels it `verified_fact` (CNBC). The ledger (TRANSCRIPT-29) marks it unverifiable/reported. I followed the ledger: [Reported], "not re-checked by our verifier".
- **Huang reinstatement date.** `ws-transcript.md` and ledger LONGTERM-01 say 23 Nov. The verify note and TRANSCRIPT-26 say reinstated 22 Nov (effective immediately), with the 8-K and press release dated 23 Nov. I used 22 Nov, per the brief.
- **"Best day since 23 Nov" (+31%).** The research note states it; the verifier did not re-check it. I omitted it.
- **Price/payback figures not used.** I used the digest's v2 figures (payback 3.8 years against the forgone sale; ~$66k cash outlay). I did not use the research note's $5–8M rack price, 1.9–3.0-year payback or 0.6-year cash payback; the rack price is unsourced.
- **Above-$8 share.** The tornado shows Nvidia's 30%–70% share above $8 has zero effect on the M4 base, because the base price starts at $8.00 and falls. This supports the house view that the senior $5 tranche and host viability matter, not the upper band.
- **Patel's "we're not in a demand constrained world."** I note that it cuts against the ownership value case: under full displacement every retained GPU is a lost sale. This is consistent with the house view.
- **No conflict with the house view.** One nuance: the transcript and the research note call the model compliance-driven, while the verifier and the house view say the motive is mixed (the July AI Compute Partnership came first). I wrote it as mixed.
- **Citations.** Body links to `models/sensitivity.py` and `models/unit_economics.py` for model numbers. `work/` files appear only in the closing "Sources for this section" line.


## write:3
 release; HISTORY-04/05.

**Places where sources contradict each other or the house view:**
- **Huang's 10 Dec 2026 statement.** verify-bizmodel (BIZMODEL-23) confirms it as a verified fact before the House Intelligence Committee. verify-history (HISTORY-25) says outlets disagree on which committee heard it (Foreign Affairs, Select Committee on China or Intelligence) and labels it reported. I followed the house view and the ledger: [Verified], Intelligence Committee.
- **Reinstatement date.** The ledger (HISTORY-24) and ws-history say Huang was reinstated on 23 Nov 2026. The brief says 22 Nov, announced 23 Nov. I used the brief's wording.
- **$105B SB Energy residual value guaranty.** The brief says it covers "data-centre, power and transmission assets, not GPUs". The verify notes and the 8-K summary describe it only as covering "defined portions of lease and power payments" for ~4.25 GW of leases. My sources never mention "transmission". I used the brief's wording, but it is not directly supported by my sources.
- **Effective guarantee exposure.** verify-bizmodel puts it at "≤13" ($3.5B + $9.5B, less $712M escrow, so about $12.3B). The house view's "~$13B" is consistent; I wrote "about $13B".
- **Corrected figures used, superseded ones left out.**
  - Excluded from the section: ws-bizmodel's 1.9–3.6x rent multiple, its $272B obligation aggregate and the $97.7B cash figure.
  - Corrected per HISTORY-27: ws-history's "$33B of capital per 10% of Data Center owned" is the forgone upfront revenue. The capital at cost is about $8.4–9.7B a year, which is what I used.
  - Units fixed per verify-bizmodel: the Lambda leaseback is stated in GPUs (about 18,000), not servers.
- **Two small source discrepancies, not material:**
  - Nine-month FY27 revenue sums to $293,680M from the quarterly CSV versus $293,681M reported.
  - FY2023 non-marketable equity is $299M in the FY23 10-K but the FY24 roll-forward opens at $288M. I wrote $0.3B.
- **No conflict with the house view's substance.** The section concludes that owned compute adds about zero to Nvidia's economics today, that the verified shift is to financier, guarantor and capacity buyer, and that this is not yet a structural transformation.
- **Section cross-reference.** The section points to "the ownership-economics sections that follow" for unit economics rather than a section number, because I don't know the numbering of other sections.

## write:5
es: digest; data/unit_economics_results.json.

**Contradictions and notes:**
- **Year counting in house view item 4.** It says the price "is below $6.40 from year 2". The model's base path is $8.00, $6.56, $5.38, $4.41, $3.62. Counting the first year as year 1, the price is below $6.40 from the **third** year and below $6.96 from the second. The house view is only right if years are numbered from 0, as the model's code does. I wrote it with years counted from 1.
- **Funding edge.** House view item 3 says "~$10k/GPU at 8.5% vs 13%". The model gives $9,623 − (−$85) ≈ $9.7k, which is consistent. Against an investment-grade contracted neocloud at 10%, the edge is only about $3.4k ($9.6k − $6.2k). That is consistent with the "100–200bp gap".
- **Old figures I quoted, clearly marked as superseded.**
  - The v1 M4 headline of about +$30.5k at 9% and v1's 64% Monte Carlo win rate come from calc-verify-unit.md. I used them only in the v1-to-v2 bridge, because the task asked me to explain the revision.
  - The $30.5k to $26.1k step is attributed to the maintenance basis. The v1 favourable inputs are otherwise identical, and the difference matches about $1,080/yr of extra maintenance discounted over five years.
  - I did not use the older ws-valuecapture.md figures ($77k NPV, 1.43x).
- **The no-host-constraint value from redteam-econ.md is v1 and not used.** That file gives +$4.7k at 9% with a $0.75/hr host floor. The v2 M4c result (a $0.50/hr floor) is −$26.4k at base and +$4.5k in the favourable case.
- **Figure 12 not embedded.** I cited the funding-comparison numbers from data/funding_cost_comparison.csv instead, because Figure 12 is not in this section's list.
- **Undated reference to the financing workstream.** I stated "the project's own financing work put Nvidia WACC at ~11–13%" as an [Estimate]. It comes from redteam-econ.md, citing ws-financing, and has no URL.
- **AI Enterprise $4,500 list price.** I labelled it [Verified] per ledger entry BIZMODEL-09, which notes it is verified for 2024–25 only; the section says "in 2024–25".


## write:4
ave Ex. 99.1, and FINANCING-32.

**Where sources contradict each other or the house view:**
1. **Chart 12 and the house view use different rates.** The chart discounts at whole-capital rates of 8.5%, 10%, 13% and 17%, and labels 10% as "IG neocloud, contracted". The house view and the chart footnote cite debt yields instead: about 7.4% for IG-structured debt and 14–18% for unsecured bonds. The two are not directly comparable, and the text says so. There is no numerical conflict: the house view's "~$10k at 8.5% vs 13%" matches $9.7k.
2. **`ws-financing.md` overstates two figures.** Its "$284B exposure (1.07× equity)" mixes funded assets with contingent caps. Its 400–1,200bp funding advantage uses the wrong neocloud comparison. The section uses the verifier's corrections ($170B; 100–200bp).
3. **The Anthropic 25% backstop is less settled than the brief implies.** FINANCING-19 says Nvidia's participation in this specific deal is unconfirmed, and some outlets say the lenders carry the risk. The brief treats it as reported support. I labelled it "[Reported; Nvidia's participation unconfirmed]", with $4.25B as a ceiling.
4. **CoreWeave bond yields.** The brief says the transcript's "~11%" understates the stress. FINANCING-25 notes this compares the 25 November trough with a 17 December remark made after the bonds partly recovered. I wrote "14.5–17.9% in Oct–Nov, partial recovery in December".
5. **Bloomberg's terms.** `ws-ownership.md` says Bloomberg reported that Nvidia bears depreciation, maintenance and compliance costs. The verifier (OWNERSHIP-02) says that is not in the Bloomberg report. I used the corrected version.
6. **Timing of the $105B residual value guaranty.** Section 2 says payments are "expected from 2028". The Q3 10-Q says the first phase was "originally scheduled for FY2029" and that it depends on SB Energy financing the project. These are consistent, since FY2029 starts in February 2028, but the timing has softened.
7. **Lambda.** The link between Lambda's leaseback and its $917M loan is not established (OWNERSHIP-11), so I left it out.
8. **What I counted as "inside" other lines is my inference.** I treated the CoreWeave $6.3B order and the Nscale and Lambda deals as within the $28B line, the Nscale guarantee as within the $3.5B line, and the Anthropic IPO placement as within the $20B of commitments. Nvidia does not disclose this allocation.

I found no contradiction with the house view's verdict.


## write:6
f revenue). Source: the digest.

**Where sources contradict the house view or each other**
- **When the host starts losing money.** House view item 4 and `00_front.md` say the price is below $6.40 "from year 2". On the base path ($8.00, $6.56, $5.38 …), it falls below $6.96 in year 2 and below $6.40 only in year 3. I followed Section 5's precise wording ("from year 3"), so `00_front.md` and Section 2 line 93 should be aligned.
- **Figure 8 revenue vs the digest.** Figure 8 uses revenue before the 1%/yr loss hazard: an M4 take of $171.5k. The digest's lifetime revenue is after the hazard: $167.5k for M4 and $203.9k for M3. I state both and explain the difference in the table note.
- **Red-team numbers are out of date.** `redteam-econ.md` quotes v1 figures (+$30.5k base, +$795B company value delta, a 21.7% buyer IRR). I used none of them; all model numbers come from the v2 digest.
- **Funding-cost edge.** `ws-ownershipecon.md` gives about $15k per GPU. Its verifier corrects this to about $7k (range $0–15k), and the digest gives $9.7k at 8.5% vs 13%. I used the $9.7k digest figure.
- **CoreWeave and AWS wording.** `ws-ownershipecon.md` says CoreWeave earns "roughly" its cost of capital; the verifier corrects this to "below" it, which is what I wrote. AWS's 2024 margin step-up was partly a server-life accounting change, which I note.
- **Figure 8 appears twice.** It is already embedded in Section 5 (05_unit_economics.md); I embedded it again because the task required it. The editor may want to keep a single instance.

I found no conflict with the house-view conclusions themselves.


## write:7
 one of my listed sources).
- **House view.** No contradictions found. The section is consistent with house-view items 1, 3, 6, 7 and 8.

## write:9
le-case defection breakeven is 0.48 (digest).

**Contradictions you should resolve before assembly**
- **Section 5 vs the digest (host NPV):** `05_unit_economics.md` §5.10 and its Figure 21 caption give the base M4 host NPV as −$4,765 (−$4.8k) and the low case as −$17.7k. The digest and brief give −$4,288 (≈−$4.3k) and −$16,525, survival-adjusted. I used the digest, so Section 5's table or caption, or the chart itself, may be stale.
- **Section 7 still uses a v1 figure:** `07_platform_competition_analogs.md` §7.3 gives the channel-defection breakeven as 0.565. The brief and digest say 0.48; I used 0.48 and noted that 0.565 is a v1 figure.
- **The red-team notes quote v1 numbers throughout:** M4 base +$30.5k; a +$795B base value delta, 97% of it terminal; a +$7.3B 2030 EBIT gain; retained share 4%→10%→15%.
  - The digest's favourable case is described as "= v1 base", yet it gives M4 +$26.1k, not +$30.5k. Presumably the v2 bug fixes changed it. I quote +$26.1k only.
  - In the v2 base, ownership's effect on 2030 operating profit is negative (−$5.3B), so I compared that with a $10.8B one-point gross-margin hit.
- **Red-team claims that conflict with the corrections:**
  - `redteam-econ` calls the $105B SB Energy guarantee "a synthetic GPU-value exposure", which conflicts with the correction that it does not cover GPUs. I did not use it.
  - Its Lucent and Nortel reserve ratios (~27% and ~17% of commitments or book) use a different base from the brief's ~66–70% of funded exposure. I used the brief's figure.
  - `redteam-strategic`'s 82–84% share and its Jefferies "12% of Dell" reading are superseded by `verify-competition` (79–80%; the 12% concerns Nscale). I used the corrected versions.
- **Size of the funding edge:** the digest's numbers give about $15.7k against a distressed 17% borrower, while the brief says ~$7–10k is the defensible range. I present about $9k (against 13%), up to about $16k against distressed borrowers, and state that $7–10k is our defensible range.

I found no conflict with the house view. Section 9's verdicts match house-view item 6, and its trigger table matches item 7.

## write:8
ach scenario's unit parameters.

**Where sources contradict the house view or each other:**
- **Favourable terms + M4 overlay:** the brief says +$187B. The data give +$186.48B (7.598 + 178.885), and chart 22 shows +186. I wrote +$186B.
- **Base retained share versus the evidence:** the model's base uses 6% in 2030 and 8% in 2035–40. `verify-longterm.md` says 3–5% around 2030 is better supported, and `ws-longterm.md` proposed 5–15%. I state in the text that the base is above the supported range.
- **Structural thresholds:** house view item 7 counts rental plus revenue share of 10–15% of revenue as a structural threshold. The base scenario's rental revenue alone reaches 10.1% of revenue in 2034 and about 11.8% by 2040, so the base touches the bottom of that band while its retained share stays at 8%, under the 10% threshold. I wrote that the base "only grazes" the thresholds, not that it never crosses them. Sections 00 and 11 should not say the base stays wholly below them.
- **Accelerated revenue uplift:** this mostly reflects stacked multi-year rents at about 3× sale value per GPU on favourable terms, plus demand the sell-only case cannot reach. It is not mainly unserved demand. The figure 13 wording should not imply otherwise.
- **Superseded v1 results:** `calc-verify-scenarios.md` contains v1 results (for example base +$794.7B, 97% terminal) that v2 superseded. I did not use them.
- **Terminal growth:** it is 3% in the code but 3.5% in the stale `MODEL_SPEC.md` (`calc-verify-v2.md` M2). I state g = 3% and give the 3.5% sensitivity: base −$267B and accelerated +$2.67T at 12%.
- **Base-year software:** the model starts software and services revenue at $4.0B. The last official run-rate was ~$1.5B (Nov 2024), and the $4.0B is added on top of the $423.7B FY2027 total, a small double count. I flag it as an assumption.
- **Downside envelope:** the conservative DC envelope uses a single −25% year. `verify-longterm.md` says a Nortel-faithful bust is −50% to −65% peak-to-trough (Nortel −62% from 2000 to 2002), so the conservative case is not a worst case for demand.
- **Model year labels:** the model's 2040 column is FY2041, one year beyond the ws-longterm envelope table.
- **ROIC basis:** the chart 16 footnote cites "~$114B of equity investments". I used the verified ~$65.5B of non-marketable equity instead and did not repeat the $114B.

## write:10
−$2.0k at 10%, −$7.8k at 13%, −$14.6k at 17%.

**Contradictions between sources and with the house view:**
- **Section 4 disagrees with the v2 digest on funding cost.** At `report/sections/04_owner_financier.md` lines 195–198 it says +$9.6k at 8.5%, −$0.1k at 13% and +$6.2k for an investment-grade neocloud at 10%. The digest and CSV, which apply compliance cost and hazard to every owner, give +$1.1k, −$7.8k and −$2.0k. Section 4's numbers appear to be the earlier version and should be checked against the CSV. The gap between 8.5% and 13% is about $8.9k under v2, consistent with the brief's "~$9k".
- **Section 6 still cites "$9.7k per GPU at 8.5% vs 13%".** The brief's added note also uses ~$9.7k, while v2 gives about $8.9k.
- **`ws-ownershipecon.md` is superseded by its verify note in several places, and I followed the verify note:**
  - Its ~$15k cost-of-capital arbitrage is overstated.
  - Its "≈ breakeven" declining-price row is actually about −$5k.
  - CoreWeave earns *below* its cost of capital, not at it.
  - Air Lease's spread is about zero after overhead.
  - Its $118B guarantee ratio treats a phased contingency as current exposure.
- **Labels:** the ledger tags Barkai, Autor and the other academic findings `verified_fact`, but the verifier checked them against published abstracts without re-opening the papers. I labelled them [Verified] as the ledger directs. Acemoglu (2024) has no verified source, so I labelled it [Reported] and said it was not re-verified.
- **House view:** I found no contradiction. The section supports house-view item 8 as written.

