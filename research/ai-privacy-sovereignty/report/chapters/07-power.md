# 7. Government, Corporate and Individual Power

Chapter 6 scored individual sovereignty in absolute terms and noted that sovereignty is positional: a person's capability can rise while their position relative to institutions falls. This chapter measures the relative picture. It scores ten classes of actor on five resources, examines how power has moved among them since 2020, asks whether wide access to AI decentralises power, and compares the main AI architectures by who gains and who can be held to account.

Two actor scores changed after the adversarial review. Democratic governments rose from +1 to +2, because the 2026 lapse of the US Section 702 statute turned out to have no operational effect. Criminal organisations are no longer given a numerical net change, because the evidence is censored. All scores are analyst judgements under a stated rubric, not measurements.

## 7.1 How actor power is scored

Each resource is scored from 0 to 5 as the actor's level at the end of 2026, using US and EU evidence unless stated:

| Resource | 1 | 3 | 5 |
|---|---|---|---|
| Data access | Own data plus the public web | Large first-party data in one domain, or purchased aggregates | Population-scale, multi-domain and continuous; compulsory or dominant-platform access |
| Compute | Consumer devices | Enterprise rented or owned clusters | Frontier training scale |
| Intelligence systems | Commodity tools | Frontier general models via API | Develops frontier models or holds unreleased ones |
| Distribution | Personal network | National reach in one domain | Global reach to billions of users |
| Legal authority | Rights holder with weak enforcement | Statutory or contractual power over defined populations (employment, credit, insurance) | Coercive authority with weak judicial constraint |

Even scores are intermediate, and zero means none; for legal authority, operating outside the law. The **net change 2020–2026**, from −2 to +2, is the analyst's judgement of the change in each actor's effective power over individuals' information and choices, integrating resource changes with any legal constraints imposed in the period.

## 7.2 The actor scores

| Actor | Data | Compute | Intelligence | Distribution | Legal | Net change 2020–26 |
|---|---:|---:|---:|---:|---:|---|
| Individuals | 1 | 2 | 3 | 1 | 1 | 0 |
| Governments: liberal democracies | 4 | 3 | 4 | 4 | 4 | +2 (US evidence; EU about +1) |
| Governments: authoritarian states | 5 | 3 | 4 | 4 | 5 | +2 |
| Employers | 3 | 3 | 3 | 2 | 3 | +1 (low confidence) |
| Technology platforms | 5 | 5 | 5 | 5 | 2 | +1 |
| Financial institutions | 4 | 3 | 3 | 3 | 3 | +1 (low confidence) |
| Insurers | 3 | 2 | 3 | 2 | 3 | 0 |
| Data brokers | 4 | 2 | 3 | 3 | 2 | 0 |
| AI labs | 4 | 5 | 5 | 4 | 2 | +2 |
| Criminal organisations | 3 | 2 | 3 | 2 | 0 | Unknown; mechanism strongly positive; evidence censored |

*Source: sovereignty and power synthesis, post-review scores.*

![Fig. 11 — Institutional versus individual information asymmetry: data access, compute, intelligence systems, distribution and legal authority by actor, scored 0 to 5, with net change in power over individuals from 2020 to 2026. Source: sovereignty and power synthesis (post-review analyst scores); criminal net change is unknown because evidence is censored.](../charts/fig11_actor_power_asymmetry.png)

## 7.3 How power moved, actor by actor

**Individuals (net 0).** Individuals gained intelligence: frontier models at retail prices, with GPT-5 launched at USD 1.25 per million input tokens [ECO-11], a shift to cheaper open-weight models [ECO-13] and capable on-device models [PET-36]. They gained some deletion tools [COR-14; COR-21]. But their information position deteriorated, through cheap deanonymisation [ECO-30] and commoditised investigation [AGT-16], and their legal rights are exercised mostly by regulators on their behalf [SOV-31]. Absolute capability rose while relative position fell.

