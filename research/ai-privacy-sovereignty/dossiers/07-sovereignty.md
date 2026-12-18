# Individual Information Sovereignty — Research Dossier

Workstream prefix: **SOV** · Study: *AI and the Future of Privacy: The Economics of Information Sovereignty* · Compiled 2026-12-18

## Scope and method

**Questions covered:** whether notice-and-consent works; the privacy paradox; U.S. attitude data (Pew 2019, 2023, 2025); GDPR enforcement totals; data portability and collective data governance; data-dividend and data-as-labor proposals; chilling effects; surveillance capitalism; contextual integrity; group and inferential privacy; whether AI tools make individuals more economically independent; and intellectual sovereignty. The evidence is sorted into the proposed **Four Dimensions of Individual Sovereignty**: Economic, Time, Information and Intellectual.

**Searches run:** 11 web searches. Topics were Pew 2019 and 2023 privacy attitudes; Pew 2023 AI and personal data; Pew 2025 AI attitudes; the DLA Piper GDPR survey of January 2026; McDonald & Cranor 2008; Brynjolfsson, Li & Raymond; and Noy & Zhang. A search on Dell'Acqua et al. ("jagged frontier") failed.

**Source types:** a nonpartisan survey research centre (Pew); a law-firm regulatory survey (DLA Piper) plus secondary aggregators; peer-reviewed economics (QJE, *Science*), with working-paper versions (NBER, MIT); a UK government literature review; an arXiv measurement study; and university press offices (Stanford HAI, MIT News, Stanford SCALE).

**Tool limitations (material):**
1. **The web search budget ran out after 11 queries.** The session-wide limit is shared across parallel agents. Several research questions therefore have no verified evidence in this session:
   - Penney 2016 (Wikipedia chilling effects) and Stoycheff 2016
   - Posner & Weyl (data as labor)
   - Solid pods
   - data cooperatives and trusts
   - critiques of Zuboff
   - Nissenbaum (contextual integrity)
   - Dell'Acqua et al. 2023
   - solo-entrepreneur and AI-adoption data for 2025-2026
   - open-weight model pricing
   - GDPR data-subject-rights usage statistics

   These topics are discussed **only qualitatively**. No statistics are given for them, and each is marked *[not verified in this session]*. Any statistic for them must be sourced in a follow-up pass before publication.
2. **WebFetch could not reach pewresearch.org or nber.org.** Both hosts are outside the session's allowed network domains. All figures come from search-result snippets, not full-text reading. Exact question wording was therefore not checked.

## Key findings

1. **U.S. adults are consistently and heavily concerned about how companies use their data.** The share was 79% in 2019 and 81% in 2023. Concern about government use rose from 64% to 71% over the same period. [SOV-01, SOV-04, SOV-05]
2. **Most Americans say they have little or no control over their data, though the share fell.** For data collected by companies it went from 81% (2019) to 73% (2023). For government collection it went from 84% to 79%. Over the same years, the share saying they have little or no understanding of privacy law *rose* from 63% to 72%. Taken together, these suggest people are resigned rather than that control has actually been restored. That reading is our inference. [SOV-02, SOV-06, SOV-07, SOV-30]
3. **Concern about AI is rising and is not partisan.** In 2025, 50% of Americans were more concerned than excited about AI in daily life, up from 37% in 2021. Republicans (50%) and Democrats (51%) were nearly identical. A majority want more control over how AI is used in their lives. [SOV-10, SOV-11, SOV-12]
4. **AI-aware Americans expect their data to be misused, yet also expect benefits.** In 2023, 81% expected company AI use to put their personal information to uses they would be uncomfortable with, and 70% had little or no trust in companies to use AI responsibly. Yet 62% expected it to make life easier. This is the "privacy paradox" pattern in its AI form. [SOV-08, SOV-09, SOV-29]
5. **Reading every privacy policy is practically impossible.** McDonald & Cranor (2008) estimated about 200 hours per person per year and about USD 781 billion a year in U.S. opportunity cost. A 2018 measurement of about 207,000 sites found shorter first-party policies (5.6 minutes versus 10). It argued the total burden is still larger because of third-party policies. Notice-and-consent therefore cannot deliver real individual control at internet scale. [SOV-18, SOV-19, SOV-20, SOV-21]
6. **GDPR enforcement has reached about EUR 7.1 billion cumulatively, but it is concentrated in one regulator.** This is the total to January 2026, with about EUR 1.2 billion issued in 2025. Ireland's regulator accounts for about EUR 4.04 billion (~57%). Breach notifications averaged 443 a day, up 22% (secondary source). Fines work mainly as a deterrent to Big Tech, not as a remedy for individuals. [SOV-13, SOV-14, SOV-15, SOV-16, SOV-31]
7. **Cumulative-fine totals depend on how they are counted.** The CMS Enforcement Tracker, which counts only publicly documented fines, reports about EUR 6.11 billion against DLA Piper's EUR 7.1 billion. [SOV-17]
8. **Generative AI produces measurable task-level productivity gains that are largest for novices.**
   - Customer support: +14% issues resolved per hour (+15% in the published QJE version), and +34% for novices in the working paper. [SOV-22, SOV-23]
   - Agents with two months' tenure performed like agents with six months' tenure. [SOV-24]
   - Writing tasks: 40% less time and 18% higher quality, with less inequality between workers. [SOV-25]
