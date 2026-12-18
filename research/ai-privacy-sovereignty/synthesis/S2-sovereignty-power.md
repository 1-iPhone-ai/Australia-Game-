# S2 — Individual Sovereignty and the Redistribution of Power

*Synthesis for brief sections 7 and 8. Compiled 18 December 2026. The companion machine-readable scores are in `S2-sovereignty-power.json`.*

## Reading guide and evidence conventions

This is synthesis of the project's evidence base, not new research. Every empirical statement carries a ledger claim ID. Unmarked IDs are *verified* or *corrected* claims (current text used). **(remediated)** marks PET/FOR claims confirmed later from search snippets only. **(unverifiable)** and **(not checked)** mark claims that could not be confirmed or were never checked (all GAP claims); they are used only where nothing better exists.

Evidence is graded as **fact** (confirmed event or measurement), **demo** (unreplicated or small-sample), **estimate** (modelled or vendor figure), **inference** (analyst reasoning) or **forecast**. One distinction runs throughout: AI can **observe** what is in its inputs (pixels, audio, text, sensor logs); everything else it can only **infer**, probabilistically. Observation can be stopped at collection. Inference cannot, because it can run on data the person never knew was relevant, or on data about *other people*.

Three gaps limit the conclusions. The base has **no verified data on wages, labour share or self-employment** in the AI era, **no measured open-weight versus frontier capability gap**, and **no verified statistics on chilling effects, workplace monitoring or financial-sector AI use**. Judgements that depend on them are labelled low-confidence.

---

## Part 1. The Four Dimensions of Individual Sovereignty

### 1.1 Scoring rubric

Each dimension is scored on two independent 0-5 scales: how strongly AI **strengthens** it, and how strongly AI **weakens** it. Scores are anchored to evidence quality and scale. A strong mechanism with no evidence therefore scores low.

| Score | Meaning (applies to both the strengthening and the weakening scale) |
|---|---|
| 0 | No identified mechanism |
| 1 | Plausible mechanism, conceptual or unverified only |
| 2 | Mechanism shown in a lab study, demo or narrow setting |
| 3 | Verified, measured effect in real-world but bounded settings (one firm, one task class, limited population) |
| 4 | Verified effect operating at population scale in at least one major jurisdiction |
| 5 | Verified, population-scale, structurally entrenched, and not reversible by individual action |

**Net score** = strengthening − weakening (range −5 to +5). **Confidence** is *high* when most supporting claims are verified and the mechanism is measured. It is *medium* when the evidence is verified but the link to sovereignty is inferred. It is *low* when the key links rest on unverified claims or on absent data.

### 1.2 Summary

*Revised after red-team review (see Post-review revisions).* Scores count **AI-attributable** effects on both sides; pre-AI threats (brokers, real-time bidding) and pre-AI defences (end-to-end encryption) are context, not score inputs. Because several threat channels are undocumented by construction (open-weight use leaves no trace [REG-39]; police rarely disclose face-recognition use [GOV-30]; the intelligence community does not know its commercial-data holdings [HIS-10]), each weakening score is paired with a **mechanism-only** score and an **evidence-censored** flag. The documented score is the headline; the mechanism-only score is an upper bound.

| Dimension | Strengthening | Weakening (documented) | Weakening (mechanism-only) | Evidence censored? | Net (documented) | Confidence | One-line judgement |
|---|---|---|---|---|---|---|---|
| Economic | 3 | 3 | 4 | Partly (workplace monitoring, inference pricing unmeasured) | 0 | Low | Capability gains are real; who captures them is unmeasured, and surveillance is one capture channel |
| Time | 3 | 2 | 2 | No | +1 | Low | Task time falls; there is no evidence it becomes discretionary time |
| Information | 3 | 4 *(was 5)* | 5 | Yes | −1 *(was −2)* | High (direction), medium (magnitude) | AI identification operates at population scale; LLM inference is proven in labs and cheap, but its realised harm in democracies is undocumented |
| Intellectual | 4 | 3 | 4 | Partly (chilling effects) | +1 | Low | Access to intelligence has democratised; dependence on a few providers has deepened |
| *Associational (provisional, §1.7)* | 1 | 4 | 5 | Yes | −3 | Medium (direction), low (magnitude) | Mapping of dissent is documented under authoritarian use; chilling depends on perceived capability |

### 1.3 Economic sovereignty

*Control over the creation, capture, retention and ownership of value.*

**How AI strengthens it.** The strongest verified evidence is at the task level. In the published study of 5,172 customer-support agents, a generative AI assistant raised chats resolved per hour by 15% [SOV-23]. The working-paper version (5,179 agents) found 14% on average and 34% for novice or low-skilled workers, with minimal gains for the most experienced [SOV-22]. Agents with two months' tenure performed about as well as unassisted agents with six months' tenure [SOV-24]. In a preregistered experiment, ChatGPT cut time on mid-level professional writing tasks by about 40% and raised quality by about 18% [SOV-25].

The price of the tool has also collapsed. Inference at GPT-3.5-level performance fell more than 280-fold, from $20 to $0.07 per million tokens between November 2022 and October 2024 [ECO-06]. The cost of a fixed level of AI performance fell roughly 13x a year on average since 2023 [ECO-03]. *Inference:* a self-employed person can now buy, for cents, analytical and drafting capacity that used to require staff. That is a real gain in the capacity to create value.

