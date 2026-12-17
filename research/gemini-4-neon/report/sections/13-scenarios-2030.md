# 13. Future Outlook: Scenarios to 2030

**Bottom line.** In all three of our scenarios Alphabet's revenue grows a great deal by 2030: to $706B, $924B or $1,126B, from $402.8B in 2025. Free cash flow does not grow with it. Each scenario that adds revenue also adds capex. As a result, 2030 FCF lands in a narrow band of $26–52B, and cumulative 2026–2030 FCF is negative in all three cases. The scenario decides how large Google becomes. It barely changes how much cash Google returns before 2030. Every figure in this chapter is a [[forecast]] from `models/scenario_model.py` unless it is labelled as a 2025 or 2026 actual.

**Where Neon fits.** Neon did not by itself fundamentally strengthen Google's AI position. It is an incremental capability release (Carbon-level, #3 on AA at launch, #3–4 by mid-December) and a meaningful pricing and distribution release. The structural strengthening belongs to the Gemini 4 family (Argon/Carbon) and Alphabet-level assets that predate it; conversion into sustainable economic advantage is unproven, with Q4 2026 results the first test [[inference]]. **Confidence: medium.** Neon does not move our scenario weights.

## 13.1 Starting point (information cutoff 17 December 2026)

The scenarios start from a company that is close to the frontier but does not lead it, and that is spending heavily:

- **Capability.** On AA v5.0.2, Neon (xhigh) scores 62 and ranks #3–4. Claude Fable 5.2 scores 65 and GPT-6.3 Astra 64 [S0103][S0366] [[corroborated]]. On Epoch's ECI, Neon scores 170 and ranks about #4 [S0302] [[confirmed]].
- **Reach.** Google reported 1B Gemini app MAU in August and again in October 2026, so the reported figure did not grow over that period [S0164][S0153] [[vendor claim]]. AI Mode had more than 1B monthly users as of May 2026 [S0152] [[vendor claim]].
- **Financials.** Alphabet's 2025 revenue was $402.8B (the sum of the four reported quarters) and 2025 capex was $91.4B [S0321] [[corroborated]]. In Q3 2026 Cloud revenue was $30.7B and the Cloud backlog was $560.8B [S0586][S0587] [[confirmed]]. FCF was −$5.85B to −$5.9B in Q2 2026 [S0580][S0735] [[corroborated]], which the financial re-verification identifies as Alphabet's first negative quarter (earlier dossiers placed it in Q3) [[disputed]]. It was −$9.07B in Q3 [S0442] [[corroborated]].
- **Market reaction.** The stock fell 12.6% on 29 October after the Q3 results [S0332][S0239] [[corroborated]].

## 13.2 Model structure and assumptions

The model has four revenue segments: Search & other, YouTube ads, Cloud, and Other. It also sets an operating-cash-flow (OCF) margin and a capex path, and computes FCF as OCF minus capex. Only the 2024 Q1 to 2026 Q3 figures come from the canonical dataset. Everything else is an assumption, and Table 13.1 lists them.

| ID | Assumption | Basis |
|---|---|---|
| A1 | Q4 2026 revenue in each segment grows year on year at that segment's Q3 2026 rate | Extrapolation [[inference]] |
| A2 | 2026 capex is $200B, the midpoint of the $195–205B guidance, which was reaffirmed on 28 Oct | [S0573] [[corroborated]] |
| A3 | The 2026E OCF margin equals the YTD OCF margin, where OCF = reported FCF + capex. This gives 35.6% | [[inference]] |
| A4 | 2027 capex has been guided only as "significantly higher". The BofA (~$300B), Ives/Wedbush (~$315B) and Rosenblatt (~$350B) analyst estimates, are not guidance. The first two sit between our base ($280B) and accelerated ($320B) 2027 paths; Rosenblatt's is above both | [S0120][S0001][S0453][RA-16] [[estimate]] |
| A5 | Cloud growth in 2027 is anchored to the $560.8B backlog, just over 55% of which is due within about 24 months | [S0587] [[confirmed]] |
| A6 | "Other" is a residual: subscriptions, devices, network, Other Bets and hedging | Definition |
| A7 | The OCF margin excludes capex. It was about 36% in 2024 and 35.6% in 2026 YTD | [[inference]] |

