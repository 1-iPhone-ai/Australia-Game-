# 6. The Four Dimensions of Individual Sovereignty

This chapter asks what the collapse in interpretation costs means for the individual. It scores how AI strengthens and weakens four dimensions of individual sovereignty, tests the framework itself, examines the central paradox (individuals are more capable than ever, yet more surveillable and controllable), and asks whether productivity gains become freedom. The scores were revised after the adversarial review: Information moved from −2 to −1 on documented evidence, each weakening score gained a mechanism-only companion, and a fifth, Associational dimension is proposed.

## 6.1 The framework and how it is scored

The framework defines four dimensions:

| Dimension | Definition |
|---|---|
| Economic sovereignty | Control over the creation, capture, retention and ownership of value |
| Time sovereignty | Control over one's time, labour and priorities |
| Information sovereignty | Control over access to, retention of and use of personal information |
| Intellectual sovereignty | Access to intelligence and decision capability without excessive institutional dependence |

Each dimension is scored on two independent 0–5 scales: how strongly AI **strengthens** it and how strongly AI **weakens** it. The rubric is anchored to evidence quality and scale, so a strong mechanism with no evidence scores low. A score of 1 means a plausible mechanism only; 2, a mechanism shown in a lab study, demo or narrow setting; 3, a verified effect in bounded real-world settings; 4, a verified effect at population scale in at least one major jurisdiction; and 5, a verified, population-scale effect that is entrenched and cannot be reversed by individual action. The **net score** is strengthening minus weakening. Confidence is *high* when most supporting claims are verified and the mechanism is measured, *medium* when the evidence is verified but its link to sovereignty is inferred, and *low* when key links rest on unverified claims or absent data.

Two rules were tightened in review. First, scores count only **AI-attributable** effects on both sides. Pre-AI threats such as data brokers and real-time bidding, and pre-AI defences such as default end-to-end encryption, are context, not inputs. Second, several threat channels are undocumented by construction. Open-weight use leaves no trace [REG-39], police rarely disclose face-recognition use [GOV-30], and the intelligence community does not know its commercial-data holdings [HIS-10]. Each weakening score is therefore paired with a **mechanism-only** score, reported as an upper bound. The documented score is the headline.

| Dimension | Strengthening | Weakening (documented) | Weakening (mechanism-only) | Net (documented) | Confidence |
|---|---:|---:|---:|---:|---|
| Economic | 3 | 3 | 4 | 0 | Low |
| Time | 3 | 2 | 2 | +1 | Low |
| Information | 3 | 4 | 5 | −1 | High (direction), medium (magnitude) |
| Intellectual | 4 | 3 | 4 | +1 | Low |
| *Associational (provisional)* | 1 | 4 | 5 | −3 | Medium (direction), low (magnitude) |

*Source: sovereignty and power synthesis, post-review scores. Structured judgements, not measurements.*

![Fig. 10 — The four (+1) dimensions of individual sovereignty: AI strengthening and weakening scores from 0 to 5, with mechanism-only weakening shown where evidence is censored and Associational sovereignty shown as a provisional fifth dimension. Source: sovereignty and power synthesis (post-review rubric scores); structured judgements, not measurements.](../charts/fig10_four_dimensions.png)

## 6.2 Economic sovereignty

**Strengthening.** The strongest verified evidence is at the task level. In the published study of 5,172 customer-support agents, a generative AI assistant raised chats resolved per hour by 15% [SOV-23]. The working-paper version found 14% on average and 34% for novice or low-skilled workers, with minimal gains for the most experienced [SOV-22]. Assisted agents with two months' tenure performed about as well as unassisted agents with six [SOV-24]. In a preregistered experiment, ChatGPT cut time on mid-level professional writing tasks by about 40% and raised quality by about 18% [SOV-25]. The tool has also become cheap: inference at GPT-3.5-level performance fell more than 280-fold between November 2022 and October 2024 [ECO-06]. A self-employed person can now buy, for cents, analytical and drafting capacity that once required staff (inference).

**Weakening.** These studies measure output *for employers*, not income, bargaining power or independence for workers [SOV-28]. The fact that novices gain most cuts both ways: it lowers barriers to entry, but erodes the scarcity value of experience, a main source of individual bargaining power (inference). On the capture side, AI raises the value others extract from personal data. General Motors sold drivers' geolocation and driving-behaviour data, which are directly *observed*, to brokers including LexisNexis and Verisk [COR-37]. The insurer-facing "driving score" built from them is a probabilistic *inference* [COR-41]. US internet advertising revenue, the main market that turns personal data into value, rose from USD 124.6 billion in 2019 to USD 258.6 billion in 2024 [COR-32; COR-31], about 2.1x (258.6 / 124.6). None of that flows to data subjects as owners.

