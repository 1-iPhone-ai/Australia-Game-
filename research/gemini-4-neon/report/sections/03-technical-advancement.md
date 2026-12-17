# 3. Technical Advancement and Pre- vs Post-Release Performance

**Bottom line.** Gemini 4 Neon is a frontier-class model, but it is not a frontier-setting one. Most of the Gemini 4 generation's capability gain was already in place with Argon (30 Sep) and Carbon (28 Oct) before Neon shipped on 18 Nov 2026. Neon's technical contribution is to package Carbon-class intelligence at a lower cost per task, with a more flexible effort ladder. The cost saving is smaller and more conditional than Google's headline figure. Within 23 days of launch, OpenAI's GPT-6.3 Astra moved ahead of Neon on every major independent composite, at roughly the same cost per task. Confidence in this assessment: **medium-high** for the direction, **medium** for individual figures, many of which were seen only through search snippets or secondary relays.

## 3.1 What Neon is

Google announced Neon on 18 Nov 2026 as the middle tier of the Gemini 4 family, between Hydrogen (fast) and Carbon (hardest long-horizon work) [S0163] [[confirmed]]. The DeepMind model card says Neon is "adapted from Gemini 4 Carbon". For architecture, pre-training data and hardware it defers to the Carbon card, and through Carbon to the Argon card [S0255] [[confirmed]]. Google has not said what "adapted" means at the weight level. Secondary outlets call Neon "distilled" [S0805], but that label is unconfirmed, and parameter counts and the TPU generation used are undisclosed [S0770] [[inference]].

Neon has a 1,048,576-token context window shared across input, thinking and output, and four thinking levels (low, medium, high, xhigh), with high as the default [S0283] [[corroborated]]. List pricing is $3/$15 per 1M tokens [S0092] [[corroborated]].

**So what:** Neon is a derivative of Carbon, not a new base model. Any capability claim should be read against Carbon, not against Gemini 3.

## 3.2 Capability scorecard

Table 3.1 shows the best available evidence on each capability dimension and whether it comes from an independent evaluator.

| Dimension | Best evidence for Neon | Independent? | Read-across |
|---|---|---|---|
| Reasoning (composite) | AA Intelligence Index 61 at launch (v5.0.1), 62 on v5.0.2 [S0102][S0109] | Yes | Frontier-class; #3 at launch |
| Abstract reasoning | ARC-AGI-2 93.8% at $0.32/task; ARC-AGI-1 98.5% at $0.17 [S0796] | Yes | Ties Fable 5.2 for 5th |
| Expert knowledge | HLE-Diamond 71.3% (xhigh), 68.4% (high) [S0285][S0433]; GPQA Diamond 96.3% [S0558] | Partly | GPQA saturated; Fable 5.2 leads HLE |
| Mathematics | FrontierMath Tier 4 97.6% ±2.4 vs Carbon 95.1% ±3.4 [S0301] | Yes | Within error of Carbon; not the leader |
| Agentic coding | Terminal-Bench 4.1 63.64% (Vals) vs 65.2% (Google) [S0754][S0285] | Mixed | Trails Fable 5.2, GPT-6.2 Astra and Carbon on Vals |
| Computer use | Vals CUA-Bench 27.5% (11/40) at $91.39 avg cost [S0146] | Yes (single relay) | Clear weakness vs Opus 5.5 (43.59%) |
| Long context | GraphWalks 95.2% (Google table) [S0285] | No | Unverified independently |
| Multimodal | No verified MMMU / Video-MMMU score; Chartography 73.5% (Google) [S0252][S0141] | No | Evidence gap |
| Factuality | AA-Omniscience hallucination 13.9% (high) / 14.4% (xhigh) [S0040] | Yes (single relay) | Highest in family on one source; disputed |
| Speed | ~110 tok/s output, ~21 min per AA index task at launch (123 tok/s, 19.1 min on 17 Dec) [S0765][S0102][S0109] | Yes | Fast throughput, slow per task |

*Table 3.1. Neon capability scorecard. Sources as cited; GPQA, CUA-Bench and AA-Omniscience values are estimates.*

