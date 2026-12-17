# 9. Strategic Positioning: Vertical Integration vs the Field

**Bottom line.** Google is the only AI company that owns nearly every layer of the stack at scale: silicon, data centers, a hyperscale cloud, frontier models, billion-user surfaces and a profitable advertising engine. That structural advantage is real, but it predates Neon and Neon does not change it. What Google lacks is the thing its rivals are built around. OpenAI leads on frontier capability and the consumer brand. Anthropic leads on capability and enterprise coding, and is growing revenue faster than anyone. On the evidence to mid-December 2026, Google has a **structural advantage beyond model intelligence** in cost, distribution and funding. It does **not** have a durable model lead, and it has not yet shown that the stack turns into enterprise developer pull or higher-yield Search revenue. **Confidence: medium-high** on the structure, **medium** on its conversion into economic advantage.

## 9.1 Structural advantages

- **Compute ownership.** Google designs its own TPUs. It announced the eighth generation (TPU 8t and 8i) on 22 Apr 2026, and AlphaEvolve is now used to help design next-generation TPUs [S0156][S0247] [[vendor claim]]. 2026 capex is guided at $195–205B [S0573] [[corroborated]]. Google says it cut Gemini serving unit costs by 78% over 2025 [S0572] [[vendor claim]].
- **Measured cost of intelligence.** Neon completes an Artificial Analysis (AA) index run for $6.44, against $26.54 for Claude Fable 5.2, while scoring 61–62 vs 65 [S0102][S0103] [[confirmed]]. Low cost is not unique to Google, though: GPT-6.3 Astra (max) does the same run for $6.13 with a score of 64 [S0103] [[confirmed]]. The settings differ (Astra max vs Neon xhigh), so the comparison is indicative, not like-for-like [STR-08] [[inference]].
- **Distribution.** The Gemini app reached 1B monthly users in August 2026 [S0164] [[vendor claim]]. Independent panels put it lower, at 591–662M [S0744][S0196] [[estimate]]. AI Overviews (2.5B+) and AI Mode (1B+ monthly users, both as of May 2026) bring Gemini models into Search [S0235][S0260] [[vendor claim]]. All three figures predate Neon.
  - *Installed base not re-verified.* We did not verify 2026 platform-scale figures for Android, Chrome, Search share, YouTube or Workspace. The commonly quoted values (Android 3B+ devices, YouTube 2B+ logged-in users, Workspace 3B+ users) are background, not re-verified [STR-11] [[estimate]]. The channels remain intact because the US court rejected a Chrome divestiture and a contingent Android divestiture [S0348] [[corroborated]].
  - *YouTube.* YouTube is a subscription and bundling channel: YouTube Music and Premium passed 150M subscribers including trials in Q3 2026 [S0372] [[vendor claim]], and AI Ultra bundles YouTube Premium [S0599][S0175] [[corroborated]]. No Neon integration in YouTube was found, and no Neon-specific Android integration either [ECO-32][ECO-30] [[inference]].
