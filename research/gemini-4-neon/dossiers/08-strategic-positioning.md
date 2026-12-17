# Workstream 08: Strategic Positioning (STR)

**Project:** Gemini 4 Neon: Google's AI Leadership & Strategic Impact
**Information cutoff:** 2026-12-17
**Finding prefix:** STR-

> **Evidence base: read this first.**
> This workstream ran **no live web searches**. All 4 attempted queries were refused because the session-wide WebSearch budget (200 calls shared by every agent in the turn) was already used up. Direct HTTP fetches are blocked by the network proxy. The dossier is therefore built from three inputs, and each finding says which one it rests on:
> 1. **[S] Sibling-recorded sources.** These are pages found by live search in sibling workstreams 01 to 06 of this project, earlier in the same run. I re-cite the URLs they recorded but have **not** re-opened those pages.
> 2. **[BK] Background knowledge up to about June 2026.** This covers well-documented events from 2024 to early 2026: antitrust rulings, DeepMind research releases, talent deals, competitor financing. These items were **not re-verified this session**, are capped at medium confidence, and carry canonical URLs marked "not re-verified".
> 3. **[INF] Inference**, with the basis stated.
>
> No numbers have been invented. Wherever a 2026 figure could not be sourced, it is listed under Unresolved Questions. The biggest gaps for this workstream are listed below. They should be first in any follow-up search pass.
> - Status of the US search and ad-tech antitrust remedies and appeals as of December 2026.
> - Any DMA decisions in 2026.
> - DeepMind's 2026 science output.
> - OpenAI's and Anthropic's 2026 revenue and valuation.
> - Sell-side and analyst verdicts after Neon.

---

## Summary

**Has Gemini 4 Neon fundamentally strengthened Google's position in AI? Partly. It repairs and extends Google's position; it does not transform it.**

The Gemini 4 family, of which Neon is one tier, ended an execution crisis that ran through mid-2026:
- Gemini 3.5 Pro slipped. Bloomberg reported it months late, and Alphabet fell about 4%, roughly $199B of market value, on 16 July 2026 [14].
- A SemiAnalysis report said 3.5 Pro had been cancelled. That report is single-sourced [18].
- Pichai admitted Google was "somewhat behind the frontier" in agentic coding [14].
- On 5 August 2026 DeepMind's leadership was overhauled: Hassabis moved to chair and chief scientist, Koray Kavukcuoglu took over, and Jeff Dean left [15].

