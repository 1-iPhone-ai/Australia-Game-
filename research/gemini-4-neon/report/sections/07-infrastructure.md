# 7. Infrastructure Advantage: TPUs, Data Centers and Compute Economics

**Bottom line.** Google's vertically integrated compute stack (in-house TPUs, owned data centers, contracted power, capex backed by a profitable ad business and balance sheet, though FCF turned negative in Q2–Q3 2026) is the most durable part of its AI position. But it is an Alphabet-level asset, built before Neon. It does not give Gemini a decisive cost-per-task lead: Neon's per-token list price is 62.5% below GPT-6.3 Astra's, yet Astra completes an Artificial Analysis (AA) index task slightly more cheaply. And Google has committed more than 1 GW of TPU capacity in 2026, and multiple gigawatts from 2027, to Anthropic, whose Claude Fable 5.2 outranks Neon. The advantage is turning into revenue, through Cloud and merchant TPU sales, faster than into product differentiation for Gemini. **Confidence: medium-high** on the direction. **Confidence: medium** on magnitudes, because nearly all hardware and cost figures are vendor claims.

## 7.1 The TPU roadmap: fast cadence, vendor-only specifications

Google has announced a new TPU generation roughly once a year. In April 2026 it split the line into separate training and inference chips for the first time (Table 7.1).

| Generation | Announced / GA | Headline vendor specification | Status of evidence |
|---|---|---|---|
| TPU v5p | Dec 2023 | 459 TFLOPs (bf16) per chip; 8,960-chip pods [S0199] | [[vendor claim]] |
| Trillium (v6e) | May 2024 / GA 11 Dec 2024 | 4.7x peak compute and 67% better energy efficiency vs v5e [S0201][S0205] | [[vendor claim]] |
| Ironwood (v7) | Apr 2025 / GA announced 6 Nov 2025 | 4,614 TFLOPs (FP8), 192 GB HBM, 7.37 TB/s; 9,216-chip superpod at 42.5 EF (FP8) [S0177] | [[vendor claim]]; GA date [[disputed]] |
| TPU 8t (training) | 22 Apr 2026 | 12.6 PFLOPs (FP4), 216 GB HBM3e; 9,600-chip superpod at 121 EF (FP4) [S0156][S0204] | [[vendor claim]]; GA unconfirmed |
| TPU 8i (inference) | 22 Apr 2026 | 10.1 PFLOPs (FP4), 288 GB HBM3e, 384 MB SRAM; pods up to 1,152 chips [S0204][S0737] | [[vendor claim]]; GA unconfirmed |

*Table 7.1. TPU generations. All specifications are Google figures; no independent benchmark of TPU 8t/8i was found.*

Three caveats limit what these numbers show.

- **The gains are partly a change of number format.** The 8t superpod's 121 EF is quoted in FP4, while Ironwood's 42.5 EF is FP8. The "nearly 3x" pod-level gain is therefore not like-for-like [S0204][S0394] [[inference]]. Google's more comparable claim is "up to 2x" performance per watt vs Ironwood for both eighth-generation chips [S0156][S0667] [[vendor claim]].
- **Availability is unresolved.** Google announced Ironwood GA on 6 Nov 2025 with availability "in the coming weeks", while one outlet dates GA to Cloud Next 2026 [S0203][S0219][S0705] [[disputed]]. As of 17 Dec 2026, general availability of TPU 8t and 8i is not confirmed [S0667][S0207] [[disputed]].
- **Neon's hardware is undisclosed.** The Gemini 4 Argon model card says the model was trained on Google TPUs but names no generation. The Neon card defers hardware details to the Carbon card, which in turn defers to Argon [S0253][S0254][S0255] [[confirmed]]. Any statement that Neon was trained on Ironwood or TPU 8t is speculation. That Neon is served on TPUs is a reasonable but unverified inference [[inference]].