*Table 13.1. Model assumptions.*

The A1 and A2 extrapolations produce 2026E revenue of $499.9B, Cloud revenue of $111.3B, OCF of $177.9B and FCF of −$22.1B [[forecast]]. Year-to-date FCF through Q3 is about −$4.8B, so the full-year estimate implies Q4 2026 FCF of roughly −$17B [[inference]]. That is the first number the Q4 report will test.

| Driver, 2027→2030 | Conservative | Base | Accelerated |
|---|---|---|---|
| Search & other growth | 4 / 2 / 0 / −1% | 9 / 8 / 7 / 6% | 12 / 11 / 10 / 9% |
| YouTube ads growth | 6% a year | 9% a year | 12% a year |
| Cloud growth | 45 / 25 / 18 / 15% | 60 / 40 / 30 / 22% | 80 / 50 / 38 / 28% |
| Other growth | 5% a year | 9% a year | 13% a year |
| OCF margin | 33 / 32 / 32 / 32% | 36 / 37 / 38 / 38% | 38 / 40 / 41 / 41% |
| Capex ($B) | 230 / 210 / 200 / 200 | 280 / 300 / 300 / 300 | 320 / 360 / 390 / 410 |

*Table 13.2. Scenario drivers [[forecast]]. Growth rates are year on year.*

## 13.3 Three scenarios

| Metric | 2025A | 2026E | Cons. 2030 | Base 2030 | Accel. 2030 |
|---|---|---|---|---|---|
| Revenue ($B) | 402.8 | 499.9 | 705.5 | 924.2 | 1,125.7 |
| Search & other ($B) | 224.6 | 257.6 | 270.5 | 344.0 | 384.0 |
| YouTube ads ($B) | 40.4 | 44.6 | 56.3 | 63.0 | 70.2 |
| Cloud ($B) | 58.8 | 111.3 | 273.7 | 395.3 | 530.7 |
| Capex ($B) | 91.4 | 200.0 | 200 | 300 | 410 |
| OCF / FCF ($B) | — | 177.9 / −22.1 | 225.8 / 25.8 | 351.2 / 51.2 | 461.6 / 51.6 |
| Cumulative capex / FCF, 2026–30 ($B) | — | — | 1,040 / −38.0 | 1,380 / −61.4 | 1,680 / −92.7 |
| 2030 revenue gain over 2025 per capex dollar, 2026–30 | — | — | 0.29 | 0.38 | 0.43 |

*Table 13.3. Scenario outputs. 2025 is actual; 2026 is estimated; 2027–2030 are [[forecast]]. The 2025 OCF column is blank because FCF is not part of the canonical dataset. YouTube ads grew about 9% in Q3 2026 [S0586][S0747] [[corroborated]], in line with the base case's 9% a year and below the accelerated case's 12%.*

{{fig:fig11_scenarios_2030|Figure 11. Revenue and Cloud revenue diverge sharply across scenarios by 2030, but FCF converges to a narrow $26–52B band; 2025 actual, 2026 estimate, 2027–2030 forecast.}}

The rows below the line in each scenario description are not model drivers. They are qualitative overlays that we judged to be consistent with each case. AA rank, 2030 Gemini MAU and AI Mode's share of queries do not enter the financial calculation [[inference]]. Table 13.2b maps each case to the six dimensions of the central question and states which are modelled.