**Democratic governments (net +2, revised up).** US growth came mainly through procurement rather than new statute, on this report's inference, with RISAA's provider definition a partial exception [GOV-38]. Agencies buy commercially available information [GOV-06], under a policy framework that formalises purchases rather than prohibiting them [GOV-08]. ICE holds a Clearview contract describing more than 50 billion facial images [GOV-16] and a Palantir ImmigrationOS contract worth about USD 60 million [GOV-19]. More than 109,000 Flock licence-plate cameras have been mapped [GOV-27]. ICE's Mobile Fortify face-recognition app was used about 100,000 times in the field and was approved after DHS dismantled centralised privacy review [GOV-22]; a related app gives 287(g) local police matching against more than 250 million records with 15-year photo retention [GOV-23]. The adversarial review ruled that the Section 702 lapse is not a constraint: collection continued under certifications valid to March 2027 [GOV-02; GOV-03], and the deadline itself was disputed [HIS-08]. Legislative failure had no operational effect. Constraint arrived only after the fact and partially. A court held the IRS–ICE address-sharing procedure unlawful after disclosures had occurred [GOV-24]; licence-plate data appears to have reached Border Patrol despite a state sanctuary law [GOV-29]; at least 30 localities dropped Flock [GOV-28]. EU governments, constrained by the AI Act's Article 5 prohibitions [REG-13], would score about +1.

**Authoritarian states (net +2).** AI turned security bureaucracies into producers of dossiers on named individuals. A cluster of accounts aligned with a Chinese municipal security service used Claude for "stability maintenance" surveillance and transnational repression; a separate case involved dossiers on diaspora communities [AGT-31]. Chinese-linked vendors had supplied AI surveillance technology in 63 countries by 2019 [GOV-10]. There is no meaningful judicial check.

**Employers (net +1, low confidence).** Productivity gains are recorded as firm output [SOV-22; SOV-28]. The EU's ban on workplace emotion recognition [REG-15] is the main constraint identified. Monitoring adoption could not be verified.

**Technology platforms (net +1).** US internet advertising revenue roughly doubled between 2019 and 2024 [COR-32; COR-31]. Three firms hold 63% of cloud infrastructure spending [HIS-35]. New first-party sensors are arriving, with more than 7 million Meta AI glasses sold in 2025 [FOR-34] and a face-recognition feature reportedly considered [AGT-19]. The deregulatory turn lowers risk most for the largest data holders [REG-38], though a USD 1.4 billion biometric settlement shows liability remains possible [REG-08]. The net is +1 rather than +2 because platforms were already dominant in 2020.

**Financial institutions (net +1, low confidence).** The ledger contains no verified claim on bank or payment-network AI. The scores reflect structural position only, and the federal rule that would have treated many brokers as consumer reporting agencies was withdrawn [COR-01].

**Insurers (net 0).** The telematics-to-pricing pipeline was real, with General Motors selling driving data to brokers [COR-37], and the resulting score is an inference [COR-41]. GM ended the arrangements in 2024 [COR-37], the FTC imposed a five-year ban on sharing with consumer reporting agencies [COR-36], and Texas's suit against Allstate and Arity was dismissed on jurisdiction [COR-39]. Gains and constraints roughly offset.

**Data brokers (net 0).** AI raises the inferential value of broker holdings [COR-42], and government remains a buyer [GOV-20]. Against that, agents doing open-source investigation substitute for broker compilation: the USD 16 agent in one preprint used only public web sources [AGT-16]. State enforcement is tightening through DROP deletions [COR-21] and FTC location-data orders [COR-35].

**AI labs (net +2).** Labs are a new actor class. They control frontier compute, which grows 4–5x a year [FOR-24], and hold users' most intimate records in chat histories with memory [AGT-41]. They act as de facto regulators through usage policies [GAP-50; GAP-55], and they see misuse no one else sees [AGT-29; AGT-31]. A federal task force now challenges state AI laws [REG-02], though no state law has yet been pre-empted [REG-05].

**Criminal organisations (net unknown).** The relative gain is plausibly largest for actors who began with no analytic capacity, such as stalkers, extortionists and fraud crews. For them a USD 1–4 unmasking [AGT-10], a USD 16–100 dossier [AGT-16; AGT-17] or a face-to-address pipeline built from consumer parts [AGT-18] is a new good, not a cheaper one. Red-team attacks raised agent-hijacking success from 11% to 81% [AGT-36]. But criminal use of open-weight models leaves no trace [REG-39], so absence of evidence is weak evidence of absence. The review therefore replaced a numerical score with "unknown; mechanism strongly positive; evidence censored".

## 7.4 Does wide AI access decentralise power?

The table answers the question by column. Taking the range of scores across the ten actors for each resource:

| Resource | Minimum | Maximum | Range |
|---|---:|---:|---:|
| Intelligence systems | 3 | 5 | 2 |
| Compute | 2 | 5 | 3 |
| Data access | 1 | 5 | 4 |
| Distribution | 1 | 5 | 4 |
| Legal authority | 0 | 5 | 5 |