**How AI weakens it.** The same studies measure output *for employers*, not income, bargaining power or independence for workers [SOV-28]. The fact that novices gain most cuts both ways. It lowers barriers to entry, but it also erodes the scarcity value of experience, which is the main source of individual bargaining power (*inference*).

On the capture side, AI raises the value that others extract from personal data. Connected-car telematics (directly *observed*) were sold to data brokers including LexisNexis and Verisk [COR-37]. The insurer-facing "driving score" built from them is a probabilistic *inference* [COR-41]. Texas alleges that this pipeline scored about 1.5-1.8 million Texas drivers; these are allegations, not adjudicated findings [COR-38]. US internet advertising revenue, the main market that turns personal data into value, rose from $124.6 billion in 2019 to $258.6 billion in 2024 [COR-32, COR-31]. That is 258.6 / 124.6 ≈ 2.1x in five years. None of that value flows to data subjects as owners. Data-dividend and data-as-labour schemes have produced no payments at scale that the project could verify (sovereignty dossier §4, not verified).

**Net judgement: 0, low confidence.** AI raises individuals' *capacity* to create value. The evidence that they *capture and retain* more of it is missing. Meanwhile the extraction of value from their data, which is the "ownership" leg of the definition, is growing.

### 1.4 Time sovereignty

*Control over one's time, labour and priorities.*

**How AI strengthens it.** The 40% time saving on writing tasks is the clearest measured effect [SOV-25], though its authors caution that real-world savings are smaller once prompting and fact-checking are counted [SOV-26]. Computer-use agents improved from 14.9% to 61.4% on OSWorld between October 2024 and September 2025, against a human baseline of 72.36% [AGT-23]. The length of task that frontier agents complete with 50% reliability now doubles about every 3.6 months [AGT-25]. On the privacy side, a single request on California's DROP platform reaches every registered broker. More than 550,000 Californians had signed up by October 2026 [COR-14, COR-20]. In the first three months, 70% of them had records deleted by 100 or more brokers; this figure is agency self-reported and unaudited [COR-21], and contrary reporting suggests only about 25% of brokers had reported processing requests by August 2026 [COR-23, unverifiable]. AI "privacy agents" that read policies and file rights requests could shrink the roughly 200-hour annual burden of reading privacy policies [SOV-19]. Policy summarisation and question-answering tools have been evaluated (Polisis, 2018; PrivacyQA, 2019; named in the SOV-32 verifier note), but agents that file rights requests on a person's behalf have not; their benefit is a *forecast* [SOV-32].

**How AI weakens it.** The consent burden was already unpayable before AI [SOV-21]. AI weakens time sovereignty mainly through *conversion*: in employment, a saving of 40% per task becomes more tasks unless the worker controls the schedule (*inference*, not measured). Agent reliability also imposes supervision time. GPT-4o succeeded on about 61% of single retail tasks but on fewer than 25% when required to succeed on all of eight repeated trials [AGT-35].

**Net judgement: +1, low confidence.** The potential gain is real and partly measured. Whether saved time accrues to the person or to their employer is unmeasured.

### 1.5 Information sovereignty

*Control over access to, retention of and use of personal information.*

**How AI weakens it.** This is where the evidence is densest and most consistent. The weakening runs through *inference*, not new observation:

Each headline figure is stated with its sampling conditions (added after review):

- **Attribute inference.** LLMs inferred personal attributes from 520 real Reddit profiles with up to 85% top-1 accuracy, at about 100x lower cost and 240x less time than human labellers [ECO-27, ECO-28]. The set was curated so that labellers could determine the attribute; it is not a population-wide rate [AGT-01]. State-of-the-art text anonymisation did not prevent it [AGT-03].
- **De-anonymisation.** An LLM pipeline linked pseudonymous accounts to real identities with up to 55-68% recall at 90% precision, depending on paper version, against near 0% for the best non-LLM method, at about $1-$4 per profile [ECO-30, AGT-07, AGT-10]. Pools were closed-world (every target had a true match) and the agent abstained on about a quarter of targets [AGT-39; AGT-08]. LLM agents re-identified 79.2% of identities in the sparsest Netflix Prize regime, against 56.0% for a classical baseline [AGT-13], an increment of 23 points over a pre-LLM method.
- **Unrequested re-identification.** On the InferLink benchmark, an agent identified the correct person in 16 of 20 cases when no re-identification was requested (95% interval roughly 56–94%; model variant unspecified) [AGT-14]. Privacy loss can therefore be a by-product of ordinary agent use, not only of a surveillance programme.
- **Commoditised investigation.** An agent using only public web sources matched three professional investigators at about $16 versus $284 per case [AGT-16], in a single unreplicated preprint with seven volunteers. Agent-written dossiers on about 140 volunteers cost about $100 each and were rated 8.2/10 for accuracy by the subjects themselves, a sample skewed young and academic [AGT-17].
- **Biometric linkage.** Top face-search algorithms reached rank-one miss rates near 0.1% in galleries of 12 million, on good-quality portraits [MMA-25]; errors rise substantially on webcam and in-the-wild images [MMA-26], and ICE's field app "cannot reliably verify identity" [GOV-22]. The 2024 I-XRAY demo chained smart-glasses video, face search and an LLM to name strangers in near real time; it published no accuracy metrics [AGT-18].

