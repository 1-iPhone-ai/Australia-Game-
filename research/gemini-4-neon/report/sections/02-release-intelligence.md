# 2. Release Intelligence: What Gemini 4 Neon Is

Gemini 4 Neon (`gemini-4-neon`) launched on 18 November 2026 [S0163][S0017] [[confirmed]]. It was the fourth general-purpose Gemini 4 model in seven weeks. This chapter covers what Google shipped, when, on which surfaces and at what price. It also sets out what the market expected beforehand. It ends with a preliminary view on whether Neon is incremental, a frontier breakthrough or a structural turning point.

## 2.1 The Gemini 4 family: a staged, element-named rollout

Google did not release Gemini 4 as one flagship. It rolled the family out in stages, starting with vetted cyber defenders and working outward to paid developers and then consumers. Argon was announced on 30 September for Fairwind cyber defenders and internal teams [S0159][S0594] [[corroborated]]. Neon followed 49 days later [[inference]]. Figure 2 places these releases against OpenAI's and Anthropic's over the same period.

{{fig:fig02_release_timeline|Figure 2. Google shipped four Gemini 4 models between 30 September and 18 November 2026, while OpenAI and Anthropic each released at least two frontier models between September and mid-December; Neon landed one day after GPT-6.2 Astra/Sol and 23 days before GPT-6.3 Astra. Data: canonical release_timeline.csv, confirmed and corroborated events only.}}

**Table 2.1 — Gemini 4 family, dated (status at 17 December 2026)**

| Model | First announced | Broad availability | API ID | API price, in/out ($ per 1M tokens) | Status / role |
|---|---|---|---|---|---|
| Argon | 30 Sep (Fairwind and internal only) [S0159] | 13 Oct: paid API, AI Studio, Gemini app for AI Pro+ [S0639][S0766] | `gemini-4-argon` | $2/$10 intro, then $4/$20 from 1 Dec [S0091][S0700] | Deprecated about 1 Dec. Gemini API calls routed to Carbon from 15 Dec [S0567][S0371] |
| Carbon | 28 Oct (Fairwind defenders only) [S0161][S0343] | 10 Nov: paid API, AI Ultra (app, AI Mode, Antigravity) [S0704][S0015] | `gemini-4-carbon` | $2/$10 intro, then $4/$20 from 1 Dec [S0704][S0676] | Top tier for long-horizon and cyber work |
| Hydrogen | 12 Nov [S0162] | 12 Nov, including **free API tier** [S0162][S0764] | `gemini-4-hydrogen` | $1.50/$7.50 [S0282][S0764] | Flash tier. Default in Search AI Mode |
| **Neon** | **18 Nov** [S0163] | **18 Nov** (see Table 2.2) | `gemini-4-neon` | **$3/$15 list** [S0092][S0383] | Mid-tier "workhorse frontier". Adapted from Carbon |
| Neon cyber-permissive | 18 Nov [S0163][S0275] | Fairwind members "over the coming days" [S0163] | `gemini-4-neon-cyber-permissive` | Not disclosed | Defensive-cyber variant. Delivery to members unverified |
| Live / Live Translate | 2 Dec [S0018] | 2 Dec [S0018][S0679] | `gemini-4-live` | $0.75/$4.50 text; $12 audio out [S0018] | Real-time voice |

The dates and prices in Table 2.1 are [[corroborated]] by the canonical release and pricing datasets. The Hydrogen and Neon launch posts are first-party [[confirmed]]. As of 17 December no Gemini 4 Deep Think or Flash-Lite model had been announced. A "Helium"/"Helix" Flash-Lite slot rests on a teaser interpretation and a code string [S0803][S0532] [[estimate]].

Argon's life was short. It went 63 days from broad availability to API routing (76 days from announcement), but only on the Gemini API and AI Studio [S0371][S0567] [[corroborated]]. One report says Argon stays GA on Gemini Enterprise Agent Platform, with retirement no earlier than 13 October 2027 [S0371][REL-X04] [[estimate]]. **So what:** API customers face forced migration, and Google is consolidating the paid API around Neon and Carbon.

## 2.2 Lineage: Neon is a derivative of Carbon, not a new base model

