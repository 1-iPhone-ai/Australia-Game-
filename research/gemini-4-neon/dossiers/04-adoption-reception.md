# Workstream 04 — Adoption and Reception (ADO)

Project: Gemini 4 Neon: Google's AI Leadership & Strategic Impact
Information cutoff: 2026-12-17
Method: about 38 web searches. Direct page fetches were blocked by a proxy, so every figure below comes from search-result snippets and summaries of the cited pages. Figures from Google, OpenAI and Anthropic are tagged `vendor_claim` unless an independent party measured them.

---

## Summary

**Baseline (before Neon).** Gemini adoption was already growing fast before Neon launched on 2026-11-18. Google says the Gemini app grew from about 350M monthly active users (MAU) in March 2025 to more than 650M in October 2025, more than 750M in February 2026, more than 900M at I/O in May 2026, and more than 950M in July 2026. It passed 1B (Google's figure) in August to October 2026. First-party API throughput rose from 7B tokens per minute in Q3 2025 to nearly 32B in Q3 2026. Google's monthly tokens across all surfaces reached about 3.2 quadrillion by May 2026. AI Overviews (more than 2.5B monthly users) and AI Mode (more than 1B) were already at billion-user scale. **None of these baseline gains can be credited to Neon.** Independent panels count fewer Gemini users than Google does: Sensor Tower estimated 662M across app and web in May 2026 and 591M for the app alone in Q3 2026. ChatGPT is still the largest consumer assistant, with 1.2B weekly active users (WAU) per OpenAI and an estimated 1.1–1.4B MAU per Sensor Tower.

**After Neon.** Neon's clearest measurable effect is on **developers and paid users**, not the mass consumer base:
- **Google's own signals:** a "Day-1 usage record" on paid APIs, 100T cumulative API tokens within about two weeks (Google says 50% faster than any prior model), Antigravity DAU up more than 60%, and Google AI Ultra subscriptions more than doubled. Pichai credits the Ultra doubling to the Gemini 4 family as a whole, not to Neon alone.
- **OpenRouter (independent but narrow):** Google briefly passed Anthropic in daily spend on 29 November, the first time in 2026. Neon was the #1 coding model by spend in the week of 23 November, with about 17% share.
- **T3 Code:** Gemini models as a group went from 1% to 15% of user turns between 11 November and 1 December.

**Is the gain lasting?** Signs of normalisation appeared by early December, before GPT-6.3 Astra launched on 11 December:
- By 7 December Neon's coding-spend share on OpenRouter had fallen to about 11.9% (#2, behind Claude Opus 5.5 at about 20.1%).
- In overall OpenRouter tokens, Neon ranked about #10 by daily tokens (about 620B on 9 December), far behind cheap open-weight models.
- Enterprise survey data (VentureBeat, November) still had Claude far ahead for coding: 58% vs 20% for GPT and 5% for Gemini.

**Developer sentiment.** Reception was broadly enthusiastic: DHH, Tim Sweeney, Guillermo Rauch, Theo, Zvi Mowshowitz and Simon Willison were positive or interested. Some reviews were more measured, notably Every's "great… on a short leash" and the Hacker News thread. Paying users complained loudly that Antigravity quotas ran out too fast, and Google acknowledged a prompt-cache problem. Many also found the element-themed model naming confusing.

**Consumer reach is gated.** Neon is only for Pro and Ultra subscribers. Free users get Gemini 4 Hydrogen, which became the AI Mode default on 12 November. So Neon's direct effect on the billion-user consumer base is structurally limited.

**Bottom line for this workstream:** Neon produced a real, independently visible jump in developer adoption and a strong positive reputation shift for Google among developers. It has not yet displaced Claude's lead in enterprise coding. Its consumer effect cannot be separated from the broader Gemini 4 and Gemini-app growth trend.

---

## Key Findings

**ADO-01 — Gemini app MAU trajectory, 2024–2026 (pre-Neon baseline).** `vendor_claim` (well corroborated in reporting)
- Court documents: about 90M MAU in October 2024 and about 350M in March 2025 [5].
- More than 650M MAU in Q3 2025, the standalone app only [5][6].
- More than 750M in Q4 2025, reported February 2026 [4].
- More than 900M at I/O on 19 May 2026, up from 400M at I/O 2025 [8].
- More than 950M on the Q2 2026 call on 22 July 2026 [9][10].
- Google said it passed 1B on 11 August 2026, and repeated "1 billion users" in Q3 2026 (28 October 2026) [1][2][3].

All of this predates Neon. Growth was slowing in mid-2026: about +150M between February and May, then about +50M between May and July [10].

**ADO-02 — No post-Neon Gemini app MAU number has been disclosed.** `confirmed` (absence of data)
- Pichai's early-December post says only that Gemini app usage is at an "all-time high". It gives no absolute figure and no definition of usage [11][12][13].
- The latest hard figure is still "1B+" from Q3 2026, which predates Neon [2][3].

**ADO-03 — Independent panels count far fewer Gemini users than Google.** `disputed`
Sensor Tower estimates:
- May 2026, app and web: ChatGPT more than 1.1B MAU, Gemini 662M, Claude 245M [1][14].
- Q3 2026, app only, from a single source: Gemini 591M, ChatGPT 1.4B [14][15].

Google's definition counts anyone who opens and interacts with the app on Android, iOS or the web [5]. The gap is mostly about scope (app-only vs app and web), but it means Google's 1B figure is not independently verified.

**ADO-04 — Google's token-volume disclosures (all surfaces).** `vendor_claim`
Monthly tokens across all surfaces:
- about 9.7T, two years before I/O 2026 (one report says 97T) [8]
- about 480T, May 2025
- about 1.3 quadrillion, October 2025
- about 3.2 quadrillion, I/O May 2026, roughly 7x year over year [16][17][8]

First-party API tokens per minute:
- 7B in Q3 2025 [5]
- more than 10B in Q4 2025 [4]
- more than 16B in Q1 2026 [18]
- about 19B at I/O May 2026 [8]
- 22B in Q2 2026 [9]
- nearly 32B in Q3 2026, more than 4x year over year [2][3]

All of these predate Neon. No updated monthly-token or per-minute figure has been published since Neon launched.

**ADO-05 — Neon-specific API usage milestones.** `vendor_claim`
- Pichai posted that "Neon set a new Day-1 usage record on our paid APIs" (reported around 24 November) [12][19].
- By about 4–5 December, Neon had crossed 100T cumulative tokens on Google's APIs, which Pichai said was "50% faster than any of our prior models" [11][12][13].

These are the strongest Neon-specific adoption claims. They are self-reported, and no denominator or comparison data was published.

**ADO-06 — Antigravity and Ultra subscription growth.** `vendor_claim`
- Pichai reported Antigravity DAU "up over 60%" [11][13]. FourWeekMBA reports Antigravity tokens up 82% [19].
- He said Google AI Ultra paid subscriptions "more than doubled" since the **Gemini 4** launch [11][20].
- Attribution matters: the Ultra doubling covers the whole Gemini 4 family (Argon, Carbon, Hydrogen, Neon) since late September, not Neon alone [13].
- No absolute subscriber counts were given. The last aggregate is 350M paid subscriptions across all Google services in Q1 2026, mostly YouTube and Google One [18].

**ADO-07 — OpenRouter: Google briefly overtook Anthropic in daily spend.** `corroborated`
- On 29 November 2026, OpenRouter reported that users spent more on Google models than on Anthropic models for one day, the first time in 2026 [21][22][23][24].
- Google's share of combined Google-plus-Anthropic spend was reported at 51.5%, up more than 10 points in a week [25].
- Google's daily share rose from about 32% to about 35% on 19 November and about 41% on 21 November. Google had already passed OpenAI in dollar spend after Neon's release [26].
- OpenRouter's head of insights warned against reading too much into one day. Anthropic's weekly share among the four main providers stayed in a 42–54% range from October onward [21][22].

**ADO-08 — OpenRouter coding share: launch spike, then normalisation.** `corroborated` (trajectory) / `disputed` (exact figures)
- **Spike:** Neon was the #1 model by programming spend in the week of 23 November, with about 17% share, edging out Claude Opus 5.5 [27][21].
- **Normalised:** a snapshot through 7 December puts Neon at about 11.9% of coding spend, #2 behind Opus 5.5 at about 20.1% [28][29].
- Neon is listed third in OpenRouter's "Implementation" task category at about 10.8% (the page doesn't label the figure clearly) [30].
- Weekly tokens: about 4.4T in the week through 2 December, up 261% [24]. 9to5Google reports +302% week over week on the closed-model leaderboard [31].

**ADO-09 — Neon is a mid-pack model in overall OpenRouter token volume.** `estimate`
- A third-party tracker ranks Neon about #10 by daily tokens, at about 620B on 9 December 2026 [32].
- Overall token rankings are led by cheap open-weight models. DeepSeek V4.1 Flash leads with 84.6T tokens in the week of 7 December, and 324T over the 30 days to 5 December [30][32].
- Neon's OpenRouter strength is in **spend** (a premium price point) and **coding**, not in raw volume.
- OpenRouter only sees traffic routed through its own marketplace [21][24].