**Score: 3 / 3, net 0, low confidence.** The mechanism-only weakening score is 4, because workplace monitoring and inference pricing are unmeasured. AI raises individuals' *capacity* to create value. Evidence that they *capture and retain* more of it is missing, while extraction of value from their data, the ownership leg of the definition, grows.

## 6.3 Time sovereignty

**Strengthening.** The 40% saving on writing tasks is the clearest measured effect [SOV-25], though real-world savings are smaller once prompting and fact-checking are counted [SOV-26]. Computer-use agents improved from 14.9% to 61.4% on the OSWorld benchmark between October 2024 and September 2025, against a human baseline of 72.36% [AGT-23]. On the privacy side, one request on California's DROP platform reaches every registered broker [COR-14], and more than 550,000 Californians had signed up by October 2026 [COR-20]. AI "privacy agents" could in principle shrink the roughly 200-hour annual burden of reading privacy policies [SOV-19]. Policy-summarisation tools have been evaluated, but agents that file rights requests on a person's behalf have not, so their benefit is a forecast [SOV-32].

**Weakening.** The consent burden was unpayable before AI [SOV-21]. AI weakens time sovereignty mainly through *conversion*: in employment, a 40% saving per task becomes more tasks unless the worker controls the schedule (inference, not measured). Agent unreliability also imposes supervision time. GPT-4o succeeded on about 61% of single retail tasks but on fewer than 25% when required to succeed in all of eight repeated trials [AGT-35].

**Score: 3 / 2, net +1, low confidence.** The potential gain is real and partly measured. Whether saved time accrues to the person or to the employer is unmeasured.

## 6.4 Information sovereignty

**Weakening.** This is where the evidence is densest. The weakening runs through *inference*, not new observation, and each headline figure carries its sampling conditions:

- **Attribute inference.** LLMs inferred personal attributes from 520 real Reddit profiles with up to 85% top-1 accuracy, at about 100x lower cost and 240x less time than human labellers [ECO-27; ECO-28], on a set curated so the attribute was inferable [AGT-01].
- **Deanonymisation.** An LLM pipeline linked pseudonymous accounts to real identities at up to 55–68% recall and 90% precision, depending on paper version, against near 0% for the best non-LLM method, at about USD 1–4 per profile [ECO-30; AGT-07; AGT-10]. Pools were closed-world [AGT-39].
- **Unrequested re-identification.** On one benchmark an agent identified the correct person in 16 of 20 cases where no re-identification was requested (95% interval roughly 56–94%) [AGT-14]. Privacy loss can be a by-product of ordinary agent use.
- **Commoditised investigation.** In a single small preprint, an agent matched three professional investigators at about USD 16 versus USD 284 per case [AGT-16]. Agent dossiers on about 140 volunteers cost about USD 100 each and were rated 8.2/10 for accuracy by the subjects themselves [AGT-17].
- **Biometric linkage.** Top face-search algorithms approached 0.1% miss rates in galleries of 12 million on good-quality portraits [MMA-25]. Errors rise substantially in the wild [MMA-26], and ICE's field app reportedly "cannot reliably verify" identity [GOV-22].

The rubric distinguishes what is deployed at scale from what is not. AI face identification operates at population scale in at least one major jurisdiction. ICE's Mobile Fortify app was used about 100,000 times [GOV-22], London's Metropolitan Police attributed 962 arrests to live facial recognition [GOV-33], and Clearview claims 50–60 billion images [HIS-27; GOV-17]. That meets level 4. LLM attribute inference and deanonymisation are measured in labs and narrow settings, level 2. The ledger documents no in-the-wild harm from them in a democracy, though operational authoritarian use exists [AGT-31; AGT-28]. Weakening is therefore 4 on documented evidence and 5 on mechanism.

The structural point outweighs any single study. Removing the cost of interpretation exposes data already lawfully held. Analysing a one-hour transcript now costs an estimated USD 0.002–0.14, against about USD 56–75 for an analyst [ECO-45]. Deletion regimes that target stored records leave this inference capacity intact wherever fresh observation continues [COR-42].

**Strengthening.** The AI-specific defences are real but channel-bound. All three large consumer-AI providers route requests through attested "private cloud" designs, and capable models run on personal devices [PET-36]. An inferring LLM guiding an anonymising LLM beat commercial anonymisers on both privacy and utility [AGT-05]: AI can defend against AI. But these tools protect only the flow they wrap. None covers inference from public data or what an authorised recipient does next [PET-35], and physical attacks costing under USD 1,000 have weakened the hardware guarantees [PET-09]. Default end-to-end encryption for 3 billion-plus WhatsApp users [PET-13] predates AI and is excluded, as are pre-AI threats.

