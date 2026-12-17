# 10. Economics of Intelligence: Value Creation, Capture and Retention

**Bottom line.** Google creates more AI value than it captures, but it keeps more of what it captures than any independent lab. Vertical integration does not close the gap between value created and value captured at the model and consumer layers. What it does is let Alphabet earn a toll at the infrastructure layer, including from rivals, and back the build-out with the ad engine and the balance sheet. The "Supernova Paradox" holds in the short run: cheaper, better and more widely distributed models coincide with slower Search monetisation and negative free cash flow (−$5.85B to −$5.9B in Q2 2026, −$9.07B in Q3). Our scenario model, which pairs higher growth with higher capex by construction, illustrates how the paradox could persist to 2030; it is not independent evidence for it. Whether the paradox is temporary depends on Cloud backlog conversion and capex discipline. Neon has not yet changed it. **Confidence: medium.** The direction is well evidenced. The magnitudes rest on undisclosed unit economics and on our own forecasts.

## 10.1 Framework and operational definitions

We treat the six dimensions as testable propositions. Each one gets an observable proxy, because Google discloses no AI-specific P&L.

| Dimension | Operational definition | Proxies used here |
|---|---|---|
| Value creation | Useful AI output delivered to users, whether or not it is paid for | Capability rank, users, tokens served, price per unit of intelligence |
| Value capture | Share of that value turned into provider revenue | List price vs peers, paid tiers, AI Mode monetisation, Cloud revenue |
| Value retention | Share of captured revenue kept as operating profit or cash after paying suppliers | Segment margins, FCF, payments to compute partners |
| Ownership | Control of the layers the value flows through | Figure 9 layer matrix |
| Scalability | Ability to serve rising demand at falling unit cost | Token growth, serving-cost trend, compute pipeline |
| Time sovereignty | Control over the clocks that govern one's AI business (release, capital, compute, regulatory, payback) rather than having them set by capital markets, suppliers, partners or courts. Defined and tested in Section 10.6a | Release cadence and slips, funding sources, owned vs contracted capacity, litigation and contract horizons, backlog conversion |

*Table 10.1. Operational definitions. All scores in this chapter are analyst judgements [[inference]].*

We test three hypotheses:

- **H1, the Capture Gap.** The economic value a model creates for users is much larger than the revenue its provider captures. The causes are price compression, free tiers, weaker monetisation of AI answers, and consumer surplus.
- **H2, the Supernova Paradox.** The brighter the model (cheaper, more capable, more widely distributed), the more it can burn its owner's economics. This happens through Search cannibalisation, commoditised tokens and capex that absorbs cash.
- **H3, value-chain capture.** Vertical integration lets Google capture and retain more value than independent labs.

## 10.2 The AI value chain: where margin sits today

Figure 9 (Chapter 9) scores Google 3 ("owned at scale") on six of seven layers and 2 on enterprise distribution. OpenAI scores 1 on custom silicon and on cloud. Anthropic scores 0 on silicon and on cloud; Chapter 9 argues both Anthropic cells should be 1 [[inference]]. The reported financials show where margin actually lands.

- **Cloud and compute.** Google Cloud earned $11.1B of operating income on $30.7B of revenue in Q3 2026. Its margin rose from 23.7% to 36.2% year on year [S0702][S0442] [[corroborated]]. Google began selling TPU systems into customers' own data centers, with first revenue in Q2 2026 [S0487][S0720][S0573] [[corroborated]]. Anthropic, its strongest model rival, is among the buyers of TPU capacity: more than 1 GW in 2026 and "multiple gigawatts" from 2027 [S0082][S0083][S0420] [[corroborated]].
- **The legacy ad engine.** Google Services earned $39.16B of segment operating income in Q3 2026 [S0666] [[corroborated]]. Cloud therefore made about 22% of combined segment profit, and the ad-led Services business about 78% [[inference]]. The pre-AI profit pool still underwrites most of the AI build-out, with the balance drawn from accumulated cash since Q2 2026 [[inference]].
- **Models.** This layer is the squeezed middle. Anthropic, with premium pricing and enterprise-coding pull, ran an H1 2026 operating loss of only about $0.69B on $16.29B of revenue. It also spent about $9B on compute and infrastructure [S0357] [[corroborated]], much of it bought from cloud suppliers such as AWS and Google [S0083] [[inference]]. OpenAI is forecast to burn about $25B in 2026 and $57B in 2027 [S0707][S0684] [[forecast]].
- **Apps and subscriptions.** Paid conversion is thin. OpenAI reported 50M paying subscribers against 900M weekly users in February 2026, about 5.6% [S0650] [[vendor claim]]. Google does not disclose AI Pro or AI Ultra subscriber counts.