**So what:** the roadmap's cadence is credible and well documented. But no infrastructure fact in this chapter can be tied to Neon specifically. The capability-per-dollar of Google's silicon is asserted, not independently measured.

## 7.2 TPUs become a merchant product

The most important infrastructure change of 2026 is commercial: TPUs are now sold and leased to third parties at scale.

- **Anthropic.** In October 2025 Anthropic announced plans for up to 1M TPUs and more than 1 GW of capacity in 2026, in a deal described as worth "tens of billions of dollars" [S0082][S0717] [[corroborated]]. On 6 Apr 2026 it signed a further agreement with Google and Broadcom for "multiple gigawatts" of next-generation TPU capacity from 2027 [S0083] [[confirmed]]. CNBC put that at about 3.5 GW [S0420][S0326] [[corroborated]]. Actual capacity delivered in 2026 has not been disclosed.
- **Meta.** Meta reportedly signed a multi-billion-dollar, multi-year deal to rent TPUs through Google Cloud. Neither company commented [S0604][S0723][S0683] [[estimate]].
- **OpenAI.** OpenAI has rented TPUs since mid-2025 [S0089] [[estimate]]. A 27 Oct 2026 report, citing one unnamed source, said it plans to buy TPUs directly [S0708][S0243] [[estimate]].
- **Breadth.** Google said "nearly 100 customers" use TPUs, and named Apple as a reference customer for pre-training [S0641] [[vendor claim]].
- **Systems sales.** Google first delivered TPU systems into customers' own data centers, and recognised the first revenue, in Q2 2026. Management expects a "more meaningful revenue ramp in 2027" [S0487][S0720][S0573] [[corroborated]]. No TPU revenue figure has been disclosed.
- **Outside estimate.** A Morgan Stanley estimate cited by a secondary source puts TPU sales at $27B at a 30% gross margin, with the timeframe not shown [S0641] [[estimate]].

Distribution is widening through Fluidstack lease backstops [S0577] and Oracle's OCI [S0232] [[estimate]]. Google Cloud is not TPU-only, though: its April 2026 Thinking Machines Lab deal is for Nvidia GB300 systems [S0651][S0389] [[corroborated]].

**So what:** the TPU has moved from internal cost lever to a second revenue line inside Google Cloud. That diversifies Alphabet's AI exposure, but it also means competitors can increasingly buy Google's main hardware advantage (see 7.6).

## 7.3 Capex: the price of the advantage

On guidance, Alphabet's annual capital spending will nearly quadruple between 2024 and 2026 (Figure 7, left panel).

- **Actuals.** Capex was $52.5B in 2024 [S0589] [[confirmed]] and $91.4B in 2025 [S0321][S0569] [[corroborated]].
- **2026 guidance path.** Guidance went from $175–185B (4 Feb) to $180–190B (29 Apr), then to $195–205B (22 Jul), and was held at that level on 28 Oct [S0180][S0597][S0233][S0573] [[corroborated]].
- **2026 quarters.** Quarterly capex was $35.7B in Q1, $44.9B in Q2 and $51.4B in Q3 [S0318][S0621][S0586] [[corroborated]]. That is $132.0B year-to-date. Meeting guidance therefore implies Q4 capex of roughly $63–73B [[inference]].
- **Capex intensity.** Q3 capex was about 40% of revenue ($51.4B of $127.58B), up from about 32% in Q1 [S0586] [[inference]].
- **2027.** Management said only that capex will "increase significantly". Bank of America (~$300B) and Dan Ives (~$315B) have published estimates, but no company figure exists [S0120][S0001] [[estimate]]. The ~$300B figure should not be read as guidance.

{{fig:fig07_infrastructure_compute_economics|Figure 7. Alphabet capex roughly quadruples from 2024 to 2026 guidance, with 2027 analyst estimates (not guidance) near $300B; on price-performance, Neon at high effort sits on the efficient frontier, but GPT-6.3 Astra (max) scores higher than Neon (xhigh) at a slightly lower cost per task. Capex actuals and guidance are corroborated; 2027 is an analyst estimate; AA scores mix index versions v5.0.1/v5.0.2: the chart plots Neon (xhigh) at its launch v5.0.1 score of 61, whereas Table 7.2 also gives its v5.0.2 score of 62; Opus 5.5 and GPT-6.2 Sol costs are estimates. The figure has no TPU-specific panel: TPU economics are discussed in the text only.}}