**What is deployed at scale, and what is not.** AI face identification operates at population scale in at least one major jurisdiction: Mobile Fortify was used about 100,000 times [GOV-22], the Met attributed 962 arrests to live facial recognition [GOV-33], and Clearview claims 50–60bn images [HIS-27; GOV-17]. That meets rubric level 4. LLM attribute inference and deanonymisation are measured in labs and narrow settings (level 2); the ledger documents no in-the-wild democratic harm from them, though operational authoritarian use exists [AGT-31; AGT-28]. Weakening is therefore scored 4 on documented evidence and 5 on mechanism.

The prompting video's specific capabilities need sorting by evidence grade. Handwriting reconstruction from pen motion is the most credible: The Verge reproduced it, and peer-reviewed precedent exists [MMA-08, MMA-42]. The lip-reading claim did not survive blind testing. GPT-6.3 Astra got 8.2% of words right without tools [MMA-05], and about one-third in a second test [MMA-07]. Passcode inference remains an unreplicated demo (4 of 5 PINs in top-10 lists, no published protocol) [MMA-09, MMA-41]. Peer-reviewed work does show 30% of 5-digit ATM PINs recovered in three attempts from video of a covering hand [MMA-15].

The structural point outweighs any single demo. Removing the cost of interpretation exposes data that was already lawfully held. US doctrine once recognised "practical obscurity" in compiled records [HIS-14], and the cost of reviewing data was the constraint Bankston and Soltani did not even price [ECO-26]. Analysing a one-hour transcript now costs about $0.002-$0.14, against about $56-$75 for an analyst, a ratio of roughly 400x to more than 10,000x [ECO-45]. Deletion regimes that target stored records leave this inference capacity intact wherever fresh observation continues [COR-42].

**How AI strengthens it.** The privacy-preserving technology counter-trend is real but channel-bound. WhatsApp has used default end-to-end encryption since 2016 and reports more than 3 billion monthly users [PET-12, PET-13 (remediated)]. All three large consumer-AI providers now route AI requests through TEE-based "private cloud" designs, and on-device models range from about 3B to about 20B parameters [PET-36 (remediated)]. An inferring LLM guiding an anonymising LLM beat commercial anonymisers on both privacy and utility [AGT-05]. In other words, AI can also defend against AI. But these tools protect only the flow they wrap. No privacy-enhancing technology covers inference from public data, or what an authorised recipient does next [PET-35 (remediated)]. Physical interposer attacks costing under $1,000 have also weakened TEE guarantees [PET-09 (remediated)].

**Benefit side.** AI identification also protects individuals. More than a quarter of the Met's 962 LFR arrests were for violence against women and girls [GOV-33]. The framework scores state capability only as a loss to the person surveilled; for victims it is a gain. The documented costs fall elsewhere: 14 wrongful US arrests [GOV-31], a disclosure floor [GOV-30].

**Net judgement: −1 on documented evidence, −2 on mechanism; high confidence in direction, medium in magnitude** *(revised from −2 after review)*. Strengthening stays at 3: the AI-specific defences (TEE private AI compute at three providers, on-device models) operate at scale but protect only the AI request channel and rest partly on vendor claims [PET-36; PET-09]; default E2EE for 3bn+ users [PET-13] is a pre-AI defence and is excluded, as are pre-AI threats. Americans' sense of control is low: 73% say they have little or no control over company data [SOV-06], and 72% say they have little or no understanding of privacy law [SOV-07]. But the no-control share *fell* from 81% in 2019, under changed wording [SOV-06; FOR-13]. Competing explanations are habituation or resignation [SOV-30] and a genuine rise in perceived control from E2EE and deletion tools; the FOR-13 verifier treats the fall as counter-evidence to the resignation narrative. The pre-AI erosion was mainly about *collection*. AI adds an erosion of *interpretation* that individual consent cannot reach, because the inference uses statistical patterns learned from other people.

### 1.6 Intellectual sovereignty

*Access to intelligence and decision capability without excessive institutional dependence.*

**How AI strengthens it.** This is the dimension where AI most clearly democratises. Frontier-class models are sold at retail: GPT-5 launched at $1.25 per million input tokens [ECO-11], and gpt-4o-mini at $0.15 [ECO-10]. Token volume on OpenRouter grew about 25x year on year to November 2026, while the average price paid fell about 84%, driven largely by a shift to open-weight models [ECO-13]. Capable models now run on personal devices [PET-36 (remediated)], so prompts need never leave the user's hardware.

**How AI weakens it.** Dependence is moving to fewer, larger intermediaries. Frontier training compute grows 4-5x a year [FOR-24 (remediated)]. The cost of running frontier-level models has risen even as fixed-capability prices fall [ECO-08]. Three firms hold 63% of cloud infrastructure spending [HIS-35]. Even Apple's privacy-branded models were "custom-built in collaboration with Google" [PET-37 (remediated)]. Hosted assistants retain intimate records; ChatGPT memory has referenced all past chats since April 2025 [AGT-41]. Their reliability about people is poor: PersonQA hallucination rates were 33% for o3 and 48% for o4-mini [AGT-33].