We flag one disagreement with the Figure 9 scores. Google's "monetisation engine" score of 3 describes the classic ad engine. In AI surfaces the engine is weaker (Section 10.3), so 3 overstates Google's AI-native monetisation [[inference]].

**So what.** Today the margin sits at the two ends of the chain: compute and cloud at the bottom, and the legacy ad franchise at the top. Google owns both. The independent labs own the middle, where pricing power is contested.

## 10.3 Hypothesis 1: the Capture Gap

**Value creation is large and partly unpriced.** Neon lists at $3/$15 per 1M input/output tokens, against $8/$40 for GPT-6.3 Astra and Claude Fable 5.2 [S0092][S0383][S0526][S0541] [[corroborated]]. That is 62.5% less per token [[inference]]. On the Artificial Analysis (AA) Intelligence Index, Neon scores 61–62 (61 at launch on v5.0.1, 62 on v5.0.2) against 64 for Astra and 65 for Fable [S0102][S0109][S0103] [[confirmed]]. AA's cost per Intelligence Index task is $6.44 for Neon (xhigh) and $26.54 for Fable (max) [S0102][S0103] [[confirmed]]. A buyer therefore gets most of Fable's measured capability for about a quarter of the cost. Most of that difference is surplus that stays with the buyer [[inference]]. Against GPT-6.3 Astra, which scores higher at a similar per-task cost ($6.13), there is no such surplus; the gap reflects Anthropic's premium pricing as much as Google's [S0103] [[inference]]. Free distribution widens the gap. Gemini 4 Hydrogen ships with a free API tier and is the default model in Search AI Mode [S0162][S0764][S0077] [[corroborated]]. Google reports about 1B Gemini app MAU [S0153] [[vendor claim]].

**Capture is weakest where usage is largest.** On the Q3 2026 call, management cited "the lower monetization we were seeing in AI Mode" as one cause of the Search slowdown [S0581][S0189] [[corroborated]]. Search & other grew 12% to $63.35B, only $79M above Q2 [S0769][S0547] [[corroborated]], and paid clicks grew 8% [S0189][S0470] [[corroborated]]. Over the same quarter Google said query growth was the highest in five years [S0586][S0547] [[vendor claim]]. If query growth exceeded Search revenue growth of about 12% (Alphabet did not quantify it), revenue per query fell; revenue per paid click rose about 4% [S0189][S0581] [[inference]]. Third-party studies estimate that AI Overviews cut organic click-through by about 40–58%. Pew measured click rates of 8% with an AI summary vs 15% without [S0701][S0771][S0279] [[estimate]]. Fewer clicks reduce the inventory that classic Search monetises.

**Google is fighting the gap at the token layer, not widening it.** The evidence does not show Google leading a price war.

- On 1 December, Argon and Carbon moved from a $2/$10 promotion to $4/$20 list [S0700][S0676] [[corroborated]].
- Hydrogen, at $1.50/$7.50, costs three times Gemini 3 Flash's $0.50 input price and twice Gemini 3.7 Flash's $0.75 promotional input price [S0282][S0648][S0160] [[corroborated]].
- Neon has no free API tier and is paywalled on consumer surfaces [S0092][S0504] [[corroborated]].
- Per AA task, Neon's revenue is close to Astra's ($6.44 vs $6.13) despite the lower token price, because Neon uses more tokens [S0102][S0103] [[disputed]] (one AA table gives Astra $5.88).

The compression comes from the market around Google. Open-weight models handled about 78% of OpenRouter tokens in the week of 23 November, up from 31% in December 2025 [S0721] [[estimate]]. Claude Haiku 5.5 is reported at about $0.10/$0.50 [S0244][S0078] [[estimate]].

**Verdict on H1: supported, with a split.** The gap is large in consumer Search and the free tiers, where Google's distribution is greatest. It is narrower in the paid API and Cloud, where Google is raising prices. Neon itself sits on the paid side of that split. Its role is to narrow the gap through API revenue and AI Pro upsell, not to widen it [[inference]]. **Confidence: medium-high** on direction. The size of the gap cannot be measured: no source quantifies consumer surplus or AI Mode revenue per query.

## 10.4 Hypothesis 2: the Supernova Paradox