| Dimension | Conservative | Base | Accelerated | Link to the financials |
|---|---|---|---|---|
| AI leadership | AA #3–5; leadership rotates away | AA #1–3, rotating | Sustained AA #1 | Overlay; not modelled |
| Gemini adoption | 1.3B MAU by 2030 | 1.8B | 2.5B | Overlay; not modelled |
| Search transformation | AI Mode 15–25% of queries; Search & other 4 → −1% a year | 30–45%; 9 → 6% | 50–70%; 12 → 9% | AI Mode enters only through the assumed Search growth rate; the model has no AI Mode yield variable |
| Cloud growth | $273.7B in 2030 (45 → 15% a year) | $395.3B (60 → 22%) | $530.7B (80 → 28%) | Modelled driver |
| Profitability | OCF margin 32%; 2030 FCF $25.8B | 38%; $51.2B | 41%; $51.6B | Modelled at group OCF/FCF level only; Cloud margin is not modelled |
| Competitive position vs OpenAI and Anthropic | Cost-efficient follower; TPU toll on the labs that lead | Co-leader within one model cycle; TPU toll continues | Leader on capability and cost per task; large external TPU sales | Overlay; TPU sales sit inside Cloud growth |

*Table 13.2b. Scenarios mapped to the central question's dimensions. Values are [[forecast]] or overlays [[inference]].*

### Conservative: "the frontier rotates away"

- **Narrative.** AI answers cannibalise query monetisation. Model leadership moves to rivals. Cloud growth falls back to normal quickly. Investor pressure forces capex down to about $200B.
- **Financials.** Revenue grows at an 11.9% CAGR over 2025–2030. Search grows only 3.8% a year and contracts in 2030. Cloud still reaches $273.7B [[forecast]].
- **Overlays.** Google ranks #3–5 on AA. Gemini reaches 1.3B MAU in 2030, only 30% above today's 1B after four years, against a reported rise from more than 650M (October 2025) to 1B (August 2026) [S0009][S0164] [[vendor claim]]. AI Mode takes 15–25% of queries.
- **Competitive position.** Google becomes a cost-efficient follower. It earns a "toll" through Cloud and TPU capacity sold to the labs that lead. Claude's lead in enterprise coding (58% vs 5% on one survey) persists [S0763] [[estimate]].

### Base: "a co-leader within one model cycle"

- **Narrative.** AI Mode monetisation closes part of its gap with classic Search, so Search grows at high single digits. The Gemini 4 family stays within about one model cycle of the frontier. Cloud converts its backlog. Capex rises about 40% in 2027 and then levels off near $300B.
- **Financials.** Revenue grows at an 18.1% CAGR. Cloud reaches $395.3B and overtakes Search & other ($344.0B) in 2030 [[forecast]].
- **Overlays.** Google ranks #1–3 on AA, with the top spot rotating among labs. Gemini reaches 1.8B MAU. AI Mode takes 30–45% of queries.
- **Competitive position.** This case is closest to the current pattern. Neon ranked #3 on AA at launch [S0102] [[corroborated]], and Gemini 4 models came out in rapid succession.

### Accelerated: "sustained leadership plus a cost advantage"

- **Narrative.** Google holds the #1 position together with a structural advantage in cost per task. AI Mode monetises at or above the level of classic Search. External TPU sales grow large.
- **Financials.** Revenue grows at a 22.8% CAGR, and Cloud is 47% of revenue by 2030 [[forecast]].
- **Overlays.** Google is the sustained AA leader. Gemini reaches 2.5B MAU. AI Mode takes 50–70% of queries.
- **Competitive position.** Google leads OpenAI and Anthropic on capability and on cost per task, and external TPU sales make it the main compute supplier to the labs that remain. Today the evidence points the other way: GPT-6.3 Astra matched Neon's cost per AA task within 23 days [S0103] [[disputed]].
- **What it requires.** Google's recent spells at #1 on AA have been brief: Gemini 3.1 Pro in February 2026, and Gemini 4 Carbon from its 28 October launch until Claude Fable 5.2 arrived on 9 November [S0246][S0101][S0103] [[corroborated]]. Management has also said AI Mode monetises at a *lower* rate [S0581][S0189] [[corroborated]]. This case therefore needs two things to reverse that the current evidence points against.

**Cloud in every scenario.** Even the conservative case assumes Cloud grows about 4.7x between 2025 and 2030. All three cases rest on the backlog being converted. A backlog stall would invalidate all three, not just the conservative case [[inference]].

## 13.4 Why revenue scales but FCF does not

