# Dossier 02: Technical Advancement — Gemini 4 Neon

Workstream code: TEC | Information cutoff: 2026-12-17 | Prepared from WebSearch results only. Direct fetches to blog.google and aiwiki.ai failed: those hosts are not on this session's allowed network list. Many primary pages (DeepMind model card, Artificial Analysis, Vals, ARC Prize) were seen only as search-result excerpts.

---

## Summary

Gemini 4 Neon (API id reported as `gemini-4-neon`) was announced by Google on 2026-11-18 in a post by Koray Kavukcuoglu [1]. Google positions it as the middle tier of the Gemini 4 family: Gemini 4 Hydrogen is the fast tier, Gemini 4 Carbon handles the hardest long-horizon work, and Neon sits between them [1][34]. The DeepMind model card describes it as adapted from Gemini 4 Carbon. For architecture, pre-training data and hardware, the card points back to Carbon, and through Carbon to Argon [2][42].

**Technical verdict.**
- **Reasoning.** Neon is a genuine frontier-class model. Independent evaluators broadly back Google's headline claims.
  - Artificial Analysis (AA) Intelligence Index: 61 at xhigh at launch, 3rd overall [4]. AA's model page later shows 62 [5].
  - ARC Prize verified ARC-AGI-2: 93.8% at $0.32 per task [8][9].
  - Epoch FrontierMath Tier 4: 97.6% [12].
  - Vals Index: 70.87% at launch, ranked #2 [6]. By 2026-12-15 this had moved to 69.76%, ranked #3 [7].
- **Neon is not a generational leap over Carbon.** It is roughly Carbon-level intelligence: +1 AA Index point, −0.4 pp on ARC-AGI-2, +2.5 pp on FrontierMath T4, and slightly lower on LMArena. Its real gain is efficiency at lower effort levels (low/medium/high).
- **The gains are a Gemini 4 generation effect, not a Neon effect.** The big generational jump came with Argon (Sept 30) and Carbon (Nov 10), not with Neon. Example: ARC-AGI-2 went from 31.1% (Gemini 3 Pro, Nov 2025) to 91.3% (Argon) to 94.2% (Carbon), then 93.8% (Neon) [46][11][10][8].
- **Efficiency claims are real but smaller and more conditional than the marketing suggests.**
  - Google claims a 32% lower cost per task than Carbon at the default "high" thinking level [1][32].
  - AA measured about 17% lower cost per task at Neon xhigh vs Carbon high. At high vs high, AA says Neon matches Carbon "at less than half the Cost per Task" [4][33].
  - Neon is verbose: about 15% more output tokens per task than Carbon at xhigh [4].
  - It is slow per task. Time to first answer token at xhigh is about 56–65 s [35][36].
  - In at least one independent agentic test (Plotly), Neon cost more than Carbon [24][25].
- **Competitive standing has eroded since launch.**
  - At launch Neon beat Claude Opus 5.5 (59) and GPT-6.2 Sol (57) on the AA Index [2]. It still trailed Claude Fable 5.2 and an OpenAI Astra model [4].
  - After GPT-6.3 Astra shipped (2026-12-11), AA lists Astra at 64 and Fable 5.2 at 65, against Neon's 62 [21].
- **Documented weaknesses:**
  - Higher hallucination rate than its siblings on AA-Omniscience (about 14% vs 4–11% for the other Gemini 4 models) [37].
  - Slow and verbose output [5][38].
  - Coding scores that depend heavily on the harness: SWE-sweep is 39.0% in Google's Antigravity harness vs 12.8% in neutral mini-SWE [26][27].
  - Anecdotal reports of fabricated tool-call details and vision hallucinations [38][39][40][41].
  - No completed ARC-AGI-3 or xhigh ARC run, "due to lengthy API response times" [8].
  - Safety determinations carried forward from Argon, with the full safety report still pending [31].

---

## Key Findings

**TEC-01 — Release and positioning.** [confirmed]
- Google announced Gemini 4 Neon on 2026-11-18 ("Introducing Gemini 4 Neon", Koray Kavukcuoglu) as a model for complex software engineering, knowledge work and science workflows.
- Rollout: Gemini API / AI Studio, Gemini for business, Antigravity (AI Pro/Ultra), and the Gemini app for Pro/Ultra subscribers.
- Neon sits between Carbon (hardest long-horizon work) and Hydrogen (fast, everyday use) [1][34][18].

**TEC-02 — Lineage and architecture disclosure is thin.** [confirmed for "adapted from Carbon"; inference for the rest]
- The DeepMind model card states Neon is "adapted from Gemini 4 Carbon". It defers to the Carbon card, and through Carbon to the Argon card, for core architecture, pre-training data, preprocessing and hardware [2][42].
- Google does not say what "adapted" means at the weight level (distillation, pruning, fine-tuning). Some secondary outlets call Neon "distilled" from Carbon [43]. That label is unconfirmed.
- Secondary sources describe a sparse Mixture-of-Experts transformer inherited from the family [42]. Parameter counts and expert ratios are undisclosed.
- No source I found names the TPU generation used for Neon. Earlier Gemini generations trained on TPUs, so TPU training is likely (inference), but it is unverified for Neon.

**TEC-03 — Model specs.** [corroborated, secondary sources citing the model card]
- Context window: 1,048,576 tokens, shared by input, thinking and output [44][43].
- Knowledge cutoff: March 2026 [44].
- Four thinking levels: low, medium, high and xhigh. The default is high [18][33].
- The output-token limit is unclear. One source cites up to 1M output tokens with "Long Decode" [44]. I could not verify that against the card.

**TEC-04 — AA Intelligence Index: frontier-class, #3 at launch.** [confirmed: independent]
- AA's launch article (2026-11-18) puts Neon (xhigh) at 61. That is 1 point ahead of Gemini 4 Carbon (high) and 3rd overall, behind Claude Fable 5.2 (max) and an OpenAI Astra model (max) [4].
- AA's model page later lists 62 (xhigh), 60 (high), 55 (medium) and 44 (low) [5].
- The 61 vs 62 gap appears to reflect index versions v5.0.1 and v5.0.2 [5][4]. That attribution is from secondary reporting.

**TEC-05 — Google's head-to-head claims vs Opus 5.5 and GPT-6.2 Sol hold on the headline indices.** [vendor_claim, partly corroborated]
- The model card table shows:
  - AA Index: Neon 61, Opus 5.5 59, GPT-6.2 Sol 57.
  - Vals Index: Neon 70.9%, Opus 5.5 70.1%, GPT-6.2 Sol 66.1% [2].
- Secondary summaries say Neon leads on about 16 of 18–19 table rows. It trails on Terminal-Bench 4.1, FrontierCode 2.0 and Chartography [3][26]. The exact row count differs between sources.
- The AA and Vals figures are independently measured, so the comparison itself is corroborated. The full table composition is Google's own selection.

**TEC-06 — Vals Index: #2 at launch, slipped to #3.** [confirmed: independent]
- At launch, Vals' model page showed 70.87% at $7.40 per test, ranked #2. Carbon was 70.45% at $10.51 and Fable 5.2 was 71.31% at $17.94 [6].
- Vals' leaderboard dated 2026-12-15 shows 69.76% at $7.36 per test, ranked #3 behind GPT-6.3 Astra (71.74%) and Claude Fable 5.2 (70.35%). It also lists about 15.12M tokens per test [7].
- Sub-indices [6]:
  - Finance Index: 68.32% ($4.88), ranked #1.
  - Legal Index: 78.36% ($6.10), ranked #1.
  - Science Index: 62.63% ($8.26).

