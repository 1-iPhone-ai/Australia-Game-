# Corporate Surveillance — Research Dossier

Workstream prefix: COR. Prepared 2026-12-18 for "AI and the Future of Privacy: The Economics of Information Sovereignty".

## Scope and method

**Questions covered:** the data broker industry (state registries, the CFPB's FCRA rulemaking and its withdrawal, the California Delete Act's DROP platform); real-time bidding (RTB) broadcast volume; the size of the targeted-advertising market; FTC location-data enforcement (Kochava, X-Mode, InMarket, Gravy Analytics/Mobilewalla); connected cars and insurers (GM/OnStar, the Texas lawsuits, the FTC order). The brief also asked about workplace monitoring, emotion AI, surveillance pricing, AI chatbot data use, Meta AI glasses, Ring and Flock, and breaches such as National Public Data. Those topics are covered here only as analytical framing and open questions, because the tools ran out before they could be sourced (see below).

**Searches run (13 WebSearch queries, standard and extended mode):**
1. California data broker registry counts for 2025
2. The California Delete Act DROP platform launch
3. The CFPB withdrawal of the proposed FCRA data broker rule
4. Privacy Rights Clearinghouse (PRC) and EFF counts across the four state registries
5. DROP sign-ups and request volume in 2026
6. ICCL estimates of RTB broadcast volume
7. CalPrivacy's "record high" registry count
8. IAB/PwC internet ad revenue for full-year 2025
9. The FTC's Kochava settlement
10. IAB/PwC revenue history, 2019–2024
11. The FTC's GM/OnStar order
12. Texas AG suits against GM and against Allstate/Arity
13. Figures from the Texas GM lawsuit

**Source types used:**
- Government and regulators: Federal Register/GovInfo, CalPrivacy (privacy.ca.gov / cppa.ca.gov), FTC, Texas AG.
- NGO research: PRC/EFF letters, ICCL.
- Industry: IAB/PwC.
- Law-firm analyses: Proskauer, White & Case, Orrick.
- Reputable journalism: TechCrunch, The Register, Bloomberg Law, CBS, Dallas News, Insurance Journal, CyberScoop.

**Tool limitations encountered (material to how this dossier should be read):**
- **WebFetch was blocked.** Fetches of privacyrights.org and freshfields.com failed with DNS resolution errors because those hosts are outside this session's allowed network domains. So every figure here comes from search-result snippets and search-engine summaries. No primary document was read in full.
- **The shared WebSearch budget ran out after 13 queries.** The limit is 200 calls shared across all parallel agents in the workflow. Searches planned for the other topics returned "budget used up" and could not be run. Those topics are bossware/workplace monitoring, emotion AI, the FTC surveillance-pricing 6(b) study, AI chatbot training and retention (including the NYT v. OpenAI preservation order and ChatGPT ads), Meta AI glasses, Ring "Search Party" and face recognition, Flock, National Public Data and other breaches, and Rite Aid.
- **Consequences for this dossier:**
  - Those topics have no sourced claims in the JSON.
  - Anything said about them below is marked **[NOT VERIFIED IN-SESSION]**. It is background context from the model and needs verification before it is cited.
  - Two of the four requested datasets could not be built from sourced numbers: workplace-monitoring adoption and breach record counts.

## Key findings

1. **The federal route to regulating data brokers under the FCRA has closed for now.** The CFPB's 2024 proposal would have treated many data brokers as consumer reporting agencies. It was formally withdrawn in a Federal Register notice on 15 May 2025. The Bureau said legislative rulemaking was "not necessary or appropriate at this time" and that the proposal did not match its current reading of the FCRA. [COR-01, COR-02, COR-03]
2. **Only four states run broker registries, and they overlap poorly.** A PRC/EFF snapshot from April 2025 found about 750 unique broker entities across California, Vermont, Texas and Oregon. By state: Vermont 441 (current or expired), Oregon 275, Texas 226. California is reported as 522 or 459 depending on the document. The same analysis found 524 brokers listed elsewhere but missing from Texas's registry, and 309 missing from Vermont's. Statutory exemptions explain part of this gap; non-compliance may explain the rest. [COR-04 to COR-10]
3. **California's registry and its DROP deletion platform are the most important "information sovereignty" experiment in the US right now.**
   - In June 2026 the registry reached a record 581 brokers, the most since it began in 2020. Later counts range from 603 to "over 650", and CalPrivacy says 654 brokers are in DROP. [COR-11, COR-12, COR-22]
   - DROP opened to consumers on 1 January 2026. Brokers had to start processing requests on 1 August 2026, on a 45-day cycle, with a penalty of $200 per request per day for non-compliance. [COR-14, COR-15, COR-16]
   - Sign-ups grew from about 225,000 in six weeks to more than 550,000 by early October 2026. [COR-17 to COR-20]
   - CalPrivacy reports that 99% of DROP users had data deleted by at least one broker, and 70% by 100 or more brokers, in the first three months of processing. These are figures the agency reports about itself and have not been independently audited. [COR-21]