Google then shipped four Gemini 4 models in about seven weeks [3][16][17]:
- Gemini 4 Carbon briefly held #1 on the Artificial Analysis (AA) Intelligence Index, for about 11 days [5].
- The Gemini 4 family held the top three Arena text spots on 18 November [6].
- Neon became the Pareto-efficient workhorse at $3/$15 per 1M tokens, scoring 61 on AA (#3 at launch) [1][3].

By mid-December, however, Google was **one of three co-equal frontier labs, not the clear leader**:
- Anthropic's Claude Fable 5.2 is #1 on AA (65).
- OpenAI's GPT-6.3 Astra (released 11 December) is #2 on AA (64), and #1 on Epoch's ECI (175) and Arena text (1549).
- Neon sits at about #4 among distinct models [4][6][7].

Google's distinctive advantage is structural. It is the only frontier lab that owns every layer of the stack:
- custom silicon (TPUs) [56];
- a hyperscale cloud: Q3 2026 Cloud revenue was $30.7B (+103%) and backlog $560.8B [19][26];
- frontier models;
- multi-billion-user distribution: Gemini app 1B+ MAU per Google, AI Overviews 2.5B+, AI Mode 1B+, plus Android, Chrome and Workspace [20][33];
- a profitable ad engine that funds capex heading toward about $205B in 2026 [22].

Neon's specific contribution is to **turn that stack into cheap near-frontier tokens and a reason to buy AI Pro**. Pichai says Neon hit 100T API tokens in about two weeks, and Google briefly passed Anthropic in OpenRouter spend [27][28][38]. Most other headline metrics (1B app MAU, Cloud +103%, capex, TPU deals) **predate Neon**.

Can Google convert this into sustainable economic advantage? The evidence is mixed:
- **Positive:** Cloud is the clearest monetisation channel. Its operating margin rose to 36.2% [26].
- **Negative, AI search monetisation:** Q3 2026 included the first explicit admission that AI Mode monetises worse than classic Search. Search & other revenue growth slowed to 12%, and paid clicks to 8% [24][25].
- **Negative, earnings and spending:** a large Q3 profit miss (EPS $2.12 vs about $3.02 consensus; shares -10% after hours) shows how heavy the capex and depreciation burden has become [23].
- **Negative, enterprise coding:** Anthropic still dominates. VentureBeat's November surveys found 58% of organisations rely most on Claude and 5% on Gemini [39].
- **Negative, model differentiation:** it lasts weeks, not quarters.
- **Negative, coopetition:** Google's TPUs also power Anthropic, its strongest model rival [52].

The 2025 US search remedies ruling [BK] left Google's distribution largely intact. It rejected Chrome and Android divestiture and still allows non-exclusive default payments. It did, however, ban exclusive deals covering the Gemini app. The ad-tech remedies outcome and 2026 appeal status could not be verified.

**Net judgement [INF]:** Google has the most *durable* structural position of any AI player: compute cost, distribution and cash flow. Its *model* lead is contestable and intermittent, and its core Search profit pool faces a monetisation transition that Neon does not solve. Neon strengthens the subscription and developer flywheel at the margin. The decisive test is Q4 2026 results (about early February 2027), the first financials that include Neon.

---

## Key Findings

### A. Stated strategy, leadership and organisation

**STR-01 [vendor_claim; BK + S] Google's stated AI strategy is "full-stack" vertical integration.**
- Through 2025, Pichai repeatedly framed Alphabet's AI position as a "full-stack approach": AI infrastructure (TPUs, data centres), world-class research (Google DeepMind), models (Gemini), and products and platforms reaching billions of users [75] (BK; exact 2026 wording not re-verified).
- The same framing runs through 2026 disclosures. Q3 2026 results paired Cloud (+103%), Gemini app MAU (1B+) and first-party API throughput (about 32B tokens/min) as one integrated story [19][21][22].
- Kavukcuoglu's launch post presented Neon as a product of that stack, adapted from Carbon and shipped the same day across API, app, Antigravity and enterprise [1].
- This is a vendor framing, but the underlying assets are documented (see STR-10 to STR-14).

**STR-02 [corroborated; S] Mid-2026 execution crisis preceded Gemini 4.**
- Google showed Gemini 3.5 Pro at I/O (19 May 2026) and promised a June release, but only 3.5 Flash shipped [33].
- On 16 July 2026 Bloomberg reported 3.5 Pro was months behind because coding performance missed internal targets. Alphabet fell about 4% (some outlets: -4.4% to $354.46, about $199B of market value) [14].
- Pichai had said in May that Google was "somewhat behind the frontier" on agentic coding [14].
- A single SemiAnalysis report (early August) said 3.5 Pro was cancelled. Google never confirmed this [18].
- Google bridged the gap with four Flash releases (3.5, 3.6, 3.7, 3.8) between May and September [S: dossier 01].

Strategic meaning [INF]: going into Gemini 4, Google's frontier credibility was *impaired*. That raises the bar for judging Neon's contribution.

**STR-03 [corroborated; S] DeepMind leadership overhaul, 5 August 2026.**
- Demis Hassabis stepped aside as Google DeepMind CEO and became chair of Google DeepMind and Alphabet chief scientist.
- Koray Kavukcuoglu took over Gemini models, frontier research, the Gemini app and developer teams, reporting to Pichai. Sources differ on whether his title is SVP or CEO.
- Jeff Dean left to start a company.
- Reuters additionally reported Oriol Vinyals' departure. This is single-source and uncorroborated [15][17].

[INF] This put model-building, the consumer app and developer surfaces under one product-minded leader. The Gemini 4 cadence that followed (STR-04) fits a shift toward shipping speed over research-led timelines. The departure of Dean, Google's most senior AI figure, is a talent and signalling cost.

**STR-04 [corroborated; S] The Gemini 4 family launched in rapid stages, as Kavukcuoglu signalled.**
- In late September, Kavukcuoglu said Google would ship "an early post-training version as soon as possible" [16].
- Google then released [3][17]:
  - **Argon:** 30 September (Fairwind cyber defenders), GA 13 October.
  - **Carbon:** 28 October, GA about 10 November.
  - **Hydrogen:** 12 November.
  - **Neon:** 18 November.
- AA called Neon the "fourth model in just seven weeks" [3].
- Reuters described Argon's launch as coming "after months of delays and a leadership shakeup", noting it trailed OpenAI and Anthropic on 2 of 4 coding benchmarks [17].
- A reported FT interview (29 November) has Kavukcuoglu crediting recursive self-improvement for the gains. This is secondary-sourced only, and Google's own report found no significant AI-driven speed-up [16].

**STR-05 [BK; medium confidence] Organisational consolidation, 2023–2025.**
- April 2023: Google Brain and DeepMind merged into Google DeepMind.
- 2024–2025: the Gemini app team moved closer to DeepMind. Josh Woodward replaced Sissie Hsiao as Gemini app lead in April 2025.
- 2025: Kavukcuoglu was elevated to a chief AI architect / SVP role reporting to Pichai [BK, not re-verified].

The August 2026 change (STR-03) completes this consolidation. These BK details need re-verification.

### B. Frontier standing and Neon's role

**STR-06 [confirmed (independent benchmarks), via S] As of mid-December 2026 the frontier is three-way, and Google is not the outright leader.**
- **AA Intelligence Index:** Claude Fable 5.2 65, GPT-6.3 Astra 64, GPT-6.2 Astra 62, Neon 61–62 (xhigh), Carbon 60 (high), Opus 5.5 59, GPT-6.2 Sol 57 [3][4].
- **Epoch ECI (16 December):** GPT-6.3 Astra 175, Fable 5.2 172, GPT-6.2 Astra 171, Neon 170 [7].
- **Arena text:** GPT-6.3 Astra (Max) #1 at 1549. Neon is about #5 at 1511 [6].
- **Vals Index (15 December):** GPT-6.3 Astra 71.74%, Fable 5.2 70.35%, Neon 69.76% [9].
- **METR:** no Gemini model was among the 15 models tested in METR's Q4 2026 update. That is a gap in independent evidence for Google's "long-running task" positioning [8].

**STR-07 [corroborated; S] Google's leadership signals were real but short-lived, and came mostly from Carbon, not Neon.**
- Carbon took AA #1 (59) on 29 October and held it for about 11 days, until Fable 5.2 arrived on 9 November [5].
- The Gemini 4 family held the top three Arena text spots on 18 November [6].
- Google led Arena text until GPT-6.3 Astra arrived on 11 December. It still leads the Arena Expert board: Carbon 1558, Neon 1551 [6].

[INF] Any single-model lead in this market has lasted weeks. Each of the three labs shipped a frontier update every 3–8 weeks between September and December 2026.

**STR-08 [inference from confirmed data; S] Neon's strategic role is price-performance and tier access, not capability leadership.**
- Neon is priced at a flat $3/$15 per 1M tokens. From 1 December that is 25% below Carbon, Argon and Claude Opus 5.5 ($4/$20), and 62.5% below GPT-6.3 Astra and Fable 5.2 ($8/$40) [1][10].
- On AA, Neon (xhigh) costs $6.44 per task against $26.54 for Fable 5.2, about 76% less. But GPT-6.3 Astra ($6.13) roughly matched Neon's cost within 23 days while scoring higher [3][4].
- Neon put Carbon-derived capability into the $19.99/month AI Pro tier. Carbon remained Ultra-first.

Neon is therefore Google's main tool for **monetising its cost structure**: cheap near-frontier tokens for developers, and an upsell for consumers.

**STR-09 [vendor_claim; S] Neon-specific traction claims are strong but unaudited.**
- Pichai (about 4–5 December): Neon passed 100T cumulative API tokens in about two weeks, "50% faster than any of our prior models".
- Pichai also said: Gemini app usage is at "all time highs", Antigravity DAUs are up 60%+, and AI Ultra subscriptions have "more than doubled" since Gemini 4 launched [27][28].
- No baselines were disclosed. The Ultra and Antigravity figures cover the whole Gemini 4 family, not Neon alone.
- Perplexity's CEO reportedly said Neon served 1.11T tokens on Perplexity in two weeks [28].

### C. Distribution assets

**STR-10 [vendor_claim, partly disputed; S] Consumer AI distribution is at billion-user scale. It predates Neon, and Neon reaches only the paid tier.**

| Surface or metric | Figure | Source / status |
|---|---|---|
| Gemini app (Q3 2026) | 1B+ MAU, up from about 350M in March 2025 | Google [19][34] |
| AI Overviews | 2.5B+ monthly users | Google [33] |
| AI Mode | 1B+ monthly users | Google [33] |
| Gemini, app and web (May 2026) | 662M MAU | Sensor Tower [35] |
| Gemini app only (Q3 2026) | 591M MAU | Sensor Tower, single source [35] |
| ChatGPT (29 September 2026) | 1.2B WAU | OpenAI [36] |

- Independent panels count far fewer Gemini users than Google does [35].
- Gemini ranked #2 on Apple's 2026 US annual free iPhone app chart, behind ChatGPT and up from #10 in 2025 [37].
- Neon is gated to AI Pro and Ultra in the app, AI Mode and Chrome. Hydrogen is the free default [31].

[INF] Google's distribution advantage is real. It is carried by Hydrogen and the free tiers, not by Neon.

**STR-11 [BK; medium confidence] Underlying platform assets.**
- Android has more than 3B active devices. Google first said so in 2021.
- Chrome has roughly two-thirds of global browser share (StatCounter, 2025).
- Google holds roughly 89–90% of global search share (StatCounter, 2025).
- YouTube has 2B+ logged-in monthly users.
- Workspace is reported at 3B+ users and 10M+ paying customers (2024).
- Alphabet reported 350M paid subscriptions across Google services in Q1 2026 [32][S].

None of the 2026 values for Android, Chrome, Search share, YouTube or Workspace were re-verified this session (see Unresolved Questions). The paid-subscription figure is sibling-recorded.

**STR-12 [corroborated; S] Apple partnership extends Gemini into iOS, but on Apple's terms.**
- In January 2026, Apple and Google said the next generation of Apple Foundation Models would be "based on" Gemini models and cloud technology. Press reports put the value at about $1B/year; Apple has not confirmed this [41].
- The overhauled Siri shipped with iOS 27 in September 2026. Reviewers describe Apple's models as "refined using outputs from" Gemini and running on Apple's Private Cloud Compute, not on Google infrastructure. Siri still trails Gemini [42].
- iOS 27 "Extensions" reportedly let Siri call Gemini **and Claude** [43].

[INF] This is a revenue and validation win for Google. It does not give Google a branded consumer channel on iPhone, and it is not Neon-specific.

**STR-13 [corroborated; S] Enterprise and Workspace: Google is selling the platform, not just the model.**
- On 9 December 2026 Pichai announced the global expansion of the "Gemini agent" and customisable "minis" across Workspace and enterprise tools. Secondary sources say it is optimised for or powered by Neon [29][30].
- Admins can add **Anthropic and OpenAI models** alongside Gemini [29][30].
- Pre-Neon baselines (vendor claims) [21][26]:
  - more than 8M paid Gemini Enterprise seats at more than 2,800 companies (Q4 2025);
  - about 90% of the Fortune 100 using Gemini Enterprise;
  - more than 2,600 customers using at least 100B tokens in the trailing 12 months.

[INF] Letting rival models into Google's own agent platform mirrors Microsoft's multi-model Copilot strategy. It hedges against model-quality swings, but it also concedes that Gemini is not always the best model for the customer.

**STR-14 [confirmed; S] Google Cloud is the clearest channel for turning AI into profit.**
- Q3 2026 Cloud revenue was $30.7B (+103% YoY).
- Operating income was about $11.1B, with margin up from 23.7% to 36.2%.
- Backlog was $560.8B at 30 September 2026, with "just over 55%" expected to be recognised within 24 months [19][21][26].
- First-party model APIs processed nearly 32B tokens/min, more than 4x YoY [21].
- All of this predates Neon. Neon is a demand driver for Q4 onward.

### D. Economics and financial constraints

**STR-15 [confirmed (management commentary); S] AI search cannibalises classic Search monetisation.**
- Q3 2026 Search & other revenue was $63.35B, up 12% YoY, down from 17% growth in Q2.
- Paid clicks rose 8%, down from 13% in Q1–Q2. Cost per click rose 4%.
- Management attributed part of the slowdown to "strong growth in low-monetization AI Mode", saying "the lower monetization we were seeing in AI Mode" had an impact [24][25].
- Third-party studies find AI Overviews cut organic click-through by roughly 40–58%, and publishers have filed complaints with the European Commission [44].

[INF] Because Neon in AI Mode is a paid opt-in and the default remains Hydrogen, Neon neither causes nor fixes this. It mainly helps the subscription line.

**STR-16 [corroborated; S] Rising AI investment is squeezing reported profits.**
- Q3 2026 revenue was $127.6B, but EPS was $2.12 against roughly $3.02 consensus. Shares fell about 10% after hours [23].
- Capex is reported "surging toward $205 billion" for 2026 [22]. That is above the $175–185B guided in February 2026 [BK, via S dossier 06].

[INF] Google's ability to fund this from operating cash flow is itself a competitive moat against cash-burning labs. But the market is pricing execution risk, and the cause of the EPS miss (depreciation, one-offs or otherwise) was not verified.

**STR-17 [confirmed (BK, primary) + INF] TPUs give Google a cost advantage, which it also leases to its strongest rival.**
- Google's TPU line (Ironwood, v7: 4,614 FP8 TFLOPS per chip, 9,216-chip pods) is a vendor-claimed efficiency lead [56].
- In October 2025, Anthropic committed to up to 1 million TPUs, worth "tens of billions of dollars", with well over 1 GW online in 2026 [52].

[INF] This hedges Alphabet: Cloud earns whether Gemini or Claude wins. It also weakens the claim that TPUs give *Gemini* exclusive differentiation. Anthropic's Fable 5.2 outranks Neon on AA.

### E. Antitrust and regulatory constraints on distribution

**STR-18 [confirmed (BK; court rulings); medium confidence] The US search case remedies preserved Google's distribution but barred exclusive AI bundling.**
- On 5 August 2024 Judge Amit Mehta ruled that Google illegally maintained monopolies in general search and search text ads [58].
- The remedies opinion of 2 September 2025 [57]:
  - **rejected** forced divestiture of Chrome or Android;
  - **barred** exclusive contracts for Search, Chrome, Google Assistant and the **Gemini app**;
  - **allowed** Google to keep paying for non-exclusive default placement;
  - required sharing certain search index and user-interaction data with qualified competitors, plus some syndication;
  - created a technical committee.
- Mehta cited the rise of generative AI competitors as a reason to avoid harsher structural remedies [57].

[INF] This is a favourable outcome for Google's AI distribution. Gemini can still be pre-installed and paid for as a default, but not exclusively. Status of appeals and any 2026 implementation disputes as of December 2026: **not verified**.

**STR-19 [confirmed (BK); medium confidence; 2026 status unverified] Ad-tech liability and EU fines threaten the ad engine that funds AI.**
- On 17 April 2025 Judge Leonie Brinkema ruled that Google illegally monopolised the publisher ad server and ad exchange markets [59].
- A remedies trial followed in September 2025, with DOJ seeking divestiture of AdX.
- In September 2025 the European Commission fined Google about €2.95B in its own ad-tech case [60].
- The outcome of the US ad-tech remedies as of December 2026 was **not found** this session.

**STR-20 [BK + S; medium/low confidence] EU DMA and AI-content scrutiny.**
- In March 2025 the European Commission issued preliminary DMA findings that Google Search self-preferences its own services and that Google Play restricts steering [61].
- The European Publishers Council has filed a formal complaint over AI Overviews, and antitrust suits cite the 58% click-decline figure [44].
- A European Commission investigation into Google's use of publisher and YouTube content for AI was reported in late 2025 [BK, low confidence, not re-verified].

[INF] AI Overviews and AI Mode, the main mass channels for Gemini 4 in Search, are now the focus of regulatory risk in the EU.

### F. Research output and talent

**STR-21 [confirmed (BK; primary publications); medium-high confidence for pre-2026 items] DeepMind's science and research output is a distinctive asset.**
- AlphaFold 3 (May 2024) [62].
- The 2024 Nobel Prize in Chemistry to Hassabis and John Jumper for AlphaFold [63].
- AlphaEvolve (May 2025). Google claimed it recovered about 0.7% of Google's worldwide compute through better scheduling (vendor claim) [64].
- Genie 3 interactive world model (August 2025) [65].
- Gemini Deep Think gold-medal performance at IMO 2025 [66].
- Isomorphic Labs raised $600M (March 2025) [67].

**DeepMind's 2026 science releases (any AlphaFold successor, Genie 4, science agents) could not be verified this session.** Hassabis's move to chief scientist (STR-03) may signal a renewed science focus. That is inference only.

[INF] Neon's own benchmark profile includes science-oriented results: Google reports Terminal-Bench-Science 70.5%, against 62.86% in Vals' run [S: dossier 03]. That is a link between the science agenda and the product.

**STR-22 [BK + S; medium confidence] Talent moves cut both ways.**
- **Inflows:**
  - The Character.AI licensing and hiring deal (August 2024, reported about $2.7B) brought back Noam Shazeer, who became a Gemini co-lead [69].
  - The July 2025 Windsurf deal (reported about $2.4B for licensing plus hires) brought Varun Mohan and team [68]. In 2026 Mohan leads Antigravity, Google's agentic coding product, through which Neon is heavily distributed [S: dossier 04, ref 77].
- **Outflows:**
  - Meta's 2025 superintelligence hiring spree recruited researchers from Google DeepMind, among others [72].
  - Jeff Dean left in August 2026 [15].
  - Vinyals' departure is single-source [17].

[INF] Google can still buy and keep critical talent. But the 2026 exit of senior figures alongside the 3.5 Pro slip suggests internal strain.

### G. Competitor comparison

**STR-23 [corroborated / BK] OpenAI: consumer scale leader, recovering frontier momentum, partner-dependent infrastructure.**
- **Product momentum:**
  - ChatGPT reached 1.2B WAU (Altman, DevDay, 29 September 2026) [36].
  - GPT-6.3 Astra (11 December; $8/$40) retook #1 on Arena text, #1 on Epoch ECI and #2 on AA. It followed the poorly received GPT-6.2 Astra (17 November) [4][11][12][13].
- **Infrastructure depends on partners [BK]:**
  - Stargate ($500B / 10 GW ambition, January 2025) [53].
  - A 10 GW Nvidia letter of intent (September 2025) [54].
  - A restructured Microsoft partnership (October 2025; Microsoft holds about 27%) [71].
- OpenAI declared an internal "code red" in December 2025 in response to Gemini 3's strength [70, BK].

[INF] OpenAI leads on consumer brand and is regaining model momentum. Google leads on owned compute, cloud and cash flow.

**STR-24 [corroborated; S] Anthropic: capability and enterprise-coding leader, multi-cloud, a Google Cloud customer.**
- Claude Fable 5.2 (9 November; $8/$40) is AA #1 at 65.
- Opus 5.5 ($4/$20) is priced the same as Carbon [3][47].
- VentureBeat surveyed 459 organisations in November 2026: 58% rely most on Claude for coding, 20% on GPT and 5% on Gemini [39].
- On OpenRouter, Anthropic's weekly spend share stayed at 42–54%. Google passed it for only one day, 29 November [38].
- Anthropic's compute is deliberately multi-cloud [52][55, BK]:
  - Google TPUs (up to 1M);
  - AWS Trainium;
  - Microsoft Azure / Nvidia ($30B Azure commitment, November 2025).

**STR-25 [BK + INF; low-medium confidence] Microsoft: distribution and cloud without its own frontier model.**
- Microsoft relies on OpenAI (restructured stake and IP rights through 2032) [71].
- It has added Anthropic models to Copilot (2025) and is building in-house MAI models [BK].
- No Microsoft model appears in the December 2026 frontier leaderboards that sibling workstreams recorded [S: dossier 03].

[INF] Google's model-plus-distribution integration contrasts with Microsoft's distribution-plus-partner model.

**STR-26 [corroborated; S + BK] Meta: moved away from open weights and is a second-tier frontier player.**
- Meta Superintelligence Labs was formed in June 2025 [72, BK].
- Its first frontier model, Muse Wonder (12 October 2026), is **closed-weight** at $4/$20 [45].
- Muse Wonder scores 44 on AA (current page) and about 1511–1513 on Arena text, close to Neon on human preference but far below on AA [45][6].
- Meta was reported in talks to rent and buy Google TPUs (late 2025). No signed deal was found [BK, via S dossier 06].

**STR-27 [corroborated; S] xAI is behind the frontier tier as of December 2026.** Grok 4.7 (21 September 2026; $2/$6) is still xAI's latest model, and Grok 4.8 and Grok 5 had not shipped by mid-December [46].

**STR-28 [estimate; S] Open-weight commoditisation pressures the mid-tier where Neon competes.**
- Open-weight models handled 78% of OpenRouter tokens in the week of 23 November 2026, up from 31% in December 2025 [40].
- DeepSeek V4.1 Flash leads by volume, with about 84.6T tokens in the week of 7 December [40].
- The best open-weight models score about 15–19 AA points below Neon [S: dossier 03].

[INF] Neon's premium is defensible on capability today. But Google's cost advantage has to keep beating near-zero-margin open models on volume workloads. OpenRouter covers only aggregator traffic.

### H. Is Google "winning"? Expert and market views

**STR-29 [disputed] The "Google is winning" narrative has swung back and forth.**
- **Late 2025 [BK]:** Gemini 3 (18 November 2025) prompted a widespread "Google has caught up or is ahead" narrative. OpenAI's "code red" memo and Berkshire Hathaway's disclosed Alphabet stake (November 2025) were read as validation [70].
- **Mid-2026 [S]:** the 3.5 Pro delay, the -4% stock move and the leadership shake-up reversed that narrative [14][15].
- **October–November 2026 [S]:** Carbon's brief AA #1 and the Arena top-three sweep revived it [5][6].
- **Developer reaction to Neon [S]** was broadly positive:
  - Zvi Mowshowitz called it "potentially really good" [49].
  - Theo called it the first Gemini "good enough to deserve a functioning platform".
  - DHH called it "crazy good".
  - a16z's Sriram Krishnan said it was his go-to model.
- **Dissenting views [S]:**
  - Every: "Great… on a short leash" [48].
  - Hacker News commenters suspected "benchmaxxing" [50].
  - VentureBeat's enterprise survey still shows Claude dominant [39].
  - Investors reacted negatively to the Q3 profit miss [23].
- **No sell-side or major-analyst verdict published after Neon (after 18 November) was retrieved this session.**

**STR-30 [inference] Google's distinctive strengths.** Basis: STR-10 to STR-17 and STR-21.
1. The lowest-cost owned compute among frontier labs: TPUs plus its own data centres.
2. Cloud monetisation at scale and rising margin.
3. Billion-user surfaces in Search, the Gemini app, Android, Chrome, YouTube and Workspace, so it does not need to buy distribution.
4. A self-funding ad business supporting about $200B of annual capex.
5. Research depth (DeepMind, a Nobel-winning science track record).
6. Breadth of model portfolio and shipping cadence: four Gemini 4 tiers in seven weeks.
7. Retained default-placement rights after the 2025 remedies.

**STR-31 [inference] Google's distinctive weaknesses.** Basis: STR-02, STR-06 to STR-08, STR-15 to STR-20 and STR-23 to STR-24.
1. No durable model-capability lead: #3–4 by mid-December.
2. Weak enterprise-coding share against Anthropic.
3. AI answers cannibalise the highest-margin profit pool (Search ads).
4. Execution volatility and senior talent loss in 2026.
5. Regulatory exposure across Search, ad tech, the DMA and AI content use.
6. Coopetition: TPUs and Cloud also power Anthropic, and Workspace hosts rival models.
7. Confusing product and pricing taxonomy (element names, tier gating) and developer-quota friction in Antigravity [S: dossier 04].
8. Gaps in independent evaluation: METR has not measured any Gemini model.

**STR-32 [inference] Neon-specific vs broader effects.**

| Attributable to Neon | Not attributable to Neon |
|---|---|
| The $3/$15 price-performance tier | Carbon's AA and Arena leadership |
| The AI Pro upsell in the app, AI Mode and Chrome | Gemini app's 1B MAU |
| The 100T-token API milestone | Q3 Cloud growth and backlog |
| The OpenRouter coding-share spike (17%, then 11.9%) | Capex |
| Part of the T3 Code share gain | TPU deals |
| Default model in Antigravity's Orchestrator | Antitrust outcomes |
| | The Apple deal |
| | The Ultra-subscriber doubling (family-level) |

Neon strengthens Google's position **at the margin of developer adoption and subscription monetisation**. The structural position comes from assets built over 2016–2025.

**STR-33 [forecast] What will decide whether the advantage is sustainable (next 3–12 months).**
1. **Q4 2026 results (about early February 2027):** subscription and Cloud growth after Neon, AI Mode ad yield, the cause of the Q3 EPS miss, and 2027 capex guidance.
2. **Whether Google can hold a top-two capability position** as Anthropic (a rumoured "Opus 5.6"), OpenAI (the cadence after GPT-6.3) and xAI (Grok 4.8/5) ship.
3. **Enterprise coding share:** whether surveys after Neon move off the 5% baseline.
4. **Antitrust:** the ad-tech remedies outcome, appeals in the search case and EU DMA decisions.
5. **External TPU sales** beyond Anthropic, for example Meta.

Base case [forecast, low-medium confidence]: Google keeps structural cost and distribution leadership through 2027, while model leadership rotates among the three labs.

---

## Quantitative Data

| # | Metric | Entity | Value | Unit | As of | Classification | Source |
|---|---|---|---|---|---|---|---|
| 1 | API input / output price | Gemini 4 Neon | 3 / 15 | USD per 1M tokens | 2026-11-18 | corroborated | [1][10] |
| 2 | API price after 2026-12-01 | Gemini 4 Carbon / Argon | 4 / 20 | USD per 1M tokens | 2026-12-01 | corroborated | [10] |
| 3 | API price | GPT-6.3 Astra (<272K) | 8 / 40 | USD per 1M tokens | 2026-12-11 | corroborated | [4][12] |
| 4 | API price | Claude Fable 5.2 | 8 / 40 | USD per 1M tokens | 2026-11-09 | confirmed | [S03] |
| 5 | API price | Claude Opus 5.5 | 4 / 20 | USD per 1M tokens | 2026-09-22 | confirmed | [47] |
| 6 | AA Intelligence Index (xhigh) | Gemini 4 Neon | 61 | index pts | 2026-11-18 | confirmed (AA) | [3] |
| 7 | AA Intelligence Index (max) | Claude Fable 5.2 | 65 | index pts | 2026-12 | confirmed (AA) | [4] |
| 8 | AA Intelligence Index (max) | GPT-6.3 Astra | 64 | index pts | 2026-12-11 | confirmed (AA) | [4] |
| 9 | AA Intelligence Index (launch) | Gemini 4 Carbon | 59 (#1) | index pts | 2026-10-29 | corroborated | [5] |
| 10 | AA cost per task (xhigh) | Gemini 4 Neon | 6.44 | USD | 2026-11-18 | confirmed (AA) | [3] |
| 11 | AA cost per task | GPT-6.3 Astra | 6.13 | USD | 2026-12-11 | confirmed (AA) | [4] |
| 12 | AA cost per task | Claude Fable 5.2 | 26.54 | USD | 2026-12 | confirmed (AA) | [4] |
| 13 | Epoch ECI | GPT-6.3 Astra / Fable 5.2 / Neon | 175 / 172 / 170 | ECI | 2026-12-16 | confirmed (Epoch) | [7] |
| 14 | Arena text score | GPT-6.3 Astra (Max) / Neon (xHigh) | 1549 / 1511 | Elo | ~2026-12-16 | corroborated / estimate | [6] |
| 15 | Vals Index | GPT-6.3 Astra / Fable 5.2 / Neon | 71.74 / 70.35 / 69.76 | % | 2026-12-15 | confirmed (Vals snapshot) | [9] |
| 16 | Gemini 4 models released | Google | 4 | models in ~7 weeks | 2026-09-30 to 2026-11-18 | corroborated | [3] |
| 17 | Alphabet share move on 3.5 Pro delay report | Alphabet | -4 (-4.4 per some) | % | 2026-07-16 | corroborated | [14] |
| 18 | Market value lost on delay day | Alphabet | ~199 | USD bn | 2026-07-16 | estimate | [14] |
| 19 | Alphabet closing price on delay day | Alphabet | 354.46 | USD | 2026-07-16 | estimate (single outlet) | [14] |
| 20 | Neon cumulative API tokens about 2 weeks after launch | Gemini 4 Neon | 100 | trillion tokens | ~2026-12-04 | vendor_claim | [27][28] |
| 21 | AI Ultra subscription growth since Gemini 4 launch | Google AI Ultra | >100 | % | 2026-12-04 | vendor_claim | [27][28] |
| 22 | Antigravity DAU growth | Google Antigravity | >60 | % | 2026-12-04 | vendor_claim | [27] |
| 23 | Gemini app MAU | Gemini app | 1 (1B+) | billion | Q3 2026 | vendor_claim / confirmed disclosure | [19][34] |
| 24 | Gemini app and web MAU (panel) | Gemini | 662 | million | 2026-05 | estimate (Sensor Tower) | [35] |
| 25 | Gemini app-only MAU (panel) | Gemini | 591 | million | Q3 2026 | estimate (single source) | [35] |
| 26 | ChatGPT weekly active users | ChatGPT | 1.2 | billion | 2026-09-29 | vendor_claim | [36] |
| 27 | AI Overviews monthly users | Google Search | 2.5 (2.5B+) | billion | 2026-05 | vendor_claim | [33] |
| 28 | AI Mode monthly users | Google Search | 1 (1B+) | billion | 2026-05 | vendor_claim | [33] |
| 29 | Paid subscriptions, all Google services | Alphabet | 350 | million | Q1 2026 | vendor_claim | [32] |
| 30 | Gemini Enterprise paid seats | Gemini Enterprise | 8 (8M+) | million | Q4 2025 | vendor_claim | [S04] |
| 31 | Fortune 100 using Gemini Enterprise | Gemini Enterprise | ~90 | % | Q3 2026 | vendor_claim | [26] |
| 32 | Alphabet revenue | Alphabet | 127.6 | USD bn | Q3 2026 | confirmed | [19][23] |
| 33 | Alphabet EPS vs consensus | Alphabet | 2.12 vs ~3.02 | USD | Q3 2026 | corroborated / estimate | [23] |
| 34 | After-hours share move on Q3 results | Alphabet | -10 | % | 2026-10-28 | corroborated | [23] |
| 35 | Google Cloud revenue | Google Cloud | 30.7 | USD bn | Q3 2026 | confirmed | [19][26] |
| 36 | Google Cloud revenue growth | Google Cloud | 103 | % YoY | Q3 2026 | confirmed | [19][26] |
| 37 | Google Cloud operating margin | Google Cloud | 36.2 (from 23.7) | % | Q3 2026 | corroborated | [26] |
| 38 | Google Cloud backlog | Google Cloud | 560.8 | USD bn | 2026-09-30 | confirmed (via secondary) | [26] |
| 39 | First-party API throughput | Google model APIs | ~32 | bn tokens/min | Q3 2026 | vendor_claim | [21] |
| 40 | Search & other revenue | Google Search | 63.35 | USD bn | Q3 2026 | corroborated | [25] |
| 41 | Search & other growth (Q3 vs Q2) | Google Search | 12 vs 17 | % YoY | Q3 2026 | confirmed | [19][25] |
| 42 | Paid clicks growth (Q3 vs Q1–Q2) | Google Search | 8 vs 13 | % YoY | Q3 2026 | corroborated | [25] |
| 43 | Capex trajectory | Alphabet | ~205 | USD bn | FY2026 (as of 2026-10-28) | vendor_claim (headline only) | [22] |
| 44 | Capex guidance (initial) | Alphabet | 175–185 | USD bn | FY2026 (2026-02-04) | vendor_claim (BK) | [S06] |
| 45 | Position-1 CTR reduction with AI Overviews | Google Search (Ahrefs) | 58 | % | 2026-02 | estimate | [44] |
| 46 | Enterprise reliance for coding: Claude / GPT / Gemini | 459 organisations (VentureBeat) | 58 / 20 / 5 | % | 2026-11 | estimate (survey) | [39] |
| 47 | Google share of Google+Anthropic OpenRouter spend | Google | 51.5 | % | 2026-11-29 (one day) | corroborated | [38] |
| 48 | Anthropic weekly OpenRouter spend share range | Anthropic | 42–54 | % | 2026-10 to 2026-11 | corroborated | [38] |
| 49 | Neon share of OpenRouter coding spend | Gemini 4 Neon | 17, then 11.9 | % | wk of 2026-11-23, then 2026-12-07 | corroborated / estimate | [S04] |
| 50 | Open-weight share of OpenRouter tokens | Open-weight models | 78 (from 31) | % | wk of 2026-11-23 (vs 2025-12) | estimate | [40] |
| 51 | Gemini share of T3 Code user turns | Gemini models | 1 to 15 | % | 2026-11-11 to 2026-12-01 | corroborated (one chart) | [S04] |
| 52 | Apple-Google Gemini deal value | Apple / Google | ~1 | USD bn/yr | 2026-01 | estimate (press report) | [41] |
| 53 | Anthropic TPU commitment | Anthropic | up to 1,000,000 | TPUs | 2025-10-23 | confirmed (BK) | [52] |
| 54 | Anthropic TPU capacity online in 2026 | Anthropic | >1 | GW | 2025-10-23 | confirmed (BK) | [52] |
| 55 | Ironwood pod size / peak FP8 | TPU v7 | 9,216 chips / 42.5 | chips / exaflops | 2025-04-09 | vendor_claim (BK) | [56] |
| 56 | Stargate headline commitment | OpenAI et al. | 500 | USD bn | 2025-01-21 | vendor_claim (BK) | [53] |
| 57 | OpenAI–Nvidia LOI capacity | OpenAI | 10 | GW | 2025-09-22 | vendor_claim (BK) | [54] |
| 58 | Anthropic Azure compute commitment | Anthropic | 30 | USD bn | 2025-11-18 | vendor_claim (BK) | [55] |
| 59 | Microsoft stake in OpenAI after restructuring | Microsoft | ~27 | % | 2025-10-28 | confirmed (BK) | [71] |
| 60 | EU ad-tech fine | Google | ~2.95 | EUR bn | 2025-09 | confirmed (BK) | [60] |
| 61 | Windsurf licensing / hiring deal | Google | ~2.4 | USD bn | 2025-07 | corroborated (BK, press) | [68] |
| 62 | Character.AI licensing deal | Google | ~2.7 | USD bn | 2024-08 | corroborated (BK, press) | [69] |
| 63 | Isomorphic Labs external raise | Isomorphic Labs | 600 | USD mn | 2025-03 | confirmed (BK) | [67] |
| 64 | Compute recovered by AlphaEvolve scheduling heuristic | Google | ~0.7 | % of worldwide compute | 2025-05 | vendor_claim (BK) | [64] |

Not entered, because they could not be sourced this session: Android active devices in 2026, Chrome and Search share in 2026, YouTube and Workspace users in 2026, OpenAI and Anthropic 2026 revenue and valuation, Alphabet market cap in December 2026, Q4 2026 guidance, DeepMind headcount, and ad-tech remedy terms.

---

## Pre-release vs Post-release Observations

| Dimension | Pre-Neon (to 2026-11-17) | Post-Neon (2026-11-18 to 2026-12-17) | Attribution |
|---|---|---|---|
| Frontier standing | 3.5 Pro slip (July); Carbon AA #1 on 10-29; Fable 5.2 #1 from 11-09 [5][14] | Neon AA #3; Google holds Arena top three (11-18); GPT-6.3 Astra takes Arena and ECI #1 (12-11) [3][4][6][7] | Family-level gains; Neon adds price-performance |
| Market narrative | Delay (-4%), leadership shake-up, Q3 profit miss (-10% AH) [14][15][23] | Developer praise (Zvi, Theo, DHH), "short leash" and "benchmaxxing" doubts [48][49][50] | Neon improved developer sentiment; no post-Neon financial verdict |
| Developer share | Claude dominant: 58% enterprise coding; Anthropic 42–54% OpenRouter spend [38][39] | Google passes Anthropic in spend for one day; Neon 17% then 11.9% of coding spend [38][S04] | Neon-specific, partly normalising |
| Consumer distribution | Gemini app 1B+ MAU; AI Overviews 2.5B+; AI Mode 1B+ [19][33] | Neon in app (Pro), AI Mode and Chrome as a paid opt-in [31] | Scale is not Neon; upsell is Neon |
| Enterprise | 8M+ Gemini Enterprise seats; Cloud +103% [26][S04] | Gemini agent and minis (12-09) with rival models allowed [29][30] | Family / platform-level |
| Regulation | Search remedies (Sept 2025) keep defaults; ad-tech liability (April 2025) [57][59] | No change verified | Not Neon |
| Infrastructure | Anthropic 1M TPU deal; capex heading toward about $205B [22][52] | No new disclosure verified | Not Neon |

---

## Contradictions

1. **Who is "winning".** Google-favourable signals (Carbon AA #1 briefly, Arena top-three sweep, Neon's price-performance, OpenRouter spend lead for one day) conflict with independent December rankings. Those put Fable 5.2 and GPT-6.3 Astra ahead, and enterprise surveys still show Claude at 58% vs Gemini at 5% for coding [3][4][6][38][39].
2. **Gemini user scale.** Google says 1B+ MAU. Sensor Tower estimates 591M (app only) to 662M (app and web). ChatGPT's 1.2B is WAU, which is not comparable [19][35][36].
3. **Neon pricing.** The scouting lead said "$3/$15 promotional, then $4/$20". Sibling evidence shows $3/$15 is the standard rate, and the $2/$10 to $4/$20 schedule applied to Carbon and Argon [10].
4. **Capex.** $175–185B (February 2026 guidance, BK) vs "toward about $205B" (Q3 headline) [22]. This is probably a mid-year raise, but unverified.
5. **TPU moat vs leasing to a rival.** TPUs are framed as Google's moat, yet up to 1M TPUs are committed to Anthropic, whose Fable 5.2 outranks Neon [52].
6. **Platform vs model strategy.** Google promotes Gemini 4 as best-in-class, yet its own Workspace Gemini agent lets admins choose Anthropic and OpenAI models [29][30].
7. **Gemini 3.5 Pro status.** "Cancelled" (SemiAnalysis, single source) vs "in partner testing" in Google materials as late as 20 September [18].
8. **Kavukcuoglu's title.** SVP vs CEO of Google DeepMind [15].
9. **AI-driven R&D speed-up.** The reported FT interview credits recursive self-improvement, but Google's own report found no significant speed-up [16].

---

## Limitations

- **Zero live searches** were executed by this workstream because the shared search budget was exhausted, and direct page fetches are blocked.
- **Sibling-recorded items** come from search-result extracts in earlier workstreams. I did not re-open them, and some come from aggregator or low-tier sites (GuruFocus, FourWeekMBA, SQ Magazine, The Open Press).
- **Background-knowledge items** (antitrust rulings, DeepMind research, talent deals, competitor financing) date from before about June 2026 and were not re-verified. Their exact figures and URLs need checking.
- **No information was obtained for June to December 2026** on:
  - US search-case appeals or implementation;
  - ad-tech remedies;
  - EU DMA decisions;
  - DeepMind 2026 science releases;
  - Meta–Google TPU deal status;
  - OpenAI and Anthropic 2026 financials;
  - Alphabet market capitalisation;
  - analyst ratings after Neon.
- Alphabet has published no financials after Neon. Q4 2026 results are expected in about early February 2027.
- Vendor claims (Pichai's usage figures, Cloud customer counts, TPU specifications) are unaudited.

---

## Unresolved Questions

1. **US search case:** what is the status of Google's appeal of the August 2024 liability ruling and the September 2025 remedies, and have the data-sharing or technical-committee provisions affected Gemini distribution deals (Samsung, Apple, carriers) in 2026?
2. **US ad-tech case:** what remedies did Judge Brinkema order (AdX divestiture or behavioural), and when?
3. **EU DMA:** were non-compliance decisions or fines issued against Google Search or Play in 2025–2026? What is the status of the EU probe into AI Overviews and AI content use?
4. **DeepMind 2026 research:** what science outputs were released in 2026 (AlphaFold successors, Genie 4, AlphaEvolve 2, AI co-scientist, Isomorphic clinical milestones)?
5. **Talent:** has Oriol Vinyals actually left, and what other senior DeepMind departures or hires happened in 2026?
6. **Platform figures for 2026:** Android active devices, Chrome share, Search share (StatCounter), YouTube users and Workspace paid seats.
7. **Competitors' 2026 financials:** OpenAI revenue, valuation and compute commitments; Anthropic run-rate revenue and valuation.
8. **Alphabet valuation and analysts:** Alphabet's market capitalisation and share performance in 2026 year-to-date, and sell-side views after Neon.
9. **Q3 2026 EPS miss:** what caused it (depreciation, equity-investment marks, legal charges)?
10. **Q4 2026 results:** will Alphabet attribute subscription or Cloud growth to Neon specifically?
11. **Apple:** does Apple's Siri use any Gemini 4 model, including Neon, for refinement, and what does Google actually earn from the deal?
12. **Meta TPUs:** has Meta signed a TPU deal with Google?
13. **METR:** will METR evaluate a Gemini 4 model?

---

## Sources

Status key: **[S]** = recorded by a sibling dossier in this project from live search (not re-opened here). **[BK]** = background knowledge before about June 2026; URL is the best-known canonical location and was **not re-verified this session**.

1. "Introducing Gemini 4 Neon" — Google (blog.google), Koray Kavukcuoglu — 2026-11-18 — https://blog.google/innovation-and-ai/models-and-research/gemini-models/introducing-gemini-4-neon/ [S]
2. "Google launches Gemini 4 Neon with Carbon quality at Flash speeds, live for AI Pro" — 9to5Google — 2026-11-18 — https://9to5google.com/2026/11/18/gemini-4-neon-announcement/ [S]
3. "Google continues to accelerate its release cadence with Gemini 4 Neon" — Artificial Analysis — 2026-11-18 — https://artificialanalysis.ai/articles/gemini-4-neon-intelligence-gain [S]
4. "OpenAI's GPT-6.3 Astra is 1 point behind Claude Fable 5.2 at ~4x lower Cost per Task" — Artificial Analysis — 2026-12-11 — https://artificialanalysis.ai/articles/gpt-6-3-astra-new-number-two-intelligence ; leaderboard https://artificialanalysis.ai/leaderboards/models [S]
5. "Gemini 4 Carbon Ranks No. 1 on Artificial Analysis Index, Ahead of Claude Opus 5.5" — Trending Topics — 2026-10-29 — https://www.trendingtopics.eu/gemini-4-carbon-dethrones-claude-opus-5-5/ [S]
6. "LMArena leaderboard (December 2026)" / Expert board — BenchLeader (mirror of Arena) — 2026-12 — https://www.benchleader.com/benchmarks/lmarena_text ; https://www.benchleader.com/benchmarks/lmarena_text_expert ; "Google Gemini 4 Dominates Top 3 Spots" — 36Kr — https://eu.36kr.com/en/p/4084426587793792 [S]
7. "GPT-6.3 Astra" model page / AI benchmarks hub — Epoch AI — 2026-12-16 — https://epoch.ai/models/gpt-6-3-astra ; https://epoch.ai/benchmarks [S]
8. "Q4 2026 capability update" — METR — 2026-11-20 — https://metr.org/blog/2026-11-20-q4-2026-capability-update/ [S]
9. "Vals Index Leaderboard" — Vals AI / BenchLM — 2026-12-15 — https://www.vals.ai/benchmarks/vals_index ; https://benchlm.ai/benchmarks/valsindex [S]
10. "Google Gemini API Price Increase Tuesday Puts Gemini 4 Argon at Carbon's $4/$20; Neon Costs 25% Less" — Tech Times — 2026-11-30 — https://www.techtimes.com/articles/331799/20261130/google-gemini-api-price-increase-tuesday-puts-gemini-4-argon-carbons-4-20-neon-costs-25-less.htm [S]
11. "OpenAI announces GPT-6.3 Astra after lukewarm reception to its previous model" — CNBC — 2026-12-11 — https://www.cnbc.com/2026/12/11/openai-announces-gpt-6point3-astra-its-latest-ai-model.html [S]
12. "OpenAI launches GPT-6.3 Astra with native audio-video perception and 24-hour Persistent mode" — VentureBeat — 2026-12-11 — https://venturebeat.com/technology/openai-launches-gpt-6-3-astra-with-native-audio-video-perception-and-24-hour-persistent-mode [S]
13. "OpenAI's GPT-6.2 Astra cuts prices 20%, but early testers push back" — The Next Web — 2026-11-17 — https://thenextweb.com/news/gpt-6-2-astra-sol-openai-launch-price-epoch-testers [S]
14. "Alphabet shares fall on report its most powerful AI model Gemini 3.5 Pro is delayed" — CNBC — 2026-07-16 — https://www.cnbc.com/2026/07/16/alphabet-stock-gemini-3-5-pro-ai.html ; Startup Fortune — https://startupfortune.com/gemini-35-pros-delay-just-cost-alphabet-nearly-200-billion-in-a-day/ [S]
15. "Demis Hassabis steps down… Google DeepMind AI shakeup" — Fortune — 2026-08-05 — https://fortune.com/2026/08/05/demis-hassabis-steps-down-google-deepmind-ai-shakeup/ ; Axios — https://axios.com/2026/08/05/google-deepmind-demis-hassabis-ai ; TechRepublic — https://techrepublic.com/article/news-google-ai-leadership-hassabis-jeff-dean [S]
16. "Gemini 4 is in post-training and could ship before the end of 2026" — The Next Web — 2026-09 — https://thenextweb.com/news/gemini-4-release-kavukcuoglu-post-training ; Dataconomy — https://dataconomy.com/2026/09/25/deepmind-says-gemini-4-is-coming-much-earlier-than-expected/ ; Startup Fortune — https://startupfortune.com/google-deepmind-says-ai-is-speeding-up-gemini-but-hasnt-shown-how-much/ [S]
17. "Google launches flagship AI model Gemini 4 Argon for developers, businesses" — Reuters (via Yahoo) — 2026-10-13 — https://tech.yahoo.com/ai/gemini/articles/google-launches-flagship-ai-model-160147613.html [S]
18. "Google Has Silently Canceled Gemini 3.5 Pro, Says SemiAnalysis Report" — wpnews / Geeky Gadgets — 2026-08 — https://wpnews.pro/news/google-has-silently-canceled-gemini-3-5-pro-says-semi-analysis-report ; https://www.geeky-gadgets.com/google-gemini-3-5-pro-canceled-rumors/ [S]
19. Alphabet Form 8-K Exhibit 99.1, Q3 2026 results — SEC — 2026-10-28 — https://www.sec.gov/Archives/edgar/data/0001652044/000165204426000080/googexhibit991q32026.htm ; earnings release — https://s206.q4cdn.com/479360582/files/doc_news/2026/Oct/28/attachments/2026q3-alphabet-earnings-release.pdf [S]
20. Alphabet Q3 2026 earnings slides — Alphabet IR — 2026-10-28 — https://s206.q4cdn.com/479360582/files/doc_financials/2026/q3/2026q3-alphabet-earnings-slides.pdf [S]
21. "Alphabet (GOOGL) Q3 2026 Earnings Call Transcript" — The Motley Fool — 2026-10-29 — https://www.fool.com/earnings/call-transcripts/2026/10/29/alphabet-googl-q3-2026-earnings-call-transcript/ ; AICoder — https://aicoder.com/news/news-20261028-alphabet-q3-2026-google-cloud-103-percent-32b-tokens-per-minute-gemini-app-1b-users [S]
22. "Alphabet Q3 2026 Earnings Call Highlights: Cloud Revenue Doubles, Gemini Hits 1 Billion Users, and CapEx Surges Toward $205 Billion" — GuruFocus — 2026-10 — https://www.gurufocus.com/news/9149651/alphabet-inc-goog-q3-2026-earnings-call-highlights-cloud-revenue-doubles-gemini-hits-1-billion-users-and-capex-surges-toward-205-billion [S]
23. "Alphabet Q3 2026 slides: $128B revenue overshadowed by profit miss" / "profit miss sparks 10% after-hours drop" — Investing.com — 2026-10 — https://www.investing.com/news/company-news/alphabet-q3-2026-slides-128b-revenue-overshadowed-by-profit-miss-93CH-4981067 ; https://au.investing.com/news/stock-market-news/earnings-call-transcript-alphabet-q3-2026-profit-miss-sparks-10-afterhours-drop-93CH-4723217 [S]
24. "Paid search is moving up the funnel: Google admits AI Mode pays less" — Search Engine Journal — 2026-10/11 — https://www.searchenginejournal.com/paid-search-is-moving-up-the-funnel-google-admits-ai-mode-pays-less/595875/ [S]
25. "Alphabet cites AI Mode's lower monetization as Google's paid-click growth slows to 8%" — California Today — 2026-10 — https://californiatoday.com/news/silicon-valley/google-ai-mode-paid-clicks-alphabet-q3-2026/ ; MLQ.ai — https://mlq.ai/news/alphabets-search-growth-slowed-as-ai-mode-queries-shifted-into-lower-yield-formats/ [S]
26. "Google Cloud Platform Statistics 2026: Revenue Up 103% to $30.7 Billion and a $560.8 Billion Backlog" — SQ Magazine — 2026 — https://sqmagazine.co.uk/google-cloud-platform-statistics/ [S]
27. "Gemini 4 Neon pushes usage to 'all time highs,' Sundar Pichai says" — 9to5Google — 2026-12-04 — https://9to5google.com/2026/12/04/gemini-4-neon-pushes-usage-to-all-time-highs-sundar-pichai-says/ [S]
28. "Gemini 4 Neon Passed 100T API Tokens in Two Weeks: Pichai" — FourWeekMBA — 2026-12 — https://fourweekmba.com/ai-gemini-4-neon-passed-100t-api-tokens-in-two-weeks-pichai/ ; "Google AI Ultra Subs Have Doubled…" — OfficeChai — https://officechai.com/ai/google-ai-ultra-subs-have-doubled-since-geminis-launch-antigravitys-daus-are-up-60-sundar-pichai/ ; The Open Press — https://theopenpress.in/article/gemini-4-neon-100-trillion-tokens-two-weeks-pichai [S]
29. "Bringing the Gemini agent to businesses everywhere" — Google (CEO message) — 2026-12-09 — https://blog.google/company-news/inside-google/message-ceo/gemini-agent-expansion/ ; "Introducing the Gemini agent and minis in Google Workspace" — https://workspace.google.com/blog/product-announcements/introducing-the-gemini-agent-and-minis-in-google-workspace [S]
30. "Google unveils Gemini 'mini' agents for personal and team tasks" — Computerworld — 2026-12 — https://www.computerworld.com/article/4259866/google-unveils-gemini-mini-agents-for-personal-and-team-tasks.html [S]
31. "Google Brings Gemini 4 Neon to Search AI Mode for AI Pro and Ultra Subscribers" — Android Headlines — 2026-12 — https://www.androidheadlines.com/2026/12/gemini-4-neon-google-search-ai-mode-subscribers.html [S]
32. "Q1 2026 earnings call: Remarks from our CEO" — Google — 2026-04-29 — https://blog.google/company-news/inside-google/message-ceo/alphabet-earnings-q1-2026/ [S]
33. "I/O 2026: Welcome to the agentic Gemini era" — Google — 2026-05-19 — https://blog.google/intl/en-in/company-news/technology/sundar-pichai-io-2026/ ; AI Overviews / AI Mode statistics — https://en.wikipedia.org/wiki/AI_Mode [S]
34. "Google closes in on another billion-user product with Gemini" — TechCrunch — 2026-07-23 — https://techcrunch.com/2026/07/23/google-closes-in-on-another-billion-user-product-with-gemini/ [S]
35. "Sensor Tower: Claude grows 1,260 percent, but ChatGPT still leads" — Trending Topics — 2026 — https://www.trendingtopics.eu/sensor-tower-claude-growth-chatgpt-gemini/ ; chartrival — https://chartrival.com/tech/articles/chatgpt-vs-gemini-users [S]
36. "ChatGPT Statistics: 1.2 Billion Weekly Active Users, Sourced" — whizi.io — 2026 — https://whizi.io/resources/chatgpt-statistics/ [S]
37. "AI Assistants Sweep Top Two Spots on US App Store for First Time" — BigGo Finance — 2026-12 — https://finance.biggo.com/news/0f5cb931-7584-4d37-8e4e-55c3e8acded2 [S]
38. "Google overtakes Anthropic on OpenRouter" — The New Stack — 2026-11/12 — https://thenewstack.io/google-overtakes-anthropic-openrouter/ ; Tech Startups — https://techstartups.com/2026/11/30/google-overtakes-anthropic-in-ai-model-spending-for-the-first-time-in-2026-openrouter-finds/ ; AI Matter — https://aimatter.in/2026/12/01/gemini-4-neon-gives-google-51-5-of-openrouter/ [S]
39. "Gemini 4 Neon is gaining ground with developers, but Claude led Gemini 58% to 5% for coding in VB's November surveys" — VentureBeat — 2026-12 — https://venturebeat.com/orchestration/gemini-4-neon-is-gaining-ground-with-developers-but-claude-led-gemini-58-to-5-for-coding-in-vbs-november-surveys [S]
40. "Open-weight models are now dominating OpenRouter" — The Register — 2026-12-09 — https://www.theregister.com/ai-and-ml/2026/12/09/open-weight-models-are-now-dominating-openrouter/5315656 ; OpenRouter rankings — https://openrouter.ai/rankings [S]
41. "Apple Taps Google Gemini to Power Next-Generation Siri in Landmark AI Partnership" — tech-ish — 2026-01-12 — https://tech-ish.com/2026/01/12/apple-taps-google-gemini-to-power-next-generation-siri-in-landmark-ai-partnership/ [S]
42. "I spent 48 hours comparing Siri AI to Gemini" — Android Authority — 2026 — https://www.androidauthority.com/siri-ai-vs-gemini-hands-on-comparison-3677330/ [S]
43. "iOS 27 'Extensions' will reportedly allow Siri to use Google Gemini and Claude" — Tom's Guide — 2026 — https://www.tomsguide.com/phones/iphones/beyond-chatgpt-ios-27-extensions-will-reportedly-allow-siri-to-use-google-gemini-and-claude [S]
44. "Google updates AI Overviews with Further Exploration links… as 58% publisher click decline triggers antitrust suits" — The Next Web — 2026 — https://thenextweb.com/news/google-ai-overviews-publisher-links-search-traffic [S]
45. "Introducing Muse Wonder and Muse Wonder Full" — Meta — 2026-10-12 — https://about.fb.com/news/2026/10/introducing-muse-wonder-models/ ; TechCrunch — https://techcrunch.com/2026/10/12/meta-releases-its-first-frontier-model-muse-wonder/ ; AA — https://artificialanalysis.ai/models/muse-wonder [S]
46. "Grok 4.8 Remains Unreleased" — Gate — 2026-12 — https://www.gate.com/news/detail/grok-48-remains-unreleased-xais-rl-training-extends-past-59-day-gap-25741399 [S]
47. "Anthropic releases Opus 5.5 with lower prices and Fable-level performance" — TechCrunch — 2026-09-22 — https://techcrunch.com/2026/09/22/anthropic-releases-opus-5.5-with-lower-prices-and-fable-level-performance/ [S]
48. "Google's Neon Is Great… On a Short Leash" — Every — 2026-11-24 — https://every.to/context-window/google-s-neon-is-great-on-a-short-leash [S]
49. "AI #196: The Return" — Zvi Mowshowitz (Substack) — 2026-11/12 — https://thezvi.substack.com/p/ai-196-the-return [S]
50. Gemini 4 Neon launch thread — Hacker News — 2026-11 — https://news.ycombinator.com/item?id=50552424 [S]
51. Developer praise roundup (DHH, Sweeney, Rauch) — OfficeChai — 2026-11 — https://officechai.com/ai/gemini-4-neon-receives-praise-from-ruby-on-rails-creator-epic-games-founder-vercel-ceo-others/ ; "Users say Antigravity still burns weekly quotas after Google's Neon fix" — TechCity Authority — https://www.techcityauthority.com/2026/11/users-say-antigravity-neon-fix-still-burns-weekly-quotas.html [S]
52. "Expanding our use of Google Cloud TPUs and Services" — Anthropic — 2025-10-23 — https://www.anthropic.com/news/expanding-our-use-of-google-cloud-tpus-and-services [BK]
53. "Announcing The Stargate Project" — OpenAI — 2025-01-21 — https://openai.com/index/announcing-the-stargate-project/ [BK]
54. "OpenAI and NVIDIA announce strategic partnership to deploy 10 gigawatts of NVIDIA systems" — OpenAI — 2025-09-22 — https://openai.com/index/openai-nvidia-systems-partnership/ [BK]
55. "Microsoft, NVIDIA and Anthropic announce strategic partnerships" — Anthropic — 2025-11-18 — https://www.anthropic.com/news/microsoft-nvidia-anthropic-announce-strategic-partnerships [BK]
56. "Ironwood: The first Google TPU for the age of inference" — Google — 2025-04-09 — https://blog.google/products/google-cloud/ironwood-tpu-age-of-inference/ [BK]
57. United States v. Google LLC (search), memorandum opinion on remedies — U.S. District Court for D.C. (Judge Mehta) — 2025-09-02 — https://www.justice.gov/atr/case/us-and-plaintiff-states-v-google-llc [BK; URL not re-verified]
58. United States v. Google LLC (search), memorandum opinion on liability — U.S. District Court for D.C. — 2024-08-05 — https://www.justice.gov/atr/case/us-and-plaintiff-states-v-google-llc [BK; URL not re-verified]
59. United States v. Google LLC (ad tech), liability opinion — U.S. District Court E.D. Va. (Judge Brinkema) — 2025-04-17 — https://www.justice.gov/opa/pr/department-justice-prevails-landmark-antitrust-case-against-google [BK; URL not re-verified]
60. Commission fines Google €2.95 billion over abusive practices in online advertising technology — European Commission — 2025-09-05 — https://ec.europa.eu/commission/presscorner/home/en [BK; URL not re-verified]
61. Commission preliminary findings under the DMA (Alphabet: Google Search self-preferencing; Google Play steering) — European Commission — 2025-03-19 — https://ec.europa.eu/commission/presscorner/home/en [BK; URL not re-verified]
62. "Accurate structure prediction of biomolecular interactions with AlphaFold 3" — Nature / Google DeepMind — 2024-05-08 — https://www.nature.com/articles/s41586-024-07487-w [BK]
63. The Nobel Prize in Chemistry 2024 (Baker; Hassabis and Jumper) — NobelPrize.org — 2024-10-09 — https://www.nobelprize.org/prizes/chemistry/2024/summary/ [BK]
64. "AlphaEvolve: A Gemini-powered coding agent for designing advanced algorithms" — Google DeepMind — 2025-05-14 — https://deepmind.google/discover/blog/alphaevolve-a-gemini-powered-coding-agent-for-designing-advanced-algorithms/ [BK]
65. "Genie 3: A new frontier for world models" — Google DeepMind — 2025-08-05 — https://deepmind.google/discover/blog/genie-3-a-new-frontier-for-world-models/ [BK]
66. "Advanced version of Gemini with Deep Think officially achieves gold-medal standard at the International Mathematical Olympiad" — Google DeepMind — 2025-07-21 — https://deepmind.google/discover/blog/advanced-version-of-gemini-with-deep-think-officially-achieves-gold-medal-standard-at-the-international-mathematical-olympiad/ [BK]
67. Isomorphic Labs announces $600M external investment round — Isomorphic Labs — 2025-03-31 — https://www.isomorphiclabs.com/articles/isomorphic-labs-announces-600m-external-investment-round [BK; URL not re-verified]
68. Google hires Windsurf CEO Varun Mohan and team in ~$2.4B licensing deal — press reports (The Verge, Reuters, Bloomberg) — 2025-07-11 — https://www.theverge.com/ (article URL not re-verified) [BK]
69. Google–Character.AI licensing deal and Noam Shazeer's return (~$2.7B, reported) — press reports (WSJ, The Information) — 2024-08 — https://www.wsj.com/ (article URL not re-verified) [BK]
70. OpenAI "code red" memo responding to Gemini 3 — press reports (The Information, WSJ) — 2025-12-01/02 — https://www.theinformation.com/ (article URL not re-verified) [BK]
71. "The next chapter of the Microsoft–OpenAI partnership" — Microsoft — 2025-10-28 — https://blogs.microsoft.com/blog/2025/10/28/the-next-chapter-of-the-microsoft-openai-partnership/ [BK]
72. Meta forms Meta Superintelligence Labs; hiring from OpenAI, Google DeepMind and others — press reports (Bloomberg, CNBC) — 2025-06-30 — https://www.cnbc.com/ (article URL not re-verified) [BK]
73. Sibling project dossiers (internal cross-references): /home/user/Australia-Game-/research/gemini-4-neon/dossiers/01-release-intelligence.md ; 03-competitive-intelligence.md ; 04-adoption-reception.md ; 05-google-ecosystem.md ; 06-infrastructure.md. Tags [S03], [S04], [S06] refer to these.
74. (reserved)
75. "Q3 earnings call: Remarks from our CEO" (Q3 2025; "full stack approach" framing) — Google — 2025-10-29 — https://blog.google/inside-google/message-ceo/alphabet-earnings-q3-2025/ [S URL; quote BK]

---

## Independent Verification

*Adversarial fact-check, 2026-12-17.*

**Main limitation.** The shared WebSearch budget (200 calls across all agents this turn) ran out after **one** fresh query from this checker: "Gemini 3.5 Pro delay Bloomberg Alphabet shares fall July 2026" [IV1]. Three more queries were refused: the Hassabis/Kavukcuoglu shake-up, Neon pricing, and AA/Astra rankings.

To partly make up for this, the check also uses fresh-search evidence that **other checkers** appended earlier the same day in the "Independent Verification" sections of sibling dossiers [IV2–IV6]:
- dossier 01: AA launch article, pricing aggregators, AI Mode rollout, Pichai post, Argon deprecation;
- dossier 02: AA model pages, ARC Prize;
- dossier 04: Pichai coverage;
- dossier 06: Ironwood and Anthropic TPU;
- dossier 07: Q3 2026 8-K/10-Q, share reaction, capex guidance.

**Rules applied:**
- Evidence that appears only in sibling *research* bodies is not counted as independent. Dossier 08 itself ran no searches and re-used those sources.
- Background knowledge (BK), the researcher's or mine, is never counted as verification.
- "Unverified" means "not independently re-checked". It does not mean "false". Re-run once the search budget refills.

### Verdict counts (33 findings)
| Verdict | Count | IDs |
|---|---|---|
| Verified | 2 | STR-09 (as vendor claim), STR-14 (financial items; 32B tokens/min excepted) |
| Partially verified / corrected | 10 | STR-02, STR-04, STR-06, STR-08, STR-10, STR-16, STR-17, STR-24, STR-28, STR-32 |
| Reclassify | 3 | STR-05 (confirmed → unverified BK), STR-18 (confirmed → unverified BK), STR-21 (confirmed → unverified BK; AlphaEvolve 0.7% is a vendor claim) |
| Refuted | 0 | none |
| Unverified | 18 | STR-01, 03, 07, 11, 12, 13, 15, 19, 20, 22, 23, 25, 26, 27, 29, 30, 31, 33 |

### Corrections and qualifications (material items)

**STR-02 (partially verified).** Fresh search confirms the core facts [IV1]:
- Bloomberg reported on Thu **16 Jul 2026** that Gemini 3.5 Pro was months late, mainly over coding performance.
- Pichai had said at I/O in May that it would ship in June.
- A Google spokesperson said 3.5 Pro and an upgraded Flash were "being tested".

**The size of the share drop differs by outlet:**
- Barchart: **-4.4%, close $354.64**. The dossier body says $354.46, which is likely a transposition.
- MarketWatch: ">4%".
- Reuters, via ProPakistani: **"nearly 3%"**.

**Not found:**
- The ~$199B market-value loss (single source, Startup Fortune) was not found in fresh results.
- Pichai's "somewhat behind the frontier" quote was **not found**. Fresh results attribute the coding-gap frustration to unnamed engineers (Motley Fool, via Bloomberg). Do not present it as a Pichai quote until re-checked.
- "Never shipped / cancelled" still rests on one SemiAnalysis report.

**STR-04 (partially verified).** The following are consistent with independent evidence:
- Neon on 18 Nov (blog.google, AA) [IV2][IV3].
- Argon GA on 13 Oct. FourWeekMBA counts 63 days from 13 Oct to 15 Dec [IV2].
- Hydrogen around 12 Nov and Carbon around 10 Nov. ARC Prize result dates are Hydrogen 2026-11-12 and Carbon 2026-11-10 [IV3].

Not re-checked: Argon's 30 Sep announcement, Carbon's 28 Oct preview, and Reuters' "months of delays" wording.

**STR-06 (partially verified; classification too strong).** Verified via sibling fresh searches [IV2][IV3]:
- AA Fable 5.2 = 65.
- Neon xhigh = 61 at launch. AA pages show 61 or 62, which is a snapshot discrepancy, not a confirmed re-score.

Not independently verified:
- GPT-6.3 Astra 64 (AA);
- the Epoch ECI figures (175/172/170);
- Vals 71.74/70.35/69.76;
- the METR statement.

Arena text for Neon is **disputed**. This dossier says ~1511 (#5, about 16 Dec). Another mirror gives ~1523 ±8 for 11–15 Dec [IV4]. Since the figures come from search extracts and mirrors, the overall "confirmed" label should be **corroborated/estimate**. The finding also omits that **GPT-6.2 Astra (62) was ranked above Neon on AA at launch**, so Neon was never above #3 on AA.

**STR-08 (partially verified; key correction).** Several points check out:
- $3/$15 is Neon's **standard** price across many aggregators [IV2][IV4]. Google's official pricing page showed only a placeholder row, so it is not "confirmed".
- The $4/$20 Carbon/Argon step-up on 1 Dec is consistent [IV2].
- Neon's $6.44 per task is AA-verified [IV2][IV3].
- 18 Nov to 11 Dec is 23 days (arithmetic checked).

**Correction:** from 18 to 30 Nov, Carbon and Argon were still at $2/$10. Neon's list price was therefore about **50% above** Carbon's at launch [IV4]. Its 25% in-family discount was **created by raising Carbon/Argon prices**, not by Neon undercutting them.

**Caveat:** $6.13 (Astra, *max*) vs $6.44 (Neon, *xhigh*) compares different effort settings. AA gives Neon *high* at about $3.74 [IV5]. Fable's $26.54 was not re-checked.

AA puts Neon only **about 17% cheaper per task than Carbon ($7.76)**, against Google's own "32%" claim. The scouting lead's "50–80% lower cost" was not found by any checker [IV2][IV3].

**STR-09 (verified as vendor claim).** Multiple outlets carry Pichai's figures: 100T tokens, "50% faster", Antigravity DAU +60%+, and AI Ultra subscriptions more than doubled [IV2][IV4]. Two refinements:
- The `as_of` date should read **2026-12-04/05**. Several outlets date the X post 5 Dec.
- "50% faster" means **time to reach 100T**, not model speed. No baselines or methodology were given.

**STR-10 (partially verified).** Neon in AI Mode for Pro/Ultra (about 3–4 Dec), with Hydrogen as default, is independently confirmed [IV2]. **Missed nuance:** several outlets report that Google **opened Gemini 4 Carbon to AI Pro in AI Mode** at about the same time. Neon is not the sole paid-tier upgrade in Search [IV2]. The MAU and user counts (1B+ app, 2.5B+ AIO, 1B+ AI Mode, Sensor Tower 662M/591M, ChatGPT 1.2B WAU) were **not** re-checked.

**STR-14 (verified, except one item).** Dossier 07's fresh searches confirm these against the 8-K and 10-Q [IV6]:
- Cloud revenue $30.7B (+103%) vs LSEG consensus of about $29.57B;
- Cloud operating income $11.1B, margin 23.7% → 36.2%;
- Cloud backlog **$560.8B** (10-Q), within total RPO of $567.7B;
- ">55% within about 2 years".

**Two caveats:**
- The backlog includes a **$16.8B related-party Crux AI** agreement, described in the 10-Q as an equity-method JV.
- The **32B tokens/min** figure appears only in secondary summaries, not in the primary release, so treat it as vendor_claim (secondary-only) [IV5].

The quantitative row's source for the backlog should be the 10-Q, not SQ Magazine.

**STR-16 (partially verified, with corrections).** Verified [IV6]:
- Revenue $127.6B. This was a modest miss against FactSet's $127.97B; StockStory calls it "in line".
- EPS $2.12 vs about $3.01 consensus.

**Corrections:**
- **"Shares fell ~10% after hours" understates the reaction.** GOOGL closed **-12.6% on 29 Oct 2026** (about 13% intraday). That was its **worst day since the 2004 IPO**, wiping out about $475–550B depending on the outlet.
- **Part of the EPS miss was non-operating.** An **$8.7B loss on equity investments** cut EPS by about $0.55 (AP). The miss cannot be blamed entirely on AI investment.
- **Capex:** "toward $205B" is the top of a **$195–205B guidance range reaffirmed at Q3**. The guidance path was $175–185B (Feb) → $180–190B (Apr) → $195–205B, and 2027 is guided to "increase significantly".
- **Free cash flow:** Q3 capex was $51.4B and FCF was **-$9.07B**.

**STR-17 (partially verified).** Ironwood's 9,216-chip pods and 42.5 FP8 EF are confirmed from Google's post by dossier 06's fresh search. The "up to 1M TPUs" Anthropic plan is echoed by VentureBeat [IV5]. The ">1 GW in 2026" figure and the deal value were not re-checked. Ironwood's November 2025 post was a GA *announcement*, with GA "in the coming weeks".

**STR-24 (partially verified).** Fable 5.2 at #1 on AA (65) is verified [IV2]. Not re-checked:
- the VentureBeat 58/20/5 survey;
- the OpenRouter 42–54% spend range and the 29 Nov crossover;
- the $30B Azure commitment (BK).

**STR-28 (partially verified; arithmetic).** The arithmetic does not support the upper bound [IV4]:
- Kimi K3.1 Pro (46) vs Neon (61–62) gives a gap of **15–16**.
- DeepSeek V4.1 Flash (39–40) gives **21–23**.
- The "15–19" range therefore does not follow from the dossier's own figures.

The 78% open-weight share (The Register) was not re-checked. The window for DeepSeek's 84.6T tokens per week is inconsistent across dossiers ("week of 7 Dec" vs "through 15 Dec").

**STR-32 (partially verified; attribution).** Three corrections:
- **AI Mode:** the Neon AI Mode effect overlaps with **Carbon opening to AI Pro in AI Mode**, so AI Mode uptake cannot be attributed purely to Neon [IV2].
- **OpenRouter:** Google's OpenRouter spend share (51.5% on 29 Nov) covers **all Google models**, so it is Neon-*timed*, not Neon-*specific* [IV4].
- **Effects outside Neon:** add the post-Q3 sell-off (29 Oct) to the "not attributable to Neon" list.

**Reclassifications.**
- **STR-05:** "confirmed" with zero URLs and low confidence is inconsistent. Relabel it **unverified background knowledge**. It is consistent with this checker's BK (Brain/DeepMind merger Apr 2023; Woodward replacing Hsiao Apr 2025), but that is not verification.
- **STR-18:** relabel **unverified BK**. The "confirmed" label rests on an unopened case-index URL. The account matches this checker's BK of the 2 Sep 2025 Mehta remedies ruling, but its 2026 appeal and implementation status is unknown.
- **STR-21:** relabel **unverified BK**. The AlphaEvolve "0.7% of compute recovered" figure is a **vendor_claim** inside the finding.

**Unverified items: none re-checked, but internally consistent with checker BK where noted.**
- STR-19: Brinkema liability ruling 17 Apr 2025; EU ad-tech fine of about EUR 2.95B, Sep 2025. Consistent with BK.
- STR-20: DMA preliminary findings 19 Mar 2025. Consistent with BK.
- STR-22: deal values. Consistent with BK.
- STR-23: Stargate $500B, Nvidia 10 GW letter of intent, Microsoft about 27%. Consistent with BK.
- STR-23: **GPT-6.3 Astra's $8/$40 price and 11 Dec date were not re-checked by any checker.**
- STR-03 (Hassabis/Kavukcuoglu/Dean): the fresh query was refused. Still unverified and material, so it is the priority for re-check.

### Quantitative data corrections
| Metric | Entity | Original | Verdict / corrected value | Basis |
|---|---|---|---|---|
| Share move on 3.5 Pro delay | Alphabet | -4% | Partially verified: **-4.4% close ($354.64)** per Barchart; Reuters "nearly 3%"; MarketWatch ">4%" | [IV1] |
| Market value lost on delay day | Alphabet | ~$199B | Unverified (single source) | [IV1] |
| After-hours move on Q3 | Alphabet | -10% | Corrected: regular-session close on 29 Oct was **-12.6%** (worst since IPO; ~$475–550B lost) | [IV6] |
| Q3 EPS consensus | Alphabet | ~$3.02 | ~$3.01 (minor); $8.7B equity loss ≈ -$0.55 EPS | [IV6] |
| Capex trajectory | Alphabet | "toward $205B" | Guidance **$195–205B** (reaffirmed Q3), not a run-rate | [IV5][IV6] |
| Cloud backlog | Google Cloud | $560.8B (via SQ Magazine) | Verified via 10-Q; includes $16.8B related-party Crux AI | [IV6] |
| Cloud revenue / growth / margin | Google Cloud | $30.7B / +103% / 36.2% | Verified | [IV6] |
| API throughput | Google | 32B tokens/min | Secondary-only vendor claim; not in primary release | [IV5] |
| AA Index Neon | Gemini 4 Neon | 61 | Verified at launch; 61–62 on later pages | [IV2][IV3] |
| AA Index Fable 5.2 | Claude Fable 5.2 | 65 | Verified | [IV2] |
| AA Index GPT-6.3 Astra | GPT-6.3 Astra | 64 | Unverified (sibling body only) | — |
| AA cost/task Neon | Gemini 4 Neon | $6.44 (xhigh) | Verified; high ≈ $3.74; Carbon $7.76 (-17%) | [IV2][IV3] |
| AA cost/task Astra vs Neon | — | $6.13 vs $6.44 | Not like-for-like (max vs xhigh) | [IV5] |
| AA cost/task Fable 5.2 | Claude Fable 5.2 | $26.54 | Unverified | — |
| Arena text Neon | Gemini 4 Neon | ~1511 | **Disputed**: ~1523 ±8 in another mirror (11–15 Dec) | [IV4] |
| Vals Index Neon | Gemini 4 Neon | 69.76% "confirmed" | Unverified; aggregator-sourced → corroborated/estimate at most | [IV4] |
| Epoch ECI | Neon / Astra | 170 / 175 | Unverified | — |
| Neon price | Gemini 4 Neon | $3/$15 | Verified as standard price (secondary aggregators); at launch +50% vs Carbon's $2/$10 intro | [IV2][IV4] |
| Neon 100T tokens | Gemini 4 Neon | as_of 2026-12-04 | Verified vendor claim; as_of **2026-12-04/05** | [IV2][IV4] |
| Ultra subs >2x; Antigravity DAU +60% | Google | as stated | Verified vendor claims (family-level) | [IV2][IV4] |
| Ironwood pod FP8 | TPU v7 | 42.5 EF | Verified (Google post) | [IV5] |
| Anthropic TPU commitment | Anthropic | up to 1M | Partially verified (VentureBeat echo) | [IV5] |
| Open-weight gap to Neon | open models | 15–19 AA pts | Arithmetic: 15–16 (Kimi K3.1 Pro); 21–23 (DeepSeek V4.1 Flash) | [IV4] |
| All other rows | — | — | Not re-checked | — |

### Missed findings (added by checker)
- **STR-X01 [corroborated, high]** **The market's biggest 2026 verdict on Google's AI strategy came before Neon.** On **29 Oct 2026** GOOGL closed -12.6%, its worst day since the 2004 IPO, after the Q3 EPS miss, -$9.07B FCF and 2027 capex warning. About $475–550B of market value was lost. That is more than double the July delay-day loss [IV6].
- **STR-X02 [confirmed (filing), medium]** Q3 2026 capex was $51.4B and free cash flow was **-$9.07B**. 2026 capex guidance is $195–205B, with 2027 to "increase significantly". These show that Google's self-funding advantage (STR-30 item 4) is under strain. Ads still fund operations, but not all of capex in Q3 [IV6].
- **STR-X03 [corroborated, medium]** An **$8.7B equity-investment loss** reduced Q3 EPS by about $0.55. Part of the "profit miss" is mark-to-market, not AI opex [IV6].
- **STR-X04 [corroborated, medium]** Neon's price position was created partly by **raising Carbon/Argon from $2/$10 to $4/$20 on 1 Dec**. At launch Neon cost about 50% more than Carbon at list price [IV2][IV4].
- **STR-X05 [corroborated, medium]** Google **opened Gemini 4 Carbon to AI Pro in Search AI Mode** around Neon's AI Mode rollout (early Dec). This dilutes Neon-specific attribution of any AI Pro uplift [IV2].
- **STR-X06 [confirmed via AA, medium]** **Neon was never above #3 on AA.** At launch it trailed Fable 5.2 (65) and **GPT-6.2 Astra (62)**. Google's "beats Opus 5.5 and GPT-6.2 Sol" framing used selected comparators [IV2][IV3].
- **STR-X07 [confirmed via AA vs vendor_claim, medium]** AA measures Neon about **17% cheaper per task than Carbon**, against Google's claimed 32%. No checker found Google making the scouting lead's "50–80% lower cost per task" claim [IV2][IV3].
- **STR-X08 [confirmed (filing), medium]** **$16.8B of Google's RPO** is a related-party Crux AI agreement with an equity-method JV. Part of the headline backlog is therefore not arm's-length third-party demand [IV6].
- **STR-X09 [estimate, low]** **Argon reportedly remains GA on Gemini Enterprise Agent Platform** until at least 13 Oct 2027. The 15 Dec Argon→Carbon routing applies only to the Gemini API and AI Studio (single secondary source) [IV2].
- **STR-X10 [corroborated, medium]** **Harness sensitivity in Google's agentic headline scores.** Argon's 97.5% ARC-AGI-3 used a non-standard "Provider Adapter Harness"; its standard-harness score is 49.8%. Gemini 4 Hydrogen scores 92.5% on ARC-AGI-2, close to Carbon's 94.2%. This limits capability differentiation inside the family [IV3].

### Verification sources
- **[IV1] This checker's fresh search, 2026-12-17:**
  - Barchart, "Why Alphabet (GOOGL) stock is falling today", 2026-07-16. https://www.barchart.com/story/news/3325976/why-alphabet-googl-stock-is-falling-today
  - Business Today, 2026-07-17. https://www.businesstoday.in/technology/news/story/googles-gemini-3-5-pro-delayed-performance-falls-short-of-expectations-543524-2026-07-17
  - Bloomberg Law, "Google Gemini Launch Delayed as Tech Falls Short of Goals", 2026-07-16. https://news.bloomberglaw.com/ip-law/google-gemini-launch-delayed-as-tech-falls-short-of-goals-2
  - Motley Fool, "Why Alphabet Stock Dropped on Friday", 2026-07-17. https://www.fool.com/investing/2026/07/17/why-alphabet-stock-dropped-on-friday/
  - ProPakistani (citing Reuters), 2026-07-17. https://propakistani.pk/2026/07/17/heres-why-googles-gemini-3-5-pro-is-still-unavailable/
  - Outlook Business. https://www.outlookbusiness.com/corporate/google-delays-gemini-35-pro-release-over-coding-issues
  - Analytics India Magazine. https://analyticsindiamag.com/ai-news/google-delays-gemini-35-pro-after-missing-internal-performance-goals
- **[IV2] Dossier 01, Independent Verification (fresh searches, 2026-12-17):**
  - AA, https://artificialanalysis.ai/articles/gemini-4-neon-intelligence-gain
  - pricing aggregators, https://pricepertoken.com/pricing-page/model/google-gemini-4-neon
  - AI Mode, https://www.androidheadlines.com/2026/12/gemini-4-neon-google-search-ai-mode-subscribers.html
  - AI Mode, https://fourweekmba.com/ai-google-adds-gemini-4-neon-to-ai-mode-opens-carbon-to-pro/
  - Argon deprecation, https://fourweekmba.com/ai-google-retires-gemini-4-argon-63-days-after-its-release/
  - Pichai post, https://9to5google.com/2026/12/04/gemini-4-neon-pushes-usage-to-all-time-highs-sundar-pichai-says/
- **[IV3] Dossier 02, Independent Verification (fresh searches):**
  - AA, https://artificialanalysis.ai/models/gemini-4-neon
  - ARC Prize, https://arcprize.org/results
  - OfficeChai, https://officechai.com/ai/gemini-4-argon-scores-97-5-on-arc-agi-3-with-harness-only-second-behind-gpt-6-astra/
- **[IV4] Dossiers 03 and 04, Independent Verification (fresh searches plus conflict flags):**
  - https://computingforgeeks.com/gemini-4-neon-pricing-api/
  - https://www.siliconreport.com/pichai-says-gemini-usage-hit-all-time-highs-after-gemini-4-neon
  - https://www.urdupoint.com/technology/en/detail/artificial-intelligence/gemini-4-neon-crosses-100-trillion-api-tokens-in-two-weeks-8083.html
- **[IV5] Dossier 06, Independent Verification (fresh searches):**
  - Ironwood, https://blog.google/innovation-and-ai/infrastructure-and-cloud/google-cloud/ironwood-tpu-age-of-inference/
  - Ironwood GA announcement, https://cloud.google.com/blog/products/compute/ironwood-tpus-and-new-axion-based-vms-for-your-ai-workloads/
  - VentureBeat, https://venturebeat.com/infrastructure/google-debuts-ai-chips-with-4x-performance-boost-secures-anthropic-megadeal
- **[IV6] Dossier 07, Independent Verification (fresh searches):**
  - Alphabet 10-Q Q3 2026, https://www.sec.gov/Archives/edgar/data/0001652044/000165204426000084/goog-20260930.htm
  - TechPowerUp, https://www.techpowerup.com/354262/alphabet-announces-q3-2026-results-revenue-at-usd-127-6-billion
  - NY1/AP, https://ny1.com/nyc/all-boroughs/ap-top-news/2026/10/28/google-misses-revenue-expectations-alphabet-stock-sinks-in-early-after-hours-trading
  - The National/Reuters, https://www.thenationalnews.com/business/markets/2026/10/29/alphabet-google-stocks-ai/
  - Political.org, https://political.org/2026/10/30/alphabet-shares-plunge-13-in-worst-day-on-record-after-earnings-miss-and-negative-free-cash-flow/
  - The Next Web, https://thenextweb.com/news/google-cloud-revenue-doubles-q3-2026
