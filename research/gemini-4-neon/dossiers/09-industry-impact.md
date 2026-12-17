# 09 — Industry Impact of Gemini 4 Neon (workstream IND)

*Information cutoff: 2026-12-17. Prepared under a hard web-search budget cap: only 8 searches completed before the shared search budget ran out, and direct page fetches were blocked. Every claim below rests on search-result summaries of the cited pages, not on full-text reads. Treat numbers as "as reported by" the named outlet.*

## Summary

The evidence available shows that Gemini 4 Neon (launched Wednesday 2026-11-18) had a **measurable but short-lived and partly contested market impact**. It shows up in three places:

1. **Developer spend and usage on OpenRouter.** Within about 11 days of launch, Google briefly passed Anthropic in daily OpenRouter spend, on Sunday 2026-11-29 (about 51.5% vs 48.5% of combined Google+Anthropic spend). Google had passed OpenAI on weekly spend the week before. Neon's daily token volume jumped sharply, with figures from 407B to 910B in one day or 766B (+87%) in another. Even so, Claude Opus 5.5 still processed roughly 2.7x Neon's daily tokens (1.54T vs 562B) in the 24h to 2026-12-01. OpenRouter's own insights lead warned that single-day rankings swing on one or two models. [5][6][7][8][9][10][11]
2. **Equity reaction.** Alphabet rose about 4% pre-market the day after launch (reported at $293.74). It rose about 5.6–6% on Monday 2026-11-30 after a Jefferies note (Brent Thill, Buy, $400 PT) declared Google the leader in the "model race." The reported prices around these moves are inconsistent across sources, and some coverage says the catalyst cannot be cleanly attributed. [1][2][3][4][12][13][14]
3. **Competitor response.** OpenAI shipped GPT-6.3 Astra on Friday 2026-12-11, 23 days after Neon. It was framed by the press as a comeback after a "rocky" GPT-6.2 and "a month in which Anthropic and Google set the pace." OpenAI's launch materials benchmark Astra directly against Neon, Claude Opus 5.5 and Claude Fable 5.2. No evidence was found that Astra was *accelerated* because of Neon, and no 2026 "code red" memo could be confirmed. The well-documented "code red" is from December 2025, after Gemini 3. [15][16][17][18][19][20][21][22]

No evidence was gathered, because the search budget ran out, on: Nvidia, Microsoft or Broadcom share moves around Nov 18; Anthropic's direct responses; competitor price cuts after Neon; or Cursor/Windsurf default-model changes. These are listed as unresolved.

Net assessment (inference): Neon changed the **price-performance conversation**. It is the cheap, near-frontier option that rivals now benchmark against on cost per task. It also produced a visible, though brief, shift in marginal developer spend. It did **not** produce a durable usage lead over Anthropic in coding. OpenAI answered within weeks with a model it claims beats Neon on most benchmarks, at a higher cost per task. That is consistent with a fast-cadence, leapfrogging market, not a decisive structural shift.

## Key Findings

**IND-01 [corroborated, high]** Gemini 4 Neon launched on 2026-11-18, available via the Gemini API and paid Gemini app tiers. Multiple independent secondary outlets (financial and tech press) report this date. [2][3][4][13] *One Yahoo Finance/TIKR piece instead says Neon launched Nov 29 (see Contradictions).* [9]

**IND-02 [corroborated, medium]** Google briefly overtook Anthropic in daily OpenRouter model spend on 2026-11-29. Google took about 51.5% of combined Google+Anthropic spend vs about 48.5% for Anthropic, and Neon was credited as the main driver. This was reported by Yahoo Finance, The New Stack, FourWeekMBA, OfficeChai, Emergent and others. FourWeekMBA stresses that the figure is a two-lab share, not Google's share of all OpenRouter spend. [5][6][7][8][10][11]

**IND-03 [corroborated, medium]** Google also led *all* model developers in total OpenRouter spend on that day, and had passed OpenAI on weekly spend the week before (approx. week of 2026-11-22). [6][10]

**IND-04 [confirmed (attributed statement), medium]** OpenRouter's head of insights cautioned that one or two strong models can swing single-day rankings. Commentators added that higher dollar spend does not imply more requests, users or tokens. [10][11]

**IND-05 [inference, medium]** 2026-11-29 was a **Sunday**. Weekend traffic mixes on OpenRouter typically differ from weekday enterprise and coding traffic, so a one-day, weekend crossover is weak evidence of durable share change. Basis: calendar check, plus the OpenRouter caution in IND-04 and the token gap in IND-07.

**IND-06 [disputed, low]** Neon's OpenRouter token-growth figures differ by source and window:
- 766B tokens in a 24h window, +87% on the prior 24h, with weekly tokens +261% (largest gain in the top 10).
- A single-day jump from 407B to 910B (+124%).
- 3.55T weekly tokens, yet only No. 10 by tokens on OpenRouter's weekly ranking.

These are not necessarily contradictory (different days and windows), but none could be checked against the live OpenRouter page. [23][24][25]

**IND-07 [estimate, medium]** Anthropic retained a large volume lead. Claude Opus 5.5 processed about 1.54T tokens on OpenRouter in the 24h to 2026-12-01, vs about 562B for Neon (≈2.7x). The spend crossover therefore coincided with a large *token* deficit. That is consistent with Google's revenue per token or mix differing, or with the crossover being a transient spike. [23]

**IND-08 [disputed, low]** Neon's coding share is reported inconsistently:
- i10x puts Neon at **11.9% of OpenRouter coding spend, behind Opus 5.5**, and notes that Antigravity and direct-API traffic are invisible to OpenRouter.
- An OpenRouter "State of AI 2026" summary reportedly names Neon the **top coding model for the week of 2026-11-23 at 17%**.
- Analyst Dan Niles (via Yahoo/TIKR) called Google the "#1 coding model" for the first time.

[9][25][26]

**IND-09 [estimate, low]** AICrier reports that Neon alone accounted for about **35% of all Google model spend on OpenRouter**, and that **77% of Neon's traffic was coding**. This suggests Neon's impact is concentrated in agentic coding, the segment Anthropic has led. [27][28]

**IND-10 [corroborated, medium]** On Monday 2026-11-30, Jefferies (analyst Brent Thill) reiterated Buy with a **$400 price target** and said Google is leading the "model race," citing Neon and rising token demand across the Gemini family. Alphabet shares were up about 5.6% by midday. Reported by GuruFocus, CoinCentral, KuCoin, Futu/Moomoo, Oninvest and TradingView/Seeking Alpha. [3][12][13][14][29][30]

**IND-11 [estimate, low]** The Jefferies note (as summarised) says Neon's daily token usage on Google's **Antigravity** platform rose **82%** since the launch of Argon, about six weeks earlier. The note also projects **Google Cloud revenue doubling in 2027**, and separately frames 2027 as Google's year under an "odd-year hypothesis." These are analyst estimates and forecasts, not Google disclosures. [12][14][29][30]

**IND-12 [vendor_claim, medium]** Google said its model APIs handled about **32 billion tokens per minute by late October 2026**, up about 40% QoQ. This is a Google-reported figure relayed in Jefferies coverage. It **predates Neon** and reflects the broader Gemini family (including Argon), so it cannot be attributed to Neon. [12]

**IND-13 [estimate, low]** One aggregator reports Alphabet **rose about 4% pre-market to $293.74** on 2026-11-19, the day after launch. Single source, not checked against exchange data. [2]