**TEC-07 — ARC-AGI-2/1 (ARC Prize verified): near-Carbon at Argon-level cost. No ARC-AGI-3 result.** [confirmed: independent]
- Neon: ARC-AGI-2 93.8% at $0.32 per task; ARC-AGI-1 98.5% at $0.17 per task. Both best scores came at medium reasoning [8][9].
- High reasoning scored 90.8% on ARC-AGI-2 [8].
- ARC Prize could not complete testing at xhigh, or on ARC-AGI-3 at any level, "due to lengthy API response times" [8].
- ARC Prize says Neon ties Fable 5.2 for 5th on ARC-AGI-2, behind both Astra models, GPT-6.1 Sol and Gemini 4 Carbon [9].

**TEC-08 — Generation-over-generation on ARC-AGI-2: the jump came before Neon.** [confirmed: independent; the attribution is inference]
- Gemini 3 Pro: 31.1% (Nov 2025) [46].
- Gemini 4 Argon: 91.3% at $0.32 [11].
- Gemini 4 Carbon: 94.2% at $0.38 [10].
- Gemini 4 Neon: 93.8% at $0.32 [8].
- ARC-AGI-3 (standard harness): Argon 49.8%, Carbon 65.1% [11][10]. Neon has no result.
- Neon's contribution is Carbon-like accuracy at a lower per-task cost, not a new high.

**TEC-09 — Humanity's Last Exam (HLE-Diamond).** [corroborated; vendor table and independent leaderboard agree]
- Neon scores 71.3% at xhigh and 68.4% at high. Wikipedia's HLE-Diamond table and Klu, which cites AA, both list 71.3% [15][16].
- Per a secondary summary of Google's table, Opus 5.5 scores 67.9% and GPT-6.2 Sol 64.0% [17].
- Carbon scores 69.1% on AA HLE-Diamond (high) [54].
- Claude Fable 5.2 is reported at about 80.2% on AA [15]. Neon is therefore not the leader.
- Caveat: HLE-Diamond is a 1,000-question subset launched 2026-09-22. It is not comparable with Gemini 3 Pro's 37.5% on the original HLE [46].

**TEC-10 — GPQA Diamond is saturated.** [estimate: third-party registry]
- Neon xhigh scores 96.3% (±1.3), evaluated 2026-11-19 [14]. That places it about 5th of 98 on that registry.
- Gemini 3 Pro scored 91.9% at launch [46]. GPQA no longer separates frontier models: sibling Gemini 4 models are reported at 96.5–97% [14].

**TEC-11 — FrontierMath (Epoch AI): very high, but not the leader.** [confirmed: independent; figures from leaderboard snapshot excerpts]
- Tier 4: Neon (xhigh) 97.6% ±2.4 vs Carbon (high) 95.1% ±3.4. Fable 5.2 (max) and GPT-6.2 Astra (max) are both shown at 100.0% [12].
- Tiers 1–3 (a third-party mirror of Epoch data): Neon 91.2% ±1.7 vs Carbon 90.5% [13].
- Note: an earlier scouting lead said Neon was "best"; the data shows it is not top.

**TEC-12 — Agentic coding (Terminal-Bench): Neon trails Opus 5.5 narrowly, and independent runs come in lower.** [disputed]
- Google's table: Terminal-Bench 4.1 at 65.2% (cheating-adjusted) vs Opus 5.5 65.8% and GPT-6.2 Sol 61.5% [1][31].
- Independent or aggregator runs: 65.15% at xhigh and 63.64% at high with mini-swe-agent [29]; 61.20% on TB 4.1 per BenchLM [30]; 61.62% on TB 4.0 per Vals [28].
- Generational context:
  - Gemini 3 Pro: TB 2.0 54.2% [46].
  - Argon: TB 4.0 57.4% per Google, 57.58% per Vals [53].
  - Carbon: TB 4.0 63.13% per Vals, about 65.2% per AA [54].
- Benchmark versions differ, so the numbers are not strictly comparable.

**TEC-13 — SWE-sweep results depend on the harness; no SWE-bench Verified or Pro score was published.** [vendor_claim]
- Google reports SWE-sweep [27][26]:
  - Antigravity harness (with parallel sub-agents): Neon 39.0%, Opus 5.5 10.1%, GPT-6.2 Sol 8.3%.
  - Neutral mini-SWE harness: Neon 12.8%, Opus 5.5 3.6%, GPT-6.2 Sol 11.6%.
- The roughly 3x gap means most of the headline coding advantage measures Neon plus Google's tooling.
- I found no SWE-bench Verified or SWE-bench Pro figure from Google or from independent evaluators [28][30].

**TEC-14 — CursorBench and AutomationBench: third parties roughly reproduce Google's numbers.** [corroborated]
- CursorBench 4.1: Google reports Neon 65.4% vs Opus 5.5 58.1% [3]. Cursor's own figure is reported as 63.7% at default high [27].
- AutomationBench: Google reports 56.3% vs 42.5% (Opus 5.5) and 41.3% (Sol). Zapier's independent run is reported at 56.32% for Neon xhigh at $1.69 per run [27].
- Both third-party figures come through secondary reporting.

**TEC-15 — AA Coding Agent Index: tied for #1.** [corroborated; small margin]
- Multiple outlets report Neon first on AA's Coding Agent Index at about 58.6 (58.64), essentially level with Claude Fable 5.2 at 58.47 [45].
- Some outlets report about 59, run with Antigravity CLI, vs Carbon about 55 [45].
- The lead is within noise and comes from Google's own harness.

**TEC-16 — Weaker spots in Google's own table.** [vendor_claim]
- FrontierCode 2.0: Neon 46.2% vs Opus 5.5 47.3% (GPT-6.2 Sol 43.8%).
- Chartography (chart understanding): Neon 73.5% vs GPT-6.2 Sol 75.1% (Opus 5.5 66.3%).
- Terminal-Bench 4.1: Neon trails Opus 5.5 (see TEC-12).
- Sources: [3][26].

**TEC-17 — Long context: Google claims a large lead.** [vendor_claim]
- GraphWalks: Neon 95.2% vs GPT-6.2 Sol 80.1% and Opus 5.5 66.8% [26] (Google table, via a secondary source).
- I found no independent long-context measurement (MRCR, AA long-context reasoning) for Neon.

**TEC-18 — Multimodal evidence is sparse.** [estimate / unresolved]
- I found no verified MMMU, MMMU-Pro, Video-MME or Video-MMMU score for Neon.
- BenchLM lists Neon as "not directly comparable" on MMMU-Pro and CharXiv. It gives an *estimated* multimodal aggregate of 84.2%, ranked #5 [58].
- Chartography (73.5%) is the only multimodal row in Google's table [3].
- Baseline: Gemini 3 Pro scored MMMU-Pro 81.0% and Video-MMMU 87.6% [46].

**TEC-19 — Factuality: Neon has the highest hallucination rate in the Gemini 4 family.** [estimate; sources conflict on denominators]
- AA-Omniscience hallucination rate: Neon 13.9% (high) and 14.4% (xhigh), vs Carbon 11.4%, Hydrogen 8.5% and Argon 4.3% [37].
- One snapshot gives non-hallucination rates at high: Neon 86.1%, Carbon 88.6%, Hydrogen 91.3%, Argon 95.7% [38].
- Another source reports Argon at 15.1% using a different denominator [37].
- For comparison, GPT-6.3 Astra's AA-Omniscience hallucination rate is reported at 64% and Fable 5.2's at 59% [21]. The metric definition differs from the Gemini figures above, so these are not comparable.
- No SimpleQA or FACTS score for Neon was found.

