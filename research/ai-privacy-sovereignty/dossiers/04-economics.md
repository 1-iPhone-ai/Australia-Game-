# Economics of Surveillance — Research Dossier

*Workstream 04 · Claim prefix ECO · Prepared 2026-12-18 for "AI and the Future of Privacy: The Economics of Information Sovereignty"*

## Scope and method

**Question.** How fast is the cost of extracting intelligence from personal data falling, what does one unit of surveillance work cost a human compared with an AI system, what commercial and state markets fund the work, and do falling costs push structurally toward more pervasive surveillance?

**Searches run.** 47 web searches, a mix of "standard" and "extended" (the extended ones were for 2026 events). Topics covered:
- inference price trends: Epoch AI, a16z, Stanford AI Index, MIT FutureTech
- model list prices from 2022 to 2026: OpenAI, Google, DeepSeek and frontier price trackers
- speech-to-text prices: OpenAI, Google, AWS, Deepgram, Rev
- vision and video analysis prices: Gemini tokenisation, Amazon Rekognition
- storage prices: Backblaze, TrendForce reporting
- the Bankston and Soltani cost-of-surveillance figures
- human-versus-LLM profiling studies: Staab et al. 2024, the automated-profiling follow-up from 2025, Lermen et al. 2026
- BLS wages
- market sizes for advertising, data brokers, video surveillance and lawful interception
- deployment examples: Flock license-plate readers, the ICE–Zignal contract, Carnegie's AI Global Surveillance (AIGS) index
- the Jevons question: OpenRouter volumes, Citadel and Ramp data
- the EU AI Act Article 5 prohibitions

**Source types.** Peer-reviewed or archival research (ICLR, USENIX Security, Yale L.J. Online, arXiv). Government sources (BLS, EU AI Act). Research organisations (Epoch AI, Stanford HAI, Carnegie). AI-lab and vendor pricing pages (OpenAI, Google, AWS, Deepgram, Rev, Backblaze). Industry analysts (WARC, Omdia, Grand View, Mordor). Reputable journalism (TechCrunch, Forbes).

**Tool limitations.**
- WebFetch could not reach any primary page I tried. epoch.ai, arxiv.org, yalelawjournal.org and ashkansoltani.org all failed DNS resolution under the session's network policy.
- So every figure here comes from search-engine result snippets and the secondary summaries returned with them. None was checked against the full primary text.
- I could not read the original Bankston and Soltani cost table. The Stingray figure (~$105/hour) appeared in only one secondary summary and is excluded from the claims.
- Third-party trackers disagreed badly on late-2026 frontier model prices (GPT-5.5/6, Claude Opus 4.x/5.x), so I use none of them as data points.

**Observe vs infer.** In this workstream:
- Location tracking (GPS, carrier records) and transcription are *observation*: recording what was said or where someone was.
- Attribute profiling (Staab et al.) and deanonymisation (Lermen et al.) are *inference*: probabilistic conclusions drawn from observed text.

The JSON flags each claim accordingly.

## Key findings

1. **Cheap intelligence is getting much cheaper.** The price of a fixed level of LLM capability has fallen by roughly an order of magnitude per year since 2021.
   - Epoch AI's September 2026 estimate: about 47% per quarter, or about 13x per year.
   - Earlier Epoch work put the range at 9x–900x per year depending on the milestone.
   - a16z: about 10x per year, or 1,000x in three years at GPT-3 level.
   - Stanford AI Index: more than 280-fold over about two years at GPT-3.5 level.
   [ECO-01, ECO-02, ECO-03, ECO-05, ECO-06]
2. **The decline is uneven.** Newly frontier capability gets cheaper fastest (about 66% per quarter), then the rate slows to about 32% per quarter after two years. Only about 3x per year of the decline comes from algorithms. The cost of running *frontier-level* models per task has *risen*, because reasoning models use far more tokens. [ECO-04, ECO-08]
3. **Machine transcription is now a rounding error.** It costs about $0.18–$1.44 per audio hour, against about $97–$129 for human transcription. That is roughly 80x–660x cheaper, and it finishes in minutes instead of 2–4 labour-hours. [ECO-15, ECO-16, ECO-17, ECO-18, ECO-19, ECO-20, ECO-21, ECO-44]
4. **Analysis has become nearly free at the margin.** At 2025 list prices, analysing a one-hour transcript or 1,000 social posts for a profile costs about $0.002–$0.14 in raw model inference. A human analyst-hour costs about $30–$75. This worked estimate is analytical inference, not a measurement. It matches the measured human-versus-LLM ratios: 100x cheaper and 240x faster in Staab et al. (2024), and about 50x cheaper and 120x faster in the 2025 automated-profiling study. [ECO-27, ECO-28, ECO-29, ECO-45, ECO-46]
5. **Deanonymisation now has a price tag.** Lermen et al. (USENIX Security 2026) estimate $1–$4 per pseudonymous profile for an end-to-end LLM agent. It reaches up to 55% recall at 90% precision, where classical baselines score near zero, and takes minutes per target versus hours for a human investigator. [ECO-30]
6. **Content "spying" now costs what location "surveillance" cost in 2014.** Bankston and Soltani (2014) put physical pursuit at about $250–$275 per target-hour, GPS at $0.36 per hour over a month, and carrier cell tracking at $0.04–$4.17 per hour. They also noted that their figures *excluded the cost of reviewing the data*. AI has now collapsed that excluded review cost: transcribing and analysing an hour of speech costs about $0.20–$0.50, the 2014 price of GPS location tracking. This is my analytical inference, not a sourced figure. [ECO-23, ECO-24, ECO-25, ECO-26, ECO-47]
7. **Big markets pay for surveillance.**
   - Global advertising: about $1.14–$1.19 trillion in 2025. Google's ad revenue was about $295bn and Meta's about $196bn.
   - Video surveillance: about $27bn in 2025, forecast to grow 12.8% in 2026.
   - Data brokers: about $278bn by one vendor's definition, though estimates vary widely.
   - Lawful interception: about $5–7bn.
   [ECO-34, ECO-35, ECO-36, ECO-37]