4. **The registry now asks brokers whether they sold data to AI developers.** A third-party analysis of the July 2026 registry file found that 32 of 603 registered brokers said they had. This is a small but measurable direct pipeline from brokers into AI training and inference. [COR-13]
5. **RTB is the largest broadcast channel for personal data, but the only systematic estimate dates from 2022.** The ICCL estimated a US person's online activity and location are broadcast 747 times a day, against 376 times a day in Europe. That totals about 294 billion broadcasts a day in the US and 197 billion in Europe. The "biggest data breach ever" framing is contested. [COR-25, COR-26, COR-27]
6. **The money behind behavioural targeting keeps growing quickly.**
   - US internet ad revenue reached $294.6bn in 2025, up 13.9% year on year. That is up from $124.6bn in 2019, roughly 2.4 times larger. [COR-28, COR-31, COR-32]
   - Programmatic, the channel RTB serves, reached $162.4bn (+20.5%). Social reached $117.7bn (+32.6%). [COR-29, COR-30]
7. **The FTC's location-data enforcement has settled on a consistent template, and it survived the 2025 change of administration.**
   - The template is a ban on selling sensitive or precise location data without consent, plus a supplier-assessment programme. It was used against X-Mode, InMarket, Gravy Analytics and Mobilewalla in 2024. [COR-35]
   - The FTC announced a proposed Kochava settlement on 4 May 2026. That case had been dismissed once, in May 2023, for failing to show substantial injury, which shows how hard these cases are to litigate. [COR-33, COR-34]
8. **Connected cars are now a proven pipeline from telematics to insurance pricing.**
   - The FTC's GM/OnStar order was finalised on 14 January 2026. It bans sharing with consumer reporting agencies for five years, inside a 20-year order, and requires affirmative consent. [COR-36, COR-37]
   - Texas sued GM in August 2024 and Allstate/Arity in January 2025. The Allstate case suffered a jurisdictional setback in April 2025. Sources give different figures for how many vehicles and Texans the GM suit covers. [COR-38, COR-39, COR-40]
9. **Most corporate surveillance runs on inference rather than direct observation.** RTB bid requests and connected-car telematics are things firms observe directly (location, URL, braking, time of day). Driving "scores", broker audience segments and AI-generated profiles are probabilistic inferences built on those signals. The legal remedies (consent bans, deletion) mostly target the observed inputs, not the inferences derived from them. [COR-41, COR-42]
10. **The policy centre of gravity has moved from federal rulemaking to state agencies and case-by-case FTC orders.** As a result, protections depend heavily on where a person lives. [COR-43]

## Detailed analysis

### 1. The data broker industry: size, registries and federal retreat

**How many brokers exist.** There is no authoritative count of US data brokers. The best proxy is the four state registries: California, Vermont, Texas and Oregon.

**The April 2025 PRC/EFF snapshot.** PRC and EFF compiled the four registries in April 2025 and sent letters to each state's attorney general on 24 June 2025. They found about 750 unique broker entities in total. [COR-04]
- Vermont listed 441 (current or expired). [COR-05]
- Texas listed 226. [COR-06]
- Oregon listed 275. [COR-07]

**California's figure differs between PRC documents.** PRC's online report said California "has grown by nearly 100 registrations to 522". The California letter of 24 June 2025 counted 459 in the CPPA registry at that point. [COR-08] Possible reasons include counting all entries versus only active ones, or snapshots taken at different times. With the documents unavailable, this cannot be resolved here.

**Cross-registry gaps.** These are the most telling numbers for registry effectiveness:
- 524 brokers appeared in other states' registries but not in Texas's. [COR-09]
- 309 were missing from Vermont's. [COR-10]

The letters themselves warn that this does not prove non-compliance. The four laws have different exemptions. California and Vermont require that a business "knowingly" collect and sell data; Texas and Oregon do not. A broker serving only Texas residents need not register in California. Still, the size of the gap suggests the registries undercount the industry. Registration works as a floor on the number of brokers, not a census. *(analytical inference)*

**California's growth in 2026.** In June 2026 CalPrivacy announced 581 registered brokers, "the highest number of registrants since the registry was established in 2020". [COR-11] Earlier coverage, around the January 2025 deadline, had noted counts dipping slightly, which some attributed to a fee increase.

Third-party tallies of later registry files run higher still:
- 603 brokers in a file last updated 29 July 2026.
- 625 in another count.
- "over 650" in CalPrivacy's own October 2026 DROP FAQ.
- 654 brokers participating in DROP, per CalPrivacy's August release. [COR-12, COR-22]

These counts are close but not consistent. They probably reflect different snapshot dates and whether brokers that registered late, or were registered by enforcement action, are included.

**The AI link.** One third-party analysis of the July 2026 file reported that 32 of 603 registered brokers told California they had sold data to an AI developer. [COR-13] The underlying registry field and the analysis method could not be checked in-session, so this is classed as an estimate with low-to-medium confidence. Even so, it is one of the few quantitative indicators of direct broker-to-AI data flows. It also matters for the study's economic framing: brokered personal data is becoming an *input* to AI systems as well as an output of ad-tech.