We test three channels through which a brighter model could burn its owner's economics.

1. **Search cannibalisation: supported at the Alphabet level, not attributable to Neon.** The Q3 evidence above predates Neon. Neon reaches AI Mode only as an opt-in for AI Pro and Ultra subscribers, so the cannibalisation channel runs mainly through the free Hydrogen default [S0077][S0020] [[corroborated]].
2. **Token commoditisation: mixed.** Open-weight share and low-end prices point to commoditisation (Section 10.3). Google's December price rises and the Hydrogen price step show it can still hold price in the near-frontier tier [[inference]].
3. **Capex absorbing cash: strongly supported.** FCF was −$5.85B to −$5.9B in Q2 2026 [S0580][S0735] [[corroborated]], which the financial re-verification identifies as Alphabet's first negative quarter (earlier dossiers placed it in Q3) [[disputed]]. It was −$9.07B in Q3 [S0544] [[corroborated]]. Q3 capex was $51.4B against Cloud operating income of $11.1B, a ratio of about 4.6x [S0442] [[inference]]. The 2026 guide is $195–205B, and 2027 capex will "increase significantly" [S0621][S0573] [[vendor claim]]. Google reports that serving unit costs fell 78% over 2025 [S0572][S0739] [[vendor claim]]. The saving has been reinvested in more capacity, not returned as cash.

The scenario model puts illustrative numbers on the paradox. It does not test it, because its capex paths are set exogenously and rise with growth (Chapter 13).

| Scenario (2026–2030) | Cum. capex | Cum. FCF | 2030 revenue | 2030 FCF | Incr. revenue per capex $ | Implied simple payback |
|---|---|---|---|---|---|---|
| Conservative | $1,040B | −$38B | $706B | $26B | 0.29 | ~10.7 yrs |
| Base | $1,380B | −$61B | $924B | $51B | 0.38 | ~7.0 yrs |
| Accelerated | $1,680B | −$93B | $1,126B | $52B | 0.43 | ~5.7 yrs |

*Table 10.2. This report's scenario model (models/scenario_outputs.json). "Incremental revenue per capex dollar" = (2030 revenue − 2025 revenue of $402.8B) ÷ cumulative 2026–30 capex. "Implied simple payback" = 1 ÷ (that ratio × 2030 OCF margin of 32%, 38% and 41%). It ignores depreciation, timing and non-AI growth. All values are [[forecast]] or [[inference]].*

Three readings follow [[inference]].

- **The model illustrates the paradox; it does not prove it.** Our scenarios are constructed so that higher growth requires higher capex; under that assumption the paradox persists to 2030. This illustrates the paradox; it is not independent evidence for it [[inference]]. The accelerated scenario has the highest revenue growth and the most negative cumulative FCF (−$93B). Its 2030 FCF ($52B) is barely above the base case ($51B). Its "Google stays #1" label is a non-modelled overlay and plays no part in the FCF arithmetic.
- **The paradox is a J-curve, not a death spiral.** FCF turns positive by 2029 in every scenario. Each extra capex dollar buys more revenue in the stronger scenarios (0.43 vs 0.29), so returns improve with success. They just arrive late.
- **Capex discipline matters as much as model quality.** In the sensitivity analysis, ±15% capex moves base-case 2030 FCF by ±$45B. ±10pp of annual Cloud growth moves it by −$39B/+$49B. ±3pp of Search growth moves it by only about ±$14–15B (models/sensitivity_fcf2030.csv) [[forecast]].

**Verdict on H2: supported as a near-term phenomenon.** The evidence is observed: FCF of −$5.85B to −$5.9B in Q2 and −$9.07B in Q3 2026, and Q3 capex of $51.4B against $40.58B of operating income [S0580][S0544][S0586] [[corroborated]]. The scenario model only illustrates how the paradox could resolve; whether it is a structural trap cannot be tested on current data. **Confidence: medium.**

## 10.5 Six-dimension scorecard