The scenarios are built so that higher growth requires higher capex:

- **Base vs accelerated.** The accelerated case adds about $201B of 2030 revenue over the base case, and about $110B of 2030 OCF. It also adds $110B of 2030 capex. Its 2030 FCF ($51.6B) is therefore effectively the same as the base case ($51.2B). Over 2026–2030 its cumulative FCF is $31B *worse* [[forecast]].
- **Conservative.** Lower capex protects cash, but 2030 FCF is still only $25.8B [[forecast]].
- **Capex intensity.** Capex is 28.3%, 32.5% and 36.4% of 2030 revenue in the three cases, against about 23% in 2025 [[inference]].

**So what.** The scenario debate is about *capital productivity*, not top-line growth. The right test is the ratio of new revenue to capex. That ratio is 0.29, 0.38 and 0.43 in the three cases, so each dollar of 2026–2030 capex brings in only 29–43 cents of extra 2030 annual revenue. The accelerated case wins on revenue and on that ratio. It wins on cash only after 2030, and only if capex then levels off. Chapter 10 reached the same conclusion: returns arrive late rather than never.

## 13.5 Sensitivity of 2030 FCF in the base case

| Driver (one at a time) | Low case ($B) | High case ($B) |
|---|---|---|
| Capex ±15% | −45.0 (capex +15%) | +45.0 (capex −15%) |
| Cloud growth ±10pp a year | −39.4 | +49.0 |
| OCF margin ±3pp | −27.7 | +27.7 |
| Search growth ±3pp a year | −14.0 | +15.2 |
| YouTube & Other growth ±4pp a year | −9.8 | +10.9 |

*Table 13.4. Change in base-case 2030 FCF ($51.2B) [[forecast]].*

{{fig:fig12_sensitivity_fcf2030|Figure 12. Capex discipline and Cloud growth dominate base-case 2030 FCF; each swing alone can move it by roughly $40–50B, about the size of FCF itself; forecast.}}

The largest single lever is capex, which Google controls. Cloud growth comes second (Figure 12). Two interactions matter more than the individual bars:

- **Combined downside.** If capex runs 15% above plan and Cloud grows 10pp a year more slowly, the two changes add up to roughly −$84B, which turns 2030 FCF negative [[inference]].
- **Overstated Cloud upside.** The model holds capex fixed when Cloud growth changes. In practice, faster Cloud growth would need more capacity, so the +$49B Cloud upside is overstated [[inference]].

Search at ±3pp moves FCF far less than Cloud does. In cash terms, the AI Mode monetisation debate matters less to 2030 FCF than Cloud execution and capex discipline [[inference]].

**Levers without their own sensitivity.** The model has no separate AI Mode yield, external TPU revenue or AI subscription lever. These act only through the Search, Cloud and Other growth rates, so they have no sensitivity of their own; the Search (±3pp) and YouTube & Other (±4pp) rows in Table 13.4 are the closest bounds. We did not re-run the model with an AI-native revenue lever [[inference]].

## 13.6 Signposts and leading indicators

| Signpost | Timing | Points to conservative | Points to base or accelerated |
|---|---|---|---|
| Q4 2026 results | About early February 2027 (not yet announced; Q4 2025 was reported on 4 Feb 2026 [S0321][RE-22]) [[inference]] | Q4 FCF well below −$17B; Search growth under 10% | Cloud growth at or above 100%; backlog above $560.8B |
| First 2027 capex guide | With Q4 results [[inference]] | A figure above $300B without a matching backlog increase | About $280–320B with stable Cloud margins (base) |
| AI Mode monetisation | Quarterly calls | Further mentions of "lower monetization"; Search deceleration | Disclosure of revenue per query, ad load or AI Mode ads |
| External TPU revenue | 2027 onward | Anthropic and Meta capacity stays on paper | Anthropic's multi-GW capacity arrives from 2027 [S0083] [[vendor claim]]; the reported Meta rental is confirmed [S0723][S0683] [[estimate]] |
| AA and ECI rank | Each frontier release | Google outside the top 3 on both | Google at #1 on AA and ECI (currently #3–4 and about #4) |
| OpenRouter share | Weekly | Google's spend share falls back toward 32% | It holds above 41% or repeats its 29 Nov lead over Anthropic [S0519][S0692] [[corroborated]] |
| Gemini MAU | Earnings and I/O | Still about 1B through mid-2027 | 1.3B+ by I/O 2027, a pace toward 1.8B by 2030 |