9. **These productivity gains are measured as output for employers, not as worker independence.** Evidence that AI raises individual *economic sovereignty* (income, bargaining power, self-employment) was not established in this session. [SOV-28]
10. **AI could in principle ease the time burden of consent, but the evidence is missing.** AI "privacy agents" that summarise policies or file rights requests could reduce it. No systematic evaluation was found. This is a forecast and hypothesis, not a finding. [SOV-32]

## Detailed analysis

### 1. Why notice-and-consent fails

The legal model behind most privacy regimes, including much of U.S. sectoral law and the "consent" basis in GDPR Art. 6(1)(a), assumes that individuals:
- read disclosures,
- understand them, and
- make informed choices.

The best-known quantitative test of the first assumption is **McDonald & Cranor (2008)**. They estimated how long it would take an American internet user to read the privacy policy of every site visited in a year. The estimate is roughly 200 hours per person per year; secondary coverage gives a range of 200-250 hours [SOV-19]. The aggregate U.S. opportunity cost is about **USD 781 billion per year** [SOV-18].

The method used the 75 most popular websites, assumed a reading speed of 250 words per minute, and arrived at about 10 minutes per policy. A 212-participant online study of skimming supplemented this. The "201 hours" figure often quoted in popular coverage did not appear in any search snippet. This dossier therefore uses "~200 hours", supported by a UK government literature review [SOV-19].

A **2018 automated measurement** of about 207,000 website policies found the average first-party policy takes 5.6 minutes to read, shorter than the 2008 estimate [SOV-20]. The authors stress, however, that tracking spreads data to many third parties, each with its own policy. Counting those makes the true burden of "informed consent" larger, not smaller. The lower per-policy figure is therefore not evidence that consent has become easier.

**Interpretation (analytical inference) [SOV-21].** An attention cost of this size means the "consent" individuals give is mostly a legal fiction: an assent nobody could realistically make informed. Pew's 2023 finding that 72% of Americans have little or no understanding of the laws protecting their data, up from 63% in 2019, shows the cognitive side of the same failure [SOV-07].

**Consent fatigue and dark patterns** (interfaces designed to push users toward sharing more) make the problem worse. They are well-documented in the regulatory and academic literature. Examples are EU consumer-protection sweeps and studies of cookie-consent interfaces after GDPR [not verified in this session; no statistics given]. The mechanism is straightforward: when refusing costs more clicks or time than accepting, agreement reflects how the interface was designed, not what the person prefers.

**How AI changes this.** AI cuts both ways:
- *Strengthening (Time and Information dimensions):* LLMs can summarise policies, flag unusual clauses and potentially automate opt-outs and data-subject requests. This could shrink a 200-hour burden to minutes [SOV-32, forecast].
- *Weakening (Information dimension):* AI raises the value of data that has already been collected, and it increases how much can be *inferred* from data that does not need consent at all (see section 6). Consent covers less and less of what actually happens to information about a person.

### 2. The privacy paradox and what attitude data show

The "privacy paradox" is the gap between strong stated concern and continued disclosure. Pew data show the concern side clearly:

| Indicator | 2019 | 2023 |
|---|---|---|
| Concerned about company data use | 79% | 81% |
| Concerned about government data use | 64% | 71% |
| Little/no control, companies | 81% | 73% |
| Little/no control, government | 84% | 79% |
| Little/no understanding of privacy laws | 63% | 72% |