The spending is being monetised, but cash flow lags. Q3 2026 Cloud revenue was $30.7B (+103% YoY), Cloud operating income was $11.1B, and backlog was $560.8B [S0586][S0587] [[confirmed]]. FCF was −$5.85B to −$5.9B in Q2 2026 [S0580][S0735] [[corroborated]], which the financial re-verification identifies as Alphabet's first negative quarter (earlier dossiers placed it in Q3) [[disputed]]. Q3 FCF was −$9.07B, hit by capex, TPU inventory build and a $5.2B EC fine payment [S0735][S0442][S0573] [[corroborated]].

The report's scenario model assumes 2027 capex of $280B in the base case. On that assumption, 2027 free cash flow is about −$63B [[forecast]].

Peer data are weaker: Amazon about $220B and Meta $135–145B, both from a secondary aggregator [S0758] [[disputed]]; Microsoft either about $190B or about $170B after a reported October cut [S0733][S0758] [[disputed]]. Alphabet's budget is the largest or second-largest of the four [[inference]].

**So what:** Of Google, OpenAI and Anthropic, Alphabet is the only one whose frontier-AI spending is backed by a large, profitable legacy business ($40.58B Q3 operating income) and a balance sheet that can absorb negative FCF; since Q2 2026, however, capex has exceeded operating cash flow (FCF −$5.85B to −$5.9B in Q2, −$9.07B in Q3), so the build-out is partly funded from accumulated cash [S0586][S0580][S0544] [[inference]]. OpenAI cannot fund its build-out from operations: its 2026 cash burn is forecast at about $25B [S0707] [[forecast]]. But capex dollars are rising much faster than the Cloud profit they support: Q3 2026 capex was $27.4B higher than a year earlier, against a $7.5B rise in Cloud operating income [S0586] [[inference]]. All of this guidance was set before Neon launched on 18 Nov 2026.

## 7.4 Energy and power

Power is the binding constraint for every hyperscaler, and Google's disclosure is partial.

- **Contracted clean energy.** Google contracted more than 12 GW of net-new clean energy in 2025, and nearly 35 GW since 2010. These are contracted amounts, not generation [S0634][S0119] [[vendor claim]].
- **Consumption.** Electricity use was 43.6 TWh in 2025, of which data centers used 42.4 TWh [S0290][S0619] [[vendor claim]]. That implies an average data-center draw of about 4.8 GW [[inference]].
- **Firm power.**
  - A 615 MW PPA to restart the Duane Arnold nuclear plant [S0234] [[corroborated]].
  - Early-stage capital for 1.8 GW of advanced nuclear sites with Elementl [S0644] [[corroborated]].
  - 890 MW of Constellation uprates, agreed in October 2026 [S0608][S0672] [[corroborated]].
  - The $4.75B acquisition of Intersect, a developer of co-located power and data-center projects [S0649][S0118] [[corroborated]].
- **Installed capacity.** Google gives no figure for its total installed or contracted data-center GW.

Anthropic's TPU commitments (more than 1 GW in 2026 plus about 3.5 GW from 2027) are of the same order as Google's entire average data-center draw in 2025 (about 4.8 GW) [[inference]]. The comparison is not exact: one side is contracted capacity, the other is average consumption. But it shows that external TPU demand is no longer marginal to Google's footprint.

## 7.5 Serving cost and price-performance: what Neon does and does not prove