*Table 13.5. What to watch. Thresholds are analyst judgement [[inference]].*

## 13.7 Scenario probabilities (analyst judgement)

These probabilities are subjective. They are not model outputs [[inference]].

- **Conservative: 30%.** Search & other growth slowed to 12% in Q3 2026, from 17% in Q2 [S0586][RE-12] [[confirmed]], and management attributed part of the slowdown to low-monetization AI Mode [S0581][S0189] [[corroborated]]. Google's reported Gemini MAU stayed at 1B from August to October [S0164][S0153] [[vendor claim]]. The 29 October sell-off shows that investors are willing to push back on capex.
- **Base: 50%.** It matches today's pattern most closely: near-frontier rather than leading, a backlog that supports Cloud, and capex analyst estimates near $300B.
- **Accelerated: 20%.** It needs two reversals that the evidence does not yet support: sustained #1 rank, and AI Mode yield at or above classic Search.

Because 2030 FCF is $51–52B in both the base and accelerated cases, the probability-weighted 2030 FCF is about $44B. That figure depends far more on the conservative weight than on the split between base and accelerated [[inference]]. On the same weights, probability-weighted 2030 revenue is about $899B and Cloud revenue about $386B [[inference]]. Neon does not change these weights: the only signpost in Table 13.5 it moved (OpenRouter share) moved for days rather than durably, and the decisive signposts (Q4 results and the 2027 capex guide) are still to come [[inference]].

### Key takeaways

- Revenue grows strongly in every scenario, to $706B, $924B or $1,126B in 2030. Cloud reaches $274–531B and overtakes Search & other by 2030 in all three cases. **Confidence: medium** on direction, **low** on levels.
- 2030 FCF is confined to $26–52B, and cumulative 2026–2030 FCF is negative in every case (−$38B, −$61B, −$93B), because capex absorbs the extra OCF. **Confidence: medium.**
- Capex (±$45B) and Cloud growth (−$39B/+$49B) dominate 2030 FCF. The Search assumptions matter much less in cash terms. **Confidence: medium.**
- The most useful single metric is incremental revenue per capex dollar: 0.29, 0.38 and 0.43 across the cases. **Confidence: medium.**
- Our judgement weights are 30% conservative, 50% base and 20% accelerated, giving probability-weighted 2030 revenue of about $899B and FCF of about $44B. Neon does not move the weights. The Q4 2026 results and the first 2027 capex guide are the earliest decisive signposts. **Confidence: low to medium.**

### Evidence limitations

- 2027–2030 values are assumptions, not data. The 2026E figures depend on extrapolating Q4 (A1) and on the guidance midpoint (A2). FCF is not in the canonical dataset, so the OCF base is derived from reported FCF plus capex.
- The model has no depreciation, tax, buyback or financing lines, and it holds capex fixed in the sensitivity runs. Upside from faster Cloud growth is therefore overstated.
- AA rank, Gemini MAU, AI Mode share and competitive position are narrative overlays that are not linked to the financials. Alphabet does not disclose AI Mode share or revenue. Cloud margin, AI Mode yield, external TPU revenue and AI subscriptions are not separate model lines, so they have no sensitivity of their own.
- Gemini MAU is a Google figure (1B). Sensor Tower's panel estimates are lower, at 591–662M [S0744][S0196] [[estimate]], so the MAU paths may be built on a generous base.
- No company figure for 2027 capex exists. The $300B, $315B and $350B figures are analyst estimates [RA-16]. Total RPO of $567.7B, which contains the $560.8B Cloud backlog, includes $16.8B from a related-party joint venture (Crux AI), so part of the backlog is not arm's-length demand [S0587] [[confirmed]].