| Dimension | Score | Key evidence | Neon-specific? |
|---|---|---|---|
| Value creation | **High** | Near-frontier capability at 62.5% lower per-token price; ~1B app MAU [S0153] [[vendor claim]]; nearly 32B API tokens/min in Q3 [S0153] [[vendor claim]]; Neon at 100T tokens in ~2 weeks [S0019] [[vendor claim]] | Partly: price-performance and token milestone |
| Value capture | **Medium** (Cloud high, consumer low) | Cloud +103% to $30.7B [S0702] [[corroborated]]; AI Mode "lower monetization" [S0581] [[corroborated]]; Ultra subs "more than doubled" since the Gemini 4 launch, no baseline [S0019][S0512] [[vendor claim]] | Marginal: AI Pro upsell; the Ultra claim is Gemini 4 family-level |
| Value retention | **Medium** | Cloud margin 36.2% [S0442] [[corroborated]]; FCF negative in Q2–Q3 [S0580][S0544] [[corroborated]]; TPU capacity sold to Anthropic | No |
| Ownership | **High** | All seven layers (Figure 9); only lab with its own silicon, cloud and ad engine | No |
| Scalability | **High** (financially constrained) | Serving cost −78% in 2025 [S0572] [[vendor claim]]; backlog $560.8B [S0587] [[confirmed]]; capex at about 40% of 2026E revenue in our model [[forecast]] | No |
| Time sovereignty | **Medium-high** on the five corporate clocks; agent horizon unmeasured | Controls the capital and compute clocks best of the three, though FCF turned negative and the stock fell 12.6% on the capex print [S0544] [[corroborated]]; weakest on the regulatory clock; the reported 3.5 Pro delay [S0209][S0125] [[disputed]] shows imperfect control of its release clock (Section 10.6a) | No |

*Table 10.3. Google scorecard. Scores are [[inference]].*

| Dimension | Google | OpenAI | Anthropic |
|---|---|---|---|
| Value creation | High | High: ~1.2B WAU [S0359] [[vendor claim]]; Astra AA 64 [S0103] [[confirmed]] | High: Fable AA 65 [S0103] [[confirmed]]; 58% of enterprises rely most on Claude for coding [S0763] [[estimate]] |
| Value capture | Medium | Medium: $50–70B run-rate [S0117][S0492] [[disputed]]; ~5.6% paid conversion | High: ~$80–81B run-rate [S0576] [[estimate]]; $8/$40 premium pricing |
| Value retention | Medium | Low: −$278–280B cumulative FCF 2026–30 [S0222] [[forecast]]; revenue-share payments to Microsoft through 2030, subject to a cap [S0527][S0719] [[confirmed]] | Medium: H1 operating loss ~$0.69B; compute bought mainly from AWS and Google [S0357][S0083] [[corroborated]] |
| Ownership | High | Low: rents most compute; ~$1.4T commitments over ~8 years (Nov 2025 report) [S0349] [[estimate]] | Low: no silicon or cloud; Amazon and Google hold non-voting Class N shares [S0242] [[corroborated]] |
| Scalability | High | Medium: capacity depends on partners' build-outs | Medium: TPU capacity from 2027 [S0083] [[confirmed]]; Broadcom's filing, as reported, ties extra capacity to commercial performance [S0326][RC-11] [[corroborated]] |
| Time sovereignty (Section 10.6a) | Medium-high | Low: dependent on capital raises ($122B at $852B) [S0523] [[confirmed]] and partner-built capacity | Medium: IPO capital [S0696] [[corroborated]] and near operating break-even, but compute timing set by suppliers |

*Table 10.4. Comparative scores [[inference]]. Run-rates are unaudited and defined differently. Anthropic's H1 net loss of ~$80.7B is dominated by ~$72.4B of non-cash revaluation and should not be read as cash burn [S0357] [[corroborated]].*

Anthropic captures the most per unit of capability. OpenAI retains the least. Google creates value at the greatest scale and retains it most securely, but captures it least efficiently in AI-native surfaces [[inference]].

## 10.6 Hypothesis 3: does vertical integration let Google capture and retain more?

**Retention: yes.** Alphabet is the only one of the three whose frontier-AI spending is backed by a large, profitable legacy business ($40.58B Q3 operating income) [S0586] [[confirmed]] and a balance sheet that can absorb negative FCF. Since Q2 2026, however, capex has exceeded operating cash flow (FCF −$5.85B to −$5.9B in Q2, −$9.07B in Q3), so the build-out is partly funded from accumulated cash [S0580][S0544] [[inference]]. OpenAI, by contrast, is forecast to burn about $25B in 2026 [S0707] [[forecast]]. It earns margin on rivals' success: Anthropic's compute spend flows partly to Google Cloud, and Alphabet holds Anthropic equity [S0082][S0242] [[corroborated]]. This "toll plus hedge" position makes Google's economics less dependent on winning the model race.

