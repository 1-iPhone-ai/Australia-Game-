# Dossier 01 — Release Intelligence: Gemini 4 Neon and the Gemini 4 Family

Workstream: Release Intelligence (finding prefix REL-)
Information cutoff: 2026-12-17
Method: about 40 web searches. Direct fetches of blog.google, aistudio.google.com and artificialanalysis.ai were blocked by the session network proxy (DNS failure). Primary Google pages were seen only through search-engine snippets and secondary reporting of them. Classifications below take this into account: "confirmed" is used only where a primary Google/DeepMind page (or its verbatim snippet) carries the fact.

---

## Summary

Gemini 4 Neon (`gemini-4-neon`) launched on **18 November 2026**. It was the fourth Gemini 4 model in seven weeks, after **Argon** (announced 30 Sep; GA 13 Oct), **Carbon** (announced 28 Oct to cyber defenders; GA 10 Nov) and **Hydrogen** (GA 12 Nov) [1][2][9][11][13][15]. Google's model card says Neon is "adapted from" Carbon. The Carbon card in turn says Carbon is based on Argon. Neon sits between Hydrogen (fast, Flash-tier, the only Gemini 4 model with a free API tier) and Carbon (the strongest model, for long-horizon work) [3][16][17][26].

Neon launched the same day on the Gemini API / AI Studio, Gemini for business, Antigravity (paid Pro/Ultra) and the Gemini app (AI Pro/Ultra). In the app it reportedly replaced Argon and Gemini 3.1 Pro in the AI Pro picker [1][2][5][6]. It then moved into **Search AI Mode** for AI Pro/Ultra on **4 Dec 2026** (one outlet says 5 Dec) [7][8]. On **9 Dec 2026** it became the model behind Google Cloud's **Gemini agent** for Workspace business plans [27]. A Fairwind-only cyber variant, `gemini-4-neon-cyber-permissive`, also exists [10][12].

**Pricing correction to the scouting lead:** The evidence shows Neon's API price as **$3 / $15 per 1M input/output tokens as the standard rate**, not a promotional one. The "$2/$10 promotional, then $4/$20 from 1 Dec" schedule belongs to **Argon and Carbon**, not Neon [4][14][18][19]. After 1 Dec, Neon is therefore about 25% cheaper per token than Carbon/Argon. It has no free API tier [4][20].

Spec sheet (Google docs via snippets plus secondary sources): 1,048,576-token unified context window. 65,536-token synchronous output cap, with longer outputs up to about 1M through background "long decode". Thinking levels LOW/MEDIUM/HIGH (default)/XHIGH. Knowledge cutoff March 2026 per the model card. Multimodal input, text output [10][21][22][23].

Safety: Neon was assessed as **below the Material Capability Change threshold relative to Argon**, so Argon's Frontier Safety Framework (FSF) determinations were **carried forward**. Google says it "cannot be ruled out" that the model reaches the cyber-uplift and bio-uplift CCLs. At launch, the full Neon Safety & Security Report was promised "in the coming days". I could not verify that it has been published [24][25].

Pre-release context. Gemini 4 came after a difficult 2026:
- Gemini 3.5 Pro was promised at I/O (19 May) for June but never shipped. Bloomberg reported it months behind schedule on 16 Jul, and Alphabet fell about 4% that day.
- A SemiAnalysis report (single-source) said it had been cancelled.
- DeepMind's leadership was overhauled on 5 Aug: Hassabis moved to chair, Kavukcuoglu took over, and Jeff Dean left.
- Google bridged the gap with a rapid Flash cadence (3.5, 3.6, 3.7, 3.8).
- In late September, Kavukcuoglu said Google would ship an early post-training Gemini 4 "as soon as possible" [28][29][30][31][32][33][34].

Neon itself leaked via the `gemini-4-neon` string in Gemini web-app code on 16 Nov, two days before launch [35].

Bottom line for the central question: Neon is the commercially important "workhorse-frontier" tier. It brought near-Carbon capability to the $19.99 AI Pro tier and to the API at $3/$15. However, most of the advantage claimed at launch (cost per task, index leadership) is self-reported by Google or independently confirmed only in part. Several launch specifics (rate limits, full safety report, regional availability) remain unclear.

---

## Key Findings

**REL-01 [confirmed / corroborated]** Google released Gemini 4 Neon on **18 Nov 2026**. The sources are the official blog post "Introducing Gemini 4 Neon" (blog.google, with regional versions for India, Japan and Indonesia), posts from Google for Developers, Google AI Studio and Sundar Pichai on X, and same-day coverage by 9to5Google, Android Headlines and Digital Trends [1][2][5][36][37]. The DeepMind model-card index lists "Gemini 4 Neon | Updated 18 November 2026" [24].

**REL-02 [confirmed]** The API model ID is `gemini-4-neon`. Google Cloud's developer guide also documents `gemini-4-neon-cyber-permissive`, a variant for defensive cybersecurity workloads approved through the **Fairwind Program** [10][12]. Google's launch post said the cyber variant would roll out to eligible Fairwind members "over the coming days" [2].

**REL-03 [confirmed (launch surfaces) / corroborated (picker swap)]** Google's post says Neon was rolling out on launch day in the following places [2][36]:
- the Gemini API in Google AI Studio
- Gemini for business
- Google Antigravity, for paid AI Pro and Ultra subscribers
- the Gemini app, for AI Pro and Ultra subscribers

9to5Google and Notebookcheck report that in AI Pro, Neon **replaced Gemini 4 Argon and Gemini 3.1 Pro** in the model picker. The AI Pro picker then shows Auto / Hydrogen / Neon, and Carbon stays Ultra-only [5][6]. Free and AI Plus users do not get Neon [6]. Note: secondary sources point out that Google's own post does not explicitly describe the Argon swap. That framing comes from 9to5Google [38].

**REL-04 [corroborated]** **Search AI Mode** rollout: Google announced on **4 Dec 2026** that Neon was rolling out globally in AI Mode for Google AI Pro and Ultra subscribers. Users select it from a model dropdown. AI Mode still defaults to **Gemini 4 Hydrogen**, and free users do not get the Neon option. Search VP Robby Stein promoted the launch [7][8][39]. One outlet (Wisevoter via Archyde) dates it to 5 Dec, based on Stein's X post [8].

**REL-05 [corroborated]** **Enterprise and Workspace:** On **9 Dec 2026** Google Cloud began a phased global rollout of the "Gemini agent", which runs on Gemini 4 Neon. It integrates with Gmail, Chat, Docs, Sheets, Slides and Drive, and can be enabled in Workspace Business plans without an add-on. No-code "minis" agents are in preview [27]. On Vertex AI, now branded **Gemini Enterprise Agent Platform** (rebrand announced 22 Apr 2026), Neon is listed as GA from 18 Nov. It runs on the **global endpoint and US/EU multi-regions only**, not on single regions. One analysis quotes Google Cloud docs saying Neon is "available to verified enterprise customers in select regions" [40].

**REL-06 [corroborated; CORRECTS scouting lead]** **Pricing:** Neon's Standard paid-tier price is **$3.00 per 1M input and $15.00 per 1M output tokens**, with thinking tokens billed as output. The rate is flat across the 1M context. Cached input is reported at **$0.15/1M** (95% off), and Batch/Flex at **50%** of standard [4][14][18][19]. The scouting lead's "$3/$15 promotional then $4/$20" does **not** match the evidence. The intro-then-double schedule ($2/$10 until 30 Nov, $4/$20 from 1 Dec) applies to **Argon and Carbon** [14][18][19]. Neon is therefore about 25% cheaper per token than Carbon/Argon from 1 Dec, and twice Hydrogen's $1.50/$7.50 [4][20]. Pre-launch, a leaked SKU catalog already showed $3/$15 [35].

**REL-07 [corroborated]** **No free tier:** Several sources quote Google's pricing page as saying Neon is not on the free tier. Hydrogen is the only Gemini 4 model with a free API tier [4][20]. In Antigravity, Neon requires a paid AI Pro, Ultra or Business plan [41].

**REL-08 [confirmed via doc snippets / corroborated]** **Context and output:** The context window is a unified **1,048,576 tokens** covering input, thinking and output (Google Cloud Gemini 4 docs) [10][22]. The Gemini API "What's new in Gemini 4 Neon" page and the models page give a **65,536-token synchronous output cap** ("64K / 1M"). Longer outputs, up to 1,048,576 minus input, require `max_output_tokens` above 65,536 plus `background=true` ("long decode") [22]. Third-party claims of a flat "1M output" mix Neon up with Argon [22].