**ADO-10 — T3 Code: Gemini's share of user turns rose sharply after Neon.** `corroborated` (multiple outlets citing one chart)
- Gemini models as a group went from 1% to 15% of T3 Code user turns between 11 November and 1 December 2026. Claude fell from 75% to 61% (some reports say 62%) [29][33][34].
- T3 Code logged about 5M user turns on 1 December [33].
- The chart groups all Gemini models, so headlines saying Neon alone took 15% overstate it [33].
- An earlier 48-hour window showed Gemini's share rising from 1.17% to 5.08% [33].
- Theo claimed T3 Code was "at least 1/4th" of the Neon usage Pichai cited [33].

**ADO-11 — Enterprise surveys: Claude still dominates coding.** `estimate`
- VentureBeat ran five surveys of 459 organisations between 5 and 30 November 2026. 58% rely most on Claude for writing and testing code, 20% on OpenAI GPT and 5% on Gemini [29][35].
- Claude led in each of the five surveys.
- The survey window straddles Neon's launch, so it is mostly a pre-Neon baseline [35].

**ADO-12 — Enterprise adoption: Google's claims and named customers.** `vendor_claim`
- Google Cloud says first-four-day launch volume for Gemini 4 Hydrogen **and** Neon together was more than double that of Gemini 3 Pro [36][37].
- It says customers are putting both models into production for agents, coding, cyber defence and document workflows [37].
- **Salesforce** is the only named Neon customer found. A Salesforce principal engineer says Neon gave "stronger reliability on demanding CRM tasks without increasing cost" [36][38].
- Palo Alto Networks and Accenture are cited for **Hydrogen**, not Neon [37][38].
- Fairwind Programme cyber-defence participants reportedly use Neon to validate security issues and produce root-cause patches [37].
- Google's Workspace "Gemini agent" is described as optimised for Neon [39].
- Pre-Neon enterprise baselines:
  - more than 8M paid Gemini Enterprise seats across more than 2,800 companies (Q4 2025)
  - Gemini Enterprise paid MAU up 40% quarter over quarter in Q1 2026
  - about 80% of Google Cloud customers use its AI products
  - nearly 500 customers each processed more than 1T tokens in a year [18][40][41]

**ADO-13 — Third-party developer tools shipped Neon on day one.** `confirmed`
- GitHub's changelog announced Neon GA in Copilot on 18 November 2026 for the Pro+, Max, Business and Enterprise tiers, across VS Code, JetBrains, Xcode, the CLI, the coding agent and github.com [42].
- Cursor support is reported only by secondary sources [43].
- Neon is also on OpenRouter at $3/$15 per 1M tokens [21].

**ADO-14 — Gemini API developer counts (pre-Neon).** `vendor_claim`
- About 7M developers at I/O 2025 [44].
- More than 8.5M monthly developers at I/O 2026 [8][44].
- More than 9M building monthly across Google's APIs and developer products, per Q2 2026 remarks [44].
- A Cloud Next 2026 write-up cites "13M developers". That likely uses a different measure, so it is **disputed** [44].
- No post-Neon developer count has been disclosed.

**ADO-15 — AI Overviews and AI Mode are already at billion-user scale; Neon is a paid add-on there.** `vendor_claim` (user counts) / `corroborated` (rollout)
- AI Overviews: about 2B monthly users in July 2025, more than 2.5B at I/O 2026 [45].
- AI Mode: more than 100M monthly users in the US and India in July 2025, more than 1B by May 2026 [45].
- Neon reached AI Mode around 3–4 December 2026 for AI Pro and Ultra subscribers only, rolled out gradually and globally, and selectable from the "+" menu [46][47].
- **Hydrogen remains the default** for everyone, and the default for free users since 12 November [46][47].
- Chrome's "Ask Gemini" got Neon for Pro and Ultra on 2 December [46].
- Neon's contribution to Search usage is therefore limited to the paid subset. Google has published no Neon-in-Search usage figure.

**ADO-16 — Consumer access gating limits Neon's direct reach.** `corroborated`
- Free and Google AI Plus users cannot use Neon in the Gemini app. Free users reach Hydrogen through Auto routing [48][49].
- The Gemini API has no free tier for Neon [48][50].
- Some Pro users reported that Neon did not appear even after subscribing, in a Google support thread [48].
- Inference: Neon is a premium and developer product, so most of the billion-plus Gemini and Search users interact with Hydrogen, not Neon.

**ADO-17 — App store rankings: strong in 2026 overall, with a modest peak around launch.** `corroborated`
- Apple's 2026 US annual chart (published 9 December) ranks Gemini #2 among free iPhone apps, behind ChatGPT and up from #10 in 2025 [51][52].
- A third-party tracker shows Gemini peaking at #6 in the US Top Free chart on 18 November, Neon's launch day, and still #6 on 25 November [51].
- Gemini briefly topped the US App Store in September 2025, driven by Nano Banana and not by a model upgrade [53].
- No November 2026 download totals were found.

**ADO-18 — ChatGPT and Claude comparison figures.** `vendor_claim` (OpenAI) / `estimate` (Claude)
- ChatGPT WAU: 400M in February 2025, about 900M in February 2026, and 1.2B per Sam Altman at DevDay on 29 September 2026. OpenAI publishes weekly users only [54][55].
- Anthropic has published no consumer MAU. Estimates range from about 111M web visitors to more than 270M MAU depending on method. The most-cited estimate is Sensor Tower's 245M (May 2026) [56][57].
- The Gemini app (1B MAU per Google) and ChatGPT (1.2B WAU) use different metrics and are **not directly comparable**.

**ADO-19 — Search-interest data does not show a Neon-driven surge.** `estimate`
- Google's 2026 Year in Search (data through 23 November) lists no AI chatbot in the global or US top lists [58][59].
- Gemini led the Philippines' overall list. Gemini and Claude appear in several regional lists, including Saudi Arabia, Egypt and India [58][59].
- A pre-Neon US 52-week comparison gives average weekly interest of about 75.7 for ChatGPT, 5.8 for Gemini and 4 for Claude [59].
- No Neon-period Google Trends comparison was found (see Unresolved Questions).

**ADO-20 — High-profile developer praise, a big part of the launch narrative.** `corroborated`
- DHH called Neon "crazy good" and said he was running it on 6 systems at once [60].
- Tim Sweeney called it "amazing" and "wildly intelligent", and said it helped him rethink a problem linking set theory to type systems [60][61][62].
- Guillermo Rauch had an AI review his coding sessions, and it picked Neon over Opus. This detail is single-sourced [60].
- Sriram Krishnan (a16z) called Neon his go-to model. Martin Casado also praised it [63][64].
- Theo (t3.gg) gave a very positive review and called it the first Gemini model "good enough to deserve a functioning platform" [63].
- One aggregator puts the posts at about 2.9M combined views [64].
- These are influencer endorsements, so they show attention more than lasting usage.

**ADO-21 — Independent reviewers: positive but qualified.** `corroborated`
- **Zvi Mowshowitz:** "potentially really good". He said Neon solved the hardest problems he could throw at it, clearing a bar not even Claude Fable 5.2 had cleared. He also flagged a dissenting Sophron Research benchmark ("if this replicates it seems really bad") [65].
- **Simon Willison:** added Neon to llm-gemini on day one. He found its pelican outputs better than Hydrogen's and worse than Carbon's, used it successfully for an SVG poster with web-searched data, and said Neon makes Gemini 4 pricing "even more confusing" [66][67][68].
- **Every:** "Mini Vibe Check" says to use Neon "for work we can steer". The essay "Google's Neon Is Great… On a Short Leash" says Every's team "can't agree whether it deserves" the hype [69][70].
- **Ethan Mollick:** found no Neon-specific post. He gave positive pre-launch remarks on Gemini 4 generally [71].
- **Latent Space:** no Neon coverage found.

**ADO-22 — Hacker News reception: interested but sceptical.** `corroborated`
- The launch thread drew 1,068 points (one aggregator) or 545 points and 503 comments (another snapshot) [72][73].
- Commenters said Neon was "almost as good as Opus 5.5". Others suspected "benchmaxxing" (17 of 19 benchmarks ahead of Opus), pointed to "doofus" errors, and criticised the naming matrix [72].
- A claim that Neon was "#1 on the Models Engineering Index" was challenged because Neon had been tested on only 3 of the index's 8 benchmarks [72].

**ADO-23 — Main complaint: Antigravity quota burn and prompt caching.** `corroborated`
- Paying Pro and Ultra users reported Neon draining Antigravity weekly and 5-hour quotas very quickly, sometimes in a single review prompt or within 15 minutes [74][75][76][77].
- Theo said Neon burned limits about 3x faster [63].
- Antigravity head Varun Mohan acknowledged a low cache hit rate on 21 November. Google expanded the cache pool, expected roughly a 4% hit-rate improvement (enabling at least 20% more work per quota), and reset quotas [77].
- Complaints continued after the fix [77][78].
- Google publishes no Neon quota numbers. Antigravity reportedly caps Neon at 512k context, against 1M in the API [74][79].
- This is the most consistent negative theme and a risk to keeping developers.

**ADO-24 — Quality and reliability caveats from hands-on reviews.** `corroborated` (theme) / `estimate` (specifics)
Problems reported:
- A Fitbit app coded against an API Google had retired.
- A container symlink-escape vulnerability.
- Overconfident claims that tasks were complete [63][80].
- Heavy "thinking" on short tasks, which raises cost. Flavio Copes found the low effort setting still correct at less than half the cost of high [81].