- **Cloud monetisation.** Q3 2026 Cloud revenue was $30.7B (+103%), operating income $11.1B, and backlog $560.8B [S0587][S0586] [[confirmed]]. The 10-Q shows that remaining performance obligations include a $16.8B agreement with Crux AI, a related-party equity-method joint venture, so part of the headline is not arm's-length demand [S0587][STR-X08] [[confirmed]].
- **Research depth.** DeepMind's Demis Hassabis and John Jumper shared the 2024 Nobel Prize in Chemistry for AlphaFold [S0501] [[confirmed]]. Section 9.1a assesses DeepMind's 2026 output and the talent counter-evidence.
- **Ecosystem, agents and developer tools.** Antigravity added an "Orchestrator (Neon)" mode, in which Neon plans and Hydrogen executes [S0085] [[confirmed]]. On 9 Dec Google began a phased rollout of the Gemini agent and "minis" across Workspace and Gemini Enterprise [S0154][S0779] [[confirmed]]. Google Cloud's post says the agent is "optimized for Gemini 4 Neon", routing routine steps to Argon and Hydrogen [S0200] [[confirmed]]; Google's own blog says "AI Mode in Search is running on Neon" [S0154] [[confirmed]]. Admins can also add Anthropic and OpenAI models to the agent platform [S0214] [[corroborated]]. Pichai reports Antigravity daily users up 60%+ and AI Ultra subscriptions more than doubled since Gemini 4 launched, with no baselines given; these are family-level, not Neon-specific, metrics [S0019][S0512] [[vendor claim]].
- **Multimodality: a family and product-breadth asset, not a Neon lead.** One in five AI Mode queries uses voice, images or documents [S0153] [[vendor claim]]. Real-time audio comes from a separate model, Gemini 4 Live, which Google says gives a first spoken reply in 0.39s [S0018][S0067] [[vendor claim]]. Neon itself outputs text only [S0278][S0452] [[corroborated]]. It has no verified MMMU-class score: its only multimodal row in Google's launch table is Chartography at 73.5%, against 75.1% for GPT-6.2 Sol [S0252][S0141][TEC-18] [[vendor claim]]. GPT-6.3 Astra launched with native audio-video perception [S0767] [[corroborated]]. No independent evidence shows whether Google leads on multimodality, so we do not score it as a lead.

## 9.1a DeepMind: research engine and talent

DeepMind's 2026 output is science-heavy and increasingly wired into products and infrastructure. AlphaGenome was open-sourced with a Nature paper in January [S0603] [[corroborated]]. In May, Google said AlphaEvolve had become a core part of its infrastructure and is used routinely to help design next-generation TPUs [S0247] [[vendor claim]]. WeatherNext 3, now in Search, Maps and Cloud, and the AlphaGenome Atlas followed in September, and AlphaGenome 2 on 11 November [S0261][S0610] [[vendor claim]]. The research-to-product and research-to-TPU links are real, but they act on cost and product breadth, not on Neon's benchmark rank [[inference]].

The talent evidence points the other way. Jeff Dean founded and Oriol Vinyals co-founded Discovery Loop in August; Sanjay Ghemawat and Quoc Le joined them [S0703][S0690] [[corroborated]]. One source reports that the dedicated AlphaFold team was disbanded, and MIT Technology Review reports that Jumper now works on AI coding [S0578][S0664] [[estimate]]. We found no Genie 4, IMO 2026 result or Isomorphic clinical milestone, and METR has published no time-horizon measurement for any Gemini 4 model [S0468][RB-18] [[inference]].

**Gap.** No DeepMind headcount, publication or citation metrics were collected, so there is no like-for-like comparison with OpenAI, Anthropic, Microsoft Research or Meta FAIR/MSL. Research depth is a plausible structural asset, not a measured lead. **Confidence: low-medium.**

## 9.2 Structural weaknesses

- **Frontier leads last weeks.** Gemini 4 Carbon held AA #1 for about 11 days before Fable 5.2 arrived [S0743] [[corroborated]]. By mid-December Neon was #3–4 on AA, #4 on Epoch's ECI (170 vs Astra's 175) and #5 on Arena text (1511 vs 1549) [S0103][S0302][S0099] [[confirmed]].
- **Enterprise coding.** In VentureBeat's November surveys (n=459), 58% of organisations relied most on Claude for coding, 20% on GPT and 5% on Gemini [S0763] [[estimate]].
- **Search cannibalisation.** Q3 Search & other revenue grew 12% and paid clicks 8%. Management partly blamed "low-monetization AI Mode" [S0581][S0189] [[corroborated]]. The quarter predates Neon, and Neon is a paid opt-in in AI Mode (the default is Hydrogen), so it neither causes nor fixes this [[inference]].
- **Organisational turbulence.** On 16 Jul 2026 Bloomberg reported that Gemini 3.5 Pro was months late, and GOOGL closed −4.4% to $354.64 (Reuters: nearly 3%) [S0209][S0125] [[disputed]]. On 5 Aug Hassabis became chair and chief scientist, and Koray Kavukcuoglu took day-to-day control as SVP [S0350][S0115] [[corroborated]]. Jeff Dean founded and Oriol Vinyals co-founded Discovery Loop; Sanjay Ghemawat and Quoc Le joined [S0703][S0690] [[corroborated]]. On 11 Aug SemiAnalysis said 3.5 Pro had been "silently cancelled". Google's Logan Kilpatrick called that analysis "superficial", and Google said the model remained in testing [S0513] [[disputed]].
- **Regulation.**
  - *US search case.* Judge Mehta's remedies preserve non-exclusive default payments but ban exclusive deals covering the Gemini app. They also require data sharing with qualified search and GenAI rivals [S0777][S0646] [[corroborated]]. Both sides have appealed, and DOJ and the states want default payments ended [S0458][S0221] [[corroborated]].
  - *US ad-tech case.* On 2 Sep 2026 Judge Brinkema refused to order an AdX divestiture and ordered behavioural remedies, to run six years and apply worldwide; entry of the final judgment was not found by mid-December [S0506][S0583] [[corroborated]].
  - *EU.* The Commission fined Google €890M under the DMA on 23 Jul 2026 [S0265] [[confirmed]]. An antitrust probe into AI Overviews and AI Mode content use has been open since 9 Dec 2025 [S0647] [[corroborated]].