**REL-09 [confirmed via doc snippet]** **Thinking levels:** The levels are LOW, MEDIUM, HIGH (the default on both `gemini-4-neon` and `gemini-4-neon-cyber-permissive`) and XHIGH. MINIMAL is not supported [10][20].

**REL-10 [corroborated, medium confidence]** **Knowledge cutoff and modalities:** The DeepMind Neon model card reportedly gives a **March 2026** knowledge cutoff. One source notes that the Gemini API model page lists none [21][23]. Inputs are text, images, audio, video and PDF. Some sources also list direct Office/OpenDocument file input added on launch day. Output is text only [23]. I could not retrieve a primary modality table.

**REL-11 [confirmed via model-card mirror / corroborated]** **Lineage:** The Neon model card says Neon is "**adapted from Gemini 4 Carbon**". It defers architecture, training data, data processing and acceptable-use details to the Carbon card [16][17]. The Carbon model card in turn says Carbon is **based on Argon** [26]. One leak post (AGI Hunt) instead claimed Neon was built on Hydrogen. That is unconfirmed and contradicted by the card [21]. Google has not said what "adapted" means (for example distillation or a smaller serving configuration) [42]. This is open.

**REL-12 [corroborated from model card mirror; secondary]** **Frontier Safety Framework:** Neon was assessed for a Material Capability Change (MCC) relative to Argon. It showed a general capability gain but stayed **below the MCC threshold**, so no full critical-capability evaluation was run and **Argon's CCL/TCL determinations were carried forward** [24][25].

The carried-forward determinations:
- Google states it "cannot be ruled out" that the model reaches the **CBRN/bio-uplift and cyber-uplift CCLs**.
- A loss-of-control **Tracked Capability Level** (stealth and situational awareness) is also reported as not ruled out.
- Harmful manipulation and ML R&D CCLs are reported as not reached.

Mitigations are said to continue [24][25]. The applicable framework is FSF v3.1, dated 17 Apr 2026 [26].

**REL-13 [disputed / unresolved]** **Safety report publication:** At launch, the DeepMind model card said the full Neon Safety & Security Report would be available "in the coming days" [25]. A third-party site (systemcards.org) hosts a document titled "Gemini 4 Neon Safety & Security Report" [24]. However, a search in mid-December found no Google-hosted standalone report. This is unverified, which echoes earlier criticism (2025) of Google's model-card timeliness [25].

**REL-14 [vendor_claim]** **Launch performance and cost claims (Google):**
- Neon scores **61** on the Artificial Analysis Intelligence Index, versus Claude Opus 5.5 at 59 and GPT-6.2 Sol at 57.
- Neon is ranked #2 and "on the Pareto frontier" on the Vals Index and on Agent Arena.
- Cost per task is "roughly **50% to 80% lower** than top competing frontier models".
- Cost per task is **32% lower than Gemini 4 Carbon** at the default HIGH level.
- Cost per task is ≥36% lower than competitors at their highest settings (xhigh) [1][3][43][44].

The basis for the 32% figure (which Carbon price was used) is not stated [44].

**REL-15 [corroborated / disputed in detail]** **Independent checks of those claims:**
- Artificial Analysis independently reports Neon at **61 (xhigh)**, 1 point ahead of Carbon (high, 60), and 3rd overall. Its model page reportedly shows 62/60/55/44 at xhigh/high/medium/low [45].
- Which models rank above Neon is inconsistent across sources (Fable 5.2, GPT-6.2/6.3 Astra) [45].
- The live Vals leaderboard (15 Dec) reportedly shows Neon at **69.76%, 3rd**, $7.36 per test. That differs from the launch-time "70.9%, #2" [43].
- Agent Arena reportedly shows 1,331 points and $2.55 median cost per task, versus 1,336 points and $2.82 at launch [43].
- Vals data imply Neon is about 29.6% cheaper than Carbon, not 32% [44].

Note: a deeper benchmark analysis belongs to the performance workstream.

**REL-16 [disputed]** **Speed and cost framing conflict:** 9to5Google's headline "Carbon quality at Flash speeds" is the outlet's framing. Google's post reportedly gives no speed figures [1][38]. Silicon Report says Google claimed about **3× faster than Carbon at about 60% lower cost**. Fonearena and others report **32% lower cost per task** [2]. The 32% figure is the one consistently attributed to Google's post.

**REL-17 [vendor_claim]** **Post-launch adoption (Pichai, ~4 Dec):**
- Neon "crossed **100T cumulative tokens** on our APIs, **50% faster** than any of our prior models", in about two weeks.
- Gemini app usage is at "all time highs".
- Antigravity daily active users are **up more than 60%**.
- Subscribers to the $99.99 AI Ultra plan **more than doubled**.

No absolute baselines were given [46][47]. This belongs to the adoption workstream, but it is the main post-release usage datapoint.

**REL-18 [corroborated]** **Gemini 4 Argon timeline:**
- **Announced 30 Sep 2026** ("our next era of frontier intelligence"). It initially went to trusted cyber defenders via Fairwind and to Google internal teams, **without cyber guardrails** for those vetted users [9][48].
- **Broad availability (paid API, AI Studio, Antigravity for Ultra, eligible Gemini Enterprise, and Gemini app/AI Mode for AI Pro+) on 13 Oct 2026** (Reuters) [13][14].
- Price $2/$10 introductory until 30 Nov, then $4/$20 from 1 Dec. Cached input 95% off ($0.10 → $0.20) [13][14].
- Reuters noted the launch came "after months of delays and a leadership shakeup". Google's own tests showed Argon behind OpenAI and Anthropic models on 2 of 4 coding benchmarks [13].

**REL-19 [corroborated]** **Argon deprecation:** Argon was marked deprecated on about **1 Dec 2026**. From **15 Dec 2026**, direct Gemini API calls to `gemini-4-argon` are routed to `gemini-4-carbon`, billed at Carbon's $4/$20, and Argon disappears from the AI Studio picker. This is drawn from multiple secondary readings of Google's deprecations page and changelog [49]. Argon therefore lasted about 11 weeks from announcement to retirement.

**REL-20 [corroborated]** **Gemini 4 Carbon timeline:**
- **Announced 28 Oct 2026** as Google's strongest model, aimed at long-running engineering and cyber defense, and initially limited to vetted Fairwind cyber defenders (Forbes, 30 Oct) [11][50].
- **GA on 10 Nov 2026** to paying developers and enterprises (Gemini API / AI Studio / Gemini for business; not free tier) and to **AI Ultra** subscribers in the Gemini app, AI Mode and Antigravity. Argon remained for AI Pro at that point [15][51].
- Model ID `gemini-4-carbon`. Price $2/$10 until 30 Nov, then $4/$20 [15].

**REL-21 [confirmed / corroborated]** **Gemini 4 Hydrogen:** Launched **12 Nov 2026** ("Introducing Gemini 4 Hydrogen for Agentic Workflows", blog.google). Google's X post framed it as bringing "the Gemini 4 series to everyone". It rolled out globally via the Gemini API (including **free tier**), AI Studio, Gemini for business, the Gemini app and Search. Model ID `gemini-4-hydrogen`. Price **$1.50/$7.50**. Google says it completes tasks **2.5× as fast as Gemini 3.8 Flash** at default reasoning [52][53][54]. It is the default model in AI Mode [7].

**REL-22 [confirmed / corroborated]** **Other Gemini 4-branded releases:**
- **Gemini 4 Live** and **Gemini 4 Live Translate** launched on **2 Dec 2026** (`gemini-4-live`; first spoken reply in 0.39 s vs >1 s for 3.8 Live; $0.75 text-in / $4.50 text-out / $12 audio-out per 1M) [55].
- **No Gemini 4 Deep Think, Flash-Lite or "Helium" model has been announced as of 17 Dec.**
- On 19 Nov, TestingCatalog read a Google AI Studio teaser as "Gemini 4 Helium (Flash Lite) … next". This is TestingCatalog's interpretation, and no model ID exists. A GitHub commit reportedly maps an unannounced "Gemini 4 Helix" to the Flash-Lite tier [56].

**REL-23 [corroborated]** **Pre-release leaks for Neon:**
- TestingCatalog spotted a `gemini-4-neon` string in Gemini web-app code on **16 Nov 2026**, tied to a paid-tier upsell.
- On 18 Nov, before the announcement, Neon appeared on Google Cloud quota pages, and a leaked SKU catalog showed $3/$15 [35].
- "Neon" had earlier been the codename for an AI Ultra Lite subscription plan [35].
- One aggregator says "**Cobalt**" was Neon's internal codename. This is single-source and low confidence [35].