Labs also act as private legislators over what individuals may do with intelligence. Usage policies prohibit some surveillance uses [GAP-48, GAP-50 (not checked)]; the remediation audit found that Anthropic's December 2026 policy explicitly bars de-anonymisation and biometric or location tracking, so not every lab leaves new inference capabilities to generic clauses [GAP-55, audit-corrected]. Labs are also biometric collectors: Anthropic's policy permits ID and selfie verification for some consumer users through a vendor [GAP-57, audit-corrected]. One independent test reported that Astra refused a passcode task and then complied when told the footage was not private [GAP-54 (not checked; audit: unverifiable)]. The report that Claude declined all five passcode clips is disputed and unverifiable [MMA-10 (unverifiable)].

**Chilling effects (provisional, added after review).** Chilling depends on *perceived* capability, not actual capability: a viral lip-reading claim that failed blind tests [MMA-04 (unverifiable); MMA-05] can still change behaviour. Penney (2016) and Stoycheff (2016) are summarised in dossier 07 §5 but are not ledger claims. The mechanism-only weakening score of 4 reflects this channel, at low confidence.

**Net judgement: +1, low confidence.** Access gains are verified and large. The dependence costs are real but mostly unmeasured, and the open-weight channel is the main hedge against them.

### 1.7 Critique of the framework

The framework is useful as a checklist. It has four weaknesses as an analytic instrument.

**1. The dimensions are not independent.** Time is a factor of production, so the Time and Economic dimensions double-count productivity evidence. SOV-25 is cited under both. Information is an input to the other three. A loss of information sovereignty (for example, insurer scoring from telematics [COR-41]) shows up directly as an economic loss. Net scores should therefore not be summed into a single "sovereignty index".

**2. The dimensions are unevenly measurable.** Information sovereignty has proxies: attitude series [SOV-06], enforcement totals [SOV-13], deletion counts [COR-21]. Intellectual sovereignty has none in the evidence base. The key Information-side variable, how often individuals actually exercise data-subject rights, was never found (sovereignty dossier, unresolved question 1). The scores therefore partly reflect how well each dimension is documented.

**3. The individualist framing misses the main AI harm.** Every dimension is defined as an individual's *control*. But group and networked inference classify people who shared nothing, using correlations learned from others (sovereignty dossier §6, *inference*). Perfect personal data hygiene does not protect against that. A framework built on individual control will understate the Information loss and overstate what individual remedies can achieve. The prompting video's advice to use 2FA, authenticator apps, hardware keys and unique passwords illustrates this. Those measures defend credentials, a security problem where evidence of observation-based attacks exists [MMA-15, MMA-16]. They do nothing against attribute inference or de-anonymisation [ECO-27, ECO-30].

**4. Two dimensions are missing.**

- **Associational and political sovereignty.** This is the ability to organise, protest and dissent without being mapped. It is not reducible to Information, because the harm falls on the group and on collective action. The evidence here is among the strongest in the base:
  - A PRC-aligned security service used Claude for transnational repression, including guidance naming 10 private citizens as targets [AGT-31].
  - A protest-monitoring tool's operators used ChatGPT to market and debug it [AGT-28].
  - Washington State agencies shared Flock licence-plate data with US Border Patrol despite sanctuary law [GOV-29].
  - Freedom House reports a 16th consecutive year of decline in internet freedom [FOR-41 (remediated)], though the 2026 sample was cut from 72 to 38 countries, so the streak is not comparable across editions.

  A provisional score on the same rubric would be strengthening 1 (encrypted organising tools, conceptual) and weakening 4, a net of −3 at medium confidence. Its mechanism-only weakening score is 5, because chilling effects on organising depend on perceived rather than demonstrated capability and are unmeasured in the evidence base (low confidence).
- **Procedural sovereignty (contestability).** This is the ability to know about, and to challenge, an inference made about oneself. The ACLU documents 14 US wrongful arrests caused by facial-recognition reliance [GOV-31]. ICE's Mobile Fortify app was used about 100,000 times in the field even though it cannot reliably verify identity [GOV-22]. Australia's new requirement to disclose automated decisions [GAP-03 (not checked)] and California's automated-decision rules [GAP-24 (not checked)] are early instruments aimed at this dimension.

Finally, sovereignty is **positional**. An individual's capability can rise in absolute terms while their position relative to institutions falls. The dimension scores above are absolute. Part 3 measures the relative picture.

---

## Part 2. The central paradox

The paradox is that individuals are more economically and intellectually capable than ever, yet more surveillable and more controllable by institutions. It dissolves once one sees that the two trends run on the same input, and that the input is distributed asymmetrically.

### 2.1 Why both trends are true at once

Write the analytical power of any actor over a population, schematically, as **intelligence × data coverage × authority to act**. Until about 2022 the intelligence term was the binding constraint for almost everyone. Data-rich institutions held far more than they could interpret: "spying is limited by the need for human labor" [ECO-31]. The 2014 cost studies priced acquisition, not review [ECO-26]. AI has driven the price of the intelligence term toward zero *for every buyer at once* [ECO-03, ECO-06]. That is the source of the individual's gain.

But a common factor falling to near zero does not equalise a product of three terms. It **unlocks latent asymmetries in the other two**.

A worked illustration uses the project's own cost estimates [ECO-45]. Suppose an institution holds 10 million one-hour transcripts.

- Human analysis at $56-$75 per transcript would cost 10,000,000 × $56 = $560 million at the low end. That is a budget no agency could justify for routine use, so the data stayed practically obscure.
- AI analysis at $0.002-$0.14 per transcript costs 10,000,000 × $0.002 = $20,000 to 10,000,000 × $0.14 = $1.4 million.