- **Arming Anthropic.** Anthropic plans up to 1M TPUs (more than 1 GW in 2026) and signed a further multi-gigawatt deal for capacity from 2027 (about 3.5 GW per CNBC) [S0082][S0083][S0420] [[corroborated]]. Google's Workspace agent also lets admins choose Anthropic and OpenAI models [S0214] [[corroborated]].

**So what:** almost every weakness sits in the model, distribution-rules and monetisation layers, not in the infrastructure layers. The exception, leasing TPUs to Anthropic, is a side effect of infrastructure strength. That is the reverse of the pure-play labs' profile [[inference]].

## 9.3 The field: six business models

{{fig:fig09_ai_value_chain|Figure 9. Google is the only player scored "owned at scale" in six of seven value-chain layers; OpenAI and Anthropic own frontier models but rent most of the stack below them. Analyst assessment (ordinal judgement, not a measured dataset); see Table 9.1 for the evidence and the scores we dispute.}}

- **OpenAI** pairs frontier models with consumer scale: GPT-6.3 Astra is #1 on ECI and Arena text [S0302][S0099] [[confirmed]], and ChatGPT has about 1.2B weekly users [S0359] [[vendor claim]].
  - *Infrastructure is mostly partner-built.* Stargate plans about 7 GW [S0525] [[vendor claim]], but Abilene ran only 0.3–0.6 GW in April 2026 [S0303] [[estimate]].
  - *Partners are loosening.* Microsoft's IP licence became non-exclusive in April 2026, and OpenAI may now serve on any cloud [S0527] [[confirmed]].
  - *Cash burn is heavy.* OpenAI is forecast to burn about $25B in 2026 and $57B in 2027 [S0707] [[forecast]].
- **Anthropic** is the enterprise and API specialist, deliberately multi-cloud (AWS is its "primary" partner) [S0083] [[confirmed]].
  - *Revenue.* Run-rate revenue rose from about $9B at end-2025 to more than $30B in April [S0083] [[vendor claim]], and to an estimated $80–81B in October [S0576] [[estimate]].
  - *IPO.* It priced at $83 per share on 18 Nov 2026, the day Neon launched, and began trading on 19 Nov, closing its first day at $97.17 [S0696] [[corroborated]]. No source ties the two events.
- **Microsoft** has distribution and cloud without its own frontier model. It owns about 27% of OpenAI [S0178] [[confirmed]] and has also invested in Anthropic [S0084] [[confirmed]]. Reports that it offers Anthropic models in Copilot rest on background knowledge and were not verified [STR-25].
- **Amazon** combines Trainium, AWS and an Anthropic partnership. It guides about $220B of 2026 capex [S0758] [[disputed]] and anchored $50B of OpenAI's March round [S0523] [[confirmed]].
- **Meta** has scale and an ads engine but no public cloud. Its closed-weight Muse Wonder scores 44 on AA's current v5.0.2 page (17 Dec) [S0111] [[confirmed]]; launch coverage gave 52 on the earlier v4.3.2 index [S0656] [[disputed]]. It reportedly rents Google TPUs [S0604][S0683] [[estimate]].
- **Apple** (not scored in Figure 9) builds its next Foundation Models on Gemini under a deal reported at about $1B a year [S0456][S0718] [[estimate]]. It runs them on its own Private Cloud Compute [S0456] [[corroborated]], and MacStories' review rates the new models "well behind the current frontier" [S0460] [[estimate]]. This is a revenue and validation win for Google, not a branded iPhone channel [[inference]].