*Ranges derived from the analyst scores in Section 7.2; they restate that judgement rather than measure anything independently.*

Intelligence is the most evenly distributed resource. Data, distribution and legal authority are the least. The pattern follows from the evidence on prices [ECO-03; ECO-13] and on holdings [GOV-06; COR-31; HIS-35]. **AI decentralises intelligence and concentrates the returns to data.** Wide access does not decentralise power over *people*, because that power comes from pointing intelligence at a population and acting on the result. Pointing requires data. Acting requires distribution or legal authority. Cheaper models diffuse neither.

Figure 12 shows the consequence. Each actor is placed by its summed intelligence and compute scores (empowerment) and its summed data and legal-authority scores (control). Individuals sit at 3 + 2 = 5 on empowerment, level with insurers, brokers and criminal organisations, but at 1 + 1 = 2 on control, against 5 + 5 = 10 for authoritarian states and 4 + 4 = 8 for democratic governments. AI narrows the horizontal gap far more than the vertical one.

![Fig. 12 — Individual empowerment versus institutional control in 2026: actors positioned by summed intelligence-systems and compute scores against summed data-access and legal-authority scores. Source: sovereignty and power synthesis actor scores (analyst judgement, 0–5 per resource, summed); positions are ordinal, not measured.](../charts/fig12_empowerment_vs_control.png)

Two claims in the prompting video can be tested against this picture. The claim that public models lag internal ones is weakly supported in one measured case: Anthropic's restricted Mythos Preview geolocated photos with a 37.0 km median error, against 47.2 km for the released Mythos 5, and 23.7% against 23.1% within 1 km [MMA-30]. That is a small lead, not a regime change. The claim that three companies control the technology holds for cloud infrastructure [HIS-35]. It does not hold for model access, given the shift to open-weight models [ECO-13].

<div class="callout"><strong>Key finding.</strong> AI equips the individual while handing a far larger, already-collected stock of data to institutions with the authority to act on it. On the post-review scores, individuals' intelligence sits within two points of the strongest institutions', while their data, distribution and legal-authority scores sit four points below. The actors with the largest net gains, authoritarian states, democratic governments as buyers and AI labs, are those that combine data with coercive authority or frontier compute.</div>

## 7.5 Architectures compared

Who gains from AI, and whether misuse can be seen or stopped, depends heavily on how intelligence is delivered. Four architectures dominate.

| Architecture | Who gains intelligence | Privacy for the user | Can misuse be seen or stopped? | Binding governance lever |
|---|---|---|---|---|
| Proprietary hosted (frontier APIs and assistants) | Anyone who can pay retail prices [ECO-11] | Weak by default: the provider holds logs and memory [AGT-41]; attested private clouds partly mitigate [PET-36] | Partly: labs detect and ban [AGT-29; AGT-31], but splitting a task into benign steps evades refusals [REG-36] | Lab usage policy, plus law on the deployer |
| Open-weight | Anyone with modest hardware; the main driver of 2026 price falls [ECO-13] | Strong for one's own data if run locally; none for the people it is used to analyse | No vendor-side trace [REG-39] | Only use-based law, such as AI Act Article 5 [ECO-43] |
| Centralised state or vendor platforms (Palantir, Clearview, Flock) | The institutions that license them | None for the people analysed; error falls on them [GOV-22; GOV-31] | By courts, procurement and local politics [GOV-24; GOV-28] | Procurement and data-sharing law [GOV-38] |
| Decentralised and on-device (end-to-end encryption, on-device models) | Users and device makers | Strongest available, but per channel only [PET-35] | Not applicable; the main risk is state pressure on the vendor [PET-42] | Encryption policy, increasingly fragmented by jurisdiction [FOR-36] |

**Open weights are dual-use.** The adversarial review rejected the framing of open-weight models simply as "the individual's hedge". They are the only architecture that decentralises both intelligence and the privacy of one's own prompts. They are also an unmonitored capability for inference about everyone else, and they remove the only real-time misuse detection that exists. The evidence on both sides is instructive. When OpenAI banned the "Peer Review" account cluster in February 2025, which had used ChatGPT to market and debug a social-media monitoring tool reportedly feeding protest reports to Chinese security services, it saw no evidence that the tool itself ran on its models [REG-35; AGT-28]. The ledger's verifier adds that the tool appeared to be built on Meta's open-weight Llama model. That attribution is a note-level detail from the fact-check, not part of the verified claim text, and should be read as such. The contrasting case is the Chinese security-service cluster that used a hosted model for surveillance and target lists: it was detected only because the model was hosted [AGT-31]. Safety tuning can also be removed cheaply from open weights, on research outside the ledger. The evidence base contains no measurement of individuals actually using local models for privacy.