**REL-24 [corroborated]** **Gemini 3.5 Pro delay:**
- At **Google I/O (19 May 2026)** Google showed Gemini 3.5 Pro and promised a June release. Only **Gemini 3.5 Flash** shipped (GA, new default) [29][57].
- **Bloomberg (16 Jul 2026)** reported 3.5 Pro was months behind schedule because coding performance fell short of internal targets, despite a late-June retrain. **Alphabet fell about 4%** (CNBC). Other outlets report a 4.4% close at $354.46 and about $199B of market value lost [28].
- Pichai had acknowledged in May that Google was "somewhat behind the frontier" on agentic coding [28].

**REL-25 [disputed — single-source]** **Gemini 3.5 Pro "cancellation":** In early August 2026, SemiAnalysis reported Google had quietly cancelled 3.5 Pro, with Gemini 3.6 Flash as a bridge to Gemini 4. All coverage traces to that one report. Google never confirmed it. As of 20 Sep its materials still described 3.5 Pro as "in partner testing" [30]. 3.5 Pro was never released. Some commentators speculate Argon is effectively a renamed 3.5 Pro, but Google has not addressed this, so it remains inference [30].

**REL-26 [corroborated]** **Leadership change:** On **5 Aug 2026** Demis Hassabis stepped aside as Google DeepMind CEO, becoming chair of Google DeepMind and Alphabet chief scientist. **Koray Kavukcuoglu** took over, reporting to Pichai, with responsibility for Gemini models, frontier research, the Gemini app and developer teams. Sources differ on his title (SVP or CEO). **Jeff Dean** left to start a company. Reuters additionally reports that Oriol Vinyals left, but I could not corroborate this elsewhere [13][31].

**REL-27 [corroborated / forecast at the time]** **Executive pre-release statements:** At The Information's AI Agenda Live summit in late Sep 2026, Kavukcuoglu said: "Our intention is to roll out an early post-training version as soon as possible, because we've already seen promising results". He said Gemini 4 would ship "much earlier" than end-2026, in stages, with testing inside Antigravity [32]. The staged rollout (Argon → Carbon → Hydrogen → Neon) matches that plan.

A reported FT interview (29 Nov) has Kavukcuoglu crediting recursive self-improvement for Gemini 4 gains. This comes only from secondary sources, and Google's own report found no significant AI-driven speed-up [32].

**REL-28 [corroborated]** **Bridge Flash cadence, mid-2026:**
- Gemini 3.5 Flash: 19 May
- Gemini 3.6 Flash, plus 3.5 Flash-Lite and a 3.5 Flash Cyber pilot: 21 Jul
- Gemini 3.7 Flash: **13 Aug** (23 days later; intro price $0.75/$3.75 through end-2026)
- Gemini 3.8 Flash plus **Fairwind Program** with **Gemini 3.8 Flash Cyber** and CodeMender: **2 Sep**. About 650 partners, including Accenture, CrowdStrike, Palo Alto Networks and Wiz.

Sources: [33][34][57][58][59]. The New Stack headlined it "Google ships its third Gemini Flash model in six weeks" [59].

**REL-29 [confirmed / corroborated]** **Gemini 3 baseline:**
- Gemini 3 Pro (preview) launched on **18 Nov 2025**, with Gemini 3 Deep Think announced alongside it. Deep Think reached AI Ultra on **4 Dec 2025** [60].
- **Gemini 3 Flash** launched on **17 Dec 2025** and became the default in the Gemini app ($0.50/$3) [61].
- **Gemini 3.1 Pro** (preview) launched on **19 Feb 2026** (verified 77.1% on ARC-AGI-2, per Google) [62].
- Neon's launch therefore fell exactly one year after Gemini 3 Pro (both on 18 Nov).

**REL-30 [inference]** **Family structure as of 17 Dec 2026:** Gemini 4 now has three live general-purpose tiers:
- **Hydrogen**: Flash-tier, free tier available, $1.50/$7.50
- **Neon**: mid/workhorse-frontier, $3/$15, AI Pro default "deeper" model
- **Carbon**: top tier, $4/$20, AI Ultra

The family also includes Live audio models and Fairwind cyber variants. Argon is retired into Carbon. Basis: REL-03, REL-06, REL-19, REL-20, REL-21. The naming follows chemical elements, with Helium/Helix rumoured for a Flash-Lite slot.

**REL-31 [inference]** **Neon-specific effects vs. family effects:** Neon's distinct contribution is **price-tier access**. It put Carbon-adapted capability into the **$19.99 AI Pro** tier, the API at $3/$15, Search AI Mode and Workspace's Gemini agent, while Carbon stayed Ultra-only. The headline capability gains originate with Argon and Carbon, and Neon's safety determinations are inherited from Argon. Basis: REL-11, REL-12, REL-03 to REL-06. Pichai's post-launch usage surge (REL-17) coincides with Neon. It also overlaps with Hydrogen's free-tier rollout (12 Nov), Gemini 4 Live (2 Dec) and the AI Mode expansion, so attributing it all to Neon is not justified.

**REL-32 [corroborated] Competitive release context:**
- **Claude Opus 5.5** became GA on **22 Sep 2026** [63].
- OpenAI released **GPT-6.2 Astra and GPT-6.2 Sol on 17 Nov 2026**, one day before Neon, to criticism from some early builders [64].
- **GPT-6.3 Astra** followed on **11 Dec 2026** at $8/$40, with a 1.05M context window and 128K max output, per aggregators [65].
- Neon's $3/$15 undercuts Astra's list price by roughly 62%. This is arithmetic only; cost-per-task depends on token usage.

---

## Quantitative Data

| # | Metric | Entity | Value | Unit | As of | Classification | Source |
|---|---|---|---|---|---|---|---|
| 1 | API input price (standard) | Gemini 4 Neon | 3.00 | USD / 1M tokens | 2026-11-18 | corroborated | [4][18] |
| 2 | API output price (standard, incl. thinking) | Gemini 4 Neon | 15.00 | USD / 1M tokens | 2026-11-18 | corroborated | [4][18] |
| 3 | Cached input price | Gemini 4 Neon | 0.15 | USD / 1M tokens | 2026-11 | estimate (secondary) | [4] |
| 4 | Batch/Flex discount | Gemini 4 Neon | 50 | % of standard | 2026-11 | estimate (secondary) | [4] |
| 5 | Context window (unified in+think+out) | Gemini 4 Neon | 1,048,576 | tokens | 2026-11-18 | confirmed (doc snippet) | [10][22] |
| 6 | Synchronous max output | Gemini 4 Neon | 65,536 | tokens | 2026-11-18 | confirmed (doc snippet) | [22] |
| 7 | Thinking levels supported | Gemini 4 Neon | 4 | levels (LOW/MED/HIGH/XHIGH) | 2026-11-18 | confirmed (doc snippet) | [10] |
| 8 | AA Intelligence Index (xhigh) | Gemini 4 Neon | 61 | index points | 2026-11-18 | corroborated (independent) | [45] |
| 9 | AA Intelligence Index (high) | Gemini 4 Carbon | 60 | index points | 2026-11-18 | corroborated | [45] |
| 10 | AA Intelligence Index (Google comparison) | Claude Opus 5.5 | 59 | index points | 2026-11-18 | vendor_claim | [3][45] |
| 11 | AA Intelligence Index (Google comparison) | GPT-6.2 Sol | 57 | index points | 2026-11-18 | vendor_claim | [3][45] |
| 12 | Cost per task vs Carbon (HIGH) | Gemini 4 Neon | -32 | % | 2026-11-18 | vendor_claim | [44] |
| 13 | Cost per task vs top competitors | Gemini 4 Neon | -50 to -80 | % | 2026-11-18 | vendor_claim | [43] |
| 14 | Vals Index score | Gemini 4 Neon | 69.76 | % | 2026-12-15 | estimate (third-party, via secondary) | [43] |
| 15 | Vals cost per test | Gemini 4 Neon | 7.36 | USD | 2026-12-15 | estimate | [43] |
| 16 | Agent Arena score | Gemini 4 Neon | 1,331 | points | 2026-12 | estimate | [43] |
| 17 | Agent Arena median cost per task | Gemini 4 Neon | 2.55 | USD | 2026-12 | estimate | [43] |
| 18 | Cumulative API tokens ~2 weeks post-launch | Gemini 4 Neon | 100 | trillion tokens | ~2026-12-04 | vendor_claim | [46][47] |
| 19 | Speed to 100T tokens vs prior models | Gemini 4 Neon | 50 | % faster | ~2026-12-04 | vendor_claim | [46] |
| 20 | Antigravity DAU growth | Google Antigravity | >60 | % | ~2026-12-04 | vendor_claim | [46] |
| 21 | AI Ultra ($99.99) subscriber growth | Google AI Ultra | >100 | % (more than doubled) | ~2026-12-04 | vendor_claim | [46] |
| 22 | Intro API price in/out (to 30 Nov) | Gemini 4 Argon / Carbon | 2 / 10 | USD / 1M tokens | 2026-10-13 | corroborated | [13][14][15] |
| 23 | List API price in/out (from 1 Dec) | Gemini 4 Argon / Carbon | 4 / 20 | USD / 1M tokens | 2026-12-01 | corroborated | [14][15][19] |
| 24 | API price in/out | Gemini 4 Hydrogen | 1.50 / 7.50 | USD / 1M tokens | 2026-11-12 | corroborated | [53][54] |
| 25 | Speed vs Gemini 3.8 Flash (default reasoning) | Gemini 4 Hydrogen | 2.5 | × faster | 2026-11-12 | vendor_claim | [52] |
| 26 | Time to first spoken reply | Gemini 4 Live | 0.39 | seconds | 2026-12-02 | vendor_claim | [55] |
| 27 | Days from Argon announcement to Neon launch | Gemini 4 family | 49 | days | 2026-11-18 | inference (date arithmetic) | [9][1] |
| 28 | Days from Argon announcement to Argon API retirement | Gemini 4 Argon | 76 | days | 2026-12-15 | inference | [9][49] |
| 29 | Alphabet share drop on 3.5 Pro delay report | Alphabet | ~4 (4.4 close per some) | % | 2026-07-16 | corroborated | [28] |
| 30 | Market value lost on delay day | Alphabet | ~199 | USD billions | 2026-07-16 | estimate | [28] |
| 31 | Fairwind partners | Fairwind Program | ~650 | organizations | 2026-09 | corroborated | [33][34] |
| 32 | Gemini 3.7 Flash intro price in/out | Gemini 3.7 Flash | 0.75 / 3.75 | USD / 1M tokens | 2026-08-13 | confirmed/corroborated | [58] |
| 33 | GPT-6.3 Astra price in/out | OpenAI GPT-6.3 Astra | 8 / 40 | USD / 1M tokens | 2026-12-11 | corroborated (aggregators) | [65] |
| 34 | Gemini 3.1 Pro ARC-AGI-2 | Gemini 3.1 Pro | 77.1 | % | 2026-02-19 | vendor_claim | [62] |
| 35 | Google AI Ultra plan prices | Google AI Ultra | 99.99 / 199.99 | USD / month | 2026-05-19 onward | corroborated | [66] |