*Table 9.1. Value-chain scores and evidence (3 owned at scale, 2 owned/emerging, 1 partnered/rented, 0 absent). Layer order: silicon, data centers & energy, cloud, frontier models, consumer distribution, enterprise distribution, monetisation. All scores are analytical judgements.*

| Company | Scores | Key evidence | Our view |
|---|---|---|---|
| Google | 3,3,3,3,3,2,3 | TPU 8t/8i; capex $195–205B; Cloud $30.7B; Neon AA 61–62; Gemini 1B MAU; 5% coding reliance; Search $63.35B/qtr [S0587][S0763] | Agree. Monetisation at 3 hides AI Mode yield pressure |
| Microsoft | 1,3,3,1,2,3,3 | Capex $170–190B [S0733][S0758] [[disputed]]; relies on OpenAI IP to 2032 [S0527] | Agree, low confidence. Maia status and Copilot/Azure AI metrics are not in our evidence base |
| Amazon | 2,3,3,1,2,2,3 | Trainium; ~$220B capex; Anthropic's primary cloud [S0083][S0758] | Agree. Consumer and enterprise AI scores rest on background knowledge |
| Meta | 2,3,0,2,3,0,3 | MTIA plus Nvidia/AMD/TPU rental; capex $135–145B; Muse Wonder AA 44 [S0758][S0656] | Mostly agree. Enterprise could be 1: a Meta Model API is in preview [S0044] |
| OpenAI | 1,2,1,3,3,2,2 | Broadcom chip deployment unverified [S0483]; Stargate 0.3–0.6 GW operating (Apr 2026) [S0303]; Azure plus any cloud; Astra #1 ECI; 1.2B WAU | Agree. Data centers at 2 is generous: most Stargate capacity is partner-built and not yet live |
| Anthropic | 0,1,0,3,1,3,2 | Rents TPUs, Trainium and Nvidia; Fable 5.2 AA #1; 58% coding reliance; H1 revenue $16.3B [S0357] | **Dispute three cells.** Under the legend, renting >1 GW of TPUs is "partnered" (silicon 1, not 0), and selling via AWS, Google and Azure is partnered cloud (1, not 0). Consumer could be 2 (Claude ~245M panel MAU [S0744] [[estimate]]) |

**So what:** even with our corrections, Anthropic's stack is the least owned and Google's the most. The disputes change consistency, not the ranking.

## 9.3a Microsoft and Meta: the other integrated players

**Microsoft** is integrated through capital and contracts rather than its own frontier model. It holds about 27% of OpenAI, valued at about $135B at the October 2025 recapitalisation [S0178] [[confirmed]]. The April 2026 amendment made its IP licence non-exclusive through 2032, let OpenAI serve products on any cloud, ended Microsoft's revenue-share payments to OpenAI, and kept OpenAI's payments to Microsoft through 2030 subject to a cap [S0527][S0719] [[confirmed]]. Microsoft has also invested in Anthropic [S0084] [[confirmed]]. Its 2026 capex is reported at $190B or about $170B after a cut [S0733][S0758] [[disputed]]. The relationship with Google is symmetrical: Microsoft-owned GitHub Copilot shipped Neon on launch day [S0150] [[confirmed]], while Google's Workspace agent admits Anthropic and OpenAI models [S0214] [[corroborated]]. Both platform owners are hedging across model suppliers [[inference]]. On one December AA Coding Agent snapshot, GitHub Copilot Fusion scored 60.1% against Neon's 58.6% [S0135] [[estimate]].