**Reasoning.** On the AA Intelligence Index, Neon (xhigh) scored 61 at launch, 1 point above Carbon (high, 60) and 3rd overall, behind Claude Fable 5.2 and GPT-6.2 Astra [S0102][S0510] [[corroborated]]. AA's model page now shows 62 (xhigh), 60 (high), 55 (medium) and 44 (low) [S0109] [[confirmed]]. The move from 61 to 62 is index-version drift (v5.0.1 to v5.0.2), not a re-test [S0366] [[corroborated]]. On ARC-AGI-2, ARC Prize verified 93.8% at $0.32 per task; third parties report this as a medium-effort run, and ARC Prize lists 90.8% at high effort [S0097] [[confirmed]]. ARC Prize itself says this "ties Fable 5.2 for fifth, behind both Astra models, GPT-6.1 Sol, and Gemini 4 Carbon" [S0796] [[confirmed]]. Epoch's FrontierMath Tier 4 shows 97.6%, against 100.0% for Fable 5.2 and GPT-6.2 Astra [S0301] [[confirmed]]. GPQA Diamond (96.3%) no longer separates frontier models: sibling Gemini 4 models score 96.5–97% [S0558] [[estimate]].

**So what:** On reasoning, Neon sits in a tight cluster with Carbon and Fable 5.2. It leads no independent reasoning benchmark.

## 3.3 Generation over generation: where the leap happened

The Gemini 4 generation was a real step change for Google. The step came before Neon, as Table 3.2 and Figure 4 (right panel) show.

| Model (date) | ARC-AGI-2 (verified) | Cost/task | Change vs prior |
|---|---|---|---|
| Gemini 3 Pro (Nov 2025) | 31.1% | — | Baseline |
| Gemini 3.1 Pro Preview (Feb 2026) | 77.1% | $0.96 | +46.0 pp |
| Gemini 4 Argon (Oct 2026) | 91.3% | $0.32 | +14.2 pp |
| Gemini 4 Carbon (Nov 2026) | 94.2% | $0.38 | +2.9 pp |
| Gemini 4 Hydrogen (Nov 2026) | 92.5% | — | (fast tier) |
| Gemini 4 Neon (Nov 2026) | 93.8% | $0.32 | −0.4 pp vs Carbon |

*Table 3.2. ARC-AGI-2 progression across Google models. Sources: [S0259][S0096][S0794][S0795][S0796].*

Gemini 3 Pro's 31.1% [S0259] [[confirmed]], 3.1 Pro's 77.1% [S0259] [[corroborated]], Argon's 91.3% [S0794][S0682] and Carbon's 94.2% [S0096][S0795] [[confirmed]] together describe the curve. Neon adds nothing to it in accuracy. It matches Argon's cost per task while nearly matching Carbon's accuracy, a 16% per-task cost reduction against Carbon on this benchmark [S0796][S0795] [[inference]]. Even the cheap Hydrogen tier reaches 92.5% [S0096] [[confirmed]], which limits how much Neon can stand out within the family.

The other generational series point the same way but are less clean:
- **HLE.** Gemini 3 Pro scored 37.5% on the original HLE [S0174] [[vendor claim]]. Neon's 71.3% is on HLE-Diamond, a 1,000-question subset launched in Sep 2026, so the two are not comparable. On HLE-Diamond, Carbon (high) is reported at 69.1% [S0042] [[estimate]], against Neon's 68.4% at high [S0433] [[corroborated]].
- **GPQA Diamond.** Gemini 3 Pro scored 91.9% [S0174] [[vendor claim]], against Neon's 96.3% [S0558] [[estimate]]. The benchmark is near its ceiling.
- **AA Index.** Gemini 3.1 Pro Preview scored 57 on the v4.x index in Feb 2026 [S0246] [[corroborated]]. That score cannot be compared with Neon's v5 scores, and no Gemini 3 Pro AA score was found.
- **METR time horizon.** METR measured Gemini 3 Pro at about 3 h 57 min and Gemini 3.1 Pro at about 5 h 50 min (50% horizon) [S0297] [[confirmed]]. METR's Q4 2026 update put GPT-6 Astra at about 40 h and Claude Opus 5.5 at about 39 h, with 95% confidence intervals of 13–2,645 h and 12–1,253 h [S0468] [[confirmed]]. **No Gemini 4 model was among the 15 models METR tested** [S0468] [[confirmed]]. The latest independent long-horizon evidence for Google is therefore a Gemini 3.1 Pro measurement about one-seventh of the current OpenAI and Anthropic point estimates. Methods and intervals differ, so this is not a like-for-like gap estimate [[inference]].