**Benefit side.** AI identification also protects people. More than a quarter of the Met's 962 live-facial-recognition arrests were for violence against women and girls [GOV-33]. The framework scores state capability only as a loss to the person surveilled. The documented costs fall elsewhere, including 14 wrongful US arrests [GOV-31], a figure that is a floor because police rarely disclose face-recognition use [GOV-30].

**Score: 3 / 4, net −1 (−2 on mechanism); high confidence in direction, medium in magnitude.** Attitude data are ambiguous: the share of Americans reporting little or no control over company data *fell* from 81% in 2019 to 73% in 2023 [SOV-06], which can be read as resignation [SOV-30] or, as the ledger's verifier prefers, as not evidence of it, since the drop may reflect a question-wording change [FOR-13]. The pre-AI erosion concerned *collection*. AI adds an erosion of *interpretation* that individual consent cannot reach, because inference uses patterns learned from other people.

## 6.5 Intellectual sovereignty

**Strengthening.** This is where AI most clearly democratises. GPT-5 launched at USD 1.25 per million input tokens [ECO-11]. On OpenRouter, token volume grew about 25x in the year to November 2026 while the average price paid fell about 84%, driven largely by a shift to open-weight models [ECO-13]. Capable models now run on personal devices [PET-36], so prompts need never leave the user's hardware.

**Weakening.** Dependence is moving to fewer, larger intermediaries. Frontier training compute grows 4–5x a year [FOR-24], and the cost of running frontier-level models has risen even as fixed-capability prices fall [ECO-08]. Three firms hold 63% of cloud infrastructure spending [HIS-35]. Hosted assistants retain intimate records: ChatGPT memory has referenced all past chats since April 2025 [AGT-41]. Their reliability about people is poor, with PersonQA hallucination rates of 33% for o3 and 48% for o4-mini [AGT-33]. Labs also act as private legislators over what individuals may do with intelligence, through usage policies that differ in how explicitly they name inference capabilities such as de-anonymisation [GAP-55]. They are biometric collectors too: Anthropic's privacy policy permits ID-and-selfie verification for some consumer users through a vendor [GAP-57].

Chilling effects enter only the mechanism-only score, at low confidence. Chilling depends on *perceived* rather than actual capability, so a viral lip-reading claim that did poorly in a single informal blind test [MMA-04, unverifiable; MMA-05] can still change behaviour. The classic chilling-effect studies are summarised in the research dossiers but are not ledger claims.

**Score: 4 / 3, net +1 (mechanism-only weakening 4); low confidence.** Access gains are verified and large. Dependence costs are real but mostly unmeasured, and the open-weight channel is the main hedge against them.

## 6.6 What the framework misses

The framework is a useful checklist but a flawed instrument, for four reasons.

**The dimensions are not independent.** Time is a factor of production, so Time and Economic double-count productivity evidence; the writing-task study is cited under both [SOV-25]. Information is an input to the other three: insurer scoring from telematics [COR-41] is an Information loss that shows up as an Economic one. Net scores should not be summed into a single index.

**The dimensions are unevenly measurable.** Information has proxies such as attitude series [SOV-06], enforcement totals [SOV-13] and deletion counts [COR-21]; Intellectual has none in the evidence base. The scores partly reflect how well each dimension is documented.

**The individualist framing misses the main AI harm.** Every dimension is defined as an individual's *control*. But group and networked inference classify people who shared nothing, using correlations learned from others (inference). Perfect personal hygiene does not protect against that. The prompting video's advice on two-factor authentication, hardware keys and unique passwords defends credentials, where observation-based attacks exist [MMA-15; MMA-16]. It does nothing against attribute inference or deanonymisation [ECO-27; ECO-30].

**Two dimensions are missing.** The adversarial review proposed **Associational sovereignty**: the ability to organise, protest and dissent without being mapped. It is not reducible to Information, because the harm falls on the group and on collective action. Its evidence is among the strongest in the base. A cluster aligned with a Chinese municipal security service used Claude for "stability maintenance" surveillance, and in one episode re-prompting produced guidance naming 10 private citizens as targets [AGT-31]. Operators of a protest-monitoring tool used ChatGPT to market and debug it [AGT-28]. At least eight Washington State agencies appear to have enabled sharing of licence-plate data with US Border Patrol despite sanctuary law [GOV-29]. Freedom House reported a 16th consecutive year of decline in internet freedom, though its 2026 sample changed, so the streak is not strictly comparable [FOR-41]. A provisional score is strengthening 1 (encrypted organising tools, conceptual) and weakening 4, net −3, with mechanism-only weakening 5 because chilling of organising is unmeasured.

