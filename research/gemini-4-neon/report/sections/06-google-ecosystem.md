# 6. The Google Ecosystem: Distribution, Integration and the Search Dilemma

This chapter asks two questions. First, where does Gemini 4 Neon actually run inside Google's ecosystem, and which integrations are specific to Neon rather than to the Gemini 4 family or to Alphabet generally? Second, does Gemini strengthen Google's ecosystem while also weakening the economics of Search, its largest profit pool? The short answer is **yes to both, but through different models and on different timescales**. Neon is a paywalled product for subscribers and developers. The free, billion-user AI surfaces that put pressure on Search ad yield are not served by Neon: free AI Mode and the Gemini app's Auto mode default to Gemini 4 Hydrogen, and no source links Neon to AI Overviews. The only hard evidence of cannibalisation, from Alphabet's Q3 2026 results, comes from before Neon launched.

## 6.1 Where Neon runs: a four-week distribution sweep

Google moved Neon onto almost every paid surface within about four weeks of the 18 November launch. Few competitors can move a model onto so many first-party surfaces this quickly; Microsoft (Windows, Microsoft 365, GitHub, the very Copilot channel Neon used) and OpenAI (ChatGPT, ~1.2B claimed WAU) have comparable or larger reach in their own channels [[inference]].

The scale of the underlying platforms is not re-measured here. 2026 installed-base figures for Android, Chrome and Workspace were not verified; the figures in the evidence base (for example Android 3B+ devices and Workspace 3B+ users) are background knowledge, not re-verified [STR-11] [[estimate]]. The channels remain intact because the final judgment in *US v. Google* ordered no divestiture of Chrome and no contingent divestiture of Android [S0348][S0777] [[corroborated]].

| Surface | Date | Who gets Neon | Neon-specific? | Evidence |
|---|---|---|---|---|
| Gemini API, AI Studio, Android Studio | 18 Nov | Paid API tier; no free tier | Yes | [S0163][S0017] [[confirmed]] |
| Gemini app | 18 Nov | AI Pro and Ultra; replaces Argon in the picker | Yes | [S0017][S0070][S0553] [[corroborated]] |
| Antigravity IDE/CLI, incl. "Orchestrator (Neon)" | 18 Nov | AI Pro, Ultra, Gemini Enterprise; not Free or Plus | Yes | [S0085][S0273][S0086] [[confirmed]] |
| GitHub Copilot | 18 Nov | Pro+, Max, Business, Enterprise | Yes (partner) | [S0150] [[confirmed]] |
| Gemini Enterprise Agent Platform (ex-Vertex AI) | 18 Nov | Enterprise; EU multi-region limited to verified customers | Yes | [S0275][S0414] [[corroborated]] |
| Chrome "Ask Gemini" | ~2 Dec | AI Pro and Ultra | Yes | [S0798][S0197] [[vendor claim]] |
| Search AI Mode | ~4 Dec | Opt-in for AI Pro and Ultra; default stays Hydrogen | Yes, paid minority only | [S0077][S0020][S0058] [[corroborated]] |
| Workspace Gemini agent and "minis" | 9 Dec | Business and enterprise; admins can add Anthropic and OpenAI models | Partly: reportedly runs on Neon, but sold as a multi-model platform | [S0154][S0779][S0214][S0200][S0218] [[corroborated]] |
| Gemini 4 Live / Live Translate | 2 Dec | App, Search Live, Meet | No (separate audio model) | [S0067][S0075] [[corroborated]] |
| Android/Pixel "Gemini Intelligence" | May / 10 Nov | Recent Pixel and Galaxy flagships | No Neon link found | [S0172][S0073] [[corroborated]] |
| YouTube, Jules, standalone Gemini CLI | — | — | No evidence found | [ECO-32] |

*Table 6.1. Neon integration map, 18 November to 17 December 2026. The "Neon-specific?" column is our assessment [[inference]].*

{{fig:fig06_google_ai_ecosystem|Figure 6. Neon sits in the model layer of a fully owned stack (silicon, infrastructure, cloud, models, surfaces, monetisation), but the free billion-user surfaces in that stack are not served by Neon (free AI Mode and the app default to Hydrogen). Analyst schematic; figures from the canonical dataset, and vendor usage figures are unaudited.}}