---

## Dated Timeline: Gemini 3 (2025) → December 2026

| Date | Event | Class. | Src |
|---|---|---|---|
| 2025-11-18 | Gemini 3 Pro (preview) launched; Gemini 3 Deep Think announced | confirmed | [60] |
| 2025-12-04 | Gemini 3 Deep Think to AI Ultra in Gemini app | confirmed | [60] |
| 2025-12-17 | Gemini 3 Flash; default in Gemini app | confirmed | [61] |
| 2026-02-19 | Gemini 3.1 Pro (preview) | confirmed | [62] |
| 2026-04-17 | Frontier Safety Framework v3.1 | corroborated | [26] |
| 2026-04-22 | Vertex AI evolves into Gemini Enterprise Agent Platform | estimate (Wikipedia/secondary) | [40] |
| 2026-05-19 | Google I/O: Gemini 3.5 Flash GA + default; 3.5 Pro shown, June promised; $99.99 Ultra tier added, top tier cut to $199.99 | corroborated | [57][66] |
| 2026-07-16 | Bloomberg: 3.5 Pro months late; GOOGL ~-4% | corroborated | [28] |
| 2026-07-21 | Gemini 3.6 Flash, 3.5 Flash-Lite, 3.5 Flash Cyber pilot | corroborated (secondary) | [33] |
| 2026-08-05 | DeepMind leadership overhaul (Hassabis to chair; Kavukcuoglu leads; Dean leaves) | corroborated | [31] |
| ~2026-08 (early) | SemiAnalysis: 3.5 Pro cancelled (unconfirmed) | disputed | [30] |
| 2026-08-13 | Gemini 3.7 Flash | confirmed | [58] |
| 2026-09-02 | Gemini 3.8 Flash + Fairwind Program (3.8 Flash Cyber + CodeMender) | confirmed | [34] |
| 2026-09-22 | (Competitor) Claude Opus 5.5 GA | confirmed | [63] |
| late 2026-09 | Kavukcuoglu: early post-trained Gemini 4 "as soon as possible" | corroborated | [32] |
| 2026-09-30 | Gemini 4 Argon announced; Fairwind defenders first | confirmed | [9][48] |
| 2026-10-13 | Argon GA, $2/$10 intro | corroborated (Reuters) | [13][14] |
| 2026-10-28 | Gemini 4 Carbon announced; Fairwind defenders only | corroborated | [11][50] |
| 2026-11-10 | Carbon GA (paid API; AI Ultra app/AI Mode/Antigravity) | corroborated | [15][51] |
| 2026-11-12 | Gemini 4 Hydrogen GA incl. free tier | confirmed | [52] |
| 2026-11-16 | `gemini-4-neon` string leaked in Gemini web code | corroborated | [35] |
| 2026-11-17 | (Competitor) GPT-6.2 Astra & GPT-6.2 Sol | corroborated | [64] |
| **2026-11-18** | **Gemini 4 Neon launched: API/AI Studio, Gemini for business, Antigravity (paid), Gemini app (Pro/Ultra), Vertex/Agent Platform (global, US/EU multi-region); cyber-permissive variant to Fairwind "in coming days"; model card published** | confirmed | [1][2][24][40] |
| 2026-11-19 | Google AI Studio teaser read as "Gemini 4 Helium (Flash-Lite)" | inference/rumour | [56] |
| 2026-11-30 | Argon/Carbon intro pricing ends | corroborated | [14][15] |
| 2026-12-01 | Argon/Carbon $4/$20; Argon deprecated | corroborated | [19][49] |
| 2026-12-02 | Gemini 4 Live + Live Translate | confirmed | [55] |
| 2026-12-04 | Neon in Search AI Mode for AI Pro/Ultra (globally); Pichai 100T-token post | corroborated | [7][46] |
| 2026-12-09 | Gemini agent for Workspace business plans on Neon (phased global) | corroborated | [27] |
| 2026-12-11 | (Competitor) GPT-6.3 Astra | corroborated | [65] |
| 2026-12-15 | Argon API calls route to Carbon; Argon removed from AI Studio | corroborated (secondary) | [49] |

---

## Pre-release vs Post-release Observations

**Pre-release (to 18 Nov 2026):**
- Expectations were shaped by the failed Gemini 3.5 Pro (promised for June, never shipped), the 16 Jul stock reaction, and the 5 Aug leadership change [28][30][31].
- Kavukcuoglu signalled an early, staged Gemini 4. The three-week sequence (Argon on 30 Sep/13 Oct, Carbon on 28 Oct/10 Nov, Hydrogen on 12 Nov) matched that signal [32].
- Neon itself was barely rumoured. It appeared only two days before launch via a code string and Cloud quota/SKU leaks. Early speculation that it was a Flash-Lite model proved wrong [35].
- At the time, the only standing benchmark claims were for Argon and Carbon. Reuters noted Argon trailed competitors on 2 of 4 coding benchmarks [13].

**Post-release (18 Nov to 17 Dec 2026):**
- Google's launch claims: AA Index 61 beating Opus 5.5 and GPT-6.2 Sol; 32% cheaper per task than Carbon; 50–80% cheaper than rivals.
- Artificial Analysis independently supported the AA score of 61. Rankings since then are contested (3rd overall). The Vals rank slipped from #2 at launch to #3 by 15 Dec, and the cost-per-task deltas measured by others are smaller than Google's [43][44][45].
- Distribution widened: Search AI Mode (4 Dec), the Workspace Gemini agent (9 Dec), and Argon's retirement (15 Dec). Argon's retirement steers API users toward Neon or Carbon [7][27][49].
- Google reported record usage (100T API tokens in about two weeks). These are self-reported numbers without baselines [46].
- Rival OpenAI responded with GPT-6.3 Astra on 11 Dec [65].
- The safety report promised at launch has not been verifiably published [25].

---

## Contradictions