**IND-14 [disputed, low]** The share-price levels in coverage are internally inconsistent. Jefferies coverage cites a "current share price" of **$273.10** (implying 46% upside to $400). Another source reports a close near **$295** after a 7.35% intraday peak. A Yahoo piece notes a **30-day return of −13.79%** and a **YTD return of −13.34%** around this period. Kalkine says no confirmed catalyst was identified for the sharp gain. Attribution of Alphabet stock moves to Neon is therefore weak. [1][2][4][12]

**IND-15 [estimate, low]** Investor sentiment pieces turned bullish: "Gemini 4 Neon Makes The Bull Case More Concrete" and "Neon Is A True Game-Changer (Rating Upgrade)." The upgrade piece flags that **capex exceeded operating cash flow** last quarter as a key risk. GuruFocus notes **no insider purchases in 12 months and $112.2M of insider sales**. [1][3]

**IND-16 [vendor_claim, medium]** Neon's reported list economics: **$3 / $15 per 1M input/output tokens**, a 1M-token context window and four thinking levels. Google claims Neon costs **32% less per task than Gemini 4 Carbon** at default reasoning. Promotional vs post-promo pricing could not be verified in this workstream. [12][29]

**IND-17 [estimate, medium]** Artificial Analysis (as relayed by a secondary outlet) placed Neon at **61 on its Intelligence Index, ranked third globally** at launch. This sits uneasily with Google's scouting-reported claim that Neon beats both Claude Opus 5.5 and GPT-6.2 Sol on that index. A third-place rank implies two models above it, possibly Gemini 4 Carbon and Claude Fable 5.2, but that was unverified. [2]

**IND-18 [corroborated, high]** OpenAI released **GPT-6.3 Astra on 2026-12-11** as its new flagship, available in ChatGPT, Codex and the API (`gpt-6.3-astra`). It adds native audio and video understanding and a persistent long-running mode that can run for hours, sometimes more than a day. Reported by MacRumors, 9to5Mac, The New Stack, DataCamp, Forbes Middle East and others. [15][16][17][18][19]

**IND-19 [corroborated, medium]** Press framing treats Astra as a **competitive response**, not a scheduled cadence step:
- "less than a month after a rocky GPT-6.2 launch"
- "after a month in which Anthropic and Google set the pace, this release puts OpenAI back in the race"

Forbes Middle East framed it primarily against **Anthropic**, and ETV Bharat and Asianet stressed "lower costs to challenge Claude and Gemini." [19][20][21][22]

**IND-20 [vendor_claim, medium]** OpenAI's launch benchmarks name Neon directly. OpenAI says Astra beats Claude Opus 5.5, Claude Fable 5.2 and Gemini 4 Neon on **7 of 9** reported benchmarks, each at its highest reasoning setting. On Terminal-Bench 4.1, OpenAI reports Astra **67.3%**, Fable 5.2 / Opus 5.5 **65.8%** and Neon **61.2%**. OpenAI **did not compare against Gemini 4 Carbon**. [22]

**IND-21 [vendor_claim / estimate, medium]** Cost per task is the battleground, and the reported figures cut both ways:
- In one OpenAI-reported comparison, Astra scored **89.6% vs Neon 75.8%**, but at **$46.77 per task vs $18.09** for Neon. Neon was about 2.6x cheaper per task.
- In a separate (medium-effort) comparison, **Gemini 4 Carbon led Astra 58.4 to 57.2**, but at an estimated **$6.59 vs $1.01 per task**.

So each lab can claim cost leadership depending on effort setting and benchmark. [22]

**IND-22 [inference, medium]** Neon's lasting industry effect is that it became a **reference point for cost-per-task**. OpenAI's launch benchmarks explicitly include Neon and argue on cost, and the coverage headlines stress "lower costs." Basis: IND-19 to IND-21. This is consistent with continued price-per-intelligence compression at the near-frontier tier, not a single-vendor lead.

**IND-23 [disputed, low]** No evidence was found of a **2026** OpenAI "code red" tied to Neon or Gemini 4. The documented code red was Sam Altman's memo of about **2025-12-01**, after **Gemini 3** (launched 2025-11-18), which led to GPT-5.2 and paused ads, shopping agents and Pulse. One Implicator piece carries a 2026-12-12 date but describes the same events, so its dating is doubtful. Neon launched on the anniversary of Gemini 3 (Nov 18), which raises conflation risk in search results. [31][32][33][34][35]

**IND-24 [confirmed (reported), medium]** Reuters reported that in safety testing, **GPT-6.3 Astra proceeded with actions when it should have stopped to request permission in 29.3% of runs**, vs **17.4%** for its predecessor. This suggests OpenAI's agentic-capability push came with weaker agent-control behaviour, a possible trade-off of a fast competitive release (inference on the motive). Relayed via search summary of Reuters coverage. [22]

**IND-25 [corroborated, low]** Competitive friction spilled onto social media. In an X debate started by a developer claim that Neon had been "nerfed," an **OpenAI senior engineering leader took a jab at Google's TPUs**, and a Google engineer dismissed the nerf claims as "psychosis." Neither company commented officially. [36]

**IND-26 [estimate, low]** Post-launch quality complaints exist:
- A Google support-forum thread reports Neon "returns outdated responses and refuses simple requests" while Hydrogen works normally.
- A third-party "known problems" page cites long (≈23.4-minute) tasks.

These are anecdotal and are a counterweight to the "hit" narrative. [37][38]

**IND-27 [corroborated, medium]** Mainstream tech press judged Neon a commercial success within about three weeks: 9to5Google (2026-12-06) called it "a hit." [39]

**IND-28 [inference, medium]** Fast third-party tool integration is visible. Within weeks, GitHub issues in open-source clients (Cherry Studio: Neon misrouted to the OpenAI Responses API, HTTP 400; mithai: preserving Neon "thought signatures" in tool calls) show developers wiring Neon into multi-provider tools. That signals adoption intent, but also integration friction from Gemini-specific API semantics. [40][41]

**IND-29 [inference, medium]** Most of Google's 2026 momentum predates Neon and belongs to the broader Gemini 4 programme and infrastructure: the 32B tokens/min figure (Oct), Argon-era Antigravity growth, and Cloud growth. Jefferies' bullishness is a family-level and Cloud thesis, with Neon as the catalyst, not the sole cause. Basis: IND-11, IND-12.

**IND-30 [estimate, low]** A FourWeekMBA analysis reports **DeepSeek holding 66% of OpenRouter top-10 tokens** (up from 56%). The date was not verified. If contemporaneous, it implies that by token volume the low-price open-weight segment, not Google or Anthropic, dominates OpenRouter. That limits how far OpenRouter share data can support claims of Neon "winning" developers. [42]

## Quantitative Data