**Meta** moved from open weights to proprietary models with Muse Spark in April 2026, and previewed a Meta Model API [S0029][S0044] [[confirmed]]. Its first frontier model, Muse Wonder (12 October), scores 44 on AA v5.0.2 [S0111] [[confirmed]] (52 on the older v4.3.2 index [S0656] [[disputed]]), but it is level with Neon on Arena text: 1512 against Neon's 1512 on the 22 November board, and about 1513 against 1511 after Astra [S0358][S0099] [[corroborated]]. Meta reportedly rents Google TPUs [S0604][S0683] [[estimate]] and guides capex of $135–145B [S0758] [[estimate]].

| Lever | Google | OpenAI | Anthropic | Microsoft | Meta |
|---|---|---|---|---|---|
| Custom silicon | TPU 8t/8i; TPU systems sold to third parties [S0156][S0487] [[corroborated]] | Broadcom accelerators planned from H2 2026 [S0483] [[vendor claim]] | None; rents TPU, Trainium, Nvidia [S0083] [[confirmed]] | Maia: not in evidence base | MTIA: not in evidence base; rents TPUs [S0604] [[estimate]] |
| Research and frontier models | DeepMind (9.1a); Neon AA #3–4 [S0247][S0103] [[corroborated]] | Astra #1 on ECI and Arena [S0302][S0099] [[confirmed]] | Fable 5.2 AA #1 [S0103] [[confirmed]] | No frontier model on Dec boards [STR-25] [[inference]] | Muse Wonder, Arena parity with Neon [S0358] [[corroborated]] |
| Consumer distribution | Gemini 1B MAU (panels 591–662M); Search; Android [S0164][S0744] [[vendor claim]] | ChatGPT ~1.2B WAU [S0359] [[vendor claim]] | Claude ~245M panel MAU [S0744] [[estimate]] | Copilot usage: not in evidence base | Meta AI MAU: not in evidence base |
| Integration across layers | Six of seven layers at scale (Table 9.1) [[inference]] | Models and apps; infra partner-built [S0303] [[estimate]] | Models and API; rents the stack [[inference]] | Cloud and apps on OpenAI IP to 2032 [S0527] [[confirmed]] | Models, apps and ads; no public cloud [[inference]] |
| Capital | Q3 op. income $40.58B; FCF −$9.07B [S0586][S0544] [[corroborated]] | ~$25B 2026 burn; $852B round [S0707][S0523] [[forecast]] | IPO 18 Nov; H1 op. loss ~$0.69B [S0696][S0357] [[corroborated]] | Capex $170–190B [S0733][S0758] [[disputed]] | Capex $135–145B [S0758] [[estimate]] |
| Agents and dev tools | Antigravity; Workspace agent admits rivals [S0085][S0214] [[corroborated]] | Astra 24-hour Persistent mode [S0767] [[vendor claim]] | 58% enterprise coding reliance [S0763] [[estimate]] | GitHub Copilot ships Neon [S0150] [[confirmed]] | Meta Model API preview [S0044] [[confirmed]] |
| Cloud | Cloud $30.7B, backlog $560.8B [S0587] [[confirmed]] | None owned; any cloud since Apr 2026 [S0527] [[confirmed]] | None owned; AWS primary [S0083] [[confirmed]] | Azure; AI usage not in evidence base | None |
| Multimodality | Family breadth; Neon text-out only [S0153][S0278] [[vendor claim]] | Astra native audio-video [S0767] [[corroborated]] | Not in evidence base | Not in evidence base | Not in evidence base |

*Table 9.1b. Structural levers across five companies. Cells marked "not in evidence base" were not researched or not verified; the table is descriptive, not a score.*

**So what:** Google is the only company with evidence of an owned position on every lever. Its gaps are enterprise coding pull and an unproven multimodal lead. Microsoft's and Meta's positions are under-evidenced here (Maia, MAI, MTIA, Copilot and Meta AI usage were not verified), so the comparison with them is low-confidence [[inference]].

## 9.4 Positioning scores: Google vs OpenAI vs Anthropic