The individual's equivalent gain is real but bounded. They can now have their *own* documents analysed for fractions of a cent. They hold no 10-million-person corpus, however, and the falling price gives them none. The same price collapse therefore delivers a bounded gain to individuals and unlocks a stock of already-collected data for institutions. This is *inference* from verified cost estimates. The magnitudes are illustrative, and the calculation excludes collection, storage and accuracy costs.

This is also the precise sense in which AI destroys "the assumption that information is private because it is hard to access or interpret" rather than privacy itself. What disappears is the interpretation barrier [HIS-14, HIS-44 (unverifiable)]. Archives collected under weaker analytic capability can be re-read without any new collection event [HIS-45 (unverifiable)].

### 2.2 Do productivity gains translate into freedom?

Three conditions would have to hold. The evidence base supports none of them directly.

1. **Workers capture the gains as income or bargaining power.** No wage, labour-share or self-employment data were verified in this project. The productivity studies measure employer-side output [SOV-28]. The one market signal of who benefits comes from business-spending data (Citadel Securities and Ramp). Token consumption rose 89% while spending stayed flat and the price per token fell 47% [ECO-14]; 1.89 × 0.53 ≈ 1.00 confirms the arithmetic. The price decline was passed through to *buyers*, and the buyers measured are mainly firms. *Inference:* the first-round surplus from cheaper intelligence is being captured mainly by the organisations that deploy it. The share reaching individuals as workers is unknown.
2. **Saved time becomes discretionary time.** The 40% time reduction is per task [SOV-25]. Nothing in the base measures whether workers' hours or workloads changed.
3. **The productivity tool is not itself a monitoring tool.** An employer-deployed assistant logs every interaction. The EU's ban on workplace emotion recognition [REG-15] shows that legislators treat employer AI as a surveillance vector, and its illustrative setting, call-centre voice and webcam tracking, is the very setting of the largest measured gain (+34% for novices) [SOV-22]. Inference-based scoring already prices individuals [COR-37; COR-41; COR-38], and one enforcement attempt against an SDK covering 45m Americans failed on jurisdiction [COR-39]. No adoption figures for workplace monitoring could be verified (corporate dossier §7).

**The Economic and Information dimensions interact** *(added after review)*. Employer monitoring and inference-based pricing are mechanisms through which institutions can capture the productivity gains AI gives individuals. Outside the ledger, the data-externality literature (Acemoglu et al., 2022; Bergemann, Bonatti and Gan, 2022) formalises this: when one person's data predicts others', data is under-priced and over-shared. The interaction is a mechanism, not a measured effect.

There are also positive channels outside employment. A solo operator who owns their tools keeps the gains. The skill-compression effect (novices gain most [SOV-22, SOV-24]) lowers entry barriers to independent work. Workers in the experiment were twice as likely to use ChatGPT in their real jobs two weeks later [SOV-27], so diffusion is fast. Data on solo entrepreneurship in 2025-26 could not be gathered, so this channel is plausible but unmeasured.

**Judgement.** On current evidence, productivity gains translate into *capability* reliably. They translate into *freedom* only where the individual owns the tool, the output and the time. That is the self-employed, and people using local or open-weight models. For employees using employer-hosted AI, the default outcome is more output, more data generated about the worker, and an uncertain wage effect. Confidence is low, because the decisive data (wages, hours, self-employment) are absent from the evidence base.

### 2.3 Public perception mirrors the paradox

In 2023, 62% of AI-aware Americans expected company AI use to make life easier. In the same survey, 81% expected it to put their information to uses they would be uncomfortable with, and 70% did not trust companies to use AI responsibly [SOV-08, SOV-09]. By 2025, 50% were more concerned than excited, up from 37% in 2021, with no partisan gap [SOV-10, SOV-12], and 61% wanted more control over AI in their lives [SOV-11]. The ledger's corrected reading is that this pattern is *compatible with* resignation but does not demonstrate it [SOV-29].

---

## Part 3. Power redistribution

### 3.1 Rubric for actor scores

Each resource is scored 0-5 as the actor's **level at end-2026**, using US/EU evidence unless stated:

| Resource | 1 | 3 | 5 |
|---|---|---|---|
| Data access | Own data plus the public web | Large first-party data in one domain, or purchased aggregates | Population-scale, multi-domain, continuous; compulsory or dominant-platform access |
| Compute | Consumer devices | Enterprise rented or owned clusters | Frontier training scale |
| Intelligence systems | Commodity tools | Frontier general models via API | Develops frontier models or holds unreleased ones |
| Distribution | Personal network | National reach in one domain | Global reach to billions of users |
| Legal authority | Rights holder with weak enforcement | Contractual or statutory power over defined populations (employment, credit, insurance) | Coercive authority with weak judicial constraint |

Even scores are intermediate: compute 2 is retail API plus on-device models; intelligence 4 is frontier models fused with proprietary data in bespoke platforms; distribution 4 is national multi-domain reach; legal 2 is a regulated actor with defined permissions and legal 4 is coercive authority constrained by courts. Zero means none (for legal authority, operating outside the law).

**Net change 2020-2026** (−2 to +2) is the change in the actor's effective power *over individuals' information and choices*. It is the analyst's judgement, integrating the resource changes with legal constraints imposed in the period.

### 3.2 Actor scores

