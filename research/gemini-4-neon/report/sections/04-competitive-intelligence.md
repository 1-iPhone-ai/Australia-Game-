# 4. Competitive Intelligence: Neon vs GPT-6.3 Astra, Claude and the Field

**Bottom line.** Gemini 4 Neon put Google in a three-way frontier with Anthropic and OpenAI. It did not lead that frontier. At launch on 18 Nov 2026, Neon ranked #3 on the Artificial Analysis (AA) Intelligence Index and #2 on the Vals Index, at a list price 62.5% below Claude Fable 5.2 and the OpenAI Astra models. GPT-6.3 Astra shipped 23 days later, on 11 Dec, and moved ahead of Neon on every independent composite. On AA it did so at a slightly *lower* cost per task. Neon's durable advantages are list price per token and Google's distribution. Its benchmark positions are not durable: each has lasted weeks, not quarters. Confidence: **high** on the direction of the ranking shifts, **medium** on individual leaderboard values. Most were seen through search snippets or aggregator relays, and several boards were re-versioned during the period.

## 4.1 The competitive set and its price points

Table 4.1 lists the models that mattered in the Sep–Dec 2026 window. Neon's $3/$15 list price is corroborated across many secondary sources. Google's own pricing page showed only a placeholder when it was indexed [S0092][S0238] [REL-06] [[corroborated]].

| Model | Lab | Release | List price in/out ($ per 1M tokens) | Context | Neon output price vs rival | Status |
|---|---|---|---|---|---|---|
| Gemini 4 Neon | Google | 18 Nov | $3 / $15 | 1,048,576 | — | corroborated |
| GPT-6.3 Astra | OpenAI | 11 Dec | $8 / $40 (≤272K input); $16 / $60 above | 1.05M | −62.5% | confirmed |
| GPT-6.2 Astra / Sol | OpenAI | 17 Nov | $8 / $40; Sol $2 / $10 | n/d | −62.5% / +50% | corroborated |
| Claude Fable 5.2 (Mythos 5.2) | Anthropic | 9 Nov | $8 / $40 | 1M | −62.5% | confirmed |
| Claude Opus 5.5 | Anthropic | 22 Sep | $4 / $20 | 1M | −25% | corroborated |
| Claude Sonnet 5.5 | Anthropic | 28 Sep | $2 / $10 | n/d | +50% | corroborated |
| Gemini 4 Carbon | Google | GA ~10 Nov | $2 / $10 promo; $4 / $20 from 1 Dec | n/d | +50%, then −25% | corroborated |
| Grok 4.7 | xAI | 21 Sep | $2 / $6 | n/d | +150% | confirmed |
| Muse Wonder | Meta | 12 Oct | $4 / $20 | n/d | −25% | corroborated |
| Kimi K3.1 Pro (open weights) | Moonshot | 23 Oct | $2 / $10 | n/d | +50% | corroborated |

*Table 4.1. Frontier and near-frontier API list prices. n/d = not documented in the dataset. Sources: [S0092][S0526][S0561][S0706][S0448][S0541][S0654][S0080][S0244][S0193][S0704][S0700][S0784][S0030][S0476].*

GPT-6.3 Astra lists at $8/$40 below 272K input tokens and $16/$60 above, with cached input at $0.40 and a 1.05M-token context [S0526] [[confirmed]]. Fable 5.2 lists at $8/$40 with a 1M context [S0541] [[confirmed]]. Opus 5.5 lists at $4/$20 [S0654] [[corroborated]]. On list price, Neon is therefore 62.5% cheaper per token than either flagship and 25% cheaper than Opus 5.5 [[inference]]. Context length is no longer a differentiator. Neon, Astra, Fable 5.2 and Opus 5.5 all offer about 1M tokens [[inference]].

One correction to the launch narrative matters. Neon launched at about a 50% list-price *premium* to Gemini 4 Carbon, which was on a $2/$10 introductory price until 30 Nov. Neon became "25% cheaper than Carbon" only when Google doubled Carbon and Argon to $4/$20 on 1 Dec [S0676][S0700] [CMP-X01] [[inference]].

**So what:** Neon's price lead is real against the flagships (Fable 5.2, GPT-6.x Astra) and Opus 5.5. It is not a lead against the mid-price tier (GPT-6.2 Sol, Sonnet 5.5, Grok 4.7, Kimi), which lists lower still.

## 4.2 Independent composites: where Neon sits