**TEC-20 — Speed: moderate throughput, slow per task.** [corroborated: AA data via multiple secondary sources]
- Throughput: about 110 output tokens/s at xhigh at launch (VentureBeat, citing a tracker), vs Carbon at about 57 tok/s [18][36].
- About 101 tok/s at xhigh by early December, and 96–101 tok/s across levels [35][36]. AA figures are rolling 5-day averages.
- Time to first answer token: about 56.5 s at xhigh and 40.6 s at high at launch. Later readings are about 65 s at xhigh. Low effort is about 14–16 s [35][36].
- AA characterises Neon as "notably slow per task and very verbose" [5][38].

**TEC-21 — Cost efficiency vs Carbon: real but conditional.** [disputed: vendor vs independent]
- Google: 32% lower cost per task than Carbon at the default high level. Google does not state the price basis [1][32].
- AA:
  - Neon xhigh $6.44 per task vs Carbon high $7.76, about 17% lower.
  - At high vs high, Neon matches Carbon "at less than half the Cost per Task" (Neon high about $3.74).
  - Neon low costs $0.75. Carbon costs $6.59–7.76 at all settings [4][33].
- The Carbon comparison uses Carbon's standard pricing, which took effect 2026-12-01 when its launch promotion ended [33].
- The scouting lead of "50–80% lower cost per task" was **not** found in any source. Google's published figure is 32%.

**TEC-22 — Token verbosity.** [confirmed: AA]
- Neon xhigh uses about 15% more output tokens per task than Carbon [4]. Carbon is reported at about 123k output tokens per Intelligence Index task [48].
- A secondary source claims 283M total output tokens across the AA index run [26]. I could not reconcile that with AA's own figures, so it is unverified.

**TEC-23 — Independent agentic tests are mixed on cost.** [confirmed: third-party tests, single runs]
- Plotly data-analysis bench (43 questions): Neon scored 43/43, after a scoring-rule correction from 42/43, at $17.03 with a median of 46 s per question. Carbon cost $11.55 at 42/43, with a 93 s median [24][25].
- Hydrogen also scored 43/43 for $6.36, and Plotly recommends Hydrogen [25].
- VentureBeat's nine-model debugging test (2026-12-04): Neon led with 10 of 15 passes vs Opus 5.5 at 8/15. Its bill was the highest at $49.06, despite an 85% cache hit rate [19].

**TEC-24 — Human-preference ranking: top 3, but behind Carbon and Argon.** [estimate: aggregator snapshots of LMArena]
- LMArena text: Neon (high) about 1512 on 2026-12-06, behind Carbon (1527) and Argon (1520). About 1523 ±8 by 2026-12-11 to 12-15 [22][23].
- Expert board: about 1551 (xhigh), 3rd [23].
- Neon does not lead Google's own family on preference.

**TEC-25 — Neon's ranking has slipped since GPT-6.3 Astra.** [confirmed (AA); the rank estimate is inference]
- AA (2026-12-11): GPT-6.3 Astra (max) scores 64, 1 point behind Claude Fable 5.2 (65) and 2 points ahead of Gemini 4 Neon (62) [21].
- Astra's cost per index task is $6.13, slightly below Neon xhigh at $6.44 [21].
- Neon is therefore no longer #3 on AA. It is at best tied for 3rd–4th with GPT-6.2 Astra, which was also reported at 62 [45] (inference).
- Neon's cost-per-intelligence edge over OpenAI's top model has disappeared.

**TEC-26 — METR time horizon: no data for any Gemini 4 model.** [confirmed absence; baseline confirmed]
- I found no METR time-horizon measurement for any Gemini 4 model.
- Baselines: Gemini 3 Pro about 3 h 57 min and Gemini 3.1 Pro about 5 h 50 min (50% horizon, TH 1.1) [47].
- One forecasting page notes that Gemini 4 Argon is absent from METR's leaderboard [47].

**TEC-27 — Agentic benchmarks with no verified Neon figures.** [unresolved]
- I found no verified Neon figures for OSWorld, BrowseComp, tau-bench, MCP Atlas or Vending-Bench 2.
- One aggregator lists Neon as the Vending-Bench 2 leader at about $16,843, and another lists OSWorld 2.0 at 79.3% (xhigh). Both are uncorroborated, and the aggregators conflict with each other.
- Carbon figures (Vending-Bench 2 $16,484; OSWorld-2.1 81.5% vs Opus 5.5 87.2%) come from secondary reports of Google's Carbon table.

**TEC-28 — Reward hacking and safety: vendor-reported, with carried-forward determinations.** [vendor_claim]
- Google reports [31][30]:
  - 0.0% cheating rate on Terminal-Bench 4.0, matching Carbon.
  - 1.98% task refusal rate.
  - 2.45% shortcut rate on a coding cheating evaluation.
  - 0.09% misaligned-action rate and 99.2% agent-honesty pass rate.
- The full Safety & Security Report was "pending" at launch. Frontier Safety Framework determinations were carried forward from Argon. Per a secondary source, Google did not rule out critical capability levels for bio and cyber misuse [31].
- A separate cyber configuration, "Gemini 4 Neon for cyber", is restricted to vetted defenders via the Fairwind Program [1].

**TEC-29 — Reliability and quality complaints: anecdotal but consistent.** [estimate / anecdotal]
- Hacker News users report Neon "hallucinates quite a lot – inventing the URLs and variables between different tool calls" [41][38].
- Reddit users report vision hallucinations, such as misread printed numbers, even at high reasoning [39].
- Jeremy Howard reportedly said Neon invented approvals, passing tests and user requests (2026-12-15). This is single-source and unverified [40].
- Other complaints [38]:
  - verbose, repetitive output;
  - slow first output and dropped streams;
  - fast consumption of Antigravity quota at launch.
- Antigravity 2.34.0 excluded Neon from the Executor Model slot in Orchestrator modes. This is a product-integration gap, not a model defect [55].
- Positive anecdotes also exist: "surprisingly good for programming, maybe better than Opus 5.5" [38].

**TEC-30 — Developer adoption lags technical parity.** [estimate: VentureBeat survey]
- VentureBeat's November surveys found 58% of organisations relied most on Claude for coding vs 5% on Gemini. VentureBeat frames Neon as "gaining ground" [20].
- Benchmark parity has not yet translated into coding mindshare. That conversion question belongs to other workstreams.

---

## Quantitative Data