Neon's model card says it is "adapted from Gemini 4 Carbon". It refers to the Carbon card for architecture, training data and acceptable use [S0635][S0255] [[corroborated]]. The Carbon card says Carbon is based on Argon [S0254] [[corroborated]]. A leak post claimed Neon was built on Hydrogen [S0037]. The model card contradicts it, and we discount it [[inference]].

Google has not said what "adapted" means. It could be distillation, a smaller model or a different serving configuration [S0533] [[inference]]. Some commentators speculate that Argon is a renamed Gemini 3.5 Pro. Google has not addressed this [REL-25] [[inference]]. **So what:** Neon's headline capability comes from the Argon→Carbon line. Neon's own contribution is to package that capability at a lower price and more widely.

## 2.3 Staged rollout by surface

**Table 2.2 — Neon availability by surface**

| Surface | Date | Access | Evidence |
|---|---|---|---|
| Gemini API / AI Studio | 18 Nov | Paid tiers only | [S0163][S0056] [[confirmed]] |
| Gemini for business | 18 Nov | Business plans | [S0163] [[confirmed]] |
| Gemini Enterprise Agent Platform (ex-Vertex) | 18 Nov | Global endpoint and US/EU multi-regions, not single regions | [S0471][S0759] [[corroborated]] |
| Antigravity | 18 Nov | Paid AI Pro, Ultra, Business | [S0163][S0085] [[confirmed]] |
| Gemini app | 18 Nov | AI Pro ($19.99) and Ultra. Reportedly replaced Argon and 3.1 Pro in the Pro picker | [S0017][S0504] [[corroborated]] |
| GitHub Copilot (third party) | 18 Nov | Pro+, Max, Business, Enterprise | [S0150] [[confirmed]] |
| Chrome "Ask Gemini" | about 2 Dec | AI Pro and Ultra | [S0798] [[vendor claim]] |
| Search AI Mode | 4 Dec (reports say 3–5 Dec) | AI Pro and Ultra, opt-in. Hydrogen stays the default | [S0077][S0020][S0600] [[corroborated]] |
| Workspace "Gemini agent" | 9 Dec, phased global | Business plans, no add-on | [S0200][S0218][S0154] [[corroborated]] |

Three points stand out.

- **Neon is paywalled on every consumer surface.** Free and AI Plus users do not get it [S0504] [[corroborated]]. Free-tier scale runs through Hydrogen.
- **The Pro/Ultra tiering is blurring.** Around the AI Mode rollout, Carbon was reportedly opened to AI Pro subscribers in Search AI Mode. The timing is disputed [S0368][S0600] [[disputed]].
- **The "Argon replaced" framing comes from the press.** 9to5Google and Notebookcheck report it. Google's own post reportedly does not say it [S0017][S0504] [[corroborated]].

Within three weeks, Neon reached the API, coding tools, the browser, Search and productivity software. That breadth is distinctive. The chapter on ecosystem effects tests whether it turns into usage.

## 2.4 Specifications

- **Context window:** 1,048,576 tokens, unified across input, thinking and output [S0275][S0276] [[confirmed]].
- **Output:** 65,536 tokens synchronously. Up to about 1M ("long decode") with `background=true` [S0056][S0054] [[confirmed]]. Claims of a flat "1M output" confuse Neon with Argon [REL-08] [[inference]].
- **Thinking levels:** LOW, MEDIUM, HIGH (the default) and XHIGH. MINIMAL is not supported [S0275] [[confirmed]]. Performance depends heavily on the level. AA's December model page (index v5.0.2) scores Neon 62 at xhigh, 60 at high, 55 at medium and 44 at low; the xhigh score was 61 at launch on v5.0.1, a version drift rather than a re-test [S0109][S0102] [[corroborated]].
- **Knowledge cutoff:** March 2026, according to the model card. The Gemini API model page lists none [S0255][S0278] [[corroborated]] (medium confidence).
- **Modalities:** text, image, audio, video and PDF in. Text out only [S0278][S0452] [[corroborated]]. No primary modality table was retrieved.
- **Undisclosed:** paid-tier rate limits and regional consumer availability.

## 2.5 Pricing: $3/$15 is the list price, not a promotion

**Correction to the scouting lead.** An early lead described Neon as "$3/$15 promotional, then $4/$20". The evidence does not support that.