**Capture: no, not at the model layer.** Integration does not let Google charge more for intelligence. Its near-frontier model is priced 62.5% below rivals per token. Google's daily OpenRouter spend passed Anthropic's for a single day (29 November) [S0692] [[corroborated]]. Claude still led enterprise coding 58% to 5% [S0763] [[estimate]]. Google's own Workspace agent platform now lets admins add Anthropic and OpenAI models [S0214][S0779] [[corroborated]]. That is a concession that customer lock-in runs through the platform, not the model [[inference]].

**The cost of integration is that Google carries the capex.** Independent labs push capital intensity onto suppliers through leases and commitments; Anthropic's are reported at $265.6B or $417B [S0231] [[disputed]]. Alphabet carries it on its own cash-flow statement [[inference]].

**Verdict on H3: partially supported.** Vertical integration raises retention and resilience. It does not raise capture per unit of intelligence. **Confidence: medium-high.**

## 10.6a Time sovereignty: who controls the clock?

**Definition.** Time sovereignty is the degree to which a company sets the timing of its own AI business, rather than having it set by capital markets, compute suppliers, partners or courts. We break it into five clocks: when models ship (release), when money is available (capital), when capacity arrives (compute), when legal and contractual constraints bind (regulatory and contractual), and when investment pays back (payback). We use this corporate reading because it links directly to retention and funding. An alternative reading, control over long-horizon autonomous work (agent horizon), is scored separately below.

| Clock | Google | OpenAI | Anthropic |
|---|---|---|---|
| Release | **Medium.** Four Gemini 4 models in 49 days [CMP-23] [[corroborated]], but Gemini 3.5 Pro was reported months late and never shipped [S0491][S0513] [[disputed]] | **Medium-high.** GPT-6 (4 Sep), GPT-6.2 (17 Nov), GPT-6.3 (11 Dec) [S0294][S0706][S0526] [[corroborated]] | **Medium.** Four models 22 Sep–9 Nov [S0654][S0541] [[corroborated]]; next frontier pretraining reportedly moved to January (single source) [RC-13] [[estimate]] |
| Capital | **High, strained.** Q3 operating income $40.58B, but FCF negative since Q2 [S0586][S0580][S0544] [[corroborated]] | **Low.** $122B raise at $852B [S0523] [[confirmed]]; ~$25B 2026 burn [S0707] [[forecast]] | **Medium.** IPO capital; H1 operating loss ~$0.69B [S0696][S0357] [[corroborated]] |
| Compute | **High.** Owned TPUs and data centers; 2026 capex $195–205B [S0573] [[corroborated]] | **Low.** Stargate Abilene ran 0.3–0.6 GW in April 2026 [S0303] [[estimate]] | **Low-medium.** Multi-GW TPU capacity mostly from 2027 [S0083] [[confirmed]]; Broadcom's filing, as reported, ties extra capacity to commercial performance [S0326][RC-11] [[corroborated]] |
| Regulatory and contractual | **Low-medium.** Search appeal ruling unlikely before 2027 [RB-08] [[forecast]]; six-year ad-tech remedies [S0506] [[corroborated]]; EU probe open since Dec 2025 [S0647] [[corroborated]] | **Medium.** Payments to Microsoft through 2030, capped; IP licence to 2032 [S0527][S0719] [[confirmed]] | Not researched; no comparable case found |
| Payback | **Medium.** Just over 55% of the $560.8B backlog due within ~24 months [S0587] [[confirmed]]; simple payback 5.7–10.7 years in our model (Table 10.2) [[forecast]] | **Low.** Cumulative FCF of −$278–280B over 2026–30 [S0222] [[forecast]] | **Unclear.** Compute commitments of $265.6B or $417B [S0231] [[disputed]]; no payback disclosure |
| *Agent horizon (alternative reading)* | *Unmeasured.* No METR measurement of any Gemini 4 model [S0468] [[inference]]; Neon took ~21 minutes per AA task at launch (19.1 on 17 Dec), a latency measure, not a horizon [S0102] [[confirmed]] | *Vendor-claimed lead.* GPT-6.3 Astra launched a 24-hour Persistent mode [S0767] [[vendor claim]] | *Not in evidence base* |

*Table 10.5. Time sovereignty by clock. Scores are analyst judgements [[inference]].*

**Reading.** On the corporate reading, Google controls three of the five clocks better than either lab (capital, compute and, through the backlog, payback). It is the most exposed of the three on the regulatory clock and does not control the release clock: Carbon's AA #1 lasted about 11 days [S0101][STR-07] [[corroborated]]. We therefore move Google from Medium to **Medium-high** in Tables 10.3 and 10.4, and leave OpenAI (Low) and Anthropic (Medium) unchanged. On the agent-horizon reading no independent measurement exists for any of the three, so we do not score it; on vendor claims alone OpenAI would lead [[inference]]. **Confidence: low-medium.**