Sources: [SOV-01, SOV-02, SOV-04 to SOV-07]

In 2019, 81% also judged that the risks of company data collection outweigh the benefits [SOV-03]. In 2023, among Americans who had heard of AI:
- 81% expected companies' AI use to put their personal data to uncomfortable uses;
- 80% expected unintended uses;
- 70% had little or no trust in companies to use AI responsibly;
- yet 62% expected AI use of their data to make life easier [SOV-08, SOV-09].

**Competing explanations of the paradox:**
1. *Behavioural irrationality.* Present bias and the fact that privacy harms are diffuse and delayed.
2. *Rational trade-off.* People value the services more than their abstract privacy.
3. *Resignation or "digital resignation".* People who feel powerless stop trying, because individual action appears futile.

The Pew pattern fits explanation 3 best. Concern rises, understanding falls, and perceived lack of control falls slightly. That combination looks more like habituation than empowerment [SOV-30, low-confidence inference]. A rival explanation is that real changes improved perceived control between 2019 and 2023: U.S. state privacy laws (California's CCPA/CPRA and others) and operating-system tracking controls. No causal study separating these explanations was found.

**AI attitudes (2025).** Concern about AI has clearly risen:
- 50% were more concerned than excited in June 2025, against 37% in 2021; only 10% were more excited [SOV-10].
- The partisan gap has disappeared: Republicans 50%, Democrats 51% [SOV-12].
- A majority want more control over how AI is used in their lives [SOV-11].

The political implication (analytical inference) is that demand for sovereignty-enhancing rules has broad support, even if parties disagree on how to regulate. A U.S. limitation: no comparable Australian or EU time series was gathered in this workstream.

### 3. Rights on paper and rights in use: GDPR enforcement

GDPR is the most ambitious attempt to give individuals enforceable rights: access, rectification, erasure, portability and objection. The **DLA Piper January 2026 survey** (eighth edition) reports:
- about **EUR 7.1 billion** in cumulative fines from 25 May 2018 to 10 January 2026 [SOV-13];
- about **EUR 1.2 billion** issued in 2025, roughly the same as 2024 [SOV-14];
- the Irish Data Protection Commission responsible for about **EUR 4.04 billion** [SOV-15];
- per secondary summaries, an average of 443 breach notifications a day, up 22% from 363 [SOV-16].

**Measurement dispute.** The CMS Enforcement Tracker, which counts only publicly documented fines, reports about EUR 6.11 billion [SOV-17]. DLA Piper surveys regulators directly, and its totals probably include fines still under appeal (our analytical caveat). Both are defensible. Reports should state which series they use.

**What fines do and do not show (analytical inference) [SOV-31].**
- Fines show that *regulators* exercise sovereignty on behalf of individuals. They do not show that individuals exercise it themselves.
- The concentration in Ireland reflects where large platform firms have their EU headquarters.
- An annual flow of about EUR 1.2 billion is small compared with large platform revenues.
- Breach notifications are rising faster than fines.

The key missing variable is **how often people actually use their data-subject rights**: access requests, portability, erasure. No reliable aggregate statistic was found in this session. Without it, the "Information sovereignty" dimension cannot be quantified from the individual's side.

### 4. Ownership, portability and collective data governance

*[This section is not verified in this session: no searches could be run. It is given as a conceptual framing only.]*

- **Data portability** (GDPR Art. 20) and **personal data stores** such as Tim Berners-Lee's **Solid** "pods" try to give individuals technical custody of their data. Apps would request access rather than hold copies. Adoption evidence (number of pods, active users, live government or enterprise deployments) was not gathered.
- **Data cooperatives and data trusts** pool individuals' data under a fiduciary that negotiates collectively. In principle this answers the bargaining-power problem: a single person's data is worth little on its own, while pooled data is valuable.
- **Data-as-labor / data dividends.** Posner & Weyl (*Radical Markets*, 2018) and Arrieta-Ibarra et al. argue that data contributors should be paid like workers, possibly through "data unions". The 2019 California "data dividend" proposal is a political example. No evidence of payments at scale was found.

**Analytical assessment.** Generative AI makes these proposals more urgent and harder to carry out:
- *More urgent:* large models are trained on aggregate human-produced content, so the "data as labor" framing now has an obvious large-scale beneficiary.
- *Harder:* the marginal value of any one person's data in a trillion-token corpus is close to zero. Attribution is technically difficult, which works against individual compensation and toward collective or licensing-based arrangements.

### 5. Chilling effects, surveillance capitalism and contextual integrity

*[Not verified in this session. Statistics deliberately omitted.]*

- **Chilling effects.** Penney (2016) used Wikipedia traffic to terrorism-related articles before and after the June 2013 Snowden revelations. He reported a statistically significant drop that persisted, which he interpreted as surveillance-induced self-censorship. Stoycheff (2016) found experimentally that reminding people of government surveillance reduced their willingness to voice minority opinions. Both are central to the *Intellectual* sovereignty dimension: being watched, or believing you are, narrows what you read and say. Effect sizes and later replication debates must be sourced before publication.
- **Surveillance capitalism** (Zuboff, 2019). Zuboff argues that platforms claim human experience as free raw material for "behavioural surplus" and prediction products. Critics include Morozov and Doctorow, among others. They argue that the thesis:
  - overstates how well behavioural manipulation works,
  - underplays ordinary market power and monopoly as the real problem, and
  - treats surveillance as a new form of capitalism rather than an extension of existing capitalism.

  For this study, the useful distinction is whether harm comes from *prediction accuracy* (Zuboff) or from *market concentration and lock-in* (critics). The policy remedies differ: limits on data use versus competition policy.
- **Contextual integrity** (Nissenbaum, 2004/2010) recasts privacy as appropriate information *flows* governed by the norms of the context in which information was shared. Privacy is not secrecy or control on this view. This is the framework best suited to AI. The main privacy harm from models is often not collection but **re-contextualisation**: data shared in one setting (a public forum, a health app) is used to train or condition a system that acts on it in another setting.

### 6. Group, inferential and networked privacy: what AI can observe versus infer

The individual-consent model assumes harm requires *my* data. AI breaks that assumption:

- **Observation vs inference.** AI systems directly *observe* only what is in their inputs: posts, images, transaction logs, sensor streams. Everything else is *probabilistic inference*. This includes sensitive traits (health, sexuality, political views, financial distress) inferred from correlations learned from *other people's* data.
- **Networked privacy.** Contacts, photos and genetic data reveal information about third parties who never consented. Contact-list uploads and relatives' DNA tests are standard examples.
- **Group privacy.** A model trained on many people can classify a new person who shared nothing, by placing them in a statistical group. Consent-based regimes cannot reach this. The person affected never entered the transaction.

**Analytical inference.** This is the strongest structural argument that AI *weakens* Information sovereignty, even for people with perfect personal data hygiene. Individual control over one's own records becomes necessary but not sufficient. Protection has to shift toward limits on **uses and inferences**, such as the EU AI Act's prohibited practices and limits on sensitive-attribute inference, and away from **collection and consent** alone. This links to the government and corporate workstreams (05, 06).

### 7. Does AI increase individual economic independence?

**Evidence for productivity gains (strong at the task level):**
- **Brynjolfsson, Li & Raymond.** The study observed 5,179 customer-support agents using an AI assistant at one firm (the working paper; 5,172 in the published version).
  - Issues resolved per hour rose 14% on average (15% in QJE, vol. 140(2), 2025) [SOV-22, SOV-23].
  - Novice and low-skilled workers gained 34% in the working paper, with minimal effect on the most experienced [SOV-22].
  - Agents with two months' tenure performed like unassisted agents with six months' tenure [SOV-24].
- **Noy & Zhang** (*Science*, 2023). A preregistered experiment with 444-453 professionals.
  - Writing time fell about 40% and quality rose about 18%, as judged by blind graders [SOV-25].
  - Inequality between workers narrowed.
  - Participants were 2x as likely to use ChatGPT at work two weeks later and 1.6x as likely two months later [SOV-27].
  - The authors caution that the tasks did not require factual accuracy or firm-specific context, and that real-world speed gains are smaller once fact-checking and prompting time are counted [SOV-26].
- **Dell'Acqua et al. (2023), the BCG "jagged technological frontier" study.** It reported large gains for tasks inside the AI frontier and *worse* accuracy for tasks outside it. *[Search failed; effect sizes are not reported here and must be sourced.]*

**From productivity to sovereignty (analytical inference) [SOV-28].**

These studies measure **output per unit of labour inside firms**. They do not measure:
- whether workers capture the gains as wages,
- whether AI lets individuals leave employment for independent work, or
- whether greater dependence on paid AI services cancels out the autonomy gained.

The compression of skill differences (novices gain most) cuts both ways:
- It *strengthens* Economic sovereignty by lowering barriers to entry, so a solo operator can do work that once needed a team or years of experience.
- It *weakens* it by eroding the scarcity value of experience, which is the basis of individual bargaining power.

Data on solo-entrepreneur and AI adoption for 2025-2026 (for example new business applications and freelancer platform surveys) could not be gathered in this session.

### 8. Intellectual sovereignty: access, cost and dependence

*[Not verified in this session; conceptual only.]* Intellectual sovereignty here means a person's ability to think, learn and create without depending on, or being steered by, a few intermediaries. AI affects it through three channels:
1. **Access.** Falling per-token prices and the availability of open-weight models (e.g. the Llama, Mistral, Qwen and DeepSeek families) let individuals run capable models locally. Local models never send prompts to a provider. That is a direct gain for both privacy and independence.
2. **Concentration.** Frontier capability remains concentrated in a few labs and cloud providers. Individuals who rely on hosted assistants expose their most intimate data (questions, drafts, health and legal matters) to those providers and accept their defaults on memory, training use and retention.
3. **Cognitive dependence.** Delegating reasoning to assistants may weaken one's own skills and makes it easier for subtle framing effects to spread at scale. The privacy question merges with an autonomy question here.

Quantifying the open-versus-closed capability gap and the cost of local versus hosted inference is a priority for the follow-up pass, for example using Epoch AI data.

### 9. Synthesis: the Four Dimensions

| Dimension | AI strengthens (evidence) | AI weakens (evidence) | Net, end-2026 (inference) |
|---|---|---|---|
| **Economic** | Task productivity +14-15% (support), 40% less time on writing; biggest gains for novices [SOV-22 to SOV-25] | Gains measured as employer output; experience premium compressed; dependence on paid AI services [SOV-28] | Ambiguous; depends on who captures the gains |
| **Time** | AI can summarise policies and automate rights requests (hypothesis) [SOV-32]; writing time cut ~40% [SOV-25] | Consent burden ~200 h/yr is structurally unpayable; dark patterns [SOV-19, SOV-21] | Potential gain, not yet demonstrated |
| **Information** | Regulators active: EUR 7.1bn in GDPR fines [SOV-13] | 73-81% feel little control; 72% don't understand the law; inference about non-consenting people; 81% expect uncomfortable AI uses [SOV-06, SOV-07, SOV-09] | Weakening; consent model eroded by inference |
| **Intellectual** | Open-weight and local models; cheaper access (unverified) | Provider concentration; chilling effects; cognitive dependence (unverified) | Contested; hinges on open-model viability |

## Quantitative evidence

**Table A. Pew U.S. attitudes (share of U.S. adults)**

| Series | 2019 | 2021 | 2023 | 2025 | Source |
|---|---|---|---|---|---|
| Concerned about company data use | 79% | – | 81% | – | Pew 2019; Pew 2023 |
| Concerned about government data use | 64% | – | 71% | – | Pew 2023 |
| Little/no control, companies | 81% | – | 73% | – | Pew 2019; Pew 2023 |
| Little/no control, government | 84% | – | 79% | – | Pew 2019; Pew 2023 |
| Little/no understanding of privacy laws | 63% | – | 72% | – | Pew 2023 |
| Risks of company collection outweigh benefits | 81% | – | – | – | Pew 2019 |
| More concerned than excited about AI | – | 37% | – | 50% | Pew 2025 |

AI-specific, 2023, base = adults who had heard of AI: 70% have little/no trust in companies to use AI responsibly; 81% expect uncomfortable uses of their personal information; 80% expect uses not originally intended; 62% expect it to make life easier.

**Table B. GDPR fines (EUR billion)**

| Measure | Value | Status | Source |
|---|---|---|---|
| Cumulative fines, 25 May 2018 to 10 Jan 2026 (DLA Piper) | 7.1 | reported | DLA Piper 2026 |
| Cumulative to ~Jan 2025 | ~5.9 | derived (7.1 − 1.2) | DLA Piper 2026 |
| Fines issued in 2025 | 1.2 | reported | DLA Piper 2026 |
| Fines issued in 2024 | ~1.2 | "roughly matching" | DLA Piper 2026 |
| Irish DPC cumulative | 4.04 | reported | DLA Piper 2026 |
| CMS Enforcement Tracker cumulative | 6.11 | secondary | privacyterms.io (citing CMS) |
| Breach notifications per day (2025/26) | 443 (+22% from 363) | secondary | privacyterms.io |

**Table C. Generative-AI productivity estimates**

| Study | Setting | Effect | Source |
|---|---|---|---|
| Brynjolfsson, Li & Raymond (NBER WP 2023) | 5,179 support agents | +14% issues/hour; +34% for novices | NBER w31161 |
| Brynjolfsson, Li & Raymond (QJE 2025) | 5,172 support agents | +15% issues/hour | QJE 140(2) |
| Noy & Zhang (*Science* 2023) | 444-453 professionals, writing tasks | −40% time; +18% quality | *Science* 381 / Stanford SCALE |

**Table D. Privacy-policy reading burden**

| Measure | Value | Source |
|---|---|---|
| Minutes per policy (2008) | ~10 | McDonald & Cranor, as cited in arXiv 1805.01187 |
| Minutes per policy (2018, ~207k sites) | 5.6 | arXiv 1805.01187 |
| Hours per person per year | ~200 (200-250) | UK BEIS/BIT literature review; NPR |
| U.S. national opportunity cost | USD 781bn/yr | McDonald & Cranor 2008 |

## Contradictions and competing explanations

- **14% vs 15% (Brynjolfsson et al.).** The working paper and the published version differ in both effect size and sample (5,179 vs 5,172 agents). The 34% novice figure is from the working paper and was not confirmed in the QJE text in this session. Recommended practice: cite "14-15%" and attribute 34% to the working paper.
- **EUR 7.1bn vs EUR 6.11bn in cumulative GDPR fines.** DLA Piper surveys regulators; CMS counts only public fines. Neither is wrong, but the series should not be mixed in one chart.
- **10 vs 5.6 minutes per policy.** A shorter first-party policy does not mean a smaller total burden, because of third-party policies.
- **444 vs 453 participants (Noy & Zhang).** The working paper and press materials differ.
- **Concern up, perceived lack of control down (Pew 2019 to 2023).** Competing explanations are real empowerment (state laws, OS-level tracking controls) or resignation and habituation. No causal evidence either way.
- **Privacy paradox.** Behavioural irrationality vs rational trade-off vs structural resignation. The attitude data cannot settle this, and behavioural studies were not retrieved in this session.
- **Surveillance capitalism vs market-power critiques.** Is the core harm prediction and manipulation, or concentration? Discussed conceptually only (not verified).

## Limitations

- The web search budget ran out after 11 queries. Several research questions are covered only qualitatively and carry no statistics: chilling effects, data-as-labor, Solid, cooperatives, Zuboff, Nissenbaum, Dell'Acqua, solo-entrepreneur data, open-weight costs and DSAR usage.
- WebFetch could not reach pewresearch.org or nber.org, so exact question wording and full-text tables were not checked.
- All attitude data are from the U.S.; there are no Australian or EU comparators.
- The productivity evidence is task-level and firm-internal. It does not speak to individual income or independence.
- Some GDPR figures are secondary (breach notifications, CMS) or derived (the January 2025 cumulative value).
- The four-dimension assessments in section 9 are the analyst's inference, not measured quantities.

## Unresolved questions

1. What share of EU/UK residents have ever exercised GDPR access, portability or erasure rights? Has the volume of such requests to AI labs grown since 2023?
2. Does the fall in perceived lack of control between 2019 and 2023 reflect real gains or resignation?
3. Are AI productivity gains captured by workers (wages, self-employment) or by employers and AI providers?
4. How large are the capability and cost gaps between local open-weight models and frontier hosted models at end-2026?
5. Can AI agents acting as personal privacy fiduciaries restore meaningful consent? Or will AI-driven inference about people who never consented make consent irrelevant?
6. How should law protect against inferences about people who never shared data (group and networked privacy)?
7. Have data cooperatives, trusts or data dividends produced measurable gains for individuals at scale?
8. Do the Penney and Stoycheff chilling-effect findings replicate, and do they extend to AI-mediated monitoring?

## Sources

1. Americans and Privacy: Concerned, Confused and Feeling Lack of Control Over Their Personal Information — Pew Research Center — 2019 — https://www.pewresearch.org/internet/2019/11/15/americans-and-privacy-concerned-confused-and-feeling-lack-of-control-over-their-personal-information/
2. Pew 2019 report PDF — Pew Research Center — 2019 — https://www.pewresearch.org/internet/wp-content/uploads/sites/9/2019/11/PI_2019.11.15_Privacy_FINAL.pdf
3. How Americans View Data Privacy — Pew Research Center — 2023 — https://www.pewresearch.org/internet/2023/10/18/how-americans-view-data-privacy/
4. Key findings about Americans and data privacy — Pew Research Center — 2023 — https://www.pewresearch.org/short-reads/2023/10/18/key-findings-about-americans-and-data-privacy/
5. Pew 2023 data privacy report PDF — Pew Research Center — 2023 — https://www.pewresearch.org/wp-content/uploads/sites/20/2023/10/PI_2023.10.18_Data-Privacy_FINAL.pdf
6. How Americans View AI and Its Impact on People and Society — Pew Research Center — 2025 — https://www.pewresearch.org/science/2025/09/17/how-americans-view-ai-and-its-impact-on-people-and-society/
7. Republicans, Democrats now equally concerned about AI in daily life, but views on regulation differ — Pew Research Center — 2025 — https://www.pewresearch.org/internet/2025/11/06/republicans-democrats-now-equally-concerned-about-ai-in-daily-life-but-views-on-regulation-differ/
8. DLA Piper GDPR Fines and Data Breach Survey: January 2026 — DLA Piper — 2026 — https://www.dlapiper.com/en/insights/publications/2026/01/dla-piper-gdpr-fines-and-data-breach-survey-january-2026
9. GDPR Data Breach Fines 2026 — privacyterms.io (secondary summary) — 2026 — https://privacyterms.io/gdpr-fines-for-data-breaches
10. GDPR Fines 2026: EUR 7.1B Total, Records & Averages — privacyterms.io (secondary, cites CMS Enforcement Tracker) — 2026 — https://privacyterms.io/gdpr-fines-statistics-2026
11. The Cost of Reading Privacy Policies — A. McDonald & L. F. Cranor, I/S: A Journal of Law and Policy — 2008 — https://www.technologylawdispatch.com/wp-content/uploads/sites/54/2013/02/Cranor_Formatted_Final1.pdf
12. Improving consumer comprehension of online contractual terms: literature review — UK Government (BEIS) — 2019 — https://assets.publishing.service.gov.uk/government/uploads/system/uploads/attachment_data/file/818375/improving-consumer-comprehension-online-contractual-terms-literature-review.pdf
13. To Read All Those Web Privacy Policies, Just Take A Month Off Work — NPR — 2012 — https://www.npr.org/sections/alltechconsidered/2012/04/19/150905465/to-read-all-those-web-privacy-policies-just-take-a-month-off-work
14. An Automated Approach to Auditing Disclosure of Third-Party Data Collection in Website Privacy Policies — arXiv 1805.01187 — 2018 — https://arxiv.org/pdf/1805.01187
15. Generative AI at Work (NBER Working Paper 31161) — E. Brynjolfsson, D. Li, L. Raymond — 2023 — https://www.nber.org/papers/w31161
16. Generative AI at Work, Quarterly Journal of Economics 140(2) — Brynjolfsson, Li, Raymond (MIT-hosted PDF) — 2025 — https://economics.mit.edu/sites/default/files/2026-11/GenerativeAIatWork_qjae044.pdf
17. Will Generative AI Make You More Productive at Work? Yes, but Only If You're Not Already Great at Your Job — Stanford HAI — 2023 — https://hai.stanford.edu/news/will-generative-ai-make-you-more-productive-work-yes-only-if-youre-not-already-great-your-job
18. Experimental evidence on the productivity effects of generative artificial intelligence — S. Noy & W. Zhang, *Science* 381 (Stanford SCALE summary) — 2023 — https://scale.stanford.edu/publications/experimental-evidence-productivity-effects-generative-artificial-intelligence
19. Noy & Zhang working paper — MIT Economics — 2023 — https://economics.mit.edu/sites/default/files/inline-files/Noy_Zhang_1_0.pdf
20. Study finds ChatGPT boosts worker productivity for some writing tasks — MIT News — 2023 — https://news.mit.edu/2023/study-finds-chatgpt-boosts-worker-productivity-writing-0714
21. News release on Noy & Zhang — EurekAlert! — 2023 — https://www.eurekalert.org/news-releases/995024