Positive reports:
- One developer reported about $0.67 per coding turn on Neon vs $1.57 on Opus, and about 30% faster [82].
- TrueStandard found 0 of 127 fabricated citations [83].

A caution on hallucination figures: Google's own report gives Neon a 14.4% hallucination rate on AA-Omniscience [83]. That measures something different from TrueStandard's citation test.

**ADO-25 — Benchmark standing as reported in reception coverage.** `corroborated` (AA score) / `disputed` (rank)
- Artificial Analysis Intelligence Index: Neon (xhigh) scores 61, third overall behind GPT-6.2 Astra and Claude Fable 5.2, and ahead of Opus 5.5 (59) and GPT-6.2 Sol (57) [84][85][63].
- Zvi puts Neon 1 point behind 6.2 Astra and 4 behind Fable 5.2 [65].
- Artificial Analysis' comparison page shows 62 in one table [85].
- LMArena text: Neon (High) about 1523, behind Carbon (about 1539) and Argon (about 1528). WebDev rank is 5 or 7 depending on tracker. A 15 December snapshot shows GPT-6.3 Astra taking #1 on several boards [86][87].
- Google's claim that Neon beats Opus 5.5 and GPT-6.2 Sol is consistent with Artificial Analysis. It does **not** make Neon the overall #1.

**ADO-26 — Naming and pricing confusion is a recurring reception theme.** `corroborated`
- The Register says the element naming "doesn't reveal a clear ranking" [88].
- Simon Willison and many Hacker News commenters made the same point [66][72].
- Neon replaced Argon in the Gemini app's "Deeper analysis" slot [84][89].
- This friction may slow enterprise model selection (inference).