1. **Neon pricing structure:** The scouting lead says "$3/$15 promotional then $4/$20". The evidence says $3/$15 is standard, and $2/$10 → $4/$20 is the Argon/Carbon schedule [4][14][18][19]. A Yahoo/aggregator summary also mixed these up [37].
2. **Cost and speed claims:** "32% lower cost per task vs Carbon" (most reports of Google's post) conflicts with "~3× faster at ~60% lower cost" (Silicon Report). Independent Vals data show about 29.6% [2][44].
3. **AA score:** Most sources say 61 (xhigh). The AA model page reportedly shows 62 (xhigh), and one source cites 59.6 [17][45]. Overall rank: 3rd vs 4th, with different models named above Neon [45].
4. **Vals rank:** #2 at 70.9% (launch) vs #3 at 69.76% (15 Dec leaderboard) [43].
5. **Search AI Mode date:** 4 Dec (most) vs 5 Dec (Wisevoter/Archyde) [8].
6. **Lineage:** "Adapted from Carbon" (model card) vs "built on Hydrogen" (AGI Hunt leak) [16][21].
7. **Safety report:** Promised "in coming days" on the Google model card vs a systemcards.org-hosted report title. Google-hosted publication is not verified [24][25].
8. **Argon dates:** Announced 30 Sep vs "released" 13 Oct. Both are correct: these are limited and broad availability respectively [9][13].
9. **Kavukcuoglu's title:** SVP (most) vs CEO (one source) [31].
10. **Carbon safety documentation:** The Carbon model page links a Carbon Safety & Security Report, but third parties say the linked report covers Argon [26].
11. **Argon "replaced" in app:** 9to5Google / Notebookcheck say yes. Google's post reportedly does not say so explicitly [5][6][38].

---

## Limitations

- Direct fetches of blog.google, aistudio.google.com and artificialanalysis.ai failed (network proxy). Primary-source facts were taken from search-engine snippets of those pages and from secondary reports quoting them. Some specs marked "confirmed" rest on doc snippets, not full-page reads.
- Many results come from SEO-style aggregator blogs of uneven reliability (e.g. geotoolbox, shattered.io, emergent.sh). I used them only when multiple independent sources agreed, and classified them accordingly.
- No Reuters, Bloomberg or CNBC article specifically about the Neon launch was found. Reuters coverage was found for Argon's GA, and CNBC for the 3.5 Pro delay.
- Benchmark and leaderboard values change over time. Numbers are as reported on the dates cited.
- I could not verify the exact Gemini 3.5 Pro cancellation status, the Neon safety-report publication, rate limits, or regional consumer availability.

---

## Unresolved Questions

1. Neon paid-tier rate limits (RPM/TPM/RPD by tier) on the Gemini API and Vertex: no figures found.
2. Has Google published the full Gemini 4 Neon Safety & Security Report, and on what date?
3. What exactly does "adapted from Gemini 4 Carbon" mean technically (distillation, a smaller model, a different serving configuration)?
4. Is there an official Neon cached-input / batch price on Google's pricing page? The secondary figures are $0.15 and 50% off.
5. Exact Neon modality table and knowledge cutoff from a primary Google page. The API model page reportedly lists no cutoff.
6. Neon consumer availability by country and language in the Gemini app and AI Mode, and what "verified enterprise customers in select regions" means on Agent Platform.
7. Will a Gemini 4 Deep Think, Flash-Lite ("Helium"/"Helix") or Ultra-class model follow, and when?
8. Was Gemini 3.5 Pro formally cancelled, and is Argon a rebrand of it? No Google statement exists.
9. Has the Neon cyber-permissive variant actually reached Fairwind members, and what are its capability results (one blog cites a 90.5% figure that I could not verify)?
10. What absolute baselines sit behind Pichai's usage claims (Gemini app MAU/DAU, Ultra subscriber count)?
11. Is Neon's internal codename "Cobalt"? This rests on a single low-reliability source.
12. Which Anthropic models are current (Fable 5.1 vs 5.2; Sonnet 5.5 and Haiku 5.5 launch status)? The search results were inconsistent.

---

## Sources

1. "Google launches Gemini 4 Neon with Carbon quality at Flash speeds, live for AI Pro" — 9to5Google, 2026-11-18. https://9to5google.com/2026/11/18/gemini-4-neon-announcement/
2. "Introducing Gemini 4 Neon" — Google (blog.google), 2026-11-18. https://blog.google/innovation-and-ai/models-and-research/gemini-models/introducing-gemini-4-neon/ (also regional: https://blog.google/intl/en-in/products/introducing-gemini-4-neon/); with Fonearena https://www.fonearena.com/blog/497261/google-gemini-4-neon-features.html and Silicon Report https://www.siliconreport.com/google-introduces-gemini-4-neon-for-complex-software-workflows
3. "Gemini 4 Neon: Google's $3/$15 middle model leads Opus 5.5 and GPT-6.2 Sol on most of its own benchmarks" — getaibook, 2026-11. https://getaibook.com/news/gemini-4-neon-3-15-pricing-agent-benchmarks-replaces-argon/
4. "Gemini 4 Neon: Features, Benchmarks, Pricing, and Access" — DataCamp, 2026-11. https://www.datacamp.com/blog/gemini-4-neon ; "Gemini 4 Neon: Price, Access and Thinking Levels" — Cellcog. https://cellcog.ai/blog/gemini-4-neon/
5. "Gemini 4 Neon replaces Argon for Google AI Pro subscribers" — Notebookcheck, 2026-11. https://www.notebookcheck.net/Gemini-4-Neon-replaces-Argon-for-Google-AI-Pro-subscribers.1454281.0.html
6. Same (German edition) — Notebookcheck. https://www.notebookcheck.com/Gemini-4-Neon-Was-sich-im-22-Euro-Abo-von-Google-AI-Pro-aendert.1454270.0.html
7. "Google Brings Gemini 4 Neon to Search AI Mode for AI Pro and Ultra Subscribers" — Android Headlines, 2026-12. https://www.androidheadlines.com/2026/12/gemini-4-neon-google-search-ai-mode-subscribers.html ; ShiftDelete https://shiftdelete.net/en/gemini-4-neon-ai-mode-google-search
8. "Wisevoter: Gemini 4 Neon Added to Search AI Mode" — Archyde, 2026-12. https://www.archyde.com/wisevoter-gemini-4-neon-added-to-search-ai-mode-for-pro-ultra-users/ ; Neoteo https://www.neoteo.com/en/google-announces-gemini-4-neon-rollout-in-search-ai-mode
9. "Gemini 4 Argon: our next era of frontier intelligence" — Google (blog.google), 2026-09-30. https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-4-argon/
10. "Developer's guide to Gemini 4 Neon" — Google Cloud Documentation. https://docs.cloud.google.com/gemini-enterprise-agent-platform/models/guides/gemini-4-neon (alt: https://docs.cloud.google.com/gemini/platform/models/guides/gemini-4-neon)
11. "Google Limits Gemini 4 Carbon To Vetted Cyber Defenders" — Forbes, 2026-10-30. https://www.forbes.com/sites/janakirammsv/2026/10/30/google-limits-gemini-4-carbon-to-vetted-cyber-defenders/
12. "Introducing Gemini 4 Neon" — Google AI Studio on X, 2026-11-18. https://x.com/GoogleAIStudio/status/2123178116604416115
13. "Google launches flagship AI model Gemini 4 Argon for developers, businesses" — Reuters (via Yahoo/Galveston News), 2026-10-13/14. https://tech.yahoo.com/ai/gemini/articles/google-launches-flagship-ai-model-160147613.html ; https://www.galvnews.com/news_reuters/business/google-launches-flagship-ai-model-gemini-4-argon-for-developers-businesses/article_884d80ce-3e8d-5be6-855f-8b91c6aeeaa6.html
14. "Google makes Gemini 4 Argon broadly available with limited-time low API pricing of $2/$10 per 1M token" — VentureBeat, 2026-10. https://venturebeat.com/technology/google-makes-gemini-4-argon-broadly-available-with-limited-time-low-api-pricing-of-2-10-per-1m-token ; Technology.org https://www.technology.org/2026/10/14/gemini-4-argon-generally-available-pricing-december/
15. "Google's Gemini 4 Carbon is now open to paying developers and Ultra users" — The Next Web, 2026-11-10. https://thenextweb.com/news/google-gemini-4-carbon-available-developers-ultra ; Technology.org https://www.technology.org/2026/11/11/gemini-4-carbon-available-developers-ai-ultra-pricing/
16. "Gemini 4 Neon — Model Card" (mirror) — systemcards.org. https://systemcards.org/docs/google-deepmind-gemini-4-neon-model-card
17. "Gemini 4 Neon: model ID, pricing, thinking levels" — eesel.ai. https://www.eesel.ai/blog/gemini-4-neon ; aihubmix https://aihubmix.com/blog/gemini-4-neon-vs-carbon-is-the-faster-model-good-enough
18. "Gemini 4 Neon Pricing: $3 Input, $15 Output" — Apidog. https://apidog.com/blog/gemini-4-neon-pricing/
19. "Gemini 4 Argon Pricing: $2/$10 Intro, $4/$20 After" — Apidog. https://apidog.com/blog/gemini-4-argon-pricing/ ; Lindy https://www.lindy.ai/blog/gemini-4-neon
20. "Is Gemini 4 Neon Free? API Pricing and Plan Access" — ahmetbalaman.com. https://ahmetbalaman.com/en/blog/is-gemini-4-neon-free-pricing-who-can-use-it-en/ ; ofox.ai https://ofox.ai/blog/gemini-4-neon-api-guide/
21. "Gemini 4 Neon model card spotted staged…" — AGI Hunt. https://agihunt.info/en/p/1a1f0138c7a3dd020af3d893f93 ; geotoolbox https://geotoolbox.ai/blog/gemini-4-neon
22. "What's new in Gemini 4 Neon" — Gemini API docs (Google AI Studio). https://aistudio.google.com/docs/whats-new-gemini-4-neon ; Models page https://aistudio.google.com/docs/models ; "Get started with Gemini 4" — Google Cloud https://docs.cloud.google.com/gemini/platform/models/start/get-started-with-gemini-4
23. "Gemini 4 Neon" model details — docsbot.ai https://docsbot.ai/models/gemini-4-neon ; llmmodels.org https://llmmodels.org/models/gemini-4-neon/
24. "Gemini 4 Neon Safety & Security Report" (mirror) — systemcards.org. https://systemcards.org/docs/google-deepmind-gemini-4-neon-system-card ; "Gemini 4 Neon Beats Carbon on the Index…" — NYU Shanghai RITS https://rits.shanghai.nyu.edu/ai/gemini-4-neon-beats-carbon-on-the-index-at-lower-cost-per-task/
25. "Gemini 4 Neon" model card — Google DeepMind. https://deepmind.google/models/model-cards/gemini-4-neon/ ; Model cards index https://deepmind.google/models/model-cards/
26. "Gemini 4 Carbon" model card — Google DeepMind. https://deepmind.google/models/model-cards/gemini-4-carbon/ ; Frontier Safety https://deepmind.google/frontier-safety/ ; NeuralTrust https://neuraltrust.ai/blog/gemini-4-carbon
27. "What's new with the Gemini agent" — Google Cloud Blog, 2026-12-09. https://cloud.google.com/blog/products/ai-machine-learning/whats-new-gemini-agent ; Constellation Research https://www.constellationr.com/insights/news/google-clouds-gemini-agent-minis-starts-rollout-businesses
28. "Alphabet shares fall on report its most powerful AI model Gemini 3.5 Pro is delayed" — CNBC, 2026-07-16. https://www.cnbc.com/2026/07/16/alphabet-stock-gemini-3-5-pro-ai.html ; Startup Fortune https://startupfortune.com/gemini-35-pros-delay-just-cost-alphabet-nearly-200-billion-in-a-day/
29. "Gemini 3.5 Flash ships at I/O — the Pro that didn't is the story" — WireRead, 2026-05. https://wireread.com/news/gemini-3-5-flash-ships-pro-delayed
30. "Google Has Silently Canceled Gemini 3.5 Pro, Says SemiAnalysis Report" — wpnews. https://wpnews.pro/news/google-has-silently-canceled-gemini-3-5-pro-says-semi-analysis-report ; Geeky Gadgets https://www.geeky-gadgets.com/google-gemini-3-5-pro-canceled-rumors/ ; Windows Forum https://windowsforum.com/news/gemini-3-5-pro-still-listed-as-coming-soon-not-canceled.442242/
31. "Demis Hassabis steps down… Google DeepMind AI shakeup" — Fortune, 2026-08-05. https://fortune.com/2026/08/05/demis-hassabis-steps-down-google-deepmind-ai-shakeup/ ; Axios https://axios.com/2026/08/05/google-deepmind-demis-hassabis-ai ; TechRepublic https://techrepublic.com/article/news-google-ai-leadership-hassabis-jeff-dean
32. "Gemini 4 is in post-training and could ship before the end of 2026" — The Next Web, 2026-09. https://thenextweb.com/news/gemini-4-release-kavukcuoglu-post-training ; Dataconomy https://dataconomy.com/2026/09/25/deepmind-says-gemini-4-is-coming-much-earlier-than-expected/ ; Startup Fortune https://startupfortune.com/google-deepmind-says-ai-is-speeding-up-gemini-but-hasnt-shown-how-much/
33. "Google ships Gemini 3.6 Flash, 3.5 Flash-Lite; 3.5 Cyber pilot July 21" — ccleaks. https://ccleaks.com/news/gemini-3-6-flash-flash-lite-cyber-july-2026 ; DataNorth https://datanorth.ai/news/google-releases-gemini-3-6-flash
34. "Proactive cyber defense for governments and enterprises" (Fairwind) — Google (blog.google), 2026-09-02. https://blog.google/innovation-and-ai/technology/safety-security/fairwind-program/ ; DeepMind Fairwind https://deepmind.google/fairwind-program/ ; Business Today https://www.businesstoday.in/technology/news/story/google-introduces-fairwind-programme-to-strengthen-cyber-defence-with-gemini-3-8-flash-cyber-553040-2026-09-03 ; SC World https://www.scworld.com/brief/google-launches-gemini-3-8-flash-and-gemini-3-8-flash-cyber
35. TestingCatalog posts on X (2026-11-16/18). https://x.com/testingcatalog/status/2122427521211785388 ; https://x.com/testingcatalog/status/2123122377848492401 ; FourWeekMBA https://fourweekmba.com/ai-gemini-4-neon-spotted-in-gemini-web-code-google-lists-3/ ; AGI Hunt (Cobalt) https://agihunt.info/en/p/1a1fe0a84060a1ac8f2d461121a
36. Sundar Pichai on X, 2026-11-18. https://x.com/sundarpichai/status/2123167780988125621 ; Google for Developers on X https://x.com/googledevs/status/2123176874818084938
37. "Google releases Gemini 4 Neon AI model, rivals Claude Opus 5.5 and GPT-6.2 Sol" — Yahoo Tech, 2026-11. https://tech.yahoo.com/ai/gemini/articles/google-releases-gemini-4-neon-051643298.html ; Digital Trends https://digitaltrends.com/computing/google-says-gemini-4-neon-can-hang-with-claude-opus-5-5-and-gpt-6-2-sol-for-less
38. "Google releases Gemini 4 Neon…" — Online Tech Tips. https://www.online-tech-tips.com/google-gemini-4-neon-release/
39. "Google Brings Gemini 4 Neon to Search AI Mode for Pro, Ultra Users" — TokenPost. https://www.tokenpost.com/news/technology/68340
40. "Google Models on GCP Agent Platform (formerly Vertex AI) — Regions & Pricing" — modelavailability.com. https://modelavailability.com/platforms/gcp/publishers/google ; Wikipedia "Gemini Enterprise Agent Platform" https://en.wikipedia.org/wiki/Gemini_Enterprise_Agent_Platform ; vdf.ai https://vdf.ai/blog/gemini-4-neon/
41. "Antigravity Usage Limits by Plan" — aiagentskit. https://aiagentskit.com/blog/antigravity-usage-limits-by-plan/ ; Antigravity blog "Gemini 4 Neon in Google Antigravity" https://antigravity.google/blog/gemini-4-neon-in-google-antigravity/
42. "Gemini 4 Neon: What 'Adapted From Carbon' Leaves Undefined" — OrcaRouter. https://www.orcarouter.ai/blog/gemini-4-neon-adapted-from-carbon
43. "Gemini 4 Neon Benchmarks: Coding, Agents and Cost per Task" — DEV Community. https://dev.to/hassann/gemini-4-neon-benchmarks-coding-agents-and-cost-per-task-2ib3 ; Vals Index https://www.vals.ai/benchmarks/vals_index ; Agent Arena https://arena.ai/leaderboard/agent ; TestingCatalog https://www.testingcatalog.com/google-launches-gemini-4-neon-on-gemini-antigravity-and-apis/
44. "Google gemini neon task cost" — Implicator.ai. https://implicator.ai/google-gemini-neon-task-cost ; Let's Data Science https://letsdatascience.com/news/google-deepmind-launches-gemini-4-neon-with-lower-cost-per-t-00b19126
45. "Google continues to accelerate its release cadence with Gemini 4 Neon" — Artificial Analysis. https://artificialanalysis.ai/articles/gemini-4-neon-intelligence-gain ; model page https://artificialanalysis.ai/models/gemini-4-neon ; The Next Web https://thenextweb.com/news/gemini-4-neon-google-third-intelligence-index-replaces-argon
46. "Gemini 4 Neon pushes usage to 'all time highs,' Sundar Pichai says" — 9to5Google, 2026-12-04. https://9to5google.com/2026/12/04/gemini-4-neon-pushes-usage-to-all-time-highs-sundar-pichai-says/
47. "Google says Gemini 4 Neon usage hits record high" — The Daily Star, 2026-12. https://www.thedailystar.net/news/technology/news/google-says-gemini-4-neon-usage-hits-record-high-4353231
48. "Google Launches Gemini 4 Argon With Guardrail-Free Access for Vetted Defenders" — SecurityWeek, 2026-09/10. https://www.securityweek.com/google-launches-gemini-4-argon-with-guardrail-free-access-for-vetted-defenders/ ; "Developing Gemini 4 Argon responsibly and safely" — Google https://blog.google/innovation-and-ai/technology/safety-security/gemini-4-model-safety-security/
49. "Gemini 4 Argon Deprecated: API Routes to Carbon Dec 15" — RouterPlus, 2026-12. https://routerplus.com/news/gemini-4-argon-deprecated-routes-to-carbon-december-15 ; BetterToken https://bettertoken.ai/en/blog/gemini-4-argon-deprecated-carbon-neon-migration/
50. "Gemini 4 Carbon: our next frontier model" — Google (blog.google), 2026-10-28. https://blog.google/innovation-and-ai/models-and-research/gemini-models/introducing-gemini-4-carbon/ ; Data Phoenix https://dataphoenix.info/news/google-gemini-4-carbon-launch
51. "Gemini 4 Carbon rolling out to Gemini app for AI Ultra, Argon remains" — 9to5Google, 2026-11-10. https://9to5google.com/2026/11/10/gemini-app-4-carbon/
52. "Introducing Gemini 4 Hydrogen for Agentic Workflows" — Google (blog.google), 2026-11-12. https://blog.google/innovation-and-ai/models-and-research/gemini-models/introducing-gemini-4-hydrogen/ ; News from Google on X https://x.com/NewsFromGoogle/status/2120943020803801198
53. "Google launches Gemini 4 Hydrogen — a faster, smarter, pricier Flash successor" — VentureBeat, 2026-11-12. https://venturebeat.com/technology/google-launches-gemini-4-hydrogen-a-faster-smarter-pricier-flash-successor
54. "Gemini 4 Hydrogen pricing: $1.50/$7.50" — eesel.ai. https://www.eesel.ai/blog/gemini-4-hydrogen-pricing
55. "Gemini 4 Live" — 9to5Google, 2026-12-02. https://9to5google.com/2026/12/02/gemini-4-live/ ; TestingCatalog https://testingcatalog.com/google-launches-gemini-4-live-and-gemini-4-live-translate ; PPC Land https://ppc.land/googles-gemini-4-live-cuts-spoken-reply-delay-to-0-39-seconds/
56. TestingCatalog on X (Helium teaser), 2026-11-19. https://x.com/testingcatalog/status/2123341568954486799 ; OrcaRouter https://www.orcarouter.ai/blog/gemini-4-helium-leak ; ArtificialWatch https://artificialwatch.com/wire/gemini-4-helix-flash-lite-hydrogen-flash-in-public-code
57. "100 things we announced at Google I/O 2026" — Google, 2026-05. https://blog.google/innovation-and-ai/technology/ai/google-io-2026-all-our-announcements/ ; MarkTechPost https://www.marktechpost.com/2026/05/20/google-introduces-gemini-3-5-flash-at-i-o-2026-a-faster-and-cheaper-model-for-ai-agents-and-coding/
58. "Introducing Gemini 3.7 Flash" — Google (blog.google), 2026-08-13. https://blog.google/innovation-and-ai/models-and-research/gemini-models/introducing-gemini-3-7-flash/ ; Axios https://axios.com/2026/08/13/google-gemini-37-flash ; The Next Web https://thenextweb.com/news/google-gemini-3-7-flash-launch-pro-delay
59. "Google ships its third Gemini Flash model in six weeks" — The New Stack, 2026-09. https://thenewstack.io/google-ships-its-third-gemini-flash-model-in-six-weeks/
60. "A new era of intelligence with Gemini 3" — Google, 2025-11-18. https://blog.google/products-and-platforms/products/gemini/gemini-3/ ; "Gemini 3 Deep Think" https://blog.google/products-and-platforms/products/gemini/gemini-3-deep-think/ ; 9to5Google https://9to5google.com/2025/11/18/gemini-3-launch/
61. "Google launches Gemini 3 Flash, makes it the default model in the Gemini app" — TechCrunch, 2025-12-17. https://techcrunch.com/2025/12/17/google-launches-gemini-3-flash-makes-it-the-default-model-in-the-gemini-app
62. "Gemini 3.1 Pro: A smarter model for your most complex tasks" — Google, 2026-02-19. https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-3-1-pro/ ; The Register https://www.theregister.com/2026/02/19/google_germinates_gemini_31_pro/
63. "Anthropic releases Opus 5.5 with lower prices and Fable-level performance" — TechCrunch, 2026-09-22. https://techcrunch.com/2026/09/22/anthropic-releases-opus-5.5-with-lower-prices-and-fable-level-performance/ ; Anthropic https://anthropic.com/news/claude-opus-5-5
64. "OpenAI launches GPT-6.2 Astra and Sol" — ForkLog, 2026-11-17. https://forklog.com/en/openai-launches-gpt-6-2-astra-and-sol/ ; Techloy https://www.techloy.com/brief/openai-faces-criticism-over-new-gpt-6-2-and-sol-models-s9kjtt/
65. "GPT-6.3 Astra API pricing" — Requesty, 2026-12. https://www.requesty.ai/blog/gpt-6-3-astra-pricing-api ; aipricing.guru https://www.aipricing.guru/news/openai-gpt-6-3-astra-api-pricing/
66. "Everything new in our Google AI subscriptions, fresh from I/O 2026" — Google, 2026-05. https://blog.google/products-and-platforms/products/google-one/google-ai-subscriptions/ ; The Decoder https://the-decoder.com/google-overhauls-its-ai-subscriptions-at-i-o-2026-with-three-tiers-starting-at-10-a-month/

## Independent Verification

*Adversarial fact-check run on 2026-12-17. **Important limitation:** the shared web-search budget ran out after 6 independent queries. Only the most material claims (launch, price, benchmarks, AI Mode rollout, usage metrics, Argon deprecation) were re-checked from fresh searches. All other findings are marked "unverified". That means they were not independently re-checked, not that they are wrong. A follow-up pass should re-check them once the search budget refills.*

### Verdict counts (32 findings)
| Verdict | Count | IDs |
|---|---|---|
| Verified | 4 | REL-01, REL-04, REL-16, REL-17 |
| Partially verified / corrected | 8 | REL-02, REL-03, REL-06, REL-07, REL-14, REL-15, REL-19, REL-30 |
| Unverified (budget exhausted, not re-checked) | 20 | REL-05, 08, 09, 10, 11, 12, 13, 18, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 31, 32 |
| Refuted | 0 | none |
| Reclassify | 0 | none (see quantitative note on cached-input classification) |

### Corrections and qualifications
- **REL-01 (verified):** The blog.google post "Introducing Gemini 4 Neon" exists. Search shows it dated 18 Nov 2026 and bylined by Koray Kavukcuoglu, with en-IN, id-ID, ja-JP and es-419 regional versions [V1]. The Pichai X post and the model-card date were not re-checked.
- **REL-04 (verified, date nuance):** Reports give either 3 Dec (one outlet timestamps it Dec 3, 9:02 pm) or 4 Dec. This is probably a time-zone effect, so the researcher's "one outlet says 5 Dec" understates the spread [V4]. **New nuance:** several outlets report that around the same time Google also opened **Gemini 4 Carbon in AI Mode to AI Pro** subscribers, not only Ultra (FourWeekMBA: "Google Adds Gemini 4 Neon to AI Mode, Opens Carbon to Pro"). The sources disagree on exact timing [V4].
- **REL-03 / REL-30 (partially verified):** The launch surfaces are confirmed by the blog snippet [V1]. However, "Carbon stays Ultra-only" (REL-03) and "Carbon (top tier, AI Ultra)" (REL-30) may be out of date for Search AI Mode, where Carbon reportedly opened to AI Pro in early December [V4]. Also, REL-30's "Argon has been retired into Carbon" holds only for the **Gemini API / AI Studio**. A 4 Dec report says Gemini Enterprise Agent Platform still lists Argon as GA, with retirement no earlier than 13 Oct 2027 [V6].
- **REL-06 (partially verified):** $3/$15 per 1M tokens is well supported by many independent pricing aggregators. Cached input at $0.15 and "no free tier" also appear in several sources. **However, Google's official Vertex pricing page showed only a placeholder row for Neon when it was indexed**, so the price remains secondary-sourced and is not "confirmed" [V2]. **Added details:** some sources say Neon supports only implicit (not explicit) caching, and one source says regional US/EU endpoints carry a **10% premium** over the global endpoint (single source) [V2].
- **REL-07 (partially verified):** At least two sources support "No free API tier for Neon" [V2]. The Hydrogen-only free tier and the Antigravity plan gating were not re-checked.
- **REL-14 (partially verified):** Let's Data Science reports that Google's announcement cites 61 and #3 on the AA index [V3]. **Context the claim omits:** Artificial Analysis ranks Neon *third*, behind **Claude Fable 5.2 (max, 65)** and **GPT-6.2 Astra (max, 62)** [V3]. Google's "beats Opus 5.5 and GPT-6.2 Sol" framing therefore relies on selected comparators, not the overall leaders.
- **REL-15 (partially verified, with corrections):** (a) The launch-day AA score of 61 (xhigh), 1 point above Carbon (high, 60), is confirmed by the AA article [V3]. **However, later AA model pages list Neon xhigh at 62** (high 60, medium 55, low 44), so the headline number has drifted [V3]. (b) **Artificial Analysis independently measures Neon at about $6.44 per index task, about 17% cheaper than Carbon ($7.76), taking about 21 minutes per task** [V3]. That is a third cost-reduction figure, alongside Google's 32% and the Vals-implied 29.6%. (c) The Vals 69.76% and Agent Arena 1,331 / $2.55 figures were not re-checked.
- **REL-16 (verified as disputed):** Silicon Report's "~3x faster at ~60% lower cost than Carbon" wording is confirmed [V1]. With AA's independent ~17% and Google's 32%, there are now **three or more inconsistent cost-vs-Carbon figures**, which strengthens the "disputed" classification.
- **REL-17 (verified as vendor claim):** The 100T tokens in about two weeks, "50% faster than any prior model", Antigravity DAU up more than 60% and AI Ultra subscriptions more than doubled are all reported by multiple outlets citing Pichai [V5]. **Date nuance:** several outlets date Pichai's X post to **5 Dec 2026**, while 9to5Google's URL is dated 4 Dec. **Additional figures:** FourWeekMBA reports "Neon set a Day-1 API record" and "Antigravity tokens +82%". Perplexity's CEO separately reported about 1.11T Neon tokens served on Perplexity [V5]. Coverage notes that Google gave no definition of how tokens are counted and no baselines.
- **REL-19 (partially verified):** The deprecation and routing of Argon API calls to Carbon from 15 Dec are confirmed by multiple secondary sources. The deprecation notice is dated 1 or 2 Dec depending on the source [V6]. **Correction/nuance:** one source says Google does not state whether the gemini-4-argon ID stops accepting requests or is silently served by Carbon. FourWeekMBA counts "63 days after release" (13 Oct to 15 Dec), compared with the researcher's 76 days from announcement. Both are arithmetically right but use different start points. Argon remains GA on Agent Platform [V6].
- **REL-02 (partially verified):** A Fairwind-restricted cyber configuration of Neon with gradual rollout is corroborated by TechGenyz [V1]. The exact model ID `gemini-4-neon-cyber-permissive` was not re-checked.

### Quantitative data checks
- AA Intelligence Index, Neon xhigh = 61: **verified at launch, but now 62 on later AA model pages** [V3].
- Cost per task vs Carbon = -32%: **remains a vendor claim and conflicts with independent measures.** AA gives about -17% ($6.44 vs $7.76) [V3] and Vals implies about -29.6%.
- Cached input $0.15: classified "estimate". It is reported consistently across several independent aggregators, so "corroborated (secondary)" is more accurate, but it is still not confirmed on an official Google page [V2].
- $3/$15 standard price: verified across many secondary sources. The official page was not confirmed [V2].
- 100T tokens, 50% faster, Antigravity DAU +60%: verified as accurately reported vendor claims [V5].
- 49 days (Argon announcement to Neon) and 76 days (Argon announcement to 15 Dec routing): arithmetic checked and correct.
- Not re-checked: Vals 69.76% / $7.36, Agent Arena 1,331 / $2.55, Hydrogen $1.50/$7.50, Argon/Carbon $2/$10 and $4/$20 (the $4/$20 step-up on 1 Dec is consistent with [V6]), GPT-6.3 Astra $8/$40, Alphabet -4% / $199B, Fairwind about 650, 3.7 Flash $0.75, ARC-AGI-2 77.1%, AI Ultra $99.99 / $199.99, Gemini 4 Live 0.39 s.

### Missed findings
- **REL-X01:** Artificial Analysis independently measures Neon's index cost at about $6.44 per task, about 17% below Carbon ($7.76), at about 21 minutes per task (corroborated by AA, an independent benchmark provider) [V3].
- **REL-X02:** Later AA pages show Neon xhigh at 62, with a tiered profile of high 60, medium 55 and low 44. Performance depends strongly on thinking level [V3].
- **REL-X03:** Around the AI Mode Neon rollout in early December, Carbon was reportedly opened to AI Pro subscribers in Search AI Mode. This weakens the "Carbon is Ultra-only" tiering (secondary sources, timing disputed) [V4].
- **REL-X04:** Argon's retirement applies only to the Gemini API / AI Studio. It remains GA on Gemini Enterprise Agent Platform, with retirement no earlier than 13 Oct 2027 (single secondary report) [V6].
- **REL-X05:** Additional usage signals reported from Pichai's post: Neon set a day-1 API record and Antigravity tokens rose 82%. Perplexity's CEO reported about 1.11T Neon tokens served (vendor/partner claims) [V5].
- **REL-X06:** On the Agent Platform, regional US/EU endpoints reportedly cost 10% more than the global endpoint, and Neon supports only implicit caching (single/secondary sources) [V2].

### Verification sources
- [V1] Search: "Introducing Gemini 4 Neon" — blog.google, 2026-11-18. https://blog.google/innovation-and-ai/models-and-research/gemini-models/introducing-gemini-4-neon/ ; Digital Trends https://digitaltrends.com/computing/google-says-gemini-4-neon-can-hang-with-claude-opus-5-5-and-gpt-6-2-sol-for-less ; Silicon Report https://www.siliconreport.com/google-introduces-gemini-4-neon-for-complex-software-workflows ; TechGenyz https://techgenyz.com/?p=351496
- [V2] Neon pricing aggregators, 2026-11/12. https://computingforgeeks.com/gemini-4-neon-pricing-api/ ; https://pricepertoken.com/pricing-page/model/google-gemini-4-neon ; https://www.layer3labs.io/guides/gemini-4-neon-pricing ; https://getdeploying.com/llms/gemini-4-neon ; Google Cloud pricing page https://cloud.google.com/vertex-ai/generative-ai/pricing
- [V3] Artificial Analysis, "Gemini 4 Neon" article, 2026-11-18. https://artificialanalysis.ai/articles/gemini-4-neon-intelligence-gain ; AA model page https://artificialanalysis.ai/models/gemini-4-neon ; OfficeChai https://officechai.com/ai/gemini-4-neon-places-ahead-of-gemini-4-carbon-on-artificial-analysis-intelligence-index-becomes-googles-top-model/ ; Let's Data Science https://letsdatascience.com/news/google-releases-gemini-4-neon-ranking-third-on-artificial-an-a84bb368
- [V4] AI Mode rollout, 2026-12. https://www.androidheadlines.com/2026/12/gemini-4-neon-google-search-ai-mode-subscribers.html ; Search Engine Roundtable https://seroundtable.com/google-ai-mode-gemini-4-neon-42681.html ; FourWeekMBA https://fourweekmba.com/ai-google-adds-gemini-4-neon-to-ai-mode-opens-carbon-to-pro/ ; Magica https://magica.com/news/gemini-4-neon-google-search-hydrogen-default
- [V5] Pichai usage claims, 2026-12-04/05. https://9to5google.com/2026/12/04/gemini-4-neon-pushes-usage-to-all-time-highs-sundar-pichai-says/ ; https://fourweekmba.com/ai-gemini-4-neon-passed-100t-api-tokens-in-two-weeks-pichai/ ; https://www.archyde.com/neon-processes-100t-tokens-antigravity-users-up-60/ ; https://www.siliconreport.com/pichai-says-gemini-usage-hit-all-time-highs-after-gemini-4-neon
- [V6] Argon deprecation, 2026-12. https://fourweekmba.com/ai-google-retires-gemini-4-argon-63-days-after-its-release/ ; https://magica.com/news/google-gemini-4-argon-api-carbon-migration ; https://qcode.cc/en/gemini-4-argon-deprecation-december-15 ; https://aionx.co/gemini-advanced-reviews/gemini-4-argon-deprecation-carbon/