8. **The sensor base is already deployed and being upgraded to AI.**
   - About 1 billion cameras by 2021, 54% of them in China.
   - At least 75 of 176 countries were using AI surveillance by 2019.
   - Recurring-fee US police license-plate readers cost about $2,500–$3,000 per camera per year.
   - ICE signed a $5.7m contract for a platform whose vendor claims it analyses 8 billion posts a day.
   [ECO-38, ECO-39, ECO-40]
9. **Jevons-style demand growth is visible in general AI use, but not proven for surveillance.**
   - OpenRouter's token volume rose about 25x in a year while its average price fell 84%.
   - Citadel and Ramp data show consumption up 89% with spending flat.
   - No direct estimate of how surveillance demand responds to price was found.
   [ECO-13, ECO-14]
10. **Constraints are moving from cost to law, data and hardware.**
    - The EU AI Act Article 5 bans have applied since February 2025, covering untargeted facial scraping and most real-time biometric identification by police.
    - Hard-drive prices rose about 46% from late 2025 as AI data centres absorbed supply, reversing a 13-year decline.
    [ECO-32, ECO-33, ECO-43, ECO-48]

## Detailed analysis

### 1. The declining cost of machine "thought": LLM inference prices

**Fixed-capability price trends.** The most rigorous series comes from Epoch AI.
- **March 2025.** Epoch found that the price to reach a given benchmark level fell between 9x and 900x per year, depending on the milestone [ECO-01]. The headline example: matching GPT-4 on PhD-level science questions (GPQA) got about 40x cheaper per year [ECO-02].
- **September 2026.** Epoch's "The plunging price of thought" (Emberson and Roodman) used a method from the Center for AI Standards and Innovation (CAISI) that predicts how a model scores when allowed fewer tokens. On that basis it estimates the cost of a fixed level of performance has fallen about 47% per quarter since 2023, roughly 13x per year [ECO-03].
- The 2026 study also adds a *lifecycle* finding. Capability that has just become state of the art gets cheaper fastest (about 66% per quarter). Two years later the decline slows to about 32% per quarter [ECO-04].
- Domain matters too. Secondary summaries report slower declines on game-style puzzles (39–43% per quarter) and faster ones on maths (50–52% per quarter).

**Independent confirmation.**
- a16z's "LLMflation" (November 2024) traced the cheapest model scoring MMLU 42. It cost $60 per million tokens (GPT-3, November 2021) and $0.06 by 2024 (Llama 3.2 3B on Together.ai), a roughly 1,000x drop in three years, or about 10x per year [ECO-05].
- Epoch's own table uses a slightly different threshold (43.9) and lists $0.08. The order of magnitude is unaffected.
- The Stanford AI Index 2025, drawing on Epoch and Artificial Analysis data, found that GPT-3.5-level performance fell from $20 per million tokens (November 2022) to $0.07 (October 2024), more than 280-fold [ECO-06]. The same report puts ML hardware cost declines at about 30% a year and energy-efficiency gains at about 40% a year [ECO-07].

**List-price anchors**, which are what a buyer actually pays for API access:

| Date | Model | Price per million tokens |
|---|---|---|
| 2022 | text-davinci-003 | $20 (input and output) |
| March 2023 | gpt-3.5-turbo | $2, a tenth of davinci at similar capability [ECO-09] |
| July 2024 | GPT-4o mini | $0.15 input / $0.60 output [ECO-10] |
| August 2025 | GPT-5 | $1.25 input / $10 output [ECO-11] |
| August 2025 | gpt-5-nano | $0.05 / $0.40 [ECO-11] |
| 2025 | Gemini 2.5 Flash-Lite | $0.10 / $0.40 [ECO-12] |
| 2025 | Gemini 2.5 Flash | $0.30 text/image/video input, $1.00 audio input, $2.50 output [ECO-12] |

**Why per-token prices are not the whole story.**
- MIT FutureTech ("The Price of Progress") separates out hardware price declines and open-model competition. On that basis, pure algorithmic efficiency accounts for only about 3x per year [ECO-08].
- The same work, along with Epoch commentary, notes that the cost of *running frontier-level models per task* has risen, because reasoning models produce many more tokens [ECO-08].
- For surveillance economics, this means *commodity* inference gets cheaper very fast: classification, summarisation, entity extraction and attribute guessing at "last year's frontier" level. Bespoke, frontier-grade reasoning over a single target may not.
- Most mass-surveillance workloads are of the commodity type. *(analytical_inference)*

**Observed buyer behaviour.**
- OpenRouter reports 3.13 quadrillion tokens processed in the year to November 2026, about 25x the previous year, while its average price per million tokens fell from $0.88 to $0.14 [ECO-13].
- This is platform-reported and skewed toward developers, but it shows aggregate demand growing faster than prices fall.