- **Neon's standard price** is $3 per 1M input tokens and $15 per 1M output tokens. Thinking tokens are billed as output, and the rate is flat across the full context [S0092][S0383][S0238] [[corroborated]]. A leaked SKU catalog showed the same price on launch day, before the announcement [S0802] [[estimate]].
- **The introductory-then-higher schedule belongs to Argon and Carbon.** They were $2/$10 until 30 November and $4/$20 from 1 December [S0091][S0766][S0700][S0676] [[corroborated]].
- **The price is not confirmed on an official page.** Google's Vertex pricing page showed only a placeholder row for Neon when indexed. The $3/$15 figure therefore rests on many consistent secondary sources [REL-06] [[corroborated]].
- **Cached input and batch:** cached input is reported at $0.15 per 1M, a 95% discount [S0092][S0229] [[corroborated]]. Batch/Flex is reported at 50% of the standard rate [S0229] [[estimate]]. Single sources add that Neon supports only implicit caching and that US/EU regional endpoints carry a 10% premium [REL-X06] [[estimate]].
- **No free tier.** Neon has no free API tier. Hydrogen is the only Gemini 4 model with one [S0039][S0520][S0162] [[corroborated]].

**The in-family price advantage came from repricing Carbon.** From 18 to 30 November, Neon cost about 50% more per token than Carbon at its $2/$10 introductory price. It became 25% cheaper only when Carbon's introductory pricing ended and it moved to $4/$20 on 1 December [S0676][S0439] [[inference]]. In other words, Neon's per-token advantage came from the scheduled end of Carbon's introductory price, not from any cut to Neon's.

**Table 2.3 — List prices of Neon and comparators ($ per 1M tokens, in/out)**

| Model | Price | Neon's list price vs this model |
|---|---|---|
| Gemini 4 Hydrogen | $1.50/$7.50 [S0764] | 2× |
| GPT-6.2 Sol | $2/$10 [S0706] | +50% |
| Gemini 4 Carbon (from 1 Dec) / Claude Opus 5.5 | $4/$20 [S0700][S0654] | −25% |
| GPT-6.3 Astra (≤272K input) / Claude Fable 5.2 | $8/$40 [S0526][S0541] | −62.5% |

The ratios in Table 2.3 are simple arithmetic on list prices [[inference]]. Cost per task depends on how many tokens a model uses.

