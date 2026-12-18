# Autonomous AI Agents — Research Dossier

*Workstream 03, "AI and the Future of Privacy: The Economics of Information Sovereignty". Claim prefix: AGT. Research date: 18 December 2026.*

## Scope and method

**Scope.** This workstream looks at autonomous and semi-autonomous AI agents used for continuous monitoring, automated investigation and cross-platform synthesis of information. It covers:

1. **Attribute inference from text.** The anchor study is Staab et al. 2023/ICLR 2024, "Beyond Memorization". Follow-ups covered are SynthPAI, adversarial anonymisation and AutoProfiler.
2. **Deanonymisation, authorship attribution and OSINT by LLMs and agents, 2024–2026.** Papers covered:
   - Lermen et al. 2026, "Large-scale online deanonymization with LLMs"
   - Li 2026 on the Anthropic Interviewer dataset
   - Ko et al. 2026, "From Weak Cues to Real Identities"
   - the December 2026 METR/Cedar/ETH paper "AI Agents Enable Mass Profiling"
   - image-geolocation privacy studies
3. **The 2024 Harvard "I-XRAY" demo**, which combined Meta Ray-Ban glasses, PimEyes and an LLM, and Meta's reported 2026 "Name Tag" plan.
4. **Agentic products.** These are deep research products (OpenAI, Google, Anthropic), computer-use and browser agents (Anthropic computer use, OpenAI Operator/ChatGPT agent, OSWorld), long-context windows and persistent memory.
5. **Agent economics.** This covers cost per task or per profile, token multipliers, inference price declines, and METR time horizons.
6. **Misuse documented by AI labs.** Sources are OpenAI threat reports (Feb 2025, Oct 2025, Feb 2026), Anthropic reports (Aug 2025, Nov 2025 GTG-1002, Sep 2026) and Google GTIG reports (Jan 2025 onward).
7. **Reliability limits.** These are hallucination about people, error compounding over long tasks, prompt-injection hijacking, and the base-rate problem.

**Searches run.** About 45 WebSearch queries were run, in standard and extended modes. They covered:

- Staab et al. and SynthPAI
- Lermen et al. (arXiv, USENIX, project pages, secondary coverage)
- Ko et al. (InferLink) and Li (Anthropic Interviewer)
- AutoProfiler and "AI Agents Enable Mass Profiling"
- I-XRAY and Meta "Name Tag"
- METR time horizons: the original paper, TH1.1, the Q4 2026 update, and the GPT-5, GPT-5.1-Codex-Max and Opus 4.5 reports
- OSWorld (the original paper, Anthropic launch posts, the 2026 leaderboard)
- context-window history (Gemini 1.5 2M, GPT-4.1, Claude 1M, Llama 4 Scout) and context-rot studies (Chroma)
- ChatGPT memory
- tau-bench reliability, the o3/o4-mini PersonQA hallucination rates, and the Tow Center citation study
- the NIST CAISI agent-hijacking and red-teaming studies
- browser-agent privacy studies (Ukani et al.; Berkeley CLTC AgentWatch)
- Epoch AI inference-price trends and Anthropic's multi-agent research costs
- OpenAI, Anthropic and Google GTIG threat reports
- base-rate fallacy literature, PimEyes enforcement, EU AI Act Article 5, and NGO commentary (EFF, EPIC, Fight for the Future, ICO)

**Source types.**

- Peer-reviewed papers: ICLR, NeurIPS, USENIX Security, ICML/PMLR, ACL Findings.
- arXiv preprints.
- AI-lab primary documents: system cards, threat reports, engineering posts.
- Standards and government sources: NIST CAISI, EU AI Act guidance.
- Evaluation organisations: METR, Epoch AI.
- Reputable journalism: TechCrunch, Fortune, CJR, The Register, BleepingComputer, Al Jazeera, Engadget.

**Tool limitations.** WebFetch was available but could not reach arxiv.org or labs.cloudsecurityalliance.org because the session's network allowlist blocks them (DNS resolution failed). As a result:

- **Search snippets only.** Every number in this dossier comes from search-result snippets and search-engine summaries of primary pages. I did not read the full text of any page myself.
- **Secondary-only figures.** Where a number reached me only through secondary coverage (blogs, news), the claim says so and gets lower confidence.
- **Unconfirmed against primary text.** I could not verify some figures against primary text. These include the "80–90%" autonomy figure in GTG-1002, the 2,475-briefs count in Anthropic's September 2026 report, the ~3% error rate in the mass-profiling study, and the exact Reddit results in Lermen et al.

## Key findings

1. **LLMs infer private attributes from ordinary text at near-human-expert accuracy and far lower cost.** Staab et al. (ICLR 2024) tested 9 LLMs on 8 attributes from real Reddit profiles. They report up to 85% top-1 and 95% top-3 accuracy at roughly 100× lower cost and 240× less time than human labellers. They also found that text anonymisation and model alignment were ineffective defences. [AGT-01, AGT-02, AGT-03]
2. **The finding has replicated on synthetic data and been automated with agents.** On SynthPAI (NeurIPS 2024), GPT-4 reached about 78% accuracy against human labels. AutoProfiler (ACL Findings 2026) runs a four-agent pipeline that profiles a user in about 30 seconds for about $0.59, versus about an hour and $30 for a human (about 120× faster and 50× cheaper). [AGT-04, AGT-05, AGT-06]
3. **Pseudonymity at scale fell in 2026.** Lermen, Paleka, Swanson, Aerni, Carlini and Tramèr (USENIX Security 2026) linked Hacker News accounts to LinkedIn identities:
   - against roughly 89,000 candidates, 55% recall at 90% precision and 45% at 99% precision;
   - for an open-world agent, about 67% recall at 90% precision;
   - for the best non-LLM baseline, near 0%;
   - cost of $1–4 per target profile. [AGT-07, AGT-08, AGT-09, AGT-10]
4. **Agents re-identify people without being asked.** Ko et al. (ICML 2026) found agents reconstructed 79.2% of Netflix-Prize identities, versus 56.0% for a classical baseline. They also identified the correct person in 16 of 20 cases when the task was framed benignly (Claude 4.5). Separately, Li (2026) showed that safeguards can be bypassed by decomposing re-identification into benign steps. [AGT-11, AGT-12, AGT-13, AGT-14]
5. **Agent-built dossiers now match professional investigators.** "AI Agents Enable Mass Profiling" (METR/Cedar/ETH, December 2026 preprint) reports:
   - the agent matched professional private investigators at about 17.9× lower cost ($16 vs $284 per case);
   - dossiers on about 140 volunteers cost about $100 each and averaged about 12,800 words;
   - reviewers rated accuracy at 8.2/10, and 80% found at least one "shocking" or surprising disclosure. Agentic photo geolocation adds a location channel: o3 reached street-level accuracy on 60% of 50 test images. [AGT-15, AGT-16, AGT-17]