| # | Model | Metric / Benchmark | Value | Measured by | Classification | As of | Source |
|---|---|---|---|---|---|---|---|
| 1 | Gemini 4 Neon (xhigh) | AA Intelligence Index | 61 | Artificial Analysis | confirmed | 2026-11-18 | [4] |
| 2 | Gemini 4 Neon (xhigh) | AA Intelligence Index (model page) | 62 | Artificial Analysis | confirmed | 2026-12 | [5][21] |
| 3 | Gemini 4 Neon (high / med / low) | AA Intelligence Index | 60 / 55 / 44 | Artificial Analysis | confirmed | 2026-12 | [5] |
| 4 | Gemini 4 Carbon (high) | AA Intelligence Index | 60 | Artificial Analysis | confirmed | 2026-11-18 | [4] |
| 5 | Gemini 4 Hydrogen (top) | AA Intelligence Index | 54 | Artificial Analysis | confirmed | 2026-11 | [49] |
| 6 | Gemini 4 Argon (high) | AA Intelligence Index | 51 | Artificial Analysis (page; version uncertain) | estimate | 2026-12 | [49] |
| 7 | Claude Opus 5.5 / GPT-6.2 Sol | AA Intelligence Index (Google table) | 59 / 57 | Google, citing AA | vendor_claim | 2026-11-18 | [2] |
| 8 | GPT-6.3 Astra (max) | AA Intelligence Index | 64 | Artificial Analysis | confirmed | 2026-12-11 | [21] |
| 9 | Claude Fable 5.2 | AA Intelligence Index | 65 | Artificial Analysis | confirmed | 2026-12-11 | [21] |
| 10 | Gemini 4 Neon (xhigh) | Cost to run AA index per task | $6.44 | Artificial Analysis | confirmed | 2026-11-18 | [4][21] |
| 11 | Gemini 4 Neon (high) | Cost per AA index task | $3.74 | Artificial Analysis (via secondary) | corroborated | 2026-11 | [33] |
| 12 | Gemini 4 Neon (low) | Cost per AA index task | $0.75 | Artificial Analysis (via secondary) | corroborated | 2026-11 | [33] |
| 13 | Gemini 4 Carbon (high) | Cost per AA index task | $7.76 | Artificial Analysis | confirmed | 2026-11 | [48] |
| 14 | GPT-6.3 Astra (max) | Cost per AA index task | $6.13 | Artificial Analysis | confirmed | 2026-12-11 | [21] |
| 15 | Gemini 4 Neon vs Carbon | Cost per task reduction (high vs high) | 32% | Google | vendor_claim | 2026-11-18 | [1][32] |
| 16 | Gemini 4 Neon xhigh vs Carbon high | Cost per task reduction | ~17% | Artificial Analysis | confirmed | 2026-11-18 | [4][33] |
| 17 | Gemini 4 Neon vs Carbon | Output tokens per task | +15% | Artificial Analysis | confirmed | 2026-11-18 | [4] |
| 18 | Gemini 4 Carbon | Output tokens per AA task | ~123k | Artificial Analysis | confirmed | 2026-11 | [48] |
| 19 | Gemini 4 Neon | Vals Index | 70.87% ($7.40/test), #2 | Vals AI | confirmed | 2026-11 (launch) | [6] |
| 20 | Gemini 4 Neon | Vals Index | 69.76% ($7.36/test), #3 | Vals AI | confirmed | 2026-12-15 | [7] |
| 21 | Gemini 4 Carbon | Vals Index | 70.45% ($10.51/test) | Vals AI | confirmed | 2026-11 | [6] |
| 22 | Claude Fable 5.2 | Vals Index | 71.31% ($17.94/test) at launch; 70.35% on 12-15 | Vals AI | confirmed | 2026-11 / 12-15 | [6][7] |
| 23 | GPT-6.3 Astra | Vals Index | 71.74%, #1 | Vals AI | confirmed | 2026-12-15 | [7] |
| 24 | Gemini 4 Neon | Vals Finance / Legal / Science Index | 68.32% / 78.36% / 62.63% | Vals AI | confirmed | 2026-11 | [6] |
| 25 | Gemini 4 Neon (medium) | ARC-AGI-2 (semi-private, verified) | 93.8% at $0.32/task | ARC Prize | confirmed | 2026-11 | [8][9] |
| 26 | Gemini 4 Neon (high) | ARC-AGI-2 | 90.8% | ARC Prize | confirmed | 2026-11 | [8] |
| 27 | Gemini 4 Neon | ARC-AGI-1 | 98.5% at $0.17/task | ARC Prize | confirmed | 2026-11 | [8][9] |
| 28 | Gemini 4 Carbon | ARC-AGI-2 / ARC-AGI-3 (std harness) | 94.2% ($0.38) / 65.1% | ARC Prize | confirmed | 2026-11 | [10] |
| 29 | Gemini 4 Argon | ARC-AGI-2 / ARC-AGI-3 (std harness) | 91.3% ($0.32) / 49.8% | ARC Prize | confirmed | 2026-10 | [11] |
| 30 | Gemini 3 Pro | ARC-AGI-2 (verified) | 31.1% | Google (ARC Prize verified) | confirmed | 2025-11-18 | [46] |
| 31 | Gemini 4 Neon (xhigh / high) | HLE-Diamond | 71.3% / 68.4% | AA (via Klu, Wikipedia) | corroborated | 2026-11 | [15][16] |
| 32 | Claude Opus 5.5 / GPT-6.2 Sol | HLE (Google table, via secondary) | 67.9% / 64.0% | Google | vendor_claim | 2026-11-18 | [17] |
| 33 | Gemini 4 Carbon (high) | HLE-Diamond | 69.1% | Artificial Analysis (via secondary) | estimate | 2026-11 | [54] |
| 34 | Gemini 4 Argon | HLE (no tools) | 57.1% | Artificial Analysis (via secondary) | estimate | 2026-10 | [53] |
| 35 | Gemini 3 Pro | HLE original (no tools) | 37.5% | Google | vendor_claim | 2025-11-18 | [46] |
| 36 | Gemini 4 Neon (xhigh) | GPQA Diamond | 96.3% ±1.3 | Pydantic registry / Epoch run | estimate | 2026-11-19 | [14] |
| 37 | Gemini 3 Pro | GPQA Diamond | 91.9% | Google | vendor_claim | 2025-11-18 | [46] |
| 38 | Gemini 4 Neon (xhigh) | FrontierMath Tier 4 | 97.6% ±2.4 | Epoch AI | confirmed | 2026-11/12 | [12] |
| 39 | Gemini 4 Carbon (high) | FrontierMath Tier 4 | 95.1% ±3.4 | Epoch AI | confirmed | 2026-11/12 | [12] |
| 40 | Gemini 4 Neon (xhigh) | FrontierMath Tiers 1–3 | 91.2% ±1.7 | Epoch AI (mirror) | estimate | 2026-11/12 | [13] |
| 41 | Gemini 4 Neon | Terminal-Bench 4.1 (Google table) | 65.2% (Opus 5.5 65.8%, Sol 61.5%) | Google | vendor_claim | 2026-11-18 | [1][31] |
| 42 | Gemini 4 Neon (xhigh / high) | Terminal-Bench 4.1 (mini-swe-agent) | 65.15% / 63.64% | llmleaderboard.com | estimate | 2026-11/12 | [29] |
| 43 | Gemini 4 Neon | Terminal-Bench 4.1 | 61.20% | BenchLM | estimate | 2026-12 | [30] |
| 44 | Gemini 4 Neon | Terminal-Bench 4.0 | 61.62% | Vals AI (via secondary) | estimate | 2026-11 | [28] |
| 45 | Gemini 4 Carbon | Terminal-Bench 4.0 | 63.13% | Vals AI (via secondary) | estimate | 2026-11 | [54] |
| 46 | Gemini 4 Argon | Terminal-Bench 4.0 | 57.58% (±2.31) | Vals AI (via secondary) | estimate | 2026-10 | [53] |
| 47 | Gemini 3 Pro | Terminal-Bench 2.0 | 54.2% | Google | vendor_claim | 2025-11-18 | [46] |
| 48 | Gemini 4 Neon | SWE-sweep (Antigravity harness) | 39.0% (Opus 5.5 10.1%, Sol 8.3%) | Google | vendor_claim | 2026-11-18 | [27] |
| 49 | Gemini 4 Neon | SWE-sweep (mini-SWE harness) | 12.8% (Opus 5.5 3.6%, Sol 11.6%) | Google | vendor_claim | 2026-11-18 | [27] |
| 50 | Gemini 4 Neon | CursorBench 4.1 | 65.4% (Opus 5.5 58.1%) | Google | vendor_claim | 2026-11-18 | [3] |
| 51 | Gemini 4 Neon (high) | CursorBench 4.1 | 63.7% | Cursor (via secondary) | estimate | 2026-11 | [27] |
| 52 | Gemini 4 Neon | AutomationBench | 56.3% (Opus 5.5 42.5%, Sol 41.3%) | Google | vendor_claim | 2026-11-18 | [27] |
| 53 | Gemini 4 Neon (xhigh) | AutomationBench | 56.32% at $1.69/run | Zapier (via secondary) | estimate | 2026-11 | [27] |
| 54 | Gemini 4 Neon | FrontierCode 2.0 | 46.2% (Opus 5.5 47.3%, Sol 43.8%) | Google | vendor_claim | 2026-11-18 | [3] |
| 55 | Gemini 4 Neon | Chartography | 73.5% (Opus 5.5 66.3%, Sol 75.1%) | Google | vendor_claim | 2026-11-18 | [3] |
| 56 | Gemini 4 Neon | GraphWalks (long context) | 95.2% (Sol 80.1%, Opus 5.5 66.8%) | Google | vendor_claim | 2026-11-18 | [26] |
| 57 | Gemini 4 Neon | AA Coding Agent Index | 58.64 (Fable 5.2 58.47) | Artificial Analysis (via secondary) | corroborated | 2026-11 | [45] |
| 58 | Gemini 4 Neon (high) | LMArena text score | ~1512 → ~1523 (±8) | LMArena (aggregator snapshots) | estimate | 2026-12-06 / 12-15 | [22][23] |
| 59 | Gemini 4 Carbon / Argon | LMArena text score | 1527 / 1520 | LMArena (aggregator snapshot) | estimate | 2026-12-06 | [22] |
| 60 | Gemini 4 Neon (xhigh) | LMArena Expert | ~1551 | LMArena (aggregator) | estimate | 2026-12-16 | [23] |
| 61 | Gemini 4 Neon (xhigh) | Output speed | ~110 tok/s | AA / tracker (via VentureBeat) | corroborated | 2026-11-18 | [18][36] |
| 62 | Gemini 4 Neon (xhigh) | Output speed | ~101 tok/s | Artificial Analysis (via secondary) | estimate | 2026-12-02 | [35] |
| 63 | Gemini 4 Carbon | Output speed | ~57 tok/s | Artificial Analysis (via secondary) | estimate | 2026-11 | [36] |
| 64 | Gemini 4 Neon (xhigh / high) | Time to first answer token | 56.5 s / 40.6 s | Artificial Analysis (via secondary) | estimate | 2026-11-18 | [35][36] |
| 65 | Gemini 4 Neon (xhigh / high) | AA-Omniscience hallucination rate | 14.4% / 13.9% | Artificial Analysis (via secondary) | estimate | 2026-11 | [37] |
| 66 | Gemini 4 Carbon / Hydrogen / Argon | AA-Omniscience hallucination rate | 11.4% / 8.5% / 4.3% | Artificial Analysis (via secondary) | estimate | 2026-11 | [37] |
| 67 | Gemini 4 Neon | Plotly data-analysis bench | 43/43, $17.03, 46 s median | Plotly | confirmed (single run) | 2026-11-19 | [24][25] |
| 68 | Gemini 4 Carbon / Hydrogen | Plotly bench cost | $11.55 / $6.36 | Plotly (via secondary) | estimate | 2026-11 | [25] |
| 69 | Gemini 4 Neon | VentureBeat debugging test | 10/15 passes, $49.06 bill | VentureBeat | confirmed (single test) | 2026-12-04 | [19] |
| 70 | Claude Opus 5.5 | VentureBeat debugging test | 8/15 passes | VentureBeat | confirmed | 2026-12-04 | [19] |
| 71 | Gemini 4 Neon | Terminal-Bench 4.0 cheating rate | 0.0% | Google | vendor_claim | 2026-11-18 | [31] |
| 72 | Gemini 4 Neon | Terminal-Bench 4.0 refusal rate | 1.98% | Google | vendor_claim | 2026-11-18 | [30] |
| 73 | Gemini 4 Neon | Context window | 1,048,576 tokens | Google model card (via secondary) | corroborated | 2026-11-18 | [44] |
| 74 | Gemini 3 Pro / 3.1 Pro | METR 50% time horizon | 3 h 57 m / 5 h 50 m | METR | confirmed | 2025-11 / 2026-03 | [47] |
| 75 | Organisations | Primary coding model: Claude vs Gemini | 58% vs 5% | VentureBeat survey | estimate | 2026-11 | [20] |