**The CFPB reversal.** In December 2024 the CFPB proposed treating data brokers that sell certain consumer information as consumer reporting agencies under the FCRA. That would have restricted sale for non-FCRA purposes such as marketing. The proposal was withdrawn in a Federal Register notice published on 15 May 2025. [COR-01] The Bureau said that "legislative rulemaking is not necessary or appropriate at this time". It also said the proposal did not match "the Bureau's current interpretation of the FCRA", which it was revising, and cited commenters' doubts about its statutory authority. [COR-02] Consumer Reports and EPIC condemned the withdrawal. [COR-03] The Bureau left open a future proposal, but nothing in the search results suggests one by December 2026.

*Analytical inference:* the federal route that would have reached the inferred-profile market (credit-adjacent segments, "header" data such as Social Security numbers and contact data) is closed. State registries, deletion mechanisms and FTC unfairness cases are now the main levers.

### 2. California's Delete Act and the DROP platform (2026)

**How DROP works.** DROP (the Delete Request and Opt-out Platform) is a free, state-run service created under SB 362 (2023). It lets a California resident send one deletion request to every registered broker.
- It opened to consumers on 1 January 2026. [COR-14]
- From 1 August 2026, brokers must download and process the request list at least every 45 days. Requests submitted before that date were queued. [COR-15]
- Non-compliance costs $200 "for each deletion request for each day the data broker fails to delete". [COR-16]
- A superseded CalPrivacy page refers to AB 883 shortening the cycle to every 30 days from 1 January 2027. This could not be confirmed against a current source.

**Adoption, from CalPrivacy's own releases:**

| When | Sign-ups | Source |
|---|---|---|
| About six weeks after launch (Feb 2026) | about 225,000 | [COR-17] |
| June 2026 | 300,000+ | [COR-18] |
| 25 August 2026 | 500,000+ | [COR-19] |
| Early October 2026 | 550,000+ | [COR-20] |

California has roughly 39 million residents, so this is low single-digit percentage uptake (*analytical inference*; the population figure was not re-sourced in-session). Growth also slowed after the initial surge.

A law-firm post cited "345,000+ deletion requests" around the 7 August 2026 board meeting. That is a different unit (requests rather than sign-ups) or a different date, so it is listed as a contradiction rather than reconciled.

**Outcomes.** CalPrivacy reports that in the first three months of processing, 99% of consumers had information deleted by at least one broker, and 70% by 100 or more brokers. [COR-21] The August release claimed 99.9% had a profile deleted by at least one broker, but also said only about 25% of brokers had reported processing at that point. [COR-23]

These are figures the agency reports about its own programme. "Deleted by a broker" means the broker reported a match and a deletion. There is no independent audit, and the figures say nothing about whether the data was re-acquired from upstream sources. CalPrivacy has started rulemaking on DROP compliance audits.

**Enforcement.** CalPrivacy's December 2026 release describes a continuing "trend of strong enforcement against data brokers" and a record number of registrations in 2026. [COR-24] Fine amounts and the number of actions could not be extracted from the snippet.

*Analytical inference — economics of DROP:* DROP lowers the cost of exercising a deletion right from hundreds of individual requests to one. This is the transaction-cost reduction that information-sovereignty models predict is needed before individual rights mean anything in practice. Its limits are structural:
- It covers only *registered* brokers in one state.
- It does not touch first-party collectors such as platforms, retailers, carmakers and AI chatbot providers.
- It deletes stored records but cannot stop new inferences being drawn from fresh observations.

### 3. Real-time bidding: the broadcast layer

**The ICCL estimates (May 2022).** The Irish Council for Civil Liberties used a 30-day look at RTB to estimate that:
- a person in the US has their online activity and location exposed **747 times a day** through RTB, against **376 times a day** in Europe; [COR-25]
- this totals about **294 billion** broadcasts a day in the US and **197 billion** in Europe. [COR-26]

The Register's coverage was headlined "up to 987 times a day". That appears to be the highest sub-national figure and should not be confused with the national average.

These remain the only widely cited estimates. No update was found, so they are 2022-vintage, and RTB volumes have probably risen alongside programmatic spending (see section 4).

**Disputed framing.** ICCL calls RTB "the biggest data breach ever recorded". The Register objected that "breach" implies bypassing defences, when RTB data is broadcast by design. An industry respondent cited "industry-leading safeguards". [COR-27]

**Observe versus infer.** A bid request directly carries *observed* signals: the URL or app, device identifiers, IP-derived or GPS location, and a timestamp. It can also carry *inferred* audience segments, for example health-interest categories. The privacy harm comes from two places: the volume of observed broadcasts, and anyone being able to collect bid streams without winning auctions. That second activity, "bidstream harvesting", is one route by which location brokers obtain data. The search results did not provide a quantitative estimate of how widespread bidstream harvesting is.