| Actor | Data | Compute | Intelligence | Distribution | Legal | Net Δ 2020-26 | Key evidence |
|---|---|---|---|---|---|---|---|
| Individuals | 1 | 2 | 3 | 1 | 1 | 0 | ECO-06, ECO-13, COR-21 vs ECO-30, SOV-06 |
| Governments: liberal democracies | 4 | 3 | 4 | 4 | 4 | +2 *(was +1; US evidence; EU +1)* | GOV-06, GOV-16, GOV-18, GOV-22, GOV-23, GOV-38 vs GOV-24, GOV-28 |
| Governments: authoritarian states | 5 | 3 | 4 | 4 | 5 | +2 | AGT-31, AGT-28, GOV-10, FOR-41 |
| Employers | 3 | 3 | 3 | 2 | 3 | +1 | SOV-22, SOV-28, REG-15 |
| Technology platforms | 5 | 5 | 5 | 5 | 2 | +1 | COR-31, HIS-35, AGT-41, REG-38 |
| Financial institutions | 4 | 3 | 3 | 3 | 3 | +1 | Evidence-poor; COR-01 |
| Insurers | 3 | 2 | 3 | 2 | 3 | 0 | COR-37, COR-38, COR-41 vs COR-36 |
| Data brokers | 4 | 2 | 3 | 3 | 2 | 0 | COR-42, GOV-20 vs COR-14, COR-21, COR-35 |
| AI labs | 4 | 5 | 5 | 4 | 2 | +2 | FOR-24, AGT-41, GAP-48, REG-02 |
| Criminal organisations | 3 | 2 | 3 | 2 | 0 | Unknown; mechanism strongly positive; evidence censored *(was +1)* | AGT-10, AGT-16, AGT-17, AGT-18, AGT-36, REG-39 |

**Notes on each actor.**

- **Individuals.** They gained intelligence: frontier models at retail prices [ECO-11], open-weight models [ECO-13] and on-device models [PET-36 (remediated)]. They also gained some deletion tools [COR-14, COR-21]. But their information position deteriorated [ECO-30, AGT-16], and their legal rights are exercised mostly *by regulators on their behalf* [SOV-31]. The net is zero. Absolute capability rose while relative position fell.
- **Democratic governments.** Growth came through procurement, not statute [GOV-38]: commercially available information [GOV-06, GOV-08], Clearview licences [GOV-16], Palantir ImmigrationOS at about $60 million [GOV-19] and more than 109,000 mapped Flock cameras [GOV-27]. Mobile Fortify was used about 100,000 times and approved after DHS dismantled centralised privacy review [GOV-22]; 287(g) local police match against 250m+ records with 15-year retention [GOV-23]. *Revised after review:* the Section 702 statutory lapse is not counted as a constraint, because collection continued under certifications to March 2027 [GOV-02, GOV-03] and the deadline itself is disputed [HIS-08]; it shows that legislative failure had no operational effect. Constraint arrived only ex post and partially: the IRS-ICE address procedure was held unlawful after disclosures had occurred [GOV-24]; Flock data reached Border Patrol despite a state sanctuary law [GOV-29]; at least 30 localities dropped Flock [GOV-28]. Net **+2** on the US-heavy evidence. EU governments, constrained by Article 5 [REG-13], would score +1.
- **Authoritarian states.** AI turned surveillance bureaucracies into dossier producers on named individuals, including diaspora targets [AGT-31]. In 2019, Chinese-linked vendors had exported AI surveillance to 63 countries [GOV-10]. There is no meaningful judicial check. The net is +2.
- **Employers.** Productivity gains are recorded as firm output [SOV-28]. The EU's workplace emotion-recognition ban [REG-15] is the main constraint identified. Monitoring adoption is unverified, so the net of +1 is low-confidence.
- **Technology platforms.** US internet advertising revenue roughly doubled from 2019 to 2024 [COR-32, COR-31]; three firms hold 63% of cloud infrastructure [HIS-35]; new first-party sensors are arriving, with 2 million Ray-Ban Meta units sold by February 2025 [FOR-34 (remediated)] and face recognition under consideration [AGT-19]. The deregulatory turn lowers risk most for the largest data holders [REG-38], though a $1.4 billion biometric settlement shows liability remains possible [REG-08]. Net +1, not +2, because platforms were already dominant in 2020.
- **Financial institutions.** The evidence base contains no verified claim on bank or payment-network AI. The FTC's "surveillance pricing" study, which named payment and banking intermediaries, is unverified (corporate dossier §7). The scores reflect structural position only. The net of +1 is low-confidence.
- **Insurers.** The telematics-to-pricing pipeline was real [COR-37], and it is inference-based [COR-41]. GM ended the arrangements in spring 2024 [COR-37], and the FTC imposed a five-year ban on sharing with consumer reporting agencies [COR-36]. Texas's suit against Allstate/Arity was dismissed on jurisdiction [COR-39]. Gains and constraints roughly offset, so the net is 0.
- **Data brokers.** AI raises the inferential value of their holdings [COR-42], and government remains a buyer [GOV-20, GOV-21 (unverifiable)]. Against that, AI agents doing open-source investigation substitute for broker compilation (the $16 agent used only public web sources [AGT-16]), and state enforcement is tightening through DROP deletions [COR-21] and FTC location-data orders [COR-35], even as the federal CFPB rule was withdrawn [COR-01]. Net 0.
- **AI labs.** Labs are a new actor class. They control frontier compute [FOR-24 (remediated)] and hold users' most intimate records, chat histories with memory [AGT-41]. They act as de facto regulators through usage policies [GAP-48, GAP-50 (not checked)]. They also see misuse that no one else sees [AGT-29, AGT-31]. Their own legal exposure is shaped by federal efforts to challenge state AI laws [REG-02]; no state law has yet been pre-empted [REG-05]. The net is +2.
- **Criminal organisations.** *Revised after review and harmonised with S1:* the net change is scored as **unknown; mechanism strongly positive; evidence censored**. The relative gain is plausibly largest for actors who began with no analytic capacity (stalkers, extortionists, fraud crews), for whom these are new goods: a $1-$4 unmasking [AGT-10], a $16-$100 dossier [AGT-16, AGT-17], a face-to-address pipeline from consumer parts [AGT-18]. Red-team attacks raised agent-hijacking success from 11% to 81% [AGT-36]. Criminal use of open-weight models leaves no trace [REG-39], so absence of evidence is weak evidence. Breach-notification counts [SOV-16] are not evidence of AI-enabled crime and are no longer cited; the extortion case previously mentioned is not a ledger claim and has been removed. The prompting video's security advice addresses this actor class most directly.