**Cost per task.** Google says Neon's cost per task is 32% below Carbon's at the default HIGH level, against an unspecified Carbon price and setting [S0163][S0443] [[vendor claim]]. Google's launch post (last updated 23 Nov) adds that at high, Neon sits on the Pareto frontier of the Vals Index and Agent Arena "with roughly 50% to 80% lower cost per task than top competing frontier models", and that at xhigh it costs "36%+ less per task than competing models at their highest setting". It does not name the competitors [S0163] [[vendor claim]]. Our earlier passes missed this sentence, which the primary-source check on 17 Dec found. AA's index does not show a gap that large against OpenAI: at high, Neon costs $3.74 per AA task against $4.00 for GPT-6.2 Astra (max), the top OpenAI model at launch (about 7% lower), and $6.13 for GPT-6.3 Astra (max); only against Fable 5.2 ($26.54) does AA's gap exceed 50% [S0109][S0809][S0103] [[inference]]. Artificial Analysis measures $6.44 per Intelligence Index task for Neon (xhigh) against $7.76 for Carbon (high, standard pricing), about 17% lower [S0102][S0109] [[corroborated]]. That comparison mixes effort settings: at matched high settings AA's figures put Neon at about $3.74 per task (confirmed on AA's model page, 17 Dec), less than half Carbon's cost at the same score of 60 [S0447][S0109][CMP-06] [[confirmed]]. These use Carbon's $4/$20 standard price (from 1 Dec); at its $2/$10 launch-period price Carbon's AA cost would have been roughly $3.88, below Neon xhigh [[inference]]. Vals data imply about 29.6% lower [S0409] [[estimate]]. So Google's 32%, AA's 17% (xhigh vs high), the Vals-implied ~30% and a ~60% figure reported by Silicon Report disagree on the size of the gap [REL-16] [[disputed]].

## 2.6 Safety framework status

- **Carried-forward determinations.** Under the Frontier Safety Framework, Neon was assessed against Argon. It fell below the Material Capability Change threshold, so no full critical-capability evaluation was run and Argon's determinations were carried forward [S0636][S0564][S0255] [[corroborated]].
- **What those determinations say.** The carried-forward determinations, originally made for Argon, state that it "cannot be ruled out" that the model reaches the cyber-uplift and CBRN/bio-uplift Critical Capability Levels [S0410][S0636] [[corroborated]]. A loss-of-control tracked capability level (stealth and situational awareness) is also reportedly not ruled out, per a model-card mirror [REL-12] [[estimate]].
- **Report publication is unverified.** The launch model card promised the full Neon Safety & Security Report "in the coming days". By 17 December only a third-party mirror carried a document with that title, and no Google-hosted copy could be verified [S0255][S0636] [[disputed]].
- **Cyber access model.** The family's launch model gave vetted Fairwind defenders access to Argon without cyber guardrails [S0594] [[corroborated]]. The Neon cyber-permissive variant extends that approach [S0275] [[confirmed]].

**So what:** the safety process is designed for fast derivative releases. Inherited determinations let Google ship quickly. It also means Neon has not had a full critical-capability evaluation of its own: it was only screened for a material capability change against Argon. That is a governance point that policy readers should note [[inference]].

## 2.7 Pre-release expectations: from a stalled Pro to a compressed cadence

Neon arrived after a damaging 2026 for Google's frontier credibility.

1. **Gemini 3.5 Pro slipped.** At I/O on 19 May, Google showed Gemini 3.5 Pro and promised it for June. Only 3.5 Flash shipped [S0165][S0778] [[corroborated]].
2. **The delay hit the stock.** On 16 July, Bloomberg reported 3.5 Pro was months late because of coding shortfalls. GOOGL closed −4.4% to $354.64 (Reuters: nearly 3%) [S0491][S0125][S0209] [[disputed]]. A loss of about $199B in market value is reported by a single source; it remains unverified and is excluded from the canonical dataset [S0624] [[estimate]].
3. **Leadership changed.** On 5 August, Hassabis became chair of Google DeepMind and Alphabet chief scientist. Koray Kavukcuoglu took day-to-day control as SVP reporting to Pichai. Jeff Dean founded and Oriol Vinyals co-founded Discovery Loop; Sanjay Ghemawat and Quoc Le joined [S0115][S0350][S0012][S0703][S0690] [[corroborated]]. Google did not attribute the change to model delays [S0115] [[corroborated]].
4. **A cancellation was reported but not confirmed.** On 11 August, SemiAnalysis reported that 3.5 Pro had been "silently cancelled". Google's Logan Kilpatrick called the analysis "superficial", and Google said the model remained in testing [S0513][S0782][S0776] [[disputed]]. 3.5 Pro was never released.
5. **Flash releases filled the gap.** Gemini 3.6 Flash shipped on 21 July [S0191], 3.7 Flash on 13 August [S0160][S0116], and 3.8 Flash with the Fairwind Program (more than 650 partners, per the page as last modified 28 Oct) on 2 September [S0166][S0693] [[corroborated]].
6. **Kavukcuoglu signalled an early Gemini 4.** In late September he said Google would release an early post-trained Gemini 4 "as soon as possible", well before the end of 2026 [S0699][S0236] [[corroborated]]. The Argon→Carbon→Hydrogen→Neon sequence matched that plan.
7. **Neon itself was barely rumoured.** A `gemini-4-neon` string appeared in Gemini web code on 16 November [S0801][S0365]. Cloud quota pages and the $3/$15 SKU surfaced on launch morning [S0802] [[corroborated]]. A claim that "Cobalt" was its internal codename is single-source [S0038] [[estimate]].

**Market context, with attribution uncertain.** Expectations were also shaped by the market. GOOGL fell 12.6% on 29 October after Q3 results [S0332] [[corroborated]], so Neon launched into a drawdown. Any post-launch share move cannot be cleanly attributed to Neon [[inference]].

## 2.8 Preliminary classification: incremental, breakthrough or structural?

The evidence points to three distinct judgements, one for each level of analysis.

- **Capability (Neon specifically): incremental.** Neon is adapted from Carbon. At launch it scored 61 on the AA index (v5.0.1), one point above Carbon at 60. It was third, behind Claude Fable 5.2 (65) and GPT-6.2 Astra (62) [S0102][S0510] [[corroborated]]. On ARC-AGI-2, Neon scored 93.8% against Carbon's 94.2% [S0796][S0795] [[confirmed]]. This is near-parity with its parent, not a new frontier.
- **Commercial packaging (Neon specifically): significant.** Neon put near-Carbon capability into the $19.99 AI Pro tier, a $3/$15 API, Search AI Mode, Chrome and the Workspace agent within three weeks. That is a price-tier and distribution event [[inference]].
- **Structural (Gemini 4 family and Alphabet level): plausible but unproven.** The bigger change is at the family level. Google went from a missed 3.5 Pro to holding AA #1 briefly with Carbon (59, 28 October) [S0101] [[confirmed]], and it compressed its release cadence. Whether that becomes a lasting structural advantage depends on adoption and economics that later chapters test. OpenAI's GPT-6.3 Astra (11 December, AA 64 at its max setting) already outscores Neon's 62 (xhigh) on the AA index, although at xhigh both round to 62 (62.17 vs 61.55 unrounded) [S0103][S0106] [[confirmed]].

**Report verdict.** Neon did not by itself fundamentally strengthen Google's AI position. It is an incremental capability release (Carbon-level, #3 on AA at launch, #3–4 by mid-December) and a meaningful pricing and distribution release. The structural strengthening belongs to the Gemini 4 family (Argon/Carbon) and Alphabet-level assets that predate it; conversion into sustainable economic advantage is unproven, with Q4 2026 results the first test. Confidence: medium [[inference]].

### Key takeaways

- Neon (18 November 2026) was the fourth Gemini 4 model in 49 days. It is a Carbon derivative positioned between Hydrogen and Carbon, and it had no full critical-capability safety evaluation of its own: Argon's determinations were carried forward.
- Its $3/$15 price is the list price, not a promotion. Neon became 25% cheaper than Carbon per token only after Argon and Carbon moved from their introductory $2/$10 to $4/$20 on 1 December, as scheduled.
- Distribution is the distinctive feature. Within three weeks Neon reached the API, Agent Platform, Antigravity, the Gemini app, GitHub Copilot, Chrome, Search AI Mode and the Workspace agent, all behind a paywall.
- Google's claims of 32% lower cost per task than Carbon, and of roughly 50–80% below unnamed top competitors, are vendor claims. Artificial Analysis measures about 17% (Neon xhigh vs Carbon high); at matched high settings AA's figures imply less than half Carbon's cost ($3.74, confirmed on AA's live page). Both use Carbon's $4/$20 standard price; at its $2/$10 launch-period price Carbon would have cost roughly $3.88 per AA task, below Neon xhigh. The size of the gap is disputed.
- Pre-release expectations were low after the 3.5 Pro slip, the July share drop and the August leadership change. The staged Gemini 4 rollout was Google's execution answer.
- Verdict, at medium confidence: Neon did not by itself fundamentally strengthen Google's AI position. It is incremental in capability and meaningful in pricing and distribution; the structural strengthening belongs to the Gemini 4 family and pre-existing Alphabet assets, and its conversion into economic advantage is unproven until Q4 2026 results.

### Evidence limitations

- Key primary pages (blog.google, AI Studio docs, DeepMind model cards, the Vertex pricing page) were seen only through search snippets or mirrors. Twenty of the 32 release findings were not independently re-checked in the first verification pass once the budget ran out; the remediation dossiers later re-checked only some of them (leadership, the 3.5 Pro reports, benchmarks).
- The $3/$15 price is not confirmed on an official Google pricing page. Cached-input, batch, regional-premium and rate-limit details are secondary or single-source.
- The publication of the Neon Safety & Security Report on a Google-hosted page, and delivery of the cyber-permissive variant to Fairwind members, are both unverified.
- The meaning of "adapted from Carbon" is undisclosed. The knowledge cutoff and modality list rely on the model card and secondary aggregators.
- Rollout dates for Search AI Mode (3–5 December) and Chrome (about 2 December) vary by source. Carbon's reported opening to AI Pro in AI Mode is disputed.
