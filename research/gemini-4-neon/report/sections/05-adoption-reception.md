# 5. Adoption and Reception: Consumers, Developers, Enterprises

This chapter asks a narrow question: what can be credited to Gemini 4 Neon in the 29 days between its 18 November launch and the 17 December information cutoff? We separate three things: Google's large pre-existing AI user base, effects of the wider Gemini 4 family, and effects specific to Neon. Short version: Neon's measurable impact is concentrated among **paid developers and API users**. It is close to invisible in the billion-user consumer metrics, which were already in place before launch and have not been updated since.

## 5.1 Consumers: a billion-user base built before Neon

**The Gemini app's growth predates Neon.** Court documents and Google disclosures trace the app from about 90M monthly active users (MAU) in October 2024 to 350M in March 2025 [S0009] [[corroborated]]. It then reached 400M at I/O 2025, more than 650M in October 2025, more than 750M in February 2026 and more than 900M at I/O in May 2026 [S0164][S0009][S0169][S0264] [[vendor claim]]. Google reported more than 950M on 22 July [S0152][S0653] and said it passed 1B on 11 August, including more than 100M on iOS [S0164] [[vendor claim]]. The Q3 call on 28 October repeated "one billion users" [S0153] [[vendor claim]]. Growth was slowing before the milestone. The app added about 150M users between February and May 2026, then about 50M between May and July [S0653] [[inference]].

**No post-Neon MAU figure exists.** Pichai's early-December post says Gemini app usage reached an "all-time high" but gives no number and no definition [S0019][S0613] [[vendor claim]]. The next hard data point will probably come with Q4 results in early February 2027 [[inference]].

**Independent panels count fewer users.** Sensor Tower estimated Gemini at 662M MAU across app and web in May 2026 [S0744], and at 591M for the app alone in Q3 2026 (single source) [S0196] [[estimate]]. Google's figure is 1B+. Scope (app-only vs app plus web) explains part of the gap. Even so, Google's headline number has not been independently verified, and Google has not published its MAU definition [S0164] [[disputed]].

**ChatGPT remains the larger assistant.** OpenAI claimed about 1.2B weekly active users (WAU) at DevDay on 29 September 2026. The usage definition has been questioned [S0359][S0773] [[vendor claim]]. Sensor Tower estimated ChatGPT at more than 1.1B MAU in May 2026 and 1.4B in Q3, against 245M for Claude in May [S0744][S0196] [[estimate]]. Google's monthly figure and OpenAI's weekly figure cannot be compared directly. On the like-for-like Sensor Tower panel, ChatGPT had roughly 1.7–2.4x Gemini's users in 2026 [[inference]].

**Search surfaces were already at billion-user scale.** By I/O 2026, AI Overviews had more than 2.5B monthly users and AI Mode more than 1B [S0622][S0152] [[vendor claim]]. Neon added little to this. It reached AI Mode around 4 December as an opt-in model for AI Pro and Ultra subscribers only. Gemini 4 Hydrogen stayed the default [S0077][S0020] [[corroborated]]. Google also reportedly opened Gemini 4 Carbon to AI Pro users in AI Mode at about the same time, which makes it harder to credit any Pro uptake to Neon; the timing is disputed and another outlet still describes Carbon as Ultra-only [S0368][S0149][ADO-X03] [[disputed]].

**Neon is gated on every consumer surface.** Free and AI Plus users cannot select Neon in the Gemini app. Free users are routed to Hydrogen, which has been the free default since 12 November [S0504][S0162] [[corroborated]]. A Google support thread shows that some paying Pro users could not find Neon even after subscribing [S0632] [[estimate]]. **So what:** most of the billion-plus people who use Gemini and Search AI features meet Hydrogen, not Neon. Neon's consumer role is a reason to pay for a subscription, not a driver of reach [[inference]].

**App-store and search-interest signals are weak.** One tracker shows Gemini peaking at #6 in the US App Store Top Free chart on launch day [S0745] [[estimate]]. A single secondary report says Apple's 2026 US annual list ranks Gemini #2 among free iPhone apps, up from #10 [S0313] [[estimate]], but an annual rank mostly reflects the pre-Neon year. Google's 2026 Year in Search (data through 23 November) has no AI chatbot in its global or US top lists [S0367] [[estimate]]. A pre-Neon US 52-week Google Trends comparison put average weekly interest at about 75.7 for ChatGPT, 5.8 for Gemini and 4 for Claude [S0631] [[estimate]]. **We found no Google Trends series covering November–December 2026**, so Neon's effect on public attention is unmeasured, not shown to be absent. Section 5.4a sets out the attention and media arc.

