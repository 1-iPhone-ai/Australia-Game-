# Strategic Forecasting Inputs — Research Dossier

*Workstream prefix: FOR. Date of compilation: 18 December 2026. This workstream supplies inputs, base rates and leading indicators for scenarios covering 2027-2040. It does not build the scenarios.*

## Scope and method

**Research questions.** The brief asked for:

- compute and capability trend data (training compute, algorithmic efficiency, inference cost, METR time horizons);
- expert forecasts and surveys (AI Impacts 2023, Metaculus, Freedom House *Freedom on the Net*);
- how surveillance technology diffuses (Carnegie AIGS, Chinese exports);
- adoption curves for privacy-enhancing technologies (PETs) and for regulation (UNCTAD and Greenleaf law counts);
- public opinion trends;
- forecasts for smart glasses and CCTV;
- historical analogies (the crypto wars, earlier surveillance diffusion);
- leading indicators and catalysts for three scenario families: (a) Sovereignty Expansion, (b) Uneven Sovereignty, (c) Surveillance Dominance.

**Searches run (first pass): none succeeded.** *(The remediation pass on 18 December 2026 then ran 25 searches; see Revision note.)* This workstream started after the shared web-search budget for the run (200 calls across all agents) was used up. The first three WebSearch calls (Epoch training compute, METR doubling, Freedom on the Net 2025) all came back "budget used up". WebFetch to the primary sources also failed: epoch.ai, metr.org and freedomhouse.org all returned DNS-resolution errors (`ENOTFOUND`), meaning those hosts are outside the sandbox's allowed network. As the tool guidance requires, I did not try to work around this with other search routes.

**How evidence was assembled instead.** The evidence comes in three tiers, labelled throughout:

1. **Sibling cross-references (FOR-01 to FOR-23).** These are claims already sourced by sibling workstreams 01 (historical), 03 (agents), 04 (economics), 05 (government), 06 (corporate) and 07 (sovereignty) during their own web searches. The original sibling claim IDs are cited (e.g. AGT-25, ECO-03). Their status classes are kept, but I did **not** re-fetch these sources.
2. **Unverified background recall (FOR-24 to FOR-37).** These are facts I believe to be well established, from training data up to about mid-2026, that could not be checked in-session. Following the convention set by workstream 08 (PETs), each is labelled `analytical_inference`, starts with "[Unverified background recall …]", and has medium or low confidence. The URLs are the canonical publisher pages I expect hold the information, but **none were opened in this session**. This covers the core requested items: Epoch training-compute growth, AI Impacts 2023, Freedom on the Net 2023-2025, UNCTAD and Greenleaf counts, US state privacy laws, smart glasses, and the crypto wars. *Remediation pass: these have since been verified or corrected against search results and relabelled (see Revision note); new claims FOR-41 to FOR-46 were added.*
3. **Analytical inference and forecasts (FOR-38 to FOR-40), plus the derived growth multipliers.** This is my own arithmetic and reasoning on the tier-1 and tier-2 inputs.

**Source types represented (via siblings).** NGO and research institutes (METR, Epoch AI, Carnegie, Pew); government (ODNI, CalPrivacy); peer-reviewed or preprint research (MIT FutureTech, arXiv agent studies); industry analysts (Omdia, DLA Piper, OpenRouter, Backblaze); journalism (CBS, TechCrunch).

**Bottom line on reliability.** The capability and cost trend inputs are reasonably well sourced, through the siblings. The governance-diffusion inputs this workstream was asked to supply (Freedom on the Net, UNCTAD and Greenleaf, smart-glasses shipments) were **not verified** in the first pass. *Update, remediation pass (18 December 2026):* they have now been checked against live search results, and the corrected figures appear throughout this dossier. The method and the remaining gaps are set out in "Revision note (remediation pass)" at the end. Where a primary host could not be fetched, the evidence is search-result snippets or secondary reporting, and each claim says so.

## Key findings