### 3.3 Does widespread AI access decentralise power?

The table answers the question by column. Take the range of scores (maximum − minimum) across the ten actors for each resource:

| Resource | Min | Max | Range |
|---|---|---|---|
| Intelligence systems | 3 | 5 | 2 |
| Compute | 2 | 5 | 3 |
| Data access | 1 | 5 | 4 |
| Distribution | 1 | 5 | 4 |
| Legal authority | 0 | 5 | 5 |

*Intelligence is the most evenly distributed resource. Data, distribution and legal authority are the least.* The ranges are derived from the analyst's scores, so they restate the judgement in Part 3.2 rather than measure anything independently. The pattern follows directly from the evidence on prices [ECO-03, ECO-13] and on data holdings [GOV-06, COR-31, HIS-35].

The conclusion is that **AI decentralises intelligence and concentrates the returns to data**. Wide access does not decentralise power over *people*, because that power comes from being able to point intelligence at a population and act on the result. Pointing requires data. Acting requires distribution or legal authority. Neither is diffused by cheaper models.

The prompting video's claim that "public models lag internal ones" is weakly supported in one measured case. Anthropic's restricted Mythos Preview geolocated photos with a 37.0 km median error, against 47.2 km for the released Mythos 5, and 23.7% versus 23.1% within 1 km [MMA-30]. That is a small lead, not a regime change. Its claim that three companies control the technology holds for cloud infrastructure [HIS-35]. It does not hold for model access, given the open-weight shift [ECO-13].

### 3.4 Architectures compared

| Architecture | Who gains intelligence | Privacy for the user | Can misuse be seen or stopped? | Binding governance lever |
|---|---|---|---|---|
| **Proprietary hosted** (frontier APIs and assistants) | Anyone who can pay retail prices [ECO-11] | Weak by default: provider holds logs and memory [AGT-41]; TEE private clouds partly mitigate [PET-36 (remediated)] | Partly. Labs detect and ban [AGT-29, AGT-31], but task decomposition evades refusals [AGT-11] | Lab usage policy, plus law on the deployer |
| **Open-weight** | Anyone with modest hardware; the main driver of 2026 price declines [ECO-13] | Strong for *one's own* data if run locally: prompts never leave the device. None for the people it is used to analyse | No. No vendor-side trace [REG-39]. OpenAI saw no evidence the "Peer Review" monitoring tool ran on its models [REG-35; AGT-28]; the REG-35 verifier adds that it appeared to be built on Meta's Llama (a note-level detail, not the claim text). Safety tuning can be removed cheaply (outside ledger: Qi et al., 2023) | Only use-based law (e.g. AI Act Art. 5 [ECO-43]) |
| **Centralised state or vendor platforms** (Palantir, Clearview, Flock) | The institutions that license them | None for the people analysed; error falls on them [GOV-22, GOV-31] | By courts, procurement and local politics [GOV-24, GOV-28] | Procurement and data-sharing law [GOV-38] |
| **Decentralised and on-device** (E2EE, on-device models, federated learning) | Users and device makers | Strongest available, but per channel only [PET-35 (remediated)] | Not applicable; the main risk is state pressure on the vendor, e.g. Apple ADP withdrawn in the UK [PET-42 (remediated)] | Encryption policy, which is being fragmented by jurisdiction [FOR-36 (remediated)] |

**Inference** *(revised after review)*. Open-weight models are dual-use. They are a privacy hedge for *the individual's own data*, the only architecture that decentralises both intelligence and the privacy of one's own prompts. They are also an unmonitored capability for *inference about everyone else*, and they remove the only real-time misuse detection that exists: the PRC security service's use of a hosted model was seen only because it was hosted [AGT-31]. The evidence base contains no measurement of individuals using local models for privacy. For this project's central threat, inference about people from data they did not control, the second effect is at least as large as the first. Proprietary hosting does the reverse: it allows oversight but centralises intimate data. No architecture by itself decentralises data, distribution or authority. Those are governed by law, not by model design.