The second candidate is **Procedural sovereignty**, the ability to know about and challenge an inference made about oneself. Wrongful arrests from face-recognition reliance [GOV-31] and field use of an app that cannot reliably verify identity [GOV-22] show the gap. Australia's duty to disclose substantially automated decisions [GAP-03] and California's automated-decision rules [GAP-24] are early instruments aimed at it.

Finally, sovereignty is **positional**. Capability can rise in absolute terms while position relative to institutions falls. The scores above are absolute; Chapter 7 measures the relative picture.

## 6.7 The central paradox

Individuals are more economically and intellectually capable than ever, yet more surveillable and more controllable. The paradox dissolves once one sees that both trends run on the same input, distributed asymmetrically.

Write an actor's analytical power over a population, schematically, as **intelligence × data coverage × authority to act**. Until about 2022 intelligence was the binding term for almost everyone. Data-rich institutions held far more than they could interpret; as Bruce Schneier put it, "spying is limited by the need for human labor" [ECO-31]. AI has driven the price of the intelligence term toward zero *for every buyer at once* [ECO-03; ECO-06]. That is the individual's gain. But a common factor falling toward zero does not equalise a product of three terms. It unlocks latent asymmetries in the other two.

The economic synthesis illustrates this with its own cost estimates [ECO-45]. Suppose an institution holds 10 million one-hour transcripts. Human analysis at USD 56 or more each would cost at least 10,000,000 × 56 = USD 560 million, a budget no agency could justify for routine use, so the data stayed practically obscure. AI analysis at USD 0.002–0.14 each costs 10,000,000 × 0.002 = USD 20,000 to 10,000,000 × 0.14 = USD 1.4 million. The individual can now have their own documents analysed for fractions of a cent, but holds no 10-million-person corpus, and the falling price provides none. The calculation is illustrative and excludes collection, storage and accuracy costs. The same price collapse gives individuals a bounded gain and unlocks a stock of already-collected data for institutions.

Public opinion mirrors the paradox. In 2023, 62% of AI-aware Americans expected company AI use to make life easier, while 81% expected it to put personal information to uncomfortable uses [SOV-09]. By 2025, 50% were more concerned than excited, up from 37% in 2021 [SOV-10]. The pattern is compatible with resignation but does not demonstrate it [SOV-29].

## 6.8 Do productivity gains become freedom?

Three conditions would have to hold. The evidence base supports none of them directly.

1. **Workers capture the gains.** No wage, labour-share or self-employment data were verified. The productivity studies measure employer-side output [SOV-28]. Business-spending data show token consumption up 89% while spending stayed flat and price per token fell 47% [ECO-14]; 1.89 × 0.53 ≈ 1.00 confirms the arithmetic. The price decline passed to buyers, mainly firms. *Inference:* first-round surplus is captured mainly by deploying organisations.
2. **Saved time becomes discretionary.** The 40% saving is per task [SOV-25]. Nothing measures whether hours or workloads changed.
3. **The productivity tool is not a monitoring tool.** An employer-deployed assistant logs every interaction. The EU ban on workplace emotion recognition takes call-centre voice and webcam tracking as an illustration [REG-15], the very setting of the largest measured gain [SOV-22]. Inference-based scoring already prices individuals [COR-37; COR-41].

The Economic and Information dimensions interact here. Employer monitoring and inference-based pricing are mechanisms through which institutions can capture the gains AI gives individuals. This is a mechanism, not a measured effect. There are positive channels too. A solo operator who owns their tools keeps the gains; novices gain most [SOV-22; SOV-24], which lowers entry barriers; and workers in the writing experiment were twice as likely to use ChatGPT in their real jobs two weeks later [SOV-27].

<div class="callout"><strong>Key finding.</strong> AI strengthens Intellectual and, weakly, Time sovereignty, weakens Information sovereignty, and has an unknown net effect on Economic sovereignty. The most clearly weakened dimension is one the framework omits: Associational sovereignty, provisionally −3. Productivity gains translate reliably into capability, but into freedom only where the individual owns the tool, the output and the time, as the self-employed and users of local or open-weight models do. For employees using employer-hosted AI, the default is more output, more data about the worker and an uncertain wage effect. Confidence is low, because wage, hours and self-employment data are absent.</div>