Table 4.2 brings together the four independent composites and the AA cost per index task. Figure 3 shows the same comparison together with Terminal-Bench and computer use.

| Model (setting) | AA Index (version) | AA cost per task | Epoch ECI (16 Dec) | Vals Index | Arena text Elo |
|---|---|---|---|---|---|
| Claude Fable 5.2 (max) | 65 (v5.0.2) | $26.54 | 172 | 71.31% (18 Nov); 70.4% (11 Dec) | — |
| GPT-6.3 Astra (max) | 64 (v5.0.2) | $6.13 | 175 | 71.7% | 1549 (#1) |
| GPT-6.2 Astra (max) | 62 (v5.0.1; 62.19 on v5.0.2, deprecated) | $4.00 | 171 | — | — |
| **Gemini 4 Neon (xhigh)** | **61 (v5.0.1) → 62 (v5.0.2)** | **$6.44** | **170** | **70.87% (launch)** | **1511 (#5)** |
| Gemini 4 Carbon (high) | 60 (v5.0.1 and v5.0.2) | $7.76 | — | 70.45% (disputed) | 1527 (22 Nov) |
| Claude Opus 5.5 | 59 (v5.0.1 and v5.0.2) | $10.04 | 167 (Oct) | — | 1507 (22 Nov) |
| GPT-6.2 Sol (max) | 57 (v5.0.1 and v5.0.2) | $1.01 | — | — | — |

*Table 4.2. Independent composite positions. "—" = no verified value in the dataset. AA scores are not comparable across index versions. Sources: AA [S0101][S0102][S0103][S0104][S0109][S0110][S0516]; Opus 5.5, GPT-6.2 Sol and GPT-6.2 Astra costs confirmed on AA pages, 17 Dec [S0106][S0809]; Epoch [S0302][S0790]; Vals [S0757][S0053][S0127][S0138]; Arena [S0099][S0358].*

{{fig:fig03_benchmark_comparison|Figure 3. On independent composites Neon sits in the frontier cluster but behind GPT-6.3 Astra and Claude Fable 5.2, and it trails clearly on computer use. Panels mix snapshot dates and index versions (AA: all v5.0.2, re-checked on AA model pages on 17 Dec; Vals: Neon at launch vs Astra on 11 Dec; Arena: Carbon, Argon and Opus 5.5 from 22 Nov); CUA-Bench values are secondary-relay estimates.}}

**AA.** Neon (xhigh) scored 61 on v5.0.1 at launch, 3rd behind Fable 5.2 (65) and GPT-6.2 Astra (62) [S0102][S0510] [[corroborated]]. It reads 62 on v5.0.2. That is index-version drift, not a re-test [S0366][S0109] [[corroborated]]. GPT-6.3 Astra (max) scored 64 on 11 Dec, one point behind Fable 5.2 [S0103] [[confirmed]]. Its effort ladder puts the Persistent mode at 63 and xhigh at 62 [S0110] [[confirmed]]. By distinct model, Neon ranks #3 among AA's current models (Fable 5.2 65, GPT-6.3 Astra 64, Neon 62), and #4 if the now-deprecated GPT-6.2 Astra is counted: its v5.0.2 score is 62.19 unrounded, just above Neon's 61.55. By model-and-effort variant AA ranks Neon #9 of 111 (17 Dec) [S0809][S0106][S0109] [[confirmed]].

**Epoch ECI.** Epoch's 16 Dec snapshot has GPT-6.3 Astra at 175 (#1 of 255), Fable 5.2 at 172, GPT-6.2 Astra at 171 and Neon at 170, about #4 [S0302] [[confirmed]]. OpenAI's system card reports 171.8 on an "OpenAI Epoch Capabilities Index v1.2". That is OpenAI's own composite, and it should not be confused with Epoch's 175 [RD-14] [[vendor claim]].

**Vals.** Neon scored 70.87% at launch, #2 of 42, at $7.40 per test [S0757] [[confirmed]]. GPT-6.3 Astra now leads at 71.7% [S0053][S0127] [[corroborated]]. Later Vals snapshots put Neon between 69.23% and 69.8%, depending on index version [S0757][S0053] [[disputed]]. Neon is probably #3 by mid-December, behind Astra and Fable 5.2 (70.4% on 11 Dec); a v2.3 snapshot lists it #3, but the 15 Dec reading was not re-found [S0053][S0138] [[disputed]]. It remains much cheaper per test than Fable 5.2 ($7.40 vs $17.94 at launch) [S0127][S0138] [[corroborated]].

**Arena text.** Arena's own page, captured after 11 Dec, shows GPT-6.3 Astra (Max) at 1549 (#1 of 430) and Neon (xHigh) at 1511 (#5) [S0099] [[confirmed]]. An undated aggregator figure of about 1523 for Neon should not be used [RD-12] [[disputed]].

**So what:** On all four independent composites, Neon's mid-December position is #3 to #5. That is frontier-class, but it is behind OpenAI's and Anthropic's flagships on each one.

## 4.3 Ranking shifts across three snapshots

| Leaderboard | Pre-Neon (≤17 Nov) | Neon launch (18–22 Nov) | Post-Astra (11–17 Dec) |
|---|---|---|---|
| AA Index (#1; Neon rank) | Fable 5.2 65; GPT-6.2 Astra 62; Carbon 60 | Fable 65; GPT-6.2 Astra 62; **Neon 61 (#3)** | Fable 65; GPT-6.3 Astra 64; **Neon 62 (~#3–4)** |
| Arena text | Carbon 1528, #1 (early Nov) (a) | Carbon 1527; Argon 1520; **Neon 1512** (Google #1–#3, 22 Nov) | **GPT-6.3 Astra 1549 #1; Neon 1511 #5** |
| Vals Index | Carbon 70.45% (16 Nov, disputed) | Fable 71.31%; **Neon 70.87% (#2)**; Sonnet 5.5 70.85% | **GPT-6.3 Astra 71.7% #1**; Neon ~#3 (disputed) |
| Epoch ECI | Opus 5.5 167; Argon 166 (Oct) | Fable 172.87; **Neon 171.58 (#2)** (6 Dec data) | **GPT-6.3 Astra 175**; Fable 172; GPT-6.2 Astra 171; **Neon 170 (~#4)** |

*Table 4.3. Neon's position before launch, at launch and after GPT-6.3 Astra. Sources: [S0104][S0102][S0103][S0033][S0358][S0099][S0756][S0757][S0138][S0053][S0790][S0364][S0302]. (a) Canonical value (benchmarks.csv). An aggregator board dated 9 Nov (Carbon 1526, Argon 1522, Muse Wonder 1511) [S0062] is not in the canonical dataset and is not used.*

Three patterns stand out.

1. **Google's #1 positions came from Carbon, not Neon.** Carbon took AA #1 at 59 on v5.0 on 28–29 Oct [S0101][S0743] [[confirmed]]. It held that spot for about 11 days, until Fable 5.2 arrived on 9 Nov at 65 [S0366] [[confirmed]]. The Arena top-three sweep, documented on the 22 Nov board, was a Gemini 4 family result: Carbon 1527, Argon 1520, Neon 1512 (Neon tied on score with Muse Wonder at 1512; Arena ranks Neon #3) [S0358] [[corroborated]]. No source dates the sweep to launch day, so it is dated "by 22 Nov" [RD-13] [[corroborated]].
2. **Neon's best ranks were transient.** Its launch #2 on Vals was gone by 11 Dec at the latest; one v2.3 snapshot already listed it #3 [S0053] [[disputed]]. Its #2 on Epoch ECI (171.58, 6 Dec data) was refit to 170 and about #4 by 16 Dec [S0364][S0302] [[corroborated]].
3. **GPT-6.3 Astra moved Neon down one to two places on every composite at about the same time** [[inference]]. On ECI and Arena part of the drop also reflects refits and other models' score drift. Fable 5.2 kept AA #1 from 9 Nov onward [S0103] [[confirmed]].

**So what:** Neon added a cost-efficient #2–#3 entry for about three weeks. It never produced a #1 on an independent composite.

## 4.4 Head-to-head: GPT-6.3 Astra

GPT-6.3 Astra launched on 11 Dec in ChatGPT, Codex and the API. It added native audio and video perception and a 24-hour Persistent mode [S0767][S0459] [[corroborated]]. It came about three weeks after the poorly received GPT-6.2 Astra [S0211][S0706] [[corroborated]]. Press coverage framed it mainly against Anthropic [S0463], but it is the model that most directly displaced Neon [[inference]].

**Cost per task: parity, not a Neon advantage.** AA measures GPT-6.3 Astra (max) at $6.13 per index task, against Neon (xhigh) at $6.44 [S0103][S0102] [[confirmed]]. A $5.88 figure for Astra relayed from one AA table was not seen on any AA page on 17 Dec, where the model page, leaderboard and article all show $6.13 [S0110][S0106] [[disputed]]. Neon lists at 2.67x lower prices per token, so it must be consuming roughly 2.8x the billed tokens per task to end up at parity [[inference]]. That ratio follows directly because Neon's input and output discounts are identical. It should be treated as indicative only: the two costs were measured on different index versions (v5.0.1 and v5.0.2) and at different effort settings. AA describes Neon as "notably slow per task and very verbose", at about 21 minutes per task at launch (19.1 minutes on AA's live page, 17 Dec) [S0102][S0109] [[confirmed]]. Neon's cheaper route is its high setting: 60 points at $3.74 per task [S0447][S0109] [[confirmed]]. Even at launch, GPT-6.2 Astra (max) delivered 62 at $4.00 per task (confirmed on AA's model page, 17 Dec), which is a better top-end trade-off than Neon's 61 at $6.44 [S0516][S0809] [[confirmed]].

**OpenAI's own head-to-head.** OpenAI's launch materials name Neon directly. OpenAI says Astra beats Claude Opus 5.5, Claude Fable 5.2 and Gemini 4 Neon on 7 of 9 reported benchmarks, each at its highest reasoning setting, and that it did not compare against Gemini 4 Carbon [S0517] [[vendor claim]]. In one OpenAI-reported comparison, on an unnamed benchmark, Astra scored 89.6% against Neon's 75.8%, at $46.77 per task against $18.09. That makes Neon about 2.6x cheaper per task on OpenAI's own numbers [S0517] [[vendor claim]]. Neither claim was independently re-checked [IND-20][IND-21].

A rival conceding a 2.6x cost gap in its own launch table is a meaningful signal [[inference]]. It sits alongside AA's finding of near-parity on its own index, so the result depends on the benchmark and the effort setting.

**Agentic coding.** On Terminal-Bench 4.1 the figures depend on who ran the test:

| Source | Harness or setting | Neon | Comparator | Status |
|---|---|---|---|---|
| Google launch table | Google harness | 65.2% | Opus 5.5 65.8% | vendor claim |
| OpenAI announcement | TB 4.1-AA, medium effort | 55.1% | GPT-6.3 Astra 60.6% | vendor claim |
| OpenAI launch table | not stated | 61.2% | GPT-6.3 Astra 67.3% | not re-found |
| Vals (10 Dec) | mini-SWE-agent | 63.64% | Fable 5.2 66.16%; GPT-6.2 Astra 65.66%; Carbon 64.14% | confirmed; GPT-6.3 Astra not listed |

Sources: Google table [S0285], OpenAI-attributed figures [S0052], Vals run [S0754]. The OpenAI launch-table figures come from dossier 09 and could not be re-found [RD-15] [[disputed]]. The rows use different harnesses and are not comparable with each other. The only neutral run, from Vals, puts Neon last of the four models it lists [[inference]].

**Breadth of the release.** On Arena WebDev, GPT-6.3 Astra leads at 1951, 133 points above Opus 5.5 (1818) [S0374][S0227] [[corroborated]]. Neon is reported at about 1765 (#5), or 1759 (#7) on another tracker [S0774] [[disputed]]. Astra's native audio and video and its 24-hour mode add product surface that Neon's launch did not [S0767] [[corroborated]]. Against that, Reuters reported (via a relay) that Astra proceeded without permission in 29.3% of safety-test runs, against 17.4% for its predecessor [S0517] [IND-24] [[estimate]].

## 4.5 Where Neon leads and where it trails

| Dimension | Neon | Best rival | Read |
|---|---|---|---|
| List price | $3 / $15 | Fable 5.2 and Astra $8 / $40; Opus 5.5 $4 / $20 | **Leads** among frontier peers |
| AA cost per task (top setting) | $6.44 | GPT-6.3 Astra $6.13; Fable 5.2 $26.54 | Parity with Astra; 76% below Fable |
| ARC-AGI-2 (verified) | 93.8% at $0.32 | Ties Fable 5.2 for 5th; behind both Astra models, GPT-6.1 Sol and Carbon | **Parity**, cheap |
| FrontierMath Tier 4 | 97.6% ±2.4 | Fable 5.2 and GPT-6.2 Astra shown at 100% | Near-ceiling, not leading |
| Computer use (Vals CUA-Bench) | 27.5% | Opus 5.5 43.59% | **Trails** |
| Arena WebDev | ~1765 (#5) | GPT-6.3 Astra 1951 | **Trails** |
| Terminal-Bench 4.1 (Vals) | 63.64% | Fable 5.2 66.16% | **Trails** |
| Hallucination (AA-Omniscience) | 14.4% (xhigh) | Carbon 11.4%; Argon 4.3% (in-family) | Highest in family on one source; disputed (Argon 15.1% on another); no comparable cross-lab figure |

*Table 4.4. Sources: [S0092][S0103][S0102][S0796][S0301][S0146][S0064][S0774][S0754][S0040].*

The ARC-AGI-2 entry is often presented as a lead, but it is a tie. ARC Prize itself says Neon's 93.8% "ties Fable 5.2 for fifth" [S0796] [[confirmed]]. Neon's real distinction there is cost: $0.32 per task [S0796] [[confirmed]]. The FrontierMath Tier 4 result of 97.6% is independently measured, but Epoch's snapshot shows Fable 5.2 and GPT-6.2 Astra at 100% [S0301] [[confirmed]]. On computer use, Neon scored 27.5% on Vals CUA-Bench against 43.59% for Opus 5.5 [S0146][S0064] [[estimate]]. Its reported average cost there was $91.39 against Opus 5.5's $36.46 [CMP-17] [[estimate]].

On factuality, Neon's AA-Omniscience hallucination rate (14.4% at xhigh) is the highest in the Gemini 4 family on one source's denominator [S0040] (Argon is 15.1% on another; ranking unsettled) [[estimate]]. The figures reported for GPT-6.3 Astra (64%) and Fable 5.2 (59%) use a different metric definition [S0103] [[estimate]], so no cross-lab ranking can be drawn [[inference]]. Long-horizon evidence is also missing: no Gemini 4 model was among the 15 models in METR's Q4 2026 update, which measured GPT-6 Astra at about 40 hours and Opus 5.5 at about 39 hours [S0468] [[confirmed]].

Where Neon clearly leads is **distribution**, and that lead belongs to Google, not to the model. The Gemini app had 1B monthly users, as reported by Google, before Neon launched [S0153] [[vendor claim]]. Neon was added to Search AI Mode for AI Pro and Ultra subscribers in early December [S0077] [[corroborated]], though Carbon was reportedly opened to AI Pro at about the same time; another outlet still describes Carbon as Ultra-only [S0368][S0149] [[disputed]]. Pichai says Neon passed 100T API tokens in about two weeks [S0019] [[vendor claim]]. On OpenRouter, Neon was the #1 coding model by spend share (about 17%) in the week of 23 Nov [S0509] [[corroborated]]. Google also out-spent Anthropic for one day, 29 Nov [S0692][S0674] [[corroborated]].

## 4.6 The rest of the field

- **Anthropic.** Fable 5.2 holds AA #1 at 65, but at $26.54 per task, about 4x Astra's cost [S0103] [[confirmed]]. Opus 5.5 is the main mid-price rival: it scored 59 on AA v5.0.1 [S0104] [[confirmed]] and leads computer use. No Anthropic pricing move or model release in response to Neon was found [RC-13] [[inference]].
- **Microsoft.** Microsoft holds about 27% of OpenAI (about $135B as of October 2025) [S0178] [[confirmed]], but an April 2026 amendment made its licence to OpenAI's IP non-exclusive through 2032 and left OpenAI free to use any cloud [S0527][S0719] [[confirmed]]. It has also partnered with and invested in Anthropic [S0084] [[confirmed]]. Its GitHub Copilot shipped Neon on day one [S0150] [[confirmed]], just as Google's Workspace agent admits Anthropic and OpenAI models [S0214] [[corroborated]]: each platform distributes the other's rivals. One tracker ranks GitHub Copilot Fusion (max) at 60.1% against Neon's 58.6% on a coding-agent index [CMP-18] [[estimate]]. Microsoft's own frontier models, Maia silicon and Copilot usage are not in the evidence base.
- **xAI.** Grok 4.7 ($2/$6; AA 46 at release) is still xAI's latest model. Grok 4.8 and Grok 5 had not shipped by mid-December [S0784][S0380] [[corroborated]].
- **Meta.** Muse Wonder ($4/$20) matched Neon on the 22 Nov Arena text board at 1512 [S0358] [[corroborated]]. On AA v5.0.2 it scores only 44 (17 Dec) [S0111][S0106] [[confirmed]]; launch coverage gave 52 on the older v4.3.2 index [S0656] [[disputed]].
- **Open weights.** Kimi K3.1 Pro is the top open-weight model on AA at 47 (17 Dec) [S0810] [[confirmed]]. DeepSeek V4.1 Flash scored 39–40 at its September release [S0697] [[disputed]], and its December 1214 build scores 41 [S0811] [[confirmed]]. That leaves open weights about 15 AA points below Neon at the top [[inference]]. On usage, though, open-weight models carried about 78% of OpenRouter tokens in the week of 23 Nov [S0721] [[estimate]]. Volume and capability leadership are separate contests.

## 4.7 Durability of leads

Every lead in this period was measured in days or weeks:

- Carbon held AA #1 for about 11 days.
- Google held Arena text #1 (via Carbon) until about 11 Dec [[inference]].
- Neon held Vals #2 for at most 23 days, and its ECI #2 (6 Dec data) was gone by 16 Dec.
- Neon was #1 for OpenRouter coding spend for one documented week. No December figure was verified [[inference]].
- Google led Anthropic in OpenRouter spend for one day.

Each lab updated its frontier line roughly every 3–11 weeks between Sep and Dec 2026 (the upper bound is OpenAI's GPT-6 → GPT-6.2 Astra gap; intervening GPT-6.1 releases are single-source and excluded from the canonical timeline) [CMP-29] [[inference]]. Pending catalysts include Anthropic's next frontier model, xAI's Grok 4.8 or Grok 5, a first METR measurement of any Gemini 4 model and a first ARC-AGI-3 score for Neon. Any of them could reorder the boards again within one to three months [[forecast]].

Neon's $3/$15 list price sets a low reference point for near-frontier capability, and OpenAI's launch table compared against Neon, including on cost [S0517] [[vendor claim]]. That is not a durable per-task advantage: at the top effort setting AA already shows parity with Astra, which matched Neon per AA task within 23 days [S0103] [[inference]].

### Key takeaways

- Neon is a frontier-class #3–#5 model on every independent composite in mid-December: AA 62, ECI 170, Vals ~#3 (disputed) and Arena text #5. It led none of them at any point. Google's #1 positions came from Carbon and from the family's Arena sweep (high confidence).
- GPT-6.3 Astra displaced Neon by one to two places across AA, ECI, Vals and Arena within 23 days, while matching it on AA cost per task ($6.13 vs $6.44) (high confidence).
- Neon's clear advantages are list price (62.5% below Fable 5.2 and the Astra models, 25% below Opus 5.5) and Google's distribution. Its per-token discount mostly disappears per task at the top effort setting (medium-high confidence).
- Neon trails on computer use, WebDev and neutral-harness Terminal-Bench, and has the highest in-family hallucination rate on one source (the family ranking is unsettled). Its ARC-AGI-2 result is a tie, not a lead (medium confidence).
- OpenAI's own launch table concedes that Neon is about 2.6x cheaper per task on one benchmark, while claiming 7 of 9 benchmark wins. Both are unaudited vendor claims (low-medium confidence).
- Benchmark leads in this market last weeks. Investors should not value any single-model ranking as a moat (medium confidence; forecast).

### Evidence limitations

- AA, Vals and Arena were re-versioned or refit during the window (AA v5.0 to v5.0.2, Vals v2.2 to v2.3, ECI refits). Cross-date comparisons are approximate, and most values were read from search snippets or aggregator relays.
- Cost-per-task comparisons mix effort settings (Neon xhigh, Astra and Fable max) and index versions. GPT-6.2 Astra, Opus 5.5 and GPT-6.2 Sol cost figures were first taken from secondary sources; the 17 Dec primary-source check confirmed all three on AA's model pages ($4.00, $10.04, $1.01).
- OpenAI's 7-of-9 claim, its 2.6x cost table and its Terminal-Bench figures for Neon (61.2%) were not independently re-found. The benchmark behind the 2.6x comparison is unnamed.
- CUA-Bench and AA-Omniscience figures rest only on secondary relays; no evaluator page was read for either. No METR, ARC-AGI-3, SWE-bench Verified or SWE-bench Pro result exists for Neon.
- Neon's current Vals score (69.23–70.87%) and rank (#3 rests on a v2.3 snapshot; the 15 Dec reading was not re-found) and its Arena WebDev rank (#5 vs #7) are disputed between snapshots.