Three distinctions matter for attribution.

**Neon-specific.** The model-picker change in the Gemini app, the Chrome and AI Mode opt-ins, Antigravity's "Orchestrator (Neon)" variant (Neon plans, Hydrogen executes; Google also describes a Carbon-plus-Hydrogen Orchestrator, so the mode itself is not Neon-exclusive [S0812]) and the API listing all belong to Neon [S0163][S0273] [[confirmed]]. So do the usage claims Pichai posted on 4–5 December: 100T cumulative API tokens in about two weeks, "50% faster" than any earlier Google model to reach that mark [S0019][S0363] [[vendor claim]]. Perplexity's CEO separately and reportedly claimed 1.11T Neon tokens served in two weeks, which would show Neon distributed through rival front-ends as well as Google's own; the figure is excluded from the canonical dataset because no primary source was captured [S0710] [[vendor claim]].

**Gemini 4 family.** "AI Ultra subscriptions more than doubled since Gemini 4 launched" and Antigravity daily active users "up over 60%" cover the Gemini 4 family, not Neon alone, with no base figures. "Since Gemini 4 launched" is ambiguous: it could mean Argon on 30 September or the November family launch [S0512][S0019] [[vendor claim]]. Carbon reached the app first for Ultra on 10 November, and Hydrogen became the free default on 12 November [S0015][S0016] [[corroborated]]. Carbon also reportedly opened to AI Pro in AI Mode at about the time Neon arrived there, so Neon was not the only Pro-tier upgrade in Search [S0368] [[disputed]]. Another outlet still describes Carbon as Ultra-only [S0149].

**Neon inside a multi-model platform.** Google Cloud's 9 December blog post and Constellation Research coverage report that the Workspace Gemini agent runs on Neon; the independent checker could not re-verify this [S0200][S0218] [[corroborated]]. But the agent is sold as a platform: admins can plug in Anthropic and OpenAI models alongside Gemini [S0214][S0791] [[corroborated]]. Google is therefore selling Workspace distribution and agent tooling, not only its model. That weakens any claim that Neon's quality alone wins enterprise accounts [[inference]].

**Friction.** Forum threads show Neon, and sometimes every Gemini 4 model, listed as "Unavailable" in Antigravity for some AI Pro users on Jio-bundled and student plans [S0274][S0269] [[corroborated]]. Telco and student bundles, which Google uses to drive subscriber growth, do not automatically include full Neon access [[inference]].

## 6.2 Subscription tiers: Neon as the upsell

| Tier (US) | Price | Neon access | Notes |
|---|---|---|---|
| Free | $0 | No; Hydrogen via Auto | Default for the 1B+ app base [S0016] |
| AI Plus | $4.99 or $7.99/mo | No | [[disputed]]: price reportedly cut from $7.99 in June 2026 [S0011][S0266] |
| AI Pro | $19.99/mo or $199.99/yr | App, AI Mode, Chrome, Antigravity | [S0149][S0599][S0681] [[corroborated]] |
| AI Ultra "5x" | $99.99/mo | Yes, plus Carbon | Includes YouTube Premium [S0599][S0175] [[corroborated]] |
| AI Ultra "20x" | $199.99/mo | Yes, plus Carbon | Replaced ~$249.99 top tier at I/O 2026 [S0681][S0440] [[corroborated]] |

*Table 6.2. Google AI consumer plans and Neon entitlement, December 2026. One source quotes Ultra at $100/$200 [S0266].*

The tiers are clear, but the subscriber counts are not disclosed. The last Alphabet-wide figure was **350M paid subscriptions in Q1 2026**, with growth driven by YouTube and Google One. No AI Pro, Ultra or Google One count has been published [S0652][S0151] [[confirmed]]. In Q3, "Subscriptions, platforms and devices" revenue was $14.29B (+11%), helped by "strong demand for AI plans in Google One". AI-plan revenue is not broken out [S0014][S0372] [[corroborated]].