### 2. Speech, vision and storage: the cost of turning raw signals into analysable text

**Speech-to-text.** Machine transcription had already become cheap before the LLM era and is now near-free:
- Google Cloud Speech-to-Text (2018 relaunch): $0.006 per 15 seconds, or $1.44 per audio hour. Its current v2 standard tier is $0.016 per minute ($0.96/hour) [ECO-18].
- OpenAI's whisper-1 (launched 2023): $0.006 per minute ($0.36/hour) [ECO-15].
- gpt-4o-mini-transcribe: about $0.18/hour by third-party conversion from token pricing [ECO-16].
- Deepgram Nova-3 batch: about $0.26/hour, though sources disagree slightly [ECO-17].

Against this:
- Rev's human transcription lists at $1.99 per minute ($119.40/hour) [ECO-19].
- In-house, a professional transcriptionist needs 2–3 labour-hours per audio hour, and vendor rules of thumb say about 4:1, rising to 6:1 for difficult audio [ECO-20].
- At the BLS 2024 median wage for court reporters and captioners ($32.36/hour) [ECO-21], that is about $97–$129 per audio hour before overhead.

The machine-to-human cost ratio for transcription is therefore about 80x–660x, depending on the API [ECO-44]. Human transcription also has a hard throughput limit (labour-hours), while machine transcription scales with compute.

**Vision and video.**
- Gemini models take video at about 258 tokens per second (one frame per second) plus audio tokens. A third-party estimate puts one hour of video at about 0.35M tokens (low resolution) to about 1.04M tokens (default), which is about $0.19–$0.39 of input on Gemini 2.5 Flash [ECO-41].
- Task-specific APIs are pricier per hour but turnkey. Amazon Rekognition image analysis starts at $0.001 per image. Stored-video face detection is reported at about $0.10 per minute ($6/hour), with one table showing $0.12 [ECO-42].
- A human reviewer cannot watch faster than real time without losing information. One hour of footage therefore costs at least one labour-hour, about $37 at the BLS median police wage [ECO-22], before any write-up.
- These figures describe *observation*: what appears in the frame. Identifying who is in it, or inferring traits, adds error and needs reference data.

**Storage.** Collection has long been subsidised by falling storage costs.
- Backblaze's own drive purchases show hard-drive cost per GB falling from $0.114 (2009) to about $0.014 (late 2022), down 87.4% [ECO-32].
- In 2025–26 the trend *reversed*. Backblaze reports drive prices up about 46% since late 2025 as AI data centres absorbed production, with lead times of 12+ months. It raised its B2 cloud storage price from $6 to $6.95 per TB from May 2026 [ECO-33].
- TrendForce-based reporting shows per-GB prices rising from about $0.012–0.013 to $0.015–0.016.
- So storage is a modest, newly rising constraint on "keep everything" strategies. It does not touch the analysis cost collapse. Even at $0.016 per GB, a year of one person's 1-hour-a-day audio (low-bitrate speech, a few hundred MB) costs cents to store. *(analytical_inference; bitrate assumption not sourced)*

### 3. Human surveillance costs: the Bankston–Soltani baseline

Bankston and Soltani's "Tiny Constables and the Cost of Surveillance" (Yale L.J. Online, 2014) measured surveillance cost per target-hour, prompted by the concurrences in *United States v. Jones*:

| Technique | Cost per target-hour |
|---|---|
| Covert foot pursuit, standard five-agent team | ~$250 (~$50 per agent-hour, based on an FBI agent's ~$130,000 total salary) |
| Five agents in five cars | ~$275 [ECO-23] |
| GPS tracker | ~$10 over one day, $1.43 over a week, $0.36 over a month, as installation labour is spread over the tracking period [ECO-24] |
| Carrier-assisted cell-phone location tracking | $0.04–$4.17 over a month, from 2009 carrier price lists; Forbes called it "a thousandth of the price" of physical pursuit [ECO-25] |

The authors note that a single car plus a beeper over 28 days costs nearly 300 times as much as GPS for the same tracking.

Their key caveat matters most for this study. The figures cover only *acquiring* location information, not *reviewing or using* it [ECO-26].

- In 2014, acquisition had become cheap but analysis still required human attention.
- That is exactly the bottleneck Schneier pointed to in December 2023: "Spying is limited by the need for human labor. AI is about to change that." [ECO-31]
- He also separates *surveillance*, which is metadata (where you go, whom you call), from *spying*, which is content (what you say). The first got cheap in the 2000s–2010s. AI makes the second cheap.

Combining the series: AI transcription plus analysis of an hour of speech now costs about $0.20–$0.50, the same order as 2014 GPS tracking at $0.36/hour. So content analysis has fallen to the price point that location tracking reached a decade earlier [ECO-47]. *(analytical_inference)*

### 4. Human vs AI: measured comparisons

- **Staab et al., "Beyond Memorization" (ICLR 2024).** LLMs inferred personal attributes such as location, income, sex and age from 520 real Reddit profiles. They reached up to 85% top-1 and 95% top-3 accuracy (GPT-4: 85.5% top-1) [ECO-27], at about 100x lower cost and 240x less time than human labellers [ECO-28]. The human baseline even had extra information, so the comparison favours humans. The study is *inference*: it predicts attributes no one explicitly stated.
- **2025 follow-up on automated profiling with LLM agents** (arXiv 2505.12402). It reports about 30 seconds per profile versus about 1 hour for a human, roughly 120x faster, and about 50x cheaper assuming $30/hour human labour [ECO-29].
  - The smaller cost ratio than Staab's likely reflects different pricing and labour assumptions, not slower AI. *(analytical_inference)*
- **Lermen, Paleka, Swanson, Aerni, Carlini and Tramèr (2026, USENIX Security '26).**
  - The agent extracts identity features, searches semantically for candidates and reasons over the matches to link pseudonymous accounts to real identities.
  - It reaches up to 55% recall at 90% precision against near-zero for non-LLM baselines.
  - Each target takes minutes versus hours for a dedicated human investigator, at an estimated $1–$4 per profile (about $2,000 for all experiments) [ECO-30].
  - The authors frame the danger as *cost reduction*: the signals are ones a skilled investigator would recognise, and the novelty is doing it at scale.

### 5. Worked estimate: one hour of audio/video, or 1,000 posts, human vs AI

*All rows below are `estimate`/`analytical_inference`. Unit prices are sourced; the assumptions are mine.*

**Assumptions:**
- **A1.** Conversational speech at about 150 words per minute, so about 9,000 words per hour.
- **A2.** About 1.33 tokens per word, so about 12,000 tokens per hour of transcript.
- **A3.** The analysis prompt plus a structured profile output adds about 2,000 output tokens. Reasoning models may add 5–10k hidden tokens.
- **A4.** 1,000 social posts at about 40 words each, so about 40,000 words, or about 50,000 tokens.
- **A5.** Human analyst cost is $37.15/hour (BLS police median, wage only) or $50/hour (Bankston–Soltani FBI-agent rate).
- **A6.** A human reviews audio and video in real time plus 0.5 hours for notes, so 1.5 hours per media-hour.

| Task | Human cost (time) | AI cost (time) | Approx. ratio |
|---|---|---|---|
| (a) Transcribe 1 h audio | $97–$129 (2–4 labour-hours) | $0.18–$1.44 (minutes) | ~80x–660x |
| (b) Analyse 1 h transcript into a profile | $56–$75 (1.5 h) | $0.002 (Flash-Lite: 12k × $0.10/M + 2k × $0.40/M) to $0.035 (GPT-5: 12k × $1.25/M + 2k × $10/M); ~$0.14 with 10k reasoning tokens | ~400x–30,000x |
| (a+b) Transcribe and analyse 1 h of speech | ~$150–$200 | ~$0.20–$1.60 | ~100x–1,000x |
| (c) Review 1 h video | ≥$56 (1.5 h) | $0.19–$0.39 (Gemini 2.5 Flash input) or ~$6 (Rekognition face detection) | ~10x–300x |
| (d) Profile from 1,000 posts | ~$30–$37 (~1 h) | $0.006 (Flash-Lite) to $0.08 (GPT-5) for inference only | ~400x–6,000x |
| (e) Deanonymise a pseudonymous profile (incl. web search) | Hours of investigator time (~$50–$200) | $1–$4 (Lermen et al.) | ~25x–200x |

**Scale illustration** *(analytical_inference)*. Suppose an agency wanted to transcribe and summarise one hour of speech per day for 1 million people.
- At about $0.36/hour for transcription plus about $0.01 for small-model analysis, that is about $370,000 a day, or about $135m a year in API list prices.
- Doing the same with human labour at about $175 per hour would cost about $175m a day, or about $64bn a year. That is more than the entire 2025 video-surveillance hardware and software market [ECO-37], and it would need hundreds of thousands of full-time workers.
- Before AI, labour cost made population-scale content analysis impossible. It is now well within national security budgets.

The binding constraints have moved elsewhere: lawful access to the audio, storage, accuracy, and the human cost of *acting* on the output.

### 6. Commercial and state incentives: market sizes

**Advertising.** This is the main commercial reason to profile people.
- WARC puts 2025 global ad spend at $1.19 trillion (+8.9%), with digital-first platforms taking about nine in ten incremental dollars. WPP Media estimates $1.14tn. Magna, which measures media-owner revenue, estimates $979bn [ECO-34].
- Google's 2025 ad revenue was about $294.7bn and Meta's about $196bn [ECO-35].
- Every marginal gain in inferred-attribute targeting is monetised across this base, so a model that infers income or location from text (as Staab et al. show) is directly worth money. *(analytical_inference)*

**Data brokers.** Vendor estimates cluster around $278–$300bn (Grand View: $278bn in 2024). The range is extreme (from about $0.23bn to $434bn) because definitions vary. Treat the figure as *disputed* [ECO-36].

**Physical surveillance.**
- Omdia sizes the 2025 global video surveillance market at $27bn (+4.3%; China −2.0%), with 12.8% growth forecast for 2026, mainly from component price inflation [ECO-37].
- IHS Markit estimated about 1 billion cameras in operation by end-2021, 54% in China [ECO-38].
- Carnegie's AI Global Surveillance index found at least 75 of 176 countries using AI surveillance in 2019: facial recognition in 64, safe-city platforms in 56, smart policing in 52 [ECO-39].
- Lawful-interception market estimates cluster at $5–7bn for 2025 (Mordor Intelligence $5.47bn; Fortune Business Insights $6.82bn).

**Recurring-revenue models show the incentive structure.**
- US police buy Flock license-plate readers at about $2,500–$3,000 per camera per year plus installation, a subscription model that rewards growth in camera count.
- In September 2025 ICE contracted Zignal Labs ($5.7m over five years) for a platform its vendor claims analyses 8 billion posts per day [ECO-40]. The 8 billion figure is a vendor claim, not independently verified.

### 7. Do falling costs create a structural incentive for more pervasive surveillance?

**The Jevons-style case.**
1. Surveillance has historically been rationed by cost. That is the premise of both Bankston–Soltani's "tiny constables" argument and Schneier's labour-bottleneck argument [ECO-26, ECO-31].
2. When the analysis input becomes 100x–10,000x cheaper (Section 5), the set of targets worth analysing grows from "suspects" to "everyone whose data is already collected". Lermen et al. say this explicitly: the threat is scale, not superhuman skill [ECO-30].
3. General AI demand looks elastic. OpenRouter volume rose about 25x while prices fell 84% [ECO-13]. A secondary source attributes to Bain that token costs halved from December 2024 to December 2025 while tokens consumed rose 450%. One commentator estimates an elasticity of about 6.8 (single-author, low confidence).
4. Collection infrastructure is already sunk: about 1bn cameras, a ~$1.2tn ad ecosystem and commercial broker data [ECO-34, ECO-38]. The marginal cost of analysing *already-held* data is now the main variable, and it is collapsing.
5. Business models charge per sensor or per seat (Flock) and market *volume* (Zignal's "8 billion posts/day"), so suppliers have an incentive to expand coverage [ECO-40].

**Counter-arguments and constraints.**
1. **Spending may not track volume.** Citadel and Ramp data show consumption up 89% since July 2026 with spending flat [ECO-14]. Cheaper analysis can mean the *same* budget buys more coverage. That supports pervasiveness, but it does not prove budgets will grow.
2. **The cost of acting stays human.** Arrests, prosecutions, ad-campaign creative and investigations still need people. If the downstream action costs about $50–$275 per hour, the cheap upstream signal mostly changes *who* gets targeted, not *how many* can be acted on. *(analytical_inference)*
3. **Accuracy and base rates.** 85% top-1 attribute accuracy [ECO-27] or 55% recall at 90% precision [ECO-30] produces many false positives when applied to millions of people. Mass inference creates large error volumes that are costly to review. This may cap useful scale.
4. **Law.** EU AI Act Article 5 has banned untargeted facial-image scraping and most real-time remote biometric identification by police in public spaces since 2 February 2025, with fines up to €35m or 7% of turnover [ECO-43]. Legal rather than economic limits become the binding constraint. Their effect varies a great deal by jurisdiction.
5. **Hardware and storage.** Hard-drive prices are up about 46% [ECO-33], and frontier per-task costs are rising [ECO-08]. Very high-fidelity retention, or frontier reasoning per target, is not on the same price curve.
6. **Data access.** Cheap analysis is useless without lawful or practical access to the content. End-to-end encryption and platform API restrictions sit outside this cost curve.

**Assessment** *(analytical_inference / forecast)*. The evidence supports a *structural* incentive toward more pervasive content-level analysis of data that is already collected. The cost barrier that limited "spying" (as opposed to metadata surveillance) has fallen by two to four orders of magnitude, and per-capability prices are still falling about 10–13x per year [ECO-48].

The strongest remaining brakes are not economic. They are legal prohibitions, data-access barriers, error rates at scale, and the human cost of acting on outputs. Whether pervasiveness *actually* grows therefore depends mainly on governance, not on price.

## Quantitative evidence

**Table 1. LLM price per million tokens**

| Series | Year | USD/M tokens | Status | Source |
|---|---|---|---|---|
| Cheapest at MMLU≥42 (GPT-3 level) | 2021 | 60 | historical | a16z [5] |
| Cheapest at MMLU≥42 | 2024 | 0.06 | historical | a16z [5] |
| Cheapest at GPT-3.5 level (MMLU 64.8) | 2022 | 20 | historical | AI Index [6] |
| Cheapest at GPT-3.5 level | 2024 | 0.07 | historical | AI Index [6] |
| text-davinci-003 | 2022 | 20 | historical | OpenAI forum [9] |
| gpt-3.5-turbo | 2023 | 2 | historical | TechCrunch [10] |
| GPT-4o mini (input) | 2024 | 0.15 | historical | OpenAI [11] |
| GPT-5 (input / output) | 2025 | 1.25 / 10 | historical | TechCrunch [12] |
| gpt-5-nano (input / output) | 2025 | 0.05 / 0.40 | historical | TechCrunch [12] |
| Gemini 2.5 Flash-Lite (input / output) | 2025 | 0.10 / 0.40 | historical | [13] |
| OpenRouter average paid | Dec 2025 → Nov 2026 | 0.88 → 0.14 | historical (platform-reported) | OpenRouter [14] |

**Table 2. Rates of price decline**

| Estimate | Rate | Source |
|---|---|---|
| Epoch (Mar 2025), by milestone | 9x–900x / yr | [1] |
| Epoch, GPT-4 level on GPQA | 40x / yr | [1] |
| Epoch (Sep 2026), 5-benchmark average | 47% / qtr ≈ 13x / yr | [2] |
| Epoch (Sep 2026), new SOTA vs 2 years later | 66% / qtr vs 32% / qtr | [2] |
| a16z LLMflation | ~10x / yr (1,000x in 3 yrs) | [5] |
| AI Index 2025 | >280x over Nov 2022–Oct 2024 | [6] |
| MIT FutureTech, algorithmic only | ~3x / yr | [7] |
| AI Index: hardware cost / energy efficiency | −30% / yr; +40% / yr | [6] |

**Table 3. Transcription cost per audio hour**

| Provider | Year | USD / audio hour | Source |
|---|---|---|---|
| Rev (human) | 2026 | 119.40 | [17] |
| In-house human (3.5 h × $32.36) | 2024 | ~113 | [19] (derived) |
| Google STT standard | 2018 | 1.44 | [15] |
| Google STT v2 standard | 2026 | 0.96 | [16] |
| OpenAI whisper-1 | 2023 | 0.36 | [20] |
| Deepgram Nova-3 batch | 2026 | ~0.26 (disputed: 0.22–0.29) | [21] |
| gpt-4o-mini-transcribe | 2025 | ~0.18 (estimate) | [22] |

**Table 4. Bankston & Soltani (2014): cost per target-hour**

| Technique | 1 day | 1 week | 1 month | Source |
|---|---|---|---|---|
| Covert foot pursuit (5 agents) | $250 | $250 | $250 | [23] |
| Covert car pursuit (5 cars) | $275 | $275 | $275 | [23] |
| GPS tracker | $10 | $1.43 | $0.36 | [23][24] |
| Carrier cell tracking | — | — | $0.04–$4.17 | [24] |

**Table 5. Worked estimate: human vs AI** (estimate / analytical inference; see Section 5)

| Task | Human (USD) | AI (USD) | Unit-price sources |
|---|---|---|---|
| Transcribe 1 h audio | 97–129 | 0.18–1.44 | [15][17][19][20][22] |
| Analyse 1 h transcript | 56–75 | 0.002–0.14 | [12][13][18] |
| Review 1 h video | ≥56 | 0.19–0.39 (LLM); ~6 (Rekognition) | [18][29][30] |
| Profile from 1,000 posts | 30–37 | 0.006–0.08 | [12][13][27] |
| Deanonymise 1 profile | ~50–200 (hours of investigator time) | 1–4 | [28] |

**Table 6. Storage: HDD USD per GB**

| Year | USD / GB | Source |
|---|---|---|
| 2009 | 0.114 | Backblaze [31] |
| ~2017 | ~0.03 | Backblaze [31] |
| late 2022 | 0.0144 | Backblaze [31] |
| late 2025 → 2026 | ~0.012–0.013 → ~0.015–0.016 (prices up ~24–46%) | Backblaze / TrendForce reporting [32] |

**Table 7. Markets funding surveillance and profiling**

| Market | Size | Year | Source |
|---|---|---|---|
| Global advertising (WARC) | $1.19 tn | 2025 | [33] |
| Global advertising (WPP Media) | $1.14 tn | 2025 | [34] |
| Global advertising (Magna, media-owner revenue) | $979 bn | 2025 | [35] |
| Google advertising revenue | $294.7 bn | 2025 | [36] |
| Meta advertising revenue | ~$196 bn | 2025 | [36] |
| Data brokers (Grand View; disputed) | $278 bn | 2024 | [37] |
| Video surveillance (Omdia) | $27 bn (+12.8% forecast for 2026) | 2025 | [38] |
| Lawful interception (Mordor) | $5.47 bn | 2025 | [39] |
| Surveillance cameras installed (IHS Markit) | ~1 bn (54% in China) | 2021 | [40] |
| Flock LPR camera (per year) | $2,500–$3,000 | 2024–26 | [42] |

## Contradictions and competing explanations

- **Rate of decline.**
  - The figures conflict: 9x–900x per year (Epoch 2025), about 13x (Epoch 2026), about 10x (a16z), and more than 280x over about two years (AI Index).
  - The differences come mainly from which benchmark threshold is tracked and when. Recent capability levels collapse fastest.
  - These are not inconsistent so much as measuring different slices. A single "rate" should not be quoted without the threshold.
- **Per-token vs per-task.** Fixed-capability per-token prices collapse, while frontier per-task costs rise (MIT FutureTech). Reasoning models' token use may offset gains for the hardest analytic tasks.
- **Where the decline comes from.** Algorithms explain about 3x per year. The rest is hardware and pricing competition, possibly including below-cost pricing, which may not last.
- **Jevons.** OpenRouter (tokens up 25x, prices down 84%) points to elastic demand and rising spending. Citadel and Ramp (consumption up 89%, spend flat) suggest spending saturation in enterprise.
- **Deanonymisation recall.** The arXiv abstract says up to 55% at 90% precision. Secondary coverage cites 68% and "226 of 338" Hacker News users. These may be different paper versions or datasets; unresolved.
- **Human-vs-AI ratios.** Staab et al. report 100x cost and 240x time. The 2025 follow-up reports about 50x cost and about 120x time. Differences in human wage and model price assumptions likely explain the gap.
- **Storage direction.** The long-run decline (Backblaze 2009–2022) conflicts with the 2025–26 price spike. One secondary source says HDD prices kept falling while SSD prices rose.
- **Market definitions.** Advertising is $979bn–$1.19tn. Video surveillance is $27bn (Omdia) vs $56bn (MarketsandMarkets). Data brokers range from about $0.23bn to $434bn.
- **Vendor price discrepancies.** Deepgram is listed at $0.0036 / $0.0043 / $0.0048 per minute. Rekognition video face detection at $0.10 / $0.12 per minute.

## Limitations

- **No primary-source reading.** WebFetch was blocked for epoch.ai, arxiv.org, yalelawjournal.org and ashkansoltani.org. All figures rely on search snippets and secondary summaries.
- **Bankston–Soltani table not read in the original.** Duration-specific figures for pursuit and cell tracking may be incomplete, and the Stingray (~$105/hour) figure was excluded as unverified.
- **List prices ≠ effective prices.** State actors may self-host open-weight models more cheaply, or pay more for secure or on-premise deployments.
- **The worked estimates leave out real costs:** data acquisition, pipeline engineering, error review, legal process and storage. They show *marginal analysis cost*, not total programme cost.
- **US wage data, and not fully loaded.** Human costs use US median wages. Fully loaded costs (benefits, overhead) may be 1.3–2x higher, which would widen the ratios. *(not sourced; analytical assumption)* In lower-wage jurisdictions the ratios narrow.
- **Opaque market-size methods.** Data-broker, lawful-interception and surveillance market sizes come from commercial research vendors with opaque methodology.
- **Late-2026 frontier prices excluded.** Prices for GPT-5.5/6 and Claude Opus 4.x/5.x varied greatly across trackers, so they are omitted.

## Unresolved questions

1. What is the measured *total* cost of AI-enabled content surveillance programmes at population scale, including false-positive review?
2. Will the ~10x/year fixed-capability price decline continue, given HBM and HDD supply tightness and possible end of subsidised pricing?
3. How does surveillance-specific demand (state and commercial) respond to falling analysis costs? No direct elasticity estimate exists.
4. How do self-hosted, open-weight deployment costs for security agencies compare with API list prices?
5. Do base-rate false-positive problems put an effective ceiling on useful automated inference, regardless of price?
6. How much of the ~$1.2tn ad market and ~$27bn video-surveillance market is now driven by AI *inference* about individuals rather than direct observation?
7. Does the Lermen et al. $1–$4 per profile cost fall at the same ~10x/year rate as the underlying model prices?

## Sources

1. LLM inference price trends — Epoch AI — 2025 — https://epoch.ai/data-insights/llm-inference-price-trends
2. The plunging price of thought — Epoch AI (Emberson & Roodman) — 2026 — https://epoch.ai/publications/the-plunging-price-of-thought
3. The plunging price of thought (summary) — Center Consulting — 2026 — https://www.centerconsulting.com/ai-library/papers/2026-epoch-plunging-price-of-thought
4. LLM inference price trends (blog) — Epoch AI — 2025 — https://epoch.ai/blog/llm-inference-price-trends
5. Welcome to LLMflation – LLM inference cost is going down fast — a16z (G. Appenzeller) — 2024 — https://a16z.com/llmflation-llm-inference-cost/
6. AI Index 2025: State of AI in 10 Charts — Stanford HAI — 2025 — https://hai.stanford.edu/news/ai-index-2025-state-of-ai-in-10-charts
7. The Price of Progress: Algorithmic Efficiency and the Falling Cost of AI Inference — MIT FutureTech — 2025 — https://arxiv.org/abs/2511.23455
8. AI costs drop 280-fold… (AI Index coverage) — Tom's Hardware — 2025 — https://www.tomshardware.com/tech-industry/artificial-intelligence/ai-costs-drop-280-fold-but-harmful-incidents-rise-56-percent-in-last-year-stanford-2025-ai-report-highlights-china-us-competition
9. Text-davinci-003 API pricing — OpenAI Developer Community — 2023 — https://community.openai.com/t/text-davinci-003-api-pricing/373376
10. OpenAI launches an API for ChatGPT — TechCrunch — 2023 — https://techcrunch.com/?p=2557295
11. GPT-4o mini model page — OpenAI — 2024 — https://developers.openai.com/api/docs/models/gpt-4o-mini
12. OpenAI priced GPT-5 so low, it may spark a price war — TechCrunch — 2025 — https://techcrunch.com/2025/08/08/openai-priced-gpt-5-so-low-it-may-spark-a-price-war
13. Gemini 2.5 Pro and Flash are generally available… — SD Times — 2025 — https://sdtimes.com/ai/gemini-2-5-pro-and-flash-are-generally-available-and-gemini-2-5-flash-lite-preview-is-announced/ ; Gemini 2.5 Flash-Lite pricing — AnotherWrapper — 2026 — https://anotherwrapper.com/llm-pricing/gemini-2.5-flash-lite
14. State of AI, 2026 — OpenRouter — 2026 — https://openrouter.ai/state-of-ai
15. Toward better phone call and video transcription with new Cloud Speech-to-Text — Google Cloud — 2018 — https://cloud.google.com/blog/products/gcp/toward-better-phone-call-and-video-transcription-with-new-cloud-speech-to-text
16. Speech-to-Text pricing — Google Cloud — 2026 — https://cloud.google.com/speech-to-text/pricing/
17. Human transcription services — Rev — 2026 — https://rev.com/services/audio-transcription
18. Occupational Outlook Handbook: Police and Detectives — US BLS — 2024/25 — https://www.bls.gov/OOH/protective-service/police-and-detectives.htm
19. Occupational Outlook Handbook: Court Reporters and Simultaneous Captioners — US BLS — 2024 — https://www.bls.gov/ooh/legal/court-reporters.htm
20. whisper-1 model page — OpenAI — 2023– — https://developers.openai.com/api/docs/models/whisper-1
21. Deepgram pricing — Deepgram — 2026 — https://deepgram.com/pricing
22. Whisper API pricing — Cekura — 2025/26 — https://www.cekura.ai/blogs/whisper-api-pricing
23. Tiny Constables and the Cost of Surveillance: Making Cents Out of United States v. Jones — K. Bankston & A. Soltani, Yale Law Journal Online — 2014 — https://yalelawjournal.org/forum/tiny-constables-and-the-cost-of-surveillance-making-cents-out-of-united-states-v-jones
24. Cell phones let cops track people for a thousandth of the price, study finds — Forbes (A. Greenberg) — 2014 — https://www.forbes.com/sites/andygreenberg/2014/01/09/cell-phones-let-cops-track-people-for-a-thousandth-of-the-price-study-finds/
25. How long does it take to transcribe one hour of audio or video? — Rev — n.d. — https://www.rev.com/blog/resources/how-long-does-it-take-to-transcribe-audio-video
26. Beyond Memorization: Violating Privacy Via Inference with Large Language Models — Staab, Vero, Balunović, Vechev (ETH Zurich), ICLR — 2024 — https://arxiv.org/abs/2310.07298
27. Automated Profile Inference with Language Model Agents — arXiv 2505.12402 — 2025 — https://arxiv.org/pdf/2505.12402
28. Large-scale online deanonymization with LLMs — Lermen, Paleka, Swanson, Aerni, Carlini, Tramèr, USENIX Security '26 — 2026 — https://arxiv.org/abs/2602.16800 ; coverage: AI takes a swing at online anonymity — The Register — 2026 — https://www.theregister.com/2026/02/26/llms_killed_privacy_star/
29. How many tokens is an hour of video? — Mixpeek — 2025/26 — https://mixpeek.com/guides/how-many-tokens-is-an-hour-of-video ; Vertex AI generative AI pricing — Google Cloud — https://cloud.google.com/vertex-ai/generative-ai/pricing
30. Amazon Rekognition pricing — AWS — 2026 — https://aws.amazon.com/rekognition/pricing/
31. Hard Drive Cost Per Gigabyte — Backblaze — 2022 — https://www.backblaze.com/blog/hard-drive-cost-per-gigabyte/
32. AI workloads are breaking old storage assumptions — Backblaze — 2026 — https://www.backblaze.com/blog/ai-workloads-are-breaking-old-storage-assumptions/
33. Global ad market prospects upgraded to 8% but growth concentrated in Big Tech platforms — WARC — 2025 — https://www.warc.com/en/press/press-releases/25-12-11_global-ad-market-prospects-upgraded-to-8-but-growth-concentrated-in-Big-Tech-platforms
34. Total global ad revenue grew to $1.14 trillion in 2025: WPP Media — Marketing Brew — 2025 — https://www.marketingbrew.com/stories/2025/12/09/total-global-ad-revenue-grew-nearly-9-in-2025-wpp-media
35. Magna latest to downgrade global ad spending forecast, expects $979B — Marketing Dive — 2025 — https://www.marketingdive.com/news/magna-latest-to-downgrade-global-ad-spending-forecast-expects-979b/750871/
36. Meta Platforms vs Alphabet: which digital ad behemoth has an edge — Zacks — 2026 — https://www.zacks.com/stock/news/2876839/meta-platforms-vs-alphabet-which-digital-ad-behemoth-has-an-edge
37. Data Broker Market Report — Grand View Research — 2024/25 — https://www.grandviewresearch.com/industry-analysis/data-broker-market
38. Global video surveillance market grows 4.3% to $27 billion as AI demand intensifies supply chain pressures — Omdia — 2026 — https://omdia.tech.informa.com/pr/2026/july/global-video-surveillance-market-grows-4point3percent-to-27-billion-dollars-as-ai-demand-intensifies-supply-chain-pressures
39. Lawful Interception Market Size and Share — Mordor Intelligence — 2025 — https://www.mordorintelligence.com/industry-reports/lawful-interception-market
40. The Rise of the Surveillance State — ASIS Security Management — 2021 — https://www.asisonline.org/security-management-magazine/monthly-issues/security-technology/archive/2021/june/The-Rise-of-The-Surveillance-State/
41. The Global Expansion of AI Surveillance — Carnegie Endowment (S. Feldstein) — 2019 — https://carnegieendowment.org/research/2019/09/the-global-expansion-of-ai-surveillance
42. Flock contracts and prices 2026 — MaxIntel — 2026 — https://maxintel.org/flock-contracts-prices-2026.html
43. ICE will use AI to surveil social media — Jacobin — 2025 — https://jacobin.com/2025/10/ice-zignal-surveillance-social-media
44. AI and Mass Spying — Bruce Schneier (orig. Slate) — 2023 — https://www.schneier.com/blog/archives/2023/12/ai-and-mass-spying.html
45. AI's Jevons paradox may be losing steam — TechCrunch — 2026 — https://techcrunch.com/2026/12/09/ais-jevons-paradox-may-be-losing-steam/
46. Prohibited AI practices (Article 5) — EU AI Act (artificialintelligenceact.eu) — 2025 — https://artificialintelligenceact.eu/prohibited-ai-practices/