**ADO-27 — Launch-week enthusiasm vs lasting usage.** `inference`
Basis: ADO-07 to ADO-11.
- Every independent usage series shows a sharp spike in Neon's first 1–2 weeks (OpenRouter coding share about 17%; T3 Code Gemini share 1% to 15%).
- Partial retreat followed by 7–9 December (OpenRouter coding share about 11.9% at #2; about #10 by daily tokens).
- The lead over Anthropic in daily spend lasted a single day.
- GPT-6.3 Astra (11 December) and Claude Fable 5.2 (9 November) are active competitors, and LMArena trackers show Astra taking several #1 positions by 15 December [86].
- Evidence so far shows a **real step-up in Google's developer mindshare and share, from a low base**. It does not yet show a lasting leadership position. Data covering less than one month cannot settle the question.

**ADO-28 — Neon vs the broader Gemini 4 and Alphabet trends.** `inference`
- Most headline adoption metrics predate Neon: 1B+ app MAU, 3.2 quadrillion monthly tokens, 32B tokens per minute, 2.5B AI Overviews users, 1B AI Mode users.
- Some post-launch claims mix Neon with Hydrogen or the whole Gemini 4 family: Ultra subscriptions more than 2x, Cloud launch volume more than 2x Gemini 3 Pro.
- Only these metrics can be credited to Neon specifically: the Day-1 API record, 100T tokens in about two weeks, OpenRouter coding share, and (partly) T3 Code share.
- Neon's distinct contribution is concentrated in **paid developer and API usage**.

---

## Quantitative Data

| # | Metric | Entity | Value | Unit | As of | Classification | Source |
|---|---|---|---|---|---|---|---|
| 1 | Gemini app MAU | Gemini app | 90 | million | 2024-10 | confirmed (court docs, via press) | [5] |
| 2 | Gemini app MAU | Gemini app | 350 | million | 2025-03 | confirmed (court docs, via press) | [5] |
| 3 | Gemini app MAU | Gemini app | 400 | million | 2025-05 (I/O 2025) | vendor_claim | [8] |
| 4 | Gemini app MAU | Gemini app | 650 | million | 2025-10-29 (Q3'25) | vendor_claim | [5][6] |
| 5 | Gemini app MAU | Gemini app | 750 | million | 2026-02-04 (Q4'25) | vendor_claim | [4] |
| 6 | Gemini app MAU | Gemini app | 900 | million | 2026-05-19 (I/O) | vendor_claim | [8] |
| 7 | Gemini app MAU | Gemini app | 950 | million | 2026-07-22 (Q2'26) | vendor_claim | [9][10] |
| 8 | Gemini app MAU | Gemini app | 1000 | million | 2026-08-11 / 2026-10-28 | vendor_claim | [1][2][3] |
| 9 | Gemini MAU (app+web, panel) | Gemini | 662 | million | 2026-05 | estimate (Sensor Tower) | [14] |
| 10 | Gemini MAU (app-only, panel) | Gemini | 591 | million | 2026-Q3 | estimate (Sensor Tower, single source) | [15] |
| 11 | API tokens per minute | Google 1P models | 7 | billion/min | 2025-Q3 | vendor_claim | [5] |
| 12 | API tokens per minute | Google 1P models | 10 | billion/min | 2025-Q4 | vendor_claim | [4] |
| 13 | API tokens per minute | Google 1P models | 16 | billion/min | 2026-Q1 | vendor_claim | [18] |
| 14 | API tokens per minute | Google 1P models | 19 | billion/min | 2026-05 (I/O) | vendor_claim | [8] |
| 15 | API tokens per minute | Google 1P models | 22 | billion/min | 2026-Q2 | vendor_claim | [9] |
| 16 | API tokens per minute | Google 1P models | 32 | billion/min (approx.) | 2026-Q3 | vendor_claim | [2][3] |
| 17 | Monthly tokens, all surfaces | Google | 480 | trillion/month | 2025-05 | vendor_claim | [16][17] |
| 18 | Monthly tokens, all surfaces | Google | 1.3 | quadrillion/month | 2025-10 | vendor_claim | [16][17] |
| 19 | Monthly tokens, all surfaces | Google | 3.2 | quadrillion/month | 2026-05 | vendor_claim | [16][17][8] |
| 20 | Neon cumulative API tokens | Gemini 4 Neon | 100 | trillion | ~2026-12-04 | vendor_claim | [11][12] |
| 21 | Neon speed to 100T vs prior models | Gemini 4 Neon | 50 | % faster | ~2026-12-04 | vendor_claim | [11] |
| 22 | Antigravity DAU growth | Google Antigravity | 60 | % (more than) | ~2026-12-04 | vendor_claim | [11][13] |
| 23 | Google AI Ultra paid subs growth since Gemini 4 launch | Google AI Ultra | 2 | x (more than) | ~2026-12-04 | vendor_claim | [11][20] |
| 24 | Paid subscriptions (all Google) | Alphabet | 350 | million | 2026-Q1 | vendor_claim | [18] |
| 25 | Monthly developers on Google models | Gemini API/tools | 7 | million | 2025-05 | vendor_claim | [44] |
| 26 | Monthly developers on Google models | Gemini API/tools | 8.5 | million | 2026-05 | vendor_claim | [8][44] |
| 27 | Monthly developers on Google models | Gemini API/tools | 9 | million (more than) | 2026-07 | vendor_claim | [44] |
| 28 | AI Overviews monthly users | Google Search | 2.5 | billion (more than) | 2026-05 | vendor_claim | [45] |
| 29 | AI Mode monthly users | Google Search | 1 | billion (more than) | 2026-05 | vendor_claim | [45] |
| 30 | Gemini Enterprise paid seats | Gemini Enterprise | 8 | million (more than) | 2026-02 (Q4'25) | vendor_claim | [40] |
| 31 | Gemini Enterprise customer companies | Gemini Enterprise | 2800 | companies (more than) | 2026-02 (Q4'25) | vendor_claim | [40] |
| 32 | Gemini Enterprise paid MAU growth QoQ | Gemini Enterprise | 40 | % | 2026-Q1 | vendor_claim | [18] |
| 33 | Customers processing >1T tokens/yr | Google Cloud | 500 | customers (nearly) | 2026-10 | vendor_claim | [41] |
| 34 | Google share of Google+Anthropic OpenRouter spend | Google | 51.5 | % | 2026-11-29 | corroborated (OpenRouter data via press) | [25] |
| 35 | Anthropic weekly spend share range among 4 providers | Anthropic on OpenRouter | 42–54 | % (range) | 2026-10 to 2026-11 | corroborated | [21] |
| 36 | Neon share of OpenRouter programming spend | Gemini 4 Neon | 17 | % | week of 2026-11-23 | corroborated | [27][21] |
| 37 | Neon share of OpenRouter coding spend | Gemini 4 Neon | 11.9 | % | 2026-12-07 | estimate (single tracker) | [28][29] |
| 38 | Opus 5.5 share of OpenRouter coding spend | Claude Opus 5.5 | 20.1 | % | 2026-12-07 | estimate (single tracker) | [29] |
| 39 | Neon weekly OpenRouter tokens | Gemini 4 Neon | 4.4 | trillion/week | week to 2026-12-02 | estimate | [24] |
| 40 | Neon weekly OpenRouter token growth | Gemini 4 Neon | 261 | % WoW | week to 2026-12-02 | estimate | [24] |
| 41 | Neon daily OpenRouter tokens | Gemini 4 Neon | 620 | billion/day (approx.) | 2026-12-09 | estimate (tracker; rank ~#10) | [32] |
| 42 | Top OpenRouter model weekly tokens | DeepSeek V4.1 Flash | 84.6 | trillion/week | week of 2026-12-07 | confirmed (OpenRouter page) | [30] |
| 43 | Gemini share of T3 Code user turns | Gemini models (all) | 15 | % (from 1%) | 2026-12-01 | corroborated (one chart, many outlets) | [33][29] |
| 44 | Claude share of T3 Code user turns | Claude models | 61 | % (from 75%) | 2026-12-01 | corroborated (some say 62%) | [33][29] |
| 45 | T3 Code daily user turns | T3 Code | 5 | million (approx.) | 2026-12-01 | estimate | [33] |
| 46 | Orgs relying most on Claude for coding | Anthropic | 58 | % of 459 orgs | 2026-11 (5–30 Nov) | estimate (VentureBeat survey) | [35] |
| 47 | Orgs relying most on GPT for coding | OpenAI | 20 | % of 459 orgs | 2026-11 | estimate (VentureBeat survey) | [35] |
| 48 | Orgs relying most on Gemini for coding | Google | 5 | % of 459 orgs | 2026-11 | estimate (VentureBeat survey) | [35] |
| 49 | Gemini rank, Apple US annual top free iPhone apps | Gemini app | 2 | rank (up from 10 in 2025) | 2026-12-09 | confirmed (Apple chart via press) | [51][52] |
| 50 | Gemini peak US App Store Top Free rank in Nov | Gemini app | 6 | rank | 2026-11-18 | estimate (tracker) | [51] |
| 51 | ChatGPT weekly active users | ChatGPT | 1.2 | billion | 2026-09-29 | vendor_claim | [54][55] |
| 52 | ChatGPT weekly active users | ChatGPT | 400 | million | 2025-02 | vendor_claim | [55] |
| 53 | ChatGPT MAU (app+web, panel) | ChatGPT | 1.1 | billion (more than) | 2026-05 | estimate (Sensor Tower) | [14] |
| 54 | ChatGPT MAU (panel) | ChatGPT | 1.4 | billion | 2026-Q3 | estimate (Sensor Tower, single source) | [15] |
| 55 | Claude MAU (app+web, panel) | Claude | 245 | million | 2026-05 | estimate (Sensor Tower) | [14][56] |
| 56 | Neon AA Intelligence Index score (xhigh) | Gemini 4 Neon | 61 | index points | 2026-11-18 | corroborated (AA; one AA table shows 62) | [84][85] |
| 57 | Neon LMArena text score (High) | Gemini 4 Neon | 1523 | Elo (approx.) | 2026-11-22 / 12-15 | estimate (tracker) | [86] |
| 58 | Neon LMArena WebDev score (xhigh) | Gemini 4 Neon | 1765 | Elo (rank 5; other tracker 1759 / rank 7) | 2026-12 | disputed | [86][87] |
| 59 | HN launch thread points | Gemini 4 Neon | 1068 | points (other snapshot: 545) | 2026-11 | disputed | [72][73] |
| 60 | Combined views of DHH/Sweeney/Casado posts | Gemini 4 Neon | 2.9 | million views | 2026-11 | estimate (aggregator) | [64] |
| 61 | Neon cost per coding turn vs Opus | Gemini 4 Neon / Opus 5.5 | 0.67 vs 1.57 | USD per turn | 2026-11 | estimate (single developer) | [82] |
| 62 | Fabricated citations, TrueStandard test | Gemini 4 Neon | 0 of 127 | citations | 2026-11-19 | estimate (single outlet) | [83] |
| 63 | AA-Omniscience hallucination rate (Google report) | Gemini 4 Neon | 14.4 | % | 2026-11 | vendor_claim | [83] |
| 64 | Antigravity Neon context cap | Gemini 4 Neon in Antigravity | 512 | thousand tokens (vs 1M API) | 2026-11/12 | estimate (third-party blog) | [74][79] |
| 65 | Expected cache hit-rate improvement after fix | Antigravity | 4 | % (→ ≥20% more work per quota) | 2026-11-21 | vendor_claim | [77] |

---

## Pre-release vs post-release observations

| Dimension | Pre-Neon baseline (before 2026-11-18) | Post-Neon (2026-11-18 to 2026-12-17) | Attribution to Neon |
|---|---|---|---|
| Gemini app MAU | 1B+ (Google, Aug–Oct 2026); 591–662M (Sensor Tower) | "All-time high" usage, no number | Weak: no number; Gemini 4 family and Hydrogen also launched |
| API throughput | ~32B tokens/min (Q3 2026) | Neon 100T cumulative tokens in about 2 weeks; Day-1 paid-API record | Strong (Neon-specific), but vendor_claim |
| Paid consumer subs | 350M all-Google paid subs (Q1); "strongest quarter for consumer AI plans" | Ultra subs more than 2x since the Gemini 4 launch | Partial: Gemini 4 family, Argon onward |
| Antigravity | n/a | DAU more than 60% up; heavy quota complaints | Strong (Neon became the default) |
| OpenRouter | Google behind Anthropic and OpenAI in spend; Anthropic 42–54% weekly share | Google passes OpenAI, then Anthropic for one day (29 Nov); Neon #1 in coding spend (~17%), then ~11.9% at #2 by 7 Dec | Strong for the spike; lasting effect unproven |
| T3 Code | Gemini ~1% of turns (11 Nov) | Gemini 15% (1 Dec); Claude 75%→61% | Mostly Neon, but the chart groups all Gemini models |
| Enterprise coding preference | VentureBeat Nov surveys: Claude 58 / GPT 20 / Gemini 5 | No post-launch survey yet | Too early to tell |
| Enterprise deployments | 8M+ Gemini Enterprise seats; ~80% of Cloud customers use AI | Hydrogen+Neon launch volume more than 2x Gemini 3 Pro; Salesforce Neon evaluation | Shared with Hydrogen |
| Search | AI Overviews 2.5B+, AI Mode 1B+; Hydrogen default from 12 Nov | Neon in AI Mode for Pro/Ultra from ~3–4 Dec | Marginal (paid opt-in only) |
| App store | Gemini #10 in Apple's 2025 annual list | #2 in Apple's 2026 annual list; peak #6 US Top Free on 18 Nov | Weak: annual rank reflects the full year |
| Sentiment | Gemini 4 Argon launch drew "benchmark performance debate"; Gemini seen as lagging Claude for coding | Wave of influencer praise; HN scepticism; quota and naming complaints | Strong (Neon-specific) |

---

## Contradictions

1. **Gemini user count.** Google reports 1B+ MAU (Q3 2026). Sensor Tower estimates 662M (app and web, May 2026) and 591M (app only, Q3 2026, single source). The two differ in scope and method [1][14][15].
2. **"Tripled" in Q2 2026.** TechCrunch says Gemini *users* tripled year over year. TechRepublic and Thairath say *daily active users* tripled [9][10].
3. **OpenRouter coding share.** About 17% and #1 (week of 23 November) vs about 11.9% and #2 behind Opus 5.5 (7 December). These are likely different windows, but the sources don't reconcile them. Weekly token growth is reported as +261% [24] or +302% [31].
4. **Claude's T3 Code share on 1 December:** 61% vs 62% [33].
5. **Developer counts.** 8.5M (I/O, May 2026) and 9M+ (Q2) vs a "13M developers" figure attributed to Cloud Next 2026 [44].
6. **Artificial Analysis score.** Neon is 61 in AA's launch article but 62 in an AA comparison table. Argon is 53 at launch vs 50 in a later table [85].
7. **Competitor naming.** The scouting lead cites "GPT-6.2 Sol". Reception coverage cites both GPT-6.2 Sol (Digital Trends, AA score 57) and GPT-6.2 Astra (TNW: Neon ranks behind it). Both appear to exist. GPT-6.2 Astra launched on 17 November and GPT-6.3 Astra on 11 December [84][63][90]. One search summary did not recognise GPT-6.3 Astra, but VentureBeat, MacRumors and OpenAI's release notes confirm it [90].
8. **Hacker News engagement:** 1,068 points vs 545 points and 503 comments, from different snapshots [72][73].
9. **Date of Pichai's posts.** The Day-1 record post is dated about 24 November. The 100T and all-time-high post is dated 4 or 5 December, depending on the source [11][12].
10. **Release date.** One source says 15 November. The consensus, including the GitHub changelog and Google's blog, is 18 November [42].
11. **LMArena WebDev rank:** 5 (1765) vs 7 (1759) [86][87].
12. **Carbon access in AI Mode:** Ultra-only vs expanded to Pro in early December [46].

---

## Limitations

- Direct fetches were blocked, so all evidence comes from search-engine summaries of the cited pages. Exact wording, tables and charts (OpenRouter, the T3 Code chart, the Alphabet 8-K) could not be checked directly.
- Nearly all of Google's adoption figures are self-reported and unaudited. Definitions vary (MAU vs "users", tokens per minute vs tokens per month, API-only vs all surfaces).
- OpenRouter is a narrow, developer-skewed marketplace. It does not reflect direct Google API, Vertex, Bedrock or Azure traffic.
- T3 Code is a single developer tool with an enthusiast user base. Its chart groups all Gemini models.
- The post-release window is under 30 days. It covers no full earnings quarter, so nothing after Neon has been disclosed in audited or earnings-call form.
- Many search results come from SEO and statistics aggregator sites with inconsistent dates, which I discounted. Quantitative claims rely on primary or press sources where possible.
- No Google Trends time series for November–December 2026 was retrieved.
- Sentiment evidence (X posts, HN, influencer praise) is anecdotal and prone to selection bias.

---

## Unresolved Questions

1. Post-Neon Gemini app MAU or DAU: no absolute figure since Q3 2026. It will likely come with Q4 2026 earnings in early February 2027.
2. Neon's share of Google's total API tokens per minute, and any updated monthly token total (after 3.2 quadrillion).
3. Absolute Google AI Ultra and AI Pro subscriber counts, and how much of the Ultra doubling is due to Neon rather than Argon, Carbon or Hydrogen.
4. Neon's OpenRouter share after GPT-6.3 Astra (from 11 December onward). No post-Astra Neon figure was found.
5. Google Trends comparison of "Gemini" vs "ChatGPT" vs "Claude" for November–December 2026.
6. Sensor Tower, Similarweb or Appfigures data for Gemini downloads and MAU in November and December 2026, and whether Neon moved consumer metrics at all.
7. Named enterprise Neon customers beyond Salesforce's evaluation, and whether any large production contracts cite Neon specifically.
8. Antigravity DAU absolute numbers, and whether quota complaints led to churn.
9. Any post-launch enterprise survey (VentureBeat, Menlo, a16z) showing whether Gemini's 5% coding share moved.
10. Whether the Sophron Research negative result on Neon replicates.
11. Whether Ethan Mollick or Latent Space published Neon-specific evaluations (none found).
12. AI Mode usage attributable to Neon: Google has published no number.

---

## Sources

1. Gemini Statistics 2026 (aggregated Google figures; Sensor Tower May 2026) — usecarly.com / getairefs.com / growthcentr.com — 2026 — https://www.usecarly.com/blog/gemini-statistics/ ; https://getairefs.com/blog/gemini-statistics/ ; https://www.growthcentr.com/google-gemini-statistics-2026/
2. Alphabet Announces Third Quarter 2026 Results (earnings release PDF) — Alphabet — 2026-10-28 — https://s206.q4cdn.com/479360582/files/doc_news/2026/Oct/28/attachments/2026q3-alphabet-earnings-release.pdf
3. Alphabet Q3 2026: revenue up 25%, Google Cloud up 103%, first-party model APIs near 32B tokens per minute — AICoder — 2026-10-28 — https://aicoder.com/news/news-20261028-alphabet-q3-2026-google-cloud-103-percent-32b-tokens-per-minute-gemini-app-1b-users ; also CNBC https://www.cnbc.com/2026/10/28/alphabet-googl-earnings-q3-2026.html and GuruFocus https://www.gurufocus.com/news/9149651/alphabet-inc-goog-q3-2026-earnings-call-highlights-cloud-revenue-doubles-gemini-hits-1-billion-users-and-capex-surges-toward-205-billion
4. Q4 earnings call: Remarks from our CEO (Q4 2025) — Google blog — 2026-02-04 — https://blog.google/inside-google/message-ceo/alphabet-earnings-q4-2025/
5. Gemini app 650 million users — 9to5Google — 2025-10-29 — https://9to5google.com/2025/10/29/gemini-app-650-million-users/ ; Q3 2025 CEO remarks https://blog.google/inside-google/message-ceo/alphabet-earnings-q3-2025/
6. Pichai Says Gemini App Has 650 Million — PYMNTS — 2025-10 — https://www.pymnts.com/news/2025/pichai-says-alphabet-is-firmly-in-the-generative-ai-era/
7. (reserved)
8. I/O 2026: Welcome to the agentic Gemini era — Google blog — 2026-05-19 — https://blog.google/intl/en-in/company-news/technology/sundar-pichai-io-2026/ ; Digit, "Sundar Pichai gave numbers to explain rapid AI adoption" — https://www.digit.in/features/general/google-io-2026-sundar-pichai-gave-numbers-to-explain-rapid-ai-adoption
9. Google Says Gemini Reaches 950 Million Monthly Users — TechRepublic — 2026-07 — https://www.techrepublic.com/article/news-google-gemini-950-million-monthly-users-alphabet-earnings/ ; Q2 2026 CEO remarks https://blog.google/company-news/inside-google/message-ceo/alphabet-earnings-q2-2026/
10. Google closes in on another billion-user product with Gemini — TechCrunch — 2026-07-23 — https://techcrunch.com/2026/07/23/google-closes-in-on-another-billion-user-product-with-gemini/ ; Unite.AI https://www.unite.ai/?p=438135
11. Gemini 4 Neon pushes usage to all-time highs, Sundar Pichai says — 9to5Google — 2026-12-04 — https://9to5google.com/2026/12/04/gemini-4-neon-pushes-usage-to-all-time-highs-sundar-pichai-says/
12. Gemini 4 Neon boosts Google AI usage to record highs; paid subscribers more than double — DigitalToday — 2026-12 — https://www.digitaltoday.co.kr/en/view/135802/gemini-4-neon-boosts-google-ai-usage-to-record-highs-paid-subscribers-more-than-double
13. Gemini 4 Neon Usage Hits "All Time Highs," Says Pichai — iTechify — 2026-12-06 — https://itechify.com/2026/12/06/gemini-4-neon-usage-all-time-highs-pichai/
14. Sensor Tower: Claude grows 1,260 percent, but ChatGPT still leads — Trending Topics — 2026 — https://www.trendingtopics.eu/sensor-tower-claude-growth-chatgpt-gemini/ ; Sensor Tower State of AI 2026 — https://sensortower.com/press/sensor-tower-state-of-ai-2026-report-global-time-spent-on-generative-ai-apps-projected-to-more-than-double-year-over-year
15. ChatGPT vs Gemini users / Sensor Tower Q3 2026 summaries — chartrival.com / commandlinux.com — 2026 — https://chartrival.com/tech/articles/chatgpt-vs-gemini-users ; https://commandlinux.com/statistics/chatgpt-vs-gemini-vs-claude-usage-market-share/
16. Google processes over 3.2 quadrillion tokens monthly — Crypto Briefing — 2026-05 — https://cryptobriefing.com/google-3-2-quadrillion-tokens-monthly/
17. Google Reports 3.2 Quadrillion Monthly Tokens at I/O 2026 — TechJack Solutions — 2026-05 — https://techjacksolutions.com/ai-brief/google-reports-32-quadrillion-monthly-tokens-at-io-2026-the/
18. Q1 2026 earnings call: Remarks from our CEO — Google blog — 2026-04-29 — https://blog.google/company-news/inside-google/message-ceo/alphabet-earnings-q1-2026/ ; transcript https://s206.q4cdn.com/479360582/files/doc_events/2026/Apr/29/2026_Q1_Earnings_Transcript.pdf
19. Pichai: Neon Set a Day-1 API Record, Antigravity Tokens +82% — FourWeekMBA — 2026-11 — https://fourweekmba.com/ai-pichai-neon-set-a-day-1-api-record-antigravity-tokens-82/
20. Google AI Ultra Subs Have Doubled…, Antigravity's DAUs Are Up 60%: Sundar Pichai — OfficeChai — 2026-12 — https://officechai.com/ai/google-ai-ultra-subs-have-doubled-since-geminis-launch-antigravitys-daus-are-up-60-sundar-pichai/
21. Google overtakes Anthropic on OpenRouter — The New Stack — 2026-11/12 — https://thenewstack.io/google-overtakes-anthropic-openrouter/
22. Google overtakes Anthropic in AI model spending for the first time in 2026, OpenRouter finds — Tech Startups — 2026-11-30 — https://techstartups.com/2026/11/30/google-overtakes-anthropic-in-ai-model-spending-for-the-first-time-in-2026-openrouter-finds/
23. Google, with its successful Gemini 4 Neon, has overtaken Anthropic in spending — GIGAZINE — 2026-12-01 — https://gigazine.net/gsc_news/en/20261201-google-overtook-anthropic/
24. Google surpasses Anthropic on OpenRouter for the first time in 2026 — Radar Digital — 2026-12 — https://www.radardigital.ai/en/articles/google-surpasses-anthropic-openrouter-2026/
25. Gemini 4 Neon gives Google 51.5% of OpenRouter spend — AI Matter — 2026-12-01 — https://aimatter.in/2026/12/01/gemini-4-neon-gives-google-51-5-of-openrouter/
26. Users Spend More On Google Models Than Anthropic Models On OpenRouter For First Time In 2026 / Google Passes OpenAI On Dollar Spend — OfficeChai — 2026-11/12 — https://officechai.com/ai/users-spent-more-on-google-models-than-anthropic-models-on-openrouter-for-first-time-in-2026/ ; https://officechai.com/ai/google-passes-openai-on-dollar-spend-on-openrouter-after-gemini-4-neon-release/
27. Gemini 4 Neon Becomes Top Coding Model On OpenRouter For The First Time — OfficeChai — 2026-11/12 — https://officechai.com/ai/gemini-4-neon-becomes-top-coding-model-on-openrouter-for-the-first-time/
28. Gemini 4 Neon vs Claude: What OpenRouter Data Says About the Developer Switch — i10x — 2026-12 — https://i10x.ai/news/gemini-4-neon-vs-claude-openrouter-coding-spend-share-developer-switch
29. Gemini 4 Neon is gaining ground with developers, but Claude led Gemini 58% to 5% for coding in VB's November surveys — VentureBeat — 2026-12 — https://venturebeat.com/orchestration/gemini-4-neon-is-gaining-ground-with-developers-but-claude-led-gemini-58-to-5-for-coding-in-vbs-november-surveys
30. LLM Rankings — OpenRouter — data through 2026-12-15 — https://openrouter.ai/rankings
31. Gemini 4 Neon has Google going from cooked to cooking — 9to5Google — 2026-12-03 — https://9to5google.com/2026/12/03/gemini-4-neon-has-google-going-from-cooked-to-cooking/
32. OpenRouter Rankings (Dec 2026): Daily Token Usage — tokenmaxxing.com — 2026-12 — https://tokenmaxxing.com/openrouter-rankings
33. Report: Gemini user-turn share in T3 Code rose to 15% — Neoteo — 2026-12 — https://www.neoteo.com/en/report-puts-gemini-models-at-15-of-t3-code-user-turns ; Theo on X https://x.com/theo/status/2129019345829499040 ; Sulat https://news.sulat.com/2026/11/22/t3-code-neon-usage/
34. Google's Gemini 4 Neon Hits 15% T3 Code Share as Claude Drops to 61% — Archynewsy — 2026-12 — https://www.archynewsy.com/googles-gemini-4-neon-hits-15-t3-code-share-as-claude-drops-to-61/
35. Claude leads Gemini 58% to 5% in enterprise coding, VentureBeat surveys find — Crypto Briefing / Let's Data Science — 2026-12 — https://cryptobriefing.com/claude-leads-gemini-enterprise-coding-surveys/ ; https://letsdatascience.com/news/claude-leads-gemini-58-to-5-in-venturebeat-coding-survey-0fb97eda
36. How enterprises are scaling agentic work with Gemini 4 Hydrogen and Neon on Google Cloud (summary of Google Cloud blog) — onairtoday / digestai — 2026-11/12 — https://onairtoday.com/article/how-enterprises-scaling-agentic-work-gemini-4-hydrogen-neon-google-cloud-dwltq0 ; https://digestai.news/story/google-cloud-launches-gemini-4-hydrogen-and-neon-for-enterprise-agents
37. Google Cloud says Gemini 4 gains traction in enterprise — SecurityBrief — 2026-12 — https://securitybrief.news/story/google-cloud-says-gemini-4-gains-traction-in-enterprise ; https://securitybrief.com.au/story/google-cloud-says-gemini-4-gains-traction-in-enterprise
38. Gemini 4 Neon matches Carbon for half the cost per task — i-SCOOP — 2026-11/12 — https://www.i-scoop.eu/gemini-4-neon/
39. What's new with the Gemini agent — Google Cloud Blog — 2026-11/12 — https://cloud.google.com/blog/products/ai-machine-learning/whats-new-gemini-agent
40. Google Gemini Statistics (Gemini Enterprise seats) — secondtalent / omnibound — 2026 — https://www.secondtalent.com/resources/google-gemini-statistics/ ; https://www.omnibound.ai/blog/google-gemini-statistics
41. Google Cloud CEO sets out enterprise AI agent plan — ITBrief — 2026 — https://itbrief.news/story/google-cloud-ceo-sets-out-enterprise-ai-agent-plan
42. Gemini 4 Neon in GitHub Copilot — GitHub Changelog — 2026-11-18 — https://blog.github.com/changelog/2026-11-18-gemini-4-neon-in-github-copilot/
43. Gemini 4 Neon API Pricing, Thinking Levels, Cursor and Copilot — bettertoken.ai — 2026-11 — https://bettertoken.ai/en/blog/gemini-4-neon-api-pricing-cursor-copilot/
44. Q2 2026 earnings call: Remarks from our CEO (developer count) — Google blog — 2026-07-22 — https://blog.google/company-news/inside-google/message-ceo/alphabet-earnings-q2-2026/ ; Cloud Next write-up, TNW https://thenextweb.com/news/google-cloud-next-pichai-agentic-era-scale
45. AI Overviews / AI Mode statistics — sqmagazine / airanklab / Wikipedia AI Mode — 2026 — https://sqmagazine.co.uk/ai-overviews-statistics/ ; https://www.airanklab.com/blog/google-ai-mode-statistics ; https://en.wikipedia.org/wiki/AI_Mode
46. Google Brings Gemini 4 Neon to Search AI Mode for AI Pro and Ultra Subscribers — Android Headlines — 2026-12 — https://www.androidheadlines.com/2026/12/gemini-4-neon-google-search-ai-mode-subscribers.html
47. Gemini 4 Neon AI Mode: How to Use It in Google Search — iTechify — 2026-12-08 — https://itechify.com/2026/12/08/gemini-4-neon-ai-mode-google-search/ ; AI Weekly https://aiweekly.co/alerts/google-opens-gemini-4-neon-in-search-ai-mode-to-ai-pro-and-ultra-subscribers
48. Gemini 4 Neon not available — Gemini Apps Community (Google support) — 2026-11 — https://support.google.com/gemini/thread/478304255/gemini-4-neon-not-available?hl=en-GB
49. Gemini 4 Neon replaces Argon for Google AI Pro subscribers — Notebookcheck — 2026-11 — https://www.notebookcheck.net/Gemini-4-Neon-replaces-Argon-for-Google-AI-Pro-subscribers.1454281.0.html
50. Gemini 4 Neon — Gemini API docs — Google — 2026-11 — https://aistudio.google.com/docs/models/gemini-4-neon
51. Google Gemini App Store chart history — Trendoday — 2026-11 — https://trendoday.com/app-store/app/6477489729-google-gemini
52. AI Assistants Sweep Top Two Spots on US App Store for First Time — BigGo Finance — 2026-12 — https://finance.biggo.com/news/0f5cb931-7584-4d37-8e4e-55c3e8acded2
53. Google's Gemini tops Apple's App Store, snagging lead spot from ChatGPT — CNBC — 2025-09-16 — https://www.cnbc.com/2025/09/16/google-gemini-tops-apples-app-store-snagging-lead-spot-from-chatgpt.html
54. ChatGPT Statistics: 1.2 Billion Weekly Active Users, Sourced — whizi.io — 2026 — https://whizi.io/resources/chatgpt-statistics/
55. ChatGPT Statistics Q3 2026 — TechnologyChecker.io — 2026 — https://technologychecker.io/blog/chatgpt-statistics
56. Claude Statistics 2026 — Skillademia / SEO Sherpa — 2026 — https://www.skillademia.com/statistics/claude-statistics/ ; https://seosherpa.com/claude-statistics/
57. Claude Statistics 2026 (Similarweb Aug 2026) — Growthcentr — 2026 — https://www.growthcentr.com/claude-statistics-2026/
58. Gemini Topped Google's 2025 Searches; No AI Chatbot in 2026 — FourWeekMBA — 2026-12 — https://fourweekmba.com/ai-gemini-topped-googles-2025-searches-no-ai-chatbot-in-2026/ ; PPC Land https://ppc.land/gemini-ai-leads-the-philippines-google-searches-for-a-second-year/
59. AI Search Trends 2026 (US 52-week Google Trends comparison) — Suff Digital — 2026 — https://www.suffdigital.com/resources/data-studies/chatgpt-google-search-interest ; regional lists https://adigitalboom.com/news/google-year-in-search-2026-gemini-claude-saudi-egypt-uae/
60. Gemini 4 Neon Receives Praise From Ruby On Rails Creator, Epic Games Founder, Vercel CEO & Others — OfficeChai — 2026-11 — https://officechai.com/ai/gemini-4-neon-receives-praise-from-ruby-on-rails-creator-epic-games-founder-vercel-ceo-others/
61. Epic CEO Tim Sweeney calls Google's Gemini 4 Neon "wildly intelligent" — Notebookcheck — 2026-12 — https://notebookcheck.net/Epic-CEO-Tim-Sweeney-calls-Google-s-Gemini-4-Neon-wildly-intelligent-calling-himself-the-bottleneck.1469432.0.html
62. Tim Sweeney says he had to pause and study just to keep up with Google's Gemini Neon — Android Headlines — 2026-12 — https://www.androidheadlines.com/2026/12/tim-sweeney-says-he-had-to-pause-and-study-just-to-keep-up-with-googles-wildly-intelligent-gemini-neon.html
63. Gemini 4 Neon developer reception roundup (Theo, Krishnan, KingBench) — Elma / MindStudio / StreetSignal — 2026-11 — https://elma.sh/blog/gemini-4-neon-review ; https://www.mindstudio.ai/blog/gemini-neon-coding-model-review ; https://streetsignal.substack.com/p/streetsignal-morning-call-11232026 ; Digital Trends https://digitaltrends.com/computing/google-says-gemini-4-neon-can-hang-with-claude-opus-5-5-and-gpt-6-2-sol-for-less
64. 2.9M Views: DHH, Sweeney and a16z's Casado Rave About Neon — FourWeekMBA — 2026-11 — https://fourweekmba.com/ai-2-9m-views-dhh-sweeney-and-a16zs-casado-rave-about-neon/
65. AI #195: Opening Bell / AI #196: The Return / AI #197 — Zvi Mowshowitz (Substack) — 2026-11/12 — https://thezvi.substack.com/p/ai-195-opening-bell ; https://thezvi.substack.com/p/ai-196-the-return ; https://thezvi.substack.com/p/ai-197-beware-the-handover
66. Release: llm-gemini 0.38 — Simon Willison — 2026-11-18 — https://simonwillison.net/2026/Nov/18/llm-gemini/
67. Release: llm-gemini 0.38.1 — Simon Willison — 2026-11-20 — https://simonwillison.net/2026/Nov/20/llm-gemini/
68. Simon Willison tests Gemini 4 Neon, backs code over image models for design — Glonce — 2026-11/12 — https://glonce.com/simon-willison-tests-gemini-4-neon-backs-code/
69. Mini-Vibe Check: Four New Geminis. When Should You Pick Neon? — Every — 2026-11 — https://every.to/vibe-check/mini-vibe-check-four-new-geminis-when-should-you-pick-neon
70. Google's Neon Is Great… On a Short Leash — Every (Grant Harvey) — 2026-11-24 — https://every.to/context-window/google-s-neon-is-great-on-a-short-leash
71. Mollick posts roundup (Gemini 4 pre-launch) — Digg — 2026 — https://digg.com/ai/64y4clit
72. Gemini 4 Neon (HN threads) — Hacker News — 2026-11 — https://news.ycombinator.com/item?id=50552424 ; https://news.ycombinator.com/item?id=50554374 ; https://news.ycombinator.com/item?id=50568130
73. Hacker News AI Digest 2026-11-19 — agents-radar (GitHub) — 2026-11-19 — https://github.com/duanyytop/agents-radar/issues/4369
74. Gemini 4 Neon on Anti-Gravity: Pricing and Usage Limits — goremy.ai — 2026-11/12 — https://goremy.ai/blog/articles/gemini-4-neon-antigravity-pricing-usage-limits
75. Antigravity and Gemini unusable – quota limits drain too fast — Google AI Developers Forum — 2026-11/12 — https://discuss.ai.google.dev/t/antigravity-and-gemini-unusable-quota-limits-drain-too-fast/208963
76. Google AI Pro (paid student plan): Antigravity Gemini 4 Neon quota ~71% below expected — Google AI Developers Forum — 2026-11/12 — https://discuss.ai.google.dev/t/google-ai-pro-paid-student-plan-antigravity-gemini-4-neon-quota-71-below-expected-120-month-api-equivalent-vs-420/205982
77. Users say Antigravity still burns weekly quotas after Google's Neon fix — TechCity Authority — 2026-11 — https://www.techcityauthority.com/2026/11/users-say-antigravity-neon-fix-still-burns-weekly-quotas.html
78. Formal Complaint: Severe and Abrupt Quota Reduction in Google Antigravity — Google AI Developers Forum — 2026-12 — https://discuss.ai.google.dev/t/formal-complaint-severe-and-abrupt-quota-reduction-in-google-antigravity-for-gemini-pro-subscribers/210771
79. Google Antigravity Review 2026: Gemini 4 Neon, Quota, Pricing — Belreos — 2026-12 — https://belreos.com/tools/antigravity
80. Google's Gemini 4 Neon Wins Coding Praise, but Antigravity Burns Through Tokens — BigGo Finance — 2026-11 — https://finance.biggo.com/news/e1515a49-e5cb-4768-8d35-7c3ab3685d28
81. Gemini 4 Neon: I tested it against Opus 5.5 — Flavio Copes — 2026-11 — https://flaviocopes.com/gemini-4-neon/
82. Gemini Neon wins over developers as Claude comes under fire — Analytics India Magazine — 2026-12 — https://analyticsindiamag.com/ai-trends/gemini-neon-wins-over-developers-as-claude-comes-under-fire
83. Gemini 4 Neon Hallucination Rate, Measured — TrueStandard — 2026-11 — https://truestandard.ai/releases/gemini-4-neon
84. Google's Gemini 4 Neon ranks third in AI tests, replacing Argon in Gemini — The Next Web — 2026-11 — https://thenextweb.com/news/gemini-4-neon-google-third-intelligence-index-replaces-argon
85. Gemini 4 Neon intelligence gain / Argon vs Neon comparison — Artificial Analysis — 2026-11-18 — https://artificialanalysis.ai/ja/articles/gemini-4-neon-intelligence-gain ; https://artificialanalysis.ai/models/comparisons/gemini-4-argon-vs-gemini-4-neon
86. LLM Benchmark Snapshot, December 15 2026: GPT-6.3 Astra Takes the Top — WikiPrompt — 2026-12-15 — https://www.wikiprompt.org/blog/llm-benchmark-snapshot-2026-12-15 ; Noometry https://noometry.com/benchmarks/arena-text
87. LMArena WebDev leaderboard (December 2026) — BenchLeader — 2026-12-04 — https://www.benchleader.com/benchmarks/lmarena_webdev
88. Google continues model chemistry experiment with Neon — The Register — 2026-11-19 — https://theregister.com/ai-and-ml/2026/11/19/google-continues-model-chemistry-experiment-with-neon/5310934
89. Gemini 4 Neon announcement — 9to5Google — 2026-11-18 — https://9to5google.com/2026/11/18/gemini-4-neon-announcement/ ; Introducing Gemini 4 Neon — Google blog https://blog.google/innovation-and-ai/models-and-research/gemini-models/introducing-gemini-4-neon/
90. OpenAI launches GPT-6.3 Astra with native audio-video perception and 24-hour Persistent mode — VentureBeat — 2026-12-11 — https://venturebeat.com/technology/openai-launches-gpt-6-3-astra-with-native-audio-video-perception-and-24-hour-persistent-mode ; MacRumors https://www.macrumors.com/2026/12/11/openai-gpt-6-3-astra/

---

## Independent Verification

*Adversarial fact-check, 2026-12-17. **Main limitation:** the shared WebSearch budget (200 calls across all agents this turn) ran out after **one** successful fresh query for this workstream: "Pichai Gemini 4 Neon all-time high usage 100 trillion tokens". The next two queries (OpenRouter overtaking; Alphabet Q3 2026 MAU/tokens) were refused. To partly make up for this, the check also uses (a) fresh-search results already recorded in the Independent Verification sections of dossiers 01 and 02, which ran earlier the same day, and (b) cross-workstream consistency with dossiers 03, 05, 06 and 08. Only (a) is counted as independent support. Consistency with a sibling research dossier is **noted but not counted**, because those dossiers draw on the same source pool. "Unverified" therefore means "not re-checked", not "wrong". A follow-up pass should re-check the OpenRouter, T3 Code, VentureBeat survey and MAU items when search capacity returns.*

### Verdict counts (28 findings)
| Verdict | Count | IDs |
|---|---|---|
| Verified | 3 | ADO-05, ADO-06 (both as accurately reported vendor claims), ADO-28 (inference is sound) |
| Partially verified / corrected | 4 | ADO-02, ADO-15, ADO-16, ADO-25 |
| Reclassify | 1 | ADO-17 |
| Refuted | 0 | none |
| Unverified (not re-checked: search budget exhausted) | 20 | ADO-01, 03, 04, 07, 08, 09, 10, 11, 12, 13, 14, 18, 19, 20, 21, 22, 23, 24, 26, 27 |

### Items supported, corrected or reclassified
- **ADO-05 (verified as vendor claim; date nuance).** My fresh search returned multiple outlets (Silicon Report, UrduPoint, Digg, The Open Press, TechCrunch) quoting Pichai: Neon "crossed 100T cumulative tokens on our APIs, 50% faster than any of our prior models" [IV1–IV5]. Coverage stresses that (i) the post gives no methodology, baseline or daily rate, and (ii) "50% faster" refers to **time taken to reach 100T**, not model speed. **Date correction:** several outlets date the X post to **5 Dec 2026**; 9to5Google's URL is dated 4 Dec (probably a time-zone effect). The quantitative table's `as_of` of 2026-12-04 should read "2026-12-04/05". One outlet says the 100T figure excludes internal and consumer-app usage. That scope is not in Pichai's quoted text, so treat it as unconfirmed. The "Day-1 usage record" is corroborated by FourWeekMBA (per dossier 01 verification [V5]). `vendor_claim` is the correct classification.
- **ADO-06 (verified as vendor claim).** The same coverage reports AI Ultra paid subscriptions "more than doubled since the Gemini 4 launch" and Antigravity DAU up more than 60% [IV1][IV2]. One report notes that **the post does not establish that Neon caused the subscription increase**, which supports the researcher's family-level caveat. **Missed detail:** dossier 01's fresh search also found "Antigravity tokens +82%" (FourWeekMBA) [V5 in dossier 01].
- **ADO-02 (partially verified).** Fresh coverage confirms that Pichai's "all-time highs" claim for Gemini app usage comes **without a defined metric or figure** [IV1][IV2]. The broader negative claim, that Google has disclosed *no* absolute MAU/DAU anywhere since 18 Nov, cannot be proven exhaustively by search. It is consistent with the absence of an earnings event between 28 Oct and the cutoff.
- **ADO-25 (partially verified, with corrections).** Fresh searches in dossiers 01 and 02 confirm: Artificial Analysis (AA) gives Neon (xhigh) **61 at launch, 3rd** behind **Claude Fable 5.2 (max, 65)** and **GPT-6.2 Astra (max, 62)**, and ahead of Opus 5.5 (59) and GPT-6.2 Sol (57). **Corrections:** (a) later AA model pages show Neon xhigh at **62** (high 60, medium 55, low 44), so "61" is a launch value; (b) after GPT-6.3 Astra (64 on AA per dossier 02), Neon is **about 4th, not 3rd**, on the current AA index; (c) LMArena absolute values vary by tracker. This dossier cites Neon about 1523 vs Carbon about 1539 and Argon about 1528. Dossier 02 cites Neon about 1512 vs Carbon 1527 and Argon 1520 (6 Dec). The **ordering** (Neon behind Carbon and Argon) holds within each snapshot, but the absolute Elo values should not be mixed across trackers. The "GPT-6.3 Astra took several #1 positions" part is consistent with Vals (12-15: Astra #1, Neon #3) per dossier 02, but was not re-searched for LMArena.
- **ADO-15 (partially verified).** The AI Mode rollout to Pro/Ultra around **3–4 Dec** is verified by dossier 01's fresh search (Android Headlines, Search Engine Roundtable, FourWeekMBA). Magica's headline supports Hydrogen remaining the default [V4 in dossier 01]. **Missed nuance:** several outlets report that Google **opened Gemini 4 Carbon to AI Pro in AI Mode** around the same time ("Google Adds Gemini 4 Neon to AI Mode, Opens Carbon to Pro"). Neon is therefore not the only premium option newly available to Pro users. The AI Overviews (2.5B+) and AI Mode (1B+) user counts were **not re-checked**.
- **ADO-16 (partially verified).** "No free API tier for Neon" is supported by at least two independent pricing sources in dossier 01's fresh search [V2 in dossier 01]. The claim that free and Google AI Plus users cannot access Neon in the Gemini app was not re-checked.
- **ADO-17 (reclassify: corroborated → estimate / single secondary source).** The "#2 on Apple's 2026 US annual chart" rests on **one** secondary source (BigGo Finance). The second cited URL (Trendoday) covers a different metric (daily rank peak). The quantitative table's classification of the annual rank as **"confirmed … measured_by Apple"** is wrong: no Apple primary page is cited. It should be "estimate (single secondary report of an Apple list)" until Apple's own list is checked. The fact itself was not re-checked.
- **ADO-28 (verified: the inference is sound).** Dossier 05 independently places the 1B+ MAU and Q3 metrics in the 28 Oct 2026 Q3 release, **before** Neon. The fresh coverage confirms that Pichai attributes the Ultra doubling to the Gemini 4 launch, not to Neon specifically. One refinement: the OpenRouter **spend** shares (ADO-07) measure all Google models, so they are Neon-*timed* rather than strictly Neon-*specific*.

### Cross-workstream conflicts found (not resolved by fresh search)
1. **ADO-09 vs dossier 03 (CMP-26).** ADO-09 puts Neon at about #10 by daily OpenRouter tokens (about 620B on 9 Dec), with 4.4T weekly. Dossier 03 says Neon "was not in the top-10 token snapshots, and no Neon share figure was found." These can both be true (daily vs weekly snapshots), but the single-tracker ADO-09 figures should be treated as low confidence.
2. **DeepSeek V4.1 Flash 84.6T.** ADO-09 and the table say "week of 7 Dec". Dossier 03 says "about 84.6T tokens through 2026-12-15". The time window is inconsistent, so the classification "confirmed" depends on which OpenRouter snapshot was read. Downgrade to "estimate (snapshot-dependent)" until re-checked.
3. **32B tokens/min (Q3 2026).** Dossier 05 records this as coming from "secondary summaries only" ("nearly 32B"). It was not found in the primary Q3 release. Keep it as `vendor_claim (secondary only)`.

### Quantitative data corrections
| Metric | Entity | Original | Verdict / correction |
|---|---|---|---|
| Neon cumulative API tokens | Gemini 4 Neon | 100T, as_of 2026-12-04 | Verified as vendor claim; as_of should be 2026-12-04/05 (X post dated 5 Dec by several outlets) |
| Speed to 100T vs prior models | Gemini 4 Neon | 50% faster | Verified as vendor claim; the metric is time-to-100T, not throughput |
| Antigravity DAU growth | Antigravity | >60% | Verified as vendor claim |
| AI Ultra subs growth | Google AI Ultra | >2x | Verified as vendor claim; family-level, causation not shown |
| AA Intelligence Index | Neon xhigh | 61 | Verified at launch; later AA pages show 62; rank now about 4th after GPT-6.3 Astra |
| LMArena text | Neon High | ~1523 | Tracker-dependent (about 1512 on 6 Dec in another tracker); keep as estimate; do not compare across trackers |
| Apple US annual top free rank | Gemini app | #2, "confirmed", measured_by Apple | Reclassify to estimate (single secondary source; no Apple primary cited) |
| Top model weekly OpenRouter tokens | DeepSeek V4.1 Flash | 84.6T, "confirmed", week of 7 Dec | Window conflicts with dossier 03 ("through 12-15"); downgrade to estimate (snapshot-dependent) |
| API tokens per minute Q3 2026 | Google | ~32B | Unverified in primary; secondary-only vendor claim |
| All other table values | — | — | Not re-checked (search budget exhausted) |

### Missed findings (added)
- **ADO-X01 (vendor_claim, medium).** Pichai's 100T/all-time-high post is dated **5 Dec 2026** by several outlets. It gives no definition of usage, no baseline and no daily rate, and "50% faster" means time to reach 100T. One outlet claims the figure excludes internal and consumer-app usage (unconfirmed) [IV1–IV4].
- **ADO-X02 (vendor_claim, medium).** Further usage signals from the same period: **Antigravity tokens +82%** (Pichai, via FourWeekMBA). Perplexity's CEO reported serving about **1.11T Neon tokens** (partner claim) [dossier 01 V5].
- **ADO-X03 (corroborated, medium).** Google opened **Gemini 4 Carbon to AI Pro subscribers in Search AI Mode** around the time Neon arrived there (early Dec). This weakens Neon's role as the sole premium differentiator for Pro and complicates attribution of any AI Pro uptake [dossier 01 V4].
- **ADO-X04 (corroborated, medium).** After GPT-6.3 Astra (11 Dec), independent leaderboards place Neon lower: AA about 4th (Fable 5.2 65, GPT-6.3 Astra 64, Neon 62), and Vals #3 behind GPT-6.3 Astra and Fable 5.2 (12-15). Reception momentum based on "beats Opus 5.5" has a short shelf-life [dossier 02].
- **ADO-X05 (confirmed via AA, medium).** AA independently measures Neon at **about $6.44 per index task, about 17% cheaper than Carbon ($7.76)**, at about 21 minutes per task. This is an independent cost metric that this dossier lacked (ADO-24 relies on one developer's $0.67 vs $1.57 per turn), and it is far below the "50–80% lower cost" scouting claim [dossier 01 V3, dossier 02].
- **ADO-X06 (estimate, medium).** Context for the OpenRouter findings: open-weight models handled about **78% of OpenRouter token volume** by the week of 23 Nov 2026, up from 31% in Dec 2025 (The Register, 9 Dec). Token-share rankings on OpenRouter therefore mostly reflect cheap open-weight workloads, and spend share is the more relevant metric for Neon [dossier 03, ref 68; not re-searched].
- **ADO-X07 (single secondary source, low).** Elon Musk reportedly called the Neon 100T milestone "super impressive" (The Open Press, 5 Dec). This is a single low-quality source, but it fits the pattern of prominent cross-industry praise [IV3].

### Verification sources
- [IV1] "Pichai says Gemini usage hit all-time highs after Gemini 4 Neon" — Silicon Report — 2026-12 — https://www.siliconreport.com/pichai-says-gemini-usage-hit-all-time-highs-after-gemini-4-neon
- [IV2] "Gemini 4 Neon Crosses 100 Trillion API Tokens in Two Weeks" — UrduPoint — 2026-12 — https://www.urdupoint.com/technology/en/detail/artificial-intelligence/gemini-4-neon-crosses-100-trillion-api-tokens-in-two-weeks-8083.html
- [IV3] "Gemini 4 Neon Crosses 100 Trillion Tokens, Musk Impressed" — The Open Press — 2026-12-05 — https://theopenpress.in/article/gemini-4-neon-100-trillion-tokens-musk-super-impressive-5-december
- [IV4] "Pichai says Gemini 4 Neon hit 100 trillion API tokens. Cue the victory lap." — Digg — 2026-12 — https://digg.com/tech/yodvgnrs
- [IV5] "Usage of Google's AI is skyrocketing" — TechCrunch — 2026-12 — https://techcrunch.com/?p=3009919
- Dossier 01 Independent Verification sources [V2] (pricing), [V3] (Artificial Analysis), [V4] (AI Mode rollout), [V5] (Pichai usage claims). See `01-release-intelligence.md`.
- Dossier 02 Independent Verification sources (AA, Vals, ARC Prize). See `02-technical-advancement.md`.
- Cross-workstream consistency (not counted as independent): `03-competitive-intelligence.md` (CMP-26; The Register https://www.theregister.com/ai-and-ml/2026/12/09/open-weight-models-are-now-dominating-openrouter/5315656), `05-google-ecosystem.md` (ECO-19), `06-infrastructure.md`, `08-strategic-positioning.md`.