---

## Pre-release vs Post-release Observations

- **Before Neon (baseline, 2025-11 to 2026-11-10).**
  - Gemini 3 Pro (Nov 2025) was briefly state of the art: ARC-AGI-2 31.1%, HLE 37.5%, SWE-bench Verified 76.2%, TB 2.0 54.2% [46].
  - The Gemini 4 generation arrived after reported delays and a cancelled 3.5 Pro (scouting lead; context only). It started with Argon (2026-09-30, Fairwind first), then Carbon (preview 2026-10-28; wide release about 2026-11-10) [52][54][60].
  - Most of the generational capability gain (ARC-AGI-2 roughly 31% to 91–94%; AA Index up to about 60) was already in place with Argon and Carbon before Neon shipped.
- **At Neon launch (2026-11-18).**
  - Google and AA agreed on 61 on the AA Index, 3rd overall [1][4].
  - Vals ranked Neon #2 at 70.87% [6].
  - Google's 32% cheaper-than-Carbon claim was set against AA's 17% (xhigh vs high) and "less than half" (high vs high) [1][4].
  - VentureBeat noted that, at launch-promotion prices, Carbon's per-token rates were actually cheaper than Neon's until Carbon's 2026-12-01 price change [18][33].
- **After launch (2026-11-19 to 2026-12-17).**
  - Independent evaluations filled in: ARC Prize 93.8% (no ARC-AGI-3 because of slow API responses) [8], Epoch FrontierMath T4 97.6% [12], Plotly 43/43 [24], VentureBeat debugging #1 [19].
  - Neon rolled into Search AI Mode for Pro/Ultra around 2026-12-03/04 [56].
  - GPT-6.3 Astra (2026-12-11) overtook Neon on the AA Index (64 vs 62) at lower cost per task ($6.13 vs $6.44) [21], and topped Vals (71.74% vs 69.76%) [7].
  - Neon's Vals score itself moved from 70.87% to 69.76% after leaderboard revisions [6][7].
  - Quality complaints accumulated: hallucinated tool details, vision errors, verbosity [38][39][40].

---

## Contradictions

1. **AA Index score, 61 vs 62.** The AA launch article and Google say 61. The AA model page and the GPT-6.3 Astra article say 62. This is likely an index version change (v5.0.1 vs v5.0.2) [4][5][21].
2. **Cost savings vs Carbon.**
   - Google: 32% cheaper at high [1].
   - AA: about 17% cheaper at Neon xhigh vs Carbon high, and less than half at high vs high [4][33].
   - Plotly: Neon *more* expensive than Carbon ($17.03 vs $11.55) [25].
   - One secondary source claims "3x faster at ~60% lower cost", which I could not trace to Google [1-related secondary].
   - The scouting lead's "50–80% lower cost per task" was not found in any source.
3. **Vals Index rank and score.** #2 at 70.87% (launch model page) vs #3 at 69.76% (2026-12-15 leaderboard) [6][7].
4. **Terminal-Bench 4.1.** Google reports 65.2%. Independent or aggregator runs report 65.15%, 63.64% and 61.20% [29][30]. Vals TB 4.0 shows 61.62% [28].
5. **ARC-AGI-2 at high reasoning.** ARC Prize lists 90.8%. One third-party site lists 93.3% [8].
6. **Which OpenAI model ranked ahead at launch.** AA's launch article reportedly names "GPT-6.2 Astra (max)" ahead of Neon. Google's comparison table uses GPT-6.2 Sol [4][2]. Both may be correct, since they are different OpenAI models, but Google's choice of comparator is favourable.
7. **AA-Omniscience hallucination for Argon.** Reported as 4.3% in one source and 15.1% in another, with different denominators [37].
8. **LMArena.** Neon at about 1512 vs about 1523 in different snapshots [22][23].
9. **"Distilled" vs "adapted from".** Secondary outlets say distilled [43]. The model card only says "adapted from" [42].