**So what: the asymmetry of scale.** On an annualised basis, Q3 Search & other revenue of $63.35B is about $253B a year [S0586] [[inference]]. Every 10M net new AI Pro subscribers brings in roughly $2.0–2.4B a year, depending on the annual or monthly price. That is under 1% of the Search run-rate. A 1M increase in Ultra "5x" subscribers adds about $1.2B [[inference]]. For subscriptions to offset even a one-point slowdown in Search growth (about $0.6B a quarter, or $2.5B a year), Google would need roughly 10–13M net new Pro-equivalent subscribers a year that it would not otherwise have gained [[inference]]. That is achievable, but Google has disclosed no data that would show it happening.

## 6.3 Apple–Siri: Gemini-family revenue, not Neon distribution

Apple and Google announced on 12 January 2026 that Apple's next-generation Foundation Models would be "based on" Gemini models and cloud technology under a multi-year deal [S0456][S0718][S0022] [[corroborated]]. Bloomberg reported Apple pays about $1B a year, and the FT reported the deal is structured as a cloud contract rather than a licence. Neither company has confirmed these terms [S0456][S0718] [[estimate]].

The new Siri shipped with iOS 27 on 14 September 2026 [S0299] [[corroborated]]. Reviews describe Apple models "refined using outputs from" Gemini, running on device and on Apple's Private Cloud Compute. Apple's announcement credited its own models without naming Google [S0071][S0732][S0460] [[corroborated]]. Reviewers say the new Siri still trails Gemini, and it is English-only and unavailable in the EU at launch [S0460][S0071] [[corroborated]]. Reports that Siri "Extensions" would let users call Gemini or Claude are unconfirmed: Bloomberg reported the plan, but Tom's Guide said it was missing from iOS 27 as shown at WWDC [S0457][S0729] [[disputed]].

**No evidence links Neon to Siri.** For Google this is a Gemini-family and Cloud revenue item, worth roughly 0.4% of Search's annualised revenue if the $1B figure is right. It is not a consumer distribution channel, because Google's brand does not appear [[inference]].

The bigger distribution question is legal. The final judgment in *US v. Google* (about 5 December 2025) bans exclusive or conditioned placement deals for Search, Chrome, Assistant **and the Gemini app**, but still allows non-exclusive default payments [S0777][S0348][S0076] [[corroborated]]. DOJ and the states have cross-appealed to end those payments [S0221][S0582] [[corroborated]]. A D.C. Circuit ruling is unlikely before 2027 [RB-08] [[forecast]].

## 6.4 The Search dilemma

### What Q3 2026 showed (before Neon)

| Quarter | Search & other ($B) | YoY growth | Paid clicks YoY | CPC YoY |
|---|---|---|---|---|
| Q4 2025 | 63.07 | +16.7% | n/a | n/a |
| Q1 2026 | 60.40 | +19.1% | +13% | n/a |
| Q2 2026 | 63.27 | +16.8% | +13% | n/a |
| Q3 2026 | 63.35 | +11.9% (reported 12%) | +8% | +4% |

*Table 6.3. Google Search & other revenue from canonical alphabet_quarterly.csv; growth computed against the same quarter a year earlier [S0010][S0184][S0028][S0586][S0587]. Paid-click and CPC figures from call coverage [S0189][S0581] [[corroborated]].*

Search & other revenue was **$63.35B, up 12%**, down from 17% in Q2. It rose just $79M from the previous quarter, against a consensus estimate of about $64.9B [S0586][S0547][S0769] [[corroborated]]. Management ranked the causes as foreign exchange first, then vertical-specific dynamics, then "strong growth in low-monetization AI Mode". In management's words, "the strong growth in AI Mode queries had an impact because of the lower monetization we were seeing in AI Mode" [S0581][S0189][S0470] [[corroborated]]. Sources disagree on whether the CBO or the CFO said this [S0189]. It is the first explicit admission that AI Mode monetises worse than classic Search.

The arithmetic is consistent. Paid clicks of +8% and CPC of +4% compound to about +12.3%, which matches reported growth. The slowdown came from click **volume**, not pricing [[inference]]. Had Search held Q2's 17% growth, Q3 revenue would have been about $66.2B, roughly $2.9B higher. Because management put FX and verticals ahead of AI Mode, only part of that $2.9B can be attributed to AI Mode, and Alphabet does not say how much [[inference]].