1. **AI capability is compounding faster than any governance curve. The rate is also uncertain and appears to be speeding up.** METR measured the 50% task-completion time horizon of frontier agents doubling about every 7 months, or about 3.3x per year, in its March 2025 study. Its Q4 2026 update puts the doubling time at about 3.61 months (95% CI 2.08-4.94), roughly 10x per year, with horizons of up to about 27 hours. Naive extrapolation saturates METR's benchmark (200 hours) around July 2027; METR calls this an extrapolation, not a forecast, and the confidence interval implies anywhere from early to late 2027. Part of the speed-up is methodological: under METR's TH1.1 suite the post-2023 doubling time is 131 days, against 165 days under TH1. [FOR-01, FOR-02, FOR-03, FOR-46]
2. **The cost of a fixed level of AI analysis is falling by roughly an order of magnitude a year, but published estimates span a wide range.** Epoch's figures are 9-900x per year (2025), about 13x per year on average, and about 4.7x per year for mature capability (2026). MIT FutureTech puts the purely algorithmic gain at about 3x per year. Hardware cost falls about 30% per year. [FOR-04, FOR-05, FOR-06, FOR-07]
3. **Demand is growing faster than prices are falling (a Jevons pattern).** OpenRouter token volume grew about 25x year on year to November 2026 while the average price paid fell 84%. Cheaper inference therefore means much more inference in total, including for surveillance-type analysis. [FOR-08]
4. **Training compute is growing 4-5x per year (Epoch AI; frontier trend 5.3x per year, 2010-2024; about 5x per year for frontier language models since 2020 on Epoch's November 2026 dashboard). Runs of about 2e29 FLOP are estimated to be feasible by 2030.** Power is the first constraint and chip manufacturing the second. Separately, the compute needed to reach a given performance level halves about every 8 months (95% CI about 5-14). [FOR-24, FOR-25, FOR-26]
5. **State AI surveillance is diffusing steadily but slowly in country terms, at about 9% a year.** The count of countries went from 75 of 176 (2019) to 97 of 179 (2022). Chinese-linked vendors supplied 63 countries, against 32 for US vendors (2019). IHS Markit estimated about 770 million installed cameras in 2019 and *projected* more than 1 billion by 2021. That is a projection, not a measured count. [FOR-09, FOR-10, FOR-11]
6. **Legal adoption curves are close to saturation, and their slope is shallow (about 4.6% a year).** Greenleaf counted 120 countries with national data privacy laws in 2017, then 132 (2019), 145 (2021), 157 (2022), 162 (2023) and 172 (March 2025). UNCTAD's figure is about 137 of 194 countries (about 71%), a 2021 figure. US states with comprehensive privacy laws reached 19 by 2024. None were added in 2025, and four more were added in 2026, giving about 23-24 depending on definition. [FOR-31, FOR-32, FOR-33, FOR-42]
7. **Freedom House reports 16 consecutive years of decline in global internet freedom, through the 2026 edition.** The editions show 13 years (2023; 70 countries), 14 (2024; 72 countries, 27 down and 18 up), 15 (2025; 72 countries, 28 down and 17 up) and 16 (2026). In 2026, coverage was cut to 38 countries, of which 16 declined and 8 improved. The 2023 report found generative AI used to distort information in at least 16 countries, and laws in 22 countries requiring or rewarding machine-learning content removal. *Freedom in the World* reported a 19th consecutive year of decline in 2025 and a 20th in 2026. [FOR-29, FOR-30, FOR-37, FOR-41, FOR-45]
8. **More law has not produced more enforcement.** Annual GDPR fines were flat at about EUR 1.2 billion in 2024-2025, and about 57% of cumulative fines came through one regulator (Ireland). [FOR-15]
9. **Public concern is high, rising and not partisan. The control data do not show resignation.** Concern about government data use rose from 64% to 71% (2019 to 2023). The share saying they have little or no control over company data *fell* from 81% to 73%, under somewhat different wording. Concern about AI rose from 37% to 50% (2021 to 2025), with Republicans and Democrats nearly identical. [FOR-13, FOR-14]
10. **There are early adoption signals for state-provided sovereignty tools.** California's DROP data-broker deletion platform had more than 155,000 sign-ups by 20 January 2026 and more than 550,000 by early October 2026, roughly 1.4% of the state's population. It reportedly passed 600,000 by mid-December. [FOR-16]
11. **Wearable cameras are the fastest-growing new surface for observation.** EssilorLuxottica reported 2 million Ray-Ban Meta units sold between October 2023 and February 2025. It then reported more than 7 million Meta AI glasses sold in 2025 alone, with production capacity targeted at 10 million a year by end-2026. Counterpoint measured 2024 smart-glasses shipments up 210%. IDC forecasts about 27 million units by 2030. The 2024 I-XRAY demo and Meta's reported 2026 "Name Tag" plans show that face-to-identity inference is technically ready. [FOR-21, FOR-34, FOR-43, FOR-44]
12. **The historical analogies are mixed.** Mandated key escrow (the Clipper Chip) faded after Matt Blaze's 1994 paper showed the escrow could be bypassed. Encryption outcomes are now being set country by country: Apple withdrew Advanced Data Protection for new UK users on 21 February 2025. Section 702 estimated targets grew about 12% a year between 2013 and 2025 (the CY2025 figure is corroborated, not confirmed), even under legal constraint. [FOR-19, FOR-35, FOR-36]
13. **Forecast reliability for 2030-2040 is low.** Expert timelines moved 13 years between two surveys a year apart, and METR's doubling estimate roughly halved within 20 months. Scenario construction should rely on ranges and leading indicators, not point forecasts. [FOR-27, FOR-40]

## Detailed analysis

### 1. Compute, capability and cost trends: the "supply side" of AI inference about people

**Training compute.** Epoch AI's 2024 analysis is the canonical base rate. It found that training compute for notable and frontier models is best described as growing 4-5x per year: 5.3x per year for the frontier from 2010 to May 2024 (90% CI 4.9-5.7x). Language models grew faster (up to about 9x per year between 2017 and 2024) until they caught up with the overall frontier in mid-2020. Epoch's trends page (November 2026) still shows about 5x per year for frontier language models since 2020 [FOR-24, verified via search snippets]. Anchor points from Epoch's database:

| Model | Year | Training compute | Basis |
|---|---|---|---|
| GPT-4 | 2023 | about 2.1e25 FLOP | Epoch estimate (low precision) |
| Gemini 1.0 Ultra | 2023 | about 5e25 FLOP | Epoch estimate (lower confidence) |
| Llama 3.1 405B | 2024 | about 3.8e25 FLOP | Epoch, high precision (parameters x tokens) |

The GPT-3 row was deleted in the remediation pass because it was not re-sourced (dataset `frontier_training_compute`). Epoch's *Can AI Scaling Continue Through 2030?* (August 2024) judged training runs of about 2e29 FLOP likely feasible by 2030, roughly 10,000x the GPT-4 level. Power is the constraint likely to bind first. Chip manufacturing comes second: about 100 million H100-equivalents, enough for about 9e29 FLOP. Feasibility depends on developers being willing to invest hundreds of billions of dollars [FOR-26].

Training compute matters for privacy only indirectly. Bigger models bring better multimodal perception and reasoning, and these flow through to cheap inference about people.

**Algorithmic efficiency.** Ho et al. (NeurIPS 2024) estimate that the compute needed to reach a given language-model performance level halves about every 8 months, with a 95% CI of about 5-14 months [FOR-25]. MIT FutureTech's 2025 decomposition is more conservative on the inference side. Once hardware price declines and the effects of open-model competition are stripped out, it finds pure algorithmic inference efficiency improving about 3x per year [FOR-06].

**Inference cost: the variable that matters most for surveillance economics.** Sibling workstream 04 found that the cost of AI *analysis* (rather than of collection) is the cost that has collapsed. The rate estimates differ:

- **Epoch, 2025:** 9-900x per year, depending on the benchmark milestone; about 40x per year for GPT-4-level science reasoning [FOR-04].
- **Epoch, September 2026:** about 13x per year on average since 2023, fastest for newly frontier capabilities (about 66% per quarter) and slowing to about 4.7x per year two years after a capability first appears [FOR-05].
- **AI Index 2025:** hardware costs falling about 30% a year [FOR-07].

For forecasting, the key structural point is that **mature capabilities, which are exactly the ones useful for mass surveillance (transcription, OCR, face matching, text attribute inference), sit on the slower 4.7x-per-year part of the curve.** They are nonetheless already cheap enough that compute is no longer the binding constraint. A naive extrapolation [FOR-39, forecast, low confidence] runs as follows:

- From 2026 to 2030, the compute cost of analysing a fixed corpus falls a further ~500x (at 4.7x per year) to ~29,000x (at 13x per year).
- Taken to 2035, the same rates give implausible figures (10^6 to 10^10x).

This shows the extrapolation should not be taken literally. What it does establish is that by the early 2030s the marginal cost of AI analysis is effectively zero next to the costs of data access, sensors, legal process and enforcement.

**Demand response.** OpenRouter's 2026 data show token volume up about 25x year on year while the average price paid fell 84% [FOR-08]. This is a Jevons-type rebound: falling unit costs expand total use. Applied to surveillance, the forecasting inference is that **cheaper analysis expands the scope of what gets analysed** (more people, more archives, retrospective reprocessing). It does not mainly lower surveillance budgets.

**Agentic capability (METR).** METR's time-horizon metric is the most direct indicator of whether AI can carry out multi-step investigations on its own: finding, linking and compiling information about a person.

| METR measurement | Doubling time | Implied growth | Other detail |
|---|---|---|---|
| 2025 study | about 7 months | about 3.3x per year | [FOR-01] |
| Q4 2026 update | 3.61 months (CI 2.08-4.94) | about 10x per year (CI about 5.4x-54x) | frontier 50% horizons of about 27 hours on its verifiable subset [FOR-02] |

METR's January 2026 TH1.1 re-estimate expanded its suite from 170 to 228 tasks. The full-period doubling time stayed at about 196 days, but the post-2023 doubling time came out at 131 days, against 165 days under TH1 [FOR-46]. The doubling time therefore depends on the suite and the time window. METR also flags that naive extrapolation exhausts its suite's 200-hour ceiling around July 2027. That is an extrapolation, not a forecast, and the confidence interval spans roughly early to late 2027 [FOR-03]. After that, *the main measuring instrument for this trend will need replacing*, which is itself a forecasting risk.

Sibling evidence shows what these horizons mean in practice: an agent matched professional private investigators' profiling quality at about 1/18th of the cost [FOR-22]. This is an inference capability (linking public traces), not an observation capability.

**Constraints that could bend the curves.** Storage costs are not guaranteed to keep falling. Backblaze reports hard-drive prices up about 46% since late 2025 because AI data centres are absorbing supply [FOR-23]. Omdia attributes most of the 2026 video-surveillance market growth to component price inflation [FOR-12]. Power and fabrication limits (Epoch) are the main physical brakes on training scale. None of these constraints looks likely to reverse the fall in the cost of *inference* on already-collected data.

### 2. Expert forecasts and surveys

**AI Impacts 2023 ESPAI (Grace et al., published in JAIR).** The survey drew 2,778 researchers who had published at top AI venues, and was fielded 5-24 October 2023. In aggregate they gave a 50% chance of "high-level machine intelligence" by 2047, 13 years earlier than the 2022 survey's 2060 [FOR-27]. Among societal risks, 73% said substantial or extreme concern is warranted about authoritarian rulers using AI to control their populations, and 79% about AI manipulating large-scale public opinion [FOR-28]. The first pass also gave 86% for misinformation; that figure could not be confirmed and has been removed. For this study, the second figure is the most relevant expert-opinion base rate: concern about AI-enabled state control is a *majority* view among AI researchers, not a fringe one.

**Reliability.** The 13-year shift in a single year is itself the main lesson about reliability [FOR-40]. Expert aggregate forecasts respond strongly to salient recent progress, and the framing of a question changes answers by decades. Long-range point forecasts should be treated as low-reliability inputs.

**Metaculus.** It could not be accessed (no search budget, and network limits). Its questions on comprehensive US federal privacy law, end-to-end encryption mandates and AI-surveillance prevalence remain unresolved inputs.

**Freedom House, *Freedom on the Net* (verified via search snippets in the remediation pass; freedomhouse.org could not be fetched directly).**

- **2023, "The Repressive Power of Artificial Intelligence":** 13th consecutive year of decline across 70 countries (29 down, 20 up). Generative AI was used in at least 16 countries to sow doubt, smear opponents or sway public debate. Laws in 22 countries required *or rewarded* platforms for using machine learning to remove content; one Freedom House passage says "at least 21". At least 47 governments deployed paid commentators [FOR-29].
- **2024 (June 2023-May 2024 coverage):** 14th consecutive year, 72 countries, 27 down and 18 up. Kyrgyzstan had the largest decline and Zambia the largest gain. A record 43 countries saw users physically attacked or killed for their online activity [FOR-30].
- **2025 (June 2024-May 2025):** 15th consecutive year, 72 countries, 28 down (the press release says 27) and 17 up. Kenya had the largest decline and Bangladesh the largest gain. The report lists AI-generated content among manipulation tactics and has a section on "The Perils and Promises of AI Sovereignty" (text not retrieved) [FOR-30].
- **2026, "Seismic Shifts on the Global Internet" (published October 2026, June 2025-May 2026):** 16th consecutive year. After funding losses, coverage was cut from 72 to 38 countries; 16 declined and 8 improved. Iran had the largest decline, including a roughly 88-day nationwide shutdown, the longest the series has recorded. In 10 of the 38 countries, age-assurance laws were proposed, passed or implemented [FOR-41, corroborated].
- **The parent series, *Freedom in the World*:** a 19th consecutive year of decline in the 2025 edition (60 countries down, 34 up) [FOR-37], and a reported 20th in the 2026 edition (54 down, 35 up) [FOR-45, corroborated].

Freedom House does not publish a single global average score for internet freedom. The "consecutive years of decline" counter is therefore given as the chart-ready series, alongside the country counts (dataset `freedom_on_the_net_trend`). The 2026 country counts are not comparable with earlier years because the sample changed.

Interpretation: **the base rate for the 2011-2026 editions is uninterrupted year-on-year net decline.** A scenario that assumes a reversal by 2030 has to name a specific catalyst. The 2026 coverage cut is itself a signal: the capacity to *measure* internet freedom is shrinking.

### 3. Surveillance technology diffusion

**Countries.** Carnegie's AI Global Surveillance Index, and its 2022 update, are the best panel data available [FOR-09]:

| Measure | 2019 | 2022 |
|---|---|---|
| Countries using AI surveillance | 75 of 176 | 97 of 179 |
| Countries using public facial recognition | 64 | 78 |
| Countries using smart policing | 52 | 69 |

That is about 9% compound annual growth in adopting countries (dataset `annual_growth_rates_comparison`). Extrapolating mechanically: if growth continued at 9% from 97, it would pass 150 countries by about 2027. The ceiling is the number of countries itself, so the more useful forecasting variables from here on are *intensity* and *integration*, not country counts.

**Vendor geopolitics.** In 2019, Chinese-linked vendors (Huawei, Hikvision, Dahua, ZTE) supplied 63 countries, Huawei alone at least 50. US firms supplied 32 [FOR-10]. AIGS does not separate lawful from unlawful use, and just over half of advanced democracies were themselves users. Surveillance diffusion is therefore not only an authoritarian export story, although Chinese vendor finance and bundled "safe city" packages lower adoption costs for lower-income states.

An updated, post-2022 count of vendor footprints could not be found in this session.

**Sensors.** IHS Markit estimated about 770 million cameras installed in 2019, about 54% of them in China, and *projected* more than 1 billion by 2021. The 1 billion figure is a projection, not a later measured count [FOR-11]. Estimates for China vary several-fold (see Contradictions). In dollar terms, Omdia puts the 2025 market at $27 billion, up 4.3%, with China down 2.0%, and forecasts +12.8% for 2026, mainly from price inflation [FOR-12]. This suggests that **camera saturation is approaching in China, and growth is moving to AI upgrades of existing cameras, ALPR networks and wearables.**

The US analogue is Flock's licence-plate-reader network, with about 110,000 mapped nodes. At the same time, at least 30 localities cancelled or deactivated Flock cameras [FOR-17]. This is the clearest current example of diffusion and local backlash happening together.

**Inside a democracy.** Section 702 estimated targets grew about 3.9x from 2013 to 2025, about 12% a year [FOR-19, corroborated: the CY2025 figure has not been read in the ODNI report itself]. This happened despite repeated reform fights. The statute lapsed in June 2026 and collection continued under existing certifications. The December 2026 legislative status is **disputed** [FOR-18]. One report has a six-month extension passing the House 333-88. Another describes H.R. 11245 as an extension to 31 December 2029. Neither has been confirmed. **The base rate: legal friction in democracies changes the form and oversight of surveillance far more often than it reduces its volume.**

**Wearables and smart glasses (verified in the remediation pass; dataset `smart_glasses_units`).**

- **EssilorLuxottica, Q4 2024 call (February 2025):** 2 million Ray-Ban Meta units sold since the October 2023 launch, and a target of 10 million units a year of production capacity by end-2026, which it later said would come earlier.
- **EssilorLuxottica, FY2025 results (11 February 2026):** more than 7 million Meta AI glasses (Ray-Ban and Oakley) sold in 2025 alone. Bloomberg, citing anonymous sources, reported talks on 20 million or more a year of capacity. AI-glasses revenue nearly doubled year on year in Q2 2026, but no 2026 unit figures were disclosed [FOR-34].
- **Counterpoint:** 2024 smart-glasses shipments up 210% (after +156% in 2023), Meta holding over 60% share, and the market passing 2 million units. It projects about 60% CAGR through 2029 [FOR-43].
- **IDC:** forecasts depend heavily on scope and vintage. A June 2026 estimate gives about 13.6 million units in 2026 and 27.3 million in 2030, while a September 2025 release gave 43.1 million by 2029 for a broader category [FOR-44, forecast, low confidence].

The I-XRAY demo (2024) showed real-time identification of strangers by chaining glasses video, public face search and an LLM. Reports in 2026 said Meta was considering a native face-recognition feature [FOR-21]. More than 7 million a year were already selling in 2025, and capacity is targeted at 10 million or more. At that scale, camera-equipped glasses form a privately owned, mobile, first-person sensor network, largely outside data-broker law (sibling 06). This is the strongest technological catalyst toward Surveillance Dominance *by private actors*.

### 4. PET and regulatory adoption curves

**Regulatory adoption (verified via search snippets in the remediation pass; dataset `countries_with_data_protection_laws`).**

- **Greenleaf:** 120 countries with national data privacy laws (2017), 132 (2019), 145 (2021), 157 (2022), 162 plus 20 bills (2023) and 172 (as at 15 March 2025; 12 new laws in 2023/24). From 2017 to 2025 that is about 4.6% compound growth. Greenleaf's own averages are 3.3 new countries a year since 1973 and 5.4 a year since 2020 [FOR-32].
- **UNCTAD:** about 137 of 194 countries (about 71%), plus about 9% with drafts. This is a 2021 figure, reported via the World Bank and MLex; UNCTAD's own page could not be read. UNCTAD's own releases show 58% (2019) and 66% (2020) [FOR-31, corroborated].
- **US states with comprehensive consumer privacy laws:** 19 passed between 2018 and 2024 (FPF). **None were enacted in 2025**, the first such year since 2020 (IAPP). Four were enacted in 2026 (Alabama, Louisiana, Oklahoma and Vermont), giving 23 (FPF) or 24 (MultiState) depending on whether Florida counts. There is still no federal law [FOR-33, FOR-42]. The first pass described this as "an S-curve in its steep phase", which is not supported: adoption has been stop-start, not a smooth S-curve. The 2018-2023 intermediate counts were deleted from the dataset because they were not re-sourced.
- **EU AI Act:** biometric prohibitions applied from February 2025 [FOR-20]. The proposed delay to high-risk obligations ("Digital Omnibus") is unresolved here.

**Enforcement.** Enforcement is the weak link. Annual GDPR fines were flat at about EUR 1.2 billion (2024 to 2025), and enforcement is concentrated in one regulator [FOR-15]. My analytical inference [FOR-38] is that **the global law-count curve is saturating while capability curves compound.** From 2027, the marginal variable for sovereignty is enforcement capacity, technical defaults and procurement rules, not whether a law exists.

**PET adoption.** Sibling 08 covers this in detail. Here, as forecasting inputs:

- Default end-to-end encryption reached billions of users through WhatsApp (2016) and Messenger (2023) (sibling PET-11/12, unverified there too).
- The newest quantified adoption curve is California's DROP: more than 155,000 sign-ups by 20 January 2026, more than 242,000 by late February, more than 550,000 by early October, and reportedly more than 600,000 by mid-December 2026 [FOR-16, corroborated]. The first pass gave "225,000 in six weeks"; that figure could not be confirmed and has been removed. If DROP followed a typical early-adopter curve it might plausibly reach 1-3 million Californians by 2028. That is an inference, not a forecast with a source.

The pattern in the evidence: **PETs diffuse at scale only when they are a default set by a platform or the state** (E2EE by default, DROP as a single request). Opt-in tools stay at low single-digit population shares.

### 5. Public opinion

US data from Pew (siblings):

- **Concern about corporate data use:** 79% (2019), 81% (2023).
- **Concern about government data use:** 64% (2019), 71% (2023).
- **Little or no control over what companies do with their data:** 81% (2019), 73% (2023), under somewhat different question wording.
- **More concerned than excited about AI:** 37% (2021), 50% (2025).

The AI figure is identical for Republicans and Democrats [FOR-13, FOR-14].

**Forecasting implications.**

1. Concern is broad, cross-partisan and rising. That makes it a *latent* coalition which a catalyst event could activate.
2. *(Corrected in remediation pass.)* The share reporting little or no control over company data *fell* (81% to 73%), so perceived control did not fall. The data do not by themselves show resignation; the change may reflect a wording difference or modestly higher perceived control. More people say they have little understanding of privacy law (63% to 72%), which is consistent with confusion more than empowerment. Historically, privacy concern has produced only episodic political action, usually following a scandal: Snowden in 2013 was followed by the USA FREEDOM Act in 2015 (sibling 01).

No comparable multi-country time series was gathered.

### 6. Historical analogies

- **The crypto wars, 1990s.** Matt Blaze's 1994 paper, "Protocol Failure in the Escrowed Encryption Standard", showed that the Clipper Chip's key escrow could be bypassed. Accounts say Clipper "seemed rather quickly to die" afterwards; the cost of the hardware approach and weak demand were also factors [FOR-35, corroborated]. The often-cited dates for Clipper's abandonment (1996) and for the relaxation of US export controls (January 2000) were not confirmed in-session. *Lesson:* mandated weakening of a general-purpose technology failed when the commercial benefit was large and the technology could be deployed globally.
- **The crypto wars, 2020s.** The 2020s show fragmentation instead. Apple stopped offering Advanced Data Protection to new UK users on 21 February 2025, after a reported Investigatory Powers Act technical capability notice whose terms neither side has confirmed [FOR-36, confirmed via Apple's support notice]. *Lesson:* the likely outcome is **Uneven Sovereignty by jurisdiction**, not a global win for either side.
- **Snowden (2013) to the USA FREEDOM Act (2015).** A scandal ended one bulk program (Section 215 phone records), while overall 702 targeting continued to rise [FOR-19]. *Lesson:* catalysts change specific programs, not aggregate trends.
- **Diffusion of CCTV and ALPR.** These spread through local procurement, with little legislative debate, until a scandal or data-sharing controversy prompted local cancellations (Flock, 2025-2026) [FOR-17]. *Lesson:* backlash happens at the local level and lags deployment by years.

### 7. Leading indicators and catalysts by scenario

The table below is analytical inference [FOR-38, FOR-40] built on the evidence above.

| Scenario | Leading indicators to watch (measurable) | Potential catalysts |
|---|---|---|
| **(a) Sovereignty Expansion** | DROP-style deletion tools pass 5% of covered population; annual GDPR and other DPA fines grow faster than 20% a year; on-device inference share rising (sibling 08); a federal US privacy law, or a warrant requirement attached to 702; Freedom on the Net streak broken (net improvement); E2EE defaults extended to cloud backups in large markets; AIGS-style country count stalls | A large AI-enabled stalking or doxxing scandal involving consumer glasses or agents; court rulings extending Carpenter to purchased data or AI inference; Apple/Google shipping privacy-by-default agents |
| **(b) Uneven Sovereignty** (base case implied by current trends) | Law counts keep rising about 5% a year while enforcement stays flat; jurisdiction-specific E2EE carve-outs (the UK pattern) spread; protections vary by US state; EU AI Act delays; price falls for premium privacy products (sibling 07) outpace any public provision | Divergent rulings on encryption orders; trade blocs splitting on AI rules; vendors offering "sovereign" versus standard tiers |
| **(c) Surveillance Dominance** | METR horizons keep doubling in under 6 months; native face recognition launches on mass-market glasses; installed base of 10 million or more glasses a year; AIGS count passes 150 countries; Freedom on the Net decline continues past 2027; data-broker sales to AI developers grow (sibling 06: 32 of 603 CA brokers in 2026); lapses in surveillance statutes produce no reduction in collection | Security shocks (terrorist attack, war) driving emergency powers; mandatory client-side scanning (EU CSAM regulation); collapse in agent-investigation cost ratios (one 2026 preprint reports about 18x; single study); major state-backed AI surveillance exports with finance packages |

## Quantitative evidence

**Table 1. Capability and cost growth rates (annualised)**

| Series | Rate reported | x per year | Status | Source |
|---|---|---|---|---|
| METR 50% time horizon (2025) | 7-month doubling | 3.28 (derived) | estimate | [FOR-01] METR 2025 |
| METR 50% time horizon (Q4 2026) | 3.61-month doubling (CI 2.08-4.94) | 10.0 (5.4-54) | estimate | [FOR-02] METR 2026 |
| Frontier training compute | 4-5x per year (frontier 5.3x, 2010-2024) | 4.5 | estimate | [FOR-24] Epoch AI |
| Compute to fixed LM performance | halves about every 8 months (95% CI 5-14) | about 2.8 (derived) | estimate | [FOR-25] Ho et al. |
| Price of fixed capability, average | -47% per quarter | about 13 | estimate | [FOR-05] Epoch 2026 |
| Price of fixed capability, mature | -32% per quarter | about 4.7 | estimate | [FOR-05] Epoch 2026 |
| Price, GPT-4-level GPQA | — | about 40 | estimate | [FOR-04] Epoch 2025 |
| Algorithmic inference only | — | about 3 | estimate | [FOR-06] MIT FutureTech |
| ML hardware cost | -30% per year | 1.43 (derived) | estimate | [FOR-07] AI Index 2025 |
| Token volume (OpenRouter) | +25x year on year | 25 | estimate | [FOR-08] OpenRouter |

**Table 2. Diffusion and governance base rates**

| Series | Start | End | Implied CAGR | Status | Source |
|---|---|---|---|---|---|
| Countries using AI surveillance (AIGS) | 75 (2019) | 97 (2022) | about 9% | corroborated | [FOR-09] |
| Section 702 estimated targets | 89,138 (2013) | 349,823 (2025) | about 12% | corroborated | [FOR-19] |
| Countries with privacy laws (Greenleaf) | 120 (2017) | 172 (2025) | about 4.6% | confirmed | [FOR-32] |
| US states with comprehensive privacy law | 19 (2024) | 23-24 (2026) | stop-start (0 new in 2025, 4 in 2026) | confirmed / corroborated | [FOR-33, FOR-42] |
| Annual GDPR fines | EUR 1.2bn (2024) | EUR 1.2bn (2025) | about 0% | confirmed | [FOR-15] |
| Freedom on the Net decline streak | 13 yrs (2023) | 16 yrs (2026) | — | confirmed (2023-25) / corroborated (2026) | [FOR-29, FOR-30, FOR-41] |
| Cameras installed worldwide | 770M (2019) | more than 1bn (2021, projected) | about 14% | estimate | [FOR-11] |
| CA DROP sign-ups | 155k (20 Jan 2026) | 550k (early Oct 2026) | — | corroborated | [FOR-16] |
| Meta AI glasses sold (EssilorLuxottica) | 2M cumulative (Oct 2023-Feb 2025) | 7M+ in 2025 alone | — | confirmed (company-reported) | [FOR-34] |

**Table 3. Public opinion (US, Pew)**

| Indicator | Earlier | Later | Source |
|---|---|---|---|
| Concerned about government data use | 64% (2019) | 71% (2023) | [FOR-13] |
| Little/no control over company data | 81% (2019) | 73% (2023) | [FOR-13] |
| More concerned than excited about AI | 37% (2021) | 50% (2025) | [FOR-14] |

**Table 4. Expert forecast instability**

| Indicator | Earlier value | Later value | Source |
|---|---|---|---|
| AI Impacts 50% HLMI year | 2060 (2022 survey) | 2047 (2023 survey) | [FOR-27] |
| METR doubling time | 7 months (Mar 2025) | 3.61 months (Nov 2026); TH1.1 post-2023: 131 days | [FOR-01, FOR-02, FOR-46] |

## Contradictions and competing explanations

- **Inference cost decline: 3x versus 13x versus 40x versus 900x per year.** These figures differ mainly in *what is held constant*: the benchmark milestone, whether hardware is included, and whether the capability is mature. They are not necessarily in conflict. For surveillance-relevant mature capabilities, the lower end (about 3-5x) is the more defensible planning assumption [FOR-04, FOR-05, FOR-06].
- **Is METR's acceleration real?** The halving of the doubling time could reflect real acceleration, for example from reasoning and agent scaffolding. It could equally be partly an artefact of switching benchmarks (TH1, TH1.1, TH2) and very wide confidence intervals. METR's own TH1.1 re-estimate moved the post-2023 doubling time from 165 to 131 days just by changing the suite [FOR-02, FOR-46].
- **UNCTAD versus Greenleaf law counts.** UNCTAD gives about 137 of 194 (a 2021 figure, reported via secondary sources); Greenleaf gives 172 (March 2025). The gap comes from differences in coverage (non-UN jurisdictions), inclusion criteria and update timing [FOR-31, FOR-32].
- **Law diffusion versus freedom decline.** Most countries now have privacy laws and the EU AI Act prohibitions are in force, yet internet freedom has declined in every edition from 2011 to 2026 (16 consecutive years) and AI surveillance adoption keeps rising. Two explanations compete: (i) the laws are mostly aimed at commercial processing and exempt the state; (ii) enforcement capacity is weak and concentrated.
- **Camera counts.** China's installed base is estimated variously at 200M and at 567-700M. IHS Markit's figure of more than 1 billion cameras by 2021 is a projection, not a measured count. Omdia's dollar growth reflects price inflation rather than more units [FOR-11, FOR-12].
- **Opinion: resignation or empowerment?** Concern rose while the share reporting little or no control fell (81% to 73%, with a wording change). That is not evidence of resignation. It may reflect the wording or slightly higher perceived control, and the data cannot settle the question [FOR-13].
- **Section 702 (disputed).** The June 2026 lapse is verified by siblings. The December 2026 picture is not. A 333-88 House six-month extension is unconfirmed, and another report describes H.R. 11245 as an extension to 31 December 2029. The 29 April 2026 House renewal (235-191) is not itself contested: it passed the House and died in the Senate [FOR-18].
- **Smart-glasses volumes.** Counterpoint says the 2024 market passed 2 million units (one write-up says 3 million). EssilorLuxottica alone sold more than 7 million Meta glasses in 2025. IDC forecasts range from about 13.6M (2026) to 43.1M (2029), depending on scope and vintage [FOR-34, FOR-43, FOR-44].
- **Freedom on the Net comparability.** The 2026 edition covered 38 countries instead of 72, so its 16-down, 8-up split cannot be compared with earlier years. Only the consecutive-decline counter is continuous [FOR-41].

## Limitations

- **First pass: no live sources were retrieved.** In the remediation pass, 25 searches were run. WebFetch to freedomhouse.org, unctad.org and privacylaws.com still failed DNS resolution, so verification relies on search-result snippets and secondary reporting. Each claim records this.
- **FOR-01 to FOR-23 depend on sibling workstreams' sourcing.** They were not re-fetched here, apart from METR (FOR-01 to FOR-03), which was re-checked in the remediation pass. Verifier corrections have been applied.
- **FOR-24 to FOR-37 have been verified, corrected or trimmed** against search results. Three items could not be confirmed and were removed: the 86% AI Impacts misinformation figure, UNCTAD's '15% none', and the Clipper and export-control dates. Post-June-2026 items (FOR-41, FOR-42, FOR-44, FOR-45) rest on search summaries and are labelled corroborated or forecast.
- **Smart-glasses data are fragmentary.** The figures are company-reported annual units plus analyst growth rates and forecasts with inconsistent scopes; there is no single shipment time series. No Metaculus data and no post-2022 vendor-footprint data are available. The training-compute dataset stops at 2024 models.
- **Coverage is US- and EU-heavy.** Opinion data is US-only.
- **The derived growth multipliers are simple compound-rate conversions.** They assume constant rates, which historical evidence (for example IDC's DataSphere forecast revisions noted by sibling 01) shows to be fragile.

## Unresolved questions

- What do the detailed AI sections of *Freedom on the Net* 2025 ("The Perils and Promises of AI Sovereignty") and 2026 say? Only summaries were seen.
- What does UNCTAD's tracker show now, read directly (the 137/194 figure dates from 2021)?
- How many Meta glasses were sold in 2026 (no unit figures were disclosed in H1 2026), and has Meta launched face recognition on its glasses?
- What is the final status of the EU AI Act high-risk timeline and of the EU CSAM ("chat control") regulation?
- Will METR's accelerated doubling persist once its suite saturates (around mid-2027), and what replaces the metric?
- What is the actual December 2026 status of Section 702 legislation (the six-month extension or H.R. 11245 to 2029), and is a warrant requirement attached?
- What probabilities do Metaculus and other aggregated forecasters give for a US federal privacy law, E2EE mandates, and AI surveillance prevalence by 2030?
- Is there an updated AIGS-style index (post-2022) of country adoption and of Chinese versus US vendor footprints?

## Sources

*Items 1-23 were sourced through sibling workstreams' searches. Items 24-39 were originally recalled. In the remediation pass they were checked, or replaced, via search results (items 40 onward); primary pages could not be fetched. Item 38 (GPT-3) is no longer cited for any figure.*

1. Measuring AI Ability to Complete Long Tasks — METR — 2025 — https://metr.org/blog/2025-03-19-measuring-ai-ability-to-complete-long-tasks/
2. AI R&D-relevant model capabilities are improving rapidly (Q4 2026 capability update) — METR — 2026 — https://metr.org/blog/2026-11-20-q4-2026-capability-update/
3. LLM inference price trends — Epoch AI — 2025 — https://epoch.ai/data-insights/llm-inference-price-trends
4. The plunging price of thought — Epoch AI (Emberson & Roodman) — 2026 — https://epoch.ai/publications/the-plunging-price-of-thought
5. The Price of Progress — MIT FutureTech — 2025 — https://arxiv.org/abs/2511.23455
6. AI Index 2025: State of AI in 10 charts — Stanford HAI — 2025 — https://hai.stanford.edu/news/ai-index-2025-state-of-ai-in-10-charts
7. State of AI 2026 — OpenRouter — 2026 — https://openrouter.ai/state-of-ai
8. AI & Big Data Global Surveillance Index (2022 update) — Feldstein / Mendeley Data — 2022 — https://data.mendeley.com/datasets/gjhf5y4xjp
9. The Global Expansion of AI Surveillance — Carnegie Endowment — 2019 — https://carnegieendowment.org/research/2019/09/the-global-expansion-of-ai-surveillance
10. One billion surveillance cameras expected (IHS Markit) — Security Today — 2019 — https://securitytoday.com/articles/2019/12/09/one-billion-surveillance-cameras-expected.aspx
11. Global video surveillance market grows 4.3% to $27 billion — Omdia — 2026 — https://omdia.tech.informa.com/pr/2026/july/global-video-surveillance-market-grows-4point3percent-to-27-billion-dollars-as-ai-demand-intensifies-supply-chain-pressures
12. How Americans View Data Privacy — Pew Research Center — 2023 — https://www.pewresearch.org/internet/2023/10/18/how-americans-view-data-privacy/
13. How Americans View AI and Its Impact on People and Society — Pew Research Center — 2025 — https://www.pewresearch.org/science/2025/09/17/how-americans-view-ai-and-its-impact-on-people-and-society/
14. DLA Piper GDPR Fines and Data Breach Survey, January 2026 — DLA Piper — 2026 — https://www.dlapiper.com/en/insights/publications/2026/01/dla-piper-gdpr-fines-and-data-breach-survey-january-2026
15. DROP FAQ blog — California Privacy Protection Agency — 2026 — https://privacy.ca.gov/2026/10/drop-faq-blog/
16. What we know and don't know about Flock's license plate cameras — Pew Research Center — 2026 — https://www.pewresearch.org/short-reads/2026/11/09/what-we-know-and-dont-know-about-flocks-license-plate-cameras/
17. House FISA Section 702 reauthorization vote — CBS News — 2026 — https://www.cbsnews.com/news/house-fisa-section-702-reauthorization-vote-surveillance-warrant-senate/
18. Annual Statistical Transparency Report for CY2025 — ODNI — 2026 — https://www.dni.gov/files/CLPT/documents/2026_ASTR_for_CY2025.pdf
19. Prohibited AI practices under the AI Act — artificialintelligenceact.eu — 2025 — https://artificialintelligenceact.eu/prohibited-ai-practices-under-the-ai-act/
20. Meta plans to add facial recognition to its smart glasses, report claims — TechCrunch — 2026 — https://techcrunch.com/2026/02/13/meta-plans-to-add-facial-recognition-to-its-smart-glasses-report-claims/
21. AI agent vs. professional investigators profiling study — arXiv 2612.02638 — 2026 — https://arxiv.org/html/2612.02638v1
22. AI workloads are breaking old storage assumptions — Backblaze — 2026 — https://www.backblaze.com/blog/ai-workloads-are-breaking-old-storage-assumptions/
23. Section 702 surveillance will continue until March 2027 — Brennan Center — 2026 — https://www.brennancenter.org/index%2Ephp/our-work/research-reports/section-702-surveillance-will-continue-until-march-2027-even-if-statute
24. Training compute of frontier AI models grows by 4-5x per year — Epoch AI — 2024 — https://epoch.ai/blog/training-compute-of-frontier-ai-models-grows-by-4-5x-per-year
25. Algorithmic progress in language models — Ho et al. — 2024 — https://arxiv.org/abs/2403.05812
26. Can AI Scaling Continue Through 2030? — Epoch AI — 2024 — https://epoch.ai/blog/can-ai-scaling-continue-through-2030
27. Notable AI Models database — Epoch AI — ongoing — https://epoch.ai/data/notable-ai-models
28. Thousands of AI Authors on the Future of AI — Grace et al. (AI Impacts) — 2024 — https://arxiv.org/abs/2401.02843
29. Freedom on the Net 2023: The Repressive Power of Artificial Intelligence — Freedom House — 2023 — https://freedomhouse.org/report/freedom-net/2023/repressive-power-artificial-intelligence
30. Freedom on the Net (report series) — Freedom House — 2024-2025 — https://freedomhouse.org/report/freedom-net
31. Freedom in the World 2025 — Freedom House — 2025 — https://freedomhouse.org/report/freedom-world/2025/uphill-battle-to-safeguard-rights
32. Data Protection and Privacy Legislation Worldwide — UNCTAD — ongoing — https://unctad.org/page/data-protection-and-privacy-legislation-worldwide
33. Global Data Privacy Laws 2023: 162 National Laws and 20 Bills — Graham Greenleaf — 2023 — https://papers.ssrn.com/sol3/papers.cfm?abstract_id=4426146
34. US State Privacy Legislation Tracker — IAPP — ongoing — https://iapp.org/resources/article/us-state-privacy-legislation-tracker/
35. EssilorLuxottica investor materials (Ray-Ban Meta volumes, capacity) — EssilorLuxottica — 2025 — https://www.essilorluxottica.com/en/investors/
36. Protocol Failure in the Escrowed Encryption Standard — Matt Blaze — 1994 — https://www.mattblaze.org/papers/eesproto.pdf
37. Apple statement on Advanced Data Protection in the UK — Apple — 2025 — https://support.apple.com/en-us/122234
38. Language Models are Few-Shot Learners (GPT-3) — Brown et al. — 2020 — https://arxiv.org/abs/2005.14165
39. The Llama 3 Herd of Models — Meta — 2024 — https://arxiv.org/abs/2407.21783
40. Global internet freedom declines for 14th consecutive year (Freedom on the Net 2024 press release) — Freedom House — 2024 — https://freedomhouse.org/article/new-report-election-meddling-and-growing-assault-free-expression-online-led-14th
41. Freedom on the Net 2025 (report PDF) — Freedom House — 2025 — https://freedomhouse.org/sites/default/files/2025-11/Freedom_on_the_Net_2025_Digital.pdf
42. Freedom on the Net 2026: Seismic Shifts on the Global Internet — Freedom House — 2026 — https://freedomhouse.org/report/freedom-net/2026/seismic-shifts-global-internet
43. Freedom in the World 2025 press release — Freedom House — 2025 — https://freedomhouse.org/article/new-report-amid-unprecedented-wave-elections-political-violence-and-armed-conflict-fueled
44. Data protection in development: where are we headed? (cites UNCTAD 2021: 137 nations) — World Bank blog — https://blogs.worldbank.org/en/digital-development/data-protection-in-development--where-are-we-headed--
45. Once a global rarity, data protection laws 'becoming ubiquitous' — MLex — https://mlexmarketinsight.com/news-hub/editors-picks/area-of-expertise/data-privacy-and-security/once-a-global-rarity-data-protection-laws-becoming-ubiquitous-new-research-shows
46. Data and privacy unprotected in one third of countries, despite progress — UNCTAD — 2020 — https://unctad.org/news/data-and-privacy-unprotected-one-third-countries-despite-progress
47. Global Data Privacy Laws 2017: 120 National Data Privacy Laws — Greenleaf — 2017 — https://papers.ssrn.com/abstract=2993035
48. Global Data Privacy Laws 2019: 132 National Laws & Many Bills — Greenleaf — 2019 — https://papers.ssrn.com/abstract=3381593
49. Global Tables of Data Privacy Laws and Bills (7th ed., January 2021) — Greenleaf — 2021 — https://papers.ssrn.com/abstract_id=3836261
50. Now 157 Countries: Twelve Data Privacy Laws in 2021/22 — Greenleaf — 2022 — https://papers.ssrn.com/abstract=4137418
51. Global data privacy laws 2023: 162 national laws and 20 Bills — Greenleaf, PL&B — 2023 — https://www.privacylaws.com/reports-gateway/articles/int181/int181_2023/
52. Global data privacy laws 2025: 172 countries, 12 new in 2023/24 — Greenleaf, PL&B — 2025 — https://www.privacylaws.com/reports-gateway/articles/int194/int194dp2025/
53. Anatomy of State Comprehensive Privacy Law — Future of Privacy Forum — 2024 — https://fpf.org/wp-content/uploads/2024/11/REPORT-Anatomy-of-State-Comprehensive-Privacy-Law.pdf
54. Retrospective: 2025 in state data privacy law — IAPP — 2025 — https://iapp.org/news/a/retrospective-2025-in-state-data-privacy-law
55. Anatomy of a State Comprehensive Privacy Law 2026 — Future of Privacy Forum — 2026 — https://fpf.org/wp-content/uploads/2026/12/FPF-2026-Anatomy-of-a-State-Comprehensive-Privacy-Law-Report-R2.pdf
56. Twenty-four states now have comprehensive consumer privacy laws — MultiState — 2026 — https://www.multistate.us/insider/2026/10/28/twenty-four-states-now-have-comprehensive-consumer-privacy-laws
57. Models over 1e25 FLOP — Epoch AI — https://epoch.ai/data-insights/models-over-1e25-flop
58. Epoch AI trends dashboard — Epoch AI — 2026 — https://epoch.ai/trends
59. Thousands of AI Authors on the Future of AI (JAIR version) — Grace et al. — https://jair.org/index.php/jair/article/view/19087
60. Ray-Ban Meta glasses sold 2 million units, production to be vastly increased — UploadVR — 2025 — https://www.uploadvr.com/ray-ban-meta-glasses-sold-2-units-production-to-be-vastly-increased/
61. Meta & EssilorLuxottica sold 7 million smart glasses in 2025 — UploadVR — 2026 — https://www.uploadvr.com/meta-essilorluxottica-sold-7-million-smart-glasses-in-2025/
62. Ray-Ban maker Essilor touts Meta glasses as smartphone successor — Bloomberg — 2025 — https://www.bloomberg.com/news/articles/2025-10-09/ray-ban-maker-essilor-touts-meta-glasses-as-smartphone-successor
63. AI glasses revenue nearly doubled in Q2 (EssilorLuxottica H1 2026) — Tech Times — 2026 — https://www.techtimes.com/articles/321887/20260728/ai-glasses-revenue-nearly-doubled-q2-essilorluxottica-targets-waveguide-manufacturing.htm
64. Ray-Ban Meta smart glasses drive global smart glasses market surge in 2024 — Counterpoint Research — 2025 — https://www.counterpointresearch.com/insight/post-insight-research-notes-blogs-rayban-meta-smart-glasses-drive-global-smart-glasses-market-surge-in-2024-fuelling-momentum-in-2025-with-projected-60-cagr-through-2029
65. Smart glasses surge: the XR market is rewriting its own rules — IDC — 2026 — https://www.idc.com/resource-center/blog/smart-glasses-surge-the-xr-market-is-rewriting-its-own-rules/
66. Time Horizon 1.1 — METR — 2026 — https://metr.org/blog/2026-1-29-time-horizon-1-1
67. Protocol failure in the Escrowed Encryption Standard (archive) — EFF — https://w2.eff.org/Privacy/Key_escrow/Clipper/ees_flaw.article
68. Apple pulls iCloud end-to-end encryption feature for UK users — TechCrunch — 2025 — https://techcrunch.com/2025/02/21/apple-pulls-icloud-end-to-end-encryption-feature-for-uk-users-after-government-demanded-backdoor
69. AI Index Report 2025 — Stanford HAI — 2025 — https://hai.stanford.edu/ai-index/2025-ai-index-report

## Revision note (remediation pass)

*18 December 2026. This pass addresses the fact-check in `ledger/10-forecasting.verification.json` and the UNVERIFIED items from the first pass.*

**Method.** 25 WebSearch calls were run (standard mode, plus extended mode for 2026 facts). WebFetch to freedomhouse.org, unctad.org and privacylaws.com failed DNS resolution in the sandbox. **Evidence for this pass is therefore search-result snippets and secondary reporting, not primary pages read in full.** Each revised claim says so ("Verified in remediation pass ... via WebSearch result snippets").

**FOR-24 to FOR-37: outcome of re-verification.**

| ID | Topic | Outcome | New status |
|---|---|---|---|
| FOR-24 | Epoch training compute 4-5x per year | Confirmed. Added frontier 5.3x (90% CI 4.9-5.7) and the Nov 2026 dashboard figure of about 5x per year | estimate |
| FOR-25 | Ho et al. 8-month halving | Confirmed (95% CI 5-14 months; NeurIPS 2024) | estimate |
| FOR-26 | Epoch 2e29 FLOP by 2030 | Confirmed. Added the chip-constrained figure of 9e29 | estimate |
| FOR-27 | AI Impacts HLMI 2047 vs 2060 | Confirmed (2,778 respondents, October 2023, JAIR) | estimate |
| FOR-28 | AI Impacts concern figures | 73% (authoritarian control) confirmed; 79% (opinion manipulation) added; **86% removed (not found)** | estimate |
| FOR-29 | FOTN 2023 | Confirmed: 13th year, 70 countries, 29 down and 20 up, 16 GenAI countries. The 22 countries "require or reward" ML removal (one passage says 21) | confirmed_fact |
| FOR-30 | FOTN 2024 and 2025 | Confirmed: 14th year (72 countries, 27 down, 18 up) and 15th year (72, 28 down [press release 27], 17 up) | confirmed_fact |
| FOR-31 | UNCTAD 137/194 | Found only in secondary sources (World Bank, MLex), dated 2021; **year changed 2023 to 2021; "15% none" removed** | corroborated |
| FOR-32 | Greenleaf counts | Confirmed 120/132/145/162. Added 157 (2022) and **172 (March 2025)**; value updated to 172 | confirmed_fact |
| FOR-33 | US states | 19 by 2024 confirmed. **No new law in 2025**; 2026 additions in new FOR-42. "Steep S-curve" reading withdrawn | confirmed_fact |
| FOR-34 | Ray-Ban Meta | 2M (Feb 2025) and the 10M capacity target confirmed. **Updated to 7M+ sold in 2025** (FY2025 results) | confirmed_fact |
| FOR-35 | Clipper | Blaze 1994 flaw confirmed. **The 1996 and January 2000 dates could not be confirmed and were removed** | corroborated |
| FOR-36 | Apple ADP UK | Confirmed: 21 February 2025, new users, via Apple's support notice and TechCrunch | confirmed_fact |
| FOR-37 | Freedom in the World 2025 | Confirmed: 19th year, 60 down, 34 up | confirmed_fact |

**New claims.** FOR-41 (FOTN 2026: 16th year, 38 countries), FOR-42 (US states 2026: 23-24), FOR-43 (Counterpoint: +210% in 2024), FOR-44 (IDC forecasts), FOR-45 (Freedom in the World 2026: 20th year) and FOR-46 (METR TH1.1 doubling times).

**Verifier corrections applied.**

- **FOR-13 (Pew control wording):** the claim and key finding 9 were rewritten. The fall from 81% to 73% in reported lack of control is not evidence of falling control or of resignation.
- **FOR-16 (DROP counts):** the unconfirmed "225k in six weeks" was replaced with official counts (155k on 20 January, 242k in late February, 550k in early October, and a reported 600k in December). Relabelled corroborated.
- **FOR-18 (Section 702):** relabelled disputed, with the conflicting H.R. 11245 report noted. The April 2026 House vote is no longer described as contested.
- **FOR-11 and key finding 5 (cameras):** the 1 billion figure is now described as an IHS Markit projection, not an observed count.
- **Label fixes:** FOR-19 changed to corroborated and FOR-23 to estimate. FOR-06 and FOR-22 source_type changed from peer_reviewed to other, with "arXiv preprint" added to the title. FOR-07 now cites the full AI Index 2025 report. FOR-03 now carries an early-to-late 2027 range and METR's "extrapolation, not forecast" caveat. FOR-38 now reads "~3.6-7 months" doubling and gives updated law counts.

**Datasets.**

- `countries_with_data_protection_laws_unverified` was renamed `countries_with_data_protection_laws`. Greenleaf 2022 (157) and 2025 (172) were added, along with the UNCTAD 2019, 2020 and 2021 shares and US-state counts for 2025 (19) and 2026 (23). The US-state rows for 2018-2023 were **deleted** because they were not re-sourced, and the UNCTAD row moved from 2023 to 2021.
- `freedom_on_the_net_trend_unverified` was renamed `freedom_on_the_net_trend`. The 2026 edition was added, along with series for countries assessed, declined and improved for 2023-2026. The automated-censorship series was relabelled "require or reward".
- `frontier_training_compute_unverified` was renamed `frontier_training_compute`. The GPT-3 row was **deleted** (not re-sourced). GPT-4, Gemini 1.0 Ultra and Llama 3.1 405B were confirmed against the Epoch database, and the chip-constrained 2030 estimate (9e29) was added.
- `annual_growth_rates_comparison`: the Greenleaf multiplier was updated to 1.046 (120 to 172, 2017-2025), and the UNVERIFIED tags were removed.
- New dataset `smart_glasses_units`: EssilorLuxottica units, the capacity target and the IDC forecast.

**Still unverified or open.** The UNCTAD figure has not been read on UNCTAD's own page. The detailed text of the FOTN 2025/2026 AI sections was not retrieved. EssilorLuxottica 2026 units were not disclosed. Section 702's December 2026 status remains disputed. The Clipper and export-control dates are unconfirmed. Metaculus data were not gathered. The downstream `data/canonical/canonical_dataset.csv` still carries the old `_unverified` dataset names and needs regenerating from the updated raw JSON.
