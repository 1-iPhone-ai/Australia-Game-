# Workstream 03 — Competitive Intelligence (CMP)

**Project:** Gemini 4 Neon: Google's AI Leadership & Strategic Impact
**Information cutoff:** 2026-12-17
**Method:** About 37 web searches (standard and extended). Direct fetches to artificialanalysis.ai and most other sites were blocked by the session network proxy, so every figure below comes from search-result extracts of official pages (blog.google, openai.com, anthropic.com, epoch.ai, metr.org, arena.ai, vals.ai, artificialanalysis.ai and their X posts) or from credible secondary/aggregator coverage. Aggregator figures are labelled as such.

---

## Summary

Gemini 4 Neon (API id `gemini-4-neon`, launched 2026-11-18) is a **cost-performance leader, not an outright capability leader**. On the most-cited independent composite, the Artificial Analysis (AA) Intelligence Index, Neon (xhigh) scored 61 at launch. That ranked it 3rd overall, ahead of Claude Opus 5.5 (59) and GPT-6.2 Sol (57). It sat behind Claude Fable 5.2 (65) and GPT-6.2 Astra (62) [3][4][7]. After OpenAI's GPT-6.3 Astra (2026-12-11) scored 64, Neon fell one more place on AA [8][9]. Neon's real edge is price. It is listed at $3/$15 per 1M tokens, against $8/$40 for Fable 5.2 and GPT-6.2/6.3 Astra and $4/$20 for Opus 5.5 [1][12][14][16]. It cost $6.44 per AA task, against $26.54 for Fable 5.2 [7][9]. However, GPT-6.3 Astra ($6.13) has now roughly matched Neon's cost per task on AA while scoring higher [9].

On human-preference leaderboards, Google led the Arena text board through November and early December 2026. Gemini 4 Carbon held #1, and the Gemini 4 family held the top three spots on 2026-11-18 [17][18]. GPT-6.3 Astra (Max) took #1 on text (1549), WebDev (1951) and multi-turn after 2026-12-11. Neon slipped to about #5 on text (1511) [19][20][21]. On the Epoch Capabilities Index (ECI), Neon was reported #2 (171.58) behind Fable 5.2 on December 6 [24]. Epoch's own GPT-6.3 Astra page now shows Astra at 175 (#1) and Neon at 170 [25]. On the Vals Index, Neon was #2 at launch (70.87%). By December 15 it was #3 (69.76%) behind GPT-6.3 Astra and Fable 5.2, but at less than half their cost per test [26][27].

The competitive picture is a **three-way frontier** (Anthropic Fable 5.2 / OpenAI GPT-6.3 Astra / Google Gemini 4 family) with Google strongest on price-performance and human preference, Anthropic strongest on top-end capability and agentic coding, and OpenAI regaining momentum in December. Google's competitive improvement is a **Gemini 4 family** effect (Argon -> Carbon -> Hydrogen -> Neon, four models in about seven weeks [7]), not a Neon-only effect. Carbon, not Neon, is the model that took #1 on AA (2026-10-29) and Arena text [15][17].

---

## Key Findings

**CMP-01 [confirmed]** Gemini 4 Neon launched 2026-11-18 as a mid-tier model between Gemini 4 Hydrogen (fast) and Gemini 4 Carbon (hardest tasks). Model id is `gemini-4-neon`. The context window is 1,048,576 tokens, with synchronous output up to 65,536 tokens. It is on the paid Gemini API, AI Studio, Gemini app (AI Pro/Ultra), Gemini for business and Antigravity, with no free tier [1][2][3].

**CMP-02 [corroborated; scouting lead corrected]** Neon is listed at $3 input / $15 output per 1M tokens. Multiple sources say it launched at a flat rate with no promotional window [12][13][14]. The scouting lead ("$3/$15 promotional, then $4/$20") appears to **conflate Neon with Carbon and Argon**. Those two models had $2/$10 introductory pricing that doubled to $4/$20 on 2026-12-01, which leaves Neon 25% cheaper than Carbon from that date [13][14][15]. One aggregator still says Neon pricing "changes on December 1", so the point stays slightly contested [3].

**CMP-03 [confirmed: AA independent measurement]** On launch day, Artificial Analysis scored Neon (xhigh) 61 on Intelligence Index v5, 1 point above Gemini 4 Carbon (high, 60). That put Neon 3rd overall, behind GPT-6.2 Astra (max) and Claude Fable 5.2 (max) [7]. AA's model page lists Neon at 62 (xhigh), 60 (high), 55 (medium) and 44 (low) [8]. Some trackers report 61.5 [8][10]. The 61 vs 62 gap is most likely rounding or an index point-release.

**CMP-04 [vendor_claim, partly independently supported]** Google claims Neon beats Claude Opus 5.5 and GPT-6.2 Sol on the AA Intelligence Index. AA's own figures support this: Neon 61, Opus 5.5 59, GPT-6.2 Sol 57 [4][10]. Google's comparison does **not** cover the two models that outrank Neon, Fable 5.2 (65) and GPT-6.2 Astra (62) [7]. Google's benchmark table reportedly has 19 rows, and Neon leads 16 of them [10].

**CMP-05 [vendor_claim / disputed]** Terminal-Bench 4.1 figures conflict across vendors:
- **Google's table:** Neon 65.2%, Opus 5.5 65.8%, GPT-6.2 Sol 61.5% (cheating-adjusted). Opus is slightly ahead [10].
- **OpenAI's GPT-6.3 Astra launch table:** Astra 67.3%, Fable 5.2 65.8%, Neon **61.2%** [29].
- **AA's independent re-run:** Astra 66.2%, Fable 5.2 61.6%, using a different harness [29].

Neon's Terminal-Bench score therefore differs by about 4 points depending on who ran it. On Terminal-Bench-Science 0.1, Google reports Neon 70.5% (Opus 63.3%, Sol 68.0%). OpenAI reports Astra 78.9% and Fable 74.6%. Vals' independent run gives Neon 62.86% [10][29].

**CMP-06 [confirmed: AA]** At launch, Neon (xhigh) cost $6.44 per AA Intelligence Index task. That is about 17% less than Carbon (high, $7.76 at standard pricing) but about 1.6x GPT-6.2 Astra (max, $4.00) [7]. At high effort, Neon matches Carbon's score (60) for $3.74 per task [7]. Neon took about 21 minutes per task, against about 36 for Carbon [7].

**CMP-07 [estimate]** Neon is token-hungry. It reportedly emitted 283M output tokens across the AA Intelligence Index, against a 65.1M median for comparable models [8]. AA's full index run cost about $7,788 at xhigh and $3,695 at high (aggregator summary of AA data) [8]. This weakens Neon's per-token price advantage on a per-task basis.

**CMP-08 [inference]** Google's "50-80% lower cost per task" claim (made for the Vals Index and Agent Arena) holds against Opus 5.5 on Vals: $7.40 vs $24.77, about 70% lower [10][11]. It also holds against Fable 5.2 on AA: $6.44 vs $26.54, about 76% lower [9]. It does **not** hold against Opus 5.5 on AA: $6.44 vs $10.04, about 36% lower [11]. It does not hold against GPT-6.2 Sol at all, which costs $1.01 per AA task and $3.18 per Vals test [11]. It also does not hold against GPT-6.3 Astra ($6.13 per AA task) [9]. The claim is accurate within Google's chosen benchmarks and comparators, but it is not general.

**CMP-09 [confirmed: AA]** GPT-6.3 Astra (max) scored 64 on the AA Intelligence Index, #2 and about 1 point behind Claude Fable 5.2 (65), at about 4x lower cost per task: $6.13 vs $26.54. Neon costs $6.44 [9][28]. As of mid-December, AA's leaderboard top entries are Fable 5.2 (Max) 65, GPT-6.3 Astra (Max) 64, GPT-6.3 Astra (Persistent) 63 and Fable 5.2 (xhigh) 62 [28]. By distinct model, Neon now ranks about 4th, behind Fable 5.2, GPT-6.3 Astra and GPT-6.2 Astra (62) [inference from 4][28].

**CMP-10 [corroborated]** AA Intelligence Index #1 changed hands as follows:
- **2026-10-29:** Gemini 4 Carbon (high) at 59. Opus 5.5 had 58 and GPT-6 Astra 57 [15][30].
- **From the 2026-11-09 release:** Claude Fable 5.2 at 65.
- **Before and after Neon:** Neon's arrival on 2026-11-18 did not change the #1.
- **After GPT-6.3 Astra (2026-12-11):** Fable 5.2 remained #1 [7][9][28].

Google therefore held #1 on AA for less than two weeks, and that was via Carbon.

**CMP-11 [corroborated: aggregator snapshots of Arena]** Arena (formerly LMArena) text leaderboard trajectory:
- **Pre-Neon (2026-11-09):** Gemini 4 Carbon (High) 1526, Gemini 4 Argon (High) 1522, Meta Muse Wonder (Max) 1511 [31].
- **Neon launch (2026-11-18):** Carbon 1526, Argon 1521, Neon (High) 1518. Google held the top three spots [17][18].
- **2026-11-22:** Neon 1512, tied #3 with Muse Wonder. Opus 5.5 was #5 at 1507 [17][31].
- **2026-12-06:** Carbon 1527, Argon 1520, Neon 1512, Muse Wonder 1512, Opus 5.5 1507 [19].
- **After GPT-6.3 Astra (about 2026-12-16):** GPT-6.3 Astra (Max) #1 at 1549, Argon #3 at 1523, Muse Wonder #4 at 1513, Neon (xHigh) #5 at 1511 [17][20].

**CMP-12 [corroborated]** GPT-6.3 Astra also took #1 on several other Arena boards:
- Code Arena WebDev: 1951 on 2026-12-13, 133 points above Claude Opus 5.5 (1818). An earlier snapshot had 1829 [21][22].
- Multi-turn: 1564, ahead of Gemini 4 Argon at 1542 [19].
- Arena 3D: 2070, 156 points ahead of Fable 5.2 [22].