The other side of the ledger is vendor-reported. Query growth was the highest in five years. AI Mode queries are about three times longer than traditional searches, and about one in five uses voice, images or documents. Ads are scaling in AI Overviews and AI Mode, including multi-turn ads in the US and AI Mode ads in 10 more countries [S0340][S0153] [[vendor claim]]. Alphabet does not disclose AI Mode revenue, revenue per query, ad load or CPC [S0189]. AI Overviews had more than 2.5B monthly users and AI Mode more than 1B by May 2026 [S0645][S0152] [[vendor claim]].

### What independent click studies show

| Study | Measure | Finding | Caveat |
|---|---|---|---|
| Ahrefs (Feb 2026) | Position-1 CTR, AIO vs non-AIO keywords | ~58% lower | Non-AIO CTR also fell from 0.076 to 0.039 over two years; perhaps half the decline is secular [S0701][S0771] |
| Pew Research | Clicks on traditional results | 8% with AIO vs 15% without | 2025 study [S0701][S0279] |
| Driven Metrics meta-analysis | 8 studies | Median −43.3% (~40%) | SEO-vendor studies [S0279] |
| Seer Interactive | Organic CTR on AIO queries | 1.3% (Dec 2025) → 2.4% (Feb 2026) | Correlation only [S0279] |
| Academic study | External CTR in AI Mode | −18.8 pp; removing AI features +8.8 pp | Single study [S0677] |

*Table 6.4. Third-party estimates of AI-search click suppression [[estimate]]. Magnitudes differ by method; direction is consistent.*

The studies agree on direction: AI answers reduce outbound clicks, and AI Mode appears more click-suppressive than AI Overviews [S0677] [[estimate]]. They disagree on magnitude, from about 40% to 58% for AI Overviews [[disputed]]. Publisher data points the same way. Chartbeat data show Google referrals down about 60% for small publishers and about 22% for large ones. Digital Content Next members mostly report losses of 1–25%, with some above 75% [S0771][S0701] [[estimate]]. Google has published no first-party AI Mode click-through data.

### Publisher and regulatory pushback

- The European Commission opened an antitrust probe on 9 December 2025 into Google's use of publisher and YouTube content for AI Overviews and AI Mode [S0647] [[corroborated]].
- The European Publishers Council filed an Article 102 complaint on 10 February 2026. Google called the claims "inaccurate" [S0722][S0570] [[corroborated]].
- On 23 July 2026 the Commission fined Google €890M under the DMA, of which €460M was for Search self-preferencing [S0265][S0307] [[confirmed]]. An advocacy group (the Initiative for Neutral Search) argues the ban must extend to AI Overviews and AI Mode. That is an advocacy position, not a Commission finding [S0665] [[estimate]].
- Antitrust suits cite the 58% click-decline figure. Google has added "Further Exploration" links and subscription labels to AI Overviews [S0701][S0061] [[corroborated]].

### Beyond Search: YouTube

YouTube ads revenue was $11.21B in Q3 2026, up about 9% from $10.26B a year earlier, after about +11% in Q1 and +13% in Q2 [S0586] [[confirmed]]. Q3 came in below an expected ~$11.4B [S0747] [[estimate]]. No source links that slowdown to AI. On the subscription side, YouTube Music and Premium passed 150M subscribers including trials in Q3 [S0372] [[vendor claim]], and both AI Ultra tiers bundle YouTube Premium [S0599][S0175] [[corroborated]]. YouTube is also a regulatory exposure: the EC probe opened in December 2025 covers Google's use of YouTube content for AI Overviews and AI Mode [S0647] [[corroborated]]. No evidence of Neon in YouTube features was found, but the planned searches were not completed, so this is a gap rather than a finding [ECO-32] [[inference]]. **So what:** YouTube matters to the AI story through ad revenue at risk, subscription bundling and training-content regulation, not yet as a Neon distribution channel.

## 6.5 Strengthening the ecosystem while threatening Search?

Both effects are real, but they sit in different places.