{{fig:fig05_adoption_trends|Figure 5. Google's AI usage scaled massively in the 12 months before Neon: Gemini app MAU reached 1B+ by August 2026, monthly tokens grew about 6.7x from May 2025 to May 2026, and first-party API throughput reached about 32B tokens/min in Q3 2026; none of these series has a post-Neon data point. No public-attention panel is shown because the canonical dataset contains no search-interest, download or sentiment series (see 5.4a). Data: canonical adoption.csv; company-defined, unaudited metrics (hollow markers = vendor claim or estimate); ChatGPT WAU is a different metric from Gemini MAU.}}

## 5.2 Developers: where Neon's effect is visible

### Google's own signals (vendor claims)

First-party API throughput rose from 7B tokens per minute in Q3 2025 to nearly 32B in Q3 2026 [S0009][S0153][S0046] [[vendor claim]]. Monthly tokens across all surfaces went from about 480T in May 2025 to more than 3.2 quadrillion in May 2026 [S0167][S0601][S0225] [[vendor claim]]. Google reported more than 9M monthly developers building on its models in July 2026 [S0152] [[vendor claim]]. None of these figures has been updated since Neon launched.

The figures specific to Neon are:

- **Day-1 record.** Around 24 November, Pichai said Neon "set a new Day-1 usage record on our paid APIs". He gave no prior record or value [S0375] [[vendor claim]].
- **100T tokens in about two weeks.** By 4–5 December Neon had passed 100T cumulative API tokens, which Pichai called "50% faster than any of our prior models". The comparison refers to time taken to reach 100T, not inference speed. No method, scope or paid/free split was disclosed [S0019][S0363][S0613] [[vendor claim]]. Spread over 16–17 days, that is about 6T tokens per day. Google's Q3 first-party API run-rate was about 46T per day, so Neon's average works out to roughly 13% of that pre-launch level [[inference]]. This is meaningful but not transformative, and the denominator has probably grown since Q3.
- **Antigravity.** Antigravity daily active users (DAU) were up "over 60%" [S0512][S0019] [[vendor claim]], and Antigravity tokens per day were reportedly up 82% since Argon's launch (announced 30 September, broadly available 13 October) [S0375][S0354] [[vendor claim]]. These measure different things and do not conflict.
- **AI Ultra.** Paid Ultra subscriptions "more than doubled" since the **Gemini 4** launch. That covers the whole family from Argon onward, and no base number was given [S0512][S0019] [[vendor claim]]. It cannot be credited to Neon alone.

### Independent signals: OpenRouter and T3 Code

OpenRouter gives the clearest independent view, but it only sees traffic routed through its own marketplace. Google's daily spend share rose from about 32% before launch to about 35% on 19 November and about 41% on 21 November [S0519] [[corroborated]]. Google passed OpenAI in weekly spend around 22 November [S0692][S0287] [[corroborated]]. In the week of 23 November, Neon was the #1 model by programming spend at about 17%, ahead of Claude Opus 5.5, which had held about 19–20% in prior weeks [S0509][S0356] [[corroborated]]. On Sunday 29 November, Google out-spent Anthropic for one day, the first time in 2026 [S0692][S0674][S0445] [[corroborated]]. On a chart reading, Google took about 51% of combined Google-plus-Anthropic spend that day [S0369] [[estimate]].

Context matters for every one of these numbers:

- **The lead lasted one day.** OpenRouter's head of insights cautioned that one or two strong models can swing daily rankings [S0287][S0692] [[corroborated]]. Anthropic's weekly share among the four main providers stayed between 42% and 54% from October onward [S0692] [[corroborated]].
- **Spend is not volume.** In the 24 hours to 1 December, Opus 5.5 processed about 1.54T tokens against about 562B for Neon, roughly 2.7 times as many [S0530] [[estimate]]. A tracker ranked Neon about #10 by daily tokens on 9 December, at about 620B [S0726] [[estimate]]. Open-weight models handled about 78% of OpenRouter tokens in the week of 23 November [S0721] [[estimate]]. Neon's OpenRouter strength is premium-priced coding spend, not raw usage.
- **Usage was mostly coding.** One outlet estimates that 77% of Neon's OpenRouter traffic was coding [S0047] [[estimate]].
- **The December trajectory is unverified.** A figure showing Neon slipping to about 11.9% of coding spend (#2 behind Opus 5.5) by 7 December circulated, but could not be verified. No December programming-share figure was found [RD-22] [[estimate]].

{{fig:fig13_openrouter_share|Figure 13. Neon lifted Google's share of daily OpenRouter spend from about 32% to about 41% within three days of launch and briefly past Anthropic on 29 November, a one-day event; Opus 5.5 still processed about 2.7x Neon's daily tokens on 1 December. Data: canonical openrouter.csv; the 29 November point uses a different denominator (Google+Anthropic only) and is a chart-read estimate; OpenRouter excludes direct API, Agent Platform, Bedrock and Azure traffic.}}

**T3 Code** shows the same switching behaviour. Gemini models as a group went from 1% of user turns on 11 November to 15% on 1 December, while Claude fell from 75% to 61% (some reports say 62%) [S0486][ADO-10] [[corroborated]]. The tool logged about 5M user turns on 1 December [S0486] [[estimate]]. The chart groups all Gemini models, so headlines giving Neon alone 15% overstate it. T3 Code is a single tool with an enthusiast user base. Its founder Theo claimed T3 Code accounted for "at least 1/4th" of the Neon usage Pichai cited [S0804] [[estimate]]. If that is even roughly right, Neon's early token count is concentrated among a small number of heavy agentic-coding users [[inference]].

**GitHub Copilot** made Neon generally available on day one for its Pro+, Max, Business and Enterprise tiers, across VS Code, JetBrains, Xcode, the CLI, the coding agent and github.com [S0150] [[confirmed]]. Copilot usage of Neon has not been disclosed.

{{fig:fig05b_developer_share|Figure 5b. Neon won developer trial but not enterprise reliance: in VentureBeat's November surveys (n=459), 58% of organisations relied most on Claude for coding vs 5% on Gemini (left); in T3 Code, Gemini's share of user turns rose from 1% to 15% between 11 November and 1 December (right). Data: canonical adoption.csv; the survey is an estimate whose window mostly predates Neon; T3 Code is a single tool and groups all Gemini models.}}

### Sentiment: strong praise, qualified reviews, quota friction

Prominent developers praised Neon at launch. DHH called it "crazy good", Tim Sweeney "wildly intelligent", and Guillermo Rauch said an AI review of his coding sessions preferred Neon to Opus [S0511][S0503] [[corroborated]]. One aggregator counted about 2.9M combined views of these posts [S0355] [[estimate]]. Theo called Neon the first Gemini model "good enough to deserve a functioning platform" [S0284] [[corroborated]]. Endorsements like these measure attention more than lasting use.

Independent reviewers were more measured:

- **Zvi Mowshowitz** called Neon "potentially really good", but flagged a dissenting third-party benchmark [S0725] [[corroborated]].
- **Simon Willison** shipped day-one support and said Neon makes Gemini 4 pricing "even more confusing" [S0614] [[corroborated]].
- **Every** advised using Neon "for work we can steer" ("great… on a short leash") [S0308][S0309] [[corroborated]].
- **Hacker News** commenters were interested but suspected "benchmaxxing" [S0496] [[corroborated]].

The element-themed naming was a recurring complaint; The Register said it "doesn't reveal a clear ranking" [S0713] [[corroborated]].

The most consistent negative theme was **Antigravity quota burn**. Paying Pro and Ultra users reported weekly and 5-hour quotas running out within minutes [S0271][S0272] [[corroborated]], and Theo said Neon used up limits about 3x faster [S0284] [[estimate]]. On 21 November, Antigravity head Varun Mohan acknowledged a low prompt-cache hit rate, expanded the cache and reset quotas. Complaints continued afterwards [S0643] [[corroborated]]. **So what:** the friction falls on exactly the paying developer segment where Neon's gains are concentrated. It is the most direct risk to retention [[inference]].

## 5.3 Enterprises: Claude still leads coding; Google sells distribution

VentureBeat ran five surveys of 459 organisations between 5 and 30 November. They found that 58% rely most on Claude for writing and testing code, 20% on GPT and 5% on Gemini, and Claude led in every survey [S0763][S0224] [[estimate]]. The window straddles the launch, so this is mostly a pre-Neon baseline. No post-launch enterprise survey exists yet.

Google's enterprise evidence is broad but either predates Neon or is shared with other models:

- **Pre-Neon scale.** Gemini Enterprise had more than 8M paid seats across more than 2,800 companies in Q4 2025 [ADO-12] [[vendor claim]], and paid MAU grew 40% quarter over quarter in Q1 2026 [S0151] [[vendor claim]]. In Q3, Google said nearly 90% of the Fortune 100 use Gemini Enterprise and more than 2,600 customers used at least 100B tokens over 12 months [S0340][S0623] [[vendor claim]].
- **Launch volume.** Google Cloud said first-four-day volume for Hydrogen **and** Neon combined was more than double Gemini 3 Pro's [S0521][S0593] [[vendor claim]].
- **Named customers.** Salesforce is the only named Neon customer found, with an engineer citing "stronger reliability on demanding CRM tasks without increasing cost" [S0521] [[vendor claim]]. Palo Alto Networks and Accenture are cited for Hydrogen, not Neon [S0593] [[vendor claim]].
- **Workspace.** On 9 December Google began a phased global rollout of the Workspace "Gemini agent" for business plans, with no add-on required. Google Cloud's post describes it as running on Neon [S0200][S0218][S0154] [[corroborated]]. Admins can also add Anthropic and OpenAI models [S0214] [[corroborated]].

**So what:** Google is selling its agent platform and Workspace distribution, not Neon alone, so enterprise wins are not evidence of Neon's model quality [[inference]].

## 5.4 Launch enthusiasm vs sustained usage

| Dimension | Pre-Neon baseline | Post-Neon (to 17 Dec) | Attribution to Neon |
|---|---|---|---|
| Gemini app MAU | 1B+ (Google); 591–662M (Sensor Tower) | "All-time high", no number | Weak |
| Search AI | AI Overviews 2.5B+; AI Mode 1B+ | Neon opt-in for Pro/Ultra from ~4 Dec | Marginal |
| API throughput | ~32B tokens/min (Q3) | 100T cumulative in ~2 weeks; Day-1 record | Strong but self-reported |
| Paid subscriptions | 350M across all Google services (Q1) [S0652] | Ultra >2x since Gemini 4 launch | Family-level |
| OpenRouter | Google ~32% of daily spend | ~41% of daily spend by 21 Nov; #1 coding spend (~17%); one-day lead over Anthropic | Strong spike; durability unproven |
| T3 Code | Gemini 1% of turns | Gemini 15% | Plausibly Neon-led, but the window also includes Carbon GA and Hydrogen; the chart groups all Gemini models [[inference]] |
| Enterprise coding | Claude 58 / GPT 20 / Gemini 5 | No new survey | Too early |
| Enterprise / Cloud usage | Nearly 500 Cloud customers processing >1T tokens a year (Oct) [ADO-12]; 2,600+ customers at ≥100B tokens over 12 months [S0340] | Only a vendor claim that Hydrogen and Neon together more than doubled Gemini 3 Pro's first-four-day volume [S0521] | Family-level; vendor claim only |

*Table 5.1. Pre- vs post-release adoption signals. Sources as cited in 5.1–5.3; attribution column is our assessment [[inference]].*

Every independent series shows a sharp spike in Neon's first one to two weeks. Evidence of what happened next, before GPT-6.3 Astra arrived on 11 December, is thin. Google's lead over Anthropic on OpenRouter lasted one day, Neon ranked only about #10 by OpenRouter tokens both in late November and on 9 December, and the reported December fall in coding share is unverified [[inference]]. No post-Astra Neon usage data exists. Our reading, held with **medium confidence**, is that Neon produced a real step-up in Google's developer mindshare and share **from a low base**, not yet a lasting leadership position in coding.

### 5.4a Public attention and media sentiment

Table 5.2 follows public attention and the media narrative across the three windows used elsewhere in this report.

| Signal | Pre-Neon (to 17 Nov) | Launch (18 Nov–10 Dec) | Post-Astra (11–17 Dec) |
|---|---|---|---|
| Search interest | US 52-week average: ChatGPT ~75.7, Gemini ~5.8, Claude ~4 [S0631] | Year in Search (data through 23 Nov): no AI chatbot in the global or US top lists [S0367] | No data |
| App Store (US Top Free) | Gemini reached #1 in Sep 2025 on Nano Banana, not a model upgrade [ADO-17] | #6 on 18 Nov and still #6 on 25 Nov [S0745]; Apple's 2026 annual list, published 9 Dec, ranks Gemini #2, up from #10 [S0313] | No data |
| Media narrative | Gemini 3.5 Pro delay [S0491], "silently cancelled" report [S0513], DeepMind departures [S0690] | Developer praise and "Neon wins over developers" [S0066]; "#1 coding model" (Dan Niles) [S0327]; "Gemini 4 Neon is a hit" (6 Dec) [S0021]; naming and "benchmaxxing" criticism [S0713][S0496]; an X row over "nerfed" claims [S0711] | Coverage centres on GPT-6.3 Astra, framed against Anthropic and on cost [S0463][S0344][S0498][S0305] |
| Investor commentary | Post-Q3 drawdown | Bullish pieces [S0595][S0596] and a Jefferies note naming Google the model-race leader [S0392]; Kalkine found no confirmed Neon catalyst for the share move [S0429] | None Neon-specific found |

*Table 5.2. Public attention and media sentiment around Neon. All signals are single trackers, secondary reports or opinion pieces [[estimate]].*

Our classification, held with **low-to-medium confidence**:
- **Media and developer sentiment: a two-week enthusiasm spike.** Positive coverage peaked between launch and about 6 December [[inference]].
- **Consumer attention: a flat plateau.** The app held #6 for a week and was never reported higher; the annual #2 mostly reflects the pre-Neon year [[inference]].
- **Narrative durability: not sustained past 11 December.** From GPT-6.3 Astra's launch, coverage moved to OpenAI versus Anthropic, and Neon appears mainly as a comparator in OpenAI's tables [[inference]].

Post-launch search interest is **unmeasured**. No November–December Google Trends series, Similarweb traffic data or sentiment index was retrieved, so a Neon effect on public attention can be neither shown nor ruled out [[inference]].

### Key takeaways

- The Gemini app's 1B+ MAU, AI Overviews' 2.5B+ and AI Mode's 1B+ users, 3.2 quadrillion monthly tokens and ~32B API tokens per minute were all in place **before** Neon and cannot be credited to it. **Confidence: high.**
- Neon is paywalled on every consumer surface, and Hydrogen serves the free billion-user base. Neon's consumer role is to sell subscriptions, and its effect on reach is structurally small. **Confidence: high.**
- Neon's measurable impact is with developers: a Day-1 API record and 100T tokens in about two weeks (vendor claims), #1 in OpenRouter coding spend in the week of 23 November, and Gemini's T3 Code share rising from 1% to 15%. **Confidence: medium-high** on direction, **low** on durability.
- Enterprise coding reliance still overwhelmingly favours Claude (58% vs 5% for Gemini in November). Google's enterprise pitch rests on distribution (Workspace, Agent Platform, Copilot) more than on Neon's model lead. **Confidence: medium.**
- Antigravity quota burn and naming confusion are the main reception risks, and they hit the paying developers where Neon's gains are concentrated. **Confidence: medium.**
- Public reception was a two-week enthusiasm spike, not a sustained shift: app-store rank plateaued at #6, and the narrative moved to GPT-6.3 Astra from 11 December. Post-launch search interest is unmeasured. **Confidence: low-to-medium.**

### Evidence limitations

- Almost all of Google's adoption metrics are self-reported, unaudited and inconsistently defined (MAU vs "users", per-minute vs monthly tokens, API-only vs all surfaces). No post-Neon MAU, token-rate or subscriber count has been disclosed, and no earnings event falls inside the window.
- The independent signals are narrow. OpenRouter is a developer-skewed marketplace that excludes direct API, Agent Platform, Bedrock and Azure traffic. T3 Code is a single enthusiast tool, and its chart groups all Gemini models. Twenty of the 28 adoption findings were not re-checked in the first verification pass; remediation later re-checked the MAU, token, Search-user and OpenRouter items, but not the T3 Code, VentureBeat or enterprise-customer items.
- No December OpenRouter programming-share figure, no post-GPT-6.3 Astra Neon usage data and no post-launch enterprise survey could be verified, so the durability question cannot be answered yet.
- No Google Trends, Similarweb, app-download or sentiment-index data for November–December 2026 was retrieved, and the canonical dataset has no attention series to chart. Public-attention effects are unmeasured, not shown to be absent.
- Sentiment evidence (X posts, Hacker News, influencer praise) is anecdotal and subject to selection bias.