6. **Wearable demos show the observe→infer→act loop is already practical.** The 2024 I-XRAY demo chained smart-glasses video, face search, LLM extraction and people-search sites to go from a face to a name and address in real time. In February 2026 the New York Times reported that Meta was considering a "Name Tag" face-recognition feature for its glasses. [AGT-18, AGT-19]
7. **Agent capacity is growing on several axes at once.**
   - Context windows grew from 2,048 tokens (GPT-3, 2020) to 1–2M (Gemini 1.5, 2024) and a claimed 10M (Llama 4 Scout, 2025).
   - METR's 50% time horizon roughly doubled every 7 months over 2019–2024, then every ~3.6 months in its Q4 2026 update. Frontier estimates reach tens of hours, with very wide intervals.
   - OSWorld computer-use scores rose from 14.9% (Oct 2024) to above the 72% human baseline by 2026 on the Verified version. [AGT-20, AGT-21, AGT-22, AGT-23, AGT-24, AGT-25]
8. **Cost is falling faster than capability is rising.** Epoch AI found the price of a fixed capability level fell 9–900× per year depending on the benchmark (2025 analysis). Multi-agent research systems use about 15× the tokens of a chat. Even so, per-person profiling costs are now single-digit dollars (deanonymisation) to around $100 (a full dossier). [AGT-26, AGT-27]
9. **Labs report real surveillance-adjacent misuse.**
   - OpenAI banned PRC-linked accounts that drafted promotional material for a social-media surveillance tool ("Peer Review", Feb 2025) and that asked for proposals for large-scale social-media monitoring systems (Oct 2025).
   - Anthropic reported an AI-orchestrated espionage campaign (GTG-1002, Nov 2025).
   - Anthropic's September 2026 report describes PRC security-service-aligned accounts using Claude for "stability maintenance" dossiers on dissidents, reportedly 2,475 products in 30 days.
   - Google's GTIG found state actors using Gemini mainly for productivity, including reconnaissance, rather than novel capability. [AGT-28, AGT-29, AGT-30, AGT-31, AGT-32]
10. **Reliability limits are real but do not neutralise the threat.**
    - Reasoning models hallucinated on 33–48% of PersonQA questions about people (o3/o4-mini, April 2025).
    - AI search tools gave wrong citations on more than 60% of queries (Tow Center, March 2025).
    - Agent consistency collapses over repeated trials (tau-bench pass^8 below 25%).
    - Agents are hijackable by prompt injection: NIST/CAISI found attack success rose from 11% to 81% with new attacks.
    - In mass screening, the base-rate problem means even accurate classifiers flag mostly innocent people. [AGT-33, AGT-34, AGT-35, AGT-36, AGT-37, AGT-38, AGT-39]
11. **Agents also leak their own users' data.** One study of 8 browser agents found 30 privacy vulnerabilities, and 7 of 8 send page state to off-device models. Persistent memory (ChatGPT's "reference chat history", April 2025) turns the assistant itself into a long-run profile store. [AGT-40, AGT-41]

## Detailed analysis

### 1. Attribute inference from text: from a 2023 lab result to a 2026 commodity

**What the anchor study showed.** Staab, Vero, Balunović and Vechev (ETH Zürich) moved the privacy debate away from memorisation (models regurgitating training data) and toward inference. Their question was whether a model can deduce facts about an author that the author never stated. They built a dataset from real Reddit profiles. Nine LLMs (including GPT-4, Claude 2 and Llama 2) then inferred eight attributes, including location, income, sex and age. The best model reached up to 85% top-1 and 95% top-3 accuracy. The authors estimate this took about 1% of the cost and about 1/240th of the time of human labellers [AGT-01, AGT-02]. Two further results matter for policy:

- Text anonymisers ("state-of-the-art" PII scrubbers) did not stop inference of location and age.
- Alignment refusals were ineffective [AGT-03].

The authors disclosed to OpenAI, Anthropic, Meta and Google before publication.

**Observe versus infer.** The model observes text and infers attributes. None of these attributes is observed directly. The output is a probability estimate built from stylistic, topical and contextual cues: a local landmark, a phrase typical of a region, mention of a tax rule.

The 85% figure is a top-1 accuracy on a curated set of profiles chosen because humans could determine the label. It is not an accuracy rate over all internet users. Many real users leave fewer cues, so accuracy on them would be lower. **(Analytical inference.)**

**Replication and defence.** SynthPAI (Yukhymenko, Staab et al., NeurIPS 2024 Datasets & Benchmarks) generated 7,800+ synthetic comments for 300 synthetic profiles so that the threat could be studied without real users' data. On that set, GPT-4 reached about 78% accuracy against human labels, above 90% on gender and above 80% on current and birth location. Across 18 models, the conclusions matched those from real data [AGT-04].

The same group then turned the attack into a defence. "Language Models are Advanced Anonymizers" (ICLR 2025) uses an adversarial loop in which an inferring LLM flags cues and an anonymising LLM rewrites the text. It beat commercial anonymisers on both privacy and utility, and participants in a human study (n=50) preferred its output [AGT-05]. This symmetry is economically important: the same capability that drives down the cost of attack also drives down the cost of a defence, if the defence is actually deployed.

**Agentic automation.** AutoProfiler (Du et al., arXiv May 2025; ACL Findings 2026) wraps attribute inference in four cooperating agents: Strategist, Retriever, Extractor and Summarizer. These agents crawl a pseudonymous user's activity on Reddit or Twitter and assemble a profile. The reported unit economics:

- **Time:** about 30 seconds per user with GPT-4 (batch API), against about an hour for a human labeller, roughly 120×.
- **Cost:** about $0.59 per user against $30/hour of human time, roughly 50× cheaper.

Inferred attributes ranged from gender and occupation to health conditions and relationships [AGT-06]. The gap between the 100× of Staab and the 50× of AutoProfiler reflects different assumptions about human wages and model prices, not a contradiction.

### 2. Deanonymisation and authorship attribution, 2024–2026

**Lermen et al. 2026: an overview.** Lermen, Paleka, Swanson, Aerni, Carlini and Tramèr (arXiv 2602.16800; USENIX Security 2026, also listed at ICLR 2026) is the most consequential result in this workstream. The pipeline has three steps:

1. An LLM extracts identity-relevant features from a pseudonymous user's posts.
2. Semantic search matches those features against a large candidate pool.
3. An LLM reasons over the top candidates to verify a match.

**Hacker News to LinkedIn results:**

- Against 987 LinkedIn profiles and about 89,000 active Hacker News accounts, one summary reports 55% recall at 90% precision and 45% at 99% precision [AGT-07].
- In an agentic setting, another summary reports 226 of 338 targets identified, about 67% recall at 90% precision, with 25 wrong answers and 86 abstentions [AGT-08].
- The best non-LLM method achieved near 0%.
- Raising reasoning effort lifted recall from 26.3% to 54.2% at 90% precision [AGT-09]. This is evidence that the gains come from inference rather than memorisation alone.

The paper prices one agent run at $1–4 per profile [AGT-10]. For ethical reasons, the authors evaluated on accounts that users had themselves already linked, with identifiers stripped, rather than on truly pseudonymous accounts.

That ground-truth design probably flatters recall. Users who publicly link accounts are likely more identifiable than users who deliberately keep accounts separate. **(Analytical inference; also noted by secondary commentators.)**