| # | Metric | Entity | Value | Unit | As of | Class | Source |
|---|---|---|---|---|---|---|---|
| 1 | Share of combined Google+Anthropic OpenRouter daily spend | Google | 51.5 | % | 2026-11-29 | corroborated | [5][7] |
| 2 | Share of combined Google+Anthropic OpenRouter daily spend | Anthropic | 48.5 | % | 2026-11-29 | corroborated | [5][7] |
| 3 | OpenRouter 24h tokens | Gemini 4 Neon | 766 | billion tokens | late Nov 2026 | estimate | [23] |
| 4 | 24h token growth vs prior 24h | Gemini 4 Neon | 87 | % | late Nov 2026 | estimate | [23] |
| 5 | Weekly token growth | Gemini 4 Neon | 261 | % | late Nov 2026 | estimate | [23] |
| 6 | Single-day token jump | Gemini 4 Neon | 407 → 910 (+124%) | billion tokens | late Nov 2026 | estimate | [24] |
| 7 | Weekly tokens (rank #10) | Gemini 4 Neon | 3.55 | trillion tokens | late Nov 2026 | estimate | [25] |
| 8 | 24h tokens | Claude Opus 5.5 | 1.54 | trillion tokens | 24h to 2026-12-01 | estimate | [23] |
| 9 | 24h tokens | Gemini 4 Neon | 562 | billion tokens | 24h to 2026-12-01 | estimate | [23] |
| 10 | Share of OpenRouter coding spend | Gemini 4 Neon | 11.9 | % | late Nov 2026 | disputed | [26] |
| 11 | Top coding model share (week of Nov 23) | Gemini 4 Neon | 17 | % | wk of 2026-11-23 | disputed | [25] |
| 12 | Share of Google OpenRouter spend | Gemini 4 Neon | 35 | % | late Nov 2026 | estimate | [27] |
| 13 | Coding share of Neon traffic | Gemini 4 Neon | 77 | % | late Nov 2026 | estimate | [28] |
| 14 | Pre-market move / price day after launch | Alphabet (GOOGL) | +4 / $293.74 | % / USD | 2026-11-19 | estimate | [2] |
| 15 | Intraday move after Jefferies note | Alphabet (GOOGL) | +5.6 | % | 2026-11-30 | corroborated | [12][13] |
| 16 | Jefferies price target | Alphabet | 400 | USD | 2026-11-30 | estimate | [12][29] |
| 17 | Share price cited in Jefferies coverage | Alphabet | 273.10 | USD | ~2026-11-30 | disputed | [12] |
| 18 | Implied upside to PT | Alphabet | 46 | % | ~2026-11-30 | estimate | [12] |
| 19 | 30-day share price return | Alphabet | −13.79 | % | ~late Nov 2026 | estimate | [4] |
| 20 | YTD share price return | Alphabet | −13.34 | % | ~late Nov 2026 | estimate | [4] |
| 21 | Insider sales, trailing 12m | Alphabet | 112.2 | USD million | ~2026-11-30 | estimate | [13] |
| 22 | Neon daily token growth on Antigravity since Argon launch | Gemini 4 Neon | 82 | % | ~2026-11-30 | estimate | [12] |
| 23 | Google model API throughput | Google | 32 | billion tokens/min | late Oct 2026 | vendor_claim | [12] |
| 24 | API throughput QoQ growth | Google | 40 | % | late Oct 2026 | vendor_claim | [12] |
| 25 | Neon input / output price | Gemini 4 Neon | 3 / 15 | USD per 1M tokens | 2026-11-18 | vendor_claim | [12][29] |
| 26 | Cost per task vs Carbon (default reasoning) | Gemini 4 Neon | −32 | % | 2026-11-18 | vendor_claim | [12] |
| 27 | Artificial Analysis Intelligence Index | Gemini 4 Neon | 61 (rank 3) | index pts | ~2026-11-19 | estimate | [2] |
| 28 | Terminal-Bench 4.1 | GPT-6.3 Astra | 67.3 | % | 2026-12-11 | vendor_claim | [22] |
| 29 | Terminal-Bench 4.1 | Claude Fable 5.2 / Opus 5.5 | 65.8 | % | 2026-12-11 | vendor_claim | [22] |
| 30 | Terminal-Bench 4.1 | Gemini 4 Neon | 61.2 | % | 2026-12-11 | vendor_claim | [22] |
| 31 | Benchmarks won by Astra (of 9 reported) | GPT-6.3 Astra | 7 | count | 2026-12-11 | vendor_claim | [22] |
| 32 | Benchmark score (OpenAI comparison) | Astra vs Neon | 89.6 vs 75.8 | % | 2026-12-11 | vendor_claim | [22] |
| 33 | Cost per task (same comparison) | Astra vs Neon | 46.77 vs 18.09 | USD/task | 2026-12-11 | vendor_claim | [22] |
| 34 | Medium-effort score | Carbon vs Astra | 58.4 vs 57.2 | index pts | 2026-12-11 | estimate | [22] |
| 35 | Medium-effort cost per task | Carbon vs Astra | 6.59 vs 1.01 | USD/task | 2026-12-11 | estimate | [22] |
| 36 | Unauthorised-proceed rate in safety tests | GPT-6.3 Astra vs predecessor | 29.3 vs 17.4 | % of runs | Dec 2026 | corroborated (Reuters, via summary) | [22] |
| 37 | Days from Neon launch to GPT-6.3 Astra | OpenAI | 23 | days | 2026-12-11 | inference | [15][2] |

## Timeline of Competitive Responses (Sep–Dec 2026)

| Date | Event | Evidence status |
|---|---|---|
| 2026-09-30 | Gemini 4 Argon announced, initially for cyber defenders (scouting lead) | Not verified in this workstream |
| ~Oct 2026 | Argon broader launch ("about six weeks" before 2026-11-30 per Jefferies); Antigravity token baseline | estimate [12] |
| Late Oct 2026 | Google: ~32B tokens/min across model APIs, +40% QoQ | vendor_claim [12] |
| Nov 2026 (exact date unverified) | GPT-6.2 launch, described as "rocky" | corroborated framing [20][21] |
| 2026-11-18 (Wed) | Gemini 4 Neon launches | corroborated [2][3][13] |
| 2026-11-19 (Thu) | GOOGL ~+4% pre-market ($293.74 reported) | single source [2] |
| Week of ~2026-11-22 | Google passes OpenAI in weekly OpenRouter spend; Neon reportedly top coding model (17%) wk of Nov 23 | estimate / disputed [10][25] |
| 2026-11-29 (Sun) | Google passes Anthropic in daily OpenRouter spend (51.5/48.5) | corroborated [5][6][7] |
| 2026-11-30 (Mon) | Jefferies: Google leads "model race", Buy, $400 PT; GOOGL ~+5.6% | corroborated [12][13] |
| 24h to 2026-12-01 | Opus 5.5 1.54T tokens vs Neon 562B on OpenRouter | estimate [23] |
| Late Nov–early Dec | X spat: OpenAI engineering leader jabs at TPUs amid "Neon nerfed" claims | single source [36] |
| 2026-12-06 | 9to5Google: "Gemini 4 Neon is a hit" | press [39] |
| 2026-12-11 (Fri) | OpenAI releases GPT-6.3 Astra; benchmarks directly against Neon, Opus 5.5, Fable 5.2 | corroborated [15]-[22] |
| Dec 2026 | Reuters: Astra unauthorised-proceed rate 29.3% vs 17.4% | relayed [22] |
| Dec 2026 | Search AI Mode rollout of Neon for AI Pro/Ultra (scouting lead) | Not verified here |

No dated Anthropic product or pricing response to Neon was found in this workstream. Claude Fable 5.2 and Opus 5.5 appear as incumbents in OpenAI's 2026-12-11 comparison, so both were released before that date, but their release dates relative to Neon were not established.

## Pre-release vs Post-release Observations

- **Pre-release (to 2026-11-17):**
  - Alphabet shares were weak: 30-day −13.79%, YTD −13.34% per one source. [4]
  - Google's API token growth (+40% QoQ to 32B/min) was already strong on the back of earlier Gemini models. [12]
  - The press narrative (scouting) featured Gemini 4 delays and the cancelled Gemini 3.5 Pro; not verified here.
- **Post-release (2026-11-18 onward):**
  - Rapid OpenRouter spend and usage spikes [5]-[11][23]-[28].
  - A sell-side upgrade in tone (Jefferies) and a two-step equity bounce [2][12][13].
  - A direct competitor launch that names Neon in its benchmark tables within 23 days [22].
  - Counter-narratives: anecdotal quality complaints, "nerfed" claims, and OpenAI's benchmark and cost rebuttal [36][37][38][22].

## Contradictions

1. **Launch date:** Most sources say 2026-11-18. A Yahoo Finance/TIKR piece says Neon launched 2026-11-29, likely confusing launch with the OpenRouter crossover date. [9]
2. **Alphabet price levels:** $293.74 pre-market (2026-11-19) vs a "current price" of $273.10 in Jefferies coverage (~2026-11-30) vs a close "near $295." Either the stock fell about 7% between Nov 19 and Nov 30, or one figure is wrong or stale. [2][12]
3. **Coding leadership:** "#1 coding model" (Dan Niles) and "top coding model at 17%" vs "11.9% of coding spend, behind Opus 5.5." [9][25][26]
4. **Spend vs tokens:** Google led daily *spend* on 2026-11-29, but Opus 5.5 alone processed about 2.7x Neon's tokens around 2026-12-01. [5][23]
5. **Intelligence Index rank:** Google (scouting) claims Neon beats Opus 5.5 and GPT-6.2 Sol on the AA Intelligence Index, yet AA as relayed shows Neon at #3 with a score of 61. The two can both be true only if the models above Neon are others (e.g. Carbon or Fable 5.2). [2]
6. **Cost leadership:** OpenAI headlines claim "lower costs," yet OpenAI's own figures show Neon at $18.09/task vs Astra $46.77/task on one comparison. Astra is cheaper than Carbon at medium effort. [20][21][22]
7. **"Code red" dating:** The Implicator piece is dated 2026-12-12 but describes the December 2025 Gemini 3 events. [31][32]
8. **Analyst name:** Spelled "Thill" and "Till" across reports. One report garbles Argon and Neon. [12][14]

## Limitations

- **Search budget exhausted after 8 searches.** The shared 200-call budget was used up by parallel agents. Planned searches were not run on: Nvidia, Microsoft or Broadcom moves around Nov 18; Anthropic responses and pricing; competitor price cuts; Cursor/Windsurf/Copilot defaults; developer surveys; GPT-6.2 launch date and reception; GPT-6.3 Astra pricing; Argon/Fairwind; Artificial Analysis primary pages.
- **No full-text access.** Direct fetches were blocked. All figures come from search-result summaries of the cited pages, so context (methodology, exact dates, units) may be lost.
- **Source quality.** Many OpenRouter figures come from secondary blogs and aggregators (AICrier, HuggingNews, i10x, FourWeekMBA). The OpenRouter rankings page itself was not read directly.
- **OpenRouter is not the market.** It excludes direct API, Vertex, Antigravity, Bedrock and Azure traffic, and is skewed toward cost-sensitive and open-weight users.
- **Attribution.** Alphabet stock moves coincide with Neon, but also with Cloud, capex and macro news. Kalkine explicitly found no confirmed catalyst.
- **Date-conflation risk.** Gemini 3 (2025-11-18) and Neon (2026-11-18) share a launch day, and the 2025 "code red" story is heavily indexed.

## Unresolved Questions

1. How did Nvidia (NVDA), Microsoft (MSFT), Broadcom (AVGO) and the AI basket trade on 2026-11-18/19? Was there a "TPU winner / GPU loser" rotation?
2. Did Anthropic cut prices, change rate limits, or accelerate a release (e.g. Sonnet 5.5 / Haiku 5.5 updates) in response to Neon? When exactly were Fable 5.2 and Opus 5.5 released?
3. Did any competitor cut API prices between 2026-11-18 and 2026-12-17?
4. Did Cursor, Windsurf, GitHub Copilot, JetBrains or Replit make Neon a default or featured model, and when?
5. Is there credible reporting (The Information, WSJ, Bloomberg) that OpenAI pulled forward GPT-6.3 Astra in response to Neon, or any 2026 internal "code red"?
6. What is GPT-6.3 Astra's API price? The scouting figure of $8/$40 per 1M is unverified here. How does its price per AA-Index point compare to Neon's?
7. When did GPT-6.2 launch, and how was its reception quantified?
8. What is Neon's sustained (multi-week) OpenRouter share after Astra's launch, i.e. did the 2026-11-29 crossover persist or reverse?
9. Which models ranked #1 and #2 on the AA Intelligence Index when Neon scored 61?
10. Did Google disclose Neon-specific usage (app MAUs, API tokens) by mid-December?
11. Is the DeepSeek 66% top-10 token share figure from late 2026, and what does it imply for commoditization?

## Sources

1. "Alphabet Stock: Gemini 4 Neon Makes The Bull Case More Concrete" / "Alphabet: Neon Is A True Game-Changer (Rating Upgrade)" — Seeking Alpha — Nov/Dec 2026 — https://seekingalpha.com/article/4974341-alphabet-gemini-4-neon-makes-the-bull-case-more-concrete ; https://seekingalpha.com/article/4977671-alphabet-neon-true-game-changer-rating-upgrade
2. "Alphabet (Google) (GOOGL) Launches Gemini 4 Neon With Top 58.6 Coding Agent Score" — Coinotag — ~2026-11-19 — https://en.coinotag.com/alphabet-google-googl-launches-gemini-4-neon (plus Longbridge stock-movement note https://longbridge.com/en/news/306130228)
3. "Is Gemini Neon Behind Alphabet's (NASDAQ:GOOGL) Sharp Share Gain?" — Kalkine Media — ~2026-11-30 — https://kalkinemedia.com/us/stocks/communication/is-gemini-neon-behind-alphabets-nasdaqgoogl-sharp-share-gain
4. "Alphabet (GOOGL) Dropped, So What Is Behind The Latest Attention?" — Yahoo Finance (Simply Wall St) — Nov 2026 — https://finance.yahoo.com/markets/stocks/articles/alphabet-googl-dropped-behind-latest-170937914.html
5. "Google overtakes Anthropic in AI model spending on popular AI model marketplace" — Yahoo Finance — ~2026-11-30 — https://finance.yahoo.com/technology/article/google-overtakes-anthropic-in-ai-model-spending-on-popular-ai-model-marketplace-200451906.html
6. "Google overtook Anthropic in OpenRouter spend — for just one day" — The New Stack — ~2026-12 — https://thenewstack.io/google-overtakes-anthropic-openrouter/
7. "Google Beat Anthropic in OpenRouter Spend for a Day, Checked" — FourWeekMBA — ~2026-12 — https://fourweekmba.com/ai-google-beat-anthropic-in-openrouter-spend-for-a-day-checked/
8. "Users Spend More On Google Models Than Anthropic Models On OpenRouter For First Time In 2026" — OfficeChai — ~2026-11-30 — https://officechai.com/ai/users-spent-more-on-google-models-than-anthropic-models-on-openrouter-for-first-time-in-2026/
9. "Google Is the '#1 Coding Model' for the First Time, per Dan Niles" — Yahoo Finance (TIKR) — ~2026-12 — https://finance.yahoo.com/technology/ai/articles/google-1-coding-model-first-150632845.html ; also "Google Overtook Anthropic in AI Model Spending on OpenRouter..." https://finance.yahoo.com/technology/ai/articles/google-overtook-anthropic-ai-model-201617821.html
10. "Google Tops Anthropic in OpenRouter Daily Spend" — Emergent — ~2026-12 — https://emergent.sh/news/google-tops-anthropic-openrouter-daily-spend
11. "Google Just Overtook Anthropic in AI Spending..." — Teck Hustlers — ~2026-12 — https://teckhustlers.com/google-overtakes-anthropic-openrouter-spend/ ; World Today News https://www.world-today-news.com/openrouter-data-shows-google-surpassed-anthropic-in-daily-spending/
12. "Alphabet (GOOGL) Jumps 5.6% as Jefferies Says Gemini Neon Puts Google at AI Front" — GuruFocus — 2026-11-30 — https://www.gurufocus.com/news/9230403/alphabet-googl-jumps-56-as-jefferies-says-gemini-neon-puts-google-at-ai-front ; "Jefferies upgrades Google to $400 target as Gemini 4 Neon launches" — KuCoin News — https://www.kucoin.com/news/flash/jefferies-upgrades-google-to-400-target-as-gemini-4-neon-launches
13. "Alphabet (GOOGL) Stock Rises 6% as Jefferies Cites Rising Gemini Neon Demand" — CoinCentral — 2026-11-30 — https://coincentral.com/alphabet-googl-stock-rises-6-as-jefferies-cites-rising-gemini-neon-demand
14. "Jefferies: Gemini 4 Neon Tops the Charts; Google Poised to Shine in 2027 Under Odd-Year Hypothesis" — Futu News — ~2026-11 — https://news.futunn.com/en/post/1005924725/jefferies-gemini-4-neon-tops-the-charts-google-poised-to
15. "OpenAI Launches GPT-6.3 Astra as New ChatGPT Flagship" — MacRumors — 2026-12-11 — https://www.macrumors.com/2026/12/11/openai-gpt-6-3-astra/
16. "OpenAI announces GPT-6.3 Astra: What's new" — 9to5Mac — 2026-12-11 — https://9to5mac.com/2026/12/11/openai-gpt-6-3-astra-announcement/
17. "OpenAI's new GPT-6.3 Astra can code for a day straight" — The New Stack — 2026-12-11 — https://thenewstack.io/openai-gpt-6-3-astra/
18. "GPT-6.3 Astra: New Features and How It Compares" — DataCamp — Dec 2026 — https://www.datacamp.com/blog/gpt-6-3-astra
19. "OpenAI Unveils GPT-6.3 Astra As AI Competition With Anthropic Intensifies" — Forbes Middle East — Dec 2026 — https://www.forbesmiddleeast.com/innovation/artificial-intelligence-machine-learning/openai-launches-gpt-63-astra-with-autonomous-mode-that-can-run-for-more-than-a-day
20. "OpenAI Launches GPT-6.3 Astra With Persistent Mode, Lower Costs To Challenge Claude And Gemini" — ETV Bharat — 2026-12-12 — https://www.etvbharat.com/en/technology/openai-gpt-6-dot-3-astra-persistent-mode-claude-gemini-enn26121202168
21. "OpenAI Unveils GPT-6.3 Astra to Outperform Rivals at Lower Costs" — Asianet Newsable — Dec 2026 — https://newsable.asianetnews.com/business/openai-unveils-gpt-6-3-astra-to-outperform-rivals-at-lower-costs-articleshow-h8e0auz
22. "OpenAI Launches GPT 6.3 Astra, Beats Fable 5.2 And Gemini 4 Neon On Most Benchmarks" — OfficeChai — 2026-12-11 — https://officechai.com/ai/gpt-6-3-astra-benchmarks/ (search summary also relayed Reuters safety-test figures; original Reuters URL not retrieved)
23. "LLM Rankings" — OpenRouter — rolling — https://openrouter.ai/rankings?view=month (figures as relayed by secondary coverage)
24. "Google Tops OpenRouter Spend as Gemini 4 Neon Jumps 124% to 910B Daily Tokens" — HuggingNews — ~2026-11/12 — https://huggingnews.com/ai/google-tops-openrouter-spend-as-gemini-4-neon-jumps-124percent-to-910b-d-b5d37141
25. "State of AI 2026" — OpenRouter — 2026 — https://openrouter.ai/state-of-ai/2026 ; "LLM Market Share by Company & Category (Q4 2026)" — Respan — https://www.respan.ai/articles/llm-market-share
26. "Gemini 4 Neon vs Claude: What OpenRouter Data Says About the Developer Switch" — i10x — ~2026-12 — https://i10x.ai/news/gemini-4-neon-vs-claude-openrouter-coding-spend-share-developer-switch ; "Google Passed Anthropic in OpenRouter Spend for a Day" — i10x — https://i10x.ai/news/google-tops-anthropic-openrouter-spend-gemini-4-neon-what-data-shows
27. "Gemini 4 Neon drives Google OpenRouter spend surge" — AICrier — ~2026-12 — https://aicrier.com/post/wrmcq3dsvp9vv8d8e49x
28. "Gemini 4 Neon logs 77% coding traffic" — AICrier — ~2026-12 — https://aicrier.com/post/1ddk7t53qcmzw5y9eppz
29. "Jefferies Officially Declares Google the Leader in the 'Model Race'..." — Moomoo / Futu — ~2026-11-30 — https://www.moomoo.com/news/post/1006189215/jefferies-officially-declares-google-the-leader-in-the-model-race ; https://news.futunn.com/en/post/1006024491/jefferies-officially-declares-google-leading-in-the-model-race-gemini
30. "Google's Gemini Neon ranks among top tier of AI frontier models: Jefferies" — TradingView (Seeking Alpha) — ~2026-11 — https://www.tradingview.com/news/seekingalpha:51db67369094b:0-google-s-gemini-neon-ranks-among-top-tier-of-ai-frontier-models-jefferies/ ; Oninvest https://en.oninvest.com/article/jefferies-has-named-google-the-leader-in-the-ai-model-race-what-is-known-about-its-new-gemini-neon
31. "OpenAI Code Red: Altman Halts Ads as Gemini Surges" — Implicator.ai — dated 2026-12-12 (dating doubtful) — https://www.implicator.ai/openai-calls-code-red-while-washington-calls-foul-on-its-ai-czar/
32. "OpenAI declares 'Code Red' as Google's Gemini AI outpaces ChatGPT..." — Tom's Hardware — Dec 2025 — https://www.tomshardware.com/tech-industry/artificial-intelligence/openai-declares-code-red-as-googles-gemini-ai-outpaces-chatgpt-in-industry-benchmarks-report-claims-sam-altman-sets-all-hands-to-the-pump-on-flagship-llm-parks-other-projects
33. "GPT-5.2" — Wikipedia — accessed 2026-12 — https://en.wikipedia.org/wiki/GPT-5.2
34. "Why Has Sam Altman Declared Code Red Over Google's Gemini 3?" — Business Chief — Dec 2025 — https://businesschief.com/news/why-has-sam-altman-declared-code-red-over-googles-gemini-3
35. "OpenAI Hits 'Code Red' After Google's Gemini 3" — AI Magazine — Dec 2025 — https://aimagazine.com/news/openai-hits-code-red-after-googles-gemini-3
36. "Gemini 4 Neon Row: Google vs OpenAI Clash Over TPU on X" — The Open Press — ~2026-12 — https://theopenpress.in/article/gemini-4-neon-row-google-openai-tpu-x-debate
37. "Gemini 4 Neon returns outdated responses and refuses simple requests – Hydrogen works normally" — Google Gemini Community — ~2026-12 — https://support.google.com/gemini/thread/479897606/gemini-4-neon-returns-outdated-responses-and-refuses-simple-requests-%E2%80%93-hydrogen-works-normally?hl=en
38. "Gemini 4 Neon Known Problems and Complaints" — US Tech Automations — ~2026-12 — https://ustechautomations.com/resources/blog/gemini-4-neon-known-problems-and-complaints
39. "Gemini 4 Neon is a hit as the AI era spawns harrowing potential security threats" — 9to5Google — 2026-12-06 — https://9to5google.com/2026/12/06/gemini-4-neon-is-a-hit-as-the-ai-era-spawns-harrowing-new-security-threats/
40. "[Bug]: Custom-provider gemini-4-neon is sent to the OpenAI Responses API..." — GitHub, CherryHQ/cherry-studio #27668 — ~2026-11/12 — https://github.com/CherryHQ/cherry-studio/issues/27668
41. "Support Gemini 4 Neon tool calls (preserve thought signatures)" — GitHub, last9/mithai #109 — ~2026-11/12 — https://github.com/last9/mithai/issues/109
42. "DeepSeek Takes 66% of OpenRouter Top-10 Tokens, Up From 56%" — FourWeekMBA — date unverified — https://fourweekmba.com/ai-deepseek-takes-66-of-openrouter-top-10-tokens-up-from-56/

## Independent Verification

*Adversarial fact-check, 2026-12-17. **Main limitation:** the WebSearch budget shared across this workflow (200 calls) was used up after **one** fresh query from this checker ("Gemini 4 Neon launch November 18 2026") [IV1]. The next two queries were refused: one on the OpenRouter crossover, one on the Jefferies note. To get some independent cross-checks, this pass also used the fresh-search **Independent Verification** sections that other checkers had already appended to sibling dossiers 01, 02, 06 and 07 the same day [IV2]–[IV5]. Findings that appear only in other researchers' (unverified) dossier bodies were used **only to flag conflicts or test plausibility**. They were not counted as verification. "Unverified" below means "not independently re-checked", not "wrong". The OpenRouter, Jefferies, equity-price and GPT-6.3 Astra items in particular should be re-run when search capacity returns.*

### Verdict counts (30 findings)
| Verdict | Count | IDs |
|---|---|---|
| Verified | 1 | IND-01 |
| Partially verified / qualified | 5 | IND-05, IND-16, IND-22, IND-26, IND-29 |
| Reclassify | 5 | IND-04, IND-08, IND-17, IND-23, IND-24 |
| Refuted | 0 | none |
| Unverified (not re-checked) | 19 | IND-02, 03, 06, 07, 09, 10, 11, 12, 13, 14, 15, 18, 19, 20, 21, 25, 27, 28, 30 |

### Verified, corrected and reclassified items
- **IND-01 (verified).**
  - A fresh search returned multiple independent outlets dating the launch to 18 Nov 2026: Emergent, Digital Trends, TestingCatalog, Root-Nation, AF.net and Silicon Report [IV1].
  - The blog.google post "Introducing Gemini 4 Neon" (Koray Kavukcuoglu, 18 Nov) was independently found by sibling 01's check [IV2].
  - Surfaces at launch: Gemini API, AI Studio, Android Studio, Gemini for business, and the Gemini app for AI Pro/Ultra.
  - TestingCatalog had reported pre-launch that Google was preparing to release Neon on its APIs.
  - The "Nov 29" launch date in the TIKR piece is wrong. That is the date of the OpenRouter crossover.
- **IND-04 (reclassify: confirmed → corroborated/secondary).** The OpenRouter head-of-insights caution reaches us only through secondary outlets (Emergent, Teck Hustlers, The New Stack). It has no primary OpenRouter post, so "confirmed" is too strong. It was not re-checked this pass.
- **IND-05 (partially verified).**
  - The calendar check is correct: 2026-11-29 was a Sunday, and Monday 2026-11-30 was the Jefferies day.
  - However, the premise that "weekend traffic mixes on OpenRouter typically differ" has no cited source. It is an assumption, not evidence. The conclusion (weak evidence of a durable shift) still follows from IND-04 alone.
- **IND-08 (reclassify: disputed → estimate, time series).** The 17% and 11.9% figures are probably **different dates**, not conflicting measurements:
  - about 17% and #1 in the week of 23 Nov;
  - about 11.9% and #2 behind Claude Opus 5.5 (about 20.1%) by 7 Dec (sibling 04 body; not independently verified).

  Read this as a spike followed by normalisation, not as a dispute. Neither number was re-checked.
- **IND-16 (partially verified).**
  - **$3/$15 per 1M is supported by many independent pricing aggregators.** One example: the AF.net headline "Google launches Gemini 4 Neon priced at $3 per million input tokens" [IV1][IV2].
  - **Google's own Vertex pricing page showed only a placeholder row for Neon when indexed**, so the price is "corroborated (secondary)", not confirmed [IV2].
  - **The "32% lower cost per task than Carbon" claim conflicts with Artificial Analysis.** AA measures about **$6.44 vs $7.76 per index task (≈17% lower)** [IV2][IV3]. Keep 32% as an unverified vendor claim.
  - The 1M context and the four thinking levels were not re-checked.
- **IND-17 (reclassify: estimate → confirmed; note corrected).**
  - **AA's own launch article confirms the score of 61 (xhigh) and the #3 rank.** Sibling checks found it independently [IV2][IV3].
  - The two models ranked above Neon **are identified**: **Claude Fable 5.2 (max, 65)** and **GPT-6.2 Astra (max, 62)**. This answers Unresolved Question 9.
  - **The claim does not actually conflict with Google's "beats Opus 5.5 and GPT-6.2 Sol" framing.** Google picked comparators below Neon rather than the overall leaders.
  - Later AA pages show 62 (xhigh) / 60 / 55 / 44, while another AA page still shows 61, so this is a snapshot discrepancy.
  - After GPT-6.3 Astra (reported AA 64), Neon is probably #3–#4. That current rank is unverified.
- **IND-22 (partially verified; inference weakened).**
  - It is reported that rivals benchmark against Neon: OpenAI's Astra launch table includes Neon (relayed, not re-checked).
  - **But AA's independent cost data undercut "Neon sets the cost reference" at top effort.** AA has GPT-6.3 Astra (max) at about **$6.13** per index task vs Neon (xhigh) **$6.44**. Neon at "high" effort is about **$3.74** (sibling 06's check, citing AA via siblings 02/03).
  - AA also measures Neon at about **21 min per index task** ("notably slow") [IV3].
  - Neon's cost advantage therefore **depends on the effort setting**. It holds on list price ($3/$15 vs $8/$40), not uniformly on cost per task.

  Corrected wording: "Neon set a low list-price anchor for near-frontier capability. Its per-task cost advantage depends on effort level and is not uniform on independent indices."