**So what:** The case for Google's capability catch-up rests on Argon and Carbon, which are Gemini 4 family results. Neon's contribution is economic, not a new capability frontier.

{{fig:fig04_pre_post_performance|Figure 4. Neon entered the AA Intelligence Index at #3 and slipped to #3–4 after GPT-6.3 Astra (left); on ARC-AGI-2 the generational leap came with Gemini 3.1 Pro, Argon and Carbon, and Neon roughly matches Carbon at lower cost (right). AA and ARC Prize values are independent (observed); Neon 61→62 reflects AA index-version drift, not a re-test. December values were re-read on AA's pages on 17 Dec; Neon is #3 among current models and #4 counting the deprecated GPT-6.2 Astra (62.19 vs 61.55 unrounded).}}

## 3.4 Vendor versus independent results: the harness problem

Google's launch table reportedly shows Neon leading on about 16 of 18–19 rows against Claude Opus 5.5 and GPT-6.2 Sol [S0285] [[vendor claim]]. The table leaves out the two models that outranked Neon on AA at launch, Fable 5.2 and GPT-6.2 Astra [S0102] [[confirmed]]. Several of its coding rows depend heavily on the harness used to run them.

| Benchmark | Headline figure (harness) | Independent / alternative | Gap |
|---|---|---|---|
| SWE-sweep | 39.0% (Antigravity harness; Google-reported) | 12.8% (neutral mini-SWE harness, also Google-reported) | ~3x |
| Terminal-Bench 4.1 | 65.2% (Google-reported) | 63.64% (Vals, mini-SWE-agent, 10 Dec); 55.1% (TB 4.1-AA medium, OpenAI-attributed) | 1.6–10.1 pp |
| AA Coding Agent Index | 59 (xhigh, Antigravity CLI; cited in Google's launch) | Carbon ~55; a 58.64 vs Fable 5.2 58.47 near-tie is also reported (not re-found) | Harness is Google's |
| ARC-AGI-3 (Argon) | 97.5% (non-standard Provider Adapter Harness) | 49.8% (standard harness) | ~2x |

*Table 3.3. Harness sensitivity in Google-family headline scores. Sources: [S0691][S0754][S0052][S0102][S0508][S0682].*

- **SWE-sweep.** Neon scores 39.0% inside Antigravity, with parallel sub-agents, and 12.8% in the neutral harness; Opus 5.5 scores 10.1% and 3.6% respectively [S0691][S0505] [[vendor claim]]. Most of the headline advantage measures Neon plus Google's tooling. No SWE-bench Verified or SWE-bench Pro score for Neon exists in any source found [S0691][RD-16] [[inference]].
- **Terminal-Bench 4.1.** Values conflict. Google reports 65.2%, against 65.8% for Opus 5.5 [S0285] [[vendor claim]]. Vals' independent run gives Neon 63.64%, behind Fable 5.2 (66.16%), GPT-6.2 Astra (65.66%) and Carbon (64.14%) [S0754] [[confirmed]]. An OpenAI-attributed medium-effort run gives 55.1% [S0052] [[vendor claim]]. A widely relayed 61.2% figure from OpenAI's launch chart could not be found in text and is excluded [RD-15] [[disputed]].
- **Argon's ARC-AGI-3.** The 97.5% headline used a non-standard harness; the standard-harness score is 49.8% [S0508][S0682] [[corroborated]].

Some vendor numbers do hold up. Third parties roughly reproduce CursorBench 4.1 (63.7% against Google's 65.4%) and Zapier AutomationBench (56.32% against 56.3%) [S0505][S0036] [[estimate]].

**So what:** Google's agentic-coding lead is a model-plus-harness result. On neutral harnesses, Neon is competitive but not leading. This bears directly on the developer-adoption question in Chapter 5.

## 3.5 Efficiency: the real advance, with conditions

Neon's main technical claim is cost efficiency, and three measurements of it disagree:

1. **Google:** 32% lower cost per task than Carbon at the default high setting, against an unspecified Carbon baseline [S0163][S0485] [[vendor claim]].
2. **Artificial Analysis:** Neon xhigh costs $6.44 per index task against Carbon high at $7.76, about 17% lower, while scoring 1 point higher [S0102][S0101] [[confirmed]]. At high, Neon matches Carbon's 60 for about $3.74, roughly 52% less [S0447][S0109] [[confirmed]]. AA's $7.76 for Carbon is at its standard (non-discounted) pricing, which only applied from 1 Dec; during Carbon's $2/$10 introductory period its per-task cost would have been roughly half that (about $3.88), well below Neon xhigh's $6.44 and close to Neon high's $3.74 [[inference]]. Neon low costs $0.88 per task for a score of 44 on AA's live page (17 Dec; an earlier secondary relay gave $0.75) [S0109] [[confirmed]].
3. **Single-run agentic tests:** On Plotly's 43-question data-analysis bench, Neon scored 43/43 for $17.03, against Carbon's 42/43 for $11.55. Hydrogen also scored 43/43, for $6.36 [S0542][S0032] [[estimate]]. In VentureBeat's nine-model debugging test, Neon led (10/15 passes against Opus 5.5's 8/15) but ran up the highest bill, $49.06 [S0768] [[estimate]].

The cost comparison with Carbon also depends on the date. Carbon was on a $2/$10 introductory price until 30 Nov, so at launch Neon's $3/$15 list price was about 50% higher per token than Carbon's. From 1 Dec, Carbon's price doubled to $4/$20, and Neon became 25% cheaper per token [S0704][S0700][S0676] [[corroborated]]. Neon's per-token advantage within the family was therefore created partly by raising Carbon's price [[inference]].

Neon is also verbose. At xhigh it reportedly uses about 15% more output tokens per task than Carbon (AA launch article; not re-found) [S0102][TEC-22] [[estimate]], which eats into its per-token price advantage. A secondary relay puts Neon at 283M output tokens across the AA index against a 65.1M median for comparable models; its attribution to AA is doubtful [CMP-07] [[estimate]].

Against competitors, the efficiency edge is large against Anthropic but has gone against OpenAI. Fable 5.2 costs $26.54 per AA task, so Neon xhigh is about 76% cheaper [S0103] [[confirmed]]. GPT-6.3 Astra costs $6.13 per task for a score of 64, about 5% cheaper than Neon while scoring 2 points higher [S0103] [[confirmed]]. Even at Neon's launch, GPT-6.2 Astra (62) cost $4.00 per AA task, roughly 40% below Neon xhigh (confirmed on AA's model page, 17 Dec) [S0809] [[confirmed]].

**So what:** At its default high setting, and at Carbon's post-1 Dec standard pricing, Neon delivers Carbon-level intelligence for roughly half Carbon's cost per task. At xhigh the saving is about 17%, and in some real agentic workloads Neon has cost more than Carbon. Against OpenAI, Neon's cost-per-intelligence position was weak even at launch, given GPT-6.2 Astra's confirmed $4.00 per AA task, and since 11 Dec GPT-6.3 Astra beats it on both score and AA cost per task.

## 3.6 Documented weaknesses

- **Hallucination.** On AA-Omniscience, Neon's hallucination rate is reported at 13.9% (high) and 14.4% (xhigh), against Carbon 11.4%, Hydrogen 8.5% and Argon 4.3% [S0040] [[estimate]]. Another source gives Argon 15.1% on a different denominator, so Neon is highest in the Gemini 4 family only on the denominator used by [S0040], and the family ranking is not settled [[estimate]]. Anecdotal reports of invented tool-call details and vision errors are consistent with this, but they are not systematic evidence [S0496][S0751][S0431] [[estimate]].
- **Latency.** AA measured about 21 minutes per index task at launch [S0102] [[confirmed]]; its live page showed 19.1 minutes on 17 Dec (Carbon high 24.0) [S0109] [[confirmed]]. Time to first answer token is 51.4 s at xhigh on AA's rolling measurement (17 Dec; an earlier secondary relay gave ~56.5 s) [S0109] [[confirmed]]. Throughput is high: about 110 tok/s against Carbon's ~57 at launch, and 123 vs 85 tok/s on AA's live pages on 17 Dec [S0102][S0109][S0106] [[confirmed]], but output is long. ARC Prize could not complete xhigh or ARC-AGI-3 testing "due to lengthy API response times" [S0097] [[confirmed]].
- **Computer use.** Neon scored 27.5% on Vals' CUA-Bench, against 43.59% for Opus 5.5, at a much higher average cost ($91.39 against $36.46) [S0146][S0064] [[estimate]].
- **Measurement gaps.** There is no ARC-AGI-3 result, no METR time horizon, no SWE-bench Verified or Pro score, and no verified multimodal benchmark score for Neon [S0097][S0468] [[confirmed]]. The full safety report was pending at launch, and the safety determinations were carried forward from Argon [S0571] [[vendor claim]].
- **Multimodality is a family asset, not a Neon lead.** Neon accepts text, image, audio, video and PDF but outputs text only [S0278][S0452] [[corroborated]]. Google's real-time voice comes from a separate model, Gemini 4 Live [S0018][S0067] [[corroborated]]. Neon's only multimodal row is Chartography in Google's own table, where it scores 73.5% against 75.1% for GPT-6.2 Sol [S0285] [[vendor claim]]; no MMMU score exists [S0141][TEC-18] [[estimate]]. GPT-6.3 Astra launched with native audio and video perception [S0767] [[corroborated]]. Whether Google leads on multimodality at the model level is therefore not established by the evidence base [[inference]].

**So what:** These gaps fall on exactly the dimensions Google's positioning stresses: long-running, agentic, tool-using work. Until METR or ARC-AGI-3 measures the Gemini 4 family, the "long-horizon" claim rests mainly on vendor evidence.

## 3.7 Pre-release versus post-release: how the frontier position moved

Table 3.4 tracks Google's position across three windows: the pre-Neon baseline (to 17 Nov), the Neon launch (18–22 Nov), and the period after GPT-6.3 Astra (11–17 Dec).

| Metric | Pre-Neon (≤17 Nov) | Neon launch (18–22 Nov) | Post-Astra (11–17 Dec) |
|---|---|---|---|
| AA Index | Fable 5.2 65, GPT-6.2 Astra 62, Carbon 60 | Neon 61, #3 | Fable 65, Astra 64, Neon 62 (#3–4) |
| Vals Index | Carbon 70.45% (disputed) | Neon 70.87%, #2 of 42 | Astra 71.7% #1; Neon ~#3 (disputed) |
| Arena text | Carbon 1528, #1 | Neon 1518 (18 Nov); 1512, #3 (22 Nov) | Astra 1549 #1; Neon 1511 #5 |
| Epoch ECI | Argon 166 (Oct) | — | Neon 171.58 #2 (6 Dec) → 170, ~#4 (16 Dec); Astra 175 |
| AA cost/task | Carbon $7.76; GPT-6.2 Astra $4.00 | Neon $6.44 | Astra $6.13 at a higher score |

*Table 3.4. Frontier position before and after Neon. Sources: [S0033][S0104][S0516][S0102][S0103][S0756][S0757][S0053][S0098][S0358][S0099][S0790][S0364][S0302].*

**Pre-release.** Google reached AA #1 on 28 Oct with Carbon (59 on v5.0) [S0101] [[confirmed]] and lost it to Fable 5.2 on 9 Nov [S0366] [[confirmed]]. On 17 Nov, one day before Neon, GPT-6.2 Astra scored 62 and moved ahead of Carbon (60) [S0104] [[confirmed]]. Carbon led the Arena text board in early November at 1528 [S0033] [[corroborated]].

**Launch.** Neon entered at 61, #3 on AA [S0102] [[corroborated]], and #2 on the Vals Index at 70.87% [S0757] [[confirmed]]. By 22 Nov, Google held the top three Arena text spots: Carbon 1527, Argon 1520 and Neon 1512 (Neon tied on score with Muse Wonder at 1512; Arena ranks Neon #3) [S0358] [[corroborated]]. At launch Google was the leader on human preference and cheaper per AA task than Carbon and Fable 5.2, but not the capability leader, and probably not the cost-efficiency leader either: GPT-6.2 Astra scored 62 at $4.00 per task [S0516][S0809] [[confirmed]].

**Post-Astra.** GPT-6.3 Astra (11 Dec) scored 64 on AA [S0103] [[confirmed]], took #1 on Vals at 71.7% [S0053] [[corroborated]], #1 on Arena text at 1549, where Neon fell to #5 at 1511 [S0099] [[confirmed]], and #1 on Epoch's ECI at 175, against Neon's 170 [S0302] [[confirmed]]. By distinct model, Neon ranks #3 among AA's current models and #4 if the now-deprecated GPT-6.2 Astra is counted (62.19 vs Neon's 61.55 on v5.0.2); by model-and-effort variant AA ranks it #9 of 111 (17 Dec) [S0809][S0106][S0109] [[confirmed]].

**So what:** Neon's launch-window standing (AA #3, Vals #2, part of Google's Arena top-three sweep) lasted about three weeks. That is consistent with the release cadence: each lab updated its frontier line roughly every 3–11 weeks between Sep and Dec 2026 (the upper bound is OpenAI's GPT-6 → GPT-6.2 Astra gap; intervening GPT-6.1 releases are single-source and excluded from the canonical timeline) [CMP-29] [[inference]].

## 3.8 Assessment

On the technical evidence, Neon is an **efficiency and packaging release**:
- It turns Carbon-class intelligence (AA 60–62; ARC-AGI-2 about 94%) into a cheaper, effort-tunable tier.
- It offers a usable 1M-token context and deep integration with Google's own harnesses.

It is not a capability leap. It leads no major independent composite, and its standout coding numbers depend on Google's own harness. Its weaknesses (hallucination, latency, computer use) sit on the dimensions where enterprise buyers are most sensitive.

The strategic significance is real but specific. Google can now offer near-frontier capability at a list price 25% below Carbon and Opus 5.5 and 62.5% below Fable 5.2 and GPT-6.3 Astra ($15 against $40 per 1M output tokens; Carbon and Opus 5.5 are at $4/$20) [S0092][S0700][S0080][S0541][S0526] [[inference]]. That economic position depends on Google's cost structure (Chapter 7), not on a durable model lead.

### Key takeaways

- The Gemini 4 capability jump (ARC-AGI-2 31.1% → 77.1% → 91.3% → 94.2%) came with Gemini 3.1 Pro, Argon and Carbon. Neon (93.8%) is Carbon-level, not a new high. **Confidence: high.**
- Neon's advance is efficiency. AA measures Carbon-level scores at roughly half Carbon's cost at high (at Carbon's post-1 Dec standard pricing), but only about 17% cheaper at xhigh, against Google's claimed 32%. Single-run agentic tests sometimes show Neon costing more than Carbon. **Confidence: medium.**
- Headline coding advantages are harness-dependent: SWE-sweep is 39.0% in Antigravity against 12.8% in a neutral harness, and on Vals' Terminal-Bench 4.1 Neon trails three rival entries. **Confidence: medium-high.**
- Neon's frontier position moved from #3 on AA and #2 on Vals at launch to about #3–4 and #3 after GPT-6.3 Astra, which now beats Neon on both AA score (64 vs 62) and cost per task ($6.13 vs $6.44). Neon's cost edge over OpenAI was doubtful even at launch, given GPT-6.2 Astra's ~$4 per task (confirmed on AA's model page, 17 Dec). **Confidence: high** for the AA, ECI and Arena rankings, **medium** for Vals (the mid-December #3 rests on a v2.3 snapshot; the 15 Dec reading was not re-found) and for the launch-period cost comparison.
- The weaknesses that matter for agentic deployment are a hallucination rate that is the highest in the Gemini 4 family on one source's denominator (Argon is 15.1% on another; ranking unsettled), about 21 minutes per AA task at launch (19.1 on 17 Dec), and 27.5% on computer use. **Confidence: medium**, because the hallucination and computer-use figures are single-relay estimates.

### Evidence limitations

- Primary benchmark pages (AA, Vals, ARC Prize, Epoch, Arena) were seen mostly through search snippets or secondary relays. Many Table 3.1 values are single-source. The technical dossier's fact-check left 25 of 30 findings unverified, and the remediation pass re-checked only the headline figures (AA, ARC-AGI-2, Vals, Arena, ECI, Terminal-Bench, SWE-sweep, HLE-Diamond).
- Benchmark versions changed during the period: AA v5.0 to v5.0.2, Vals v2.2 to v2.3, Terminal-Bench 4.0 to 4.1, and HLE to HLE-Diamond. Generation-over-generation comparisons other than ARC-AGI-2 are therefore approximate.
- There is no METR, ARC-AGI-3, SWE-bench Verified or Pro, or verified multimodal result for Neon. The long-horizon and multimodal dimensions cannot be assessed independently.
- The basis of Google's 32% cost claim is undisclosed, and the Neon–Carbon cost relationship changes with Carbon's 1 Dec price increase. Cost comparisons are date- and setting-specific.
- Neon's AA-Omniscience figures conflict across denominators. Reports of hallucinated tool calls are anecdotal.