Google's cost claims are large but self-reported. Management said Gemini serving unit costs fell 78% over 2025 [S0572][S0739] [[vendor claim]]. A 2025 Google study reported a 33x fall in energy per median Gemini Apps text prompt between May 2024 and May 2025 [S0206] [[vendor claim]]. This project's fact-check could not re-verify that figure. Monthly tokens reached 3.2 quadrillion by May 2026 [S0263][S0601] [[vendor claim]]. First-party APIs processed nearly 32B tokens per minute in Q3 2026 [S0153] [[vendor claim]]. No 2026 cost-per-token figure has been disclosed.

The only independent view of unit economics comes from market prices, through AA's cost per index task (Table 7.2).

| Model | AA Intelligence Index | Cost per AA task | List price ($/1M in/out) |
|---|---|---|---|
| Gemini 4 Neon (high) | 60 [S0109] | $3.74 [S0447] | $3 / $15 [S0092] |
| Gemini 4 Neon (xhigh) | 61 at launch; 62 on v5.0.2 [S0102][S0109] | $6.44 [S0102] | $3 / $15 |
| Gemini 4 Carbon (high) | 60 (v5.0.1) [S0104] | $7.76 [S0101] | $4 / $20 from 1 Dec [S0700] |
| GPT-6.3 Astra (max) | 64 | $6.13 [S0103] | $8 / $40 [S0526] |
| Claude Fable 5.2 (max) | 65 | $26.54 [S0103] | $8 / $40 [S0541] |

*Table 7.2. Price-performance at the frontier, mid-December 2026. AA figures are [[confirmed]] except Neon's index scores and Neon high's $3.74 cost, which are [[corroborated]] (the $3.74 was not re-checked in verification). Carbon's $7.76 is at its $4/$20 standard price; at its $2/$10 launch-period price it would have been about $3.88 [[inference]]. Neon's list price is [[corroborated]]. Neon and Carbon costs were measured in November; Neon (xhigh) cost was measured on index v5.0.1, when it scored 61.*

Three readings follow.

1. **Per-token pricing reflects the cost base; per-task cost reflects the model.** Neon's per-token price is 37.5% of Astra's, yet Astra is about 5% cheaper per task. That implies Neon used roughly 2.8x as many tokens per task as Astra, assuming similar input/output mixes [[inference]]. AA also reportedly measured Neon at about 15% more output tokens than Carbon (AA launch article; not re-found) [S0102][TEC-22] [[estimate]]. Token efficiency is a model property, not a hardware one, and here it fully offsets Neon's per-token price advantage.
2. **Against Anthropic, the gap is large.** Fable 5.2 costs about 4.1x Neon xhigh per task for a 3-point index lead (65 vs 62) [S0103][S0109] [[inference]]. Neon at high reaches Carbon-level scores at less than half of Carbon's cost ($3.74, not re-checked in verification, vs $7.76) [S0447][S0101] [[corroborated]]. These use Carbon's $4/$20 standard price (from 1 Dec); at its $2/$10 launch-period price Carbon's AA cost would have been roughly $3.88, below Neon xhigh [[inference]].
3. **Prices are not costs.** None of these figures reveals Google's serving cost or margin. Google raised Carbon and Argon prices to $4/$20 on 1 Dec [S0700] [[corroborated]], so list prices also reflect margin management.

Is vertical integration a durable cost advantage? **Yes at the company level, not yet at the product level.** Owning silicon, data centers and power plausibly gives Google the lowest marginal cost per token, room to price a near-frontier model at $3/$15, and the balance sheet to keep building. But product outcomes depend on tokens per task and capability per token, where OpenAI, relying mainly on Nvidia and partner capacity, has matched or slightly bettered Google at the top effort settings (Table 7.2) [[inference]]. Rivals' own silicon is still early: OpenAI's 10 GW Broadcom programme was due from H2 2026 [S0483] [[vendor claim]], deployment is unverified, and Stargate's Abilene site had only 0.3–0.6 GW operational in April 2026 [S0303] [[estimate]]. Google's lead is likely to persist through 2027 and may narrow from 2028 [[forecast]]. **Confidence: medium.**