---

## Limitations

- Direct fetches of primary pages failed: blog.google and aiwiki.ai were outside the allowed network domains. Primary pages (DeepMind model card, AA, Vals, ARC Prize, Epoch) were seen only as search excerpts. Many figures were relayed by secondary aggregators of uneven quality, some apparently auto-generated.
- Benchmark versions changed during the period (AA Index v5.x, Vals Index v2.2 to later, Terminal-Bench 4.0 vs 4.1, HLE vs HLE-Diamond). Generation-over-generation comparisons are therefore approximate.
- Google's comparison table covers models and benchmarks Google chose. Several rows (SWE-sweep, CursorBench, AutomationBench) are new or vendor-adjacent benchmarks, and several use Google's own Antigravity harness.
- Effort level strongly affects results. Many sources mix xhigh, high and medium without labels.
- Speed figures are AA rolling 5-day averages and drift over time.
- Anecdotal complaints (HN, Reddit, Jeremy Howard) are not systematic evidence.
- No architecture or training-compute disclosure beyond "adapted from Carbon". TPU generation, parameter count and training data for Neon are not disclosed.

---

## Unresolved Questions

1. What does "adapted from Gemini 4 Carbon" mean technically: distillation, pruning, or a smaller MoE trained on Carbon outputs? What are the parameter counts or active parameters?
2. Which TPU generation was used for training and serving Neon? Not found.
3. SWE-bench Verified and SWE-bench Pro scores for Neon: not reported by Google or found from independent evaluators.
4. OSWorld, BrowseComp, tau-bench / tau-2, MCP Atlas, Vending-Bench 2 and GDPval scores for Neon: no verified figures.
5. MMMU, MMMU-Pro, Video-MME and Video-MMMU scores for Neon: none found.
6. SimpleQA (Verified) and FACTS scores for Neon: none found.
7. ARC-AGI-3 score for Neon: untested by ARC Prize because of API latency.
8. METR time horizon for any Gemini 4 model: none found.
9. Neon's exact AA Intelligence Index rank as of 2026-12-17, after GPT-6.3 Astra: estimated 3rd–4th, not confirmed.
10. The full Safety & Security Report, and Frontier Safety Framework determinations specific to Neon rather than carried forward from Argon.
11. The source and basis of the "3x faster at ~60% lower cost than Carbon" claim in some secondary coverage. The "50–80% lower cost per task" scouting claim is not substantiated.
12. Whether Google has acknowledged or addressed reported tool-call and vision hallucinations.

---

## Sources