**Ecosystem strengthening (Neon contributes directly).** Neon reached the app, Chrome, AI Mode, Antigravity, Agent Platform, the Workspace agent and GitHub Copilot within four weeks; Perplexity use rests on an unverified partner claim. It gives AI Pro a clear reason to exist, and on Google's own figures it set API usage records [S0019][S0150] [[vendor claim]]. Distribution, a fully owned stack and a $3/$15 per 1M-token price below Carbon's $4/$20 from 1 December are the levers [S0092][S0700] [[corroborated]]. That price gap was created by raising Carbon's price from its $2/$10 introductory rate, not by cutting Neon's; from 18 to 30 November Neon cost more per token than Carbon [S0700] [[inference]].

**Search threat (Neon contributes little).** The click-suppressing surfaces are AI Overviews and free AI Mode. Free AI Mode runs on Hydrogen by default [S0077] [[corroborated]], and no source links Neon to AI Overviews [[inference]]. Neon in AI Mode is limited to opted-in Pro and Ultra users, so its direct effect on Q4 2026 ad yield is probably small in either direction [[inference]]. Neon's job in Search is to sell subscriptions, not to monetise ads.

**Net assessment.** The ecosystem gains run through subscriptions, Cloud and the API. None is yet disclosed at a scale that offsets Search, where each point of growth is worth about $2.5B a year. Google is trading high-margin click revenue for engagement, longer queries and subscription optionality, and is betting that AI Mode ad yield will converge with classic Search. We hold this view with **medium confidence**. The direction is clear. The magnitude depends on undisclosed AI Mode ad metrics. The first post-Neon test is Q4 2026 results, expected around 3 February 2027 [S0748] [[forecast]].

### Key takeaways

- Neon was distributed to almost every **paid** Google surface (app, Chrome, AI Mode, Antigravity, Agent Platform) and to partners (GitHub Copilot [confirmed]; Perplexity, per an unverified partner claim) within four weeks. That breadth reflects Google's pre-existing distribution, which Neon used quickly; Microsoft and OpenAI have comparable reach in their own channels. **Confidence: high** on the rollout facts.
- The 1B+ free users of the app, AI Overviews and AI Mode are not served by Neon; free AI Mode and the app default to Hydrogen. Neon is a subscription, developer and enterprise product. The Workspace agent reportedly runs on Neon but is sold as a multi-model platform, and the Gemini 4 Live, Android and Siri items are family-level or unrelated. **Confidence: high.**
- Q3 2026 Search growth slowed to 12% from 17% (paid clicks +8%, CPC +4%), and management named "low-monetization AI Mode" as one cause. That result predates Neon, and AI Mode's share of the slowdown is undisclosed. **Confidence: high** on the facts, **low** on attribution.
- Third-party studies, mostly by SEO vendors, consistently show AI answers cut outbound clicks by roughly 40–58% for AI Overviews, with AI Mode probably worse. Regulatory exposure in the EU is concentrated on these surfaces. **Confidence: medium.**
- At disclosed prices, subscription gains would need tens of millions of new AI Pro-equivalents a year to offset a few points of Search deceleration. Gemini strengthens the ecosystem faster than it can yet repair Search economics. **Confidence: medium.**

### Evidence limitations

- No AI Pro, Ultra or Google One subscriber counts, no AI Mode revenue-per-query, ad-load or CPC figures, and no Neon share of API revenue have been disclosed. Our offset arithmetic is illustrative.
- No reported financial period includes Neon. All Search and subscription data are pre-launch.
- Most ecosystem findings (22 of 33 in dossier 05) could not be independently re-verified because the search budget ran out. Several integration details rest on secondary or aggregator sources, including Carbon's tier in AI Mode. The Neon link to the Workspace agent rests on a Google Cloud blog post and one analyst write-up that the checker could not re-read.
- Click studies use different measures (position-1 CTR, all-organic CTR, publisher sessions), are mostly run by SEO vendors, and do not establish causality.
- The Apple deal's value, duration and infrastructure, and whether Siri Extensions shipped, remain unconfirmed. Searches for Neon in YouTube and Jules were never run.