## 7.6 The paradox of arming Anthropic

Google's largest disclosed external TPU customer is its strongest model competitor. Anthropic's Fable 5.2 led the AA index at 65 against Neon's 62 [S0103][S0109] [[corroborated]], and Anthropic leads on enterprise coding (see the adoption chapter). Anthropic said its run-rate revenue passed $30B by April 2026 [S0083] [[vendor claim]]. That growth is being served partly on Google silicon.

There are two ways to read this.

- **The hedge view.** Alphabet earns Cloud and TPU revenue whichever lab wins. It turns a model race it might lose into an infrastructure business it is likely to win. Anthropic is deliberately multi-platform: AWS remains its "primary" cloud and training partner [S0083] [[confirmed]]. Refusing to supply Anthropic would most likely move that demand to Trainium or Nvidia rather than slow Anthropic down [[inference]].
- **The moat view.** Each gigawatt leased to Anthropic narrows the one structural advantage Gemini has over Claude. If Anthropic's ~3.5 GW from 2027 arrives on schedule, the cost gap between the labs will be set more by Anthropic's own commercial terms than by any absence of TPU access [[inference]].

The hedge view better describes Alphabet's economics; the moat view better describes Gemini's competitive position. For investors the TPU franchise is positive. For the claim that Google's infrastructure makes Gemini unbeatable, it is a direct counter-argument. **Confidence: medium-high.**

### Key takeaways

- Google's TPU cadence (Trillium, Ironwood, TPU 8t/8i) is real but documented only by vendor specifications. GA of the eighth generation is unconfirmed, and the TPU generation behind Neon is undisclosed. **Confidence: high** on the gaps.
- TPUs became a merchant product in 2026: Anthropic (>1 GW in 2026 plus ~3.5 GW from 2027), a reported Meta rental, a reported OpenAI purchase plan, nearly 100 customers, and first system sales into customer data centers in Q2 2026. **Confidence: medium-high.**
- Capex is the cost of this position: $52.5B (2024), $91.4B (2025), $195–205B guided for 2026, and "significantly" more in 2027, with negative free cash flow in Q2 (−$5.85B to −$5.9B) and Q3 (−$9.07B) 2026, so the build-out is now partly funded from accumulated cash rather than current operating cash flow. All of it was set before Neon. **Confidence: high** on the figures; whether Q2 was the first negative quarter is disputed.
- Neon's price-performance at high effort is on the efficient frontier but is not unique. GPT-6.3 Astra (max) is about 5% cheaper per AA task than Neon (xhigh), and scores higher, despite a per-token price 2.7x higher. Vertical integration shows up in pricing headroom and funding capacity, not in decisive per-task leadership. **Confidence: medium.**
- Leasing TPUs to Anthropic hedges Alphabet's economics but weakens the claim that TPUs give Gemini an exclusive edge. **Confidence: medium-high.**

### Evidence limitations

- Almost every hardware, efficiency and serving-cost figure is a Google vendor claim: TPU specifications, the 78% serving-cost reduction and the 33x energy-per-prompt reduction. The 33x figure was not re-verified in this project. No independent TPU-vs-GPU cost-of-ownership estimate could be verified.
- No TPU revenue, TPU unit volume, total data-center GW, or Neon-specific serving cost has been disclosed. The Morgan Stanley $27B estimate has no stated timeframe.
- The Meta and OpenAI TPU deals each rest on a single press report, and the ~3.5 GW Anthropic figure is secondary. Peer capex figures for Amazon, Meta and Microsoft are from secondary aggregators, and Microsoft's figure ($190B vs about $170B) is disputed.
- AA cost per task reflects list prices and token usage at specific effort settings and index versions (v5.0.1/v5.0.2). It is not a measure of providers' costs, and the token-ratio inference assumes comparable input/output mixes.
- No Alphabet financial disclosure yet covers the period after Neon's launch. Q4 2026 results are expected around early February 2027.