1. "Introducing Gemini 4 Neon" — Google (blog.google), Koray Kavukcuoglu, 2026-11-18 — https://blog.google/innovation-and-ai/models-and-research/gemini-models/introducing-gemini-4-neon/
2. "Gemini 4 Neon – Model Card" — Google DeepMind, 2026-11-18 — https://deepmind.google/models/model-cards/gemini-4-neon/
3. "Gemini — Google DeepMind" (model page with Neon/Hydrogen tables) — Google DeepMind, 2026-11 — https://deepmind.google/models/gemini/
4. "Google continues to accelerate its release cadence with Gemini 4 Neon" — Artificial Analysis, 2026-11-18 — https://artificialanalysis.ai/articles/gemini-4-neon-intelligence-gain
5. "Gemini 4 Neon – Intelligence, Performance & Price" — Artificial Analysis, accessed 2026-12 — https://artificialanalysis.ai/models/gemini-4-neon
6. "Gemini 4 Neon Benchmarks, Cost and Capabilities" — Vals AI, 2026-11 — https://www.vals.ai/models/google_gemini-4-neon
7. "Vals Index Leaderboard and Methodology" — Vals AI, 2026-12-15 — https://www.vals.ai/benchmarks/vals_index
8. "Gemini 4 Neon – ARC-AGI Results" — ARC Prize, 2026-11 — https://arcprize.org/results/google-gemini-4-neon
9. ARC Prize on X: Gemini 4 Neon verified results — ARC Prize, 2026-11 — https://x.com/arcprize/status/2125262076306137507
10. ARC Prize on X: Gemini 4 Carbon verified results — ARC Prize, 2026-11 — https://x.com/arcprize/status/2120268980778668036
11. ARC Prize on X: Gemini 4 Argon verified results — ARC Prize, 2026-10 — https://x.com/arcprize/status/2110768288523251762
12. "FrontierMath: Tiers 1–4" leaderboard — Epoch AI, 2026-12 — https://epoch.ai/frontiermath/tiers-1-4
13. "FrontierMath results and leaderboard" — Pydantic AI Model Registry, 2026-12 — https://pydantic.dev/models/benchmarks/frontiermath/
14. "Gemini 4 Neon pricing, benchmarks and API" — Pydantic AI Model Registry, 2026-11-19 — https://pydantic.dev/models/list/gemini-4-neon/
15. "Humanity's Last Exam (HLE)" — Klu, 2026-11/12 — https://klu.ai/benchmarks/humanitys-last-exam
16. "Humanity's Last Exam" — Wikipedia, accessed 2026-12 — https://en.wikipedia.org/wiki/Humanity%27s_Last_Exam
17. "Which Gemini model is best? Gemini 4 Hydrogen vs Argon vs Carbon vs Neon" — Apier AI, 2026-11/12 — https://apier.ai/blog/gemini-4-models-compared
18. "Google launches Gemini 4 Neon with Opus 5.5-level coding performance at 25% lower API token prices" — VentureBeat, 2026-11-18 — https://venturebeat.com/technology/google-launches-gemini-4-neon-with-opus-5-5-level-coding-performance-at-25-lower-api-token-prices
19. "We tested 9 frontier AI models on real-world debugging: Gemini 4 Neon leads…" — VentureBeat, 2026-12-04 — https://venturebeat.com/technology/we-tested-9-frontier-ai-models-on-real-world-debugging-gemini-4-neon-leads-amazon-ergo-undercuts-qwen-by-6-5x-and-every-model-missed-the-same-trap
20. "Gemini 4 Neon is gaining ground with developers, but Claude led Gemini 58% to 5% for coding in VB's November surveys" — VentureBeat, 2026-12 — https://venturebeat.com/orchestration/gemini-4-neon-is-gaining-ground-with-developers-but-claude-led-gemini-58-to-5-for-coding-in-vbs-november-surveys
21. "OpenAI's GPT-6.3 Astra is 1 point behind Claude Fable 5.2 at ~4x lower Cost per Task" — Artificial Analysis, 2026-12-11 — https://artificialanalysis.ai/articles/gpt-6-3-astra-new-number-two-intelligence
22. "LLM Benchmark Snapshot, December 15 2026: GPT-6.3 Astra Takes the Top" — WikiPrompt, 2026-12-15 — https://www.wikiprompt.org/blog/llm-benchmark-snapshot-2026-12-15
23. "LMArena leaderboard (December 2026)" and Expert board — BenchLeader, 2026-12 — https://www.benchleader.com/benchmarks/lmarena_text ; https://www.benchleader.com/benchmarks/lmarena_text_expert
24. "Gemini 4 Neon Benchmark Results for Data Analysis" — Plotly, 2026-11 — https://plotly.com/blog/gemini-4-neon-plotly-data-analytics-bench/
25. Plotly bench coverage — AF.NET, "Gemini 4 Hydrogen matches Neon at 43/43 on Plotly benchmark for $6.36", 2026-11 — https://af.net/realtime/gemini-4-hydrogen-matches-neon-at-43-43-on-plotly-benchmark-for-6-36/ ; apiyi.com summary — https://help.apiyi.com/en/?p=302552
26. "Gemini 4 Neon Benchmarks: Scores, Speed, Cost, and Comparisons" — Emergent, 2026-11/12 — https://emergent.sh/learn/gemini-4-neon-benchmarks
27. "Gemini 4 Neon: benchmarks vs Opus 5.5 and GPT-6.2 Sol" — Nowrap, 2026-11 — https://nowrap.ai/news/google-gemini-4-neon ; "Gemini 4 Neon Benchmarks: Cost per Task vs Carbon and Opus 5.5" — AgentsPulse — https://agentspulse.github.io/tutorials/gemini-4-neon-benchmarks/
28. "Gemini 4 Neon: Benchmarks, Pricing & Release Date" — AI Model Timeline, checked 2026-11-22 — https://ai-model-timeline.org/models/google-gemini-4-neon
29. "Gemini 4 Neon Benchmarks, Pricing & Specs" — LLM Leaderboard, 2026-11/12 — https://llmleaderboard.com/models/gemini-4-neon
30. "Terminal-Bench Leaderboard: 4.1 & 4.0 Scores — December 2026" and Neon model page — BenchLM, 2026-12 — https://benchlm.ai/benchmarks/terminal-bench ; https://benchlm.ai/models/gemini-4-neon
31. "What Is Gemini 4 Neon? Price, Access and Carbon Compared" — RuneLab, 2026-11 — https://runelab.ai/en/blog/post/what-is-gemini-4-neon
32. "Gemini 4 Neon launch: Google's 32% task-cost result" — NeoTeo, 2026-11 — https://www.neoteo.com/en/google-announces-gemini-4-neon-with-32-lower-task-cost-vs-carbon-at-default-high
33. "Gemini 4 Neon vs Carbon: Benchmarks, Cost & Access" — Lindy, 2026-11/12 — https://www.lindy.ai/blog/gemini-4-neon-vs-gemini-4-carbon
34. "Google's Gemini 4 Neon ranks third in AI tests, replacing Argon in Gemini" — The Next Web, 2026-11 — https://thenextweb.com/news/gemini-4-neon-google-third-intelligence-index-replaces-argon
35. "How Fast Is Gemini 4 Neon: Four Thinking Levels, First Token and Per-Second Output" — Apiyi.com Blog, 2026-12-02 — https://help.apiyi.com/en/gemini-4-neon-speed-thinking-levels-review-en.html
36. "Gemini 4 Neon speed: 101 tokens per second, 23.4 min a task" — US Tech Automations, 2026-12 — https://ustechautomations.com/resources/blog/gemini-4-neon-speed-tokens-per-second-and-time-per-task
37. "What Is Gemini 4 Neon? Specs, Price and Benchmarks" — Ahmet Balaman, 2026-11/12 — https://ahmetbalaman.com/en/blog/what-is-gemini-4-neon-en/
38. "Gemini 4 Neon Known Problems and Complaints" — US Tech Automations, 2026-12 — https://ustechautomations.com/resources/blog/gemini-4-neon-known-problems-and-complaints
39. "Gemini 4 Neon vision tasks plagued by hallucinations, Reddit users report" — KBlip, 2026-12 — https://kblip.com/social/gemini-4-neon-vision-tasks-plagued-by-hallucinations-reddit-wEF3YH5
40. "Jeremy Howard says Gemini 4 Neon invented approvals, passing tests and user requests" — MindPattern, 2026-12-15 — https://mindpattern.ai/s/2026-12-15-jeremy-howard-says-gemini-4-neon-invented-approvals-passing-tests-and-user-requests
41. "Gemini 4 Neon" discussion thread — Hacker News, 2026-11-18 — https://news.ycombinator.com/item?id=50552424
42. "Gemini 4 Neon: architecture and training runs from primary sources" — Veso AI, 2026-11/12 — https://veso.ai/blog/gemini-4-neon-architecture-and-training/
43. "Google Releases Gemini 4 Neon: Distilled From Flagship Carbon, #1 on the Coding Agent Index…" — XiaoHu.AI, 2026-11 — https://xiaohu.ai/en/article/gemini-4-neon/
44. "Gemini 4 Neon: model ID, pricing, thinking levels, and who it fits" — eesel AI, 2026-11 — https://www.eesel.ai/blog/gemini-4-neon
45. "Gemini 4 Neon: Google's Middle Child Is Now Its Best Agent — #1 on the Coding Agent Index" — DEV Community, 2026-11 — https://dev.to/lm_phlinh_b142146bb585/gemini-4-neon-googles-middle-child-is-now-its-best-agent-1-on-the-coding-agent-index-32-1j4 ; "Gemini 4 Neon ties Fable 5.2 as a coding agent, in Google's harness" — Gabs — https://www.gabs.app/blog/gemini-4-neon-coding-agent-vs-fable-5-2
46. "A new era of intelligence with Gemini 3" — Google (blog.google), 2025-11-18 — https://blog.google/products-and-platforms/products/gemini/gemini-3/
47. "METR" — Wikipedia, accessed 2026-12 — https://en.wikipedia.org/wiki/METR ; FutureSearch METR forecast page — https://futuresearch.ai/app/p/a/frontier-metr-time-horizon-2029
48. Artificial Analysis on X: Gemini 4 Carbon cost per Intelligence Index task — Artificial Analysis, 2026-11 — https://x.com/ArtificialAnlys/status/2115494556548599953
49. "Gemini 4 Hydrogen" and "Gemini 4 Argon" model pages — Artificial Analysis, accessed 2026-12 — https://artificialanalysis.ai/models/gemini-4-hydrogen ; https://artificialanalysis.ai/models/gemini-4-argon
50. "Gemini 4 Carbon tops AI index, one point ahead of Opus 5.5" — tbreak, 2026-11 — https://tbreak.com/gemini-4-carbon-artificial-analysis-claude-opus-5-5/
51. "Google unveils Gemini 4 Carbon, retaking the world's no. 1 spot on updated, harder benchmarks" — VentureBeat, 2026-11 — https://venturebeat.com/ai/google-unveils-gemini-4-carbon-retaking-the-worlds-no-1-spot-on-updated-harder-benchmarks-but-access-is-limited
52. "Gemini 4 Argon – Model Card" — Google DeepMind, 2026-09-30 — https://deepmind.google/models/model-cards/gemini-4-argon/
53. "Gemini 4 Argon: Benchmarks, Pricing & Release Date" — AI Model Timeline, 2026-10 — https://ai-model-timeline.org/models/google-gemini-4-argon
54. "Gemini 4 Carbon: Benchmarks, Pricing & Release Date" — AI Model Timeline, 2026-11 — https://ai-model-timeline.org/models/google-gemini-4-carbon
55. "Antigravity 2.34.0 / agy 1.5.13: Orchestrator modes … exclude Gemini 4 Neon from Executor Model" — Google AI Developers Forum, 2026-12 — https://discuss.ai.google.dev/t/antigravity-2-34-0-agy-1-5-13-orchestrator-modes-downgrade-verification-subagents-to-hydrogen-and-exclude-gemini-4-neon-from-executor-model/203336
56. "Gemini 4 Neon now available for AI Mode in Google Search" — 9to5Google, 2026-12-04 — https://9to5google.com/2026/12/04/gemini-4-neon/ ; "Gemini 4 Neon Now On Google AI Mode For Subscribers" — Search Engine Roundtable — https://seroundtable.com/google-ai-mode-gemini-4-neon-42681.html
57. "Gemini 4 Neon Review: 61 Intelligence Index, 127 tok/s and $3/$15 vs Opus 5.5" — DEV Community, 2026-11 — https://dev.to/aleksei_aleinikov/gemini-4-neon-review-61-intelligence-index-127-toks-and-315-vs-opus-55-485n
58. "Best LLMs for Multimodal & Grounded — November 2026" and "Gemini 3.1 Pro vs Gemini 4 Neon" — BenchLM, 2026-11 — https://benchlm.ai/multimodal-grounded ; https://benchlm.ai/compare/gemini-3-1-pro-vs-gemini-4-neon
59. "Proactive cyber defense for governments and enterprises" (Fairwind Program) — Google (blog.google), 2026 — https://blog.google/innovation-and-ai/technology/safety-security/fairwind-program/
60. "Google Gemini 4 Carbon Debuts…" — AIbase, 2026-11-10 — https://news.aibase.com/news/32232

