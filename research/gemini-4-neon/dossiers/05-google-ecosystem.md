# Workstream 05: Google Ecosystem Integration of Gemini 4 Neon

Research project: "Gemini 4 Neon: Google's AI Leadership & Strategic Impact"
Information cutoff: 2026-12-17. Finding prefix: ECO-.
Method: 20 web searches attempted (18 returned results; the last 2 hit the session's shared search budget). Direct page fetches were not attempted because of the proxy. Everything below comes from search-result summaries of the cited pages. Where a primary document's exact wording could not be read, the finding is labeled that way.

---

## Summary

Google has spread Gemini 4 Neon across its **paid** surfaces quickly. Within roughly four weeks of the 18 November 2026 launch [1][2], Neon reached:
- the Gemini app for paying subscribers, where it replaced Argon in the model picker [2][3][40];
- Google AI Studio and the Gemini API [1];
- Google Antigravity (IDE and CLI) [5][6][7];
- "Gemini for business" and Gemini Enterprise [1][7][37];
- Chrome's "Ask Gemini" button for AI Pro and Ultra users, around 2 December [15][16];
- Search AI Mode, as an opt-in model choice for AI Pro and Ultra subscribers worldwide, around 4 December [12][13][14].

The free mass-market default is still **Gemini 4 Hydrogen**, both in AI Mode and in the Gemini app's Auto mode [11][12][13]. Neon is therefore mainly a tool to upsell paying subscribers and to win developer and enterprise API volume. It is not yet what the billions of free Search and Gemini users get.

The clearest Neon-specific traction signal is Sundar Pichai's 5 December claim that Neon passed **100 trillion cumulative API tokens about two weeks after launch**, "50% faster" than any earlier Google model. Pichai also said **AI Ultra paid subscriptions had more than doubled since Gemini 4 launched** and Antigravity DAUs were up 60%+ [33a-33e]. These are unaudited vendor claims, and the Ultra and Antigravity figures describe the whole Gemini 4 family, not Neon alone.

Most ecosystem developments in this window are **not** Neon-specific:
- the Workspace and enterprise "Gemini agent" with "minis" (9 December), which runs on the Gemini 4 family and also lets admins pick Anthropic and OpenAI models [17][18][19];
- Gemini 4 Live and Live Translate (2 December) [34a-34c];
- Gemini Intelligence on Android and Pixel [35a][35b];
- the Apple-Siri deal, under which Apple's models are reportedly *refined with* Gemini outputs and run on Apple infrastructure [32a-32c].

On economics, Alphabet's Q3 2026 results (28 October) came **before Neon**. They show strong AI demand: Cloud revenue +103% to $30.7B, a $560.8B backlog, and the Gemini app at 1B+ MAU [22][23][24][30]. They also show the first explicit admission that **AI Mode monetizes worse than classic Search**. Search & other grew 12% (down from 17% in Q2), and paid clicks slowed to +8% [27][28][29]. Third-party click studies point the same way: AI Overviews and AI Mode reduce organic click-through, with estimates ranging from about 40% to 58% lower position-1 CTR, and Pew measured 8% vs 15% [36a-36e].

Overall: Neon makes Google's paid tiers and developer offer better, but there is no evidence yet that it has changed Alphabet's revenue mix. The structural tension between AI answers and click-based ads is still unresolved. The first post-Neon financial data will be Q4 2026 results, expected in late January or early February 2027.

---

## Key Findings

**ECO-01 — Neon launch surfaces (confirmed).** Google's launch post says Neon began rolling out on 18 Nov 2026 to:
- the Gemini API in Google AI Studio;
- Gemini for business;
- paid Google AI Pro and Ultra subscribers in Google Antigravity;
- Pro and Ultra subscribers in the Gemini app.

Google positions Neon as adapted from Gemini 4 Carbon and sitting between Hydrogen (fast, everyday work) and Carbon (hardest, long-horizon work) [1][2][3][38][39].

**ECO-02 — Neon replaced Argon in the Gemini app picker (corroborated).** Several secondary sources citing 9to5Google and Google's help page agree on three points [2][3][40][41]:
- Neon took Argon's slot in the app's model picker for paid users.
- Gemini 3.1 Pro is being retired.
- The app now shows Hydrogen, Neon and Carbon. One source gives the labels "Everyday help (4 Hydrogen)", "Deeper analysis (4 Neon)" and "Code & complex work (4 Carbon)".

Free and AI Plus users do not get Neon. Free users get Hydrogen through Auto [11][40]. The exact picker wording was not checked against a primary Google page.

**ECO-03 — The Gemini 4 app rollout was staged over about a week (corroborated).**
- Carbon reached the Gemini app on 10 Nov 2026, first for AI Ultra, with Argon kept for Pro and up at that point [10].
- Hydrogen was announced on 12 Nov, replacing "Flash" branding, and serves free users via Auto [11].
- Neon followed on 18 Nov [2].

So Neon is one part of a family launch. Ecosystem effects in November and December should not be credited to Neon alone.

**ECO-04 — Neon came to Search AI Mode as an opt-in for paid tiers (corroborated).** Around 4 Dec 2026, Google began a global rollout of Neon as a selectable model in AI Mode's model menu for AI Pro and Ultra subscribers [12][13][14][16]. Search VP Robby Stein pitched it as "fast help on your tougher, multi-step [questions]" [13]. AI Mode still **defaults to Gemini 4 Hydrogen**, and free users cannot select Neon [12][13][14]. Neon is reportedly the first Gemini 4 model above Hydrogen that AI Pro users can use in Search [13].

**ECO-05 — Carbon's tier placement in Search is unclear (disputed).** One outlet says Carbon in AI Mode was Ultra-only. Another says Google's plans page lists Carbon for both Pro and Ultra [13]. A comparison site says "Carbon Is Ultra-Only" for the consumer plans [31a]. This could not be resolved without the primary plans page.

**ECO-06 — Chrome integration (vendor_claim, Google's official Chrome X account).** Around 2 Dec 2026, Google Chrome posted that "Google AI Pro and Ultra subscribers can give [the latest Neon model] a spin by clicking the Ask Gemini button in their browsers" [15][16]. No data on usage or agentic-browsing performance specific to Neon in Chrome was found.

**ECO-07 — Antigravity integration, including an "Orchestrator (Neon)" mode (confirmed via official forum, blog and docs).**
- Google's AI Developers Forum announced "Gemini 4 Neon and Orchestrator (Neon)" in Antigravity, including the Antigravity CLI and IDE extensions [6].
- Antigravity has its own launch post for Neon [5].
- The model docs list Neon as a CLI option (for example `--model gemini-4-neon-xhigh`). They also state that Neon is unavailable on the Free and Plus plans and limited to AI Ultra, AI Pro (paid plans, or trials on eligible premium devices) and Gemini Enterprise [7].

**ECO-08 — Early friction with Antigravity entitlements (corroborated as user reports, not systemic).** Several forum threads report Neon, and in some cases all Gemini 4 models, showing as "Unavailable" in Antigravity for some AI Pro users. This includes Jio-bundled and student Pro plans. A paid Gemini API key in the Antigravity CLI was one workaround [8a][8b][9]. This suggests distribution partnerships such as telco bundles and student plans do not automatically come with full Neon access.

**ECO-09 — Argon is being phased out of developer surfaces (corroborated, details disputed).**
- One source says Argon support in Antigravity ends on 30 Nov 2026 and AI Pro now supports Carbon and Neon [9].
- Another says Argon API calls move to Carbon from 15 Dec [40][41].

The exact Argon API deprecation date was not confirmed from a Google primary source.

**ECO-10 — Google Cloud / Agent Platform availability (corroborated, with conflicting older reports).**
- Vertex AI was renamed the **Gemini Enterprise Agent Platform** at Cloud Next in April 2026 [37a][37c].
- A model guide lists `gemini-4-neon` (18 Nov 2026) on the Agent Platform, with EU multi-region availability limited to verified enterprise customers [37b].
- Google's launch post lists "Gemini for business" as a launch surface [1].

An older developer post (about two months old) said Gemini 4 was then still in limited release and not on Agent Platform. That fits Argon's limited "Fairwind" release on 30 Sep and broader availability later [37a]. Neon's GA status on Agent Platform comes from secondary sources only.

**ECO-11 — Workspace and enterprise: the Gemini agent and "minis" (confirmed; Gemini 4 family, not Neon-specific).**
- On 9 Dec 2026, Sundar Pichai announced global expansion of the "Gemini agent" across Google Workspace and enterprise tools [17][18][19][20][21].
- The launch includes "minis": customizable coworker agents. Personal minis use the user's identity. Team minis get their own Workspace account and email address.
- Minis are in preview and roll out over "days and weeks". Creating team minis is off by default for enterprises.
- The Gemini agent is also reaching Gmail's AI Inbox for one-click multi-step tasks [17][19].

Reports differ on whether team minis or personal minis come first [19]. Secondary coverage, including the Google search-result summary, ties the agent to Gemini 4 Neon. That link was not confirmed word-for-word from the primary post.

**ECO-12 — Enterprise model choice includes rivals (corroborated).** Admins can add third-party models, including Anthropic's and OpenAI's, alongside the Gemini 4 family in the Gemini agent [19][20]. This is a strategic signal. Google is selling its *agent platform and Workspace distribution* as the product, not only its model. That weakens any claim that Neon's quality alone drives enterprise wins (inference).

**ECO-13 — Business plan packaging (estimate / secondary).** One blog says new self-service Business Standard and Business Plus customers get the Gemini agent inside Workspace apps plus the standalone web and mobile agent [19]. Pricing for minis was not found.

**ECO-14 — Consumer subscription tiers and US prices (corroborated, some figures disputed).**
- AI Plus: $4.99/mo in most sources; some list $7.99 [31b][31c].
- AI Pro: $19.99/mo, or $199.99/yr on the official plans page as of 18 Nov 2026 [31a][31b].
- AI Ultra has two tiers: "5x" at $99.99/mo and "20x" at $199.99/mo. Both include individual YouTube Premium. They replaced the earlier $249.99 top tier after a 2026 restructure [31a][31b][31c].
- Neon is available from AI Pro upward. It is not in Free or Plus [7][40].

Note: one secondary source quotes $100 and $200 instead of $99.99 and $199.99 [31c].

**ECO-15 — Post-Neon traction claim: 100T API tokens in about two weeks (vendor_claim).** Pichai's 5 Dec 2026 X post, reported by several outlets, said Neon passed 100 trillion cumulative API tokens about two weeks after launch. He called this "50% faster" than any previous Google model [33a][33b][33c][33d]. Google did not publish its measurement method. The roughly 5.9T tokens/day figure seen in coverage is an outlet's own arithmetic, not a Google number [33b].

**ECO-16 — AI Ultra subscriptions "more than doubled since Gemini 4 launched" (vendor_claim; family-level, not Neon-specific).** Same Pichai post [33b][33e]. No base number was given. "Since Gemini 4 launched" is ambiguous: it could mean Argon on 30 Sep or the November family launch. It cannot be credited to Neon specifically, because Carbon was initially Ultra-only in the app [10].

**ECO-17 — Antigravity growth (vendor_claim; figures inconsistent).** Pichai reportedly said Antigravity DAUs were "up over 60%+ and growing" [33b]. One headline instead cites Antigravity *tokens* up 82% [33d]. These could not be reconciled.

**ECO-18 — Third-party distribution signal (vendor_claim by a partner).** Perplexity's CEO reportedly said Neon "crossed 1.11 trillion cumulative served tokens on Perplexity in two weeks" [33b]. This shows Neon is distributed through rival consumer front-ends as well as Google's own.

**ECO-19 — Gemini app scale before Neon (confirmed).** Alphabet's Q3 2026 slides list the Gemini app at **1B+ monthly active users**, up from about 950M in Q2 2026. Pichai called it "the fastest-growing product in Google's history" [22][23][24][25]. This milestone came **before** Neon's launch, so it is not a Neon effect.

**ECO-20 — Google Cloud momentum before Neon (confirmed / corroborated).** Q3 2026 figures [22][24][25][30]:
- Cloud revenue: $30.7B, +103% YoY.
- Cloud operating income: about $11.1B, with margin rising from 23.7% to 36.2%.
- Backlog: $560.8B at 30 Sep 2026, with "just over 55%" expected to be recognized within 24 months.

Kurian said nearly 90% of the Fortune 100 use Gemini Enterprise. Over the past 12 months, more than 2,600 customers used at least 100B tokens, and nearly 75 used at least 10T tokens [24][30]. Pichai reportedly cited model APIs processing about 32B tokens per minute in Q3. That figure comes from secondary summaries only [30].

**ECO-21 — Alphabet's Q3 2026 consolidated results and market reaction (corroborated).**
- Revenue: $127.6B, vs $102.3B a year earlier.
- EPS: $2.12, vs a consensus of about $3.02. This was a profit miss.
- Shares fell about 10% after hours.
- Capex guidance rose toward about $205B.

[22][24][25][26]

**ECO-22 — Admission that AI Mode monetizes worse than classic Search (confirmed: management commentary on the Q3 call).**
- Search & other revenue: $63.35B, +12% YoY, down from +17% in Q2.
- Management attributed the slowdown mainly to FX, then vertical dynamics, then "strong growth in low-monetization AI Mode." Specifically: "the strong growth in AI Mode queries had an impact because of the lower monetization we were seeing in AI Mode."
- Paid clicks: +8%, down from +13% in Q1 and Q2.
- Cost per click: +4%.

[27][28][29][24] Sources differ on whether the quote came from CBO Philipp Schindler or CFO Anat Ashkenazi [28]. This is the most important evidence for the cannibalization debate, and it **predates Neon**.

**ECO-23 — AI Mode query characteristics and ad rollout (vendor_claim).**
- AI Mode queries are on average about 3x longer than traditional searches.
- About one in five AI Mode searches use voice, images or documents.
- Google is scaling ads in AI Overviews and AI Mode, including multi-turn ads in the US and expansion of AI Mode ads to 10 more countries.
- Search query growth was the highest in five years.

[24][27][28][29] Alphabet does not disclose AI Mode revenue, revenue per query, ad load or AI Mode CPC [28].

**ECO-24 — AI Overviews reduce organic CTR (corroborated by multiple independent studies; magnitude disputed).**
- **Ahrefs (Feb 2026):** about 58% lower position-1 CTR on keywords with AI Overviews, comparing 150k AIO vs 150k non-AIO keywords [36a][36b]. A critique notes that CTR on comparable non-AIO keywords also fell from 0.076 to 0.039 over the same two years, so roughly half the decline may be secular [36b].
- **Pew Research:** users clicked traditional results 8% of the time with an AI Overview present, vs 15% without [36a][36c].
- **Driven Metrics meta-analysis of 8 studies:** about 40% CTR reduction, with a median of 43.3% [36c].
- **Seer Interactive:** organic CTR on AIO queries fell to 1.3% (Dec 2025) and then recovered to 2.4% (Feb 2026). Seer cautions this is correlation, not causation [36c].

**ECO-25 — AI Mode is more click-suppressive than AI Overviews (estimate; single academic study).** One academic paper reports AI Mode cut external CTR by 18.8 percentage points, and removing AI features *raised* CTR by 8.8 pp [36d]. Google has published no independently verifiable data on AI Mode CTR or publisher referrals [36d].

**ECO-26 — Publisher-level traffic impact and legal or regulatory pushback (corroborated).**
- Digital Content Next members mostly report traffic losses of 1-25%, with some above 75% [36a].
- Chartbeat data (via commentary): small publishers down about 60% in Google traffic and large publishers down about 22%, while total traffic held roughly steady as other channels made up the difference [36b].
- The European Publishers Council has filed a formal complaint with the European Commission [36a].
- Antitrust suits cite the 58% click-decline figure [36a][36e].
- Google responded with "Further Exploration" links and subscription labels in AI Overviews [36a].

**ECO-27 — Neon in AI Mode is limited to a small paid slice (inference).** Basis: Neon in AI Mode is limited to AI Pro and Ultra subscribers who choose it, and the default remains Hydrogen [12][13]. Neon's direct effect on Search ad economics (positive or negative) is therefore likely small in Q4 2026. The larger driver is how fast free-tier AI Mode and AI Overviews grow on Hydrogen and Gemini 4 Live. Neon's main economic job in Search looks like a **subscription feature** (a reason to buy AI Pro) rather than an ad-monetization lever.

**ECO-28 — Subscription revenue line (confirmed).** Q3 2026 "Subscriptions, platforms and devices" revenue was $14.3B (+11%), driven by YouTube subscriptions and "strong demand for AI plans in Google One." YouTube Music and Premium passed 150M subscribers, including trials [24]. AI-plan revenue is not broken out. This is pre-Neon.

**ECO-29 — Gemini 4 Live and Live Translate (confirmed by multiple outlets; not Neon).**
- Announced 2 Dec 2026.
- Gemini 4 Live powers Gemini Live in the app and Search Live. Google claims a 0.39s time to first speech, more than 3x faster than Gemini 3.8 Live.
- Live Translate comes to the Google Translate app and to Google Meet for eligible AI subscribers.
- Both are built into Google's Gemini eyewear, on sale 10 Dec.
- Developers get a preview in AI Studio, Antigravity and the Live API.

[34a][34b][34c] This is a separate audio model. Voice and Search Live gains should not be credited to Neon.

**ECO-30 — Android and Pixel: Gemini Intelligence (corroborated; Gemini 4 linkage only secondary).**
- Gemini Intelligence was announced in May 2026 (I/O or Android Show) [35a][35c].
- It brings agentic automation to flagship Android phones, starting with recent Pixel and Galaxy models [35a].
- The November 2026 Pixel Drop (10 Nov) extended it to the Pixel 10 family [35b].
- One secondary site says Gemini Intelligence runs on Gemini 4. This was not confirmed from Google [35c].

No Neon-specific Android integration was found.

**ECO-31 — Apple-Siri: Gemini as the base for Apple Foundation Models, with Apple's own infrastructure and branding (corroborated).**
- Apple and Google issued a joint statement in January 2026: the next generation of Apple Foundation Models will be based on Google's Gemini models and cloud technology. Press reports put the value at about $1B/year; Apple has not disclosed the amount [32a].
- The full Siri overhaul shipped with iOS 27 in September 2026. Reviews describe Apple Foundation Models "refined using outputs from Google's Gemini" models, with inference on Apple's Private Cloud Compute and devices rather than Google infrastructure [32b][32c].
- Reviewers say the new Siri still trails Gemini in capability and speed [32b][32c].
- iOS 27 reportedly adds "Extensions" so Siri can call third-party assistants including Gemini and Claude [32d].

No evidence links **Neon** specifically to Siri. The deal is a Gemini-family and Google Cloud revenue item.

**ECO-32 — YouTube, Jules and Gemini CLI: no Neon-specific evidence found (limitation).** The searches returned no reports of Neon in YouTube features, Jules or the standalone Gemini CLI. Antigravity's CLI does support Neon [6][7]. The search budget ran out before targeted YouTube and Jules searches could be done.

**ECO-33 — Strategic read on distribution vs differentiation (inference).** Basis: ECO-01 to ECO-31. Google's advantage with Neon comes mostly from **distribution breadth**: Search, Chrome, the Gemini app, Workspace, Android, Antigravity, Cloud, and third parties such as Perplexity. All of it was reached within about four weeks. Neon is paywalled in consumer surfaces, which supports subscription growth (ECO-16). Meanwhile the free default (Hydrogen) carries the scale effects and the ad-cannibalization risk (ECO-22 to ECO-26). Whether Neon turns into durable economic advantage depends on three things that no data covers yet:
1. AI Pro and Ultra conversion and retention rates;
2. Neon's share of Gemini API and Cloud revenue;
3. whether AI Mode ad yield closes the gap with classic Search.

---

## Quantitative Data

| # | Metric | Entity | Value | Unit | As of | Classification | Source |
|---|---|---|---|---|---|---|---|
| 1 | Cumulative API tokens processed by Neon | Gemini 4 Neon | 100 | trillion tokens | ~2026-12-04/05 (about 2 weeks post-launch) | vendor_claim | [33a][33b] |
| 2 | Speed vs prior models to reach the token milestone | Gemini 4 Neon | 50 | % faster | 2026-12-05 | vendor_claim | [33a] |
| 3 | AI Ultra paid subscriptions growth since Gemini 4 launch | Google AI Ultra | >100 | % increase ("more than doubled") | 2026-12-05 | vendor_claim | [33b][33e] |
| 4 | Antigravity DAU growth | Google Antigravity | >60 | % | 2026-12-05 | vendor_claim (conflicting 82% "tokens" figure) | [33b][33d] |
| 5 | Neon tokens served on Perplexity in two weeks | Perplexity | 1.11 | trillion tokens | early Dec 2026 | vendor_claim (partner) | [33b] |
| 6 | Neon API price (input), promotional | Gemini 4 Neon | 3 | USD per 1M tokens | 2026-11-18 | confirmed (Google) / corroborated | [1][33e] |
| 7 | Neon API price (output), promotional | Gemini 4 Neon | 15 | USD per 1M tokens | 2026-11-18 | confirmed / corroborated | [1][33e] |
| 8 | Neon context window | Gemini 4 Neon | 1,000,000 | tokens | 2026-11 | corroborated (secondary) | [33e] |
| 9 | Google AI Pro price (US) | Google AI Pro | 19.99 | USD/month | 2026-11/12 | corroborated | [31a][31b] |
| 10 | Google AI Pro annual price (US) | Google AI Pro | 199.99 | USD/year | 2026-11-18 | corroborated | [31b] |
| 11 | Google AI Ultra 5x price (US) | Google AI Ultra | 99.99 | USD/month | 2026-12 | corroborated | [31a][31b] |
| 12 | Google AI Ultra 20x price (US) | Google AI Ultra | 199.99 | USD/month | 2026-12 | corroborated | [31b] |
| 13 | Google AI Plus price (US) | Google AI Plus | 4.99 | USD/month | 2026-12 | disputed (some list 7.99) | [31b][31c] |
| 14 | Gemini app MAU | Gemini app | 1 (1B+) | billion MAU | Q3 2026 (30 Sep) | confirmed | [23][24] |
| 15 | Gemini app MAU (prior quarter) | Gemini app | 950 | million MAU | Q2 2026 | confirmed | [22][25] |
| 16 | Alphabet consolidated revenue | Alphabet | 127.6 | USD billions | Q3 2026 | confirmed | [22][26] |
| 17 | Alphabet EPS | Alphabet | 2.12 | USD | Q3 2026 | corroborated | [25][26] |
| 18 | Consensus EPS expectation | Alphabet | 3.02 | USD | Q3 2026 | estimate (analyst consensus) | [26] |
| 19 | Google Search & other revenue | Google Search | 63.35 | USD billions | Q3 2026 | corroborated | [28][29] |
| 20 | Search & other YoY growth | Google Search | 12 | % | Q3 2026 | confirmed | [22][27] |
| 21 | Search & other YoY growth (prior quarter) | Google Search | 17 | % | Q2 2026 | corroborated | [29] |
| 22 | Paid clicks YoY growth | Google Search & other | 8 | % | Q3 2026 | corroborated | [28] |
| 23 | Paid clicks YoY growth (Q1 and Q2 2026) | Google Search & other | 13 | % | Q1-Q2 2026 | corroborated | [28] |
| 24 | Cost per click YoY | Google Search & other | 4 | % | Q3 2026 | corroborated | [28] |
| 25 | Countries added for AI Mode ads | AI Mode ads | 10 | countries | Q3 2026 | vendor_claim | [28] |
| 26 | AI Mode query length vs traditional | AI Mode | 3 | x (average) | Q3 2026 | vendor_claim | [24] |
| 27 | Share of AI Mode searches that are multimodal | AI Mode | 20 | % (1 in 5) | Q3 2026 | vendor_claim | [24] |
| 28 | Google Cloud revenue | Google Cloud | 30.7 | USD billions | Q3 2026 | confirmed | [22][24] |
| 29 | Google Cloud revenue growth | Google Cloud | 103 | % YoY | Q3 2026 | confirmed | [22][24] |
| 30 | Google Cloud operating income | Google Cloud | 11.1 | USD billions | Q3 2026 | corroborated | [30] |
| 31 | Google Cloud operating margin | Google Cloud | 36.2 | % (from 23.7%) | Q3 2026 | corroborated | [30] |
| 32 | Google Cloud backlog | Google Cloud | 560.8 | USD billions | 2026-09-30 | confirmed (filing, via secondary) | [30] |
| 33 | Share of backlog recognized within 24 months | Google Cloud | 55 | % ("just over") | 2026-09-30 | vendor_claim | [30] |
| 34 | Fortune 100 companies using Gemini Enterprise | Gemini Enterprise | ~90 | % | Q3 2026 | vendor_claim | [30] |
| 35 | Customers using at least 100B tokens (trailing 12 months) | Gemini Enterprise / Cloud | 2,600 | customers (more than) | Q3 2026 | vendor_claim | [30] |
| 36 | Customers using at least 10T tokens (trailing 12 months) | Gemini Enterprise / Cloud | 75 | customers (nearly) | Q3 2026 | vendor_claim | [30] |
| 37 | Model API throughput | Google model APIs | 32 | billion tokens per minute ("nearly") | Q3 2026 | vendor_claim (secondary only) | [30] |
| 38 | Subscriptions, platforms and devices revenue | Alphabet | 14.3 | USD billions | Q3 2026 | confirmed | [24] |
| 39 | Subscriptions, platforms and devices growth | Alphabet | 11 | % YoY | Q3 2026 | confirmed | [24] |
| 40 | YouTube Music and Premium subscribers (incl. trials) | YouTube | 150 | million | Q3 2026 | vendor_claim | [24] |
| 41 | Capex guidance (approaching) | Alphabet | 205 | USD billions | FY2026 | corroborated | [25] |
| 42 | After-hours share move on Q3 results | Alphabet | -10 | % | 2026-10-28 | corroborated | [26] |
| 43 | Position-1 CTR reduction with AI Overviews | Google Search (Ahrefs study) | 58 | % | Feb 2026 | estimate | [36a][36b] |
| 44 | CTR on non-AIO comparable keywords (start to end of 2-year period) | Google Search (Ahrefs data, via critique) | 0.076 to 0.039 | CTR | 2024-2026 | estimate | [36b] |
| 45 | Share of users clicking a traditional result when an AIO is shown | Pew Research | 8 | % | 2025 study | estimate | [36a][36c] |
| 46 | Share of users clicking a traditional result when no AIO is shown | Pew Research | 15 | % | 2025 study | estimate | [36a][36c] |
| 47 | Meta-analysis median CTR reduction from AIO | Driven Metrics (8 studies) | 43.3 | % | 2026 | estimate | [36c] |
| 48 | Organic CTR on AIO queries (trough to recovery) | Seer Interactive | 1.3 to 2.4 | % | Dec 2025 to Feb 2026 | estimate | [36c] |
| 49 | External CTR reduction from AI Mode | Academic study | 18.8 | percentage points | 2026 | estimate | [36d] |
| 50 | CTR increase when AI features removed | Academic study | 8.8 | percentage points | 2026 | estimate | [36d] |
| 51 | Small-publisher Google traffic decline | Chartbeat (2,500+ sites) | 60 | % | 2026 | estimate | [36b] |
| 52 | Large-publisher Google traffic decline | Chartbeat | 22 | % | 2026 | estimate | [36b] |
| 53 | DCN members' typical traffic loss | Digital Content Next | 1-25 (some >75) | % | 2026 | estimate (trade body survey) | [36a] |
| 54 | Gemini 4 Live time to first speech | Gemini 4 Live | 0.39 | seconds | 2026-12-02 | vendor_claim | [34a][34b] |
| 55 | Reported annual value of Apple-Google Gemini deal | Apple / Google | ~1 | USD billion per year | Jan 2026 | estimate (press report) | [32a] |

---

## Pre-release vs Post-release Observations

| Dimension | Pre-Neon (before 18 Nov 2026) | Post-Neon (18 Nov to 17 Dec 2026) | Attribution to Neon |
|---|---|---|---|
| Gemini app | 1B+ MAU at Q3 (Oct 28) [23]; Argon mid-tier; 3.1 Pro still present; Carbon added 10 Nov (Ultra), Hydrogen 12 Nov [10][11] | Neon replaces Argon in the picker for Pro and Ultra; 3.1 Pro retired [2][40] | Picker change is Neon-specific. User growth is not attributable. |
| Search AI Mode | Default model upgraded through the Gemini 4 family; AI Mode growth already reducing monetization in Q3 [27][28] | Neon added as an opt-in for AI Pro and Ultra (~4 Dec); default stays Hydrogen [12][13] | Neon-specific, but affects only a paid minority. |
| Chrome | Gemini in Chrome / Ask Gemini existed | Neon selectable via Ask Gemini for Pro and Ultra (~2 Dec) [15] | Neon-specific. No usage data. |
| Antigravity | Argon available; DAU base not disclosed | Neon and Orchestrator (Neon) added; Argon support ends ~30 Nov; DAU +60% claimed [6][9][33b] | Mostly Gemini 4 family; Orchestrator (Neon) is Neon-specific. |
| API / Cloud | Cloud +103%, $560.8B backlog at Q3 [30] | Neon reaches 100T tokens in ~2 weeks (claim) [33a] | Token milestone is Neon-specific. Revenue impact unknown until Q4 results. |
| Workspace / enterprise | Gemini in Gmail and Docs on paid plans | Gemini agent and minis expanded globally (9 Dec), Gemini 4 family plus third-party models [17][19] | Family-level. Neon tie-in only secondary. |
| Subscriptions | "Strong demand for AI plans in Google One" (Q3) [24] | AI Ultra subs "more than doubled since Gemini 4 launched" (claim) [33b] | Family-level (Carbon was Ultra-first). |
| Voice / Translate | Gemini 3.8 Live | Gemini 4 Live / Live Translate (2 Dec) [34a] | Not Neon. |
| Apple / Siri | Jan 2026 deal; iOS 27 Siri shipped Sept 2026 [32a][32b] | No Neon-specific change found | Not Neon. |

---

## Contradictions

1. **Carbon tiering in Search AI Mode and consumer plans.** Some sources say Ultra-only, others say Pro and Ultra [13][31a].
2. **Argon deprecation timing.** Antigravity support ends 30 Nov [9], vs API calls redirected to Carbon from 15 Dec [40]. One source still lists Argon as present in Antigravity and the paid API [40].
3. **Antigravity growth metric.** "DAU up 60%+" [33b] vs "tokens up 82%" [33d].
4. **Date of the 100T milestone.** About 2 Dec, about 4 Dec, or the 5 Dec post date [33a][33b].
5. **Who made the "lower AI Mode monetization" remark on the Q3 call.** CBO Philipp Schindler or CFO Anat Ashkenazi [28].
6. **AI Plus and Ultra prices.** $4.99 vs $7.99 for AI Plus. $99.99/$199.99 vs $100/$200 for Ultra [31b][31c].
7. **Order of the minis rollout.** Team minis first (Workspace post, per reports) vs personal minis first (9to5Google, per reports) [19].
8. **Agent Platform availability of Gemini 4.** An older post says it was not there; November sources say Neon is GA [37a][37b].
9. **Size of AIO click loss.** 58% (Ahrefs, position 1) vs about 40-43% (meta-analysis) vs partial recovery (Seer). The Ahrefs number may overstate the AIO-specific effect because non-AIO CTR also roughly halved [36a-36c].
10. **Siri's use of Gemini.** The January 2026 joint statement says Apple Foundation Models are "based on" Gemini. Reviews describe models "refined using outputs from" Gemini running on Apple infrastructure. Some low-quality sources claimed Gemini powered Siri in iOS 26.4, which conflicts with delay reports [32a][32b].

---

## Limitations

- The search budget was exhausted after 20 queries (18 successful). Planned searches on YouTube, Jules and Gemini CLI, Gemini-vs-ChatGPT traffic share (Similarweb), Chrome agentic browsing (auto browse), and Workspace/Gemini Enterprise per-seat pricing could not be run.
- No primary documents (blog.google post, Alphabet 8-K, earnings transcript) were opened directly. Figures come from search-engine summaries of those pages and from secondary coverage. Exact quotes may differ slightly from the originals.
- Several post-launch sources are aggregators or likely auto-generated content (for example theopenpress.in, finexus, explainx, smartscope). Where possible, claims were kept only when several outlets agreed or a Google-owned account was the origin.
- Alphabet's Q3 2026 results predate Neon. No post-Neon financial disclosures exist yet (Q4 2026 results are expected late January or early February 2027).
- Click and traffic studies vary in method: position-1 CTR, all-organic CTR, or publisher sessions. Many are SEO-vendor studies, and causality is not established.
- Neon-specific usage in Search, Chrome and the app (share of AI Pro users who pick Neon, query volumes) has not been disclosed.

---

## Unresolved Questions

1. How many AI Pro and Ultra subscribers are there in absolute terms, and how much of the "more than doubled" Ultra growth came from Neon vs Carbon?
2. What share of Gemini API and Agent Platform revenue or tokens does Neon account for, and how does the 100T-token claim translate into revenue at $3/$15 (and later $4/$20) pricing?
3. On what date does Neon promotional pricing end, and what is the confirmed Argon API deprecation date?
4. Is Carbon in AI Mode available to AI Pro or only to Ultra?
5. What are AI Mode revenue per query, ad load and CPC compared with classic Search? (Not disclosed by Alphabet.)
6. Does Neon (or any Gemini 4 model) power the Workspace Gemini agent and minis by default, and what do minis cost per seat?
7. Is Neon used in YouTube, Jules, the standalone Gemini CLI, Android/Pixel Gemini or Gemini in Chrome agentic browsing beyond "Ask Gemini"? (Not found.)
8. Does Apple's Siri use any Gemini 4 model (including Neon) for distillation or "refinement," and what does Google actually earn from the deal (reported at about $1B/yr; unconfirmed)?
9. What is the Gemini app's MAU after Neon (Q4 2026), and its web and app traffic share vs ChatGPT?
10. Has Google published any first-party data on AI Mode click-through to publishers?

---

## Sources

1. "Introducing Gemini 4 Neon" — Google (blog.google), 2026-11-18. https://blog.google/innovation-and-ai/models-and-research/gemini-models/introducing-gemini-4-neon/
2. "Google launches Gemini 4 Neon with Carbon quality at Flash speeds, live for AI Pro" — 9to5Google, 2026-11-18. https://9to5google.com/2026/11/18/gemini-4-neon-announcement/
3. "Gemini 4 Neon explained: What it is, who gets it, and how it compares" — Android Authority, Nov 2026. https://www.androidauthority.com/gemini-4-neon-explained-3743500/
4. "Gemini 4 Neon is ready to get some work done for AI Pro power users" — Android Authority, Nov 2026. https://www.androidauthority.com/gemini-4-neon-3736931/
5. "Gemini 4 Neon in Google Antigravity" — Google Antigravity blog, Nov 2026. https://antigravity.google/blog/gemini-4-neon-in-google-antigravity/
6. "Gemini 4 Neon and Orchestrator (Neon) are now available in Google Antigravity" — Google AI Developers Forum, Nov 2026. https://discuss.ai.google.dev/t/gemini-4-neon-and-orchestrator-neon-are-now-available-in-google-antigravity/202301
7. "Choose a model" — Google Antigravity docs, accessed Dec 2026. https://antigravity.google/docs/models/
8a. "Google AI Pro (Jio bundle): All Gemini 4 models (including Hydrogen & Neon) marked 'Unavailable' in Antigravity" — Google AI Developers Forum, Nov/Dec 2026. https://discuss.ai.google.dev/t/google-ai-pro-jio-bundle-all-gemini-4-models-including-hydrogen-neon-marked-unavailable-in-antigravity/202675
8b. "AI PRO - problem with antigravity neon4" — Google AI Developers Forum, Nov/Dec 2026. https://discuss.ai.google.dev/t/ai-pro-problem-with-antigravity-neon4/202748
9. "Antigravity: AI Pro Supports Carbon and Neon, Argon Ends November 30" — SmartScope, Nov 2026. https://smartscope.blog/en/blog/antigravity-ai-pro-supports-carbon-neon-argon-ends-2026/
10. "Gemini 4 Carbon rolling out to Gemini app for AI Ultra, Argon remains" — 9to5Google, 2026-11-10. https://9to5google.com/2026/11/10/gemini-app-4-carbon/
11. "Google announces Gemini 4 Hydrogen, rolling out to Gemini app" — 9to5Google, 2026-11-12. https://9to5google.com/2026/11/12/gemini-4-hydrogen-launch/
12. "Google Brings Gemini 4 Neon to Search AI Mode for AI Pro and Ultra Subscribers" — Android Headlines, Dec 2026. https://www.androidheadlines.com/2026/12/gemini-4-neon-google-search-ai-mode-subscribers.html
13. "Google adds Gemini 4 Neon to Search AI Mode for paid tiers" — AI Weekly, Dec 2026. https://aiweekly.co/alerts/google-opens-gemini-4-neon-in-search-ai-mode-to-ai-pro-and-ultra-subscribers
14. "Gemini 4 Neon Search: AI Mode Dropdown (Dec 2026)" — explainx.ai, Dec 2026. https://explainx.ai/blog/google-gemini-4-neon-search-ai-mode-global-december-2026
15. Google Chrome (@googlechrome) post on Neon via Ask Gemini — X, ~2026-12-02. https://x.com/googlechrome/status/2128244438342242626
16. "Gemini 4 Neon Arrives in AI Mode" — Chrome Geek, ~2026-12-07. https://www.chromegeek.com/gemini-4-neon-ai-mode/
17. "Bringing the Gemini agent to businesses everywhere" — Google (blog.google, CEO message), 2026-12-09. https://blog.google/company-news/inside-google/message-ceo/gemini-agent-expansion/
18. "Introducing the Gemini agent and minis in Google Workspace" — Google Workspace blog, 2026-12-09. https://workspace.google.com/blog/product-announcements/introducing-the-gemini-agent-and-minis-in-google-workspace
19. "Google unveils Gemini 'mini' agents for personal and team tasks" — Computerworld, Dec 2026. https://www.computerworld.com/article/4259866/google-unveils-gemini-mini-agents-for-personal-and-team-tasks.html
20. Google (@Google) thread on Gemini agent expansion — X, 2026-12-09. https://x.com/Google/status/2130720360748220839
21. "What's new with the Gemini agent" — Google Cloud blog, Dec 2026. https://cloud.google.com/blog/products/ai-machine-learning/whats-new-gemini-agent
22. Alphabet Inc. Form 8-K, Exhibit 99.1, Q3 2026 results — SEC, 2026-10-28. https://www.sec.gov/Archives/edgar/data/0001652044/000165204426000080/googexhibit991q32026.htm (Q2 2026 exhibit for comparison: https://www.sec.gov/Archives/edgar/data/0001652044/000165204426000066/googexhibit991q22026.htm)
23. Alphabet Q3 2026 Earnings Slides — Alphabet IR, 2026-10-28. https://s206.q4cdn.com/479360582/files/doc_financials/2026/q3/2026q3-alphabet-earnings-slides.pdf
24. "Alphabet (GOOGL) Q3 2026 Earnings Call Transcript" — The Motley Fool, 2026-10-29. https://www.fool.com/earnings/call-transcripts/2026/10/29/alphabet-googl-q3-2026-earnings-call-transcript/
25. "Alphabet Inc (GOOG) Q3 2026 Earnings Call Highlights: Cloud Revenue Doubles, Gemini Hits 1 Billion Users, and CapEx Surges Toward $205 Billion" — GuruFocus, Oct 2026. https://www.gurufocus.com/news/9149651/alphabet-inc-goog-q3-2026-earnings-call-highlights-cloud-revenue-doubles-gemini-hits-1-billion-users-and-capex-surges-toward-205-billion
26. "Alphabet Q3 2026 slides: $128B revenue overshadowed by profit miss" — Investing.com, Oct 2026. https://www.investing.com/news/company-news/alphabet-q3-2026-slides-128b-revenue-overshadowed-by-profit-miss-93CH-4981067 ; "Earnings call transcript: Alphabet Q3 2026 profit miss sparks 10% after-hours drop" — Investing.com. https://au.investing.com/news/stock-market-news/earnings-call-transcript-alphabet-q3-2026-profit-miss-sparks-10-afterhours-drop-93CH-4723217
27. "Paid search is moving up the funnel: Google admits AI Mode pays less" — Search Engine Journal, Oct/Nov 2026. https://www.searchenginejournal.com/paid-search-is-moving-up-the-funnel-google-admits-ai-mode-pays-less/595875/
28. "Alphabet cites AI Mode's lower monetization as Google's paid-click growth slows to 8%" — California Today, Oct 2026. https://californiatoday.com/news/silicon-valley/google-ai-mode-paid-clicks-alphabet-q3-2026/ ; "Google admits AI Mode earns less and helped slow its search growth" — MACCUS. https://maccus.fr/en/alphabet-earnings-ai-mode/
29. "Alphabet's Search Growth Slowed as AI Mode Queries Shifted Into Lower-Yield Formats" — MLQ.ai, Oct 2026. https://mlq.ai/news/alphabets-search-growth-slowed-as-ai-mode-queries-shifted-into-lower-yield-formats/ ; "Alphabet Q3 2026: What Slower Search Growth Means for GEO" — Deepak Gupta. https://guptadeepak.com/alphabet-q3-2026-earnings/
30. "Google Cloud Platform Statistics 2026: Revenue Up 103% to $30.7 Billion and a $560.8 Billion Backlog" — SQ Magazine, 2026. https://sqmagazine.co.uk/google-cloud-platform-statistics/
31a. "Google AI Pro vs Ultra: $19.99 vs $99.99, and Carbon Is Ultra-Only" — Binmage, 2026. https://www.binmage.com/google-ai-pro-vs-ultra/
31b. "Google AI Pro: Price, Limits, Pro vs Ultra (Dec 2026)" — Sentra, Dec 2026. https://www.sentra.app/articles/google-ai-pro ; "Gemini Pricing (2026)" — Layer3 Labs. https://www.layer3labs.io/guides/gemini-pricing
31c. "Google AI Plans: Free vs Plus vs Pro vs Ultra 2026" — Digital Applied, 2026. https://www.digitalapplied.com/blog/google-ai-plans-free-plus-pro-ultra-2026
32a. "Apple Taps Google Gemini to Power Next-Generation Siri in Landmark AI Partnership" — tech-ish, 2026-01-12. https://tech-ish.com/2026/01/12/apple-taps-google-gemini-to-power-next-generation-siri-in-landmark-ai-partnership/
32b. "I spent 48 hours comparing Siri AI to Gemini — and Apple really impressed me" — Android Authority, 2026. https://www.androidauthority.com/siri-ai-vs-gemini-hands-on-comparison-3677330/
32c. "I spent a week with Siri AI — here are my honest pros and cons" — Tom's Guide, 2026. https://www.tomsguide.com/phones/iphones/i-spent-a-week-with-siri-ai-here-are-my-honest-pros-and-cons
32d. "Beyond ChatGPT: iOS 27 'Extensions' will reportedly allow Siri to use Google Gemini and Claude" — Tom's Guide, 2026. https://www.tomsguide.com/phones/iphones/beyond-chatgpt-ios-27-extensions-will-reportedly-allow-siri-to-use-google-gemini-and-claude
33a. "Pichai says Gemini 4 Neon hit 100 trillion API tokens. Cue the victory lap." — Digg, Dec 2026. https://digg.com/tech/yodvgnrs
33b. "Gemini 4 Neon Crosses 100 Trillion Tokens in Two Weeks" — The Open Press, Dec 2026. https://theopenpress.in/article/gemini-4-neon-100-trillion-tokens-two-weeks-pichai
33c. "Google's Gemini 4 Neon Tops 100 Trillion API Tokens as Demand Surges" — Particle, Dec 2026. https://particle.news/story/googles-gemini-4-neon-tops-100-trillion-api-tokens-as-demand-surges
33d. "Gemini 4 Neon Passed 100T API Tokens in Two Weeks: Pichai" — FourWeekMBA, Dec 2026. https://fourweekmba.com/ai-gemini-4-neon-passed-100t-api-tokens-in-two-weeks-pichai/
33e. "Gemini 4 Neon Passes 100 Trillion Tokens as AI Ultra Subscriptions More Than Double" — TokenPost, Dec 2026. https://www.tokenpost.com/news/technology/68991
34a. "Gemini 4 Live and Live Translate launch" — Android Authority, 2026-12-02. https://androidauthority.com/gemini-4-live-and-live-translate-launch-3742277/
34b. "Google Launches Gemini 4 Live and Live Translate" — Android Headlines, Dec 2026. https://androidheadlines.com/2026/12/google-gemini-4-live-translate-launch.html
34c. "Google Launches Gemini 4 Live and Live Translate With 3x Faster Voice Replies" — TalkAndroid, Dec 2026. https://www.talkandroid.com/536837-gemini-4-live-translate-launch/
35a. "A smarter, more proactive Android with Gemini Intelligence" — Google (blog.google), May 2026. https://blog.google/products-and-platforms/platforms/android/gemini-intelligence/
35b. "Google's November 2026 Pixel Drop Brings Smarter Gemini Features, AI Calling, and New Pixel Watch Tools" — AndroidGuys, Nov 2026. https://androidguys.com/news/googles-november-2026-pixel-drop-brings-smarter-gemini-features-ai-calling-and-new-pixel-watch-tools/
35c. "Google Gemini Intelligence Android: S26, Pixel 10 Rollout" — TechStoriesIndia, 2026. https://techstoriesindia.com/gemini-intelligence-android-features-rollout/
36a. "Google updates AI Overviews with Further Exploration links, subscription labels as 58% publisher click decline triggers antitrust suits" — The Next Web, 2026. https://thenextweb.com/news/google-ai-overviews-publisher-links-search-traffic
36b. "AI Overviews Cut Clicks 58%. What That Number Actually Measures" — W2B Agency, 2026. https://w2bagency.com/blog/ai-overviews-click-decline
36c. "AI Overview Click-Through Rate 2026: 8 Studies Compared" — Driven Metrics, 2026. https://driven-metrics.com/blog/ai-overview-click-through-rate/
36d. "Study: Google AI Mode Cuts Clicks, Drives Users to Rivals" — TechWyse, 2026. https://www.techwyse.com/news/search-seo/google-ai-mode-reduces-publisher-clicks-study-2026
36e. "Google's AI Overviews and Publisher Traffic: How Antitrust Filing Reveals 58% Click Decline" — ALM Corp, 2026. https://almcorp.com/blog/google-ai-overviews-publisher-traffic-decline-antitrust-lawsuit-analysis/
37a. "Gemini Enterprise Agent Platform" — Wikipedia, accessed Dec 2026. https://en.wikipedia.org/wiki/Gemini_Enterprise_Agent_Platform ; "Six Months After Cloud Next '26: A Builder's Tour of the Gemini Enterprise Agent Platform" — DEV Community. https://dev.to/gde/six-months-after-cloud-next-26-a-builders-tour-of-the-gemini-enterprise-agent-platform-3hib
37b. "Google Gemini 4: Hydrogen, Neon, Carbon & EU Hosting" — innFactory, Nov/Dec 2026. https://innfactory.ai/en/ai-models/google-gemini/
37c. "Gemini Enterprise Agent Platform — Agentic AI Knowledge Base" — readthedocs. https://agentic-ai.readthedocs.io/en/latest/AgentPlatforms/gemini-enterprise-agent-platform/
38. "'제미나이 4 네온(Neon)'을 소개합니다" (Introducing Gemini 4 Neon, Korean) — Google Korea blog, Nov 2026. https://blog.google/intl/ko-kr/company-news/technology/introducing-gemini-4-neon-kr/
39. Koray Kavukcuoglu (@koraykv) post introducing Gemini 4 Neon — X, 2026-11-18. https://x.com/koraykv/status/2123167638050541626
40. "Gemini 4 Neon vs Argon: Price, Is It Free?" — Projedefteri, 2026. https://projedefteri.com/en/blog/gemini-4-neon-vs-argon/ ; "Gemini 4 Neon: Pricing, Benchmarks, and Where It Fits" — Lindy. https://www.lindy.ai/blog/gemini-4-neon ; "Gemini 4 Neon Is Out: Who Gets It and What It Costs" — Chrome Geek. https://www.chromegeek.com/gemini-4-neon/
41. "Which Gemini 4 should you use? Argon, Carbon, Hydrogen and Neon compared" — Pasquale Pillitteri, 2026. https://pasqualepillitteri.it/en/news/32764/which-gemini-4-argon-carbon-hydrogen-compared ; "Gemini 4 Neon Costs More Than Carbon Until December 1" — Memeburn. https://memeburn.com/gemini-4-neon-costs-more-than-carbon-which-gemini-model-you-should-use/

## Independent Verification

*Adversarial fact-check by a separate checker, 2026-12-17. The shared WebSearch budget for this turn ran out after **two** fresh queries: "Gemini 4 Neon launch Antigravity AI Studio Gemini app Pro Ultra" and "Pichai Gemini 4 Neon 100 trillion tokens". Every later query, including the Alphabet Q3 2026 financials and Search AI Mode queries, was refused. So most financial, Search-economics, Workspace, Android and Apple findings could not be re-checked and are marked **unverified**. That means "not independently confirmed", not "false". Where it helped, I compared findings with sibling workstream dossiers (01 Release, 04 Adoption, 07 Financial) and their own independent-verification sources. This cross-check is labelled as such. It counts as weaker evidence than a fresh search.*

### Verdict counts (33 findings)

| Verdict | Count | IDs |
|---|---|---|
| verified | 5 | ECO-01, ECO-05, ECO-15, ECO-16, ECO-18 |
| partially_verified | 4 | ECO-02, ECO-04, ECO-07, ECO-27 |
| reclassify | 2 | ECO-09 (disputed → corroborated), ECO-17 (disputed → vendor_claim) |
| refuted | 0 | — |
| unverified (search budget exhausted) | 22 | ECO-03, 06, 08, 10–14, 19–26, 28–33 |

### Corrected or reclassified items

1. **ECO-09: Argon phase-out (reclassify: disputed → corroborated, with scope fix).** The two dates do not conflict. They apply to different surfaces. Antigravity Argon support ended around 2026-11-30. Direct Gemini API and AI Studio calls to `gemini-4-argon` are routed to `gemini-4-carbon` from 2026-12-15, billed at Carbon's $4/$20 (several secondary readings of Google's deprecation notice, per dossier 01 [V6]). There is also a new nuance. A 4 Dec report says Argon remains **GA on Gemini Enterprise Agent Platform**, with retirement no earlier than 2027-10-13. That comes from a single secondary source, so treat it as an estimate.
2. **ECO-17: Antigravity +60% vs +82% (reclassify: disputed → vendor_claim).** These figures do not conflict. They measure different things. "+60%" is Antigravity **daily active users**, from Pichai's ~4–5 Dec post (my fresh search [IV-b]). "+82%" is Antigravity **tokens**, from a separate FourWeekMBA item headlined "Pichai: Neon set a Day-1 API record, Antigravity tokens +82%". Both are unaudited Google claims.
3. **Quantitative table: Neon API price labelled "promotional".** The $3/$15 per 1M input/output tokens is Neon's **standard** paid-tier list price. It is not a promotional rate followed by $4/$20. The "$2/$10 introductory, then $4/$20" schedule belongs to **Argon and Carbon**. Their intro pricing ended on 30 Nov / 1 Dec 2026, which left Neon about 25% cheaper than Carbon from 1 Dec. My fresh search [IV-a] showed this same confusion across launch coverage. Dossier 01 [V2] resolves it with pricing aggregators and Google's Cloud pricing page. The scouting lead's "$3/$15 promotional then $4/$20" is therefore wrong.
4. **ECO-15 / quant table (date and meaning).** The `as_of` date for the 100T-token post should read **2026-12-04/05**. 9to5Google's URL is dated 4 Dec, while most outlets say 5 Dec, probably a time-zone effect. "50% faster than any prior model" refers to **time taken to reach 100T tokens**, not inference speed. No method, baseline or scope was disclosed. One outlet claims the figure excludes consumer-app usage, but that is not in Pichai's quoted text.
5. **ECO-05 (verified as disputed; additional evidence).** FourWeekMBA's AI Mode story is headlined "Google adds Gemini 4 Neon to AI Mode, **opens Carbon to Pro**". That conflicts with Binmage's "Carbon is Ultra-only". The dispute is real. The most likely reconciliation is that Carbon opened to AI Pro in Search AI Mode in early December but stays Ultra-only in the Gemini app. That reconciliation is unconfirmed.
6. **ECO-02 (partial).** My fresh search confirms that the app rollout retires Gemini 3.1 Pro and replaces Argon for AI Pro and Ultra members. It also confirms the picker labels: Hydrogen "everyday help", Neon "Deeper analysis", Carbon "code and complex work". However, the **AI Pro** picker most likely shows Auto/Hydrogen/Neon only, because Carbon was Ultra-first in the app. The statement that "the picker now shows Hydrogen, Neon and Carbon" holds for Ultra, not for every paid subscriber.
7. **ECO-11 (unverified; caveat may be too weak).** Dossier 01 cites the Google Cloud Blog "What's new with the Gemini agent" (2026-12-09) and Constellation Research for the Workspace Gemini agent **running on Gemini 4 Neon**. If that holds, the Neon tie-in is in a Google first-party source and not only in "secondary summaries". I could not re-check this.
8. **Classification hygiene (quant table).**
   - Cloud backlog $560.8B is labelled "confirmed" but sourced to SQ Magazine (secondary). It should be **corroborated** until it is read from the 10-Q. Dossier 07 has the same figure and gives total RPO of $567.7B.
   - Gemini app ~950M MAU (Q2) is labelled "confirmed" but sourced to GuruFocus. It should be **corroborated**. The figure was given on the 22 Jul 2026 Q2 call.
   - Subscriptions, platforms and devices revenue of $14.3B (+11%) is labelled "confirmed" from a transcript aggregator. **Dossier 07 lists the Q3 2026 SP&D figure as unresolved.** Treat it as **unverified** until it is read from Alphabet's release.
   - Alphabet revenue of $127.6B is labelled "confirmed" with an Investing.com source. It is consistent with dossier 07 (+25% YoY), but the cited source is secondary.

### Findings the original researcher missed (ECO-X)

- **ECO-X01 [corroborated]:** Neon's $3/$15 is its standard list price. Argon and Carbon moved from $2/$10 intro pricing to $4/$20 on 2026-12-01. Neon's price advantage within the Gemini 4 family was therefore created partly by **raising Carbon and Argon prices**, not only by Neon's own pricing. [IV-a][X1][X2]
- **ECO-X02 [confirmed, Google]:** Launch surfaces also include **Android Studio**, besides AI Studio and the paid Gemini API. In Antigravity, Neon can act as an **Orchestrator planner paired with Hydrogen as executor**. The API exposes four thinking levels (Low to Extra High). [IV-a]
- **ECO-X03 [vendor_claim]:** Pichai's December post also said Gemini app usage reached an "all-time high", with no metric given. A separate claim said Neon set a **Day-1 API usage record**. Neither came with figures. [IV-b][X3]
- **ECO-X04 [estimate, single secondary]:** Argon is reportedly still GA on Gemini Enterprise Agent Platform, with retirement no earlier than 2027-10-13. Enterprise migration away from Argon will therefore be slower than on the Gemini API. [X4]
- **ECO-X05 [disputed]:** Carbon reportedly opened to AI Pro in Search AI Mode in early December. That would reduce Neon's exclusivity as the "Pro-tier upgrade" model in Search. [X5]
- **ECO-X06 [confirmed, Google]:** A Fairwind-only cyber variant, `gemini-4-neon-cyber-permissive`, exists for vetted cyber defenders. It is a niche distribution channel for Neon that the original dossier did not mention. (Per dossier 01 sources, Google Cloud docs and the Google AI Studio X post; not re-searched.) [X6]

### Independent-verification sources

- [IV-a] Fresh search "Gemini 4 Neon launch Antigravity AI Studio Gemini app Pro Ultra" (2026-12-17). Results seen: "Introducing Gemini 4 Neon", blog.google, 2026-11-18, https://blog.google/innovation-and-ai/models-and-research/gemini-models/introducing-gemini-4-neon/ (plus Japanese, Indian and Indonesian versions); Antigravity blog, https://antigravity.google/blog/gemini-4-neon-in-google-antigravity/ ; Android Headlines, https://androidheadlines.com/2026/11/google-gemini-4-neon-release-pricing-features.html ; TechEnclave, https://techenclave.com/news/items/google-rolls-out-gemini-4-neon-to-ai-pro-and-ultra-subscribers ; TestingCatalog, https://www.testingcatalog.com/google-launches-gemini-4-neon-on-gemini-antigravity-and-apis.md ; Digital Trends, https://digitaltrends.com/computing/google-says-gemini-4-neon-can-hang-with-claude-opus-5-5-and-gpt-6-2-sol-for-less ; 9to5Google, https://9to5google.com/2026/11/18/gemini-4-neon-announcement/
- [IV-b] Fresh search "Pichai Gemini 4 Neon 100 trillion tokens" (2026-12-17). Results seen: FourWeekMBA, https://fourweekmba.com/ai-gemini-4-neon-passed-100t-api-tokens-in-two-weeks-pichai/ ; Digg, https://digg.com/tech/yodvgnrs ; UrduPoint, https://www.urdupoint.com/technology/en/detail/artificial-intelligence/gemini-4-neon-crosses-100-trillion-api-tokens-in-two-weeks-8083.html ; Particle, https://particle.news/story/googles-gemini-4-neon-tops-100-trillion-api-tokens-as-demand-surges ; The Open Press, https://theopenpress.in/article/gemini-4-neon-100-trillion-tokens-two-weeks-pichai and https://theopenpress.in/article/gemini-4-neon-100-trillion-tokens-musk-super-impressive-5-december ; AGI Hunt, https://agihunt.info/en/e/1a243a075ac20b8cbddb6427681 ; Finexus, https://api.finexus.net/api/news/events/2738a674-bf88-4d1e-95ad-380c41ccb6e2/html
- [X1] VentureBeat, "Google makes Gemini 4 Argon broadly available with limited-time low API pricing of $2/$10", 2026-10, https://venturebeat.com/technology/google-makes-gemini-4-argon-broadly-available-with-limited-time-low-api-pricing-of-2-10-per-1m-token (via dossier 01)
- [X2] Neon pricing aggregators and Google Cloud pricing page, https://cloud.google.com/vertex-ai/generative-ai/pricing ; https://pricepertoken.com/pricing-page/model/google-gemini-4-neon (via dossier 01 [V2])
- [X3] 9to5Google, "Gemini 4 Neon pushes usage to all-time highs, Sundar Pichai says", 2026-12-04, https://9to5google.com/2026/12/04/gemini-4-neon-pushes-usage-to-all-time-highs-sundar-pichai-says/ ; FourWeekMBA, https://fourweekmba.com/ai-pichai-neon-set-a-day-1-api-record-antigravity-tok (URL truncated in dossier 04) (via dossiers 01 and 04)
- [X4] FourWeekMBA, "Google retires Gemini 4 Argon 63 days after its release", https://fourweekmba.com/ai-google-retires-gemini-4-argon-63-days-after-its-release/ ; https://qcode.cc/en/gemini-4-argon-deprecation-december-15 (via dossier 01 [V6])
- [X5] FourWeekMBA, "Google adds Gemini 4 Neon to AI Mode, opens Carbon to Pro", https://fourweekmba.com/ai-google-adds-gemini-4-neon-to-ai-mode-opens-carbon-to-pro/ ; Search Engine Roundtable, https://seroundtable.com/google-ai-mode-gemini-4-neon-42681.html (via dossier 01 [V4])
- [X6] Google Cloud, "Developer's guide to Gemini 4 Neon", https://docs.cloud.google.com/gemini-enterprise-agent-platform/models/guides/gemini-4-neon ; Google Cloud Blog, "What's new with the Gemini agent", 2026-12-09, https://cloud.google.com/blog/products/ai-machine-learning/whats-new-gemini-agent (via dossier 01)