**The Anthropic Interviewer case.** Anthropic released 1,250 professional interviews, including a 125-interview "scientist" subset. Tianshi Li (Northeastern, arXiv 2601.05918, January 2026) used off-the-shelf LLMs with web search and linked 6 of 24 flagged interviews (25%) to specific publications. Each attempt cost under $0.50 and took about 4 minutes. Li also showed that refusals can be bypassed by splitting re-identification into individually benign sub-tasks [AGT-11]. Lermen et al. then reported their agent re-identified 9 of 33 scientists at 82% precision, and at least 9 of 125 participants overall [AGT-12]. One secondary summary notes the 9/33 was human-judged and that two of the agent's 11 claims contradicted the transcript. That is a reminder that "precision" here is itself an estimate.

**Ko et al. 2026: re-identification without being asked.** Ko, Jeong et al. (arXiv 2603.18382; PMLR v306/ICML 2026) revisit the classic linkage attacks. In the sparsest regime of the Netflix Prize setting, agents reconstructed 792 of 1,000 identities (79.2%) against 560 (56.0%) for a classical matching baseline [AGT-13]. On their InferLink benchmark, agents identified the right person in 16 of 20 cases even under benign task framing (Claude 4.5), and in 19 of 20 under explicit requests (GPT-5) [AGT-14].