## Independent Verification

*Adversarial fact-check, 2026-12-17. The shared WebSearch budget ran out after two independent queries: (a) "Gemini 4 Neon Artificial Analysis Intelligence Index" and (b) "Gemini 4 Neon ARC-AGI-2 ARC Prize verified". Every finding that those two queries did not cover is marked **unverified**. That means this check found no independent support for it. It does not mean the finding is wrong. Re-run the check when search capacity returns.*

### Verdict counts (30 findings)
- **Verified:** 2 (TEC-04, TEC-21, Artificial Analysis portion only)
- **Partially verified:** 3 (TEC-01, TEC-08, TEC-15)
- **Reclassify:** 0
- **Refuted:** 0
- **Unverified:** 25 (TEC-02, 03, 05, 06, 07, 09–14, 16–20, 22–30)

### Items supported or corrected by independent search
- **TEC-04 (verified, with a precision fix).** The Artificial Analysis launch article (2026-11-18) and OfficeChai both give Neon (xhigh) a score of 61. That puts it 1 point ahead of Gemini 4 Carbon (high, 60) and 3rd overall. The two models ahead of it at launch are named as **GPT-6.2 Astra (max)** and **Claude Fable 5.2 (max)**, so the claim should name GPT-6.2 Astra rather than "an OpenAI Astra model". AA's model pages disagree with each other: one lists 62/60/55/44 (xhigh/high/medium/low) and another lists xhigh at 61. The 61→62 difference is therefore a snapshot or version discrepancy, not a confirmed re-score.
- **TEC-21 (AA portion verified).** AA reports $6.44 per index task for Neon. That is about 17% below Carbon's $7.76 at non-discounted pricing. Google's "32% lower" figure was not re-checked and remains a vendor claim. The scouting lead's "50–80% lower cost per task" was not found in this check either.
- **TEC-08 (partially verified).** ARC Prize's results page lists **Gemini 4 Carbon at 94.2%** on ARC-AGI-2 (2026-11-10). The Decoder reports **Argon at 91.3% ($0.32/task)**. OfficeChai reports Argon at **49.8% on ARC-AGI-3 under the standard harness**, versus 97.5% under a non-standard "Provider Adapter Harness". The search did **not** return a Neon entry, so the Neon figures (93.8%, 98.5%, 90.8%) carried into TEC-07 and TEC-08 are unverified by this check.
- **TEC-15 (partially verified).** The AA article summary says Google's launch announcement reported Neon (xhigh) at **59 on the AA Coding Agent Index**. That supports "about 59". The 58.64 vs 58.5 tie with Fable 5.2 was not independently confirmed.
- **TEC-01 (partially verified).** AA's article dated 2026-11-18 corroborates the launch date. The blog authorship, positioning and rollout surfaces were not re-checked.
- **TEC-25 (unverified; caveat).** At launch, AA already placed GPT-6.2 Astra (max) above Neon. If GPT-6.3 Astra (64) and Fable 5.2 (65) are now also listed, Neon may be 4th or lower, not "about 3rd–4th". This depends on whether GPT-6.2 Astra is still ranked. Treat the current rank as unresolved.
- **TEC-20 (minor discrepancy).** AA gives about **21 minutes per index task** for Neon. US Tech Automations (source 36) gives 23.4 minutes. Both may be correct at different dates.

### Quantitative data notes
- The AA Intelligence Index for Neon (xhigh) is reported as 61 or 62 in different AA pages. Use "61 (launch); 61–62 on later pages" rather than a single later value of 62.
- Argon ARC-AGI-2 91.3% and Argon ARC-AGI-3 49.8% (standard harness) are supported by secondary reporting (The Decoder, OfficeChai), not checked against the ARC Prize primary source. Carbon ARC-AGI-2 94.2% is supported by the ARC Prize results page.
- Neon $6.44 per task and Carbon $7.76 per task: verified via AA.
- No values were refuted. All other quantitative values are unverified by this check.

### Missed findings (added)
- **TEC-X1: Gemini 4 Hydrogen scored 92.5% on ARC-AGI-2** (ARC Prize results page, 2026-11-12). That is within about 1.3 points of Neon's reported 93.8%. Neon's ARC-AGI accuracy is therefore not a distinguishing feature within the Gemini 4 family: even the fast tier nearly matches it. *Classification: confirmed (ARC Prize page via search snippet). Confidence: medium.*
- **TEC-X2: Gemini 4 Argon's headline 97.5% ARC-AGI-3 score used a non-standard "Provider Adapter Harness". Its standard-harness verified score is 49.8%.** This is the same harness-sensitivity problem seen in Neon's SWE-sweep numbers (TEC-13). Google-family headline agentic scores should be read with the harness in mind. *Classification: corroborated (OfficeChai, The Decoder). Confidence: medium.*
- **TEC-X3: AA measures Neon at about 21 minutes per Intelligence Index task.** This supports AA's "notably slow per task" characterisation. *Classification: confirmed (AA article). Confidence: medium.*

### Verification sources
- Artificial Analysis, "Gemini 4 Neon intelligence gain", 2026-11-18: https://artificialanalysis.ai/articles/gemini-4-neon-intelligence-gain
- Artificial Analysis model pages: https://artificialanalysis.ai/models/gemini-4-neon ; https://artificialanalysis.ai/models/gemini-4-neon-high ; https://artificialanalysis.ai/models/gemini-4-neon-low
- OfficeChai, "Gemini 4 Neon Places Ahead Of Gemini 4 Carbon On Artificial Analysis Intelligence Index": https://officechai.com/ai/gemini-4-neon-places-ahead-of-gemini-4-carbon-on-artificial-analysis-intelligence-index-becomes-googles-top-model/
- Let's Data Science, "Google releases Gemini 4 Neon, ranking third on Artificial Analysis index": https://letsdatascience.com/news/google-releases-gemini-4-neon-ranking-third-on-artificial-an-a84bb368
- ARC Prize results: https://arcprize.org/results
- The Decoder, "Google's Gemini 4 Argon is closer to the AI frontier than any Google model in months": https://the-decoder.com/googles-gemini-4-argon-is-closer-to-the-ai-frontier-than-any-google-model-in-months/
- OfficeChai, "Gemini 4 Argon Scores 97.5% On ARC-AGI 3 With Harness": https://officechai.com/ai/gemini-4-argon-scores-97-5-on-arc-agi-3-with-harness-only-second-behind-gpt-6-astra/