{{fig:fig10_strategic_positioning|Figure 10. Google scores highest on structural dimensions (cost, reach, compute, funding) but trails on frontier capability and enterprise/coding pull, where Anthropic leads. Analyst scoring 1–5 (ordinal judgement, December 2026); Table 9.2 sets out the evidence and our disagreements.}}

*Table 9.2. Positioning scores (Google / OpenAI / Anthropic) and evidence. All scores are analytical judgements.*

| Dimension | G / O / A | Evidence | Our view |
|---|---|---|---|
| Frontier capability (Dec '26) | 4 / 5 / 5 | AA: Fable 65, Astra 64, Neon 61–62. ECI: Astra 175, Fable 172, Neon 170 [S0103][S0302] | Agree. Google is a co-equal third, never above AA #3 with Neon |
| Cost per unit of intelligence | 5 / 4 / 2 | AA $/run: Neon 6.44, Astra 6.13, Fable 26.54 [S0102][S0103]; Opus 5.5 $10.04 [S0106] [[confirmed]] | **Partly dispute.** Measured cost shows Google–OpenAI parity. Google's 5 rests on owned compute (vendor claims), so 4–5 for both is more defensible |
| Consumer reach | 5 / 5 / 2 | Gemini 1B MAU (panels 591–662M); ChatGPT 1.2B WAU; AIO 2.5B [S0164][S0359][S0235] | Agree. The metrics are not comparable (MAU vs WAU) |
| Enterprise / coding pull | 2 / 3 / 5 | VentureBeat 5% / 20% / 58% [S0763]; Gemini Enterprise 8M+ seats [STR-13] [[vendor claim]] | Agree on coding. Weighting Cloud backlog would justify a 3 for Google |
| Compute ownership | 5 / 2 / 1 | TPUs plus $195–205B capex vs Stargate partner build vs rented TPU/Trainium [S0573][S0303][S0083] | Agree |
| Self-funding capacity | 4 / 1 / 3 | Alphabet FCF −$9.07B in Q3 [S0442]; OpenAI ~$25B 2026 burn [S0707]; Anthropic H1 operating loss only $0.69B (net loss ~$80.7B, mostly non-cash) [S0357] | Agree. Google is not a 5 while FCF is negative. After its IPO, Anthropic could be a 4 |
| Revenue momentum (AI) | 4 / 4 / 5 | Cloud +103%; OpenAI $50–70B run-rate [S0117][S0492] [[disputed]]; Anthropic ~$9B → ~$80B | Agree |
| Research depth (not scored in Figure 10) | n/s | DeepMind 2026 outputs (Section 9.1a); talent exits to Discovery Loop [S0703]; no headcount or publication metrics for any lab | Plausible Google asset, not measured; not scored |
| Multimodality (not scored in Figure 10) | n/s | Gemini 4 Live and AI Mode breadth (vendor); Neon text-out only; Astra native audio-video [S0153][S0278][S0767] | Family breadth for Google; no evidence of a model-level lead; not scored |

**So what:** the scores support the Figure 10 headline. Google "leads on structure, not on the frontier itself". Its one clear structural lead on measured outcomes is compute ownership. Its cost lead is asserted more than measured.

## 9.5 The Street: bull vs bear

- **Bull.** On 30 Nov Jefferies (Brent Thill) rated Alphabet Buy with a $400 target and called Google the leader of the "model race", citing Neon and token demand. Shares rose about 5.6% intraday [S0392][S0212][S0473] [[corroborated]]. Whether the target was new or reiterated is unresolved [IND-10]. A Proactive Investors headline said Alphabet "could shine in 2027 as Jefferies backs Gemini AI momentum"; only the headline was retrieved [S0552] [[estimate]].
- **Bear.** After Q3, at least ten firms cut targets, for example Cantor $420→$350, DA Davidson $350→$300, JPMorgan $425→$375 and Goldman $435→$385 [S0144][S0145][S0228] [[corroborated]]. Their concerns were 2027 capex (about $300–350B: BofA ~$300B, Ives/Wedbush ~$315B, Rosenblatt ~$350B; not guidance) [S0120][S0001][RA-16], slower Search growth and FCF strain [S0144][S0453] [[estimate]]. GOOGL fell 12.6% on 29 Oct, its worst day since the IPO [S0544] [[corroborated]]. It was trading near its 52-week low in mid-December, about 34% below the $402.62 record [S0126][S0435] [[estimate]]. No named Sell rating was found.

**So what:** the market agrees with our structural reading but is pricing the cost of the stack, not the strength of Neon. Neon did not re-rate the stock [[inference]].

## 9.6 Is there an advantage beyond model intelligence?

**Yes, conditionally.** Three advantages do not depend on having the best model:
1. Owned compute and funding capacity that lets Google price near-frontier tokens at $3/$15 [S0676].
2. Distribution that needs no paid channel.
3. A Cloud and TPU business that earns whichever lab wins.

Three facts limit the claim:
1. The third advantage is also the mechanism by which Anthropic, Meta and possibly OpenAI [S0708][S0243] [[estimate]] gain access to Google's hardware edge.
2. Distribution has not translated into enterprise coding reliance.
3. Alphabet's funding capacity is strained: since Q2 2026 capex has exceeded operating cash flow, so the build-out is partly funded from accumulated cash [S0580][S0544] [[inference]].

Our conclusion is that Google's structural position is the most durable in the industry, but **not yet economically decisive**. Q4 2026 results (expected early February 2027) are the first test that includes Neon [[forecast]].

**Verdict on Neon.** Neon did not by itself fundamentally strengthen Google's AI position. It is an incremental capability release (Carbon-level, #3 on AA at launch, #3–4 by mid-December) and a meaningful pricing and distribution release. The structural strengthening belongs to the Gemini 4 family (Argon/Carbon) and Alphabet-level assets that predate it; conversion into sustainable economic advantage is unproven, with Q4 2026 results the first test [[inference]]. **Confidence: medium.**

### Key takeaways

- Google is the only player owning all seven value-chain layers at or near scale. This is an Alphabet-level asset built over 2016–2025, not a Neon effect. **Confidence: high.**
- Model leadership rotates within weeks. By mid-December Google was a co-equal third behind Anthropic and OpenAI on independent indices. **Confidence: high.**
- Google's distinctive edges are compute ownership, reach and Cloud monetisation. Its cost-per-task lead is matched by GPT-6.3 Astra, so the scored "5" on cost is partly disputed. **Confidence: medium.**
- Enterprise coding (5% reliance vs Claude's 58%), AI Mode yield and regulation (appeals against default payments, €890M DMA fine, ad-tech remedies) are the main gaps. **Confidence: medium-high.**
- We dispute three Anthropic value-chain cells and one positioning score. None changes the ranking. **Confidence: medium.**
- Neon is an incremental capability release and a meaningful pricing and distribution release; the structural strengthening belongs to the Gemini 4 family and to Alphabet-level assets that predate it. **Confidence: medium.**

### Evidence limitations

- Figures 9 and 10 are ordinal analyst judgements, not measurements. Scores for Microsoft, Amazon and Meta rest partly on background knowledge: no Azure, AWS AI or Meta AI usage data was verified, nor Maia, MAI or MTIA status. 2026 Android, Chrome, YouTube and Workspace scale figures were not re-verified, and no DeepMind headcount or publication data was collected.
- EU AI Act and general-purpose AI (GPAI) model obligations were not researched, so their effect on Google's or rivals' European deployment is not assessed.
- Most capability-to-economics evidence is vendor-reported (Gemini MAU, Antigravity DAU, serving-cost cuts, Enterprise seats) or a single survey (VentureBeat, whose 5–30 Nov window is roughly half pre-Neon).
- Competitor financials are disputed (OpenAI $50B vs $70B run-rate; Anthropic market cap $1.28–1.76T) and unaudited, except Anthropic's S-1 figures.
- The Jefferies note's full content was not retrieved, and no post-Neon broker note from Morgan Stanley, Goldman or BofA was found. Appeal outcomes in both US cases are pending. The Workspace agent's Neon link was not re-verified by the independent checker.