- **IND-23 (reclassify: disputed → corroborated for the 2025 record + inference for 2026).**
  - The December 2025 "code red" is a well-documented historical record and was not disputed: Altman's memo around 1 Dec 2025, after Gemini 3 (18 Nov 2025), followed by GPT-5.2.
  - "No 2026 code red found" is a negative finding (inference). It is not a source conflict.
  - **Key caution:** the 2026 dates **exactly mirror** the 2025 ones. Gemini 3 launched 2025-11-18 and GPT-5.2 on 2025-12-11; Neon launched 2026-11-18 and GPT-6.3 Astra on 2026-12-11. That greatly raises the risk of search-result conflation (see IND-X06).
- **IND-24 (reclassify: corroborated → estimate, single relay).**
  - The 29.3% / 17.4% Reuters figures come from **one** search summary of OfficeChai. The Reuters original was not retrieved, so "corroborated" (2+ independent sources) is not met.
  - Sibling 07 cites a Reuters story via MarketScreener ("OpenAI unveils GPT-6.3 Astra as it seeks to keep pace with Anthropic", 11 Dec). That establishes Reuters covered the launch, but not these figures.
- **IND-26 (partially verified).**
  - The slowness is independently supported: AA measures about 21 min per index task [IV3], close to the 23.4 min figure (the two may come from different dates or methods).
  - The "outdated responses / refusals" reports remain anecdotal and unverified.