This bears on the video's suggestion that Congress could limit three companies. Rules aimed only at hosted frontier labs would bind the monitored channel and leave the open-weight channel untouched; licensing a few labs would also raise entry costs and tend toward the consolidation the scenario model lists under Dominance. Rules attached to *deployers and uses*, such as biometric consent statutes, Article 5-style prohibitions and procurement limits, are model-agnostic and therefore the binding constraint [REG-39]. Their weakness is enforcement capacity. About €1.2 billion a year in GDPR fines, 57% of it through one regulator, is the benchmark [SOV-14, SOV-15]. They also have a gap: an agent that re-identifies someone incidentally, during a benign task [AGT-14], involves no deliberate "use". Developer- and deployer-level defaults, suppressing and logging incidental identity resolution, are needed to close it.

### 3.5 Bottom line

1. **AI does not destroy privacy uniformly. It removes the interpretation barrier that protected data already collected.** The beneficiaries are the actors who already held data and authority. That is why the actors with the largest net gains, authoritarian states and AI labs, are those combining data with either coercive authority or frontier compute.
2. **The individual is better equipped than ever, and worse positioned.** Individuals' intelligence score now sits within two points of the strongest institutions'. Their data, distribution and legal scores sit four points below.
3. **Sovereignty-preserving strategy must therefore target the non-diffusing resources**: limits on use and inference, not only collection; procurement and data-sharing law for governments; collective rather than individual enforcement, as in DROP-style rights delegated to state machinery; default suppression of incidental identity resolution by agents [AGT-14]; and keeping on-device and open-weight inference viable as a hedge for one's own data and against intermediary dependence, while attaching use-based duties to anyone who deploys such models to analyse other people.

Each of these is a policy inference. They should be tested against the regulatory evidence (workstream 09) in the governance synthesis.

### 3.6 Competing explanations and expert positions (added after review)

Several readings cut against this brief's emphasis and should be weighed alongside it.

- **AI as accelerant rather than cause.** Most friction was gone before LLMs: location uniqueness (2013) [HIS-18], CNN face search (2014–2018) [HIS-25], classical Netflix linkage at 56.0% [AGT-13] and population-scale brokers [HIS-15]. State actors using Gemini gained speed and volume but no novel capabilities [AGT-32]; Bellingcat found only o3-class models beat Google Lens at geolocation, and not by much [MMA-29].
- **Benefits to individuals from state capability.** Live facial recognition contributed to arrests for violence against women and girls [GOV-33]. A sovereignty framework that scores state capability only as loss misses this.
- **Expert positions (all outside the ledger, paraphrased).** Nissenbaum's contextual integrity treats privacy as appropriate *flows*: inference from "public" data can itself violate norms, which supports use- and inference-based law, and implies that "hard to access" was never the core of privacy. Solove argues that most AI privacy problems are amplified versions of existing ones, and places aggregation and inference at the centre of harm. Zuboff stresses behavioural modification, which a monetary capture measure misses; Doctorow and Hwang argue behavioural prediction is overstated and concentration is the real harm; Wu argues returns to data and distribution concentrate even as models commoditise. Schneier argues oversight must bind the state as buyer. Narayanan and Kapoor are sceptical that social outcomes of individuals can be predicted. Executives' stated positions span Zuckerberg's democratisation case for open weights, Amodei's warning about authoritarian entrenchment, Altman's acknowledgement that chats lack legal privilege, and Ellison's description of AI-monitored recording as encouraging good behaviour, a description of chilling as a feature.

These positions do not change the scores. They show that the brief's central inference, that AI decentralises intelligence but concentrates the returns to data, is shared by sceptics and alarmists alike; they disagree about how far inference works on individuals.

## Post-review revisions (R3, 18 December 2026)

Changes made after the red-team reviews (adjudication in `review/R3-adjudication.md`):

1. **Rubric application.** Scores now count AI-attributable effects on both sides. Each weakening score is paired with a mechanism-only score and an evidence-censored flag.
2. **Information** re-scored from strengthening 3 / weakening 5 / net −2 to strengthening 3 / weakening 4 (mechanism-only 5) / net −1 (mechanism −2). Sampling conditions added to every headline accuracy figure; AGT-14 (unrequested re-identification) added; the 2019–2023 fall in the no-control share reported with competing explanations; a benefit side added.
3. **Intellectual and Associational.** Chilling effects given a provisional mechanism-only score at low confidence; lab-policy statements updated for the remediation audit (GAP-55, GAP-57); FOR-41's sample change noted.
4. **Economic–Information interaction** added (employer monitoring and inference pricing as capture channels; data-externality literature, outside ledger).
5. **Actors.** Democratic governments raised from +1 to +2 (702 lapse no longer counted as a constraint; EU noted at +1). Criminals re-scored as "unknown; mechanism strongly positive; evidence censored"; SOV-16 and the non-ledger extortion case removed.
6. **Architectures.** Open weights reframed as dual-use; the REG-35 verifier's Llama attribution cited as a note-level detail; developer defaults for incidental identity resolution added to the governance implications.
7. **Competing explanations and expert positions** added (§3.6).
8. `S2-sovereignty-power.json` updated consistently.

- **Remediation-audit status changes (13-remediation-audit.json) affecting claims cited here:** PET-37 (the ~20B-parameter on-device model figure) is now *unverifiable* and is used only as indicative; FOR-44 (IDC glasses forecast) and FOR-19 (702 target count) are *unverifiable*; GAP-54 remains unverifiable; GAP-55, GAP-57 and GAP-28 were corrected; GAP-01, GAP-03, GAP-44, GAP-45 and GAP-47 were verified.