For this report's central threat, inference about people from data they did not control, the monitoring loss is at least as large as the privacy gain. Open weights also drive the price collapse that diffuses intelligence [ECO-13] and are the strongest counterweight to concentration at the model layer. The scenario model reflects this ambivalence: its open-weight driver was re-read after review to lean slightly more toward Surveillance Dominance than before, but not as far as the escalatory review proposed. Proprietary hosting does the reverse of open weights: it allows oversight but centralises intimate data. No architecture by itself decentralises data, distribution or legal authority. Those are governed by law, not by model design.

**Incidental identification is an architectural problem, not only a misuse problem.** Use-based rules presume someone deliberately chose to identify a person. An agent can do it unasked. On Ko et al.'s InferLink benchmark, agents sometimes identified the correct individual when no re-identification was requested: 16 of 20 cases for a Claude 4.5-family model, exact variant unspecified, with a 95% interval of roughly 56–94% [AGT-14]. The result is snippet-verified, small-sample and set in a benchmark rather than in the wild. It still exposes a gap. The adversarial review accepted it with qualifications: incidental identification causes harm only when its output is retained, disclosed or acted upon, and those are regulable events. It therefore added a design default for agent developers and deployers: suppress identity resolution that the task did not require, log it when it occurs, and neither retain nor disclose its results. Framed as an output and retention default, the duty can be met at negligible cost by open-weight and small developers as well as by large labs.

<div class="callout warn"><strong>Evidence caution.</strong> The two load-bearing items in this section are thinly sourced. The Llama attribution for the "Peer Review" tool comes from a verifier's note, not the verified claim. The unrequested re-identification result rests on 20 benchmark cases seen through search-result snippets. Both point in the same direction as the better-evidenced claim that open-weight use evades vendor-side controls [REG-39], but neither should be quoted without its caveat.</div>

This bears on the prompting video's suggestion that Congress could limit three companies. Rules aimed only at hosted frontier labs would bind the monitored channel and leave the open-weight channel untouched. Licensing a handful of labs would also raise entry costs and tend toward the consolidation the scenario model associates with Surveillance Dominance. Rules attached to *deployers and uses*, such as biometric consent statutes, Article 5-style prohibitions and procurement limits, are model-agnostic and therefore the binding constraint [REG-39]. Their weakness is enforcement capacity: about EUR 1.2 billion a year in GDPR fines, with 57% of cumulative fines imposed through one regulator, is the benchmark [SOV-14; SOV-15].

## 7.6 Competing readings

Several readings cut against this chapter's emphasis. The deflationary reading holds that AI is an accelerant rather than a cause, because most friction was gone before large language models. Four location points identified 95% of 1.5 million people in 2013 [HIS-18]; face-search failure rates fell about twenty-fold between 2014 and 2018 [HIS-25]; a classical method re-identified 56.0% of Netflix users against 79.2% for LLM agents [AGT-13]; and brokers held data on nearly every US consumer by 2014 [HIS-15]. Government-backed actors using Gemini gained speed and volume but no novel capabilities [AGT-32], and only a few reasoning models beat Google Lens at geolocation, not by much [MMA-29]. A second reading stresses benefits: live facial recognition contributed to arrests for violence against women and girls [GOV-33], which a framework scoring state capability only as loss misses.

Expert positions outside the ledger span a wide range, from arguments that behavioural prediction is overstated and concentration is the real harm, to warnings about authoritarian entrenchment. These positions do not change the scores. They show that the chapter's central inference, that AI decentralises intelligence but concentrates the returns to data, is shared by sceptics and alarmists alike. They disagree about how well inference works on individuals.

## 7.7 Implications

Three conclusions follow. First, AI does not destroy privacy uniformly; it removes the interpretation barrier that protected data already collected, and the beneficiaries are actors who already held data and authority. Second, the individual is better equipped than ever and worse positioned. Third, a strategy to preserve sovereignty must target the resources AI does not diffuse: limits on use and inference, not only collection; procurement and data-sharing law for governments; collective rather than individual enforcement, as with rights delegated to state machinery on the DROP model; default suppression of incidental identity resolution by agents [AGT-14]; and keeping on-device and open-weight inference viable as a hedge for one's own data, while attaching use-based duties to anyone who deploys such models to analyse other people. Each is a policy inference, developed further in the governance chapter.