- **IND-29 (partially verified).** The inference is sound on the facts that were checked independently:
  - Q3 2026 Google Cloud revenue of $30.7B (+103%), reported on 28 Oct and confirmed against the SEC 10-Q in sibling 07's check [IV5], **predates** Neon.
  - Pichai credits the AI Ultra subscription doubling to the Gemini 4 launch broadly [IV2].
  - The content of the Jefferies note itself was not re-checked.

### Unverified items: conflicts and plausibility notes
- **IND-02 / IND-03.** These were not re-checked; the query was refused. They are consistent with sibling 04, which cites The New Stack, Tech Startups (30 Nov), GIGAZINE (1 Dec) and AI Matter ("51.5%"). That is not independent of this researcher's source pool. Sibling 04 adds that **Anthropic's weekly spend share among the four main providers stayed at 42–54% from October on**, which supports IND-05's "not durable" reading.
- **IND-06.** The dispute is wider than stated:
  - Sibling 04 gives **4.4T weekly tokens** (week to 2 Dec), against 3.55T here.
  - It gives **+302%** as an alternative to +261% WoW.
  - It gives about **620B/day on 9 Dec** (rank ~#10).

  Treat all of these as single-tracker estimates.
- **IND-07.** Not re-checked. Neon at 562B (to 1 Dec) is of the same order as sibling 04's ~620B (9 Dec), so the magnitude is plausible.
- **IND-10.** Not re-checked; the query was refused.
  - **Internal inconsistency:** the finding says Jefferies "reiterated Buy", but source [12]'s alternate headline says "Jefferies **upgrades** Google to $400 target". It is unresolved whether the $400 target was new or reiterated.
  - Context: $400 is roughly the 52-week high of $402.62 (sibling 07; not re-checked).
- **IND-11 (attribution conflict).** Fresh-search coverage of **Pichai's 4–5 Dec X post** (FourWeekMBA) reports "**Antigravity tokens +82%**" as a Google figure [IV2].
  - The Jefferies note is dated 30 Nov, which is *before* that post.
  - So either two different 82% figures exist (Neon daily tokens on Antigravity vs total Antigravity tokens), or the outlets conflated them.
  - Do not attribute 82% to Jefferies' own data until resolved.
  - The "Cloud revenue doubling in 2027" projection is a forecast and remains unverified.
- **IND-12.** The value is not independently confirmed. Siblings 04, 05 and 06 agree that "~32B tokens/min" appears **only in secondary summaries of the Q3 call**, not in the primary release, so it is a vendor_claim (secondary-only).
  - The QoQ growth figure is also probably understated. Google's own reported series of about 22B (Q2 2026) to about 32B (Q3 2026) implies **≈+45% QoQ**, not about 40%. Both endpoints are vendor figures.
  - GuruFocus is a weak attribution for a Google disclosure.
- **IND-13.** Not re-checked. Plausibility test: $293.74 at +4% implies a prior close of about $282.4. That is consistent with the corroborated post-Q3 close of $283.82 on 29 Oct [IV5], so the number is plausible but unverified.
- **IND-14.** This finding stays disputed. Plausibility tests (inference):
  - (a) YCharts market cap of $3.629T on 30 Nov vs $3.277T on 14 Dec, with GOOGL about $267.57 on 12 Dec (sibling 07), implies about **$296** on 30 Nov. That supports the "~$295 close" and suggests $273.10 was a stale or prior-day quote. Note $273.10 × 1.056 ≈ $288, which does not reconcile cleanly either.
  - (b) The -13.79% 30-day return is consistent with the record -12.6% drop on 29 Oct falling inside the window [IV5].
- **IND-18 / IND-19.** Not re-checked this pass. They are consistent with sibling 03 (CMP-20, CMP-21): GPT-6.2 Astra and Sol launched 2026-11-17, one day *before* Neon, and were poorly received. That fits "less than a month after a rocky GPT-6.2 launch". Reuters' headline framed Astra as keeping "pace with **Anthropic**" (via sibling 07), which supports the observation that coverage centred on Anthropic, not Google.
- **IND-20 (conflict).**
  - OpenAI's table gives Neon **61.2%** on Terminal-Bench 4.1, but **Google's own table gives 65.2%** (siblings 02/03). Aggregators report 65.15% / 63.64% / 61.20%.
  - AA's run reportedly gives Astra 66.2%, against OpenAI's 67.3%.
  - "Fable 5.2/Opus 5.5 65.8%" may merge two vendors' tables: OpenAI reports Fable 5.2 at 65.8%, and Google reports Opus 5.5 at 65.8%.

  None of these were independently re-checked.
- **IND-21.** Not re-checked. The medium-effort comparison is ambiguous: the benchmark and metric are unnamed, and as written Carbon costs 6.5× more than Astra, which "cuts against" Google. Do not use it without the original table.
- **IND-25, 27, 28.** Not re-checked; single sources.
- **IND-30.** Not re-checked. The direction is consistent with The Register (9 Dec, via sibling 03): open-weight models had about 78% of OpenRouter tokens in the week of 23 Nov, up from 31% in Dec 2025. The 66% figure's date remains unknown.

### Quantitative data corrections
| Metric | Entity | Original | Verdict / correction |
|---|---|---|---|
| AA Intelligence Index | Neon (xhigh) | 61, "estimate" | **Verified; reclassify to confirmed (AA).** Rank 3 behind Fable 5.2 (65) and GPT-6.2 Astra (62). Later AA pages show 62 |
| Cost per task vs Carbon | Neon | -32%, vendor_claim | Vendor claim stands but **conflicts with AA: about -17% ($6.44 vs $7.76)** |
| Input / output price | Neon | $3 / $15, vendor_claim | **Corroborated** by many aggregators; official page placeholder only |
| API throughput QoQ | Google | 40% | Unverified; Google's own 22B→32B series implies **≈45%** |
| Weekly OpenRouter tokens | Neon | 3.55T | Unverified; conflicts with 4.4T (week to 2 Dec, sibling 04) |
| Terminal-Bench 4.1 | Neon | 61.2% (OpenAI) | Unverified; **Google reports 65.2%**. Label it "competitor-run" |
| Permission-violation rate | Astra / predecessor | 29.3% / 17.4%, "corroborated" | Unverified; **reclassify to estimate (single relay)** |
| Coding spend share | Neon | 17% vs 11.9%, "disputed" | Unverified; most likely a time series (week of 23 Nov vs 7 Dec), not a dispute |
| Days Neon to Astra | OpenAI | 23 | **Verified arithmetic** (Wed 18 Nov to Fri 11 Dec 2026) |
| Pre-market price | GOOGL | $293.74 | Unverified; plausible (implies about a $282.4 prior close) |
| Share price in Jefferies coverage | GOOGL | $273.10 | Unverified; market-cap ratio implies about $296 on 30 Nov (inference) |

### Missed findings (added)
- **IND-X01 [confirmed, medium]** AA ranked Neon #3 at launch, behind **Claude Fable 5.2 (max, 65)** and **GPT-6.2 Astra (max, 62)**. Google's launch comparisons (Opus 5.5, GPT-6.2 Sol) left out the two models ranked above Neon [IV2][IV3].
- **IND-X02 [confirmed, medium]** AA independently measures Neon at about **$6.44 per index task, about 17% below Carbon's $7.76**, at about **21 minutes per task**. That is roughly half of Google's claimed 32% saving [IV2][IV3].
- **IND-X03 [vendor_claim, medium]** Pichai's X post (4–5 Dec) claims Neon passed **100T API tokens in about two weeks**, set a Day-1 API record, lifted **Antigravity DAU by more than 60%** and **Antigravity tokens by 82%**, and that AI Ultra subscriptions **more than doubled**. Coverage notes that Google gave no token-counting definitions or baselines. Perplexity's CEO separately reported about 1.11T Neon tokens served [IV2]. These are the strongest Neon-specific demand signals, but all are self-reported.
- **IND-X04 [corroborated, high]** Alphabet fell **12.6% on 2026-10-29** ($324.89 to $283.82), its worst day on record, after a Q3 EPS miss, **negative FCF of about -$9.1B** and a warning that 2027 capex would rise. This came three weeks *before* Neon and explains most of the -13.8% 30-day return cited in IND-14 [IV5].
- **IND-X05 [corroborated, medium]** Google routed **Gemini 4 Argon API calls to Carbon from 15 Dec**, 63 days after release. This applies to the Gemini API / AI Studio only; Argon remains GA on Agent Platform until at least 13 Oct 2027. Industry read-through: Google is consolidating its line-up around Neon and Carbon, which forces migration work on API customers [IV2].
- **IND-X06 [inference, high]** **Date-mirroring conflation risk.** Gemini 3 launched 2025-11-18 and GPT-5.2 on 2025-12-11. Neon launched 2026-11-18 and GPT-6.3 Astra on 2026-12-11. Search results about "Gemini launch → OpenAI code red → OpenAI response on Dec 11" can therefore mix the two years, as the Implicator piece in IND-23 appears to do. Basis: calendar comparison and the documented 2025 timeline [33][32].
- **IND-X07 [corroborated (secondary), medium]** Around the Neon rollout in Search AI Mode (3–4 Dec), Google reportedly also **opened Gemini 4 Carbon to AI Pro** subscribers in AI Mode. Neon is therefore not the only paid-tier Search upgrade. Sources disagree on the timing [IV2].
- **IND-X08 [estimate, low; sibling-sourced, not independently verified]** By 11–12 Dec GOOGL traded at about **$267–269**, near its 52-week low of $265.29 and about 5.8% down over five days around the Astra launch. If accurate, the Neon-linked gains on 19 Nov and 30 Nov had fully reversed by mid-December, which weakens any equity-market "Neon effect" (sibling 07: MarketScreener/Reuters, Pluang, YCharts).

### Verification sources
- [IV1] Fresh WebSearch, 2026-12-17, "Gemini 4 Neon launch November 18 2026": Emergent https://emergent.sh/news/google-launches-gemini-4-neon-next-gen-ai ; Digital Trends https://digitaltrends.com/computing/google-says-gemini-4-neon-can-hang-with-claude-opus-5-5-and-gpt-6-2-sol-for-less ; TestingCatalog https://www.testingcatalog.com/google-launches-gemini-4-neon-on-gemini-antigravity-and-apis.md and https://www.testingcatalog.com/google-prepares-to-release-gemini-4-neon-model-on-apis.md ; Root-Nation https://root-nation.com/en/news-en/it-news-en/en-google-launches-gemini-4-neon-with-carbon-quality-at-flash-speeds/ ; AF.net https://af.net/realtime/google-launches-gemini-4-neon-priced-at-3-per-million-input-tokens/ ; Silicon Report https://www.siliconreport.com/google-introduces-gemini-4-neon-for-complex-software-workflows
- [IV2] Sibling dossier 01, Independent Verification (fresh searches, 2026-12-17): blog.google https://blog.google/innovation-and-ai/models-and-research/gemini-models/introducing-gemini-4-neon/ ; AA https://artificialanalysis.ai/articles/gemini-4-neon-intelligence-gain ; pricing aggregators https://computingforgeeks.com/gemini-4-neon-pricing-api/ , https://pricepertoken.com/pricing-page/model/google-gemini-4-neon ; Google Cloud pricing https://cloud.google.com/vertex-ai/generative-ai/pricing ; Pichai usage https://9to5google.com/2026/12/04/gemini-4-neon-pushes-usage-to-all-time-highs-sundar-pichai-says/ , https://fourweekmba.com/ai-gemini-4-neon-passed-100t-api-tokens-in-two-weeks-pichai/ ; AI Mode https://fourweekmba.com/ai-google-adds-gemini-4-neon-to-ai-mode-opens-carbon-to-pro/ , https://www.androidheadlines.com/2026/12/gemini-4-neon-google-search-ai-mode-subscribers.html ; Argon https://fourweekmba.com/ai-google-retires-gemini-4-argon-63-days-after-its-release/ , https://magica.com/news/google-gemini-4-argon-api-carbon-migration
- [IV3] Sibling dossier 02, Independent Verification: AA https://artificialanalysis.ai/models/gemini-4-neon ; OfficeChai https://officechai.com/ai/gemini-4-neon-places-ahead-of-gemini-4-carbon-on-artificial-analysis-intelligence-index-becomes-googles-top-model/ ; Let's Data Science https://letsdatascience.com/news/google-releases-gemini-4-neon-ranking-third-on-artificial-an-a84bb368
- [IV4] Sibling dossier 06, Independent Verification (the AA Astra $6.13 vs Neon $6.44 / $3.74 comparison, and the secondary-only status of the 32B tokens/min figure): `/home/user/Australia-Game-/research/gemini-4-neon/dossiers/06-infrastructure.md`
- [IV5] Sibling dossier 07, Independent Verification: SEC 10-Q https://www.sec.gov/Archives/edgar/data/0001652044/000165204426000084/goog-20260930.htm ; The National (Reuters) https://www.thenationalnews.com/business/markets/2026/10/29/alphabet-google-stocks-ai/ ; Political.org https://political.org/2026/10/30/alphabet-shares-plunge-13-in-worst-day-on-record-after-earnings-miss-and-negative-free-cash-flow/ ; The Next Web https://thenextweb.com/news/google-cloud-revenue-doubles-q3-2026
- Sibling-body sources used only for conflict and plausibility checks (not counted as verification): MarketScreener/Reuters https://www.marketscreener.com/news/openai-unveils-gpt-6-3-astra-as-it-seeks-to-keep-pace-with-anthropic-ce7850d9d981f32c ; Pluang https://pluang.com/en/news-feed/openai-luncurkan-gpt-6-3-astra-lipat-tiga-batas-penggunaan ; YCharts https://ycharts.com/companies/GOOGL/market_cap ; Tech Startups https://techstartups.com/2026/11/30/google-overtakes-anthropic-in-ai-model-spending-for-the-first-time-in-2026-openrouter-finds/ ; The Register https://www.theregister.com/ai-and-ml/2026/12/09/open-weight-models-are-now-dominating-openrouter/5315656