### 4. The targeted advertising market

**Market size.** The IAB/PwC Internet Advertising Revenue Report (30th edition, released 16 April 2026) put US internet ad revenue at **$294.6bn in 2025, up 13.9%**. [COR-28]

**The series since 2019:**

| Year | Revenue | Growth |
|---|---|---|
| 2019 | $124.6bn | — |
| 2020 | $139.8bn | +12.2% |
| 2021 | $189.3bn | +35.4% |
| 2022 | $209.7bn | +10.8% |
| 2023 | $225.0bn | +7.3% |
| 2024 | $258.6bn | +14.9% |
| 2025 | $294.6bn | +13.9% |

[COR-31, COR-32]

**2025 categories:**
- Programmatic: $162.4bn (+20.5%). [COR-29]
- Social: $117.7bn (+32.6%). [COR-30]
- Search: $114.2bn.
- Display: $81.6bn.
- Digital video: $78.0bn.
- Commerce/retail media: $63.4bn.

These categories overlap (for example, social video falls under both social and video), so they do not add up to the total. Also note that the +32.6% growth rate is given for *both* social and video in the search summary, which may be a summarisation error.

*Analytical inference:*
- Programmatic revenue is growing faster than the market overall, and commerce media turns first-party purchase data into ad inventory. Both mean the economic value of behavioural data is still rising, despite cookie deprecation and state privacy laws.
- AI is cited by IAB as a growth driver. AI targeting does not need third-party cookies if it can infer intent from first-party and contextual signals. This shifts surveillance from cross-site *observation* toward *inference*, a shift the study's other workstreams should test.
- The $294.6bn figure is the revenue pool that funds the surveillance stack. Deletion regimes such as DROP act on a small slice of the data supply feeding it.

### 5. FTC enforcement against location-data brokers

**The template.** In 2024 the FTC settled with X-Mode/Outlogic, InMarket, Gravy Analytics/Venntel and Mobilewalla. Law-firm commentary describes these orders as sharing a common structure [COR-35]:
- bans on selling sensitive-location data (and, in some orders, all precise location data) without affirmative consent;
- supplier-assessment requirements;
- deletion of historic data.

**Kochava.** The Kochava case was filed in August 2022. A federal judge in Idaho dismissed the first complaint in May 2023 for failing to show a significant risk of concrete harm, and the FTC amended its complaint. [COR-34] Bloomberg Law reported a settlement in principle dated 27 February 2026. The FTC announced a proposed order on 4 May 2026. [COR-33] The order:
- bars Kochava and its subsidiary Collective Data Solutions from selling or sharing precise location data without consent;
- requires a supplier assessment programme;
- requires reporting to the FTC when third parties misuse the data.

Commentators note it has a longer term than the 2024 orders. Court approval was not confirmed in the search results.

**Private litigation.** A parallel private class action, *Murphy v. Kochava*, ended in a final order on 14 November 2025 that introduced a "privacy block" filtering sensitive locations. [COR-40]

*Analytical inference:* the template's survival into 2026 under a differently-led FTC suggests location-data limits are now bipartisan baseline enforcement. But the orders bind only named firms. The 2023 dismissal shows that proving "substantial injury" from data sale alone is legally difficult without a statute.

**Rite Aid [NOT VERIFIED IN-SESSION].** The FTC's December 2023 order banned Rite Aid from using facial-recognition surveillance for a multi-year period, reported as five years. It was the first FTC action targeting biased, error-prone face recognition in retail. This could not be re-sourced in-session and is not in the JSON claims.

### 6. Connected cars and insurers

**The FTC order against GM/OnStar.** The FTC first unveiled its complaint and a proposed settlement in January 2025, and finalised the order on 14 January 2026 by a 2-0 vote. [COR-36] The order:
- bans GM and OnStar from sharing drivers' precise geolocation and driving-behaviour data with consumer reporting agencies for **five years**, within a **20-year** consent order;
- requires affirmative express consent before collecting, using or sharing connected-vehicle data;
- carves out sharing with emergency responders and for internal research.

The underlying conduct came to light through reporting by The New York Times. GM shared data via its "Smart Driver" programme with LexisNexis and Verisk. GM says it ended those deals and the programme in March/April 2024, and calls the order "above and beyond existing law". [COR-37]

**The Texas lawsuits.**
- **GM (August 2024).** Texas sued GM in Montgomery County state court, alleging GM sold driving data to insurers without consent. Sources disagree on the scale. [COR-38]
  - The AG's press release says over **1.5 million** Texans.
  - Insurance Journal and others say "Driving Scores" were compiled for **1.8 million** Texas drivers.
  - Dallas News says the technology was in **14 million** vehicles; The Register says **16 million** GM customers nationwide.
  - No resolution of the GM case was found.