## 10.7 Can Google achieve technological advancement and sustainable returns simultaneously?

**Not yet, and not through Neon alone.** The evidence shows Google achieving the two in sequence, not at the same time. In 2026 it achieved technological advancement: four Gemini 4 models in seven weeks, and near-frontier capability at a per-token price 62.5% below the two frontier leaders. Over the same period financial returns fell: operating margin dropped from 36.1% in Q1 2026 to 31.8% in Q3, and FCF was negative in Q2 and Q3 [S0184][S0586][S0544] [[corroborated]]. Our base case reaches both by 2029–2030. It requires three conditions [[forecast]]:

1. Cloud converts its $560.8B backlog, just over 55% of which is expected within about 24 months [S0587] [[confirmed]].
2. AI Mode monetisation closes part of the gap with classic Search.
3. Capex plateaus near $300B rather than rising further.

Leading indicators to watch:

- the Q4 2026 Cloud margin;
- Search & other growth relative to query growth;
- the first 2027 capex figure;
- any disclosure of AI Pro and Ultra subscriber counts or AI Mode revenue per query.

**Verdict on Neon.** Neon did not by itself fundamentally strengthen Google's AI position. It is an incremental capability release (Carbon-level, #3 on AA at launch, #3–4 by mid-December) and a meaningful pricing and distribution release. The structural strengthening belongs to the Gemini 4 family (Argon/Carbon) and Alphabet-level assets that predate it; conversion into sustainable economic advantage is unproven, with Q4 2026 results the first test [[inference]]. **Confidence: medium.**

**So what.** Google's economic advantage is staying power, not capture efficiency: it can run the Supernova Paradox longer than any rival. The better test is whether incremental revenue per capex dollar moves toward the ~0.4 of the base and accelerated cases, not benchmark rank.

### Key takeaways

- The Capture Gap is real but split. It is widest in free consumer surfaces and AI Mode, where Google admits lower monetisation, and narrowest in the paid API, where Google raised prices on 1 December. Neon sits on the paid side. **Confidence: medium-high.**
- The Supernova Paradox holds in the near term. The evidence is observed: FCF was negative in Q2 and Q3 2026, and Q3 capex was 1.27x operating income. Our scenario model, which ties higher growth to higher capex by assumption, illustrates negative cumulative 2026–2030 FCF in all three cases; it is not independent evidence. **Confidence: medium.**
- Margin sits at the ends of the value chain: compute and cloud (36.2% Cloud margin) and the legacy ad engine (~78% of Q3 segment profit). The model layer is the squeezed middle. **Confidence: medium-high.**
- Vertical integration improves Google's retention and resilience, including tolls on rivals' compute. It does not improve capture per unit of intelligence. Anthropic captures more per unit, and OpenAI retains the least. **Confidence: medium-high.**
- Google can plausibly combine technological leadership with sustainable returns by about 2029–2030 in the base case. That depends on Cloud backlog conversion and capex discipline, not on Neon, which is an incremental capability release and a meaningful pricing and distribution release. **Confidence: low-medium.**
- Google controls the capital and compute clocks better than either lab but is the most exposed on the regulatory clock; agent-horizon control is unmeasured. **Confidence: low-medium.**

### Evidence limitations

- Google discloses no AI-specific revenue, API revenue, serving cost per token, AI Mode revenue per query or AI subscriber counts. Capture and retention are inferred from segment data and list prices.
- No reported quarter includes Neon. All Neon-specific economic effects are inference until Q4 2026 results, expected around early February 2027.
- Consumer surplus, the core of the Capture Gap, is not quantified by any source. Click-through studies are third-party estimates with differing methods.
- The scenario model is this report's own forecast. Its assumptions are documented in models/scenario_model.py, and it sets higher capex for higher-growth scenarios by construction, so it illustrates rather than tests H2. The payback figures in Table 10.2 are simple illustrations, not valuations. Time-sovereignty scores (Table 10.5) are judgements, and the agent-horizon reading has no independent measurement.
- OpenAI and Anthropic figures are unaudited run-rates, press-reported internal forecasts or S-1 extracts read through secondary sources. Anthropic's compute commitments and OpenAI's run-rate are disputed.