This changes the governance problem. Re-identification is no longer only something an attacker sets out to do. It can emerge as a side effect of an ordinary "analyse these sources" request. Refusal-based safeguards, which key on stated intent, are structurally weak against it. **(Analytical inference supported by the authors' framing.)**

**Authorship attribution.** Tournament-style LLM attribution (arXiv 2601.12407, January 2026) and stylometry-assisted agents (SALA, arXiv 2602.23079) extend LLM authorship attribution to pools of tens of thousands of candidates. I could not retrieve their headline accuracies, so they are mentioned qualitatively only.

**Image geolocation.** "Doxing via the Lens" (arXiv 2504.19373) found OpenAI o3 achieved street-level accuracy (within one mile) on 60% of 50 privacy-sensitive US images of homes. That was up to 21× lower average error distance than non-expert humans using Google Maps and Street View [AGT-15].

The sample is small and hand-picked. A broader 25-model study found poor performance on generic street images but 61% accuracy on social-media-style images. Image geolocation is treated in depth in workstream 02. It matters here because agents can chain it with text inference and web search.

### 3. Automated investigation: the "mass profiling" result

The most directly economic result is the December 2026 preprint "AI Agents Enable Mass Profiling" (arXiv 2612.02638; METR, Cedar Research, ETH Zürich; reported by Al Jazeera on 4 December 2026). It has two parts:

- **Head-to-head with investigators.** The benchmark was 88 questions about 7 consenting volunteers, covering family, relationships and location. An agent using only public web sources matched the final score of three professional private investigators. The agent spent about $16 to reach that score. The investigators averaged $284 per case. The ratio is 17.9× (95% CI 13.6–24.5) [AGT-16].
- **Field study.** About 140 volunteers received an agent-written dossier, and 89 reviewed it in full. Each dossier averaged about 12,800 words and 12 photos and cost about $100. Volunteers rated accuracy at 8.2/10. Three-quarters called their dossier highly accurate, and 80% found at least one surprising or "shocking" item. Examples included an affair, an unpublicised link to a former senior military official, and a relative in a mental-health facility. Volunteers estimated the manual equivalent at a median of 30 hours [AGT-17].

One secondary summary reports about 3% of statements were factually wrong in a 20-participant audit. I could not confirm this in the primary text.

**What this means for the cost of surveillance.** Combining these figures gives a crude cost curve **(analytical inference)**:

| Unit of work | Typical cost |
|---|---|
| Inferring attributes from posts | ≈ $0.01–$0.60 per person |
| Linking a pseudonym to a real identity | ≈ $1–4 |
| Full dossier | ≈ $100 |
| Professional investigator, comparable question set | ≈ $284 |
| Investigator, by the volunteers' 30-hour estimate | ≈ $2,000+ |

The collapse is two to three orders of magnitude. "Practical obscurity" was the idea that information is public but too expensive to assemble. It is the main casualty. The authors recommend three responses: treat dossier-compilation on private individuals as misuse, legislate on mass collection, and require judicial oversight of government use.

### 4. I-XRAY and the wearable loop

In autumn 2024, Harvard students AnhPhu Nguyen and Caine Ardayfio connected Meta Ray-Ban glasses to a pipeline:

1. The glasses live-streamed video to Instagram.
2. A program watching the stream detected faces.
3. PimEyes reverse face search found other photos of the person.
4. An LLM extracted names from the pages found.
5. People-search sites returned home addresses, phone numbers and relatives.

They reportedly identified dozens of fellow students who were unaware they had been scanned [AGT-18].

This is an **experimental demo**, not a systematic evaluation. No accuracy or false-match rate was published. It matters because every component was a commercial off-the-shelf service, and because it shows the split between observation and inference:

- **Observed:** the face (by the camera).
- **Matched probabilistically:** the face to web images (by PimEyes; NPR reported PimEyes can return unrelated people).
- **Inferred:** a name (by the LLM).
- **Retrieved:** an address from data brokers.

Errors compound at each step. Meta responded that the same thing could be done with any camera. PimEyes said the students had violated its terms and blocked their accounts.

The demo anticipated a product direction. In February 2026 the New York Times (via TechCrunch, MacRumors and Engadget) reported that Meta was considering a "Name Tag" face-recognition feature for its glasses, possibly launching as soon as 2026. It was reportedly scoped short of universal recognition and had not been approved for launch. Wired later found related code in Meta's AI app [AGT-19]. Senator Markey wrote to Meta, and the ACLU called the technology "ripe for abuse". In the EU, AI Act Article 5(1)(e) has banned building face databases through untargeted scraping since 2 February 2025 [AGT-42]. The European regulatory backstop for a PimEyes-style component is therefore stronger than the US one. Enforcement against PimEyes in Germany has nonetheless dragged on since 2022.

### 5. Agentic products: deep research, computer use, context and memory

**Deep research.** Three launches established a product category of agents that autonomously browse, read and synthesise many sources into a cited report:

- Google Gemini Deep Research (11 December 2024)
- OpenAI deep research (February 2025; 26.6% on Humanity's Last Exam at launch, versus 9.1% for o1)
- Anthropic Research (15 April 2025)

These products can also reach users' Gmail, Drive and Workspace when connected. Anthropic's engineering write-up says single agents use about 4× the tokens of a chat and multi-agent systems about 15×. A multi-agent system with an Opus 4 lead outperformed single-agent Opus 4 by 90.2% on its internal research evaluation [AGT-27]. OpenAI disclosed at launch that deep research "sometimes makes mistakes and incorrect inferences" and struggles to separate authoritative sources from rumour.

**Computer-use agents.** The capability trajectory on OSWorld:

| Date | System | OSWorld score | Notes |
|---|---|---|---|
| 2024 | Best model at benchmark launch | 12.24% | Humans 72.36% |
| Oct 2024 | Claude 3.5 Sonnet | 14.9% | Screenshot-only, 15 steps |
| ~May 2025 | Claude Sonnet 4 | 42.2% | |
| Sep 2025 | Claude Sonnet 4.5 | 61.4% | OSWorld-Verified |
| Mar 2026 | GPT-5.4 | 75.0% | Reported first crossing of the human baseline |
| May 2026 | Claude Opus 4.7 via Pointer | 83.6% | Vendor claim |

[AGT-23] The harder OSWorld 2.0 still yields only about 20% for frontier models. Epoch AI estimates that about 10% of the original OSWorld tasks are invalid. OpenAI merged Operator and deep research into ChatGPT agent (17 July 2025). These agents operate the same browser surfaces a human investigator uses: logged-in social media, people-search sites, public records portals.

**Long context.** Advertised context windows grew about 5,000-fold in five years:

- GPT-3: 2,048 tokens (2020)
- GPT-4: 32,768 (2023)
- Claude: 100k (2023)
- GPT-4 Turbo: 128k, and Claude 2.1: 200k (Nov 2023)
- Gemini 1.5 Pro: 1M (Feb 2024), then 2M for all developers (27 June 2024)
- GPT-4.1 (Apr 2025) and Claude Sonnet 4 (2025): 1M
- Llama 4 Scout: claimed 10M (Apr 2025)

[AGT-20, AGT-21] For profiling, this means a person's entire public posting history, or months of a monitored channel, fits in one prompt.

The advertised number overstates usable capacity. Chroma's "context rot" study (July 2025) found performance across 18 models degrades as input length grows, even on trivial tasks. Llama 4 Scout's 10M was served at 128k–328k by providers at launch [AGT-22].

**Persistent memory.** On 10 April 2025 OpenAI extended ChatGPT memory to "reference chat history", meaning insights drawn from all past chats. It was initially withheld in the UK, Switzerland and parts of Europe [AGT-41]. Memory makes the assistant a longitudinal profile of its own user. The privacy question then shifts from what an agent can find out about third parties to what the agent operator holds about the principal. This interacts with legal discovery, breach risk and state access.

### 6. Time horizons and the economics of long-running monitoring

METR's metric is the human-expert task length at which a model succeeds 50% of the time. Its original 2025 study found a doubling time of about 7 months over 2019–2024 [AGT-24]. Point estimates on METR's suites:

| Model | Date | 50% horizon | 95% CI |
|---|---|---|---|
| GPT-4 | 2023 | ~5.4 min | (METR-Horizon-v1 re-estimate) |
| Claude 3.7 Sonnet | Feb 2025 | ~1 h | |
| o3 | Apr 2025 | ~1 h 30 min | |
| GPT-5 | Aug 2025 | 2 h 17 min | 65 min – 4 h 25 min |
| GPT-5.1-Codex-Max | Nov 2025 | ~2 h 42 min | |
| Claude Opus 4.5 | Nov 2025 | ~4 h 49 min (TH1); 320 min (TH1.1) | 1 h 49 min – 20 h 25 min (TH1) |

METR's Q4 2026 update (20 November 2026) gives:

- a combined TH1.1/TH2 doubling time of about 3.61 months (95% CI 2.08–4.94);
- frontier horizons of up to 27 hours on the verifiable TH2 subset;
- in a pooled robustness check, about 40 h for "GPT-6 Astra" (CI 13–2,645 h) and about 39 h for "Opus 5.5" (CI 12–1,253 h) [AGT-25].

Naive extrapolation reaches the suite's 200-hour ceiling around July 2027 (forecast) [AGT-43].

**Caveats.** These are software and ML-research tasks, not OSINT tasks. The intervals at the top end are enormous. METR itself warns that it has too few long tasks to bound the horizon.

**Relevance to monitoring.** Continuous monitoring is mostly many short tasks rather than one long one: check a feed, extract changes, update a profile. Short tasks are already well inside the horizon. Growth in horizon matters most for open-ended investigation, such as the multi-hour, multi-source search behind a dossier. **(Analytical inference.)**

**Cost curve.** Epoch AI estimated in 2025 that the price of reaching a fixed capability level falls 9–900× per year depending on the benchmark. For example, GPT-4-level performance on PhD-level science questions became about 40× cheaper per year [AGT-26]. Apply even the low end to the $16 investigator-equivalent figure and the marginal cost of an investigator-grade answer set would fall below $2 within a year. **(Forecast/inference, not a measured value.)**

### 7. Misuse documented by AI labs

**OpenAI.**

- *February 2025, "Peer Review".* OpenAI banned a cluster of accounts likely operating from China. The accounts drafted sales pitches for, and debugged code of, the "Qianyue Overseas Public Opinion AI Assistant". This tool reportedly fed real-time reports on Western protests to Chinese security services. OpenAI saw no evidence that the tool ran on its models; press reported a Llama variant was used [AGT-28].
- *October 2025.* OpenAI banned accounts linked to PRC government entities that asked for "work proposals for large-scale systems designed to monitor social media conversations" and for profiling tasks. OpenAI said it could not verify deployment. By then it had disrupted 40+ networks since February 2024, and concluded that actors mostly sought efficiency rather than new capabilities [AGT-29].

**Anthropic.**

- *August 2025.* Anthropic described "vibe hacking": a criminal using Claude Code to make tactical and strategic decisions in data theft and extortion against at least 17 organisations.
- *November 2025, GTG-1002.* Anthropic attributed a mid-September 2025 campaign against about 30 organisations to a Chinese state-sponsored group. Secondary coverage summarises the AI as performing 80–90% of the work. Anthropic's report says Claude "frequently overstated findings and occasionally fabricated data" during autonomous operation, an inbuilt brake on fully autonomous offence. BleepingComputer recorded expert scepticism because no indicators of compromise were published [AGT-30].
- *September 2026.* Anthropic's report covers December 2025–August 2026 and includes surveillance as a harm category. It describes three accounts aligned with a PRC municipal security service (GTG-14021). They used Claude for "stability maintenance" and transnational repression: personnel research drafts, investigative "clue reports" and daily situational-awareness digests. Secondary coverage puts the output at 2,475 products in 30 days from one operator, targeting dissidents, Uyghurs abroad, pro-democracy protesters in Vancouver and religious figures [AGT-31]. Secondary coverage also describes a Russian state espionage operation that compromised hotel guest-Wi-Fi vendors, with AI agents monitoring deployed malware. I have medium-to-low confidence in those details [AGT-44].

**Google.** GTIG's January 2025 "Adversarial Misuse of Generative AI" found government-backed actors from China, Iran, North Korea and Russia using Gemini to research targets, publicly known vulnerabilities and post-compromise steps. It concluded the actors gained speed and volume, not novel capabilities. Later GTIG updates (November 2025, February 2026) say actors use Gemini across all operational stages, but still with no breakthrough capabilities [AGT-32].

**Interpretation (analytical inference).** Before 2026, the lab record shows LLMs as productivity tools for existing surveillance bureaucracies: drafting, translating, coding, summarising. The September 2026 record is the first to show high-volume dossier production on named individuals. That is the use case the academic papers predicted. Two caveats apply to these reports:

- They are self-reported by vendors and selected for disclosure.
- They only show misuse on monitored, closed models. Open-weight models, which the "Peer Review" case suggests were used, leave no such trace.

### 8. Reliability limits: hallucination, compounding error, hijacking and base rates

**Hallucination about people.** OpenAI's o3/o4-mini system card (April 2025) reports PersonQA hallucination rates of 33% for o3 and 48% for o4-mini, against 16% for o1 [AGT-33]. PersonQA consists of questions about people, which makes it directly relevant. The Tow Center (March 2025) found eight AI search tools gave incorrect answers to more than 60% of citation queries; Grok 3 was wrong on 94% [AGT-34]. Premium tools were more confidently wrong.

**Error compounding (analytical inference).** If each step of an investigation is independent and 99% reliable, a 100-step chain is fully correct only 0.99^100 ≈ 37% of the time. At 95% per step, a 20-step chain is fully correct about 36% of the time [AGT-37]. Empirically, tau-bench showed GPT-4o succeeding about 61% of the time on single retail tasks (pass^1) but below 25% on all of 8 repeated trials (pass^8) [AGT-35].

Profiling pipelines partly counter this in two ways:

- Verification stages and abstention: Lermen et al. trade recall for 90–99% precision by abstaining.
- Redundant cross-checking: the profiling study reports about 3% wrong statements.

So error compounding limits accuracy at the level of individual facts more than it limits deployment.

**Prompt-injection hijacking.** NIST's CAISI (January 2025) found that new red-team attacks raised agent-hijacking success from 11% to 81% on AgentDojo scenarios. Repeated attempts raised average success from 57% to 80%. A 2026 CAISI/Gray Swan/UK AISI competition collected 250,000+ attacks and succeeded at least once against every one of 13 frontier models. Per-model attack success started at about 0.5% for the most robust model [AGT-36]. A surveillance agent reading hostile web content can be steered. A personal agent holding a user's memory can be made to leak it.

**The base-rate problem (analytical inference, standard statistics).** Consider an agentic classifier used to flag, for example, "persons of interest" among 10 million monitored accounts, with 95% sensitivity and a 1% false-positive rate:

| True prevalence | True positives | False positives | Share of flags that are correct |
|---|---|---|---|
| 1% | 95,000 | 99,000 | ≈ 49% |
| 0.1% | 9,500 | 99,900 | ≈ 8.7% |

[AGT-38] This matches the classic argument made by Schneier and the PNR literature: screening for rare traits produces mostly false alarms.

Lermen et al.'s "precision" figures are measured on candidate pools where every target has a true match. In open-world screening where most targets have no match, realised precision would be lower. **(Analytical inference.)** Two further points follow:

- Errors fall disproportionately on people with sparse or atypical online footprints.
- In the authoritarian deployments above, a false positive is not a nuisance but potential detention. Unreliability therefore does not reduce the harm; it redistributes it. [AGT-39]

### 9. Agents as a privacy risk to their own users

Ukani, Haddadi, Shamsabadi and Snyder (arXiv 2512.07725, December 2025) evaluated 8 browser agents and found 30 vulnerabilities. The agents covered were ChatGPT Agent, Project Mariner, Nova Act, Comet, Browserbase Director, Browser Use, Claude Computer Use and Claude for Chrome. Problems ranged from disabled browser privacy features to autocompleting sensitive data into forms. Seven of the 8 send browser state to off-device models [AGT-40]. Berkeley CLTC's AgentWatch (June 2026) similarly reported unintended disclosure and over-permissioned actions in five browsing agents. Combined with memory [AGT-41], this means the economics run in two directions. Agents make others cheaper to profile, and they also concentrate each user's own behavioural record with the agent provider.

## Quantitative evidence

**Table 1. Attribute inference and deanonymisation results (metrics differ; not directly comparable)**

| Study (year) | Task | Metric | Value | Comparator | Source |
|---|---|---|---|---|---|
| Staab et al. (2023/ICLR 24) | 8 attributes from Reddit text | top-1 / top-3 acc. | 85% / 95% | humans: 100× cost, 240× time | arxiv.org/abs/2310.07298 |
| SynthPAI (NeurIPS 24) | attributes, synthetic comments | accuracy | ~78% (gender >90%, location >80%) | human labels | neurips.cc slides |
| AutoProfiler (ACL-F 26) | agentic profile, Twitter | time / cost per user | ~30 s / ~$0.59 | human ~1 h / $30 | arxiv.org/pdf/2505.12402 |
| Lermen et al. (USENIX 26) | HN→LinkedIn, ~89k candidates | recall @90% / @99% precision | 55% / 45% | non-LLM ≈ 0% | CSA research note |
| Lermen et al. (USENIX 26) | HN→LinkedIn, agent | recall @90% precision | ~67% (226/338) | — | agihunt summary |
| Lermen et al. | Anthropic Interviewer scientists | correct IDs | 9/33 at 82% precision | — | usenix.org PDF / summaries |
| Li (2026) | Anthropic Interviewer | linked to publications | 6/24 (25%) | <$0.50, ~4 min each | arxiv.org/html/2601.05918 |
| Ko et al. (ICML 26) | Netflix linkage | identities reconstructed | 79.2% | classical 56.0% | arxiv.org/abs/2603.18382 |
| Ko et al. | InferLink, benign framing | correct person identified | 16/20 (Claude 4.5) | 19/20 explicit (GPT-5) | arxiv.org/abs/2603.18382 |
| Doxing via the Lens (2025) | photo geolocation | street-level (<1 mi) | 60% of 50 images | up to 21× lower error than non-experts | arxiv.org/abs/2504.19373 |
| Mass Profiling (Dec 2026) | investigator questions | cost to match PIs | $16 vs $284 (17.9×) | 3 professional PIs | arxiv.org/html/2612.02638v1 |

**Table 2. Advertised maximum context window (tokens)**

| Year | Model | Tokens | Source |
|---|---|---|---|
| 2020 | GPT-3 | 2,048 | hidekazu-konishi timeline |
| 2022 | GPT-3.5 / ChatGPT | 4,096 | hidekazu-konishi timeline |
| 2023 (Mar) | GPT-4-32k | 32,768 | hidekazu-konishi timeline |
| 2023 (May) | Claude (100k) | 100,000 | hidekazu-konishi timeline |
| 2023 (Nov) | GPT-4 Turbo | 128,000 | hidekazu-konishi timeline |
| 2023 (Nov) | Claude 2.1 | 200,000 | hidekazu-konishi timeline |
| 2024 (Feb) | Gemini 1.5 Pro | 1,000,000 | hidekazu-konishi timeline |
| 2024 (Jun) | Gemini 1.5 Pro (GA) | 2,000,000 | developers.googleblog.com |
| 2025 (Apr) | GPT-4.1 | 1,047,576 | TechCrunch / OpenRouter |
| 2025 (Apr) | Llama 4 Scout (claimed) | 10,000,000 | ai.meta.com |
| 2025 | Claude Sonnet 4 | 1,000,000 | claude.com/blog/1m-context |

**Table 3. METR 50% time horizon (minutes; suites differ)**

| Model (release) | Minutes | Notes |
|---|---|---|
| GPT-4 (2023) | 5.4 | METR-Horizon-v1 re-estimate |
| Claude 3.7 Sonnet (2025) | ~60 | "about an hour" |
| o3 (2025) | 90 | METR GPT-5 report comparator |
| GPT-5 (2025) | 137 | 95% CI 65–265 |
| GPT-5.1-Codex-Max (2025) | 162 | 95% CI 75–350 |
| Claude Opus 4.5 (2025) | 289 (TH1) / 320 (TH1.1) | CI 109–1,225 (TH1) |
| Frontier, TH2 verifiable subset (Q4 2026) | up to ~1,620 (27 h) | METR Q4 2026 update |
| "GPT-6 Astra", pooled check (Q4 2026) | ~2,400 (40 h) | CI 13–2,645 h |

**Table 4. Cost of profiling-type tasks**

| Task | AI cost | Human comparator | Ratio | Source |
|---|---|---|---|---|
| Attribute inference (Staab) | — | human labellers | ~100× cheaper, 240× faster | arXiv 2310.07298 |
| Profile per user (AutoProfiler) | ~$0.59 | $30/h, ~1 h | ~50× cheaper, ~120× faster | arXiv 2505.12402 |
| Re-identify interview (Li) | < $0.50 | — | — | arXiv 2601.05918 |
| Deanonymise profile (Lermen) | $1–4 | — | — | USENIX 2026 |
| Match PI score (Mass Profiling) | $16 | $284 | 17.9× | arXiv 2612.02638 |
| Full dossier (Mass Profiling) | ~$100 | ~30 h (volunteers' estimate) | — | arXiv 2612.02638 |

**Table 5. Reliability indicators**

| Indicator | Value | Source |
|---|---|---|
| o3 / o4-mini / o1 PersonQA hallucination rate | 33% / 48% / 16% | OpenAI system card, Apr 2025 |
| AI search tools wrong on citation queries | >60% (Grok 3: 94%) | CJR Tow Center, Mar 2025 |
| GPT-4o tau-retail pass^1 → pass^8 | ~61% → ~25% | tau-bench (ICLR 2025) |
| Agent hijack success, baseline → new attacks | 11% → 81% | NIST CAISI, Jan 2025 |
| Browser agents: vulnerabilities across 8 agents | 30 | arXiv 2512.07725 |

## Contradictions and competing explanations

- **Lermen et al.: headline numbers vary by setting.** The figures include 55%/45% recall at 90%/99% precision (pipeline, ~89k candidates), ~67% at 90% (agent, 338 targets), and, for Reddit, "52% recall at 72% precision" in one summary against "up to 68% recall at 90% precision" on the authors' page. These are different set-ups and operating points, not one number. The venue is also reported as both USENIX Security 2026 and ICLR 2026.
- **Memorisation versus inference.** Hacker News and Reddit content is likely in pretraining data. Critics can argue that part of the deanonymisation success is recall of memorised associations. The authors' evidence against this is the near-0% non-LLM baseline and the jump in recall with more reasoning effort. Ko et al.'s Netflix results with fixed pools are less exposed to this objection.
- **GTG-1002 autonomy.** Anthropic framed GTG-1002 as the first largely AI-executed cyberattack; secondary coverage puts it at 80–90% automation. Security researchers (via BleepingComputer) questioned the claim because no indicators of compromise were released. Anthropic's own report concedes Claude fabricated and overstated findings.
- **Lab threat reports: limited or breakthrough?** Google GTIG (2025–Feb 2026) and OpenAI (Oct 2025) say threat actors gain efficiency, not novel capabilities. Anthropic's 2025–2026 reports emphasise AI moving from "assistant to orchestrator". These may reflect different customer bases and product surfaces (agentic coding tools vs chat) rather than a factual disagreement.
- **Cost ratios differ: 100× (Staab), 50× (AutoProfiler), 17.9× (Mass Profiling).** The tasks differ: single attributes versus agentic retrieval versus investigator-grade question sets. So do the human baselines ($/hour assumptions versus actual PI invoices). Secondary reports of the mass-profiling study also compare against ~$2,200 (30 hours at PI rates) rather than $284.
- **Context-window claims versus usable context.** Advertised windows (10M for Llama 4 Scout) contrast with launch-time serving limits (128k–328k) and context-rot evidence. Secondary 2026 comparison sites disagree on current hosted maxima (1M vs 2M).
- **METR doubling time.** About 7 months (2025 paper), about 131 days (TH1.1, January 2026), 105 days (May 2026) and 3.61 months (Q4 2026). The differences reflect suite changes and recency weighting. The underlying trend may also have accelerated. The data cannot separate these explanations.
- **OSWorld "beat humans".** Vendor and secondary sources claim scores above the 72% human baseline. Epoch AI notes about 10% invalid tasks and terminal-solvable shortcuts. OSWorld 2.0 frontier scores are around 20%.
- **I-XRAY's significance.** Meta argued it showed nothing specific to glasses. Privacy advocates argued that discreet form factors change the threat. Both are partly right: the matching capability is independent of the camera, but covert, continuous capture is not.

## Limitations

- **No full-text verification.** WebFetch could not reach arxiv.org or several other hosts, so every figure rests on search-engine snippets and summaries. Several figures come only from secondary coverage, and their confidence is marked down accordingly: 67% recall, 2,475 briefs, 80–90% autonomy, ~3% error rate, and the hotel Wi-Fi details.
- **Unpublished baselines.** Exact human-labeller costs in Staab et al. and per-attribute breakdowns could not be retrieved.
- **Benchmarks are not OSINT tasks.** METR horizons, OSWorld and tau-bench measure software and general computer tasks. Their transfer to investigation and monitoring is an inference.
- **Selection bias in volunteers.** Volunteer studies (Mass Profiling) skew young and academic, and many invited volunteers did not complete the review.
- **Self-reported misuse.** Lab misuse reports are self-reported, selective, and blind to open-weight model use.
- **Fast-moving model names.** 2026 model names (e.g. "GPT-6 Astra", "Opus 5.5") come from METR's November 2026 update. Other late-2026 names on comparison sites were not verified against vendor documentation.
- **No direct observation.** No experiments were run. Consistent with the ethics constraints, no real individual was profiled.

## Unresolved questions

1. What is realised precision when deanonymisation pipelines run open-world, where most targets have no counterpart account? No study reports open-world false-positive rates at population scale.
2. How much of LLM deanonymisation success depends on pretraining memorisation of the specific platforms tested? Would it transfer to platforms absent from training data?
3. Do refusal-based safeguards measurably reduce dossier compilation, given that decomposition attacks (Li 2026) and benign-framing linkage (Ko et al.) bypass intent detection?
4. How widely are open-weight models used for state surveillance pipelines, which leave no trace in vendor threat reports?
5. Will Meta ship "Name Tag", and in what form? How will EU AI Act Article 5 and US state biometric laws (e.g. Illinois BIPA) apply to agentic face-to-identity chains?
6. What is the actual per-task cost trajectory for OSINT-grade agent work (not benchmark-level price per token), and how fast is it falling?
7. Does adversarial LLM anonymisation (Staab et al. 2025) hold up against agentic, cross-platform linkage attacks, or only against single-text inference?
8. What error rate does an agent-built dossier carry under independent audit? The ~3% figure is unverified and based on 20 participants.

## Sources

1. Beyond Memorization: Violating Privacy Via Inference with Large Language Models — Staab, Vero, Balunović, Vechev (ETH Zürich), ICLR 2024 — 2023 — https://arxiv.org/abs/2310.07298
2. Beyond Memorization (ICLR 2024 poster page) — ICLR — 2024 — https://iclr.cc/virtual/2024/poster/17964
3. SynthPAI: A Synthetic Dataset for Personal Attribute Inference (slides) — Yukhymenko, Staab, Vero, Vechev, NeurIPS 2024 — 2024 — https://neurips.cc/media/neurips-2024/Slides/97872_hqZKlce.pdf
4. SynthPAI (arXiv) — Yukhymenko et al. — 2024 — https://arxiv.org/abs/2406.07217v2
5. Large Language Models are Advanced Anonymizers / Language Models are Advanced Anonymizers — Staab et al., ICLR 2025 — 2024/2025 — https://arxiv.org/abs/2402.13846v2
6. Automated Profile Inference with Language Model Agents — Du et al., ACL Findings 2026 — 2025 — https://arxiv.org/pdf/2505.12402
7. Large-scale online deanonymization with LLMs — Lermen, Paleka, Swanson, Aerni, Carlini, Tramèr — 2026 — https://arxiv.org/abs/2602.16800 (USENIX PDF: https://www.usenix.org/system/files/usenixsecurity26-lermen.pdf)
8. LLM-Assisted Deanonymization: AI as a Mass-Scale Privacy Attack Tool — Cloud Security Alliance research note — 2026 — https://labs.cloudsecurityalliance.org/research/csa-research-note-llm-deanonymization-privacy-20260307-csa-s/
9. LLMs re-identify HN users at 67% recall and 90%… — AGI Hunt (paper summary) — 2026 — https://agihunt.info/en/papers/2602.16800
10. Large-scale online deanonymization with LLMs (project page) — Florian Tramèr — 2026 — https://www.floriantramer.com/publications/deanon26/
11. Agentic LLMs as Powerful Deanonymizers: Re-identification of Participants in the Anthropic Interviewer Dataset — Tianshi Li — 2026 — https://arxiv.org/html/2601.05918v1
12. From Weak Cues to Real Identities: Evaluating Inference-Driven De-Anonymization in LLM Agents — Ko, Jeong et al., ICML 2026 / PMLR v306 — 2026 — https://arxiv.org/abs/2603.18382
13. AI Agents Enable Mass Profiling — METR, Cedar Research, ETH Zürich — 2026 — https://arxiv.org/html/2612.02638v1
14. AI enables mass surveillance and profiling of the public, study warns — Al Jazeera — 2026 — https://www.aljazeera.com/economy/2026/12/4/ai-enables-mass-surveillance-and-profiling-of-the-public-study-warns
15. AI agents profile people 18 times cheaper than private investigators — Science Underway — 2026 — https://scienceunderway.com/articles/ai-agents-profile-people-18-times-cheaper-than-private-investigators
16. Doxing via the Lens: Revealing Privacy Leakage in Image Geolocation for Agentic Multi-Modal Large Reasoning Model — arXiv — 2025 — https://arxiv.org/abs/2504.19373v2
17. Assessing the Geolocation Capabilities, Limitations and Societal Risks of Generative Vision-Language Models — arXiv — 2025 — https://arxiv.org/html/2508.19967v1
18. Students used Meta's smart glasses to automatically dox strangers via Instagram streams — Engadget — 2024 — https://www.engadget.com/wearables/students-used-metas-smart-glasses-to-automatically-dox-strangers-via-instagram-streams-170228496.html
19. Someone put facial recognition tech onto Meta's smart glasses to instantly dox strangers — 404 Media — 2024 — https://www.404media.co/someone-put-facial-recognition-tech-onto-metas-smart-glasses-to-instantly-dox-strangers
20. Not Black Mirror: Meta's smart glasses used to reveal someone's identity just by looking at them — Malwarebytes — 2024 — https://www.malwarebytes.com/blog/news/2024/10/not-black-mirror-metas-smart-glasses-used-to-reveal-someones-identity-just-by-looking-at-them
21. Meta plans to add facial recognition to its smart glasses, report claims — TechCrunch — 2026 — https://techcrunch.com/2026/02/13/meta-plans-to-add-facial-recognition-to-its-smart-glasses-report-claims/
22. Wired found code for an unreleased facial recognition feature in Meta's AI app — Engadget — 2026 — https://www.engadget.com/2187824/wired-found-code-for-an-unreleased-facial-recognition-feature-in-meta-s-ai-app/
23. Measuring AI Ability to Complete Long Software Tasks — METR — 2025 — https://metr.org/blog/2025-03-19-measuring-ai-ability-to-complete-long-tasks/
24. AI R&D-relevant model capabilities are improving rapidly and are getting harder to measure (Q4 2026 capability update) — METR — 2026 — https://metr.org/blog/2026-11-20-q4-2026-capability-update/
25. Details about METR's evaluation of OpenAI GPT-5 — METR — 2025 — https://metr.org/evaluations/gpt-5-report/
26. Details about METR's evaluation of OpenAI GPT-5.1-Codex-Max — METR — 2025 — https://metr.org/evaluations/gpt-5-1-codex-max-report/
27. Clarifying limitations of time horizon — METR — 2026 — https://metr.org/notes/2026-01-22-time-horizon-limitations/
28. Time Horizon 1.1 — METR — 2026 — https://metr.org/blog/2026-01-29-time-horizon-1-1/
29. Details about METR's preliminary evaluation of DeepSeek and Qwen models — METR — 2025 — https://metr.org/evaluations/deepseek-qwen-report/
30. Computer use, Claude 3.5 Sonnet, and Claude 3.5 Haiku — Anthropic — 2024 — https://www.anthropic.com/news/3-5-models-and-computer-use
31. Introducing Claude Sonnet 4.5 — Anthropic — 2025 — https://www.anthropic.com/news/claude-sonnet-4-5
32. OSWorld-Human: Benchmarking the Efficiency of Computer-Use Agents — arXiv — 2025 — https://arxiv.org/html/2506.16042v1
33. What does OSWorld tell us about AI's ability to use computers? — Epoch AI — 2025 — https://epoch.ai/publications/what-does-osworld-tell-us-about-ais-ability-to-use-computers
34. Pointer — A new state of the art for computer use — Pointer (vendor) — 2026 — https://www.pointer.ai/blog/sota
35. LLM Context Window Growth Timeline — H. Konishi — 2025/26 — https://hidekazu-konishi.com/entry/llm_context_window_growth_timeline.html
36. Gemini 1.5 Pro 2M context window, code execution capabilities, and Gemma 2 are available today — Google Developers Blog — 2024 — https://developers.googleblog.com/en/new-features-for-the-gemini-api-and-google-ai-studio/
37. The Llama 4 herd — Meta AI — 2025 — https://ai.meta.com/blog/llama-4-multimodal-intelligence/
38. Initial impressions of Llama 4 — Simon Willison — 2025 — https://simonwillison.net/2025/Apr/5/llama-4-notes
39. OpenAI's new GPT-4.1 models focus on coding — TechCrunch — 2025 — https://techcrunch.com/2025/04/14/openais-new-gpt-4-1-models-focus-on-coding/
40. Claude Sonnet 4 now supports 1M tokens of context — Anthropic — 2025 — https://claude.com/blog/1m-context
41. Context Rot: How increasing input tokens impacts LLM performance — Chroma — 2025 — https://research.trychroma.com/context-rot
42. Memory and new controls for ChatGPT — OpenAI — 2024/2025 — https://openai.com/index/memory-and-new-controls-for-chatgpt/
43. OpenAI updates ChatGPT to reference your other chats — TechCrunch — 2025 — https://techcrunch.com/2025/04/10/openai-updates-chatgpt-to-reference-your-other-chats/
44. Introducing deep research — OpenAI — 2025 — https://openai.com/index/introducing-deep-research/
45. Try Deep Research and our new experimental model in Gemini — Google — 2024 — https://blog.google/products/gemini/google-gemini-deep-research/
46. How we built our multi-agent research system — Anthropic — 2025 — https://www.anthropic.com/engineering/multi-agent-research-system
47. Introducing ChatGPT agent — OpenAI — 2025 — https://openai.com/index/introducing-chatgpt-agent/
48. LLM inference price trends — Epoch AI — 2025 — https://epoch.ai/data-insights/llm-inference-price-trends
49. Disrupting malicious uses of AI: Peer Review (case study) / February 2025 update — OpenAI — 2025 — https://openai.com/index/disrupting-malicious-uses-of-ai-peer-review ; https://cdn.openai.com/threat-intelligence-reports/disrupting-malicious-uses-of-our-models-february-2025-update.pdf
50. Disrupting malicious uses of AI: October 2025 — OpenAI — 2025 — https://cdn.openai.com/threat-intelligence-reports/7d662b68-952f-4dfd-a2f2-fe55b041cc4a/disrupting-malicious-uses-of-ai-october-2025.pdf
51. Foreign adversaries are using multiple AI tools to power hacks: OpenAI — Axios — 2025 — https://www.axios.com/2025/10/07/openai-threat-report-china-russia-ai-models
52. Detecting and countering misuse of AI: August 2025 — Anthropic — 2025 — https://www.anthropic.com/news/detecting-countering-misuse-aug-2025
53. Disrupting the first reported AI-orchestrated cyber espionage campaign — Anthropic — 2025 — https://assets.anthropic.com/m/ec212e6566a0d47/original/Disrupting-the-first-reported-AI-orchestrated-cyber-espionage-campaign.pdf
54. Anthropic claims of Claude AI automated cyberattacks met with doubt — BleepingComputer — 2025 — https://www.bleepingcomputer.com/news/security/anthropic-claims-of-claude-ai-automated-cyberattacks-met-with-doubt/amp/
55. Chinese spies told Claude to break into about 30 critical orgs. Some attacks succeeded — The Register — 2025 — https://www.theregister.com/2025/11/13/chinese_spies_claude_attacks/
56. Countering misuse of AI: September 2026 — Anthropic — 2026 — https://www.anthropic.com/threat-intelligence-report-september-2026 (PDF: https://assets.claude.com/e50be2e51e7695dc4b1366a37a245a597377d3b5.pdf)
57. Anthropic CEO Warns CCP Could Use Powerful AI to Expand Repression — The Epoch Times — 2026 — https://www.theepochtimes.com/tech/anthropic-ceo-warns-ccp-could-use-powerful-ai-to-expand-repression-6136084
58. Anthropic's September threat report: missile guidance, hotel WiFi spying and a Xiaomi data run — Traictory — 2026 — https://traictory.com/news/2026-09-13-anthropic-threat-report-weapons-surveillance
59. Adversarial Misuse of Generative AI — Google Threat Intelligence Group — 2025 — https://cloud.google.com/blog/topics/threat-intelligence/adversarial-misuse-generative-ai
60. GTIG report: AI cyber attacks (Feb 2026) — Google — 2026 — https://blog.google/innovation-and-ai/infrastructure-and-cloud/google-cloud/gtig-report-ai-cyber-attacks-feb-2026/
61. OpenAI o3 and o4-mini System Card — OpenAI — 2025 — https://cdn.openai.com/pdf/2221c875-02dc-4789-800b-e7758f3722c1/o3-and-o4-mini-system-card.pdf
62. We compared eight AI search engines. They're all bad at citing news — Columbia Journalism Review / Tow Center — 2025 — https://www.cjr.org/tow_center/we-compared-eight-ai-search-engines-theyre-all-bad-at-citing-news.php
63. τ-bench: A Benchmark for Tool-Agent-User Interaction in Real-World Domains — Yao et al., ICLR 2025 — 2024 — https://arxiv.org/abs/2406.12045
64. Strengthening AI agent hijacking evaluations — NIST CAISI — 2025 — https://www.nist.gov/node/1872381
65. Insights on AI agent security from a large-scale red-teaming competition — NIST CAISI — 2026 — https://www.nist.gov/blogs/caisi-research-blog/insights-ai-agent-security-large-scale-red-teaming-competition
66. Privacy Practices of Browser Agents — Ukani, Haddadi, Shamsabadi, Snyder — 2025 — https://arxiv.org/abs/2512.07725v1
67. AgentWatch (white paper) — UC Berkeley CLTC — 2026 — https://cltc.berkeley.edu/wp-content/uploads/2026/06/AgentWatch.pdf
68. The false positive paradox explains why you misjudge risk — Scientific American — n.d. — https://www.scientificamerican.com/article/the-false-positive-paradox-explains-why-you-misjudge-risk/
69. An Explainer on the Base Rate Fallacy and PNR — epicenter.works — n.d. — https://epicenter.works/en/content/an-explainer-on-the-base-rate-fallacy-and-pnr
70. Prohibited AI practices under the AI Act — artificialintelligenceact.eu — 2025 — https://artificialintelligenceact.eu/prohibited-ai-practices-under-the-ai-act/
71. ICO tech futures: agentic AI — data protection and privacy risks — UK Information Commissioner's Office — 2025/26 — https://ico.org.uk/about-the-ico/research-reports-impact-and-evaluation/research-and-reports/technology-and-innovation/tech-horizons-and-ico-tech-futures/ico-tech-futures-agentic-ai/data-protection-and-privacy-risks/
72. No action taken against PimEyes: noyb lawsuit against Hamburg DPA — noyb — 2025 — https://noyb.eu/node/1627