- **Allstate and Arity (January 2025).** Texas sued Allstate and its subsidiary Arity, alleging data from **over 45 million Americans** was collected via an SDK embedded in third-party apps. The figure is in the AG release title, which was truncated in the search result. [COR-39] On 10 April 2025 a Montgomery County judge found Allstate, and also Arity, not subject to suit in Texas, which Bloomberg Law called a setback for the AG. [COR-39]

**Observe versus infer.** Connected cars *observe* precise location, speed, hard braking and time of driving directly, through the vehicle's own sensors. The "driving score" sold to insurers is an *inference*, a risk model built on those observations. The harm (higher premiums or denied coverage) flows from the inference. The FTC remedy restricts disclosure of the observed inputs to consumer reporting agencies, not the existence of the scoring models.

*Analytical inference:* this is the clearest documented case of surveillance data passing through a broker into a *price*. It links directly to the "surveillance pricing" question in section 7.

### 7. Topics not verified in-session (framing only)

The searches below could not be run. Statements here are **[NOT VERIFIED IN-SESSION]** context and must be confirmed before use. They are deliberately kept free of figures.

- **Surveillance pricing.** In January 2025 the FTC released preliminary staff findings from its 6(b) study of "surveillance pricing" intermediaries, which included Mastercard, Accenture, Revionics, Bloomreach, JPMorgan Chase, Task Software, PROS and McKinsey. The findings described intermediaries using location, demographics and browsing behaviour to target prices. The FTC later closed the public comment process. Several states considered or enacted disclosure or ban laws on algorithmic pricing (for example, New York's algorithmic pricing disclosure law). The current status as of December 2026 is unknown to this agent.
- **AI chatbot data use.** A 2025 preservation order in *The New York Times v. OpenAI* required OpenAI to retain consumer ChatGPT output logs that would otherwise have been deleted. It was later narrowed. Several AI providers changed their consumer terms in 2025 to train on user conversations by default, with an opt-out. OpenAI announced testing of advertising in ChatGPT around the start of 2026. These developments mean chatbot conversations, which capture users' stated intents, health questions and so on, are becoming both a retained record and potentially an ad-targeting signal. That is *observed* data of unusual intimacy. Specific dates, scopes and opt-in/opt-out defaults require verification.
- **Meta AI glasses.** Meta's Ray-Ban/Oakley AI glasses can capture photos, video and audio. In 2025 Meta changed its privacy settings so that "Meta AI with camera" was on by default and voice recordings were stored for AI improvement, with a narrower deletion option. Sales volumes and policy specifics need verification.
- **Ring and Flock.** In 2025 Ring introduced AI features, reportedly including "Search Party", which uses neighbours' cameras to find lost dogs, and a face-recognition feature for frequent visitors. It also announced a partnership with Flock Safety to route police evidence requests. Flock's automatic licence-plate reader network faced scrutiny over cross-jurisdiction searches. Specific launch dates and opt-in defaults need verification.
- **Workplace monitoring ("bossware") and emotion AI.** Surveys from various vendors and researchers report substantial employer adoption of employee-monitoring software since 2020. The EU AI Act bans emotion recognition in workplaces and education, with limited exceptions, from February 2025. No adoption figures could be sourced, so no dataset was built.
- **Breaches.** The 2024 National Public Data breach exposed a very large file of records, reportedly billions of rows including Social Security numbers, from a background-check broker. The company later filed for bankruptcy. Exact counts vary between reports, from billions of rows to a much smaller number of unique people, and could not be verified. So no breach-records dataset was built.

### 8. Synthesis: what AI changes

The following is analytical inference, building on COR-11, COR-13, COR-25, COR-28, COR-36 and COR-41/42.

1. **The cost of turning data into inferences collapses.** Brokers historically sold *observed* records (addresses, purchases, location pings) and coarse segments. Machine learning, and now large models, lower the marginal cost of producing *inferred* attributes (health status, financial stress, price sensitivity, risk scores) from the same inputs. Remedies focused on deleting or not selling observed data (DROP, the FTC location bans) leave inference capacity intact as long as fresh observation continues.
2. **New first-party sources of observation are not covered by broker law.** AI chatbots, smart glasses, connected cars and doorbell networks are first-party collectors. California's broker definition generally excludes businesses with a direct consumer relationship, so DROP does not reach them.
3. **The market keeps growing.** At $294.6bn and growing about 14% a year, US digital advertising pays for continuous re-observation. A one-time deletion depreciates quickly unless the deletion is applied continuously (DROP's 45-day cycle is a partial answer) and extends to new data sources.
4. **The governance of corporate surveillance in the US is fragmenting.** It is moving away from federal rulemaking (the CFPB withdrawal) toward state agencies (CalPrivacy, the Texas AG) and individual FTC orders. Protection is therefore unevenly distributed by geography, an equity dimension of "information sovereignty".

## Quantitative evidence

**Table 1. Registered data brokers by state (snapshot counts)**

| Jurisdiction | Count | As of | Status | Source |
|---|---|---|---|---|
| Vermont | 441 (current or expired) | Apr 2025 | estimate (PRC/EFF tally) | [4] |
| Oregon | 275 | Apr 2025 | estimate | [4] |
| Texas | 226 | Apr 2025 | estimate | [4] |
| California | 522 (PRC report) / 459 (CA letter) | Apr–Jun 2025 | disputed | [3], [5] |
| All four, unique entities | ~750 | Apr 2025 | estimate | [4] |
| California | 581 (record high) | Jun 2026 | confirmed (agency) | [9] |
| California | 603 | 29 Jul 2026 file | estimate (third-party) | [11] |
| California (DROP participants) | 654 | Aug 2026 | confirmed (agency) | [10] |

**Table 2. US internet advertising revenue (IAB/PwC)**

| Year | Revenue ($bn) | YoY growth |
|---|---|---|
| 2019 | 124.6 | — |
| 2020 | 139.8 | 12.2% |
| 2021 | 189.3 | 35.4% |
| 2022 | 209.7 | 10.8% |
| 2023 | 225.0 | 7.3% |
| 2024 | 258.6 | 14.9% |
| 2025 | 294.6 | 13.9% |

Sources: [14], [15], [16].

**Table 3. 2025 US internet ad revenue by category (categories overlap)**

| Category | 2025 ($bn) | YoY |
|---|---|---|
| Programmatic | 162.4 | +20.5% |
| Social media | 117.7 | +32.6% |
| Search | 114.2 | +11% |
| Display | 81.6 | +9.8% |
| Digital video | 78.0 | reported +32.6% (possible summarisation error) |
| Commerce media | 63.4 | +18% |

Source: [14], [15].

**Table 4. California DROP sign-ups (cumulative, agency-reported)**

| Date | Sign-ups |
|---|---|
| ~mid-Feb 2026 | ~225,000 |
| Jun 2026 | 300,000+ |
| 25 Aug 2026 | 500,000+ |
| early Oct 2026 | 550,000+ |

Sources: [8], [9], [10].

**Table 5. RTB broadcast estimates (ICCL, 2022)**

| Region | Exposures per person per day | Total broadcasts per day |
|---|---|---|
| United States | 747 | ~294 billion |
| Europe | 376 | ~197 billion |

Sources: [12], [13].

**Table 6. Connected-car case figures (alleged, disputed)**

| Figure | Value | Source |
|---|---|---|
| Texans whose data GM sold (AG release) | 1.5 million+ | [19] |
| Texas drivers with "Driving Scores" | 1.8 million+ | [21], [22] |
| GM vehicles with the technology | 14 million+ (Dallas News) / 16 million customers (Register) | [22], [23] |
| Americans' data collected by Allstate/Arity (alleged) | 45 million+ | [20] |
| FTC GM ban on sharing with CRAs | 5 years, within a 20-year order | [17], [18] |

## Contradictions and competing explanations

- **California's 2025 broker count.** PRC's online report says 522; its 24 June 2025 letter says 459. Likely causes are different snapshot dates or counting expired entries. Baker Law separately reported a slight decline at the January 2025 deadline, linked to a fee rise.
- **California's 2026 broker count.** Figures include 581 (June release, agency), 603 (July file, third-party), 625 (third-party), "over 650" (October FAQ) and 654 (August DROP participants). These probably differ in date and in whether DROP participation equals registration.
- **DROP volume units.** CalPrivacy reports sign-ups (500,000+ by August). A law-firm post reported "345,000+ deletion requests" around 7 August 2026. These are either different units or a lagged figure.
- **DROP outcome rates.** The August release says 99.9% of users had at least one deletion; the October FAQ says 99%. Meanwhile only about 25% of brokers had reported processing in August. High per-user rates can coexist with low broker coverage, because a single large broker deleting counts as "at least one".
- **RTB framing.** ICCL calls RTB a "data breach"; The Register and industry dispute the term. Also, the "987 times a day" headline is easily confused with the 747/day US average.
- **GM/Texas figures.** The scale is given as 1.5 million Texans, 1.8 million Texans, 14 million vehicles or 16 million customers. These could be different populations (customers vs. vehicles vs. scored drivers) rather than contradictions.
- **GM's view of the FTC order.** GM says the order exceeds existing law and is partly moot because Smart Driver had already ended. The FTC treats it as necessary forward-looking relief.
- **IAB 2024 framing.** One release calls 2024 growth the "highest since 2021"; other IAB materials call 2024 a record. Both can be true: record level, highest growth since 2021.

## Limitations

- WebFetch was unavailable (hosts blocked), so no primary PDF or webpage was read in full. All figures come from search-engine snippets and summaries, which may paraphrase or garble them (for example, the duplicated +32.6% growth rate for social and video).
- The shared search budget ran out after 13 queries. Bossware, emotion AI, surveillance pricing, AI chatbot data, Meta glasses, Ring/Flock, Rite Aid and breaches are not sourced in this dossier.
- State registry counts depend on snapshot dates and definitions. Registration is a legal-status measure, not a census of the industry.
- DROP outcome statistics are reported by the agency itself and have not been independently audited.
- The ICCL RTB estimates date from 2022 and rest on ICCL's own method and extrapolation.
- IAB/PwC figures are industry-reported revenue, not audited, and cover the US only.
- Status of court approval for the Kochava order, and resolution of Texas v. GM, are unconfirmed.

## Unresolved questions

1. What did the FTC's surveillance-pricing 6(b) study conclude, and what happened to it in 2025–26? Which states enacted personalised-pricing disclosure laws or bans, and what do they cover?
2. What is the current scope of chat-log retention after the narrowing of the NYT v. OpenAI preservation order? What are the defaults for training on conversations across major AI chatbot providers as of late 2026, and how does ChatGPT advertising use conversation context?
3. How prevalent is workplace monitoring software in 2025–26 (adoption rates by survey), and what does emotion AI look like in the workplace after the EU AI Act ban?
4. What are the verified unique-person and record counts for the National Public Data breach and other major 2024–26 breaches?
5. What are the defaults for Ring's face-recognition and "Search Party" features, what do they cover, and what is the state of the Ring–Flock partnership?
6. Has the ICCL or anyone else updated its RTB broadcast estimates since 2022?
7. Does DROP deletion persist, or are deleted records re-acquired from upstream sources within the 45-day cycle? Is any independent audit planned?
8. What do the 32 (or more) brokers that report selling to AI developers sell, and to whom?
9. Did the court approve the Kochava order? Has Texas v. GM been resolved?

## Sources

1. Federal Register Vol. 90 No. 93 (15 May 2025): CFPB withdrawal of the proposed rule "Protecting Americans from Harmful Data Broker Practices (Regulation V)" — US Government Publishing Office — 2025 — https://www.govinfo.gov/content/pkg/FR-2025-05-15/html/2025-08644.htm
2. CFPB withdraws proposed rule that would have prevented data brokers from selling or misusing consumers' sensitive personal data — Consumer Reports Advocacy — 2025 — https://advocacy.consumerreports.org/press_release/cfpb-withdraws-proposed-rule-that-would-have-prevented-data-brokers-from-selling-or-misusing-consumers-sensitive-personal-data
3. Why Are Hundreds of Data Brokers not Registering with States? — Privacy Rights Clearinghouse — 2025 — https://privacyrights.org/resources-tools/reports/why-are-hundreds-data-brokers-not-registering-states
4. Many data brokers aren't registering across state lines, privacy groups say — CyberScoop — 2025 — https://cyberscoop.com/many-data-brokers-arent-registering-across-state-lines-privacy-groups-say/
5. Letter to California AG Rob Bonta on data broker registration (24 June 2025) — PRC & EFF — 2025 — https://www.eff.org/files/2025/06/24/2025-06-24_-_california_data_broker_letter.pdf
6. Letter to Vermont AG Charity Clark on data broker registration (24 June 2025) — PRC & EFF — 2025 — https://www.eff.org/files/2025/06/24/2025-06-24_-_vermont_data_broker_letter.pdf
7. Letter to Texas AG Ken Paxton on data broker registration (24 June 2025) — PRC — 2025 — https://privacyrights.org/sites/default/files/2025-06/2025-06-24%20-%20Texas%20Data%20Broker%20Letter.pdf
8. DROP FAQ: 10 Common Questions about DROP — California Privacy Protection Agency (CalPrivacy) — 2026 — https://privacy.ca.gov/2026/10/drop-faq-blog/
9. Privacy Momentum Builds: 300,000+ Californians Sign Up for DROP as Registered Data Brokers Hit a Record High — CalPrivacy — 2026 — https://privacy.ca.gov/2026/06/privacy-momentum-builds-300000-californians-sign-up-for-drop-as-registered-data-brokers-hit-a-record-high/
10. Half a Million Californians Have Signed up for DROP to Delete their Personal Information from Data Brokers — CalPrivacy — 2026 — https://privacy.ca.gov/2026/08/half-a-million-californians-have-signed-up-for-drop-to-delete-their-personal-information-from-data-brokers/
11. 32 of 603 Registered Data Brokers Told California They Sold Your Data to an AI Developer — Talika (third-party analysis) — 2026 — https://talika.ai/signal/which-data-brokers-sell-to-ai-2026
12. RTB online ad auctions (ICCL RTB data reports) — Irish Council for Civil Liberties — 2022 — https://www.iccl.ie/RTB
13. Your data's auctioned off up to 987 times a day, NGO reports — The Register — 2022 — https://www.theregister.com/2022/05/18/advertisers_broadcast_pii_more_than/
14. Digital Ad Revenue Climbs to Nearly $300B as IAB Celebrates 30 Year Anniversary — IAB — 2026 — https://www.iab.com/news/digital-ad-revenue-climbs-to-nearly-300b-as-iab-celebrates-30-year-anniversary/
15. IAB: Ad Revenue Reached $294.6B In 2025 — MediaPost — 2026 — https://www.mediapost.com/publications/article/414357/iab-ad-revenue-reaches-2946b-in-2025.html
16. Digital Ad Revenue Surges 15% YoY in 2024, Climbing to $259B — IAB — 2025 — https://www.iab.com/news/digital-ad-revenue-2024/ (2019–2023 series also from IAB/PwC reports: https://iab.com/wp-content/uploads/2022/04/IAB_Internet_Advertising_Revenue_Report_Full_Year_2021.pdf ; https://www.tvtechnology.com/news/iab-internet-ad-revenue-increased-108-to-dollar2097b-in-2022 ; https://www.iab.com/news/2023-u-s-digital-advertising-industry-hits-new-record-according-to-iabs-annual-internet-advertising-revenue-report/)
17. FTC finalizes order settling allegations GM and OnStar collected and sold geolocation data without consumers' consent — FTC — 2026 — https://ftc.gov/news-events/news/press-releases/2026/01/ftc-finalizes-order-settling-allegations-gm-onstar-collected-sold-geolocation-data-without-consumers
18. The FTC's data-sharing order against GM is finally settled — TechCrunch — 2026 — https://techcrunch.com/2026/01/14/the-ftcs-data-sharing-order-against-gm-is-finally-settled/
19. Attorney General Ken Paxton sues General Motors for unlawfully collecting drivers' private data — Office of the Texas Attorney General — 2024 — https://www.texasattorneygeneral.gov/news/releases/attorney-general-ken-paxton-sues-general-motors-unlawfully-collecting-drivers-private-data-and
20. Attorney General Ken Paxton sues Allstate and Arity for unlawfully collecting, using and selling over 45 million Americans' data — Office of the Texas Attorney General — 2025 — https://www.texasattorneygeneral.gov/news/releases/attorney-general-ken-paxton-sues-allstate-and-arity-unlawfully-collecting-using-and-selling-over-45
21. Texas sues GM for allegedly collecting drivers' data, then selling it to insurers — Insurance Journal — 2024 — https://amp.insurancejournal.com/news/southcentral/2024/08/14/788354.htm
22. Texas is suing General Motors for collecting driver data directly from vehicles — Dallas Morning News — 2024 — https://dallasnews.com/news/watchdog/2024/09/03/texas-is-suing-general-motors-for-collecting-driver-data-directly-from-vehicles
23. Texas sues General Motors (driver data) — The Register — 2024 — https://www.theregister.com/2024/08/14/texas_sues_general_motors/
24. Allstate Ends Texas Data Collection Claims in Latest Paxton Blow — Bloomberg Law — 2025 — https://news.bloomberglaw.com/ip-law/allstate-ends-texas-data-collection-claims-in-latest-paxton-blow
25. FTC to ban Kochava subsidiary from selling sensitive location data to settle charges — FTC — 2026 — https://www.ftc.gov/news-events/news/press-releases/2026/05/ftc-ban-kochava-subsidiary-selling-sensitive-location-data-settle-charges-they-sold-location-data
26. FTC settles with data broker Kochava over sale of sensitive location data: key takeaways — White & Case — 2026 — https://www.whitecase.com/insight-alert/ftc-settles-data-broker-kochava-over-sale-sensitive-location-data-key-takeaways
27. FTC remains on the location data beat: agency settles long-running Kochava enforcement — Proskauer — 2026 — https://www.proskauer.com/blog/ftc-remains-on-the-location-data-beat-agency-settles-long-running-kochava-enforcement-even-as-state-regulation-has-already-changed-the-landscape
28. A view from DC: Kochava is not enough — IAPP — 2026 — https://www.iapp.org/news/a/a-view-from-dc-kochava-is-not-enough
29. Kochava Inc. settles location data trade practice suit with FTC — Bloomberg Law — 2026 — https://news.bgov.com/ip-law/kochava-inc-settles-location-data-trade-practice-suit-with-ftc
30. CalPrivacy Continues Trend of Strong Enforcement Against Data Brokers — CalPrivacy — 2026 — https://privacy.ca.gov/2026/12/calprivacy-continues-trend-of-strong-enforcement-against-data-brokers/
31. Delete Request and Opt-Out Platform (DROP) — California Privacy Protection Agency — 2026 — https://cppa.ca.gov/data_brokers
32. California DROP: Delete Your Data From All Brokers — Clym — 2026 — https://www.clym.io/blog/california-drop-platform-delete-your-data-from-data-brokers
33. California data broker registry 2026: 625 brokers, how to search — DataBrokerFiles (third-party) — 2026 — https://databrokerfiles.com/california-data-broker-registry-2026
34. More scrutiny of California data brokers — BakerHostetler — 2025 — https://bakerlaw.com/insights/more-scrutiny-of-california-data-brokers
35. EPIC condemns CFPB's withdrawal of proposed rules to rein in data brokers — EPIC — 2025 — https://epic.org/epic-condemns-cfpbs-withdrawal-of-proposed-rules-to-rein-in-data-brokers/