It is #2 on Arena's Agent board, behind Fable 5.2 (Max) [22]. On the Arena Expert board, Google still leads: Carbon 1558, Opus 5.5 1554, Neon 1551 (as of 2026-12-16) [19][17]. No Arena Vision ranking was found for Neon or Astra.

**CMP-13 [confirmed: Vals; versions differ]** Vals Index:
- **At Neon launch (2026-11-18 snapshot):** Fable 5.2 71.31%, Neon 70.87%, Sonnet 5.5 70.85%. This matches Google's claim of "#2, 70.9%, Pareto frontier" [26][27][3].
- **By 2026-12-15:** GPT-6.3 Astra 71.74% ($19.70/test), Fable 5.2 70.35% ($17.93), Neon 69.76% ($7.36) [26].

The two snapshots use different index versions (v2.2 vs v2.3) and are not strictly comparable. Neon stays the cheapest model in the top three by a wide margin. Gemini 4 Carbon scored 69.27%, #4 of 30 on Vals [32].

**CMP-14 [disputed]** Epoch Capabilities Index (ECI):
- **October (Epoch's own posts):** Gemini 4 Argon 165, later revised to 166. Opus 5.5 was 167, GPT-6 Astra 166 and Fable 5.1 165. Epoch said Argon was "the closest Google's come since Gemini 3.1 Pro in Feb" [23].
- **2026-11-12 (aggregator):** Fable 5.2 173.4, Carbon 169.8 [24b].
- **Data updated 2026-12-06 (FourWeekMBA):** Neon #2 at 171.58, 1.3 points behind Fable 5.2 (172.87) [24].
- **Epoch's GPT-6.3 Astra page (benchmarks hub updated 2026-12-16):** GPT-6.3 Astra 175 (#1 of 255), Fable 5.2 172, GPT-6.2 Astra 171, Neon 170 [25].

Neon's ECI is therefore reported as 170 or 171.58 depending on source and date, and it was likely displaced from #2 to #4.

**CMP-15 [confirmed: METR]** METR's Q4 2026 capability update (2026-11-20) put GPT-6 Astra at about a 40-hour and Claude Opus 5.5 at about a 39-hour 50% time horizon. The 95% CIs are very wide: 13-2,645 h and 12-1,253 h [33][34]. **No Gemini model was among the 15 models METR tested.** No METR figure exists for Neon, Carbon, Fable 5.2, GPT-6.2 or GPT-6.3 [33][34]. This is a material gap in independent evidence for Google's "long-running task" positioning.

**CMP-16 [disputed]** ARC-AGI-3 results depend on the harness, and no Neon score was found:
- **Standard harness (Dec 2026 aggregator snapshot):** Fable 5.2 (XHigh) 81.2%, GPT-6.2 Astra (Max) 70.3%, Gemini 4 Carbon (Low) 65.1%.
- **Other boards:** GPT-6 Astra about 99.9%, Gemini 4 Argon 97.5%.

The official arcprize.org board could not be accessed [35].

**CMP-17 [confirmed: Vals; independent]** On Vals' CUA-Bench (computer use, 40 tasks), Neon underperformed:
| Model | Score | Avg cost |
|---|---|---|
| Claude Opus 5.5 | 43.59% (17/39) | $36.46 |
| Gemini 4 Neon | 27.50% (11/40) | $91.39 |
| GPT-6.2 Sol | 25.00% (10/40) | $3.58 |

Computer use is a relative weakness for Neon [11].

**CMP-18 [corroborated, mixed]** On the AA Coding Agent Index, Neon (xhigh, via Antigravity CLI) scored 59 at launch, 3 points above Carbon (55) [7]. December snapshots disagree:
- OrcaRouter: Neon #1 at 58.64, Fable 5.2 58.47.
- BenchLM: GitHub Copilot Fusion (max) 60.1%, Neon 58.6%.
- A v2.0 write-up: Claude Code + Opus 5.5 (max) 61.7 [36].

The index ranks model-plus-harness combinations and has been re-versioned, so "Neon leads coding" is at best a narrow, version-dependent claim.

**CMP-19 [vendor_claim]** Google reports Neon at 90.5% on SEC-bench Pro (Carbon 88.2%). It reports Zapier AutomationBench #1 at 56.3%, and Terminal-Bench 4.1 65.2% [5][15]. These were not independently reproduced in sources found.

**CMP-20 [confirmed]** OpenAI GPT-6.3 Astra launched 2026-12-11 (API `gpt-6.3-astra`). It is rolling out in ChatGPT and Codex to Plus, Pro, Business, Edu and Enterprise users. It adds native audio and video perception and a 24-hour Persistent mode (Codex and Responses API). It came about three weeks after the poorly received GPT-6.2 Astra [37][38][39][40]. Pricing is $8/$40 per 1M below 272K input tokens and $16/$60 above, with cached input at $0.40 [9][28]. OpenAI reports that human reviewers preferred its website designs over GPT-6.2 Astra's nearly 4 of 5 times across 855 prompts (vendor claim) [38].

**CMP-21 [corroborated]** GPT-6.2 Astra and GPT-6.2 Sol launched 2026-11-17, one day before Neon. Astra was priced at $8/$40, 20% below GPT-6 Astra; Sol at $2/$10 [41][42]. Astra drew strong developer criticism for long-horizon reliability. Theo Browne called it "the worst model OpenAI has ever released" [41][42]. Some sources give 2026-11-18 as the release date [44].

**CMP-22 [corroborated]** Anthropic's contemporary lineup:
| Model | Release | Price per 1M (in/out) | Notes |
|---|---|---|---|
| Claude Opus 5.5 | 2026-09-22 | $4/$20 | 1M context, 128K output |
| Claude Sonnet 5.5 | 2026-09-28 | $2/$10 | |
| Claude Haiku 5.5 | 2026-10-07 | $0.10/$0.50 | Up to 100K tokens |
| Claude Fable 5.2 | 2026-11-09 | $8/$40 | Released with Mythos 5.2; Mythos limited to verified organizations |

Sources: Opus [45][46], Sonnet [47], Haiku [48][49], Fable/Mythos [12][50]. After the 2026-12-01 price change, **Opus 5.5 and Gemini 4 Carbon are priced identically ($4/$20)**, and Neon undercuts both by 25% [13][15][45].

**CMP-23 [confirmed / corroborated]** The Gemini 4 family is a rapid-fire rollout: "fourth model in just seven weeks" (AA) [7].
- **Argon:** announced 2026-09-30 for cyber defenders via the Fairwind Program [51][52].
- **Carbon:** announced 2026-10-28; general availability about 2026-11-10 [15][53].
- **Hydrogen:** released 2026-11-12, at $1.50/$7.50 [54][55].
- **Neon:** released 2026-11-18.

Argon was weak relative to its successors: AA about 50-52.6, below Hydrogen's 51-54 [55][56]. Argon was removed from the Gemini app picker when Neon launched (9to5Google) [57]. Per secondary reporting of Google's deprecation page, Argon API requests are redirected to Carbon from 2026-12-15 [13].

**CMP-24 [corroborated]** Neon distribution expanded in December. It is now selectable in Search AI Mode for AI Pro/Ultra subscribers globally (announced about 2026-12-03 to 05). Hydrogen remains the AI Mode default [58][59]. In the Gemini app, Neon fills the "Deeper analysis" slot, Hydrogen "Everyday help" and Carbon "Code and complex work" [57].

**CMP-25 [corroborated]** Other competitors:
- **Meta:** Muse Wonder and Muse Wonder Full released 2026-10-12. Muse Wonder is closed-weight at $4/$20 per 1M. Its AA score is 44 (max) on the current model page, with 52 reported on an older index version. It is close to Neon on Arena text (1511-1513) [60][61][62].
- **xAI:** Grok 4.7 (2026-09-21, $2/$6) is still xAI's latest model. Grok 4.8 and Grok 5 had not shipped as of mid-December 2026 [63][64].
- **Moonshot:** Kimi K3.1 Pro (API 2026-10-23, weights about 2026-11-04, $2/$10) is the top open-weight model on AA at about 46 [65][66].
- **DeepSeek:** V4.1 Flash (September 2026) is the DeepSeek flagship; AA about 39-40 [67].

On AA, the best open-weight models are about 15-19 points below Neon.

**CMP-26 [estimate]** The usage frontier differs from the capability frontier. Open-weight models handled 78% of OpenRouter token volume by the week of 2026-11-23, up from 31% in December 2025 (The Register) [68]. DeepSeek V4.1 Flash leads OpenRouter, with about 84.6T tokens through 2026-12-15. Neon was described as the "fastest growing" model in early December, but it was not in the top-10 token snapshots, and no Neon share figure was found [68][69]. OpenRouter reflects developer and aggregator traffic, not total market share.

**CMP-27 [disputed]** Reported launch dates differ by about a day for several models: GPT-6 Astra (Sep 3 vs Sep 4), GPT-6.2 (Nov 17 vs Nov 18), Hydrogen (Nov 12 vs Nov 13) and Neon's Search rollout (Dec 3/4/5) [44][54][58]. The Gemini 3.5 Pro cancellation rests on a single SemiAnalysis report (about August 2026) and was never confirmed by Google. The earlier delay was reported by Bloomberg on 2026-07-16 [70].

**CMP-28 [inference]** The Neon-specific competitive effect is real but narrow:
- **What Neon added:** a Pareto-efficient tier (about 61-62 AA at $3/$15). It is #2-3 on Vals, AA and ECI at launch, roughly matching or beating Opus 5.5 at 25% lower list price.
- **What came from other Gemini 4 models:** the leadership signals came mostly from Carbon (AA #1 for about 11 days; Arena text #1 through about 12-11) and from the family sweep of the Arena top three.
- **What GPT-6.3 Astra changed:** within 23 days it eroded Neon's relative standing. Astra overtook Neon on AA, Vals, ECI and Arena text/WebDev, at about the same AA cost per task.

Neon's durable differentiator is therefore list price and Google distribution (Search, Gemini app, Chrome), not benchmark leadership.

**CMP-29 [forecast]** Pending catalysts that could reorder rankings in the next 1-3 months:
- Anthropic's next model after Fable 5.2 (one social post references an "Opus 5.6"; unverified) [25].
- xAI Grok 4.8 or Grok 5 (unshipped) [63].
- A DeepSeek V4.1-Pro (no date announced) [67].
- METR and ARC Prize measurement of the Gemini 4 family.

Given the observed cadence (each of the three labs shipped a frontier update every 3-8 weeks in Sep-Dec 2026), any single-model lead should be expected to last weeks, not quarters.

---

## Quantitative Data

| # | Metric | Entity | Value | Unit | As of | Classification | Source |
|---|---|---|---|---|---|---|---|
| 1 | API input price | Gemini 4 Neon | 3 | USD/1M tok | 2026-11-18 | corroborated | [12][13] |
| 2 | API output price | Gemini 4 Neon | 15 | USD/1M tok | 2026-11-18 | corroborated | [12][13] |
| 3 | Context window | Gemini 4 Neon | 1,048,576 | tokens | 2026-11-18 | confirmed | [1][2] |
| 4 | Max sync output | Gemini 4 Neon | 65,536 | tokens | 2026-11-18 | confirmed | [1] |
| 5 | AA Intelligence Index (xhigh) | Gemini 4 Neon | 61 | index pts | 2026-11-18 | confirmed (AA) | [7] |
| 6 | AA Intelligence Index (xhigh, model page) | Gemini 4 Neon | 62 | index pts | 2026-12 | confirmed (AA) | [8] |
| 7 | AA Intelligence Index (high) | Gemini 4 Neon | 60 | index pts | 2026-11-18 | confirmed (AA) | [7][8] |
| 8 | AA cost per task (xhigh) | Gemini 4 Neon | 6.44 | USD/task | 2026-11-18 | confirmed (AA) | [7] |
| 9 | AA cost per task (high) | Gemini 4 Neon | 3.74 | USD/task | 2026-11-18 | confirmed (AA) | [7] |
| 10 | AA time per task | Gemini 4 Neon | 21 | minutes | 2026-11-18 | confirmed (AA) | [7] |
| 11 | AA output tokens to run index | Gemini 4 Neon | 283 | million tokens | 2026-11 | estimate | [8] |
| 12 | AA Coding Agent Index (xhigh, Antigravity CLI) | Gemini 4 Neon | 59 | index pts | 2026-11-18 | confirmed (AA) | [7] |
| 13 | AA Intelligence Index (high) | Gemini 4 Carbon | 60 | index pts | 2026-11-18 | confirmed (AA) | [7] |
| 14 | AA Intelligence Index (launch, v5.0) | Gemini 4 Carbon | 59 | index pts | 2026-10-29 | corroborated | [15][30] |
| 15 | AA cost per task (high, std pricing) | Gemini 4 Carbon | 7.76 | USD/task | 2026-11-18 | confirmed (AA) | [7] |
| 16 | AA Intelligence Index (xhigh) | Gemini 4 Hydrogen | 54 | index pts | 2026-11 | corroborated | [55] |
| 17 | AA Intelligence Index | Gemini 4 Argon | 50 | index pts | 2026-11 | disputed (52.6 at launch) | [55][56] |
| 18 | AA Intelligence Index (max) | Claude Fable 5.2 | 65 | index pts | 2026-12 | confirmed (AA) | [28] |
| 19 | AA cost per task | Claude Fable 5.2 | 26.54 | USD/task | 2026-12 | confirmed (AA) | [9] |
| 20 | AA Intelligence Index (max) | GPT-6.3 Astra | 64 | index pts | 2026-12-11 | confirmed (AA) | [9][28] |
| 21 | AA cost per task (max) | GPT-6.3 Astra | 6.13 | USD/task | 2026-12-11 | confirmed (AA) | [9] |
| 22 | AA output tokens per task (max) | GPT-6.3 Astra | 45,000 | tokens/task | 2026-12-11 | estimate | [9] |
| 23 | AA Intelligence Index (max) | GPT-6.2 Astra | 62 | index pts | 2026-11-17 | corroborated | [4][41] |
| 24 | AA cost per task (max) | GPT-6.2 Astra | 4.00 | USD/task | 2026-11-18 | confirmed (AA) | [7] |
| 25 | AA Intelligence Index | GPT-6.2 Sol | 57 | index pts | 2026-11 | corroborated | [4][10] |
| 26 | AA cost per task | GPT-6.2 Sol | 1.01 | USD/task | 2026-11 | estimate | [8][11] |
| 27 | AA Intelligence Index | Claude Opus 5.5 | 59 | index pts | 2026-11 | corroborated | [4][10] |
| 28 | AA cost per task | Claude Opus 5.5 | 10.04 | USD/task | 2026-11 | estimate | [11] |
| 29 | AA Intelligence Index (max, current page) | Meta Muse Wonder | 44 | index pts | 2026-12 | disputed (52 on v4.3.2) | [61] |
| 30 | AA Intelligence Index | Kimi K3.1 Pro | 46 | index pts | 2026-11/12 | estimate | [65] |
| 31 | AA Intelligence Index (max) | DeepSeek V4.1 Flash | 40 | index pts | 2026-12 | disputed (39-40) | [67] |
| 32 | Arena text score | Gemini 4 Neon (High) | 1518 | Elo | 2026-11-18 | corroborated | [17][18] |
| 33 | Arena text score | Gemini 4 Neon | 1512 | Elo | 2026-11-22 | estimate | [17] |
| 34 | Arena text score | Gemini 4 Neon (xHigh) | 1511 | Elo | ~2026-12-16 | estimate | [17] |
| 35 | Arena text score | Gemini 4 Carbon (High) | 1526 | Elo | 2026-11-09 | estimate | [31] |
| 36 | Arena text score | Gemini 4 Carbon | 1527 | Elo | 2026-12-06 | estimate | [19] |
| 37 | Arena text score | GPT-6.3 Astra (Max) | 1549 | Elo | ~2026-12-16 | corroborated | [17][20] |
| 38 | Arena text score | Claude Opus 5.5 | 1507 | Elo | 2026-12-06 | estimate | [19] |
| 39 | Arena WebDev score | GPT-6.3 Astra | 1951 | Elo | 2026-12-13 | corroborated | [21][22] |
| 40 | Arena WebDev score | Claude Opus 5.5 | 1818 | Elo | 2026-12-13 | estimate | [21] |
| 41 | Arena Expert score | Gemini 4 Neon | 1551 | Elo | 2026-12-16 | estimate | [17][19] |
| 42 | Arena Expert score | Gemini 4 Carbon | 1558 | Elo | 2026-12-16 | estimate | [19] |
| 43 | Arena Multi-turn score | GPT-6.3 Astra | 1564 | Elo | 2026-12-15 | estimate | [19] |
| 44 | Vals Index | Gemini 4 Neon | 70.87 | % | 2026-11-18 | confirmed (Vals snapshot) | [26] |
| 45 | Vals Index | Gemini 4 Neon | 69.76 | % | 2026-12-15 | confirmed (Vals snapshot) | [26] |
| 46 | Vals cost per test | Gemini 4 Neon | 7.36 | USD/test | 2026-12-15 | confirmed (Vals snapshot) | [26] |
| 47 | Vals Index | GPT-6.3 Astra | 71.74 | % | 2026-12-15 | confirmed (Vals snapshot) | [26] |
| 48 | Vals cost per test | GPT-6.3 Astra | 19.70 | USD/test | 2026-12-15 | confirmed (Vals snapshot) | [26] |
| 49 | Vals Index | Claude Fable 5.2 | 70.35 | % | 2026-12-15 | confirmed (Vals snapshot) | [26] |
| 50 | Vals cost per test | Claude Fable 5.2 | 17.93 | USD/test | 2026-12-15 | confirmed (Vals snapshot) | [26] |
| 51 | Vals Index | Claude Fable 5.2 | 71.31 | % | 2026-11-18 | confirmed (Vals snapshot) | [26] |
| 52 | Vals Index | Gemini 4 Carbon | 69.27 | % | 2026-11 | confirmed (Vals) | [32] |
| 53 | Vals cost per test vs Opus 5.5 | Gemini 4 Neon / Opus 5.5 | 7.40 / 24.77 | USD/test | 2026-11 | estimate | [11] |
| 54 | Vals CUA-Bench | Gemini 4 Neon | 27.50 | % | 2026-11/12 | confirmed (Vals) | [11] |
| 55 | Vals CUA-Bench | Claude Opus 5.5 | 43.59 | % | 2026-11/12 | confirmed (Vals) | [11] |
| 56 | Vals CUA-Bench | GPT-6.2 Sol | 25.00 | % | 2026-11/12 | confirmed (Vals) | [11] |
| 57 | Vals CUA-Bench avg cost | Gemini 4 Neon | 91.39 | USD | 2026-11/12 | confirmed (Vals) | [11] |
| 58 | Epoch ECI | Gemini 4 Neon | 171.58 | ECI | 2026-12-06 | estimate (FourWeekMBA citing Epoch) | [24] |
| 59 | Epoch ECI | Gemini 4 Neon | 170 | ECI | 2026-12-16 | confirmed (Epoch page) | [25] |
| 60 | Epoch ECI | GPT-6.3 Astra | 175 | ECI | 2026-12-16 | confirmed (Epoch) | [25] |
| 61 | Epoch ECI | Claude Fable 5.2 | 172 | ECI | 2026-12-16 | confirmed (Epoch) | [25] |
| 62 | Epoch ECI | GPT-6.2 Astra | 171 | ECI | 2026-12-16 | confirmed (Epoch) | [25] |
| 63 | Epoch ECI | Gemini 4 Argon | 166 | ECI | 2026-10-23 | confirmed (Epoch) | [23] |
| 64 | Epoch ECI | Claude Opus 5.5 | 167 | ECI | 2026-10 | confirmed (Epoch) | [23] |
| 65 | METR 50% time horizon | GPT-6 Astra | 40 | hours | 2026-11-20 | confirmed (METR) | [33] |
| 66 | METR 50% time horizon | Claude Opus 5.5 | 39 | hours | 2026-11-20 | confirmed (METR) | [33] |
| 67 | METR doubling time | Frontier trend | 3.61 | months | 2026-11-20 | confirmed (METR) | [33][34] |
| 68 | Terminal-Bench 4.1 (Google-reported) | Gemini 4 Neon | 65.2 | % | 2026-11-18 | vendor_claim | [10] |
| 69 | Terminal-Bench 4.1 (OpenAI-reported) | Gemini 4 Neon | 61.2 | % | 2026-12-11 | vendor_claim (competitor-run) | [29] |
| 70 | Terminal-Bench 4.1 (OpenAI-reported) | GPT-6.3 Astra | 67.3 | % | 2026-12-11 | vendor_claim | [29] |
| 71 | Terminal-Bench 4.1 (AA run) | GPT-6.3 Astra | 66.2 | % | 2026-12 | confirmed (AA) | [29] |
| 72 | Terminal-Bench 4.1 (Google-reported) | Claude Opus 5.5 | 65.8 | % | 2026-11-18 | vendor_claim | [10] |
| 73 | Terminal-Bench-Science 0.1 (Google) | Gemini 4 Neon | 70.5 | % | 2026-11-18 | vendor_claim | [10] |
| 74 | Terminal-Bench-Science 0.1 (Vals run) | Gemini 4 Neon | 62.86 | % | 2026-11/12 | estimate | [10] |
| 75 | SEC-bench Pro (Google) | Gemini 4 Neon | 90.5 | % | 2026-11-18 | vendor_claim | [5] |
| 76 | AutomationBench (Google) | Gemini 4 Neon | 56.3 | % | 2026-11-18 | vendor_claim | [5] |
| 77 | ARC-AGI-3 (Standard harness snapshot) | Claude Fable 5.2 (XHigh) | 81.2 | % | 2026-12 | disputed | [35] |
| 78 | ARC-AGI-3 (Standard harness snapshot) | Gemini 4 Carbon (Low) | 65.1 | % | 2026-12 | disputed | [35] |
| 79 | API price in/out | GPT-6.3 Astra (<272K) | 8 / 40 | USD/1M tok | 2026-12-11 | corroborated | [37][9] |
| 80 | API price in/out | GPT-6.3 Astra (>272K) | 16 / 60 | USD/1M tok | 2026-12-11 | confirmed (AA) | [9] |
| 81 | API price in/out | GPT-6.2 Sol | 2 / 10 | USD/1M tok | 2026-11-17 | corroborated | [41][42] |
| 82 | API price in/out | Claude Fable 5.2 | 8 / 40 | USD/1M tok | 2026-11-09 | confirmed (Anthropic pricing page) | [12b] |
| 83 | API price in/out | Claude Opus 5.5 | 4 / 20 | USD/1M tok | 2026-09-22 | confirmed | [45][46] |
| 84 | API price in/out | Claude Sonnet 5.5 | 2 / 10 | USD/1M tok | 2026-09-28 | corroborated | [47] |
| 85 | API price in/out | Claude Haiku 5.5 | 0.10 / 0.50 | USD/1M tok | 2026-10-07 | corroborated | [48][49] |
| 86 | API price in/out | Gemini 4 Hydrogen | 1.50 / 7.50 | USD/1M tok | 2026-11-12 | corroborated | [54] |
| 87 | API price in/out (from 2026-12-01) | Gemini 4 Carbon / Argon | 4 / 20 | USD/1M tok | 2026-12-01 | corroborated | [13][14] |
| 88 | API price in/out (introductory) | Gemini 4 Carbon / Argon | 2 / 10 | USD/1M tok | 2026-11 | corroborated | [13][15] |
| 89 | API price in/out | Meta Muse Wonder | 4 / 20 | USD/1M tok | 2026-10-12 | corroborated | [60][61] |
| 90 | API price in/out | Kimi K3.1 Pro | 2 / 10 | USD/1M tok | 2026-10-23 | corroborated | [66] |
| 91 | API price in/out | xAI Grok 4.7 (<200K) | 2 / 6 | USD/1M tok | 2026-09-21 | estimate | [63] |
| 92 | Arena Agent Arena median cost per hour-long task | Gemini 4 Carbon / Opus 5.5 / GPT-6 Astra | 10.51 / 21.13 / 31.08 | USD/task | ~2026-11 | confirmed (Arena X post) | [71] |
| 93 | OpenRouter open-weight token share | All open-weight models | 78 | % of tokens | week of 2026-11-23 | estimate | [68] |

---

## Competitive Release Timeline (Sep-Dec 2026)

| Date | Lab | Release | Notes / price per 1M (in/out) |
|---|---|---|---|
| 2026-09-03/04 | OpenAI | GPT-6 Astra | Limited preview Sep 3; GA Sep 4 per Wikipedia [44] |
| ~2026-09-10/14 | DeepSeek | V4.1 Flash | Replaces V4-Pro as flagship [67] |
| 2026-09-21 | xAI | Grok 4.7 | $2/$6; still latest as of Dec [63] |
| 2026-09-22 | Anthropic | Claude Opus 5.5 | $4/$20; 1M ctx [45][46] |
| 2026-09-22 | OpenAI | GPT-6 Sol, Luna (API) | [44] |
| 2026-09-28 | Anthropic | Claude Sonnet 5.5 | $2/$10 [47] |
| 2026-09-30 | Google | Gemini 4 Argon (Fairwind cyber-defender preview) | [51][52] |
| 2026-10-07 | Anthropic | Claude Haiku 5.5 | $0.10/$0.50 [48] |
| 2026-10-12 | Meta | Muse Wonder / Wonder Full | $4/$20 (Wonder) [60] |
| 2026-10-23 | Moonshot | Kimi K3.1 Pro | $2/$10; weights ~Nov 4 [66] |
| 2026-10-26 | OpenAI | GPT-6.1 Terra (single source) | [44] |
| 2026-10-28 | Google | Gemini 4 Carbon announced (cyber defenders first) | AA #1 at 59 on 10-29 [15][30] |
| 2026-11-09 | Anthropic | Claude Fable 5.2 + Mythos 5.2 | $8/$40; AA #1 at 65 [12][50] |
| ~2026-11-10 | Google | Gemini 4 Carbon GA | $2/$10 introductory [15][53] |
| 2026-11-12 | Google | Gemini 4 Hydrogen | $1.50/$7.50 [54] |
| 2026-11-17 | OpenAI | GPT-6.2 Astra + GPT-6.2 Sol | $8/$40; $2/$10 [41][42] |
| **2026-11-18** | **Google** | **Gemini 4 Neon** | **$3/$15; AA 61, #3** [1][7] |
| 2026-11-20 | METR | Q4 2026 time-horizon update | No Gemini model tested [33] |
| 2026-12-01 | Google | Carbon/Argon API prices double to $4/$20 | Neon unchanged [13][14] |
| ~2026-12-03/05 | Google | Neon in Search AI Mode (Pro/Ultra, global) | [58][59] |
| 2026-12-11 | OpenAI | GPT-6.3 Astra | $8/$40 (<272K); AA 64 #2; Arena text #1 [9][37] |
| 2026-12-15 | Google | Argon API requests redirected to Carbon (per secondary reporting of deprecation page) | [13] |
| 2026-12-16 | Epoch AI | GPT-6.3 Astra ECI 175, #1 | [25] |

---

## Pre-release vs Post-release Observations

| Leaderboard | Early Nov (pre-Neon) | Late Nov (post-Neon) | Mid-Dec (post-GPT-6.3 Astra) |
|---|---|---|---|
| AA Intelligence Index #1 | Carbon 59 (Oct 29) -> Fable 5.2 65 (from Nov 9) | Fable 5.2 65; GPT-6.2 Astra 62; **Neon 61 (#3)** | Fable 5.2 65; **GPT-6.3 Astra 64**; Neon ~4th by distinct model |
| Arena text | Carbon 1526, Argon 1522, Muse Wonder 1511 | Carbon, Argon, **Neon 1518** (Google top 3) | **GPT-6.3 Astra 1549**; Argon 1523; Muse 1513; Neon 1511 (#5) |
| Arena WebDev | n/a | Opus 5.5 near top | **GPT-6.3 Astra 1951** vs Opus 5.5 1818 |
| Vals Index | Carbon 69.27% (#4) | Fable 71.31%, **Neon 70.87% (#2)**, Sonnet 5.5 70.85% | **GPT-6.3 Astra 71.74%**, Fable 70.35%, Neon 69.76% (#3) |
| Epoch ECI | Fable 5.2 173.4, Carbon 169.8 (Nov 12) | **Neon 171.58 #2** (Dec 6 data) | **GPT-6.3 Astra 175**, Fable 172, GPT-6.2 Astra 171, Neon 170 |
| METR | GPT-6 Astra 40 h, Opus 5.5 39 h (Nov 20) | No Gemini measured | No update found |

Interpretation [inference]: Neon gave Google a strong #2-3 position on cost-adjusted composites for about three weeks. GPT-6.3 Astra pushed Neon down roughly one place on every composite index and took Arena text #1 from Google. Google retains the lead on price at the mid-tier and on the Arena Expert board.

---

## Contradictions

1. **Neon pricing structure:** The scouting lead said Neon was "$3/$15 promotional, then $4/$20". Most sources say $3/$15 is flat, and that the $2/$10 to $4/$20 change on 2026-12-01 applied to Carbon and Argon [12][13][14]. One aggregator says Neon pricing "changes on December 1" [3].
2. **Neon AA score:** 61 (AA launch article and Google's blog) vs 62 (AA model page, xhigh) vs 61.5 (trackers) [7][8].
3. **Neon Terminal-Bench 4.1:** 65.2% (Google) vs 61.2% (OpenAI's launch table) [10][29].
4. **Neon ECI:** 171.58 and #2 (FourWeekMBA, Dec 6 data) vs 170 (Epoch's GPT-6.3 Astra page). AGI Hunt claimed Neon "leads at ~172" [24][25].
5. **AA Coding Agent Index leader:** Neon (OrcaRouter) vs Copilot Fusion (BenchLM) vs Claude Code + Opus 5.5 on v2.0 (CellCog) [36].
6. **ARC-AGI-3:** About 99.9% (GPT-6 Astra) on some boards vs 81.2% (Fable 5.2) under the Standard harness. These are different scoring scales [35].
7. **Gemini 4 Argon AA score:** 52.6 at launch vs 50 later. Opus 5.5 is likewise 57.6 at launch vs 59 later, reflecting index re-versioning [56].
8. **Muse Wonder AA score:** 44 (current AA page) vs 52 (v4.3.2 launch coverage) vs 43 (v5 blog) [61].
9. **Release dates:** GPT-6.2 (Nov 17 vs Nov 18), GPT-6 Astra (Sep 3 vs 4), Hydrogen (Nov 12 vs 13), Neon in AI Mode (Dec 3/4/5) [41][44][54][58].
10. **Google's "Neon replaces Argon" framing:** sourced to 9to5Google, with no explicit Google statement found [57].

---

## Limitations

- artificialanalysis.ai and most primary sites could not be fetched directly because of the session network proxy. AA, Arena, Vals and Epoch numbers come from search-result extracts of their pages or X posts, or from aggregators (benchleader, benchlm, FourWeekMBA, OrcaRouter) that may lag or mis-transcribe.
- Leaderboard indices were re-versioned during the period (AA v4.3.2 -> v5.0.x; Vals v2.1 -> v2.3; AA Coding Agent Index v1.x -> v2.0). Cross-date comparisons are therefore approximate.
- Arena Elo scores move as votes accrue. The snapshot scores here are point-in-time and come from third-party mirrors, not arena.ai directly.
- No independent METR or official ARC Prize measurement exists for Neon, and no SWE-bench Verified or SWE-bench Pro score for Neon was found.
- Vendor benchmark tables (Google, OpenAI) use their own harnesses and comparators. They are cross-checked where possible but not reproduced.
- OpenRouter usage share captures only developer and aggregator traffic, not first-party API or consumer usage.

---

## Unresolved Questions

1. What is Neon's official SWE-bench Verified / SWE-bench Pro score, and has Scale or SWE-bench independently measured it?
2. What is Neon's position on the official arcprize.org ARC-AGI-2/3 leaderboards?
3. Will METR evaluate any Gemini 4 model, and what time horizon would Neon or Carbon achieve?
4. What are Neon's exact Arena Vision and WebDev ranks and scores?
5. Is Neon's AA score 61 or 62 at xhigh on the current index version?
6. Which ECI figure is current for Neon (170 vs 171.58)?
7. What share of Gemini API or OpenRouter token volume does Neon hold? No figure was found.
8. Did Google formally confirm the Argon deprecation and the redirect to Carbon on 2026-12-15 (the claim is sourced to secondary reporting)?
9. What is the exact wording and benchmark scope of Google's "50-80% lower cost per task" claim in the official blog post?
10. What are the cached-input price and long-context tiering for Neon (one source says $0.15 cached)?
11. What did Sam Altman say GPT-6.3 Astra "is not" (Fortune headline truncated in search)?
12. Are Grok 4.8 or Grok 5 imminent, and would they enter the frontier tier?

---

## Sources

1. "Gemini 4 Neon - Gemini API" (model doc) — Google AI Studio — 2026-11 — https://aistudio.google.com/docs/models/gemini-4-neon
2. "Developer's guide to Gemini 4 Neon" — Google Cloud — 2026-11 — https://docs.cloud.google.com/gemini-enterprise-agent-platform/models/guides/gemini-4-neon
3. "Introducing Gemini 4 Neon" — Google (blog.google) — 2026-11-18 — https://blog.google/innovation-and-ai/models-and-research/gemini-models/introducing-gemini-4-neon/
4. "AA Intelligence Index v5 (Dec 2026): Claude Fable 5.2 leads" — BenchLeader (aggregator) — 2026-12 — https://www.benchleader.com/benchmarks/aa_intelligence_index_v5
5. "Gemini 4 Neon: Features, Benchmarks, Pricing, and Access" — DataCamp — 2026-11 — https://www.datacamp.com/blog/gemini-4-neon
6. "Google AI on X: Meet Gemini 4 Neon" — Google AI (X) — 2026-11-18 — https://x.com/GoogleAI/status/2123168242797809944
7. "Google continues to accelerate its release cadence with Gemini 4 Neon" — Artificial Analysis (article and X posts) — 2026-11-18 — https://artificialanalysis.ai/articles/gemini-4-neon-intelligence-gain ; https://x.com/ArtificialAnlys/status/2123170645777526962 ; https://x.com/ArtificialAnlys/status/2123170658129768801
8. "Gemini 4 Neon Models - Intelligence, Performance & Price Comparison" — Artificial Analysis — 2026-12 — https://artificialanalysis.ai/models/gemini-4-neon (plus IA Compa summary https://iacompa.com/news/google-gemini-4-neon)
9. "OpenAI's GPT-6.3 Astra is 1 point behind Claude Fable 5.2 at ~4x lower Cost per Task" — Artificial Analysis (article and X posts) — 2026-12-11/12 — https://artificialanalysis.ai/articles/gpt-6-3-astra-new-number-two-intelligence ; https://x.com/ArtificialAnlys/status/2131467794000789525 ; https://x.com/ArtificialAnlys/status/2131467789378683090
10. "Gemini 4 Neon: benchmarks vs Opus 5.5 and GPT-6.2 Sol" — Nowrap / Emergent / Wokey (secondary summaries of Google's table) — 2026-11 — https://nowrap.ai/news/google-gemini-4-neon ; https://emergent.sh/learn/gemini-4-neon-benchmarks ; https://wokey.ai/models/gemini-4-neon
11. "Gemini 4 Neon Edges Opus 5.5 on Two Indexes at Lower Cost" — BERI — 2026-11 — https://www.beri.net/article/gemini-4-neon-ga-3-15-pricing-1m-context-thinking-levels-vs-opus-5-5-gpt-6-2-sol-artificial-analysis-vals-cost-per-task ; and "Vals AI's CUA-Bench Reveals Claude Opus 5.5 Tops Rivals at Just 43.59%" — AlphaSignal — https://alphasignal.ai/news/vals-ai-s-cua-bench-reveals-claude-opus-5-5-tops-rivals-at-just-43-59
12. "Gemini 4 Neon API pricing: $3/$15 per 1M tokens, 25% below Carbon from Dec 1" — DataStudios — 2026-11/12 — https://www.datastudios.org/post/google-gemini-4-neon-launch-api-pricing-3-input-15-output
12b. "Pricing - Claude Platform Docs" — Anthropic — 2026-12 — https://platform.claude.com/docs/en/about-claude/pricing
13. "Google Gemini API Price Increase Tuesday Puts Gemini 4 Argon at Carbon's $4/$20; Neon Costs 25% Less" — Tech Times — 2026-11-30 — https://www.techtimes.com/articles/331799/20261130/google-gemini-api-price-increase-tuesday-puts-gemini-4-argon-carbons-4-20-neon-costs-25-less.htm
14. "Google doubles Gemini 4 Carbon and Argon API prices as launch discounts end" — The Next Web — 2026-11/12 — https://thenextweb.com/news/gemini-api-prices-double-carbon-argon-flash ; TechRepublic — https://www.techrepublic.com/article/news-gemini-4-carbon-argon-api-prices/
15. "Gemini 4 Carbon: our next frontier model" — Google — 2026-10-28 — https://blog.google/innovation-and-ai/models-and-research/gemini-models/introducing-gemini-4-carbon/
16. "OpenAI announces GPT-6.3 Astra after lukewarm reception to its previous model" — CNBC — 2026-12-11 — https://www.cnbc.com/2026/12/11/openai-announces-gpt-6point3-astra-its-latest-ai-model.html
17. Arena Text leaderboard (via search extracts) and "An In-Depth Hands-On Test of Gemini 4 Neon" — arena.ai / liaocaoxuezhe — 2026-11/12 — https://arena.ai/leaderboard/chat/text ; https://www.liaocaoxuezhe.com/article/gemini-4-neon-hands-on/en/
18. "Google Gemini 4 Dominates Top 3 Spots" — 36Kr — 2026-11 — https://eu.36kr.com/en/p/4084426587793792 ; AGI Hunt — https://agihunt.info/en/p/1a1f09f9747b831674717f32ebd
19. "LMArena leaderboard (December 2026)", "LMArena Expert leaderboard", "LMArena Multi-turn leaderboard" — BenchLeader — 2026-12 — https://www.benchleader.com/benchmarks/lmarena_text ; https://www.benchleader.com/benchmarks/lmarena_text_expert ; https://www.benchleader.com/benchmarks/lmarena_text_multiturn
20. "OpenAI's GPT-6.3 Astra Tops Arena's Text Leaderboard at $0.18 per Task" — AlphaSignal — 2026-12 — https://alphasignal.ai/news/openai-s-gpt-6-3-astra-tops-arena-s-text-leaderboard-at-0-18-per-task
21. "GPT-6.3 Astra Leads Arena WebDev by 133" — FourWeekMBA — 2026-12-13 — https://fourweekmba.com/ai-gpt-6-3-astra-leads-arena-webdev-by-133-bettors-flip-to-86/
22. "OpenAI's GPT-6.3 Astra takes first place on Arena's Code Arena: WebDev leaderboard" / "tops Arena 3D leaderboard" — Crypto Briefing — 2026-12 — https://cryptobriefing.com/openai-gpt-6-3-astra-tops-code-arena-webdev/ ; https://cryptobriefing.com/openai-gpt-6-3-astra-tops-arena-3d/ ; Arena Agent board https://arena.ai/leaderboard/agent/work
23. "Gemini 4 Argon scores 165 on the ECI" — Epoch AI (X) — 2026-10 — https://x.com/EpochAIResearch/status/2110693857742717372 ; "The Epoch Brief - October 23, 2026" — https://epochai.substack.com/p/the-epoch-brief-october-23-2026
24. "Gemini 4 Neon Ranks Second on Epoch's Capabilities Index" — FourWeekMBA — 2026-12 — https://fourweekmba.com/ai-gemini-4-neon-ranks-second-on-epochs-capabilities-index/
24b. "Epoch Capabilities Index leaderboard (Nov 2026)" — BenchLeader — 2026-11-12 — https://www.benchleader.com/benchmarks/epoch_eci
25. "GPT-6.3 Astra" (model page) and "AI benchmarks & capabilities" — Epoch AI — 2026-12-16 — https://epoch.ai/models/gpt-6-3-astra ; https://epoch.ai/benchmarks
26. "Vals Index Leaderboard & Scores — December 2026" — BenchLM / Vals — 2026-12-15 — https://benchlm.ai/benchmarks/valsindex ; https://www.vals.ai/benchmarks/vals_index ; "Vals Index v2.2 Leaderboard (Nov 2026)" — https://llmlearner.com/rankings/vals-index-v2-2
27. "Gemini Neon pricing and benchmarks" — Requesty — 2026-11 — https://www.requesty.ai/blog/gemini-neon-pricing-benchmarks
28. "LLM Leaderboard" / "AA Intelligence Index leaderboard: Claude Fable 5.2 leads 45 models" — Artificial Analysis / ModelCap — 2026-12 — https://artificialanalysis.ai/leaderboards/models ; https://modelcap.ai/benchmarks/aa-intelligence-index ; https://artificialanalysis.ai/models/gpt-6-3-astra
29. "Introducing GPT-6.3 Astra" — OpenAI — 2026-12-11 — https://openai.com/index/introducing-gpt-6-3-astra/ ; "GPT-6.3 Astra Benchmarks" — EachLabs — https://www.eachlabs.ai/blog/gpt-6-3-astra-benchmarks
30. "Gemini 4 Carbon Ranks No. 1 on Artificial Analysis Index, Ahead of Claude Opus 5.5" — Trending Topics — 2026-10-29 — https://www.trendingtopics.eu/gemini-4-carbon-dethrones-claude-opus-5-5/ ; "Google Gemini 4 Carbon Tops Intelligence Index" — DeepLearning.AI The Batch — https://www.deeplearning.ai/the-batch/gemini-leads-the-pack-again
31. "LMArena Text Leaderboard (November 2026)" — AlphaMoat / llmbenchmark.ai / freakyjolly — 2026-11 — https://www.alphamoat.ai/en/ranking/lmarena-text ; https://llmbenchmark.ai/benchmarks/lmarena-text ; https://freakyjolly.com/best-ai-model-leaderboard-november-2026/
32. "Gemini 4 Carbon Benchmarks, Cost and Capabilities" — Vals AI — 2026-11 — https://www.vals.ai/models/google_gemini-4-carbon
33. "AI R&D-relevant model capabilities are improving rapidly and are getting harder to measure" (Q4 2026 capability update) — METR — 2026-11-20 — https://metr.org/blog/2026-11-20-q4-2026-capability-update/
34. "METR clocks frontier AI at 40-hour tasks" — TopFive.ai — 2026-11-21 — https://topfive.ai/2026/11/21/metr-time-horizon-40-hours-gpt-6-astra-opus-5-5/
35. "ARC-AGI-3 Leaderboard (Dec 2026)" — DataLearner / BenchLM / BenchLeader — 2026-11/12 — https://www.datalearner.com/en/benchmarks/arc-agi-3 ; https://benchlm.ai/benchmarks/arcagi3 ; https://www.benchleader.com/benchmarks/arc_agi_3
36. "Gemini 4 Neon Tops the Coding Agent Index at 58.64" — OrcaRouter — 2026-11/12 — https://www.orcarouter.ai/blog/gemini-4-neon-coding-agent-index ; BenchLM https://benchlm.ai/benchmarks/aacodingagents ; CellCog https://cellcog.ai/blog/artificial-analysis-coding-agent-index/
37. "OpenAI launches GPT-6.3 Astra with native audio-video perception and 24-hour Persistent mode" — VentureBeat — 2026-12-11 — https://venturebeat.com/technology/openai-launches-gpt-6-3-astra-with-native-audio-video-perception-and-24-hour-persistent-mode
38. "OpenAI Launches GPT-6.3 Astra as New ChatGPT Flagship" — MacRumors — 2026-12-11 — https://www.macrumors.com/2026/12/11/openai-gpt-6-3-astra/
39. "OpenAI launches new flagship model GPT-6.3 Astra" — Fortune — 2026-12-11 — https://fortune.com/2026/12/11/openai-launches-new-frontier-model-gpt-6-3-ceo-sam-altman-says-it-is-not/
40. "OpenAI launches GPT-6.3 Astra following criticisms of prior AI model" — Yahoo Finance — 2026-12-11 — https://finance.yahoo.com/technology/article/openai-launches-gpt-63-astra-following-criticisms-of-prior-ai-model-212237182.html
41. "OpenAI's GPT-6.2 Astra cuts prices 20%, but early testers push back" — The Next Web — 2026-11-17 — https://thenextweb.com/news/gpt-6-2-astra-sol-openai-launch-price-epoch-testers
42. "GPT-6.2 Astra & Sol: Pricing, Benchmarks, and What Changed" — Lindy — 2026-11 — https://www.lindy.ai/blog/gpt-6-2-astra ; NYU Shanghai RITS — https://rits.shanghai.nyu.edu/ai/gpt-6-2-astra-cuts-cost-per-task-and-testers-push-back/
43. (reserved)
44. "GPT-6" — Wikipedia — 2026-12 — https://en.wikipedia.org/wiki/GPT-6 ; Evolink "GPT-6 Release Dates" — https://evolink.ai/blog/gpt-6-release-date
45. "Claude Opus 5.5" — Anthropic — 2026-09-22 — https://www.anthropic.com/claude/opus
46. "Claude Opus 5.5: Pricing, Benchmarks, Context Window, API" — Morph — 2026 — https://www.morphllm.com/opus-5-5
47. "Claude Sonnet 5.5: Released Sept 28, Price, Benchmarks" — CellCog — 2026-09/10 — https://cellcog.ai/blog/claude-sonnet-5-5-release-date/
48. "Claude Haiku 5.5" — Anthropic — 2026-10-07 — https://anthropic.com/claude-haiku-5-5
49. "Anthropic launches Haiku 5.5, cheapest fastest Claude model" — Decrypt — 2026-10-07 — https://decrypt.co/380351/anthropic-launches-haiku-5-5-cheapest-fastest-claude-model
50. "Claude Mythos" — Wikipedia — 2026-12 — https://en.wikipedia.org/wiki/Claude_Mythos ; DataStudios Fable 5.2 — https://www.datastudios.org/post/anthropic-claude-fable-5-2-mythos-5-2-launch-pricing-plans
51. "Gemini 4 Argon: our next era of frontier intelligence" — Google — 2026-09-30 — https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-4-argon/
52. "Google Launches Gemini 4 Argon With Guardrail-Free Access for Vetted Defenders" — SecurityWeek — 2026-09-30 — https://www.securityweek.com/google-launches-gemini-4-argon-with-guardrail-free-access-for-vetted-defenders/
53. "Gemini 4 Carbon Released: Price, Access and Benchmarks" — CellCog — 2026-11 — https://cellcog.ai/blog/gemini-4-carbon/
54. "Introducing Gemini 4 Hydrogen for Agentic Workflows" — Google — 2026-11-12 — https://blog.google/innovation-and-ai/models-and-research/gemini-models/introducing-gemini-4-hydrogen/
55. "Gemini 4 Hydrogen Models" — Artificial Analysis — 2026-11 — https://artificialanalysis.ai/models/gemini-4-hydrogen ; Eden AI — https://www.edenai.co/post/gemini-4-hydrogen-benchmarks-pricing-migration
56. "Gemini 4 Argon: Pricing and Benchmarks" — NeuralTrust — 2026 — https://neuraltrust.ai/blog/gemini-4-argon
57. "Google launches Gemini 4 Neon with Carbon quality at Flash speeds, live for AI Pro" — 9to5Google — 2026-11-18 — https://9to5google.com/2026/11/18/gemini-4-neon-announcement/ ; Notebookcheck — https://www.notebookcheck.net/Gemini-4-Neon-replaces-Argon-for-Google-AI-Pro-subscribers.1454281.0.html
58. "Google Brings Gemini 4 Neon to Search AI Mode for AI Pro and Ultra Subscribers" — Android Headlines — 2026-12 — https://www.androidheadlines.com/2026/12/gemini-4-neon-google-search-ai-mode-subscribers.html
59. "Google adds Gemini 4 Neon to Search AI Mode for paid tiers" — AI Weekly — 2026-12 — https://aiweekly.co/alerts/google-opens-gemini-4-neon-in-search-ai-mode-to-ai-pro-and-ultra-subscribers
60. "Introducing Muse Wonder and Muse Wonder Full" — Meta — 2026-10-12 — https://about.fb.com/news/2026/10/introducing-muse-wonder-models/ ; TechCrunch — https://techcrunch.com/2026/10/12/meta-releases-its-first-frontier-model-muse-wonder/ ; CNBC — https://www.cnbc.com/2026/10/12/meta-muse-wonder-ai-model-agent.html
61. "Muse Wonder Models" — Artificial Analysis — 2026-12 — https://artificialanalysis.ai/models/muse-wonder ; AI Bacon — https://aibacon.net/posts/meta-muse-wonder-frontier-launch-4-20-mtok-wonder-full-subscription-only-aa-index-56-opus-5-5-58-swe-marathon-57-5.html
62. (see 17/19 for Muse Wonder Arena scores)
63. "Grok 4.8 Remains Unreleased" — Gate / OrcaRouter — 2026-12 — https://www.gate.com/news/detail/grok-48-remains-unreleased-xais-rl-training-extends-past-59-day-gap-25741399 ; https://www.orcarouter.ai/blog/grok-4-8-vs-grok-4-7
64. "Grok 5" — Grokipedia — 2026-12 — https://grokipedia.com/page/Grok_5
65. "Kimi K3 Models" — Artificial Analysis — 2026 — https://artificialanalysis.ai/models/kimi-k3 ; Atomic Agent — https://atomicagent.io/blog/qwen-4-max-vs-kimi-k3-1-pro/
66. "Kimi K3.1 (K3.1 Pro): Benchmarks, API Pricing, Open Weights" — Morph / UsagePricing — 2026-10/11 — https://www.morphllm.com/kimi-k3-1 ; https://www.usagepricing.com/blueprint/activity/moonshot-ai-2026-10-24-kimi-k3-1-pro-launch
67. "DeepSeek launches V4.1-Flash and retires V4-Pro" — The Next Web — 2026-09 — https://thenextweb.com/news/deepseek-v4-1-flash-launch-v4-pro-retired-price-cut ; AA — https://artificialanalysis.ai/models/releases/deepseek-v4-1-flash
68. "Open-weight models are now dominating OpenRouter" — The Register — 2026-12-09 — https://www.theregister.com/ai-and-ml/2026/12/09/open-weight-models-are-now-dominating-openrouter/5315656
69. "LLM Rankings" — OpenRouter — 2026-12-15 — https://openrouter.ai/rankings ; FourWeekMBA — https://fourweekmba.com/ai-deepseek-takes-66-of-openrouter-top-10-tokens-up-from-56/
70. "Google Gemini 3.5 Pro Cancellation Rumors Explained" — Geeky Gadgets — 2026-08 — https://www.geeky-gadgets.com/google-gemini-3-5-pro-canceled-rumors/ ; NPowerUser — https://nokiapoweruser.com/google-shelves-gemini-3-5-pro-pivot-gemini-4/
71. "Arena.ai on X: Agent Arena long-horizon task costs" — Arena — ~2026-11 — https://x.com/arena/status/2118037914512990506

---

## Independent Verification

*Adversarial fact-check, 2026-12-17. **Main limitation:** the WebSearch budget shared across this workflow was used up after **one** fresh query from this checker ("Gemini 4 Neon pricing $3 $15 per million tokens") [IV1]. Every later query was refused. To get some independent cross-checks, this pass also used the fresh-search **Independent Verification** sections already appended to sibling dossiers 01 and 02 on the same day [IV2][IV3]. Those were separate searches by other checkers, covering the AA launch article and model pages, Neon pricing aggregators, the AI Mode rollout, Argon deprecation and ARC Prize. Evidence that exists only in other researchers' (unverified) sibling dossiers is used only to flag **conflicts**, never to verify. "Unverified" below means "not independently re-checked". It does not mean "wrong". Re-run the check when the search budget refills.*

### Verdict counts (30 findings)
| Verdict | Count | IDs |
|---|---|---|
| Verified | 0 | none |
| Partially verified / corrected | 10 | CMP-01, 02, 03, 04, 06, 08, 16, 18, 23, 24 |
| Unverified | 20 | CMP-05, 07, 09, 10, 11, 12, 13, 14, 15, 17, 19, 20, 21, 22, 25, 26, 27, 28, 29, 30 |
| Refuted | 0 | none |
| Reclassify | 0 formal (see classification notes below for CMP-13, CMP-17, CMP-18 quant row and CMP-01) | none |

### Corrections, qualifications and conflicts
- **CMP-02 (partially verified, with a material correction).** Fresh search: $3 input / $15 output per 1M tokens is consistent across many aggregators. Those sources also give cached input at $0.15/1M, thinking tokens billed at the output rate, and no free tier [IV1]. Google's own Vertex pricing page did not show a usable Neon row in snippets, so the price remains secondary-sourced [IV1][IV2]. **Correction:** "Neon is 25% cheaper than Carbon" is true **only from 2026-12-01**. From 2026-11-18 to 2026-11-30, Carbon and Argon were on their $2/$10 introductory price, so Neon's list price was about **50% above** Carbon's (one aggregator states exactly this "50% premium") [IV1]. Any claim that Neon undercut Carbon at launch is wrong at list price.
- **CMP-01 (partially verified; classification too strong).** The 1M context and the lack of a free tier are supported by aggregators [IV1]. The exact 1,048,576 / 65,536 figures are supported only by Google doc snippets reported in sibling 01 [IV2]. The model id, surfaces and positioning were not re-checked. "Confirmed" should read "confirmed (doc snippets) / corroborated".
- **CMP-03 (partially verified).** The fresh sibling search found the AA launch article: Neon (xhigh) 61, 1 point above Carbon (high, 60), 3rd behind GPT-6.2 Astra (max) and Claude Fable 5.2 (max). It also found AA model pages listing 62/60/55/44 [IV2][IV3]. **Nuance:** sibling 02's check found *another* AA page still listing xhigh at 61, so 61 vs 62 is a snapshot discrepancy, not a confirmed re-score [IV3]. The "61.5" tracker value was not re-checked.
- **CMP-04 (partially verified).** Fresh sibling search confirms that AA ranks Fable 5.2 (65) and GPT-6.2 Astra (62) above Neon, and that Google's "beats Opus 5.5 and GPT-6.2 Sol" framing relies on selected comparators [IV2]. The "16 of 19 rows" count was not verified. Sibling 02 reports "16 of 18–19" (sources differ).
- **CMP-06 (partially verified).** $6.44 (Neon xhigh), $7.76 (Carbon high), about 17% lower and about 21 minutes per task are confirmed via AA in the sibling fresh searches [IV2][IV3]. Not re-checked: $3.74 (high), GPT-6.2 Astra $4.00 and Carbon's about 36 minutes. Another source gives 23.4 minutes per task for Neon [IV3].
- **CMP-08 (partially verified).** The arithmetic is correct: 7.40/24.77 → -70.1%; 6.44/26.54 → -75.7%; 6.44/10.04 → -35.9%. Only the $6.44 input is independently verified. **Additional caveat:** sibling 02's fresh check also **did not find Google making a "50–80% lower cost per task" claim** [IV3]. The premise that this is Google's claim, not just the scouting lead's wording, is itself unverified. The only Google cost claim found in sibling work is "32% lower than Carbon".
- **CMP-16 (partially verified).** Harness dependence is supported. Sibling 02's fresh search found OfficeChai and The Decoder reporting that **Argon's 97.5% on ARC-AGI-3 used a non-standard "Provider Adapter Harness", against 49.8% on the standard harness** [IV3]. The CMP text lists "Argon at 97.5%" without this caveat, so the comparison is not like-for-like. No Neon ARC-AGI-3 score was found.
- **CMP-18 (partially verified; attribution nuance).** The figure of about 59 on the AA Coding Agent Index is supported. However, sibling 02's fresh search summarised the AA article as saying **Google's launch announcement** reported 59 [IV3]. Unless AA's own run is confirmed, quantitative row 12 should be vendor_claim/corroborated, not "confirmed (AA)".
- **CMP-23 (partially verified, nuance).** Argon API calls routing to Carbon from 2026-12-15 is confirmed by multiple secondary sources in the sibling fresh search [IV2]. **Nuance:** this applies only to the Gemini API / AI Studio. One report says Argon remains GA on Gemini Enterprise Agent Platform, with retirement no earlier than 2027-10-13 [IV2].
- **CMP-24 (partially verified, nuance).** Neon in Search AI Mode for AI Pro/Ultra around 3–4 Dec is confirmed by fresh sibling search [IV2]. **Nuance:** several outlets report that **Gemini 4 Carbon was opened to AI Pro in AI Mode at about the same time**. This weakens the idea that Neon is the main paid-tier upgrade in Search [IV2].
- **CMP-11 (unverified; conflicting evidence).** Sibling 02 reports Neon at about **1523 ±8** on Arena text over 2026-12-11 to 12-15, against this dossier's **1511 (#5)** for about 2026-12-16 [IV4]. Both come from aggregator mirrors. Treat Neon's current Arena text score and rank as **disputed**.
- **CMP-13 (unverified; classification too strong).** The Vals figures are sourced to aggregators (benchlm, llmlearner), not to vals.ai snippets, so they are "corroborated/estimate" rather than "confirmed". **Conflict:** sibling 02 gives Carbon's launch-time Vals score as 70.45% at $10.51/test, against 69.27% here. This is probably a different index version or snapshot [IV4].
- **CMP-17 (unverified; classification too strong).** CUA-Bench figures come from a single secondary article (alphasignal.ai). They should be "estimate", not "confirmed".
- **CMP-19 (unverified; conflicting evidence).** The statement that AutomationBench was "not independently reproduced" conflicts with sibling 02, which reports **Zapier's own run at 56.32% for Neon xhigh at $1.69/run** (via Nowrap/AgentsPulse) [IV4]. Neither is verified here.
- **CMP-26 (unverified; conflicting evidence).** "Neon not in top-10 token snapshots, and no share figure found" conflicts with sibling 04, which reports [IV5]:
  - Neon at about **#10 by OpenRouter daily tokens** (about 620B on 2026-12-09);
  - Neon as **#1 coding model by OpenRouter spend** in the week of 2026-11-23 (about 17%), falling to about 11.9% (#2 behind Opus 5.5) by 2026-12-07.
  The finding should not assert that no share figure exists.
- **CMP-07 (unverified; source attribution doubtful).** Sibling 02 could not reconcile the 283M output-token figure with AA's own figures and traced it to a secondary source (Emergent) [IV4]. Here it is attributed to AA's model page. Keep as "estimate" and attribute it to the secondary source.
- **CMP-09 (unverified).** "About 4th by distinct model" depends on GPT-6.2 Astra (62) still being listed and tying or exceeding Neon (61–62). Sibling 02's check flags the current rank as unresolved [IV3].
- **CMP-25 (unverified; arithmetic).** "Best open-weight models trail Neon by about 15–19 AA points": Kimi K3.1 Pro (46) against Neon at 61–62 gives **15–16**. DeepSeek V4.1 Flash (39–40) gives 21–23. The "19" upper bound does not follow from the figures given.
- Other findings (CMP-05, 10, 12, 14, 15, 20, 21, 22, 27, 28, 29, 30) were **not re-checked**. Sibling dossiers repeat several of them (GPT-6.2 on 17 Nov via ForkLog; 3.5 Pro "cancellation" as a single SemiAnalysis report; Epoch ECI 175/172/171/170; Arena Expert 1558/1551). Sibling 08 largely re-uses this dossier's sources, so that agreement is **not independent** corroboration.

### Quantitative data checks
| Row | Value | Check result |
|---|---|---|
| Neon API input / output price | $3 / $15 | Verified across many aggregators [IV1]; official Google page not confirmed |
| Neon vs Carbon list price, Nov 18–30 | Neon about +50% vs Carbon $2/$10 intro | **Added correction**; "25% cheaper" holds only from Dec 1 [IV1] |
| Neon cached input | $0.15/1M | **Missing row**; corroborated (secondary) [IV1] |
| Context window | 1,048,576 | Partially verified (aggregators "1.0M"; exact figure from doc snippets) [IV1][IV2] |
| AA Intelligence Index (xhigh) | 61 (launch) / 62 (model page) | Verified via sibling fresh search; another AA page still shows 61 [IV2][IV3] |
| AA cost per task, Neon xhigh / Carbon high | $6.44 / $7.76 | Verified via sibling fresh search [IV2][IV3] |
| AA time per task | 21 min | Verified; alternative 23.4 min reported elsewhere [IV3] |
| Fable 5.2 AA / GPT-6.2 Astra AA | 65 / 62 | Verified via sibling fresh search [IV2] |
| AA Coding Agent Index (Neon) | 59 | Value supported; classification should be vendor_claim/corroborated, not confirmed (AA) [IV3] |
| AA output tokens to run index | 283M | Unverified; attribution to AA doubtful [IV4] |
| Arena text, Neon (xHigh) about Dec 16 | 1511 | **Disputed**: about 1523 ±8 in another mirror (Dec 11–15) [IV4] |
| Vals Index, Carbon | 69.27% | **Conflict**: 70.45% ($10.51/test) at launch per sibling 02 [IV4] |
| Vals rows (all) | various | Classification: "corroborated/estimate" (aggregator-sourced), not "confirmed" |
| CUA-Bench rows (all) | various | Classification: "estimate" (single secondary source), not "confirmed" |
| All other rows | — | Not re-checked (search budget exhausted) |

### Missed findings (added)
- **CMP-X01 [inference, medium]** Pricing inversion at launch: Neon ($3/$15) launched at about 50% **above** Carbon's then-current introductory price ($2/$10). It became 25% cheaper than Carbon only after Google doubled Carbon/Argon pricing on 2026-12-01. Neon's list-price advantage inside the family was **created by raising Carbon's price**, not by cutting Neon's [IV1].
- **CMP-X02 [corroborated (secondary), medium]** Neon pricing details that matter for competitive cost comparisons [IV1]:
  - cached input at $0.15/1M (95% discount);
  - implicit caching only;
  - thinking tokens billed at the $15 output rate;
  - regional US/EU Vertex endpoints reportedly cost about 10% more than global.
- **CMP-X03 [corroborated, medium]** Argon's 97.5% ARC-AGI-3 headline used a non-standard "Provider Adapter Harness". Its standard-harness score is 49.8%. Gemini-family headline agentic scores are harness-sensitive (OfficeChai, The Decoder, via sibling 02 fresh search) [IV3].
- **CMP-X04 [confirmed (ARC Prize page via snippet), medium]** ARC Prize lists Gemini 4 Carbon at 94.2% and Gemini 4 Hydrogen at 92.5% on ARC-AGI-2. No Neon entry was returned by the fresh search. On ARC-AGI-2, the cheap Hydrogen tier is close to Carbon, which limits Neon's room to differentiate [IV3].
- **CMP-X05 [estimate, low; from sibling 04, not independently verified]** OpenRouter spend signal: Google briefly exceeded Anthropic in daily OpenRouter spend on 2026-11-29, the first time in 2026. Neon was the #1 coding model by spend in the week of 2026-11-23 (about 17%) and fell to about 11.9% by 2026-12-07 [IV5]. This contradicts CMP-26's "no share figure found" and is a Neon-attributable usage signal.
- **CMP-X06 [corroborated (secondary), medium]** Carbon was opened to AI Pro subscribers in Search AI Mode at about the same time as Neon's AI Mode rollout. Google's paid-tier Search upgrade is therefore a family move, not Neon-specific [IV2].
- **CMP-X07 [corroborated (secondary), low]** Argon remains GA on Gemini Enterprise Agent Platform, with retirement no earlier than 2027-10-13. The 2026-12-15 Argon→Carbon routing applies to the Gemini API / AI Studio only [IV2].

### Verification sources
- [IV1] This checker's fresh WebSearch (2026-12-17), "Gemini 4 Neon pricing $3 $15 per million tokens": computingforgeeks https://computingforgeeks.com/gemini-4-neon-pricing-api/ ; pricepertoken https://pricepertoken.com/pricing-page/model/google-gemini-4-neon ; getdeploying https://getdeploying.com/llms/gemini-4-neon ; layer3labs https://www.layer3labs.io/guides/gemini-4-neon-pricing ; braindetox https://braindetox.kr/en/posts/gemini_4_neon_release_pricing.html ; Google Cloud Vertex pricing https://cloud.google.com/vertex-ai/generative-ai/pricing ; tokencost https://tokencost.app/models/gemini-4-neon
- [IV2] Sibling dossier 01, "Independent Verification" (fresh searches, 2026-12-17): `/home/user/Australia-Game-/research/gemini-4-neon/dossiers/01-release-intelligence.md`. Cites AA https://artificialanalysis.ai/articles/gemini-4-neon-intelligence-gain ; AndroidHeadlines https://www.androidheadlines.com/2026/12/gemini-4-neon-google-search-ai-mode-subscribers.html ; FourWeekMBA https://fourweekmba.com/ai-google-adds-gemini-4-neon-to-ai-mode-opens-carbon-to-pro/ ; FourWeekMBA https://fourweekmba.com/ai-google-retires-gemini-4-argon-63-days-after-its-release/ ; Magica https://magica.com/news/google-gemini-4-argon-api-carbon-migration
- [IV3] Sibling dossier 02, "Independent Verification" (fresh searches, 2026-12-17): `/home/user/Australia-Game-/research/gemini-4-neon/dossiers/02-technical-advancement.md`. Cites AA https://artificialanalysis.ai/models/gemini-4-neon ; OfficeChai https://officechai.com/ai/gemini-4-neon-places-ahead-of-gemini-4-carbon-on-artificial-analysis-intelligence-index-becomes-googles-top-model/ ; ARC Prize https://arcprize.org/results ; The Decoder https://the-decoder.com/googles-gemini-4-argon-is-closer-to-the-ai-frontier-than-any-google-model-in-months/ ; OfficeChai https://officechai.com/ai/gemini-4-argon-scores-97-5-on-arc-agi-3-with-harness-only-second-behind-gpt-6-astra/
- [IV4] Sibling dossier 02 body (researcher findings, **not** independently verified; used only to flag conflicts): WikiPrompt https://www.wikiprompt.org/blog/llm-benchmark-snapshot-2026-12-15 ; Emergent https://emergent.sh/learn/gemini-4-neon-benchmarks ; Nowrap https://nowrap.ai/news/google-gemini-4-neon ; AgentsPulse https://agentspulse.github.io/tutorials/gemini-4-neon-benchmarks/
- [IV5] Sibling dossier 04 body (researcher findings, **not** independently verified): The New Stack https://thenewstack.io/google-overtakes-anthropic-openrouter/ ; Tech Startups https://techstartups.com/2026/11/30/google-overtakes-anthropic-in-ai-model-spending-for-the-first-time-in-2026-openrouter-finds/ ; GIGAZINE https://gigazine.net/gsc_news/en/20261201-google-overtook-anthropic/ ; OpenRouter https://openrouter.ai/rankings
