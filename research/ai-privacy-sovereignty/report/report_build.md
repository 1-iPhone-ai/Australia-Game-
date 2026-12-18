# Executive Summary

<div class="keybox">
<div><b>~330x</b>cheaper to transcribe an hour of speech by machine (USD 0.36) than by a human service (USD 119.40) [[ECO-44](#ref-ECO-44)]</div>
<div><b>USD 1–4</b>per pseudonymous profile for an LLM agent to link an account to a real identity, in closed-world tests [[AGT-10](#ref-AGT-10)]</div>
<div><b>~USD 100</b>for an agent-written dossier on a volunteer (reported at about 12,800 words, unconfirmed) [[AGT-17](#ref-AGT-17)]</div>
<div><b>3.61 months</b>estimated doubling time (95% CI 2.1–4.9) of the task length frontier AI agents complete at 50% reliability [[AGT-25](#ref-AGT-25)]</div>
<div><b>~EUR 1.2bn</b>GDPR fines issued in 2025, flat on 2024 while capability compounds [[SOV-14](#ref-SOV-14)]</div>
<div><b>54%</b>central probability of Uneven Sovereignty in 2035 for a typical jurisdiction (80% range 40–65%; scenario model)</div>
</div>

## The question

This report asks whether artificial intelligence is destroying privacy itself, or destroying an older assumption: that information is private because it is hard to reach, compile and interpret. It treats surveillance as a production process with inputs and costs. It then asks how falling interpretation costs shift control over information between individuals, firms and states, from 2000 to 2026 and in scenarios to 2040. The immediate prompt was Max Fisher's December 2026 video, *AI Probably Just Killed Privacy Forever*. The evidence base is 484 registered claims from eleven research workstreams. Each claim was independently fact-checked, and the synthesis was then challenged by two opposed red teams and adjudicated. Evidence cutoff is 18 December 2026.

## The answer

<div class="callout"><strong>Bottom line.</strong> AI is not abolishing privacy as a right. It is abolishing <em>privacy by friction</em>, the protection people enjoyed because compiling and interpreting information about them was expensive. The measured change is in interpretation, and its gains flow to whoever already holds data, sensors and legal authority. The most probable trajectory through 2035 is Uneven Sovereignty: real protection in some jurisdictions and channels, little in others. Whether 2040 looks more like Uneven or like Surveillance Dominance cannot be resolved on current evidence. Humanity can have AI-driven empowerment without surrendering sovereignty, because privacy-preserving designs cost little capability. It will not happen by default.</div>

## Key findings

Each finding carries an evidence grade. **Strong** means several verified claims, measured in real settings. **Moderate** means verified evidence that is lab-based, small-sample or analyst-scored. **Limited** means a forecast, or reliance on claims the ledger could not verify.

1. **The cost of interpretation has collapsed.** Machine transcription costs about 330x less than a human service (119.40 / 0.36) [[ECO-15](#ref-ECO-15); [ECO-19](#ref-ECO-19); [ECO-44](#ref-ECO-44)]. Measured end to end, machine investigation is about 11x to 100x cheaper than human labour [[AGT-17](#ref-AGT-17); [AGT-16](#ref-AGT-16); [ECO-28](#ref-ECO-28)]. Compute is no longer the binding cost of surveillance programmes. Access, law and retention are. *Grade: Strong.*

2. **Most collection friction was gone before generative AI. What AI adds is linkage and reading at scale.** Four location points single out 95% of people in a 1.5-million-user dataset [[HIS-18](#ref-HIS-18)]. Face-search failure fell twentyfold between 2014 and 2018 [[HIS-25](#ref-HIS-25)]. Brokers held data on nearly every US consumer by 2014 [[HIS-15](#ref-HIS-15)]. LLMs added pseudonym-to-identity linkage, from near 0% to 55–68% recall at 90% precision [[AGT-07](#ref-AGT-07)]. *Grade: Strong.*

3. **AI observes well and infers conditionally.** Clean-audio transcription errors are about 5–6% [[MMA-38](#ref-MMA-38)]. Inference figures hold only under their test conditions: 85% attribute accuracy on a curated set [[AGT-01](#ref-AGT-01)], deanonymisation in closed pools [[AGT-39](#ref-AGT-39)], and face search on good-quality portraits [[MMA-26](#ref-MMA-26)]. At 0.1% prevalence, about 91% of a strong classifier's flags are false [[AGT-38](#ref-AGT-38)]. *Grade: Moderate.*

4. **Documented harm in democracies still runs through collection, sale and classical face recognition.** Examples are 14 documented wrongful arrests, a floor because police rarely disclose use [[GOV-31](#ref-GOV-31); [GOV-30](#ref-GOV-30)]; driving data sold to brokers [[COR-37](#ref-COR-37)]; and IRS addresses shared with immigration enforcement [[GOV-24](#ref-GOV-24)]. Operational LLM surveillance is documented only for authoritarian actors [[AGT-31](#ref-AGT-31)]. LLM-inference harm in democracies is therefore a forecast. *Grade: Strong for the record; Limited for the forecast.*

5. **Fisher's video gets the direction right and the specifics wrong.** Lip-reading recovered 8.2% of words unaided in a blind test [[MMA-05](#ref-MMA-05)]. The passcode demo had no protocol [[MMA-09](#ref-MMA-09)]. Handwriting from pen motion was reproduced [[MMA-08](#ref-MMA-08)]. The video omits the most mature threats: USD 1–4 deanonymisation [[AGT-10](#ref-AGT-10)], agentic dossiers [[AGT-17](#ref-AGT-17)], and agents that re-identified people unprompted in 16 of 20 benchmark cases [[AGT-14](#ref-AGT-14)]. *Grade: Strong.*

6. **AI decentralises intelligence and concentrates the returns to data.** The largest gainers combine data with coercive authority or frontier compute: authoritarian states, democratic governments as buyers, and AI labs (each +2 on analyst scores). In the US, we infer, growth came mainly through procurement rather than new statute [[GOV-38](#ref-GOV-38); [GOV-19](#ref-GOV-19)], and Section 702 collection continued after the statute lapsed [[GOV-03](#ref-GOV-03)]. *Grade: Moderate.*

7. **Privacy technologies protect custody, not inference.** Default encryption covers more than 3bn WhatsApp users [[PET-13](#ref-PET-13)], and all three large consumer-AI providers run attested private clouds [[PET-36](#ref-PET-36)]. No privacy technology reaches inference from public data [[PET-35](#ref-PET-35)], and states can switch protections off [[PET-42](#ref-PET-42)]. *Grade: Strong.*

8. **Historical exposure is growing, and AI chat archives are a new store.** Clearview claims 50bn scraped images (unaudited) [[HIS-27](#ref-HIS-27)]. ICE retains field face photos for 15 years [[GOV-23](#ref-GOV-23)]. ChatGPT memory draws on all past chats [[AGT-41](#ref-AGT-41)]. Low-resolution legacy footage remains largely protected [[MMA-23](#ref-MMA-23)]. *Grade: Moderate.*

9. **Governance is saturating on paper and flat in enforcement.** National privacy laws numbered 172 by March 2025 [[FOR-32](#ref-FOR-32)], but GDPR fines are flat [[SOV-14](#ref-SOV-14)]. The US has no federal privacy law [[FOR-33](#ref-FOR-33)]. Clearview reportedly paid none of its European fines [[GAP-45](#ref-GAP-45)]. *Grade: Strong.*

## Scenario outlook

The structured-judgement scenario model gives these probabilities for a typical jurisdiction, after adversarial review:

| Scenario | 2030 central (80% range) | 2035 central (range) | 2040 central (range) |
|---|---|---|---|
| Sovereignty Expansion | 13.6% (5–25) | 16.3% (10–25) | 18.1% (10–30) |
| Uneven Sovereignty | 60.4% (45–75) | 54.0% (40–65) | 50.5% (35–60) |
| Surveillance Dominance | 26.0% (15–40) | 29.7% (20–45) | 31.4% (20–45) |

*Ranges are marginal, exclude discrete regime change, and do not sum to 100%.*

Uneven is modal in every model variant through 2035. In 2040 the drivers alone put Uneven and Dominance within 3 points of each other (42.5% against 39.8%), so the ordering is not robust. Weighted by population, the picture is darker. The central Dominance probability is about 50–55% across the 2.3bn people of the four modelled regions and roughly 34–37% for humanity as a whole; the population figures come from outside the ledger. A US security emergency of the kind modelled would lift US Dominance in 2035 from 29.4% to 51.5%.

## Top recommendations

The principle is to rebuild friction where AI removed it, at the points of access, retention and use, without taxing capability. Restrictions on capability are porous [[REG-39](#ref-REG-39)] and tend to consolidate markets.

1. **Legislators: make inference a regulated act.** Deriving sensitive attributes or identity from lawfully held data should count as new collection, enforced with per-person damages or turnover-based fines [[REG-08](#ref-REG-08)].
2. **Legislators: put a warrant requirement on the state as buyer.** Agencies should not buy data, face search or analytics they could not lawfully compel [[GOV-38](#ref-GOV-38)].
3. **Regulators: limit retention by archive holders**, including AI chat and agent-memory stores, and audit delegated deletion [[COR-21](#ref-COR-21)].
4. **AI labs: suppress incidental identity resolution by default**, log it when it occurs, and keep memory on-device or in attested, stateless compute [[AGT-14](#ref-AGT-14); [PET-36](#ref-PET-36)].
5. **Standards bodies: build purpose-binding for agent permissions**, zero-knowledge credentials for identity checks, and an open-world deanonymisation benchmark [[PET-31](#ref-PET-31); [PET-25](#ref-PET-25); [AGT-39](#ref-AGT-39)].
6. **Individuals:** use hardware keys or passkeys held apart from the phone, encrypted backups and broker deletion, and keep pseudonymous writing separate from real-name writing [[PET-42](#ref-PET-42); [COR-14](#ref-COR-14); [AGT-07](#ref-AGT-07)]. These steps are necessary but not sufficient, so support collective remedies too.

Fisher's remedies (two-factor authentication, unique passwords, hardware keys) are sound for revocable secrets but do nothing against irrevocable identifiers such as faces, voices and writing style. His "three companies" and "Congress" framing is too narrow: open-weight models and state buyers sit outside it [[ECO-13](#ref-ECO-13); [GOV-04](#ref-GOV-04)].

## Confidence

Confidence in the *direction* of the findings is high. Both red teams accepted that AI chiefly destroys practical obscurity and that returns concentrate with holders of data and authority. Confidence in magnitudes that depend on LLM inference in the wild is low to medium, because several 2026 figures come from small-sample preprints [[AGT-16](#ref-AGT-16); [AGT-17](#ref-AGT-17)]. Confidence in the 2040 ordering is low. The scenarios are structured judgement, not calibrated prediction. There is no backtest, and long-range AI forecasts have proved unstable [[FOR-40](#ref-FOR-40)].

## What would change our mind

| Indicator | Reading at December 2026 | Would shift the outlook toward |
|---|---|---|
| Section 702 reauthorisation | Statute lapsed with no operational effect; House passed a six-month extension [[GOV-03](#ref-GOV-03); [GOV-04](#ref-GOV-04)] | Expansion if a statutory warrant requirement passes; Dominance if reauthorised without one |
| GDPR fine trend | About EUR 1.2bn a year, flat [[SOV-14](#ref-SOV-14)] | Expansion if fines grow more than 20% a year for three consecutive years |
| Delegated deletion uptake | About 1.4–1.5% of Californians [[FOR-16](#ref-FOR-16)] | Expansion above 5% of the covered population |
| Native face ID on mass-market glasses | Considered by Meta, not launched; more than 7m glasses sold in 2025 [[AGT-19](#ref-AGT-19); [FOR-34](#ref-FOR-34)] | Dominance on launch, or above 20m units a year |
| Agent investigation cost | 17.9x cheaper than investigators in one small preprint [[AGT-16](#ref-AGT-16)] | Dominance if a replicated study shows more than 100x with accuracy parity |
| Documented LLM-inference harm in a democracy | None in the ledger | Dominance; it would convert the central forecast into an observation |
| Encryption carve-outs | UK withdrawal of encrypted backups [[PET-42](#ref-PET-42)] | Uneven with two more jurisdictions; Dominance if client-side scanning is mandated |
| Certified EU identity wallets | Reportedly none by October 2026 (unverified) [[PET-46](#ref-PET-46)] | Expansion if more than 15 member states certify selective-disclosure wallets by 2028 |

The first scheduled checkpoints are the expiry of the current Section 702 certifications on 17 March 2027 [[GAP-36](#ref-GAP-36)] and the application of EU high-risk AI obligations on 2 December 2027 [[REG-19](#ref-REG-19)]. The scenario model should be re-scored as each indicator crosses its threshold.


# 1. Introduction: The Question, Method and Evidence Standard

## 1.1 The research question

This report asks one question. Is artificial intelligence destroying privacy itself, or is it destroying an older and less examined assumption: that information is private because it is hard to reach, compile and interpret?

The distinction matters for policy. If AI is abolishing privacy as a right or a social norm, the right response is defensive, and probably futile. If it is abolishing *privacy by friction*, the right response is to identify which frictions protected people, which of them AI removes, and which can be rebuilt deliberately in law, architecture or markets. US law has named that friction before. In 1989 the Supreme Court recognised a privacy interest in the "practical obscurity" of compiled records, even though each underlying record was public [[HIS-14](#ref-HIS-14)]. Two decades later, a leading cost analysis estimated that physically following a person cost hundreds of dollars an hour, while carrier location tracking cost a few dollars or less [[ECO-23](#ref-ECO-23); [ECO-25](#ref-ECO-25)]. That analysis also noted that its figures covered only the *acquisition* of data, not the cost of reviewing it [[ECO-26](#ref-ECO-26)]. Review is the step that AI now automates.

The report's subtitle, *the economics of information sovereignty*, describes the method. Surveillance is treated as a production process with inputs (sensors, data, compute, analysts, legal authority) and costs. Privacy is treated partly as the by-product of those costs. Information sovereignty means a person's practical ability to control what is known and inferred about them. The report asks how falling interpretation costs shift that control between individuals, firms and states.

## 1.2 The prompting video

The immediate prompt for the study was a December 2026 video by the journalist Max Fisher, *AI Probably Just Killed Privacy Forever*. It appeared within days of OpenAI's release of GPT-6.3 Astra on 11 December 2026, the company's first flagship in its Astra family to process sound and video natively [[MMA-01](#ref-MMA-01)]. A wave of viral demonstrations followed on 15–16 December.

As summarised in the commissioning brief, the video's thesis runs as follows. New multimodal models can recover information that people reasonably assumed was safe:

- conversations, read from lip movements at a distance;
- handwriting, reconstructed from the motion of a hand;
- phone passcodes, inferred from finger movements;
- shredded documents, reassembled from scraps.

Combined with the world's camera networks and face identification, the video argues, these capabilities could yield a person's name, email, location, passwords and conversations at scale. It also argues that publicly released models lag the capabilities labs hold internally, that capability is accelerating, and that one competing model (Anthropic's Claude) refused the same tasks. It recommends two-factor authentication, authenticator apps, hardware keys and unique passwords. It closes by arguing that three companies control the technology and that Congress could force limits on them.

Two caveats apply to this summary. First, the research team could not locate the video itself, so its claims were mapped by inference onto the public demonstrations that match them. Second, the brief describes a lip-reading demo at a "baseball game", but every source found concerns a couple at an Indiana Pacers basketball game. That discrepancy is flagged, not resolved [[MMA-04](#ref-MMA-04)]. The report tests the video's claims as stated, without assuming they are right or wrong. In brief, the evidence supports the video's *direction* but not most of its specifics. The most viral lip-reading claim failed blind tests: unaided, the model identified 8.2% of words, and it reached 71.7% only by orchestrating four specialist models on close footage [[MMA-05](#ref-MMA-05); [MMA-06](#ref-MMA-06)]. Meanwhile the video omits the most mature threat in the evidence base. That threat is cheap, text-based deanonymisation, at USD 1–4 per profile [[AGT-07](#ref-AGT-07); [AGT-10](#ref-AGT-10)].

## 1.3 Scope and horizon

The historical scope is 2000 to 2026, the period in which the internet, smartphones, cloud computing and machine learning built today's collection and interpretation infrastructure. Legal history reaches back to 1989 where doctrine requires it. The forward-looking analysis covers 2027 to 2040. It uses a structured scenario model with three end-states, *Sovereignty Expansion*, *Uneven Sovereignty* and *Surveillance Dominance*, scored at 2030, 2035 and 2040. The evidence cutoff is 18 December 2026. Events after that date, notably Senate action on the US Section 702 extension, are outside the record.

## 1.4 Research architecture

The study was built in layers. Each layer checked the one below it.

**Specialist research.** Ten specialist workstreams each produced a dossier and a structured set of claims. An eleventh, gap-fill workstream then covered areas the first ten had left thin: Australia, US state AI law, the status of FISA Section 702, and enforcement.

**Independent verification.** Every dossier was fact-checked claim by claim by an independent verifier, who re-searched material claims and returned a verdict for each. Two workstreams had relied too heavily on background knowledge, and their claims were re-researched in a remediation pass. A targeted re-verification then re-examined 37 high-stakes claims that earlier checks had left unverifiable. Finally, a remediation audit independently checked all 57 gap-fill claims and 50 of the most material re-researched claims.

**Synthesis and forecasting.** Four cross-domain syntheses drew on the verified ledger: the economics of intelligence; sovereignty and power; retroactive exposure, architectures and governance; and a final assessment. A structured scenario model combines eight weighted drivers with an ignorance prior and an inertia term, and runs a 20,000-draw Monte Carlo simulation. Its probabilities are structured expert judgement, not statistical measurement.

**Adversarial review.** Two red teams attacked the syntheses from opposite directions. The deflationary review argued that the threat is overstated; the escalatory review argued that it is understated. An adjudication ruled on all 39 of their challenges. It accepted 28, partially accepted 10, rejected none and noted one on arithmetic. Its decisions are binding on this report. Where the adjudication revised a figure or withdrew a claim, the report uses the revised version.

Table 1.1 lists the workstreams and their claim counts.

**Table 1.1 — Research workstreams and claim counts in the verification ledger**

| Workstream | Ledger prefix | Claims | Verified | Corrected | Unverifiable | Remediated |
|---|---|---:|---:|---:|---:|---:|
| Historical surveillance intelligence | HIS | 46 | 35 | 2 | 9 | 0 |
| Multimodal artificial intelligence | MMA | 42 | 27 | 6 | 9 | 0 |
| Autonomous AI agents | AGT | 44 | 33 | 6 | 5 | 0 |
| Economics of surveillance | ECO | 48 | 35 | 9 | 4 | 0 |
| Government and institutional power | GOV | 38 | 28 | 7 | 3 | 0 |
| Corporate surveillance | COR | 43 | 26 | 1 | 16 | 0 |
| Individual information sovereignty | SOV | 32 | 25 | 6 | 1 | 0 |
| Privacy-preserving technology | PET | 48 | 18 | 0 | 6 | 24 |
| AI governance and regulation | REG | 40 | 25 | 5 | 10 | 0 |
| Strategic forecasting inputs | FOR | 46 | 22 | 1 | 3 | 20 |
| Gap-fill: Australia, US state AI law, Section 702, enforcement | GAP | 57 | 37 | 6 | 14 | 0 |
| **Total** | | **484** | **311** | **49** | **80** | **44** |

*Source: claim verification ledger (484 rows), final verification outcome per claim.*

## 1.5 The evidence standard

Every empirical statement in this report carries one or more ledger identifiers in square brackets, such as [[HIS-13](#ref-HIS-13)]. These link to the reference appendix, which gives the current claim text, source and verification note. Each claim also carries an evidence status. Statuses describe *what kind of knowledge* a claim is, separately from whether it survived checking. Table 1.2 sets out the taxonomy.

**Table 1.2 — Evidence status taxonomy**

| Status | Meaning in this report | Claims (as researched) | Claims (current) |
|---|---|---:|---:|
| `confirmed_fact` | Established by a primary record or by several authoritative sources | 217 | 196 |
| `corroborated` | Reported consistently by several independent-looking sources, not checked against the primary record | 107 | 121 |
| `experimental_demo` | A capability shown in a laboratory, preprint or informal test, not measured in deployment | 13 | 14 |
| `estimate` | A quantity produced by a model, survey, vendor or analyst, with method-dependent error | 76 | 75 |
| `analytical_inference` | Reasoning by the research team from evidence; sound inputs do not make the conclusion proven | 34 | 34 |
| `disputed` | Credible sources materially conflict | 29 | 19 |
| `forecast` | A forward projection | 8 | 8 |
| Qualified labels | Verifier-assigned composites such as "corroborated (direction); value unverified" or "single-source" | 0 | 17 |
| **Total** | | **484** | **484** |

*Source: claim verification ledger, `original_status` and `status` columns.*

The prose follows this taxonomy. "Shows" and "found" are reserved for confirmed or corroborated facts. "Demonstrated" means an experimental demonstration. "Estimated" and "reportedly" signal estimates and weaker sourcing. "We infer" or "the analysis suggests" marks inference, and future-tense judgements are forecasts. A second distinction runs through the whole report: what an AI system *observes* versus what it *infers*. A camera observes that a face was present at a place and time. A face-matching system infers an identity, as a probabilistic match with a measurable error rate. A language model that "reads" someone's income or location from their posts is inferring, not observing. The ledger tags 74 claims as observation and 77 as inference; the remaining 333 are not capability claims.

## 1.6 Verification outcomes

Each claim received one final verification outcome. **Verified** means the checker found the claim supported as worded. **Corrected** means the claim was substantially right but needed a change to a figure, date, attribution or status; the corrected text is the one used. **Unverifiable** means the checker could neither confirm nor refute the claim with the sources reachable. **Remediated** means the claim was re-sourced after its original fact-check but not independently re-checked a second time. No claim was refuted. Had any been, it would not appear in this report.

**Table 1.3 — Verification outcomes by stage**

| Verification stage | Claims | Verified | Corrected | Unverifiable | Remediated |
|---|---:|---:|---:|---:|---:|
| Initial independent fact-check (ten workstreams) | 296 | 213 | 31 | 52 | — |
| Targeted re-verification of high-stakes claims | 37 | 21 | 11 | 5 | — |
| Remediation audit (gap-fill, PET and forecasting claims) | 107 | 77 | 7 | 23 | — |
| Remediation pass, not re-audited | 44 | — | — | — | 44 |
| **Total** | **484** | **311** | **49** | **80** | **44** |
| Share of all claims | | 64.3% | 10.1% | 16.5% | 9.1% |

*Source: claim verification ledger and verification summary. Shares are each outcome's count divided by 484 (for example, 311 / 484 = 64.3%). The audit row covers 57 gap-fill, 24 privacy-technology and 26 forecasting claims (57 + 24 + 26 = 107).*

Unverifiable claims are not discarded. Some are the only available measure of something important, such as the official count of Section 702 targets for 2025 [[HIS-09](#ref-HIS-09)]. The prose flags them as "unverified" or "reportedly" and does not rest a conclusion on them alone. "Verified" also has a limited meaning for analytical inferences: it confirms that the inputs and reasoning are sound, not that the inference is proven.

<div class="callout"><strong>Key finding.</strong> Of 484 claims, 360 (74.4%) were verified or corrected against independent sources (311 + 49 = 360; 360 / 484 = 74.4%). None was refuted. One claim in six remains unverifiable and is flagged wherever it is used.</div>

## 1.7 Disclosed limitations

The evidence base has five limitations. Each bears on how much weight particular findings can carry.

**Primary sources were often unreachable.** The research environment could not resolve many primary hosts, including preprint servers, conference sites, several government domains and some news sites. Much evidence was therefore read through search-engine result summaries rather than in full. A keyword count of the verifier notes is approximate but indicative. About 99 of 484 notes (20%) record a blocked or unresolvable host. About 146 (30%) record that the check rested at least partly on the checker's own background knowledge rather than a live source.

**Search budgets ran out.** The workstreams shared a single web-search budget, and it was exhausted partway through several verification passes. In one workstream it ran out after four queries. About 67 verifier notes (14%) mention the constraint, concentrated in the government and privacy-technology checks. Where it bit, verifiers marked claims unverifiable rather than guess, and the most material were re-checked later.

**The evidence base is centred on the United States.** Legal history, enforcement records and procurement data are richest for the United States. The European Union and United Kingdom are covered in moderate depth. Australia is covered mainly through the gap-fill workstream. China, India, Africa and Latin America rely heavily on secondary sources. The scenario model's own documentation notes that its US results track its global ones partly for this reason.

**Recent events are thinly sourced.** Of the 484 claims, 312 (64%) are dated 2025 or 2026 (139 + 173 = 312; 312 / 484 = 64.5%). Several late-2026 events rest on a single outlet or on early reporting. Examples include the reported terms of the December 2026 Section 702 compromise [[GAP-38](#ref-GAP-38)] and the viral December demonstrations, several of which remain unverifiable [[MMA-04](#ref-MMA-04); [MMA-12](#ref-MMA-12)]. The Senate's position on Section 702 was explicitly flagged for re-checking before publication [[GAP-35](#ref-GAP-35)].

**Source quality is mixed.** By source type, journalism supplies 103 claims, NGO research 76, industry 65, government 58 and peer-reviewed work 61 (12.6%). Verifiers also found that some sources labelled peer-reviewed were essays or preprints. No video, image or demonstration was independently replicated, and no experiment involved any real person.

<div class="callout warn"><strong>Evidence caution.</strong> The report was written by an AI model developed by Anthropic, and some of its subject matter concerns Anthropic's own models and its competitors'. Lab-related claims were held to the same verification standard as all others. The reported refusal by Claude in the prompting video is unverifiable [[MMA-10](#ref-MMA-10)] and carries no argumentative weight. The full disclosure appears in Appendix D.</div>

## 1.8 How to read the figures and numbers

The figures are generated directly from the canonical verified dataset and the ledger. In data charts, **filled markers and solid bars** show values that are confirmed, corroborated or verified. **Hollow markers** show estimates, forecasts or values not independently verified. Where bars are used, **light bars** mark values that were not independently verified. In conceptual diagrams, **dashed outlines** mark forecast stages. Every caption names its source.

Derived numbers in the text show their arithmetic, or point to the synthesis section that derives them. Scenario probabilities are quoted only from the post-review scenario model. Ranges are reported as 80% intervals that exclude discrete regime change. Monetary figures are in nominal US dollars unless stated otherwise.

The next chapter turns to history. It traces how surveillance capacity was built between 2000 and 2026, which frictions limited it, and where AI enters the story.


# 2. The Historical Evolution of Surveillance, 2000–2026

The privacy most people enjoyed in 2000 rested less on law than on cost. Watching someone took people. Keeping records took storage. Making sense of audio, video and text took listeners, watchers and readers. Assembling scattered public facts into a profile took time that few institutions would spend on an ordinary person. Between 2000 and 2026 these costs fell in sequence. Collection and storage became cheap first. Aggregation followed, through cloud platforms, advertising markets and data brokers. Interpretation, the last and most labour-intensive step, has been automated only since the mid-2010s, and for text and speech mainly since 2023. This chapter traces that sequence. It then sets out the constraints that historically limited surveillance, how AI changes each of them, and the five transitions that define the present period.

## 2.1 Chronology in brief

The legal story begins before the period. In 1989 *DOJ v. Reporters Committee* recognised a privacy interest in the "practical obscurity" of compiled criminal-history records, even though the underlying records were individually public; the Court was unanimous in its judgment [[HIS-14](#ref-HIS-14)]. After September 2001, US intelligence authorities expanded. Section 215 of the USA PATRIOT Act was later used for bulk collection of telephone records, and Section 702 was enacted in 2008 [[GOV-02](#ref-GOV-02)]. In June 2013 the Guardian published a secret court order compelling Verizon to hand over metadata on all calls in its systems, followed by reporting on the PRISM programme's collection from nine US internet companies [[HIS-19](#ref-HIS-19)]. The oversight board PCLOB concluded in January 2014 that the bulk telephone programme lacked a viable legal foundation, and the USA FREEDOM Act ended it in 2015 [[HIS-20](#ref-HIS-20)].

Meanwhile the technical base was changing. Smartphones went from novelty to near-universal [[HIS-31](#ref-HIS-31)]. Researchers showed that "anonymous" location traces were almost always unique [[HIS-18](#ref-HIS-18)]. Face recognition became about 20 times more accurate between 2014 and 2018 [[HIS-25](#ref-HIS-25)]. From 2023, language models began inferring personal attributes from ordinary text [[HIS-38](#ref-HIS-38)]. By 2025–26, AI-assisted monitoring had moved from research papers into government contracts and documented authoritarian use [[HIS-39](#ref-HIS-39); [HIS-40](#ref-HIS-40); [AGT-31](#ref-AGT-31)]. Figure 1 sets out the principal milestones.

![Fig. 1 — Surveillance and privacy milestones, 1989–2026: from judicial recognition of "practical obscurity" to a statutory lapse of Section 702 during which collection continued. Source: canonical dataset, key-events timeline from the historical workstream, independently fact-checked.](../charts/fig01_surveillance_timeline.png)

## 2.2 The collection layer

### Connectivity, smartphones and location

Global internet use rose from nearly 17% of the world's population in 2005 to an estimated 74%, about 6 billion people, in 2025 [[HIS-32](#ref-HIS-32)]. In the United States, smartphone ownership rose from 35% in Pew's first survey (2011) to about 91% [[HIS-31](#ref-HIS-31)]. The smartphone made continuous location data an ordinary by-product of using a phone. Two streams of that data mattered most.

The first is carrier records. In *Carpenter v. United States* (2018), prosecutors had obtained 12,898 cell-site location points over 127 days, about 101 a day, without a warrant [[HIS-13](#ref-HIS-13)]. The second is location data from software development kits embedded in apps. In 2018 a *New York Times* investigation found at least 75 companies receiving precise app location data, some of which claimed to track up to 200 million US devices [[HIS-17](#ref-HIS-17)]. The "anonymity" of such data was weak from the start. In 2013, four spatio-temporal points were shown to single out 95% of 1.5 million mobile users [[HIS-18](#ref-HIS-18)]. Precise coordinates are *observed*. Identification follows from a simple *inference*, for example that the place where a device spends its nights is its owner's home. What protected people was the effort of linking traces to names, not any shortage of the traces themselves.

### Advertising and real-time bidding

Behavioural advertising paid for much of this infrastructure. US internet advertising revenue was USD 124.6bn in 2019 and USD 258.6bn in 2024 [[COR-32](#ref-COR-32); [COR-31](#ref-COR-31)]. It reportedly reached USD 294.6bn in 2025, with programmatic advertising at USD 162.4bn; both 2025 figures are unverified [[COR-28](#ref-COR-28); [COR-29](#ref-COR-29)]. Programmatic real-time bidding (RTB) broadcasts bid requests to many prospective buyers. A 2022 estimate by the Irish Council for Civil Liberties put a US person's exposure at 747 broadcasts a day, against 376 in Europe, or roughly 294bn broadcasts a day across the United States [[COR-25](#ref-COR-25); [COR-26](#ref-COR-26)]. The analytically important point is what a bid request contains. It carries directly *observed* signals, such as the page or app, device identifiers, location and time, alongside *inferred* audience segments [[COR-42](#ref-COR-42)].

### Data brokers

Commercial data brokerage became a parallel collection system. In 2014 the Federal Trade Commission studied nine brokers and found that they held "billions of data elements covering nearly every U.S. consumer". The nine had about USD 426m in combined 2012 revenue [[HIS-15](#ref-HIS-15)]. One unnamed broker held about 3,000 data segments for nearly every US consumer, and another held over 700 billion aggregated data elements [[HIS-16](#ref-HIS-16)]. Federal oversight has since retreated. In May 2025 the Consumer Financial Protection Bureau withdrew a proposed rule that would have treated many brokers as consumer reporting agencies [[COR-01](#ref-COR-01)]. Oversight shifted to the four states that run broker registries. California's registry reached a record 581 brokers in June 2026 [[COR-11](#ref-COR-11)]. An April 2025 snapshot, unverified, counted about 750 unique entities across California, Vermont, Texas and Oregon [[COR-04](#ref-COR-04)]. According to a third-party analysis that is also unverified, 32 of 603 California registrants disclosed selling data to an AI developer [[COR-13](#ref-COR-13)].

The state became a customer of this market. A 2022 advisory report to the Director of National Intelligence, declassified in 2023, found that US intelligence agencies acquire growing volumes of commercially available information (CAI), including location data. It also found they did not know how much they held [[HIS-10](#ref-HIS-10); [GOV-06](#ref-GOV-06)]. Agencies construe *Carpenter* narrowly, as permitting the purchase of data that would otherwise require a warrant [[GOV-07](#ref-GOV-07)]. A 2024 policy framework created a "Sensitive CAI" category, which regulates such purchases rather than prohibiting them [[GOV-08](#ref-GOV-08)].

### Cloud and storage

Computing and storage were concentrated with a few providers. By the third quarter of 2025, Amazon, Microsoft and Google held an estimated 63% of cloud infrastructure spending [[HIS-35](#ref-HIS-35)]. Concentration places data where a single legal order can reach it, and concentrates the compute that makes analysis cheap. Legislators have adapted compelled-assistance law to this architecture. The 2024 reauthorisation of Section 702 broadened the definition of the "electronic communication service provider" that can be compelled to assist [[GOV-38](#ref-GOV-38)]. Storage costs collapsed over the same period. Hard-drive cost per gigabyte fell from over USD 0.11 in 2009 to about USD 0.014 around 2022, though the decline has slowed [[HIS-30](#ref-HIS-30)]. IDC estimated 64.2 zettabytes of data created or replicated in 2020, and reported that under 2% of it was retained into 2021 [[HIS-29](#ref-HIS-29)]. That statistic describes all data, most of it transient, and it is not evidence about person-linked archives. Those are retained deliberately, and they are growing [[HIS-27](#ref-HIS-27); [GOV-23](#ref-GOV-23); [HIS-10](#ref-HIS-10)].

## 2.3 Cameras and face recognition

The physical sensor layer grew to roughly a billion cameras. IHS Markit estimated about 770 million surveillance cameras worldwide in 2019, about 54% of them in China, and projected more than 1 billion by 2021 [[HIS-21](#ref-HIS-21)]. National figures are much less reliable, and several could not be verified. Estimates for China range from about 200 million to over 500 million depending on source and definition [[HIS-22](#ref-HIS-22); [HIS-23](#ref-HIS-23)], and UK estimates run from about 4.9 to 7.4 million [[HIS-24](#ref-HIS-24)]. The safe summary is "of the order of a billion cameras by the early 2020s, a majority in China".

For most of the CCTV era, footage was recorded but not interpreted. It was searched by hand after an incident, so human attention was the bottleneck. Deep learning broke that bottleneck for faces first. In NIST testing, the failure rate of one-to-many face search fell from 4% in 2014 to 0.2% in 2018, a gain NIST attributed to the industry's adoption of convolutional neural networks [[HIS-25](#ref-HIS-25)]. By April 2020 the best algorithm's error rate was 0.08% [[HIS-26](#ref-HIS-26)]. These are best-case results on good-quality portraits. Accuracy varies enormously across vendors and falls substantially on webcam and in-the-wild images [[MMA-26](#ref-MMA-26)].

Scraped face databases grew alongside. Clearview AI claimed 10 billion images in October 2021 and 50 billion by June 2024 [[HIS-27](#ref-HIS-27)]. A 2026 federal contract describes more than 60 billion [[GOV-17](#ref-GOV-17)]. These are vendor claims and have not been audited. Vehicle tracking added another layer. Pew counted 109,577 Flock licence-plate reader nodes mapped in OpenStreetMap in September 2026, which should be read as a lower bound; Flock itself claimed more than 120,000 cameras [[GOV-27](#ref-GOV-27)]. Political pushback is visible but limited: at least 30 US localities had deactivated Flock cameras or cancelled contracts by February 2026 [[GOV-28](#ref-GOV-28)].

## 2.4 The state: intelligence authorities and procurement

### The growth of Section 702

Section 702 authorises warrantless targeting of non-US persons abroad, with compelled assistance from US providers. The incidental collection of Americans' communications, and FBI queries of that data, have been the central controversy. The intelligence community's estimated number of targets rose from 89,138 in 2013 to 291,824 in 2024 [[HIS-09](#ref-HIS-09)]. The reported 2025 figure is 349,823, but it could not be independently confirmed [[HIS-09](#ref-HIS-09); [FOR-19](#ref-FOR-19)]. If accepted, it implies growth of about 3.9 times in twelve years (349,823 / 89,138 = 3.92), or about 12% a year (3.92^(1/12)^ ≈ 1.12). These "targets" are estimates of selector users, not counts of persons.

### Reauthorisation in 2024 and the 2026 lapse

In April 2024 the House passed the Reforming Intelligence and Securing America Act (RISAA) by 273–147, after shortening the reauthorisation from five years to two; an amendment requiring warrants failed on a 212–212 tie [[HIS-03](#ref-HIS-03)]. The Senate passed the bill 60–34 just after the authority's midnight deadline, setting a sunset of 20 April 2026 [[HIS-04](#ref-HIS-04); [GOV-01](#ref-GOV-01)]. What followed in 2026 was the most protracted reauthorisation fight in the authority's history. Table 2.1 sets out the sequence.

**Table 2.1 — Section 702 in 2026**

| Date (2026) | Event | Ledger |
|---|---|---|
| 17 April | Ten-day stopgap passed ahead of the 20 April sunset | GOV-01; HIS-04 |
| 29 April | House votes 235–191 for a three-year renewal with added FBI query oversight but no warrant requirement; a ban on a central bank digital currency is attached to win votes | HIS-05; GOV-05 |
| 30 April | 45-day extension enacted (House 261–111) | HIS-06; GOV-05 |
| 5 June | Senate motion to proceed fails 47–52 | HIS-07; GAP-37 |
| 11 June | House rejects a three-week patch, 198–218 | GOV-02 |
| 12 June | Statute lapses, the first lapse since enactment in 2008; collection continues under court certifications valid to 17 March 2027 | HIS-01; GOV-02; HIS-02; GOV-03 |
| 9 December | Administration's stated deadline for reauthorisation, disputed as a "false deadline" | HIS-08 |
| 16–17 December | House passes a six-month extension to 17 June 2027 by 333–88 | GAP-33; GOV-04; FOR-18 |
| 17–18 December | Senate has not acted; Majority Leader says "we don't have a path forward"; one senator vows to block any extension without a warrant requirement | GAP-35; GOV-04 |

The Senate rejected the April House bill largely because of the currency rider, which the Senate majority leader called a "poison pill" [[HIS-05](#ref-HIS-05)]. The June lapse was reportedly driven by Democratic objections to the appointment of an acting Director of National Intelligence, together with demands for reform votes [[HIS-01](#ref-HIS-01); [GOV-02](#ref-GOV-02)].

The lapse did not stop collection. The intelligence court had approved certifications in March 2026 that run to 17 March 2027 [[HIS-02](#ref-HIS-02); [GOV-03](#ref-GOV-03)]. The administration argued that Congress had to act by 9 December 2026 so that new certifications could be approved in time. The Brennan Center called that a false deadline: on its reading, filing for new certifications automatically extends existing ones [[HIS-08](#ref-HIS-08)]. In December a House rule bundling Section 702 with the defence authorisation bill failed, according to the verification record [[HIS-08](#ref-HIS-08)]. Leaders then cut a planned three-year extension to about six months to win Democratic votes, and the House passed it 333–88 [[GAP-33](#ref-GAP-33)]. A reported "31 December 2029" end date most plausibly describes the earlier three-year draft, though this is unconfirmed [[GAP-34](#ref-GAP-34)]. One outlet, unverified, reports that the compromise requires the administration to declassify a major court opinion on Section 702 abuses [[GAP-38](#ref-GAP-38)]. In the Senate, cloture would need 60 votes [[GAP-35](#ref-GAP-35)]. Experts quoted in December coverage say the court could temporarily extend the current certifications if Congress acts before 17 March 2027 [[GAP-36](#ref-GAP-36)]. As of 18 December 2026, Section 702 remained statutorily lapsed. Senate status may have moved after 17 December and should be re-checked [[GAP-35](#ref-GAP-35)].

<div class="callout"><strong>Key finding.</strong> The 2026 lapse tested the democratic "sunset" lever and found it weak. For six months the statute was lapsed, yet collection continued under pre-approved certifications [[GOV-03](#ref-GOV-03); [HIS-02](#ref-HIS-02)]. The adversarial review's binding conclusion is that the legislative failure had no operational effect. It should not be read as evidence of constraint. Only a statutory warrant requirement, or reauthorisation without one, would be diagnostic.</div>

### Procurement as the growth channel

Since 2020 the main US growth channel for government AI surveillance has been procurement and inter-agency data pooling, not new statutory collection authority; the RISAA provider definition is a partial exception. This is an analytical inference, and it is labelled as such [[GOV-38](#ref-GOV-38)]. Immigration enforcement is the clearest case:

- ICE awarded Palantir about USD 30m in April 2025 to build "ImmigrationOS", which integrates ICE, DHS and external data to prioritise enforcement [[HIS-40](#ref-HIS-40); [GOV-18](#ref-GOV-18)]. A September 2025 renewal brought the total to about USD 60m, and neither party disclosed how many people it tracks or which data sources feed it [[GOV-19](#ref-GOV-19)].
- ICE signed a USD 16.8m contract with LexisNexis in 2021 for an aggregated database [[GOV-20](#ref-GOV-20)], and in September 2025 a contract of up to USD 9.2m with Clearview AI [[GOV-16](#ref-GOV-16)].
- The Mobile Fortify field face-matching app was reportedly used about 100,000 times [[GOV-22](#ref-GOV-22)]. A 2026 ICE document describes local police access to face matching against 250 million or more government records, with photos retained for 15 years [[GOV-23](#ref-GOV-23)].
- ICE also reportedly contracted an AI platform said to scan 8 billion social-media posts a day. That figure is a vendor marketing claim and is unverified [[HIS-41](#ref-HIS-41)].

Constraint has tended to arrive after the fact. In September 2026 a federal appeals court upheld an injunction against the IRS procedure for sharing taxpayer addresses with ICE. By then, about 47,000 addresses had already been disclosed out of about 1.28 million requested [[GOV-24](#ref-GOV-24)].

### Institutional scale, state and commercial

Outside the United States, the Carnegie AI Global Surveillance Index found at least 75 of 176 countries using AI for surveillance in 2019 [[GOV-09](#ref-GOV-09)]. Chinese-linked vendors supplied the technology in 63 countries [[GOV-10](#ref-GOV-10)], and just over half of advanced democracies were users [[GOV-11](#ref-GOV-11)]. A 2022 update, unverified, counts 97 of 179 countries [[GOV-12](#ref-GOV-12)]. London's Metropolitan Police attributed 962 arrests to live facial recognition between September 2024 and September 2025 [[GOV-33](#ref-GOV-33)]. The other side of the ledger is that 14 wrongful US arrests linked to facial recognition had been publicly documented by April 2026 [[GOV-31](#ref-GOV-31)]. That is a floor, because police rarely disclose their use of the technology [[GOV-30](#ref-GOV-30)]. Figure 2 brings together the state and commercial series.

![Fig. 2 — Institutional surveillance capacity at state and commercial scale: Section 702 estimated targets, countries using AI surveillance, US internet advertising revenue and registered data brokers by state registry. Source: canonical verified dataset; hollow markers and light bars denote estimates or values not independently verified (including the 2025 Section 702 count and 2025 advertising revenue).](../charts/fig02_institutional_scale.png)

## 2.5 Machine interpretation arrives

The interpretation layer changed last and fastest. Machine transcription now costs about USD 0.006 per minute, against roughly USD 1.50–1.99 per minute for human services [[HIS-36](#ref-HIS-36)]. Per hour of speech, a worked estimate puts commercial speech recognition at about USD 0.18–1.44, against USD 97–129 for a human, or roughly 70 to 700 times cheaper [[ECO-44](#ref-ECO-44)]. The price of a fixed level of language-model capability fell between 9 and 900 times a year depending on the benchmark [[HIS-37](#ref-HIS-37)]. Later estimates average about 13 times a year, slowing to about 4.7 times a year two years after a capability first appears [[ECO-03](#ref-ECO-03); [ECO-04](#ref-ECO-04)].

Capability moved from recognising content to inferring things about people. In a peer-reviewed study, language models inferred attributes such as location, income and sex from 520 real Reddit profiles with up to 85% top-1 accuracy. They did so at about one-hundredth of the cost and one-240th of the time of human labellers [[HIS-38](#ref-HIS-38); [ECO-27](#ref-ECO-27); [ECO-28](#ref-ECO-28)]. A 2026 pipeline linked pseudonymous accounts to real identities with up to 55–68% recall at 90% precision, depending on paper version, for about USD 1–4 per profile [[ECO-30](#ref-ECO-30); [AGT-07](#ref-AGT-07); [AGT-10](#ref-AGT-10)]. An agent using only public web sources matched three professional investigators for about USD 16 a case, against about USD 284 [[AGT-16](#ref-AGT-16)]. Multimodal models showed in an experimental demonstration that they could predict the location of a private residence from an ordinary photo [[HIS-42](#ref-HIS-42)].

Operational use followed. In February 2025 OpenAI banned a likely PRC-origin cluster that had used its models to market and debug a social-media "listening" tool. The tool's operators claimed it sent protest reports to Chinese security services [[HIS-39](#ref-HIS-39)]. In September 2026 Anthropic described accounts aligned with a PRC municipal security service using its model for "stability maintenance" surveillance [[AGT-31](#ref-AGT-31)]. Regulation also responded. From 2 February 2025 the EU AI Act prohibited untargeted scraping of facial images and, with exceptions, real-time remote biometric identification for law enforcement [[HIS-43](#ref-HIS-43); [REG-13](#ref-REG-13)].

## 2.6 Historical constraints and how AI changes them

The courts recognised the aggregation problem, but answered it narrowly. *Reporters Committee* treated the cost of compilation as itself a privacy protection [[HIS-14](#ref-HIS-14)]. In *United States v. Jones* (2012), police tracked a car by GPS for 28 days and generated over 2,000 pages of data. The majority rested on trespass, while a four-justice concurrence focused on the intrusiveness of long-term monitoring [[HIS-12](#ref-HIS-12)]. *Carpenter* required a warrant for long-term cell-site data [[HIS-13](#ref-HIS-13)]. Agencies' narrow reading of that holding leaves purchased data outside it [[GOV-07](#ref-GOV-07)].

Bankston and Soltani put numbers on the intuition. In 2014 they estimated covert pursuit at about USD 250 an hour for a five-agent foot team, or USD 275 with five cars [[ECO-23](#ref-ECO-23)]. They put GPS tracking at USD 10 an hour over a day, falling to USD 0.36 an hour over a month [[ECO-24](#ref-ECO-24)], and carrier location tracking at USD 0.04–4.17 an hour [[ECO-25](#ref-ECO-25)]. Physical pursuit was therefore about 60 to 6,900 times more expensive than carrier tracking (250 / 4.17 ≈ 60; 275 / 0.04 ≈ 6,875), as derived in the economic synthesis. A single "USD 1.80 per hour" figure for cell tracking, quoted in secondary sources, could not be confirmed and is not used here [[HIS-11](#ref-HIS-11)]. Crucially, their figures priced only the *acquisition* of location data, not its review [[ECO-26](#ref-ECO-26)]. Table 2.2 summarises how each constraint has moved.

**Table 2.2 — The historical constraints on surveillance and their erosion**

| Constraint | Historical mechanism | Evidence of erosion | AI's effect | Status in 2026 |
|---|---|---|---|---|
| Labour | Following a person needed teams of agents | Pursuit at USD 250–275/h vs carrier tracking at USD 0.04–4.17/h [[ECO-23](#ref-ECO-23); [ECO-25](#ref-ECO-25)] | Removes analyst labour from review | Largely gone for location; going for content |
| Storage | Discarding was cheaper than keeping | About USD 0.014/GB [[HIS-30](#ref-HIS-30)] | Little direct effect; raises the value of what is kept | Gone for text and metadata |
| Transcription and interpretation | Humans had to listen, watch and read | Face search error 4% → 0.2% [[HIS-25](#ref-HIS-25)]; speech 70–700× cheaper [[ECO-44](#ref-ECO-44)] | Collapses the cost of reading content | Collapsing since 2018, fastest since 2023 |
| Linkage | Anonymised records were hard to join | 4 points identify 95% [[HIS-18](#ref-HIS-18)]; USD 1–4 deanonymisation [[AGT-10](#ref-AGT-10)] | Turns linkage into a cheap inference | Weak |
| Legal process | Warrants, court orders, sunsets | Purchases bypass *Carpenter* [[GOV-07](#ref-GOV-07)]; collection survived the 702 lapse [[GOV-03](#ref-GOV-03)] | Indirect; makes lawfully held data more revealing | Partially intact, unstable |
| Practical obscurity | Scattered records were costly to compile [[HIS-14](#ref-HIS-14)] | Brokers cover "nearly every U.S. consumer" [[HIS-15](#ref-HIS-15)]; agent dossiers at about USD 100 [[AGT-17](#ref-AGT-17)] | Automates compilation | Eroding fastest of all |

The research team infers that US doctrine from 1989 to 2018 implicitly priced privacy at the cost of compiling and observing data. On that reading, AI removes the remaining cost, interpretation, and leaves lawfully held data open to inference [[HIS-44](#ref-HIS-44)]. The verifier cautions that this overstates the gap. *Carpenter*'s reasoning on aggregation, and some state laws, already reach inferences in part [[HIS-44](#ref-HIS-44)].

## 2.7 The five transitions

The evidence supports describing the period as five linked transitions. Figure 3 sets them against the stages of the surveillance pipeline.

![Fig. 3 — From mass data collection to mass data interpretation: each stage removed the binding constraint of the previous one, and AI's distinctive contribution is the collapse of interpretation cost rather than new collection. Source: conceptual synthesis of the claim ledger [[HIS-25](#ref-HIS-25); [AGT-07](#ref-AGT-07); [AGT-10](#ref-AGT-10); [AGT-17](#ref-AGT-17)]; stage dates are approximate eras, and the dashed stage is a forecast.](../charts/fig03_collection_to_interpretation.png)

**1. From mass collection to mass interpretation.** Until about 2015, states and platforms collected far more than they could analyse. Face recognition gains from 2014 to 2018 [[HIS-25](#ref-HIS-25)], cheap transcription [[ECO-44](#ref-ECO-44)] and language-model inference since 2023 [[HIS-38](#ref-HIS-38)] moved the bottleneck from collection to interpretation. The cost studies of the previous decade had not even priced review [[ECO-26](#ref-ECO-26)]. The resulting outputs are *inferences*, probabilistic estimates of attributes, not observed facts.

**2. From reactive investigation to continuous monitoring.** CCTV was historically reviewed after an incident. Licence-plate networks with more than 100,000 mapped nodes [[GOV-27](#ref-GOV-27)], routine live facial recognition [[GOV-33](#ref-GOV-33)] and real-time social-media "listening" tools [[HIS-39](#ref-HIS-39)] reverse that order. They screen continuously, and investigation follows from an alert.

**3. From human analysis to autonomous analysis.** Integrated targeting platforms such as ImmigrationOS automate triage that once needed analysts [[GOV-18](#ref-GOV-18); [GOV-19](#ref-GOV-19)]. In research settings, agents now build profile dossiers for about USD 100 each [[AGT-17](#ref-AGT-17)]. In 16 of 20 benchmark cases, an agent identified the correct person even though no one had asked it to [[AGT-14](#ref-AGT-14)]. How much autonomy deployed government systems actually have is not publicly documented; that part is a judgement, not a finding.

**4. From retrieval to inference.** Classic surveillance retrieved stored records, such as who called whom. Current systems derive facts that were never recorded: a home location from a photograph [[HIS-42](#ref-HIS-42)], or a real identity from pseudonymous writing [[AGT-07](#ref-AGT-07)]. Inference carries error that retrieval did not. At 0.1% prevalence, a classifier with 95% sensitivity and a 1% false-positive rate is right on only about 8.7% of its flags [[AGT-38](#ref-AGT-38)].

**5. From contemporaneous to retrospective extraction.** Cheap storage and long retention mean that data collected under one interpretive capability can be re-read later with a better one, with no new collection event [[HIS-45](#ref-HIS-45)]. This is an analytical inference and is unverified. Its preconditions are documented: scraped image stores reported at tens of billions of images [[HIS-27](#ref-HIS-27); [GOV-17](#ref-GOV-17)], 15-year retention of field photos [[GOV-23](#ref-GOV-23)], and intelligence holdings of commercial data whose size is unknown even to the agencies holding it [[HIS-10](#ref-HIS-10)].

<div class="callout warn"><strong>Evidence caution.</strong> Mass observation, data brokerage and face identification largely pre-date generative AI [[HIS-18](#ref-HIS-18); [HIS-25](#ref-HIS-25); [HIS-15](#ref-HIS-15)]. The ledger's documented harms in democracies run mainly through collection, data sale and classical face recognition [[GOV-31](#ref-GOV-31); [COR-37](#ref-COR-37); [GOV-24](#ref-GOV-24)]. Operational surveillance driven by language models is documented so far only for authoritarian actors [[AGT-31](#ref-AGT-31)]. For democracies, the harm from AI inference is a well-grounded forecast, not yet an observed fact.</div>

## 2.8 Conclusion

By 2026 the frictions that once protected ordinary people had fallen in a clear order. Storage and collection costs went first, then aggregation, and interpretation is now going. Legal process and institutional limits remain the main constraints. The 2026 Section 702 episode shows how unstable those constraints are: a statute lapsed for six months while collection continued [[HIS-01](#ref-HIS-01); [GOV-03](#ref-GOV-03)]. The rest of this report examines what follows when the last friction, the cost of interpretation, approaches zero, and who captures the gains.


# 3. AI and the Declining Cost of Intelligence Extraction

Most of the machinery of surveillance was cheap well before generative AI. Cameras, advertising telemetry, broker files and carrier location records were already deployed and largely paid for. What remained expensive was the last step: a person had to listen, read, watch and reason about what had been collected. In 2014 Bankston and Soltani priced covert physical pursuit at about USD 250–275 per target-hour, and carrier-assisted location tracking at USD 0.04–4.17 per hour. Their figures explicitly covered only *acquiring* the data, not reviewing or using it [[ECO-23](#ref-ECO-23); [ECO-25](#ref-ECO-25); [ECO-26](#ref-ECO-26)]. Schneier put the same point directly: spying was limited by the need for human labour [[ECO-31](#ref-ECO-31)].

This chapter measures how far AI has removed that limit. It keeps two distinctions throughout. The first is between what AI **observes**, meaning what is physically present in its input (pixels, waveforms, text), and what it **infers** probabilistically about things nobody disclosed. The second is between the strength of the evidence: confirmed measurements, peer-reviewed results, informal demos, worked estimates, and forecasts. Every figure carries a claim identifier from the project's independently fact-checked ledger, and the conclusions reflect the corrections made during adversarial review.

## 3.1 The cost per unit analysed

The price of a *fixed level* of language-model capability has fallen by roughly an order of magnitude a year, though published estimates measure different slices of the market and should not be collapsed into one rate. Epoch AI found declines of 9x to 900x a year depending on the benchmark threshold [[ECO-01](#ref-ECO-01)], and about 40x a year for GPT-4-level performance on PhD-level science questions [[ECO-02](#ref-ECO-02)]. Its September 2026 study, averaging five benchmarks, found about 47% a quarter, or roughly 13x a year [[ECO-03](#ref-ECO-03)]. a16z estimated about 10x a year [[ECO-05](#ref-ECO-05)], and the Stanford AI Index measured a more-than-280-fold fall at GPT-3.5 level between November 2022 and October 2024 [[ECO-06](#ref-ECO-06)]. All of these are estimates of price at constant capability.

Two qualifications determine what these curves mean for surveillance. First, most surveillance work (transcription, entity extraction, attribute guessing, summarisation) runs on mature capability, where the decline is slower. Epoch finds about 66% a quarter (~75x a year) for newly state-of-the-art capability, slowing to about 32% a quarter (~4.7x a year) two years later [[ECO-04](#ref-ECO-04)]. The report therefore uses **3–5x a year** as its planning range and treats 13x as an upper bound; the adversarial review withdrew 13x as a central rate. On that basis the ledger's corrected forecast puts the further fall in raw compute cost for a given corpus at roughly 20x over two years for mature capability [[ECO-48](#ref-ECO-48), forecast].

Second, only part of the decline is algorithmic. MIT FutureTech puts pure algorithmic efficiency at about 3x a year, with the rest coming from hardware and price competition, and notes that the cost of *running frontier models* per task has nonetheless risen roughly exponentially, because reasoning models use many more tokens [[ECO-08](#ref-ECO-08)]. Commodity interpretation is collapsing in price; bespoke frontier reasoning about a single target is not. The flagship model at the centre of the December 2026 debate, GPT-6.3 Astra, is priced at USD 8 per million input tokens and USD 40 per million output tokens [[MMA-02](#ref-MMA-02)], which is 80 times the input price of Gemini 2.5 Flash-Lite (8 / 0.10 = 80) [[ECO-12](#ref-ECO-12)].

![Fig. 4 — The declining cost of intelligence extraction: language-model prices at fixed capability, machine versus human transcription, and the 2014 cost of location tracking, on log scales. Source: canonical verified dataset (ECO workstream); 2014 tracking costs are not inflation-adjusted.](../charts/fig04_cost_decline.png)

## 3.2 Human versus AI efficiency: the cost ladder

The table below, taken from the economic synthesis, sets out unit costs from observation (turning signals into text) through inference (attributes and identity) to the full investigative product. Human costs use US median wages without overhead (court reporters at USD 32.36 an hour, police at USD 37.15) [[ECO-21](#ref-ECO-21); [ECO-22](#ref-ECO-22)], so fully loaded costs would widen every ratio. The ratio is human cost divided by AI cost.

| # | Task (unit) | Human cost (USD) | AI cost (USD) | Ratio (central; range) | Evidence status | Claims |
|---|---|---|---|---|---|---|
| 0 | *Pre-AI anchor:* location tracking per target-hour (2014 USD) | 250–275 (pursuit team) | 0.04–4.17 (carrier tracking, 1 month) | not AI; ~60x–6,900x | Historical estimate | [[ECO-23](#ref-ECO-23); [ECO-25](#ref-ECO-25)] |
| 1 | Transcribe 1 h of speech | 119.40 (Rev); 97–129 in-house | 0.36 (whisper-1); 0.18–1.44 across APIs | **332x**; 67x–719x | Demonstrated list prices; observation | [[ECO-15](#ref-ECO-15); [ECO-16](#ref-ECO-16); [ECO-18](#ref-ECO-18); [ECO-19](#ref-ECO-19); [ECO-20](#ref-ECO-20); [ECO-44](#ref-ECO-44)] |
| 2 | Analyse a 1 h transcript into a profile | 55.73–75 (1.5 analyst-h, assumed) | 0.002–0.14 | **~1,600x**; ~400x–37,500x | Estimate; task size assumed | [[ECO-45](#ref-ECO-45)] |
| 3 | Review 1 h of video (observation layer) | ≥55.73 | 0.19–0.39 (Gemini 2.5 Flash); ~6 (Rekognition); ~8.32 (Astra input) | **~143x**; ~7x–293x | Estimate | [[ECO-22](#ref-ECO-22); [ECO-41](#ref-ECO-41); [ECO-42](#ref-ECO-42); [MMA-02](#ref-MMA-02)] |
| 4 | Infer attributes from 1,000 posts | 30–37.15 | 0.006–0.08 | **~450x**; ~360x–6,400x | Estimate; inference | [[ECO-46](#ref-ECO-46)] |
| 5 | Attribute inference, real Reddit profiles | — | — | **100x cost, 240x time** | Demonstrated (ICLR 2024) | [[ECO-27](#ref-ECO-27); [ECO-28](#ref-ECO-28)] |
| 6 | Agentic profile of a pseudonymous user | 30 (~1 h) | 0.59 (~30 s) | **~51x** | Paper; **unverifiable** in ledger | [[AGT-06](#ref-AGT-06); [ECO-29](#ref-ECO-29)] |
| 7 | Deanonymise a pseudonymous account | 50–200 (assumed) | 1–4 | **~50x**; 12.5x–200x | Accepted paper, snippet-verified, closed-world | [[ECO-30](#ref-ECO-30); [AGT-10](#ref-AGT-10); [AGT-07](#ref-AGT-07)] |
| 8 | Link an interview transcript to a named scientist | no comparator | <0.50, ~4 min (25% success) | n/a | Single study | [[AGT-11](#ref-AGT-11)] |
| 9 | Investigator-grade case (88 questions) | 284 (professional investigators) | 16 | **17.9x** | Preprint demo; n = 3 investigators, 7 volunteers | [[AGT-16](#ref-AGT-16); [PET-34](#ref-PET-34)] |
| 10 | Full dossier (reportedly ~12,800 words, 12 photos; unconfirmed) | ~1,115 (30 h × 37.15) | ~100 | **~11x** | AI cost demonstrated; human baseline self-estimated | [[AGT-17](#ref-AGT-17)] |
| 11 | Reassemble shredded documents | ~600 person-hours (DARPA 2011) | ~20 min model + 1.5 h manual layout | not like-for-like | Demo; **unverifiable** | [[MMA-12](#ref-MMA-12); [MMA-13](#ref-MMA-13)] |
| 12 | Lip-reading; covered-hand PIN inference | lip-readers 86–93% word error; PIN observers 7.92% | see §3.3 and §3.10 | capability substitution, not cost | Contested demo; peer-reviewed (PIN) | [[MMA-05](#ref-MMA-05); [MMA-06](#ref-MMA-06); [MMA-15](#ref-MMA-15); [MMA-21](#ref-MMA-21)] |
| 13 | Transcribe and summarise 1 h/day for 1 million people for a year | ~63.9bn | ~135m | **~473x** | Theoretical | [[ECO-15](#ref-ECO-15); [ECO-45](#ref-ECO-45)] |

*Arithmetic.* Row 1: 119.40 / 0.36 = 332; range 97.08 / 1.44 = 67 to 129.44 / 0.18 = 719 [[ECO-44](#ref-ECO-44)]. Row 3: 1.5 h × 37.15 = 55.73; Astra input is ~1.04 million tokens per video-hour × USD 8 per million = 8.32, excluding audio and output tokens [[ECO-41](#ref-ECO-41)]. Row 10: 30 × 37.15 = 1,114.50; 1,114.50 / 100 = 11.1. Row 13: (0.36 + 0.01) × 1,000,000 × 365 = USD 135m, against 175 × 1,000,000 × 365 = USD 63.9bn; 63,875 / 135 ≈ 473. Row 0: 250 / 4.17 ≈ 60 and 275 / 0.04 ≈ 6,875.

Three patterns stand out. First, **the advantage shrinks as tasks become more complex.** Pure transcription and narrow inference show two to four orders of magnitude; agentic end-to-end investigation shows one to two (about 11x–50x). The measured end-to-end range is **about 11x to 100x** [[AGT-17](#ref-AGT-17); [AGT-16](#ref-AGT-16); [ECO-28](#ref-ECO-28)]; ratios of several hundred or more appear only in estimates that assume task sizes and analyst hours [[ECO-45](#ref-ECO-45)] or in pure transcription at list prices [[ECO-44](#ref-ECO-44)]. Agents consume more tokens, about 4x those of chat for one agent and about 15x for multi-agent systems [[AGT-27](#ref-AGT-27)], and they replace the cheapest human work least completely.

Second, **absolute price matters more than the ratio.** Even an 11x advantage changes behaviour when the unit cost is USD 1–4 to unmask a pseudonymous account [[ECO-30](#ref-ECO-30)] or about USD 100 for a full dossier [[AGT-17](#ref-AGT-17)]. At these prices targeting no longer has to be rationed. The authors of the leading deanonymisation study make exactly this point: the risk is scale, not superhuman skill [[ECO-30](#ref-ECO-30)].

Third, **some capabilities are new goods rather than cheaper old ones.** Unaided human lip-readers have word error rates of 86–93% on unconstrained speech [[MMA-21](#ref-MMA-21)], so there was no human market to undercut. Here the right economic framing is the price of a previously unavailable good, and that supply curve is still immature.

![Fig. 5 — Worked estimates of human versus AI cost per intelligence task, showing ratios from roughly 140x to about 1,600x on narrow observation and inference tasks. Source: canonical dataset human_vs_ai_cost_worked_estimate; all values are estimates from list prices and wage data, not measurements.](../charts/fig05_human_vs_ai_cost.png)

## 3.3 Multimodal inference economics

Machine *observation* is now close to a commodity where the signal is good. The best speech recognisers average about 5.3–5.6% word error on a public English leaderboard [[MMA-38](#ref-MMA-38)], at USD 0.36 per audio hour for whisper-1 [[MMA-37](#ref-MMA-37)]. The failure mode is fabrication rather than omission: about 1% of Whisper transcripts contained entire hallucinated phrases or sentences, 38% of them harmful [[MMA-39](#ref-MMA-39)]. Video is more expensive but still cheap. One hour at default resolution is about 1.04 million tokens, or USD 0.19–0.39 of input on Gemini 2.5 Flash [[ECO-41](#ref-ECO-41)]; Amazon Rekognition lists stored-video face analysis at about USD 6 an hour [[ECO-42](#ref-ECO-42)].

Face identification is the most mature multimodal capability. NIST's best 1:N mugshot-search failure rate fell from about 4% in 2014 to 0.2% in 2018 [[MMA-24](#ref-MMA-24); [HIS-25](#ref-HIS-25)], and on good-quality portraits the best algorithms approach a 0.1% miss rate in 12-million-person galleries [[MMA-25](#ref-MMA-25)]. These are best-case figures: accuracy varies enormously by vendor and falls substantially on webcam and in-the-wild imagery [[MMA-26](#ref-MMA-26)], and false-positive rates vary by factors of 10 to over 100 across demographic groups [[MMA-27](#ref-MMA-27)].

Lip-reading illustrates the gap between benchmark and street. The best visual-only word error rate on the LRS3 benchmark is 12.8% [[MMA-18](#ref-MMA-18)], down from 58.9% in 2018 [[MMA-19](#ref-MMA-19)]. On a fresh in-the-wild test set built the same way, the best model degraded from 19.1% to 38.6% [[MMA-20](#ref-MMA-20)]. A 2014 study found automatic lip-reading highly unlikely to work below about four pixels of lip separation [[MMA-23](#ref-MMA-23)]. Following review, this report treats that threshold as a likely limit for legacy low-resolution footage, not a law of physics; it does not bind close-range capture such as camera glasses, of which more than 7 million were sold in 2025 [[FOR-34](#ref-FOR-34)].

Image geolocation is genuine *inference* and is weaker. Bellingcat's 500 tests found only three OpenAI reasoning models beat Google Lens, and not by much [[MMA-29](#ref-MMA-29)]. Anthropic reported a 37.0 km median error with 23.7% of 6,000 photos within 1 km, a lab self-report with no same-photo human baseline [[MMA-30](#ref-MMA-30)]. Models perform poorly on generic street imagery but reach 61% on social-media-style images [[MMA-33](#ref-MMA-33)], and accuracy is lower in less-developed regions [[MMA-32](#ref-MMA-32)].

## 3.4 Historical and automated analysis

Because interpretation was the expensive step, cheap interpretation acts *retroactively*. An archive gathered when reading it was unaffordable can be re-read by a later model without any new collection event (analytical inference; [[HIS-45](#ref-HIS-45)], unverifiable). US doctrine recognised a privacy interest in the "practical obscurity" of compiled records whose components were individually public [[HIS-14](#ref-HIS-14)]; that protection rested on cost, and cost is what has changed. Transcribing and analysing an hour of captured speech now costs about the same as one target-hour of GPS tracking did in 2014, although the units differ [[ECO-47](#ref-ECO-47)].

The stores that matter are deliberately retained and growing. Clearview claims its scraped face database grew from 10 billion images in October 2021 to 50 billion in June 2024 [[HIS-27](#ref-HIS-27)], and a vendor description in a 2026 federal contract cites more than 60 billion [[GOV-17](#ref-GOV-17)]. These are unaudited company figures; on their face they imply growth of about 1.8x a year (5^(1/2.67)^ ≈ 1.83). The theoretical ceiling is illustrated by row 13 of the cost ladder: transcribing and summarising one hour a day of speech for a million people would cost about USD 135m a year in model inference. That figure leaves out acquisition, engineering, storage, false-positive review and legal process. It is the marginal cost of analysis, not of a programme.

## 3.5 Cross-platform correlation

Linking identities across platforms is where large language models add something classical methods lacked. Lermen and colleagues built a pipeline that extracts identity-relevant features from a pseudonymous user's posts, searches a candidate pool and reasons over the top matches. It reaches up to 55% recall at 90% precision (first version) or up to 68% (later version), against near 0% for the best non-LLM baseline, at an estimated USD 1–4 per profile [[ECO-30](#ref-ECO-30); [AGT-07](#ref-AGT-07); [AGT-10](#ref-AGT-10)]. In an agentic setting it reportedly identified 226 of 338 targets with 25 wrong answers and about 86 abstentions [[AGT-08](#ref-AGT-08)]. Raising reasoning effort reportedly lifted recall from 26.3% to 54.2% (unverified) [[AGT-09](#ref-AGT-09)].

These are closed-world results: every target had a true match in the pool, and the authors evaluated on accounts that users had themselves linked. Open-world precision would likely be lower, with errors falling disproportionately on people with sparse or atypical footprints [[AGT-39](#ref-AGT-39)]. Classical linkage was already powerful: four location points uniquely singled out 95% of 1.5 million people in 2013 [[HIS-18](#ref-HIS-18)], and on the Netflix Prize data a classical baseline re-identified 56.0% of identities against 79.2% for LLM agents [[AGT-13](#ref-AGT-13)]. AI is an accelerant of an older collapse in anonymity, and its distinctive addition is pseudonym-to-identity linkage from unstructured text.

Two further results matter for governance. Off-the-shelf models with web search linked 6 of 24 flagged interview transcripts to specific scientists for under USD 0.50 each, bypassing safeguards by decomposing the task into benign steps [[AGT-11](#ref-AGT-11)]. And on the InferLink benchmark, an agent identified the correct individual in 16 of 20 cases when no re-identification had been requested [[AGT-14](#ref-AGT-14)]. With n = 20, the 95% interval is roughly 56–94%, and the model variant is unspecified. Re-identification can emerge as a side effect of an ordinary analysis request.

## 3.6 Long context and memory

Long context and persistent memory reduce the *fixed* cost of building and maintaining a profile, which was previously paid in analyst hours. Advertised context windows grew from 2,048 tokens in 2020 to 1–2 million in 2024 [[AGT-20](#ref-AGT-20)], and Meta claimed 10 million for Llama 4 Scout [[AGT-21](#ref-AGT-21)]. A person's entire public posting history can now fit in one prompt. Usable context is smaller than advertised: performance degrades as input length grows, and providers initially served Llama 4 Scout at 128,000–328,000 tokens [[AGT-22](#ref-AGT-22)].

Memory turns the assistant itself into a store. Since April 2025 ChatGPT memory has drawn on all past chats [[AGT-41](#ref-AGT-41)], and GPT-6.3 Astra adds a "Persistent mode" for tasks reported to run up to 24 hours [[MMA-01](#ref-MMA-01)]. The privacy question then shifts from what an agent can find out about third parties to what the operator holds about its own user. That store can be breached, subpoenaed or compelled.

## 3.7 Agents and continuous operation

Agents convert a sequence of human investigative steps into one automated product. A December 2026 preprint found that an agent using only public web sources matched the final score of three professional private investigators on 88 questions about 7 consenting volunteers, for about USD 16 against USD 284 per case, a 17.9x ratio (95% CI 13.6–24.5) [[AGT-16](#ref-AGT-16)]. In a field study, agent-written dossiers on about 140 volunteers cost about USD 100 each and reviewers rated accuracy 8.2 out of 10; reported figures of some 12,800 words and 12 photos per dossier, and of 80% finding at least one surprising or shocking disclosure, could not be confirmed [[AGT-17](#ref-AGT-17)]. These results are snippet-verified and unreplicated, with small samples, and accuracy was rated by the subjects themselves.

Agent capability is rising fast. METR's 2025 study found the length of tasks that frontier agents complete with 50% reliability doubling about every 7 months [[AGT-24](#ref-AGT-24)]; its Q4 2026 update estimates about 3.61 months (95% CI 2.08–4.94) [[AGT-25](#ref-AGT-25)], or roughly 10x a year (2^(12/3.61)^ ≈ 10). Naive extrapolation reaches the suite's 200-hour ceiling around July 2027 [[AGT-43](#ref-AGT-43), forecast]. These are software tasks, not open-source intelligence tasks, and the intervals at the top end are very wide. Continuous monitoring is mostly many short tasks (check a feed, extract changes, update a file), which are already well within current horizons; horizon growth matters most for open-ended investigation (analytical inference).

Reliability is the counterweight. A chain of 100 steps each 99% reliable is fully correct only about 37% of the time [[AGT-37](#ref-AGT-37)]. One benchmark agent succeeded on about 61% of single retail tasks but below about 25% when required to succeed on all of 8 repeated trials [[AGT-35](#ref-AGT-35)]. New red-team attacks raised agent-hijacking success from 11% to 81% [[AGT-36](#ref-AGT-36)], so a monitoring agent reading hostile web content can be steered. The wearable loop shows how components chain: in 2024 two students streamed smart-glasses video through face search and an LLM to people-search sites, obtaining strangers' names and addresses in near real time, with no accuracy metrics published [[AGT-18](#ref-AGT-18)].

## 3.8 Intelligence per token

Price per token is the wrong unit for surveillance economics. What matters is useful, correct inference per dollar. On that measure, two forces pull in opposite directions. Token prices at fixed capability fall quickly (§3.1). But the tasks that generate the most surveillance value consume more tokens per answer: agents use about 4x and multi-agent systems about 15x the tokens of chat [[AGT-27](#ref-AGT-27)], and reasoning models drive frontier per-task cost up rather than down [[ECO-08](#ref-ECO-08)]. Analysing the same one-hour transcript costs about USD 0.002 on a small model and USD 0.04–0.14 on a frontier model with reasoning overhead [[ECO-45](#ref-ECO-45)], a spread of up to 70x (0.14 / 0.002) for one task.

The evidence suggests more reasoning per target buys accuracy where the task is genuinely inferential. Deanonymisation recall reportedly roughly doubled with higher reasoning effort [[AGT-09](#ref-AGT-09), unverified], and The Verge's handwriting reconstruction reportedly succeeded only at high reasoning effort, a secondary detail the ledger could not confirm [[MMA-08](#ref-MMA-08)]. The practical consequence is a two-tier market. Commodity interpretation at population scale runs on cheap, mature models whose price falls 3–5x a year. Bespoke inference about a chosen target runs on frontier reasoning whose per-task cost is not falling. For that reason this report, following the adversarial review, does not apply token-price deflation to the per-task cost of agentic investigation.

## 3.9 Classifying the capabilities

The table below sorts the main privacy-relevant capabilities by evidence strength, and records whether the AI is observing or inferring. "Peer-reviewed" includes accepted conference papers and official benchmarks; several 2026 results were verified only from search snippets.

| Capability | Observe or infer | Evidence class | Key figures | Claims |
|---|---|---|---|---|
| Speech transcription | Observe | Demonstrated (peer-reviewed / benchmark) | ~5.3–5.6% word error; ~1% hallucination | [[MMA-38](#ref-MMA-38); [MMA-39](#ref-MMA-39)] |
| Face identification, good-quality images | Observe and match | Demonstrated (peer-reviewed / benchmark) | ~0.1% miss in 12m gallery; worse in the wild | [[MMA-25](#ref-MMA-25); [MMA-26](#ref-MMA-26)] |
| Attribute inference from text | Infer | Demonstrated (peer-reviewed) | up to 85% top-1 on a curated set; anonymisation ineffective | [[ECO-27](#ref-ECO-27); [AGT-01](#ref-AGT-01); [AGT-03](#ref-AGT-03)] |
| Pseudonym deanonymisation | Infer | Demonstrated (accepted paper, closed-world) | 55–68% recall at 90% precision; USD 1–4 | [[ECO-30](#ref-ECO-30); [AGT-07](#ref-AGT-07); [AGT-10](#ref-AGT-10)] |
| Record linkage (Netflix Prize) | Infer | Demonstrated (peer-reviewed) | 79.2% vs 56.0% classical | [[AGT-13](#ref-AGT-13)] |
| Unrequested re-identification | Infer | Demonstrated (benchmark, n = 20) | 16 of 20 | [[AGT-14](#ref-AGT-14)] |
| Covered-hand PIN inference | Infer | Demonstrated (peer-reviewed) | 30% within three tries vs 7.92% for humans | [[MMA-15](#ref-MMA-15)] |
| Lip-reading, benchmark | Observe, then infer words | Demonstrated (peer-reviewed); weak in the wild | 12.8% word error on LRS3; 38.6% on fresh video | [[MMA-18](#ref-MMA-18); [MMA-20](#ref-MMA-20)] |
| Agentic investigation and dossiers | Infer | Demonstrated (informal: preprint, small n) | 17.9x cost ratio; USD 100 dossier | [[AGT-16](#ref-AGT-16); [AGT-17](#ref-AGT-17)] |
| Face-to-address via smart glasses | Observe, match, infer | Demonstrated (informal demo) | no accuracy published | [[AGT-18](#ref-AGT-18)] |
| Handwriting from pen motion | Observe trajectory, infer letters | Demonstrated (informal; reproduced once) | reproduced by The Verge | [[MMA-08](#ref-MMA-08); [MMA-42](#ref-MMA-42)] |
| Home geolocation from a photo | Infer | Demonstrated (informal: n = 50, hand-picked) | 60% within one mile | [[AGT-15](#ref-AGT-15)] |
| Population-scale transcription and analysis | Both | Theoretical | ~USD 135m a year, marginal cost only | [[ECO-15](#ref-ECO-15); [ECO-45](#ref-ECO-45)] |
| Lip-reading at stadium or CCTV distance | Infer | Speculative | no ground truth; resolution-limited | [[MMA-40](#ref-MMA-40); [MMA-23](#ref-MMA-23)] |
| Cameras + face ID → name, email, location, passwords, conversations at scale | All | Speculative | each link shown only in isolation | [[AGT-18](#ref-AGT-18); [ECO-30](#ref-ECO-30); [MMA-09](#ref-MMA-09)] |

![Fig. 6 — Capability evidence: lip-reading benchmark error, NIST face-identification error, agent time horizons and inference or deanonymisation accuracy. Source: canonical verified dataset; benchmark results are not in-the-wild accuracy, and hollow markers denote estimates or unverified values.](../charts/fig06_capability_evidence.png)

## 3.10 The viral demos: an evidence-graded assessment

The December 2026 debate was framed by Max Fisher's video "AI Probably Just Killed Privacy Forever" and the demos it drew on, which followed the release of GPT-6.3 Astra on 11 December [[MMA-01](#ref-MMA-01)]. The project could not locate the video itself; its content was mapped from matching demos and Fisher's public post. Each demo is graded below.

| Demo | Claim | What independent evidence shows | Grade |
|---|---|---|---|
| Lip-reading a courtside couple | "Full conversations" from muted clips | The clip was of the Indiana Pacers (NBA) couple, not a baseball game [[MMA-04](#ref-MMA-04), unverifiable]. No reference audio exists, and the couple had discussed the exchange publicly, so outputs cannot be checked and may match context rather than lips [[MMA-40](#ref-MMA-40)]. Blind test: 15 of 184 words (8.2%) correct unaided [[MMA-05](#ref-MMA-05)]; about one-third in another test [[MMA-07](#ref-MMA-07)]; 71.7% only when Astra orchestrated four open-source lip-reading models on close footage [[MMA-06](#ref-MMA-06)] | Over-claimed; unverified |
| Handwriting from pen motion | Text reconstructed from video of writing | Reproduced by The Verge on short sentences [[MMA-08](#ref-MMA-08)]; peer-reviewed precedent reports up to 79.5% (unverified) [[MMA-17](#ref-MMA-17)]. The Meghan Markle demo is weak evidence because her 2019 condolence message was publicly reported and could be recalled from training data [[MMA-11](#ref-MMA-11), unverifiable; [MMA-42](#ref-MMA-42)] | Most credible of the set |
| Phone PIN from finger motion | Correct PIN in top-10 guesses in 4 of 5 clips | n = 5, no published protocol, prompts or footage [[MMA-09](#ref-MMA-09)]; The Verge's attempt produced essentially random guesses [[MMA-08](#ref-MMA-08)]. Peer-reviewed covered-hand work reached 30% of 5-digit ATM PINs within three tries [[MMA-15](#ref-MMA-15)] | Unreplicated; the underlying risk is real |
| Shredded documents | Four cross-cut documents reassembled in ~20 minutes | Unverifiable demo; laying out and scanning took about 1.5 hours by hand, and no side-by-side with originals was published [[MMA-12](#ref-MMA-12)]. DARPA's 2011 challenge needed ~600 person-hours [[MMA-13](#ref-MMA-13)] | Change in cost and generality, not in kind |
| Claude refused | A rival model declined the passcode task | Disputed accounts of a second run [[MMA-10](#ref-MMA-10), unverifiable]. Astra reportedly refused, then complied after the tester asserted the footage was not private [[GAP-54](#ref-GAP-54), unverifiable] | Unverifiable |

The PIN result deserves arithmetic, because the right chance baseline is not uniform guessing. Real PIN choice is skewed, and the ten most common 4-digit PINs cover roughly 15–20% of real PINs [[MMA-41](#ref-MMA-41)]. With per-clip probability *p*, the chance of at least four successes in five clips is 5p⁴(1 − p) + p⁵. At p = 0.15 that is 5 × 0.000506 × 0.85 + 0.000076 ≈ 0.22%; at p = 0.20 it is 0.0064 + 0.00032 ≈ 0.67%. If genuine, 4 of 5 is well above chance. But with five clips, no protocol, possible selection and a failed independent reproduction, it remains an unreplicated demo. The realistic PIN threat is also older and human: shoulder-surfing followed by phone theft.

![Fig. 7 — Viral demos compared with measured results on privacy-relevant inference tasks. Source: canonical dataset privacy_inference_task_accuracy_comparison; metrics differ by task and are not comparable across rows, and the 2026 Astra and Gemini rows are informal tests (n = 5 clips; n = 184 words).](../charts/fig07_demo_vs_measured.png)

The video got the direction right and the specifics wrong. It over-claimed the spectacular visual capabilities and left out the mature ones. **Text-based inference and deanonymisation are the better-evidenced threat**, for five reasons. They are measured in peer-reviewed or accepted papers on real data, with baselines [[ECO-27](#ref-ECO-27); [AGT-13](#ref-AGT-13); [ECO-30](#ref-ECO-30)]. Their costs are measured, not asserted [[ECO-28](#ref-ECO-28); [AGT-10](#ref-AGT-10)]. They face no physical capture limit: text is observed perfectly, already public and often already aggregated, whereas video inference is bounded by pixels, angle and distance [[MMA-23](#ref-MMA-23); [MMA-20](#ref-MMA-20)]. Existing defences fail against them, since state-of-the-art anonymisation did not prevent attribute inference [[AGT-03](#ref-AGT-03)]. And they now run inside agents that can re-identify without being asked [[AGT-14](#ref-AGT-14)] and assemble dossiers for about USD 100 [[AGT-17](#ref-AGT-17)]. The qualifications remain: these accuracy figures come from curated sets and closed-world pools, and they are upper bounds on in-the-wild performance [[AGT-01](#ref-AGT-01); [AGT-39](#ref-AGT-39)].

<div class="callout warn"><strong>Evidence caution.</strong> Viral demos can shape behaviour even when they fail blind tests, because chilling effects depend on perceived capability rather than measured capability [[MMA-04](#ref-MMA-04), unverifiable; [MMA-05](#ref-MMA-05)]. Over-claiming spectacular capabilities and under-claiming mature ones both distort policy priorities.</div>

## 3.11 Do falling costs make previously impractical surveillance viable?

The answer depends on who is surveilling. For **established programmes**, the interpretation barrier has already gone, so further price falls matter less than the headline rates suggest. Compute is now a small share of programme cost. If compute is a share *c* of cost and its price falls by a factor *k*, affordable volume rises by 1 / ((1 − c) + c / k). With an assumed c = 10% and k = 4.7, that is 1 / (0.90 + 0.021) ≈ 1.09, about 9% more volume; at c = 1% the gain is under 1%. These shares are illustrative. For scale, analysing 10 million one-hour transcripts costs USD 20,000 to 1.4 million (10,000,000 × 0.002 to 10,000,000 × 0.14) [[ECO-45](#ref-ECO-45)], against an ICE contract with Palantir worth about USD 60m [[GOV-19](#ref-GOV-19)]. Compute is now a non-binding input. What limits established programmes is data access, law, retention and the human cost of acting.

For **new entrants**, the change is categorical. Small agencies, employers, stalkers and extortionists began with no analytic capacity, so a USD 1–4 unmasking [[AGT-10](#ref-AGT-10)] or a USD 16–100 investigation [[AGT-16](#ref-AGT-16); [AGT-17](#ref-AGT-17)] is a new good, not a cheaper one. For them, compute was the whole cost. As a theoretical illustration only, USD 60m at list prices would buy about 600,000 agent-built dossiers (60,000,000 / 100) or 15–60 million deanonymisation attempts. Criminal use is unmeasured and partly invisible, because open-weight models and task decomposition evade lab refusals and leave no trace [[REG-39](#ref-REG-39)].

Cheap interpretation also shifts error onto people. In a derived, closed-world illustration, running the published deanonymisation pipeline over one million profiles at 55–68% recall and 90% precision would correctly name 550,000–680,000 people and wrongly name about 61,000–76,000 (550,000 / 0.9 − 550,000; 680,000 / 0.9 − 680,000), for about USD 1–4m [[ECO-30](#ref-ECO-30); [AGT-07](#ref-AGT-07); [AGT-10](#ref-AGT-10)]. Base rates bite harder for rare traits: at 0.1% prevalence, a classifier with 95% sensitivity and a 1% false-positive rate is wrong on about 91% of its flags [[AGT-38](#ref-AGT-38)]. Error restrains surveillance only where the operator bears the cost of false positives; elsewhere it multiplies harm [[AGT-39](#ref-AGT-39)], while also reducing the intelligence value of each flag.

Finally, the mechanism must be kept apart from realised harm. Every documented democratic harm in the ledger runs through collection, data sale or classical face recognition, including at least 14 documented US wrongful arrests linked to face recognition [[GOV-31](#ref-GOV-31)], a floor because police rarely disclose its use [[GOV-30](#ref-GOV-30)]. Operational LLM-driven surveillance is documented only for authoritarian actors, such as a security service in the People's Republic of China (PRC) that used a commercial model for "stability maintenance" briefings and target lists [[AGT-31](#ref-AGT-31)]. Part of the gap is evidence censoring, but for LLM inference in democracies harm at scale remains a forecast, not an observed fact.

<div class="callout"><strong>Key finding.</strong> AI has collapsed the cost of interpretation by one to two orders of magnitude on measured end-to-end tasks, and by more on narrow ones. It has made previously impractical surveillance viable mainly for actors who previously had no analytic capacity. For established programmes, compute is no longer the binding cost; access, law and the cost of acting are. The best-evidenced threat is text inference and cross-platform deanonymisation, not the visual feats that dominated the December 2026 debate.</div>


# 4. Retroactive Privacy Vulnerability

Chapter 3 showed that the cost of interpreting collected information has collapsed. This chapter asks what that collapse does to information that already exists: old photographs, pseudonymous posts, archived messages, stored footage, location trails and public records. The people who generated these archives made their choices under an older assumption, that most of what they left behind would never be read closely by anyone. The chapter scores each data type, sets out the hard limits on reconstruction, asks whether better models raise the value of existing datasets, and considers what individuals can still protect.

## 4.1 Why exposure can be retroactive

US privacy doctrine long priced privacy implicitly at the cost of *compiling* and *observing* data. In *DOJ v. Reporters Committee* (1989) the Supreme Court recognised a privacy interest in the "practical obscurity" of compiled rap sheets whose components were individually public [[HIS-14](#ref-HIS-14)]. *Jones* and *Carpenter* concerned long-term aggregation of location points: 28 days of GPS tracking, and 12,898 cell-site points over 127 days [[HIS-12](#ref-HIS-12); [HIS-13](#ref-HIS-13)]. Interpretation was expensive, so the cases never had to price it. Bankston and Soltani's 2014 cost model of location surveillance counted acquisition, not review [[ECO-26](#ref-ECO-26)].

Review is now close to free. Transcribing an hour of speech by commercial API costs roughly USD 0.18–1.44, against about USD 97–129 for a human, a ratio of roughly 70x to 700x [[ECO-44](#ref-ECO-44)]. Profiling a person from 1,000 social posts costs about USD 0.006–0.08 in raw inference [[ECO-46](#ref-ECO-46)]. The analytical consequence is that data lawfully held under the old cost structure is now open to inference that doctrine does not regulate. This is an inference that the fact-checkers could not confirm against a source [[HIS-44](#ref-HIS-44), unverifiable].

The exposure is *retroactive* because no new collection event is needed: an archive gathered under weaker interpretive capability can simply be re-read by a better model [[HIS-45](#ref-HIS-45), unverifiable]. Cryptographers defend against "harvest now, decrypt later", as Apple's post-quantum iMessage protocol does [[PET-14](#ref-PET-14)]. There is no cryptographic counterpart for "publish now, infer later". What AI destroys here is less privacy itself than the assumption that information is private because it is hard to interpret.

## 4.2 How the scores are built

Each data type is scored from 0 to 5 on four fields: **exposure** (how much third parties can reach), **AI extractability** (how much new information AI can derive at acceptable cost), **reconstruction reliability** (from "indistinguishable from confabulation" at 0 to "observed and checkable" at 5) and **individual control** (what one person can now do about existing exposure).

The 2030 extractability forecast follows one rule, which the adversarial review found had been applied unevenly and which is now applied consistently. A data type gains a point by 2030 only where its *binding limit* is cost, scale or agent autonomy, because those limits are relaxing. Fixed-capability inference prices fall about 3–5x a year for mature capability, with roughly 13x as an upper bound [[ECO-04](#ref-ECO-04); [ECO-08](#ref-ECO-08); [FOR-39](#ref-FOR-39)], and METR estimates that agent time horizons double about every 3.6 months [[AGT-25](#ref-AGT-25)]. A data type gains nothing where the binding limit is information content, base rates or access, because better models do not relax those. The scores are analyst judgements anchored to cited evidence, and the 2030 column is a forecast with a stated mechanism, not a probability.

| Data type | Exposure | Extractability 2026 | Extractability 2030 (forecast) | Reliability | Individual control | Binding limit |
|---|---:|---:|---:|---:|---:|---|
| Historical photos and videos | 5 | 4 | 4 | 3 | 1 | Image quality; irrevocable biometrics |
| Published social posts | 5 | 4 | 4 | 3 | 2 | Base rates in open-world matching |
| Archived communications | 3 | 4 | 4 | 4 | 2 | Access (custody), not analysis |
| CCTV recordings (legacy) | 3 | 3 | 3 | 2 | 0 | Pixels, angle, retention period |
| Historical location data | 4 | 4 | 4 | 4 | 2 | Already identifying before AI |
| Public records | 4 | 4 | 5 | 3 | 1 | Entity-resolution effort (agent autonomy) |
| Close-range wearable capture (added in review) | 2 | 3 | 4 | 3 | 0 | Device policy and access, not pixels |
| AI conversations and agent memory (added in review) | 3 | 5 | 5 | 4 | 2 | Custody and legal access |

*Source: retroactive-exposure synthesis, post-review scores; analyst judgements, not measurements.*

![Fig. 8 — Retroactive privacy vulnerability by data type, scoring exposure, AI extractability in 2026 and 2030 (forecast), reconstruction reliability and individual control from 0 to 5. Source: retroactive-exposure synthesis (post-review analyst scores); not measurements.](../charts/fig08_retroactive_vulnerability.png)

Among the original six types, only public records gains a point, because its binding limit, the effort of resolving one person's entries across many sources, is exactly what agentic investigation relaxes. The wearable row rises for a different reason: closer capture removes the pixel limit. Across the table, high exposure and high extractability meet low individual control almost everywhere.

## 4.3 Exposure by data type

**Historical photos and videos.** Clearview AI claims its scraped face database grew from 10 billion images in October 2021 to 50 billion by June 2024, unaudited company figures [[HIS-27](#ref-HIS-27)]. That is a factor of 5 in about 2.67 years, roughly 1.8x a year (5^(1/2.67)^ ≈ 1.83). The vendor described "more than 60 billion" images in a 2026 federal contract [[GOV-17](#ref-GOV-17)]. On good-quality portraits, identification is mature *observation plus matching*: the best algorithms in NIST's 2019 tests approached a 0.1% miss rate in galleries of 12 million [[MMA-25](#ref-MMA-25)]. Error rises substantially on webcam and in-the-wild images [[MMA-26](#ref-MMA-26)], and false-positive rates vary by factors of 10 to over 100 across demographic groups [[MMA-27](#ref-MMA-27)]. Placing a photo geographically is weaker *inference*: a restricted Anthropic model had a 37.0 km median error, with 23.7% of photos within 1 km [[MMA-30](#ref-MMA-30)]. Handwriting reconstructed from pen motion, reproduced by The Verge, makes archival footage of people writing newly legible [[MMA-08](#ref-MMA-08); [MMA-42](#ref-MMA-42)]. Individual control is minimal. Other people's photos are beyond reach, and image "cloaks" that worked on release [[PET-28](#ref-PET-28)] were later defeated, because the user commits to a perturbation once while the attacker can retrain indefinitely [[PET-29](#ref-PET-29)]. That asymmetry is the retroactive problem in its purest form.

**Published social posts.** Text is the most extractable medium. Language models inferred personal attributes from real Reddit profiles with up to 85% top-1 accuracy, on a set curated so that the attribute was inferable [[AGT-01](#ref-AGT-01)], and state-of-the-art anonymisation did not prevent it [[AGT-03](#ref-AGT-03)]. An agentic pipeline linked pseudonymous accounts to real identities at 55–68% recall and 90% precision, depending on paper version, against near 0% for the best non-LLM method, at about USD 1–4 per profile [[AGT-07](#ref-AGT-07); [AGT-10](#ref-AGT-10)]. Those pools were closed-world: every target had a true match [[AGT-39](#ref-AGT-39)]. Posts written for a pseudonymous audience in 2012 can now be linked to a name. Users can delete their own posts, but not copies already scraped, and the EU's scraping ban covers facial images, not text [[REG-14](#ref-REG-14)].

**Archived communications.** Content sits in someone's custody, so exposure is lower. WhatsApp's default end-to-end encryption covers more than 3 billion monthly users by the company's count [[PET-13](#ref-PET-13)]. But iCloud message backups remain readable by Apple unless Advanced Data Protection is on [[PET-14](#ref-PET-14)], and Apple withdrew that protection in the UK in 2025 after a government notice [[PET-42](#ref-PET-42)]. US Section 702 collection continued after the statute lapsed in June 2026 [[HIS-02](#ref-HIS-02); [GOV-03](#ref-GOV-03)]. Once content is accessed, analysis is near-free and mostly *observation*: the best speech recognisers average about 5.3–5.6% word error [[MMA-38](#ref-MMA-38)]. The residual risk is fabrication; about 1% of Whisper API transcripts contained whole hallucinated phrases [[MMA-39](#ref-MMA-39)]. The binding limit is access, not analysis.

**CCTV recordings.** About 770 million surveillance cameras were installed worldwide in 2019 [[HIS-21](#ref-HIS-21)], but retention is short and footage dispersed. Extractability from legacy footage is probably capped by resolution, since automatic lip-reading was found highly unlikely to work below about four pixels of lip separation [[MMA-23](#ref-MMA-23)]. The best visual-only lip-reading error on the LRS3 benchmark is 12.8% [[MMA-18](#ref-MMA-18)], and error roughly doubles on fresh in-the-wild data [[MMA-20](#ref-MMA-20)]. In a blind test, GPT-6.3 Astra unaided got 8.2% of words right [[MMA-05](#ref-MMA-05)]. Cheaper analysis, about USD 6 an hour for stored-video face analysis at list price [[ECO-42](#ref-ECO-42)], raises *throughput*, not *information*, so the 2030 score stays at 3. Documented wrongful arrests linked to face recognition keep reliability at 2 [[GOV-31](#ref-GOV-31)].

**Historical location data.** Location identified people long before modern AI: four spatio-temporal points uniquely characterise 95% of 1.5 million mobility traces [[HIS-18](#ref-HIS-18)]. An ICCL estimate from 2022 put the average US person's exposure of activity and location via real-time bidding at about 747 times a day [[COR-25](#ref-COR-25)], and US intelligence agencies buy location data without knowing how much they hold [[HIS-10](#ref-HIS-10); [GOV-07](#ref-GOV-07)]. AI adds inferred routines and purposes, which are weaker than the observed coordinates [[COR-41](#ref-COR-41)]. California's Delete Request and Opt-out Platform (DROP) is the one *operating* retroactive remedy at scale. The agency reports that 99% of early users had deletions from at least one broker, a self-reported and unaudited figure [[COR-21](#ref-COR-21)]. Unverified contrary reporting suggests only about 25% of brokers had reported processing requests by August 2026 [[COR-23](#ref-COR-23), unverifiable]. Sign-ups reached about 1.4–1.5% of Californians [[FOR-16](#ref-FOR-16)].

**Public records.** Practical obscurity was a doctrine about exactly this category [[HIS-14](#ref-HIS-14)]. Agent-written dossiers on about 140 volunteers cost about USD 100 each and were rated 8.2 out of 10 for accuracy by the subjects themselves, in a preprint whose sample skewed young and academic [[AGT-17](#ref-AGT-17)]. In a single small preprint, an agent using only public web sources matched three professional investigators at about USD 16 per case against USD 284 [[AGT-16](#ref-AGT-16)]. The records are observed, but *linking* them to one person is probabilistic, and errors fall disproportionately on people with sparse or atypical footprints [[AGT-39](#ref-AGT-39)].

**Two new archives.** *Close-range wearable capture* changes the capture base rather than the model. More than 7 million Meta AI glasses were sold in 2025 [[FOR-34](#ref-FOR-34)]; an IDC projection of about 27 million a year by 2030 could not be verified [[FOR-44](#ref-FOR-44), unverifiable]. A face-to-name-and-address chain has been demonstrated on such glasses, without accuracy metrics [[AGT-18](#ref-AGT-18)]. *AI conversations and agent memory* are the newest intimate archive. ChatGPT memory has referenced all past chats since April 2025 [[AGT-41](#ref-AGT-41)]. Because chat content is self-disclosed text, extraction is observation and already near-free.

The distinction between observation and inference runs across all eight types:

| Data type | What AI observes | What AI infers |
|---|---|---|
| Photos and videos | Faces, objects, text in frame, pen strokes | Identity in open galleries, location, relationships |
| Social posts | The words written | Age, income, location; the person behind a pseudonym |
| Archived communications | Transcribed content, contacts | Intent, sentiment, undisclosed relationships |
| Legacy CCTV | Presence, gait, clothing | Speech from lip movement (weak below the resolution limit) |
| Location history | Coordinates and times | Home, workplace, routines, purposes |
| Public records | Names, addresses, filings | Which records belong to the same person |
| Wearable capture | Close-range faces and speech | Identity, via face search and linkage |
| AI conversations | Self-disclosed text | Little needed: content is disclosed directly |

## 4.4 The hard limits of reconstruction

Three limits apply to every retroactive extraction. Better models do not remove the first and third, and narrow the second only where ground truth exists.

**Information content.** A model cannot recover signal the sensor never captured.

<div class="callout warn"><strong>Evidence caution.</strong> The four-pixel lip-reading threshold [[MMA-23](#ref-MMA-23)] comes from a small 2014 study of an older model class. The ledger's verifier calls its use as a hard physical constraint on modern models an extrapolation, and the adversarial review withdrew the description of it as a "physics cap". It is best read as a likely limit for legacy low-resolution archives. It does not bind close-range capture such as camera glasses.</div>

Professional human lip-readers score 86–93% word error on unconstrained speech [[MMA-21](#ref-MMA-21)]. Machines do better partly by leaning on language priors [[MMA-22](#ref-MMA-22)], which is exactly the mechanism that produces fluent output where the signal is absent. Shredded paper differs: a cross-cut shred keeps the ink, so reassembly is observation, though laborious [[MMA-13](#ref-MMA-13)]. A distant mouth does not retain the words.

**Confabulation.** Outputs that cannot be checked against ground truth cannot be told apart from confabulation [[MMA-40](#ref-MMA-40)]. The viral claim that Astra reconstructed a courtside couple's conversation from muted clips is of this kind, and remains unverified [[MMA-04](#ref-MMA-04), unverifiable]. OpenAI's o3 hallucinated on 33% of PersonQA questions about people [[AGT-33](#ref-AGT-33)], and Anthropic reported that Claude, misused in an espionage campaign, occasionally fabricated data [[AGT-30](#ref-AGT-30)]. In retroactive analysis a fluent false reconstruction is worse than none, because its subject cannot rebut a conversation that never happened.

**Base rates and false positives at scale.** Screening 10 million accounts for a trait with 1% prevalence, using a classifier with 95% sensitivity and a 1% false-positive rate, yields 10,000,000 × 0.01 × 0.95 = 95,000 true flags and 10,000,000 × 0.99 × 0.01 = 99,000 false ones, a positive predictive value of 95,000 / 194,000 ≈ 49%. At 0.1% prevalence it falls to about 8.7% [[AGT-38](#ref-AGT-38)]. A 100-step investigation chain at 99% reliability per step is fully correct only 0.99^100^ ≈ 37% of the time [[AGT-37](#ref-AGT-37)].

The adversarial review applied the same logic to deanonymisation. Run over 1,000,000 profiles in a closed world at 55% recall and 90% precision, the published pipeline would correctly name 550,000 people out of 550,000 / 0.9 ≈ 611,000 identifications, wrongly naming about 61,000. At 68% recall it would wrongly name 680,000 / 0.9 − 680,000 ≈ 76,000. The run would cost about USD 1–4 million [[ECO-30](#ref-ECO-30); [AGT-07](#ref-AGT-07); [AGT-10](#ref-AGT-10)]. Open-world error would be higher [[AGT-39](#ref-AGT-39)]. The review drew two lessons, both adopted here. Base rates limit *actionable* inference: a flag that is wrong nine times in ten has little intelligence value. But error restrains surveillance only where the operator bears the cost of acting on a false result. Elsewhere it shifts harm onto the people wrongly flagged, and in authoritarian deployments unreliability redistributes harm rather than reducing it [[AGT-39](#ref-AGT-39)].

## 4.5 Does better AI raise the value of existing datasets?

Yes. An archive's value is the information latent in it times the falling cost of extracting it. On the planning range of 3–5x a year, the compute cost of analysing a given corpus falls a further 3^4^ = 81 to 5^4^ = 625 times between 2026 and 2030 (forecast); the 13x upper bound would give 13^4^ ≈ 28,600 [[FOR-39](#ref-FOR-39)], a rate the adversarial review declined to use for planning. Because compute is already a small share of programme cost, these factors overstate the change in what institutions actually do (Chapters 3 and 5).

The obvious counterpoint is retention: if most data is discarded, there is little to re-read. IDC found that under 2% of the data created in 2020 was retained into 2021 [[HIS-29](#ref-HIS-29)]. The adversarial review ruled this the wrong denominator, because it describes a global datasphere dominated by streamed and replicated content. Person-linked archives are curated and growing. Clearview's claimed store grew five-fold in under three years [[HIS-27](#ref-HIS-27)]; ICE retains field face photographs for 15 years [[GOV-23](#ref-GOV-23)]; the intelligence community buys commercial data without knowing how much it holds [[HIS-10](#ref-HIS-10)]. Rising hard-drive prices, up by as much as 46% since late 2025 on one vendor's estimate [[FOR-23](#ref-FOR-23)], raise the cost of keeping everything, not of keeping person-linked records.

Three further points follow. The increment accrues to whoever holds both archive and model: a photo posted in 2016 is worth more to a face-search vendor in 2026, and the vendor, not the subject, captures the gain [[HIS-27](#ref-HIS-27); [GOV-16](#ref-GOV-16)]. Information limits cap the increment, probably near zero for legacy CCTV. And model weights are themselves an archive: memorised training data can be extracted later, and an open-weight release makes that exposure irrevocable. This last channel rests on research outside the ledger and is unmeasured here.

## 4.6 Can individuals protect their future privacy?

Partly. The useful distinction is between revocable secrets and irrevocable identifiers.

**Revocable secrets can be rotated.** Laboratory attacks do infer credentials from observation: a peer-reviewed model guessed 30% of 5-digit ATM PINs within three attempts from video of a covering hand [[MMA-15](#ref-MMA-15)], and thermal imaging recovered 86% of passwords 20 seconds after entry [[MMA-16](#ref-MMA-16)]. But a compromised password or PIN can be changed. Hardware keys or passkeys held apart from the phone, unique passwords and shielding the screen in public neutralise inferred credentials.

**Irrevocable identifiers cannot.** Faces, gait, voice, handwriting and life history are examples. Once a historical photograph links a face to a name, future anonymity in camera-covered space is lost, and no individual action restores it (inference).

Individuals keep meaningful control over *new, sensitive* facts. They can use end-to-end encryption with encrypted backups where available [[PET-13](#ref-PET-13); [PET-42](#ref-PET-42)], prefer on-device processing, withhold location permissions, use broker deletion where the law provides it [[COR-14](#ref-COR-14); [COR-21](#ref-COR-21)], keep pseudonymous writing separate in style and topic from real-name accounts, since that is what agents link [[AGT-07](#ref-AGT-07)], and limit what they tell hosted assistants with memory [[AGT-41](#ref-AGT-41)]. Minimisation is the only defence against future inference capability: data never collected cannot be re-analysed later (inference).

None of this reaches inference from data already public, which privacy-enhancing technologies do not cover [[PET-35](#ref-PET-35)]. Nor does it stop unrequested identification. On one benchmark an agent, a Claude 4.5-family model whose exact variant is unspecified, identified the correct person in 16 of 20 cases where nobody had asked it to (95% interval roughly 56–94%) [[AGT-14](#ref-AGT-14)].

<div class="callout"><strong>Key finding.</strong> AI raises the value of existing archives without adding any signal to them. Retroactive exposure is greatest for published text, good-quality images, public records and AI chat histories, and smallest where the capture never held the information, as with legacy low-resolution CCTV. Base rates and confabulation limit what can be trusted, but at scale they shift error onto people rather than stopping surveillance: a closed-world run over a million profiles would wrongly name about 61,000–76,000 people. Individuals can shrink their future exposure. They cannot shrink their historical exposure without rules that bind archive holders, such as deletion mandates, scraping bans and use restrictions.</div>


# 5. The Economics of Intelligence and Surveillance

Chapter 3 showed that AI has collapsed the cost of interpreting collected information. This chapter asks who captures the value that results, and whether the price collapse creates a durable incentive for more pervasive surveillance. It applies a six-dimension framework to three classes of actor, tests a "Capture Gap" hypothesis against quantitative proxies, and assesses the demand evidence and the constraints that still bind.

The framework scores and the Capture Gap verdict were revised after the project's adversarial review. The government score for Value Retention was raised. The fines proxy was relabelled. The Capture Gap is now supported only in its monetary form. All figures carry ledger claim identifiers. Claims the fact-checkers could not verify are flagged where they are used.

## 5.1 The six-dimension framework

Each cell scores the net effect of AI, as of end-2026, on one actor's position along one dimension. The scale runs from −2 (strong, well-evidenced deterioration) through 0 (no clear net effect, or offsetting effects) to +2 (strong, well-evidenced improvement). The scores are analyst judgements based on the cited claims, not measurements.

| Dimension | What it asks | Individuals | Corporations | Governments |
|---|---|---|---|---|
| Value Creation | Does AI create value for the actor? | +1 | +2 | +1 |
| Value Capture | Who receives the monetary value of personal information? | −1 | +2 | +1 |
| Value Retention | Who keeps the value of information over time? | −2 | +1 | +2 |
| Ownership | Who controls the means of interpretation? | −1 | +1 | 0 |
| Scalability | How cheaply does the actor's activity extend to more people? | −2 | +2 | +2 |
| Time Sovereignty | Who controls their own time, and the speed at which others act on information about them? | −1 | +1 | +2 |

![Fig. 9 — Economics of intelligence and surveillance: net effect of AI by actor and dimension, scored from −2 to +2. Source: economic synthesis framework scores (post-review); analyst judgements, not measurements.](../charts/fig09_economics_framework.png)

Criminals are not given a numerical score. The ledger has no measure of criminal revenue or prevalence, and criminal use of open-weight models leaves no trace [[REG-39](#ref-REG-39)]. Their position is best described as unknown, with a strongly positive mechanism and censored evidence. The relative gain is plausibly largest for actors who began with no analytic capacity, such as stalkers and extortionists. For them a USD 1–4 unmasking [[AGT-10](#ref-AGT-10)] or a USD 16–100 dossier [[AGT-16](#ref-AGT-16); [AGT-17](#ref-AGT-17)] is a new good, not a cheaper one.

### Value Creation

AI creates measurable value for individuals. In a large call-centre study, an AI assistant raised chats resolved per hour by 14–15% on average and by 34% for novices [[SOV-22](#ref-SOV-22); [SOV-23](#ref-SOV-23)]. In a preregistered experiment it cut writing time by about 40% and raised quality by about 18% [[SOV-25](#ref-SOV-25)]. However, these gains are measured as employer-side output, not as worker income or independence [[SOV-28](#ref-SOV-28)]. Individuals therefore score +1, not +2. The productivity and surveillance channels are also linked. The call-centre setting that produced the largest gain is the one the European Commission uses to illustrate the EU ban on workplace emotion recognition [[REG-15](#ref-REG-15)], and inference-based scoring already prices individuals in insurance [[COR-37](#ref-COR-37); [COR-41](#ref-COR-41)].

Corporations gain most (+2), because AI raises the inferential yield of data they already hold. A model that infers income or location from text [[ECO-27](#ref-ECO-27)] makes an existing data asset more valuable at no new collection cost. US internet advertising revenue rose from USD 124.6bn in 2019 [[COR-32](#ref-COR-32)] to USD 258.6bn in 2024 [[COR-31](#ref-COR-31)]. Governments gain investigative throughput (+1). The Metropolitan Police attributed 962 arrests to live facial recognition over twelve months [[GOV-33](#ref-GOV-33)]. The same technology carries documented error costs, including at least 14 US wrongful arrests [[GOV-31](#ref-GOV-31)].

### Value Capture

The direct monetary flows from personal information go to platforms, brokers and surveillance vendors. Google and Meta reportedly earned about USD 294.7bn and USD 196bn in 2025 advertising revenue (unverified) [[ECO-35](#ref-ECO-35)]. Vendors such as Palantir, Clearview and LexisNexis hold public contracts [[GOV-16](#ref-GOV-16); [GOV-19](#ref-GOV-19); [GOV-20](#ref-GOV-20)]. Individuals receive almost nothing directly. AI raises the value others can extract per datum while the individual's share stays where it was. That is a relative deterioration. It scores −1 rather than −2 because the pre-AI baseline was already close to zero. Governments capture capability rather than revenue, and they pay vendors for it (+1).

### Value Retention

AI makes old data newly valuable, because archives collected when interpretation was expensive can be re-analysed later (analytical inference; [[HIS-45](#ref-HIS-45)], unverifiable). Clearview's claimed image store grew from about 10bn to 50bn images between 2021 and 2024, by unaudited company figures [[HIS-27](#ref-HIS-27)]. Individuals have new deletion tools, but these act on records, not on inferences. California's Delete Request and Opt-out Platform (DROP) had more than 550,000 sign-ups by October 2026 [[COR-20](#ref-COR-20)], about 1.4% of the state's population [[FOR-16](#ref-FOR-16)]. The agency reports that 99% of users had data deleted by at least one broker [[COR-21](#ref-COR-21)]. That figure is self-reported and unaudited. A contrary figure, about 25% of brokers reporting processing [[COR-23](#ref-COR-23)], is unverifiable. Deletion also leaves intact the ability to infer from fresh observation [[COR-42](#ref-COR-42)]. Individuals score −2.

Corporations score only +1, because retention costs are rising. Hard-drive prices are up about 46% since September 2025 [[ECO-33](#ref-ECO-33)], and DROP non-compliance carries a USD 200 penalty per request per day [[COR-16](#ref-COR-16)]. Governments score +2, raised from +1 after review. Section 702 collection continued after the statute lapsed [[GOV-03](#ref-GOV-03)]. An ICE facial-recognition app retains photos for 15 years [[GOV-23](#ref-GOV-23)]. The intelligence community buys commercial data without knowing how much it holds [[HIS-10](#ref-HIS-10); [GOV-07](#ref-GOV-07)]. The one notable court constraint, on sharing IRS addresses with ICE, arrived only after disclosures had occurred [[GOV-24](#ref-GOV-24)].

### Ownership

Concentration is real at the infrastructure layer, where Amazon, Microsoft and Google hold 63% of cloud infrastructure spending [[HIS-35](#ref-HIS-35)]. At the model layer, interpretation is commoditising. OpenRouter attributes an 84% fall in average price paid largely to a shift toward open-weight models and caching [[ECO-13](#ref-ECO-13)], and open weights evade lab refusals [[REG-39](#ref-REG-39)]. Corporate gains are therefore capped at +1. Individuals have a partial path to owning their own inference through on-device models [[PET-36](#ref-PET-36)]. Formal ownership of personal data remains weak, so individuals score −1. Governments score 0, because since 2020 the main US growth vector has been procurement and inter-agency data pooling rather than new statutory collection authority [[GOV-38](#ref-GOV-38)]. States increasingly rent capability.

### Scalability

This is where the asymmetry is starkest. For surveillers, the marginal cost per additional target is single-digit dollars for unmasking [[ECO-30](#ref-ECO-30)] and about USD 100 for a dossier [[AGT-17](#ref-AGT-17)]. As a theoretical illustration, the ImmigrationOS contract of about USD 60m [[GOV-19](#ref-GOV-19)] would buy about 600,000 dossiers at list price (60,000,000 / 100). This is not a description of what ICE bought. Corporations and governments both score +2. Individual defences do not scale the same way. Two-factor authentication and unique passwords protect accounts. They do not protect against inference from public traces, which content-protecting privacy technologies do not reach [[PET-35](#ref-PET-35)]. Individuals score −2.

### Time Sovereignty

Surveillers gain speed. Attribute inference takes about 240 times less time than human labelling [[ECO-28](#ref-ECO-28)]. Deanonymisation takes minutes rather than hours [[ECO-30](#ref-ECO-30)]. ICE's field face-recognition app has been used about 100,000 times [[GOV-22](#ref-GOV-22)]. Speed matters most for state action, so governments score +2. Individuals bear an unchanged time burden. Reading every privacy policy encountered would take about 201 hours a year [[SOV-19](#ref-SOV-19)]. AI privacy agents could in principle reduce this [[SOV-32](#ref-SOV-32), forecast], but agents that file rights requests on a person's behalf have not been evaluated. Individuals score −1 rather than −2, because AI also saves them time on work tasks [[SOV-25](#ref-SOV-25)].

## 5.2 The Capture Gap hypothesis

### Operational definition

For a population over a period, the Capture Gap is **CG = M − R**. Here **M** is the monetary value institutions realise from personal information about that population: revenue, contract value or avoided investigative cost. **R** is the value returned to the people who generated it: cash compensation, settlements paid out, and the monetised value of effective control such as deletion. The more useful statistic is the **capture ratio R / M**. The hypothesis holds if R / M is small *and* AI is raising M faster than R.

Two cautions apply. M is not "the value of personal data", since some advertising is contextual, so revenue is an upper bound. The free services consumers receive are a real return that this definition omits.

### Quantitative proxies

**Monetisation per user (M side).** Google and Meta's reported 2025 advertising revenue, 294.7 + 196 = USD 490.7bn [[ECO-35](#ref-ECO-35), unverifiable], divided by 6bn internet users [[HIS-32](#ref-HIS-32)], gives about **USD 82 per internet user per year** (490.7 / 6 = 81.8) for two firms. Total global advertising of USD 1.19tn gives about USD 198 per user, on an unverifiable estimate [[ECO-34](#ref-ECO-34)]. These are averages across all users. The ledger contains no platform per-user revenue figures.

**Enforcement intensity (not R).** Fines go to treasuries, not to data subjects [[SOV-31](#ref-SOV-31)], so after review they are treated as a measure of enforcement intensity rather than of returns to individuals. GDPR fines were about EUR 1.2bn in 2025 [[SOV-14](#ref-SOV-14)]. The ledger's own conversion implies EUR 1 = USD 1.08–1.17 (USD 1.4bn ≈ EUR 1.2–1.3bn [[REG-37](#ref-REG-37)]; 1.4 / 1.3 = 1.077 and 1.4 / 1.2 = 1.167). On that basis EUR 1.2bn is USD 1.29–1.40bn.

| Comparison | Arithmetic | Result |
|---|---|---|
| 2025 GDPR fines vs Google + Meta 2025 ad revenue | 1.29–1.40 / 490.7 | **0.26%–0.29%** |
| 2025 GDPR fines vs global ad spend | 1.29–1.40 / 1,190 | **0.11%–0.12%** |
| Cumulative GDPR fines to January 2026 (EUR 7.1bn ≈ USD 7.65–8.28bn) [[SOV-13](#ref-SOV-13)] vs one year of Google + Meta ad revenue | 7.65–8.28 / 490.7 | **1.6%–1.7%** |
| Texas v. Meta biometric settlement, USD 1.4bn over five years [[REG-08](#ref-REG-08)], vs Meta 2025 ad revenue | (1.4 / 5) / 196 = 0.28 / 196 | **0.14% a year** |

The scopes do not match, and the two biases run in opposite directions. Counting all-sector EU fines inflates the numerator. Using global rather than EU revenue inflates the denominator. The net bias is unknown, so the conclusion rests on the size of the numbers: every ratio is under 2%. The trend is weaker evidence. Fines were flat at about EUR 1.2bn in 2024 and 2025 [[SOV-14](#ref-SOV-14)]. US internet advertising revenue grew about 2.1 times in nominal terms between 2019 and 2024 (258.6 / 124.6 = 2.08) [[COR-32](#ref-COR-32); [COR-31](#ref-COR-31)]. A reported 2025 figure of USD 294.6bn rests on an unverifiable claim [[COR-28](#ref-COR-28)]. Comparing US revenue with EU fines also mixes scopes, so this shows at most that enforcement is not keeping pace.

**Collection against an offshore AI-native firm.** EU regulators imposed about EUR 90.5m in GDPR fines on Clearview [[GAP-44](#ref-GAP-44)]. An investigation reported that none had been paid, citing the lack of treaties to enforce EU administrative fines against US firms [[GAP-45](#ref-GAP-45)]. The reported collection rate is therefore **0%**. Across seven jurisdictions with adverse findings, no cash has been reported collected, and enforcement works mainly through market exclusion and deletion orders [[GAP-47](#ref-GAP-47)]. The US class action settled for a 23% equity stake valued at about USD 51.75m instead of cash [[GAP-46](#ref-GAP-46)]. Against a claimed 50bn images [[GOV-16](#ref-GOV-16)], that is about **USD 0.001 per image** (51.75m / 50bn). In the same period, a single ICE contract with Clearview was worth up to USD 9.2m [[GOV-16](#ref-GOV-16)].

**The price of exercising control (R side).** The opportunity cost of reading online privacy policies was estimated at about USD 781bn a year in 2008 [[SOV-18](#ref-SOV-18)]. That is about **3.0 times** US internet advertising revenue in 2024 (781 / 258.6 = 3.02) [[COR-31](#ref-COR-31)]. The years differ, and the cost is notional, because nobody actually spends it. The point is structural. The notional cost of using notice-and-consent exceeds the revenue of the industry it is meant to govern. Rational individuals therefore do not exercise control, and capture happens by default [[SOV-21](#ref-SOV-21)].

**State capture through procurement.** Palantir's ImmigrationOS contract went from about USD 30m in April 2025 to about USD 60m in September 2025 [[GOV-18](#ref-GOV-18); [GOV-19](#ref-GOV-19)]. A planned CBP Clearview deal priced 15 licences at about USD 225,000, or about USD 15,000 per licence-year (225,000 / 15) [[GOV-17](#ref-GOV-17)]. Pew counted 109,577 mapped Flock licence-plate-reader nodes [[GOV-27](#ref-GOV-27)], and cameras are typically priced at USD 2,500–3,000 a year [[ECO-40](#ref-ECO-40)]. Assuming list price for every node, that implies about **USD 274m–329m a year** of recurring spending (109,577 × 2,500 and 109,577 × 3,000). This is an inference. In this channel R is effectively zero, and the only remedy is litigation [[GOV-24](#ref-GOV-24)].

### Verdict

The hypothesis is **supported in direction, not in magnitude**. The *monetary* value returned to individuals is a tiny fraction of the monetary value institutions realise. Every observable remedy or enforcement proxy is below 2% of related revenue, most are below 0.3%, and collection against at least one AI-native firm is zero. AI raises M, because the same data now yields more inferences [[ECO-27](#ref-ECO-27)] and more stored data can be interpreted. R is not rising in step: fines are flat, and deletion regimes act on records rather than inferences [[COR-42](#ref-COR-42)]. The monetary gap is therefore probably widening. That is an inference, held with moderate confidence.

Whether the *net* gap, including consumer surplus, is positive or widening is **undetermined**. The report should not be cited as showing that individuals are net losers in money terms.

<div class="callout warn"><strong>Evidence caution.</strong> The ledger contains no estimate of the consumer surplus from "free" services. Outside the ledger, Brynjolfsson, Collis and Eggers (2019) estimated median willingness-to-accept for giving up search engines in the thousands of US dollars a year, against about USD 82 of Google-plus-Meta revenue per internet user. If figures of that order hold, the net gap could change sign. This is the largest weakness in the hypothesis.</div>

### Counter-evidence

Three further considerations narrow the claim.

The first is that value comes from aggregation, not expropriation. Much of it comes from combining many people's data, and any one person's data is worth little on its own. On this reading the gap reflects returns to aggregation and computation, not a transfer away from individuals. The finding that the novelty of AI deanonymisation is scale rather than skill fits this reading [[ECO-30](#ref-ECO-30)].

The second is that targeted remedies can be large. The single Texas biometric settlement roughly equalled all EU GDPR fines in 2025 [[REG-37](#ref-REG-37)]. DROP shows that bulk deletion is operationally feasible [[COR-21](#ref-COR-21)], although its effectiveness is self-reported.

The third is that commoditisation cuts both ways. Open weights and falling prices [[ECO-13](#ref-ECO-13)] weaken any one institution's hold on interpretation. They do not help individuals, because they spread the ability to interpret their data more widely.

## 5.3 Do declining costs create a structural incentive for more pervasive surveillance?

### Jevons evidence and elasticities

Two platform datasets give rough elasticities for general AI demand. The arc elasticity is ln(volume ratio) / ln(price ratio), and the change in spending is the change in volume times the change in price.

| Dataset | Volume | Price | Spending | Elasticity |
|---|---|---|---|---|
| OpenRouter [[ECO-13](#ref-ECO-13)] | ~25x | down 84% (0.88 → 0.14) | 25 × (0.14 / 0.88) = 25 × 0.159 ≈ **4.0x** | ln 25 / ln 6.29 = 3.22 / 1.84 ≈ **1.75** |
| Citadel Securities / Ramp [[ECO-14](#ref-ECO-14)] | up 89% | down 47% | 1.89 × 0.53 ≈ **1.0x** (flat) | ln 1.89 / ln 1.887 ≈ **1.0** |

Both are rough. The OpenRouter windows do not match, and much of its price fall reflects a change in model mix rather than like-for-like cuts. Neither dataset concerns surveillance. The evidence base contains **no direct estimate of the price elasticity of surveillance demand**.

Pervasiveness does not require Jevons effects in the spending sense, however. Even at unit elasticity, a flat compute budget buys proportionally more analysis. If mature-capability prices fall about 4.7 times a year [[ECO-04](#ref-ECO-04)], a fixed compute budget can interpret about 4.7 times more material each year. The Amdahl bound in Chapter 3 limits what this means for whole programmes. At an assumed 10% compute share, a 4.7-fold price fall raises affordable volume by only about 9% (1 / (0.90 + 0.10 / 4.7) ≈ 1.09). Compute has become a non-binding input for established programmes. Its earlier collapse removed the interpretation barrier, and its further fall matters most for new entrants.

The surveillance-specific signals are indirect but point the same way. The Palantir contract doubled in five months [[GOV-18](#ref-GOV-18); [GOV-19](#ref-GOV-19)]. In 2026 ICE reportedly sought a 24/7 social-media monitoring office [[HIS-41](#ref-HIS-41), unverifiable]. Flock claims more than 120,000 cameras [[GOV-27](#ref-GOV-27)]. At least 75 of 176 countries used AI for surveillance by 2019 [[ECO-39](#ref-ECO-39)]. Video-surveillance market growth forecast for 2026 is attributed mainly to component price inflation [[ECO-37](#ref-ECO-37), unverifiable], so it is not evidence of rising volume. Collection infrastructure is largely sunk cost. Interpretation is the variable cost, and it is collapsing.

### Binding constraints

| Constraint | Evidence | Binds on | Strength, end-2026 |
|---|---|---|---|
| Law | EU AI Act Article 5 bans untargeted facial scraping and most real-time police biometric identification, with fines up to EUR 35m or 7% of turnover [[ECO-43](#ref-ECO-43)]; Texas biometric settlement of USD 1.4bn [[REG-08](#ref-REG-08)] | Collection and specified uses | Strong in the EU and some US states; weak elsewhere and against offshore firms [[GAP-45](#ref-GAP-45)] |
| Data access | Default end-to-end encryption for 3bn+ WhatsApp users [[PET-13](#ref-PET-13)]; the UK forced Apple to withdraw Advanced Data Protection [[PET-42](#ref-PET-42)] | Content interception | Strong for encrypted content; does not reach public traces or metadata [[PET-35](#ref-PET-35)] |
| Error and base rates | For an illustrative classifier (95% sensitivity, 1% false-positive rate), at 0.1% prevalence about 91% of flags are false [[AGT-38](#ref-AGT-38)]; 33–48% hallucination on questions about people [[AGT-33](#ref-AGT-33)]; closed-world deanonymisation of 1m profiles would wrongly name ~61,000–76,000 people (Chapter 3) | Acting on outputs, and their intelligence value | Strong where operators bear the cost of false positives; otherwise error shifts harm onto those wrongly flagged [[AGT-39](#ref-AGT-39)] |
| Liability | 14 documented US wrongful arrests [[GOV-31](#ref-GOV-31)]; biometric statutes [[GAP-46](#ref-GAP-46); [REG-08](#ref-REG-08)] | Public-sector action; consumer-facing firms | Moderate; case by case |
| Cost of acting | Arrests and investigations still need human hours: about USD 50 per agent-hour, or USD 250–275 an hour for a surveillance team [[ECO-23](#ref-ECO-23)] | Number of people acted upon | Strong; cheap signals change *who* is targeted more than *how many* |
| Hardware and frontier compute | Hard drives up ~46% [[ECO-33](#ref-ECO-33)]; frontier per-task costs rising [[ECO-08](#ref-ECO-08)] | Full-fidelity retention; frontier reasoning per target | Weak for commodity interpretation |
| Political backlash | At least 30 US localities deactivated Flock cameras or cancelled contracts [[GOV-28](#ref-GOV-28)] | Local deployments | Real but partial; some switched vendors |

### Judgement

**Yes. Falling inference cost creates a structural incentive for more pervasive surveillance, and it is strongest in one specific form: interpreting a far larger share of data that has already been collected.** The mechanism has three steps. Collection is already deployed and largely paid for. Interpretation was the binding cost, which is why Bankston and Soltani's 2014 tracking costs left out review entirely [[ECO-26](#ref-ECO-26)]. That cost has now fallen by one to two orders of magnitude on measured end-to-end tasks, and by more on narrow ones (Chapter 3). Under any non-negative demand elasticity, interpretation coverage rises at fixed budgets, and the procurement evidence suggests budgets are not falling.

The incentive is weaker for expanding collection, and weakest for *acting* on outputs. There, law, encryption, base rates, liability and the human cost of enforcement bind, and price does not. For established programmes, access, law and budgets now decide whether held data is interpreted, not model prices. Coverage is also not the same as information yield. For rare traits, base rates cap how much actionable intelligence extra coverage produces [[AGT-38](#ref-AGT-38)]. Action stays rationed, but it is increasingly aimed by machine-generated suspicion that is often wrong. No numerical probability is attached to this judgement. The evidence base contains no surveillance-specific elasticity or adoption series that would support one.

Three caveats keep the judgement honest. First, much of the friction disappeared before large language models. Four location points already singled out 95% of people [[HIS-18](#ref-HIS-18)], and NIST face-search failure fell twenty-fold between 2014 and 2018 [[HIS-25](#ref-HIS-25)]. State actors using a frontier model gained speed and volume but no novel capabilities [[AGT-32](#ref-AGT-32)]. AI is an accelerant of an older collapse. Second, the ledger documents no in-the-wild harm in a democracy from LLM inference specifically. The documented harms run through collection, data sale and classical face recognition [[GOV-31](#ref-GOV-31); [COR-37](#ref-COR-37); [GOV-24](#ref-GOV-24)]. The mechanism is demonstrated; for LLM inference in democracies the harm is a forecast. Third, the welfare effects of privacy are theoretically ambiguous, and consumer surplus could offset the monetary gap.

<div class="callout"><strong>Key finding.</strong> The economics of AI surveillance favour those who already hold data and authority. Individuals score negatively on five of six dimensions. Monetary remedies are under 2% of related revenue, and collection against at least one offshore firm is zero. Falling inference costs create a structural incentive to interpret far more of what is already held. Because price no longer binds established programmes, the lasting brakes are legal and architectural: rules on access, retention and use, not the cost of compute.</div>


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

Two rules were tightened in review. First, scores count only **AI-attributable** effects on both sides. Pre-AI threats such as data brokers and real-time bidding, and pre-AI defences such as default end-to-end encryption, are context, not inputs. Second, several threat channels are undocumented by construction. Open-weight use leaves no trace [[REG-39](#ref-REG-39)], police rarely disclose face-recognition use [[GOV-30](#ref-GOV-30)], and the intelligence community does not know its commercial-data holdings [[HIS-10](#ref-HIS-10)]. Each weakening score is therefore paired with a **mechanism-only** score, reported as an upper bound. The documented score is the headline.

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

**Strengthening.** The strongest verified evidence is at the task level. In the published study of 5,172 customer-support agents, a generative AI assistant raised chats resolved per hour by 15% [[SOV-23](#ref-SOV-23)]. The working-paper version found 14% on average and 34% for novice or low-skilled workers, with minimal gains for the most experienced [[SOV-22](#ref-SOV-22)]. Assisted agents with two months' tenure performed about as well as unassisted agents with six [[SOV-24](#ref-SOV-24)]. In a preregistered experiment, ChatGPT cut time on mid-level professional writing tasks by about 40% and raised quality by about 18% [[SOV-25](#ref-SOV-25)]. The tool has also become cheap: inference at GPT-3.5-level performance fell more than 280-fold between November 2022 and October 2024 [[ECO-06](#ref-ECO-06)]. A self-employed person can now buy, for cents, analytical and drafting capacity that once required staff (inference).

**Weakening.** These studies measure output *for employers*, not income, bargaining power or independence for workers [[SOV-28](#ref-SOV-28)]. The fact that novices gain most cuts both ways: it lowers barriers to entry, but erodes the scarcity value of experience, a main source of individual bargaining power (inference). On the capture side, AI raises the value others extract from personal data. General Motors sold drivers' geolocation and driving-behaviour data, which are directly *observed*, to brokers including LexisNexis and Verisk [[COR-37](#ref-COR-37)]. The insurer-facing "driving score" built from them is a probabilistic *inference* [[COR-41](#ref-COR-41)]. US internet advertising revenue, the main market that turns personal data into value, rose from USD 124.6 billion in 2019 to USD 258.6 billion in 2024 [[COR-32](#ref-COR-32); [COR-31](#ref-COR-31)], about 2.1x (258.6 / 124.6). None of that flows to data subjects as owners.

**Score: 3 / 3, net 0, low confidence.** The mechanism-only weakening score is 4, because workplace monitoring and inference pricing are unmeasured. AI raises individuals' *capacity* to create value. Evidence that they *capture and retain* more of it is missing, while extraction of value from their data, the ownership leg of the definition, grows.

## 6.3 Time sovereignty

**Strengthening.** The 40% saving on writing tasks is the clearest measured effect [[SOV-25](#ref-SOV-25)], though real-world savings are smaller once prompting and fact-checking are counted [[SOV-26](#ref-SOV-26)]. Computer-use agents improved from 14.9% to 61.4% on the OSWorld benchmark between October 2024 and September 2025, against a human baseline of 72.36% [[AGT-23](#ref-AGT-23)]. On the privacy side, one request on California's DROP platform reaches every registered broker [[COR-14](#ref-COR-14)], and more than 550,000 Californians had signed up by October 2026 [[COR-20](#ref-COR-20)]. AI "privacy agents" could in principle shrink the roughly 200-hour annual burden of reading privacy policies [[SOV-19](#ref-SOV-19)]. Policy-summarisation tools have been evaluated, but agents that file rights requests on a person's behalf have not, so their benefit is a forecast [[SOV-32](#ref-SOV-32)].

**Weakening.** The consent burden was unpayable before AI [[SOV-21](#ref-SOV-21)]. AI weakens time sovereignty mainly through *conversion*: in employment, a 40% saving per task becomes more tasks unless the worker controls the schedule (inference, not measured). Agent unreliability also imposes supervision time. GPT-4o succeeded on about 61% of single retail tasks but on fewer than 25% when required to succeed in all of eight repeated trials [[AGT-35](#ref-AGT-35)].

**Score: 3 / 2, net +1, low confidence.** The potential gain is real and partly measured. Whether saved time accrues to the person or to the employer is unmeasured.

## 6.4 Information sovereignty

**Weakening.** This is where the evidence is densest. The weakening runs through *inference*, not new observation, and each headline figure carries its sampling conditions:

- **Attribute inference.** LLMs inferred personal attributes from 520 real Reddit profiles with up to 85% top-1 accuracy, at about 100x lower cost and 240x less time than human labellers [[ECO-27](#ref-ECO-27); [ECO-28](#ref-ECO-28)], on a set curated so the attribute was inferable [[AGT-01](#ref-AGT-01)].
- **Deanonymisation.** An LLM pipeline linked pseudonymous accounts to real identities at up to 55–68% recall and 90% precision, depending on paper version, against near 0% for the best non-LLM method, at about USD 1–4 per profile [[ECO-30](#ref-ECO-30); [AGT-07](#ref-AGT-07); [AGT-10](#ref-AGT-10)]. Pools were closed-world [[AGT-39](#ref-AGT-39)].
- **Unrequested re-identification.** On one benchmark an agent identified the correct person in 16 of 20 cases where no re-identification was requested (95% interval roughly 56–94%) [[AGT-14](#ref-AGT-14)]. Privacy loss can be a by-product of ordinary agent use.
- **Commoditised investigation.** In a single small preprint, an agent matched three professional investigators at about USD 16 versus USD 284 per case [[AGT-16](#ref-AGT-16)]. Agent dossiers on about 140 volunteers cost about USD 100 each and were rated 8.2/10 for accuracy by the subjects themselves [[AGT-17](#ref-AGT-17)].
- **Biometric linkage.** Top face-search algorithms approached 0.1% miss rates in galleries of 12 million on good-quality portraits [[MMA-25](#ref-MMA-25)]. Errors rise substantially in the wild [[MMA-26](#ref-MMA-26)], and ICE's field app reportedly "cannot reliably verify" identity [[GOV-22](#ref-GOV-22)].

The rubric distinguishes what is deployed at scale from what is not. AI face identification operates at population scale in at least one major jurisdiction. ICE's Mobile Fortify app was used about 100,000 times [[GOV-22](#ref-GOV-22)], London's Metropolitan Police attributed 962 arrests to live facial recognition [[GOV-33](#ref-GOV-33)], and Clearview claims 50–60 billion images [[HIS-27](#ref-HIS-27); [GOV-17](#ref-GOV-17)]. That meets level 4. LLM attribute inference and deanonymisation are measured in labs and narrow settings, level 2. The ledger documents no in-the-wild harm from them in a democracy, though operational authoritarian use exists [[AGT-31](#ref-AGT-31); [AGT-28](#ref-AGT-28)]. Weakening is therefore 4 on documented evidence and 5 on mechanism.

The structural point outweighs any single study. Removing the cost of interpretation exposes data already lawfully held. Analysing a one-hour transcript now costs an estimated USD 0.002–0.14, against about USD 56–75 for an analyst [[ECO-45](#ref-ECO-45)]. Deletion regimes that target stored records leave this inference capacity intact wherever fresh observation continues [[COR-42](#ref-COR-42)].

**Strengthening.** The AI-specific defences are real but channel-bound. All three large consumer-AI providers route requests through attested "private cloud" designs, and capable models run on personal devices [[PET-36](#ref-PET-36)]. An inferring LLM guiding an anonymising LLM beat commercial anonymisers on both privacy and utility [[AGT-05](#ref-AGT-05)]: AI can defend against AI. But these tools protect only the flow they wrap. None covers inference from public data or what an authorised recipient does next [[PET-35](#ref-PET-35)], and physical attacks costing under USD 1,000 have weakened the hardware guarantees [[PET-09](#ref-PET-09)]. Default end-to-end encryption for 3 billion-plus WhatsApp users [[PET-13](#ref-PET-13)] predates AI and is excluded, as are pre-AI threats.

**Benefit side.** AI identification also protects people. More than a quarter of the Met's 962 live-facial-recognition arrests were for violence against women and girls [[GOV-33](#ref-GOV-33)]. The framework scores state capability only as a loss to the person surveilled. The documented costs fall elsewhere, including 14 wrongful US arrests [[GOV-31](#ref-GOV-31)], a figure that is a floor because police rarely disclose face-recognition use [[GOV-30](#ref-GOV-30)].

**Score: 3 / 4, net −1 (−2 on mechanism); high confidence in direction, medium in magnitude.** Attitude data are ambiguous: the share of Americans reporting little or no control over company data *fell* from 81% in 2019 to 73% in 2023 [[SOV-06](#ref-SOV-06)], which can be read as resignation [[SOV-30](#ref-SOV-30)] or, as the ledger's verifier prefers, as not evidence of it, since the drop may reflect a question-wording change [[FOR-13](#ref-FOR-13)]. The pre-AI erosion concerned *collection*. AI adds an erosion of *interpretation* that individual consent cannot reach, because inference uses patterns learned from other people.

## 6.5 Intellectual sovereignty

**Strengthening.** This is where AI most clearly democratises. GPT-5 launched at USD 1.25 per million input tokens [[ECO-11](#ref-ECO-11)]. On OpenRouter, token volume grew about 25x in the year to November 2026 while the average price paid fell about 84%, driven largely by a shift to open-weight models [[ECO-13](#ref-ECO-13)]. Capable models now run on personal devices [[PET-36](#ref-PET-36)], so prompts need never leave the user's hardware.

**Weakening.** Dependence is moving to fewer, larger intermediaries. Frontier training compute grows 4–5x a year [[FOR-24](#ref-FOR-24)], and the cost of running frontier-level models has risen even as fixed-capability prices fall [[ECO-08](#ref-ECO-08)]. Three firms hold 63% of cloud infrastructure spending [[HIS-35](#ref-HIS-35)]. Hosted assistants retain intimate records: ChatGPT memory has referenced all past chats since April 2025 [[AGT-41](#ref-AGT-41)]. Their reliability about people is poor, with PersonQA hallucination rates of 33% for o3 and 48% for o4-mini [[AGT-33](#ref-AGT-33)]. Labs also act as private legislators over what individuals may do with intelligence, through usage policies that differ in how explicitly they name inference capabilities such as de-anonymisation [[GAP-55](#ref-GAP-55)]. They are biometric collectors too: Anthropic's privacy policy permits ID-and-selfie verification for some consumer users through a vendor [[GAP-57](#ref-GAP-57)].

Chilling effects enter only the mechanism-only score, at low confidence. Chilling depends on *perceived* rather than actual capability, so a viral lip-reading claim that did poorly in a single informal blind test [[MMA-04](#ref-MMA-04), unverifiable; [MMA-05](#ref-MMA-05)] can still change behaviour. The classic chilling-effect studies are summarised in the research dossiers but are not ledger claims.

**Score: 4 / 3, net +1 (mechanism-only weakening 4); low confidence.** Access gains are verified and large. Dependence costs are real but mostly unmeasured, and the open-weight channel is the main hedge against them.

## 6.6 What the framework misses

The framework is a useful checklist but a flawed instrument, for four reasons.

**The dimensions are not independent.** Time is a factor of production, so Time and Economic double-count productivity evidence; the writing-task study is cited under both [[SOV-25](#ref-SOV-25)]. Information is an input to the other three: insurer scoring from telematics [[COR-41](#ref-COR-41)] is an Information loss that shows up as an Economic one. Net scores should not be summed into a single index.

**The dimensions are unevenly measurable.** Information has proxies such as attitude series [[SOV-06](#ref-SOV-06)], enforcement totals [[SOV-13](#ref-SOV-13)] and deletion counts [[COR-21](#ref-COR-21)]; Intellectual has none in the evidence base. The scores partly reflect how well each dimension is documented.

**The individualist framing misses the main AI harm.** Every dimension is defined as an individual's *control*. But group and networked inference classify people who shared nothing, using correlations learned from others (inference). Perfect personal hygiene does not protect against that. The prompting video's advice on two-factor authentication, hardware keys and unique passwords defends credentials, where observation-based attacks exist [[MMA-15](#ref-MMA-15); [MMA-16](#ref-MMA-16)]. It does nothing against attribute inference or deanonymisation [[ECO-27](#ref-ECO-27); [ECO-30](#ref-ECO-30)].

**Two dimensions are missing.** The adversarial review proposed **Associational sovereignty**: the ability to organise, protest and dissent without being mapped. It is not reducible to Information, because the harm falls on the group and on collective action. Its evidence is among the strongest in the base. A cluster aligned with a Chinese municipal security service used Claude for "stability maintenance" surveillance, and in one episode re-prompting produced guidance naming 10 private citizens as targets [[AGT-31](#ref-AGT-31)]. Operators of a protest-monitoring tool used ChatGPT to market and debug it [[AGT-28](#ref-AGT-28)]. At least eight Washington State agencies appear to have enabled sharing of licence-plate data with US Border Patrol despite sanctuary law [[GOV-29](#ref-GOV-29)]. Freedom House reported a 16th consecutive year of decline in internet freedom, though its 2026 sample changed, so the streak is not strictly comparable [[FOR-41](#ref-FOR-41)]. A provisional score is strengthening 1 (encrypted organising tools, conceptual) and weakening 4, net −3, with mechanism-only weakening 5 because chilling of organising is unmeasured.

The second candidate is **Procedural sovereignty**, the ability to know about and challenge an inference made about oneself. Wrongful arrests from face-recognition reliance [[GOV-31](#ref-GOV-31)] and field use of an app that cannot reliably verify identity [[GOV-22](#ref-GOV-22)] show the gap. Australia's duty to disclose substantially automated decisions [[GAP-03](#ref-GAP-03)] and California's automated-decision rules [[GAP-24](#ref-GAP-24)] are early instruments aimed at it.

Finally, sovereignty is **positional**. Capability can rise in absolute terms while position relative to institutions falls. The scores above are absolute; Chapter 7 measures the relative picture.

## 6.7 The central paradox

Individuals are more economically and intellectually capable than ever, yet more surveillable and more controllable. The paradox dissolves once one sees that both trends run on the same input, distributed asymmetrically.

Write an actor's analytical power over a population, schematically, as **intelligence × data coverage × authority to act**. Until about 2022 intelligence was the binding term for almost everyone. Data-rich institutions held far more than they could interpret; as Bruce Schneier put it, "spying is limited by the need for human labor" [[ECO-31](#ref-ECO-31)]. AI has driven the price of the intelligence term toward zero *for every buyer at once* [[ECO-03](#ref-ECO-03); [ECO-06](#ref-ECO-06)]. That is the individual's gain. But a common factor falling toward zero does not equalise a product of three terms. It unlocks latent asymmetries in the other two.

The economic synthesis illustrates this with its own cost estimates [[ECO-45](#ref-ECO-45)]. Suppose an institution holds 10 million one-hour transcripts. Human analysis at USD 56 or more each would cost at least 10,000,000 × 56 = USD 560 million, a budget no agency could justify for routine use, so the data stayed practically obscure. AI analysis at USD 0.002–0.14 each costs 10,000,000 × 0.002 = USD 20,000 to 10,000,000 × 0.14 = USD 1.4 million. The individual can now have their own documents analysed for fractions of a cent, but holds no 10-million-person corpus, and the falling price provides none. The calculation is illustrative and excludes collection, storage and accuracy costs. The same price collapse gives individuals a bounded gain and unlocks a stock of already-collected data for institutions.

Public opinion mirrors the paradox. In 2023, 62% of AI-aware Americans expected company AI use to make life easier, while 81% expected it to put personal information to uncomfortable uses [[SOV-09](#ref-SOV-09)]. By 2025, 50% were more concerned than excited, up from 37% in 2021 [[SOV-10](#ref-SOV-10)]. The pattern is compatible with resignation but does not demonstrate it [[SOV-29](#ref-SOV-29)].

## 6.8 Do productivity gains become freedom?

Three conditions would have to hold. The evidence base supports none of them directly.

1. **Workers capture the gains.** No wage, labour-share or self-employment data were verified. The productivity studies measure employer-side output [[SOV-28](#ref-SOV-28)]. Business-spending data show token consumption up 89% while spending stayed flat and price per token fell 47% [[ECO-14](#ref-ECO-14)]; 1.89 × 0.53 ≈ 1.00 confirms the arithmetic. The price decline passed to buyers, mainly firms. *Inference:* first-round surplus is captured mainly by deploying organisations.
2. **Saved time becomes discretionary.** The 40% saving is per task [[SOV-25](#ref-SOV-25)]. Nothing measures whether hours or workloads changed.
3. **The productivity tool is not a monitoring tool.** An employer-deployed assistant logs every interaction. The EU ban on workplace emotion recognition takes call-centre voice and webcam tracking as an illustration [[REG-15](#ref-REG-15)], the very setting of the largest measured gain [[SOV-22](#ref-SOV-22)]. Inference-based scoring already prices individuals [[COR-37](#ref-COR-37); [COR-41](#ref-COR-41)].

The Economic and Information dimensions interact here. Employer monitoring and inference-based pricing are mechanisms through which institutions can capture the gains AI gives individuals. This is a mechanism, not a measured effect. There are positive channels too. A solo operator who owns their tools keeps the gains; novices gain most [[SOV-22](#ref-SOV-22); [SOV-24](#ref-SOV-24)], which lowers entry barriers; and workers in the writing experiment were twice as likely to use ChatGPT in their real jobs two weeks later [[SOV-27](#ref-SOV-27)].

<div class="callout"><strong>Key finding.</strong> AI strengthens Intellectual and, weakly, Time sovereignty, weakens Information sovereignty, and has an unknown net effect on Economic sovereignty. The most clearly weakened dimension is one the framework omits: Associational sovereignty, provisionally −3. Productivity gains translate reliably into capability, but into freedom only where the individual owns the tool, the output and the time, as the self-employed and users of local or open-weight models do. For employees using employer-hosted AI, the default is more output, more data about the worker and an uncertain wage effect. Confidence is low, because wage, hours and self-employment data are absent.</div>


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

**Individuals (net 0).** Individuals gained intelligence: frontier models at retail prices, with GPT-5 launched at USD 1.25 per million input tokens [[ECO-11](#ref-ECO-11)], a shift to cheaper open-weight models [[ECO-13](#ref-ECO-13)] and capable on-device models [[PET-36](#ref-PET-36)]. They gained some deletion tools [[COR-14](#ref-COR-14); [COR-21](#ref-COR-21)]. But their information position deteriorated, through cheap deanonymisation [[ECO-30](#ref-ECO-30)] and commoditised investigation [[AGT-16](#ref-AGT-16)], and their legal rights are exercised mostly by regulators on their behalf [[SOV-31](#ref-SOV-31)]. Absolute capability rose while relative position fell.

**Democratic governments (net +2, revised up).** US growth came mainly through procurement rather than new statute, on this report's inference, with RISAA's provider definition a partial exception [[GOV-38](#ref-GOV-38)]. Agencies buy commercially available information [[GOV-06](#ref-GOV-06)], under a policy framework that formalises purchases rather than prohibiting them [[GOV-08](#ref-GOV-08)]. ICE holds a Clearview contract describing more than 50 billion facial images [[GOV-16](#ref-GOV-16)] and a Palantir ImmigrationOS contract worth about USD 60 million [[GOV-19](#ref-GOV-19)]. More than 109,000 Flock licence-plate cameras have been mapped [[GOV-27](#ref-GOV-27)]. ICE's Mobile Fortify face-recognition app was used about 100,000 times in the field and was approved after DHS dismantled centralised privacy review [[GOV-22](#ref-GOV-22)]; a related app gives 287(g) local police matching against more than 250 million records with 15-year photo retention [[GOV-23](#ref-GOV-23)]. The adversarial review ruled that the Section 702 lapse is not a constraint: collection continued under certifications valid to March 2027 [[GOV-02](#ref-GOV-02); [GOV-03](#ref-GOV-03)], and the deadline itself was disputed [[HIS-08](#ref-HIS-08)]. Legislative failure had no operational effect. Constraint arrived only after the fact and partially. A court held the IRS–ICE address-sharing procedure unlawful after disclosures had occurred [[GOV-24](#ref-GOV-24)]; licence-plate data appears to have reached Border Patrol despite a state sanctuary law [[GOV-29](#ref-GOV-29)]; at least 30 localities dropped Flock [[GOV-28](#ref-GOV-28)]. EU governments, constrained by the AI Act's Article 5 prohibitions [[REG-13](#ref-REG-13)], would score about +1.

**Authoritarian states (net +2).** AI turned security bureaucracies into producers of dossiers on named individuals. A cluster of accounts aligned with a Chinese municipal security service used Claude for "stability maintenance" surveillance and transnational repression; a separate case involved dossiers on diaspora communities [[AGT-31](#ref-AGT-31)]. Chinese-linked vendors had supplied AI surveillance technology in 63 countries by 2019 [[GOV-10](#ref-GOV-10)]. There is no meaningful judicial check.

**Employers (net +1, low confidence).** Productivity gains are recorded as firm output [[SOV-22](#ref-SOV-22); [SOV-28](#ref-SOV-28)]. The EU's ban on workplace emotion recognition [[REG-15](#ref-REG-15)] is the main constraint identified. Monitoring adoption could not be verified.

**Technology platforms (net +1).** US internet advertising revenue roughly doubled between 2019 and 2024 [[COR-32](#ref-COR-32); [COR-31](#ref-COR-31)]. Three firms hold 63% of cloud infrastructure spending [[HIS-35](#ref-HIS-35)]. New first-party sensors are arriving, with more than 7 million Meta AI glasses sold in 2025 [[FOR-34](#ref-FOR-34)] and a face-recognition feature reportedly considered [[AGT-19](#ref-AGT-19)]. The deregulatory turn lowers risk most for the largest data holders [[REG-38](#ref-REG-38)], though a USD 1.4 billion biometric settlement shows liability remains possible [[REG-08](#ref-REG-08)]. The net is +1 rather than +2 because platforms were already dominant in 2020.

**Financial institutions (net +1, low confidence).** The ledger contains no verified claim on bank or payment-network AI. The scores reflect structural position only, and the federal rule that would have treated many brokers as consumer reporting agencies was withdrawn [[COR-01](#ref-COR-01)].

**Insurers (net 0).** The telematics-to-pricing pipeline was real, with General Motors selling driving data to brokers [[COR-37](#ref-COR-37)], and the resulting score is an inference [[COR-41](#ref-COR-41)]. GM ended the arrangements in 2024 [[COR-37](#ref-COR-37)], the FTC imposed a five-year ban on sharing with consumer reporting agencies [[COR-36](#ref-COR-36)], and Texas's suit against Allstate and Arity was dismissed on jurisdiction [[COR-39](#ref-COR-39)]. Gains and constraints roughly offset.

**Data brokers (net 0).** AI raises the inferential value of broker holdings [[COR-42](#ref-COR-42)], and government remains a buyer [[GOV-20](#ref-GOV-20)]. Against that, agents doing open-source investigation substitute for broker compilation: the USD 16 agent in one preprint used only public web sources [[AGT-16](#ref-AGT-16)]. State enforcement is tightening through DROP deletions [[COR-21](#ref-COR-21)] and FTC location-data orders [[COR-35](#ref-COR-35)].

**AI labs (net +2).** Labs are a new actor class. They control frontier compute, which grows 4–5x a year [[FOR-24](#ref-FOR-24)], and hold users' most intimate records in chat histories with memory [[AGT-41](#ref-AGT-41)]. They act as de facto regulators through usage policies [[GAP-50](#ref-GAP-50); [GAP-55](#ref-GAP-55)], and they see misuse no one else sees [[AGT-29](#ref-AGT-29); [AGT-31](#ref-AGT-31)]. A federal task force now challenges state AI laws [[REG-02](#ref-REG-02)], though no state law has yet been pre-empted [[REG-05](#ref-REG-05)].

**Criminal organisations (net unknown).** The relative gain is plausibly largest for actors who began with no analytic capacity, such as stalkers, extortionists and fraud crews. For them a USD 1–4 unmasking [[AGT-10](#ref-AGT-10)], a USD 16–100 dossier [[AGT-16](#ref-AGT-16); [AGT-17](#ref-AGT-17)] or a face-to-address pipeline built from consumer parts [[AGT-18](#ref-AGT-18)] is a new good, not a cheaper one. Red-team attacks raised agent-hijacking success from 11% to 81% [[AGT-36](#ref-AGT-36)]. But criminal use of open-weight models leaves no trace [[REG-39](#ref-REG-39)], so absence of evidence is weak evidence of absence. The review therefore replaced a numerical score with "unknown; mechanism strongly positive; evidence censored".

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

Intelligence is the most evenly distributed resource. Data, distribution and legal authority are the least. The pattern follows from the evidence on prices [[ECO-03](#ref-ECO-03); [ECO-13](#ref-ECO-13)] and on holdings [[GOV-06](#ref-GOV-06); [COR-31](#ref-COR-31); [HIS-35](#ref-HIS-35)]. **AI decentralises intelligence and concentrates the returns to data.** Wide access does not decentralise power over *people*, because that power comes from pointing intelligence at a population and acting on the result. Pointing requires data. Acting requires distribution or legal authority. Cheaper models diffuse neither.

Figure 12 shows the consequence. Each actor is placed by its summed intelligence and compute scores (empowerment) and its summed data and legal-authority scores (control). Individuals sit at 3 + 2 = 5 on empowerment, level with insurers, brokers and criminal organisations, but at 1 + 1 = 2 on control, against 5 + 5 = 10 for authoritarian states and 4 + 4 = 8 for democratic governments. AI narrows the horizontal gap far more than the vertical one.

![Fig. 12 — Individual empowerment versus institutional control in 2026: actors positioned by summed intelligence-systems and compute scores against summed data-access and legal-authority scores. Source: sovereignty and power synthesis actor scores (analyst judgement, 0–5 per resource, summed); positions are ordinal, not measured.](../charts/fig12_empowerment_vs_control.png)

Two claims in the prompting video can be tested against this picture. The claim that public models lag internal ones is weakly supported in one measured case: Anthropic's restricted Mythos Preview geolocated photos with a 37.0 km median error, against 47.2 km for the released Mythos 5, and 23.7% against 23.1% within 1 km [[MMA-30](#ref-MMA-30)]. That is a small lead, not a regime change. The claim that three companies control the technology holds for cloud infrastructure [[HIS-35](#ref-HIS-35)]. It does not hold for model access, given the shift to open-weight models [[ECO-13](#ref-ECO-13)].

<div class="callout"><strong>Key finding.</strong> AI equips the individual while handing a far larger, already-collected stock of data to institutions with the authority to act on it. On the post-review scores, individuals' intelligence sits within two points of the strongest institutions', while their data, distribution and legal-authority scores sit four points below. The actors with the largest net gains, authoritarian states, democratic governments as buyers and AI labs, are those that combine data with coercive authority or frontier compute.</div>

## 7.5 Architectures compared

Who gains from AI, and whether misuse can be seen or stopped, depends heavily on how intelligence is delivered. Four architectures dominate.

| Architecture | Who gains intelligence | Privacy for the user | Can misuse be seen or stopped? | Binding governance lever |
|---|---|---|---|---|
| Proprietary hosted (frontier APIs and assistants) | Anyone who can pay retail prices [[ECO-11](#ref-ECO-11)] | Weak by default: the provider holds logs and memory [[AGT-41](#ref-AGT-41)]; attested private clouds partly mitigate [[PET-36](#ref-PET-36)] | Partly: labs detect and ban [[AGT-29](#ref-AGT-29); [AGT-31](#ref-AGT-31)], but splitting a task into benign steps evades refusals [[REG-36](#ref-REG-36)] | Lab usage policy, plus law on the deployer |
| Open-weight | Anyone with modest hardware; the main driver of 2026 price falls [[ECO-13](#ref-ECO-13)] | Strong for one's own data if run locally; none for the people it is used to analyse | No vendor-side trace [[REG-39](#ref-REG-39)] | Only use-based law, such as AI Act Article 5 [[ECO-43](#ref-ECO-43)] |
| Centralised state or vendor platforms (Palantir, Clearview, Flock) | The institutions that license them | None for the people analysed; error falls on them [[GOV-22](#ref-GOV-22); [GOV-31](#ref-GOV-31)] | By courts, procurement and local politics [[GOV-24](#ref-GOV-24); [GOV-28](#ref-GOV-28)] | Procurement and data-sharing law [[GOV-38](#ref-GOV-38)] |
| Decentralised and on-device (end-to-end encryption, on-device models) | Users and device makers | Strongest available, but per channel only [[PET-35](#ref-PET-35)] | Not applicable; the main risk is state pressure on the vendor [[PET-42](#ref-PET-42)] | Encryption policy, increasingly fragmented by jurisdiction [[FOR-36](#ref-FOR-36)] |

**Open weights are dual-use.** The adversarial review rejected the framing of open-weight models simply as "the individual's hedge". They are the only architecture that decentralises both intelligence and the privacy of one's own prompts. They are also an unmonitored capability for inference about everyone else, and they remove the only real-time misuse detection that exists. The evidence on both sides is instructive. When OpenAI banned the "Peer Review" account cluster in February 2025, which had used ChatGPT to market and debug a social-media monitoring tool reportedly feeding protest reports to Chinese security services, it saw no evidence that the tool itself ran on its models [[REG-35](#ref-REG-35); [AGT-28](#ref-AGT-28)]. The ledger's verifier adds that the tool appeared to be built on Meta's open-weight Llama model. That attribution is a note-level detail from the fact-check, not part of the verified claim text, and should be read as such. The contrasting case is the Chinese security-service cluster that used a hosted model for surveillance and target lists: it was detected only because the model was hosted [[AGT-31](#ref-AGT-31)]. Safety tuning can also be removed cheaply from open weights, on research outside the ledger. The evidence base contains no measurement of individuals actually using local models for privacy.

For this report's central threat, inference about people from data they did not control, the monitoring loss is at least as large as the privacy gain. Open weights also drive the price collapse that diffuses intelligence [[ECO-13](#ref-ECO-13)] and are the strongest counterweight to concentration at the model layer. The scenario model reflects this ambivalence: its open-weight driver was re-read after review to lean slightly more toward Surveillance Dominance than before, but not as far as the escalatory review proposed. Proprietary hosting does the reverse of open weights: it allows oversight but centralises intimate data. No architecture by itself decentralises data, distribution or legal authority. Those are governed by law, not by model design.

**Incidental identification is an architectural problem, not only a misuse problem.** Use-based rules presume someone deliberately chose to identify a person. An agent can do it unasked. On Ko et al.'s InferLink benchmark, agents sometimes identified the correct individual when no re-identification was requested: 16 of 20 cases for a Claude 4.5-family model, exact variant unspecified, with a 95% interval of roughly 56–94% [[AGT-14](#ref-AGT-14)]. The result is snippet-verified, small-sample and set in a benchmark rather than in the wild. It still exposes a gap. The adversarial review accepted it with qualifications: incidental identification causes harm only when its output is retained, disclosed or acted upon, and those are regulable events. It therefore added a design default for agent developers and deployers: suppress identity resolution that the task did not require, log it when it occurs, and neither retain nor disclose its results. Framed as an output and retention default, the duty can be met at negligible cost by open-weight and small developers as well as by large labs.

<div class="callout warn"><strong>Evidence caution.</strong> The two load-bearing items in this section are thinly sourced. The Llama attribution for the "Peer Review" tool comes from a verifier's note, not the verified claim. The unrequested re-identification result rests on 20 benchmark cases seen through search-result snippets. Both point in the same direction as the better-evidenced claim that open-weight use evades vendor-side controls [[REG-39](#ref-REG-39)], but neither should be quoted without its caveat.</div>

This bears on the prompting video's suggestion that Congress could limit three companies. Rules aimed only at hosted frontier labs would bind the monitored channel and leave the open-weight channel untouched. Licensing a handful of labs would also raise entry costs and tend toward the consolidation the scenario model associates with Surveillance Dominance. Rules attached to *deployers and uses*, such as biometric consent statutes, Article 5-style prohibitions and procurement limits, are model-agnostic and therefore the binding constraint [[REG-39](#ref-REG-39)]. Their weakness is enforcement capacity: about EUR 1.2 billion a year in GDPR fines, with 57% of cumulative fines imposed through one regulator, is the benchmark [[SOV-14](#ref-SOV-14); [SOV-15](#ref-SOV-15)].

## 7.6 Competing readings

Several readings cut against this chapter's emphasis. The deflationary reading holds that AI is an accelerant rather than a cause, because most friction was gone before large language models. Four location points identified 95% of 1.5 million people in 2013 [[HIS-18](#ref-HIS-18)]; face-search failure rates fell about twenty-fold between 2014 and 2018 [[HIS-25](#ref-HIS-25)]; a classical method re-identified 56.0% of Netflix users against 79.2% for LLM agents [[AGT-13](#ref-AGT-13)]; and brokers held data on nearly every US consumer by 2014 [[HIS-15](#ref-HIS-15)]. Government-backed actors using Gemini gained speed and volume but no novel capabilities [[AGT-32](#ref-AGT-32)], and only a few reasoning models beat Google Lens at geolocation, not by much [[MMA-29](#ref-MMA-29)]. A second reading stresses benefits: live facial recognition contributed to arrests for violence against women and girls [[GOV-33](#ref-GOV-33)], which a framework scoring state capability only as loss misses.

Expert positions outside the ledger span a wide range, from arguments that behavioural prediction is overstated and concentration is the real harm, to warnings about authoritarian entrenchment. These positions do not change the scores. They show that the chapter's central inference, that AI decentralises intelligence but concentrates the returns to data, is shared by sceptics and alarmists alike. They disagree about how well inference works on individuals.

## 7.7 Implications

Three conclusions follow. First, AI does not destroy privacy uniformly; it removes the interpretation barrier that protected data already collected, and the beneficiaries are actors who already held data and authority. Second, the individual is better equipped than ever and worse positioned. Third, a strategy to preserve sovereignty must target the resources AI does not diffuse: limits on use and inference, not only collection; procurement and data-sharing law for governments; collective rather than individual enforcement, as with rights delegated to state machinery on the DROP model; default suppression of incidental identity resolution by agents [[AGT-14](#ref-AGT-14)]; and keeping on-device and open-weight inference viable as a hedge for one's own data, while attaching use-based duties to anyone who deploys such models to analyse other people. Each is a policy inference, developed further in the governance chapter.


# 8. Privacy-Preserving Intelligence

Earlier chapters showed that AI has removed most of the cost of *interpreting* information. This chapter asks the reverse question: can people have the benefits of advanced AI without handing their personal data to whoever runs the model? It rates the privacy-enhancing technologies (PETs) that matter for AI on maturity, overhead, adoption and the kind of guarantee they give, asks whether privacy can move from institutional promise to technical enforcement, and sets out the combination the evidence supports.

The short answer is that privacy can be made technically enforceable *channel by channel*, for data in someone's custody. No technology reaches inference from data that is already public, or what an authorised recipient does with data after receiving it [[PET-35](#ref-PET-35)]. That gap is where most of the retroactive exposure described earlier in this report sits, and closing it is a task for law, which Chapter 9 takes up.

## 8.1 How the technologies are rated

Each technology is rated on four measures. They are structured analyst judgements from the privacy-technology workstream, revised after independent fact-checking and the remediation audit. They are not measurements.

- **Technology readiness level (TRL, 1–9)** measures deployment maturity. A 9 means operational use at scale, 7–8 means limited or beta deployment, and 4–6 means a validated prototype. TRL does not measure security strength. The one exception is anti-face-recognition cloaking, which is rated on efficacy because its software ships but does not work durably.
- **Overhead** is the compute or latency multiplier against the same computation on unprotected data.
- **Adoption (0–10)** is an ordinal reach score: 10 means three billion or more users by default, 9 about one billion, 8 about 100 million, 7 about 10 million, 6 about one million, 5 about 100,000, 3 pilots or research releases, and 1 laboratory only.
- **Enforceability** takes one of three values. *Technical* means the guarantee holds even if the operator wants to break it. *Hybrid* means it is technical but conditional on hardware roots of trust, attestation or parameter choices. *Institutional* means it rests on a promise, a contract or the law.

![Fig. 13 — Privacy-enhancing technology maturity matrix, 2026: readiness, compute overhead against plaintext and adoption for 18 technologies. Source: canonical pet_maturity_matrix dataset (privacy-technology workstream, remediation pass and audit); ratings are structured judgements, not measurements.](../charts/fig13_pet_maturity_matrix.png)

## 8.2 On-device AI

The cheapest strong guarantee is not to compute on personal data remotely at all [[PET-36](#ref-PET-36)]. Apple's 2025 on-device model had about 3 billion parameters and handed harder requests to a server model on Private Cloud Compute [[PET-01](#ref-PET-01)]. In June 2026 Apple announced a third-generation model family, reported as five models with two on-device, which it says were "custom-built in collaboration with Google". The event is confirmed. The reported size of the larger on-device model, about 20 billion sparse parameters stored in flash, could not be verified in the remediation audit and is treated here as indicative only [[PET-37](#ref-PET-37)]. Google's Gemini Nano models were 1.8 and 3.25 billion parameters in the Gemini 1.0 report [[PET-02](#ref-PET-02)]. They run through Android's AICore service, which enforces per-app quotas and is limited to supported devices [[PET-03](#ref-PET-03)].

On-device inference rates TRL 9 and adoption 8.5, with essentially no privacy overhead. It addresses provider and cloud access to personal context. Its cost is a capability gap, and the most demanding requests still escalate to the cloud [[PET-38](#ref-PET-38)]. The adoption barriers are hardware, since capable models need recent devices, and that residual gap. On-device processing stops the provider *observing* inputs. It does not limit what the model *infers*, and whether inferences stay local depends on the operating-system vendor, app permissions and telemetry (inference).

## 8.3 End-to-end encryption

End-to-end encryption (E2EE) of messaging is the most mature PET in the evidence base. WhatsApp completed its Signal Protocol rollout in April 2016 [[PET-12](#ref-PET-12)] and reports more than 3 billion monthly users, a company self-report [[PET-13](#ref-PET-13)]. Messenger made E2EE the default from December 2023 [[PET-11](#ref-PET-11)], and iMessage, encrypted since 2011, added post-quantum protection in 2024 [[PET-14](#ref-PET-14)]. Signal reportedly has 70–100 million monthly users (unverified) [[PET-47](#ref-PET-47)]. Cross-platform RCS encryption between iPhone and Android, based on the MLS standard, entered beta on 11 May 2026. It works only when every participant's carrier supports it, covers content but not metadata, and was still labelled beta in October 2026 [[PET-15](#ref-PET-15)].

E2EE rates TRL 9, adoption 10 and roughly 1x overhead. It addresses the provider and the network reading content in transit, and it is technically enforced. Its gaps are well defined. Metadata needs separate and less widely deployed PETs, such as oblivious HTTP relays, sealed sender, mixnets and Tor [[PET-35](#ref-PET-35)]. Backups are a second gap: Messages in iCloud sits in standard iCloud Backup, which Apple can read unless Advanced Data Protection (ADP) is switched on [[PET-14](#ref-PET-14)]. Compromised endpoints are a third. AI features that need plaintext must run on the device or in an attested enclave.

The binding constraint on E2EE is now political rather than technical. Apple withdrew ADP for UK users in February 2025 after a technical capability notice under the Investigatory Powers Act, and ADP was still unavailable there in late November 2026 [[PET-42](#ref-PET-42); [FOR-36](#ref-FOR-36)]. On 19 November 2026 the Investigatory Powers Tribunal ruled that the government could not keep secret the fact that it had served the notice. The ruling was procedural, the notice's contents remain undisclosed, and a substantive hearing is reported for 2027 [[PET-43](#ref-PET-43)].

## 8.4 Confidential computing and the private AI clouds

Cryptographic computation on encrypted data is still too slow for large models (section 8.5), so all three large consumer-AI providers have adopted designs based on trusted execution environments (TEEs). These are hardware-isolated enclaves whose software can be remotely attested [[PET-36](#ref-PET-36)].

| Design | Launched | Principal claims | Independent scrutiny |
|---|---|---|---|
| Apple Private Cloud Compute | June 2024 | Stateless computation, enforceable guarantees, no privileged runtime access, non-targetability, verifiable transparency; devices send data only to nodes whose software appears in a public transparency log [[PET-04](#ref-PET-04)] | Security guide, research environment, selected source and a bounty of up to USD 1 million [[PET-05](#ref-PET-05)]; a 2026 academic measurement found behaviour consistent with statelessness (preprint, unverified) [[PET-39](#ref-PET-39)] |
| PCC on Google Cloud | June 2026 (beta) | Only the most demanding requests; NVIDIA Blackwell confidential computing, Intel TDX CPUs, Google Titan chips; protections phased in during the beta [[PET-38](#ref-PET-38)] | Apple's research tool reportedly could not yet parse these attestations [[PET-38](#ref-PET-38)] |
| Meta Private Processing (WhatsApp) | April 2025 | Confidential virtual machine; requests encrypted to the enclave; no retention after the session; measurements checked against a third-party ledger [[PET-40](#ref-PET-40)] | Meta's own claims; no independent verification found [[PET-40](#ref-PET-40)] |
| Google Private AI Compute | November 2025 | Gemini on TPUs in Titanium Intelligence Enclaves; AMD-based CPU TEE; ephemeral sessions; IP-blinding relay [[PET-41](#ref-PET-41)] | NCC Group found a timing side channel in the relay, rated low risk by Google; the TPU platform has had less scrutiny than CPU TEEs [[PET-41](#ref-PET-41)] |

The overhead is small. An industry-affiliated preprint measured confidential-computing overhead on NVIDIA H100 at under 7% for most typical LLM queries [[PET-06](#ref-PET-06)]. A single 2026 study, unverified here, reports 13–22% throughput loss for dense-model decoding on Blackwell B300 [[PET-45](#ref-PET-45)]. The private clouds rate TRL 7–8 and adoption 7–8. They address a remote operator reading prompts and retaining them after a session. Their enforceability is hybrid: technical against the operator's software and staff, but conditional on the hardware.

### The 2025 physical attacks

Three academic attacks in 2025 showed how conditional that is. Each placed a cheap interposer on the memory bus of a server to which the attacker had physical access.

| Attack (2025) | Memory type | Approximate cost | What it broke |
|---|---|---|---|
| Battering RAM | DDR4 | under USD 50 | Arbitrary read and write of Intel SGX enclave memory; AMD SEV-SNP attestation undermined, with sources differing on extent [[PET-07](#ref-PET-07)] |
| WireTap | DDR4 | about USD 500–1,000 | SGX attestation keys, via deterministic memory encryption; confirmed in an Intel advisory, with no CVE issued [[PET-08](#ref-PET-08)] |
| TEE.Fail | DDR5 | under USD 1,000 | Keys, including attestation keys from fully updated machines, extracted from Intel TDX and AMD SEV-SNP; researchers say forged attestation can compromise NVIDIA GPU confidential computing [[PET-09](#ref-PET-09)] |

Intel and AMD treat physical attacks as out of scope, and AMD said it has no plans to mitigate TEE.Fail [[PET-09](#ref-PET-09)]. TEEs therefore give strong protection against a remote or software-level cloud operator, but not against an adversary with physical access to the host, including a malicious or coerced insider [[PET-10](#ref-PET-10)]. An extracted attestation key lets a compromised node impersonate a genuine one, which undermines the verifiability private clouds rely on, and Apple's Google Cloud nodes use the hardware class TEE.Fail targeted [[PET-10](#ref-PET-10)]. The fact-checker adds that memory-integrity protection or randomised encryption could change this [[PET-10](#ref-PET-10)]. The fair description of 2026 private AI clouds is "verifiable but physically breakable" [[PET-36](#ref-PET-36)]: a real improvement on a privacy policy, not a mathematical guarantee.

## 8.5 Cryptographic and statistical techniques

**Differential privacy (DP)** adds calibrated noise so that released statistics reveal little about any one person. It is mature for statistics but contested in its parameters. The 2020 US Census used a total budget equivalent to ε = 19.61, and the National Academies noted that the protection actually realised at such values is hard to know [[PET-20](#ref-PET-20)]. Apple's early telemetry allowed a privacy loss of up to 16 per day across four uses [[PET-21](#ref-PET-21)]. NIST finalised guidance on evaluating DP claims in March 2025 [[PET-33](#ref-PET-33)]. Google's 1-billion-parameter VaultGemma was trained with ε ≤ 2 at the sequence level, with utility Google compares to non-private models from about five years earlier [[PET-22](#ref-PET-22)]. DP for statistics rates TRL 9; DP training of billion-parameter models rates TRL 6, at an analyst-estimated 5–10x compute plus that utility lag. DP limits what can be learned about a person's *participation* in a dataset. It does not stop a population-level inference from being applied later to an individual who is observed (inference).

**Federated learning (FL) and secure multiparty computation (MPC)** keep raw data distributed. Google has trained its Gboard keyboard models with FL since 2017 and has reported FL with formal DP guarantees [[PET-23](#ref-PET-23)]. MPC has run in production since a Danish sugar-beet auction in January 2008, and later uses include wage-gap studies, advertising measurement and split-trust telemetry aggregation [[PET-24](#ref-PET-24)]. Both rate TRL 9 for narrow uses. The analyst-estimated overheads are about 1–10x for FL and 10–1,000x for MPC. MPC's guarantee also assumes the parties do not collude. The barrier is bespoke engineering: neither is yet a general infrastructure for computation across institutions [[PET-24](#ref-PET-24)].

**Fully homomorphic encryption (FHE)** computes directly on encrypted data. Its core operation has become orders of magnitude faster, from about half an hour per ciphertext in 2011 to under 0.1 seconds per gate in 2016, though the units differ [[PET-16](#ref-PET-16); [PET-17](#ref-PET-17)], and vendors report GPU timings under a millisecond (unverified) [[PET-48](#ref-PET-48)]. FHE is in consumer production for narrow tasks. Apple uses it for private landmark lookup and caller-ID lookup, combined with DP and an IP-hiding relay [[PET-19](#ref-PET-19)]. General computation remains, on commonly cited estimates, roughly 10^3^–10^6^ times slower than plaintext, and private LLM inference under FHE is at research-prototype scale [[PET-18](#ref-PET-18)]. Narrow FHE rates TRL 9; general FHE rates TRL 4 with adoption of 1. We judge private frontier-model inference under FHE unlikely before the 2030s without volume FHE accelerators (forecast).

**Zero-knowledge (ZK) proofs** let a person prove a predicate, such as being over 18, without revealing anything else. Google open-sourced its Longfellow ZK libraries for age assurance and digital identity in July 2025 [[PET-25](#ref-PET-25)]. The European Commission's age-verification blueprint added ZK proofs in October 2025, and the Commission described the app as technically ready in April 2026; the EFF opposes the approach [[PET-26](#ref-PET-26)]. Proof generation for credential predicates takes sub-second to seconds on a phone [[PET-36](#ref-PET-36)]. ZK credentials rate TRL 8 and adoption 5. They address over-disclosure in identity and age checks. Residual trust sits with the credential issuer, and with the risk that mandated checks expand identity infrastructure faster than they protect privacy.

## 8.6 Identity, storage, retention and agents

**Decentralised identity and the EU Digital Identity Wallet.** Under eIDAS 2.0, each member state must offer at least one wallet with selective disclosure by about 24 December 2026, and regulated private relying parties must accept wallets about a year later [[PET-27](#ref-PET-27)]. Deployment lags the law. One research note reports zero certified wallets as of October 2026, with only Denmark and Italy running national wallets in production by mid-December. Trackers disagree, and the count is unverified [[PET-46](#ref-PET-46)]. The wallet rates TRL 8, adoption 6.5 and hybrid enforceability. It addresses central identity honeypots and over-sharing.

**User-controlled storage** (personal data stores) would move custody from platforms to individuals. The evidence base contains no ledger claims on it, so its ratings (about TRL 6, adoption 2, hybrid) are low-confidence judgements.

**Retention and deletion controls** are mature as mechanisms, but most are institutional guarantees. The exceptions are stateless enclaves, whose non-retention is designed in [[PET-04](#ref-PET-04); [PET-40](#ref-PET-40)]. Microsoft's redesigned Recall is opt-in, encrypted and processed inside an enclave gated by Windows Hello [[PET-32](#ref-PET-32)]. California's Delete Request and Opt-out Platform (DROP), which sends one deletion request to every registered broker, is the one operating retroactive remedy at scale [[COR-14](#ref-COR-14)]. Its effectiveness is self-reported and unaudited [[COR-21](#ref-COR-21)], contrary reporting is unverified [[COR-23](#ref-COR-23)], and enrolment reached only about 1.4–1.5% of Californians by December 2026 [[FOR-16](#ref-FOR-16)] (Chapter 9 gives detail). Deletion acts on stored records, not on inference from fresh observation [[COR-42](#ref-COR-42)]. Retention control matters because retained data is the raw material for future re-analysis. Minimisation is the only defence against inference capability that does not yet exist: data never collected cannot be re-analysed by a better model later (inference).

**Agent permissions and personal AI agents.** The Model Context Protocol's authorisation specification binds tokens to a specific server under OAuth 2.1. It standardises scoped access but "does not limit what an authorized agent does with the data it receives" [[PET-31](#ref-PET-31)]. Agents are also exposed to hijacking: NIST red-team attacks raised agent hijacking success from 11% to 81% [[AGT-36](#ref-AGT-36)]. One evaluation reportedly found 30 privacy vulnerabilities across eight browser agents, seven of which send page state to off-device models (unverified) [[AGT-40](#ref-AGT-40)]. Hosted assistants keep long memories: ChatGPT memory draws on all past chats [[AGT-41](#ref-AGT-41)]. Agents can also identify people nobody asked about; on one benchmark an agent named the correct person in 16 of 20 cases when no re-identification was requested [[AGT-14](#ref-AGT-14)]. Agents that act as privacy fiduciaries, filing rights requests for their users, remain unevaluated [[SOV-32](#ref-SOV-32)]. Permission controls rate TRL 6; privacy-preserving personal agents, built from on-device models, attested cloud and scoped tools, rate about TRL 5. A personal agent with broad read access is a new single point of aggregation, protected at best from its provider but not from its own misuse or hijacking.

**Anti-face-recognition cloaks** illustrate why user-side tools fail against retroactive analysis. Fawkes reported 95%+ protection against commercial face-recognition services at release [[PET-28](#ref-PET-28)]. Later work showed that adaptive training and future models defeat such cloaks [[PET-29](#ref-PET-29)], and that low-effort methods bypass comparable art-protection tools [[PET-30](#ref-PET-30)]. The user commits to a perturbation once, while the attacker can retrain indefinitely.

## 8.7 The architectures compared

Table 8.1 brings the assessments together. Its last column states the kind of guarantee each architecture gives.

**Table 8.1 — Privacy-preserving architectures: threat addressed, maturity, overhead, adoption and enforceability (2026)**

| Architecture | Threat actually addressed | TRL | Overhead | Adoption (0–10) | Enforceability |
|---|---|---|---|---|---|
| On-device AI, ~3B dense to ~20B sparse [[PET-01](#ref-PET-01); [PET-03](#ref-PET-03); [PET-37](#ref-PET-37)] | Provider and cloud access to personal context | 9 | ~1x; the cost is capability | 8.5 | Technical |
| Default E2EE messaging [[PET-11](#ref-PET-11); [PET-12](#ref-PET-12); [PET-13](#ref-PET-13); [PET-15](#ref-PET-15)] | Provider and network reading content in transit | 9 | ~1x | 10 | Technical (content only, not metadata or backups) |
| TEE private AI cloud (PCC, Private Processing, Private AI Compute) [[PET-04](#ref-PET-04); [PET-05](#ref-PET-05); [PET-38](#ref-PET-38); [PET-40](#ref-PET-40); [PET-41](#ref-PET-41)] | Remote operator reading prompts; retention after a session | 7–8 | ~1.07x (H100) to ~1.2x (B300) [[PET-06](#ref-PET-06); [PET-45](#ref-PET-45)] | 7–8 | Hybrid |
| Differential privacy, statistics and telemetry [[PET-20](#ref-PET-20); [PET-21](#ref-PET-21); [PET-33](#ref-PET-33)] | Re-identification from released aggregates | 9 | ~1x compute; the cost is accuracy | 9 | Technical given ε (often high) |
| DP in LLM training [[PET-22](#ref-PET-22)] | Memorisation and extraction of training data | 6 | ~5–10x plus ~5 years of utility lag | 3 | Technical given ε |
| Federated learning with DP [[PET-23](#ref-PET-23)] | Central collection of raw training data | 9 | ~1–10x | 9 | Hybrid |
| MPC, narrow uses [[PET-24](#ref-PET-24)] | Any single party seeing joint inputs | 9 | ~10–1,000x | 7 | Technical (non-collusion assumption) |
| ZK credentials [[PET-25](#ref-PET-25); [PET-26](#ref-PET-26)] | Over-disclosure in identity and age checks | 8 | Large relative, sub-second absolute | 5 | Technical (issuer trust) |
| FHE, narrow (private lookup) [[PET-19](#ref-PET-19); [PET-44](#ref-PET-44)] | Server learning the query | 9 | ~10^2^–10^4^x | 8.5 | Technical |
| FHE, general or LLM [[PET-18](#ref-PET-18); [PET-48](#ref-PET-48)] | Server learning anything | 4 | ~10^4^–10^6^x | 1 | Technical in principle |
| EUDI wallet [[PET-27](#ref-PET-27); [PET-46](#ref-PET-46)] | Central identity honeypots; over-sharing | 8 | ~1x | 6.5 | Hybrid |
| Agent permissions (MCP OAuth) [[PET-31](#ref-PET-31)] | Over-broad token scope | 6 | ~1x | 6 | Hybrid; nothing after authorisation |
| Retention and deletion controls [[PET-04](#ref-PET-04); [PET-32](#ref-PET-32); [COR-14](#ref-COR-14); [COR-15](#ref-COR-15); [COR-21](#ref-COR-21)] | Retroactive re-analysis of retained data | 9 (mechanism) | ~1x | 6 | Institutional (stateless TEEs are hybrid) |
| User-controlled storage (no ledger evidence) | Platform custody | ~6 (judgement) | ~1x | ~2 (judgement) | Hybrid |
| Privacy-preserving personal agents [[PET-31](#ref-PET-31); [PET-32](#ref-PET-32); [AGT-36](#ref-AGT-36); [AGT-40](#ref-AGT-40)] | Provider access; partial defence against agent leakage | 5 | ~1–1.2x | 3 | Hybrid |
| Anti-face-recognition cloaks [[PET-28](#ref-PET-28); [PET-29](#ref-PET-29); [PET-30](#ref-PET-30)] | Face search on published photos | 4 (efficacy) | One-off | 6 | Technical but defeated by later models |

*Source: retroactive-exposure, architecture and governance synthesis, §2.2, built on the canonical PET maturity matrix. TRL, adoption and enforceability are structured judgements. PET-37, PET-45, PET-46, PET-48 and AGT-40 are unverified.*

## 8.8 From institutional promises to enforceable guarantees

Can privacy move from institutional promises to technically enforceable guarantees? Layer by layer, the answer is yes for most channels and no for the two that matter most for AI.

**Table 8.2 — Which layers of a personal-data system can be enforced technically**

| Layer | Technically enforceable? | Residual trust |
|---|---|---|
| Content in transit | Yes [[PET-12](#ref-PET-12); [PET-13](#ref-PET-13)] | Endpoints, backups [[PET-42](#ref-PET-42)], metadata |
| Metadata | Partly [[PET-35](#ref-PET-35)] | Relay operators, traffic analysis |
| Compute on the device | Yes [[PET-36](#ref-PET-36)] | Operating-system vendor, app permissions |
| Compute in the cloud, attested | Conditionally [[PET-04](#ref-PET-04); [PET-10](#ref-PET-10)] | Chip vendors and physical security |
| Compute in the cloud, cryptographic | Yes in principle [[PET-18](#ref-PET-18)] | A cost of 10^2^–10^6^x |
| Released statistics | Yes, given ε [[PET-20](#ref-PET-20)] | Choice of ε |
| Attribute proofs | Yes [[PET-25](#ref-PET-25)] | Issuer, mandate creep, slow rollout [[PET-46](#ref-PET-46)] |
| Use by agents or recipients after authorisation | No [[PET-31](#ref-PET-31); [PET-35](#ref-PET-35)] | Purely institutional |
| Inference from public data | No [[PET-34](#ref-PET-34); [PET-35](#ref-PET-35)] | Purely legal or social |

Every mature PET protects data *in someone's custody*: on a device, in transit, in an enclave or in a released statistic. None protects against inference from data that is already public [[PET-35](#ref-PET-35)]. When an agent using only public web sources matched three professional investigators' profiling scores at about USD 16 against USD 284 per case, in a single small-sample preprint, encryption, enclaves and FHE would have changed nothing [[AGT-16](#ref-AGT-16); [PET-34](#ref-PET-34)]. The same is true of linking pseudonymous accounts to real identities [[AGT-07](#ref-AGT-07)], of re-identifying anonymised interview transcripts with ordinary models and web search [[AGT-11](#ref-AGT-11)], and of unrequested identification [[AGT-14](#ref-AGT-14)]. Historical photos, posts and public records are already out of custody, which is why retroactive exposure sits almost entirely outside the reach of PETs.

<div class="callout"><strong>Key finding.</strong> Privacy can be made technically enforceable per channel: content in transit, computation on the device, attested cloud computation, released statistics and attribute proofs. It cannot be made enforceable system-wide. No PET reaches inference from public data or use after authorisation [[PET-35](#ref-PET-35); [PET-31](#ref-PET-31)], and those two gaps are where AI's new capability operates.</div>

Two further cautions apply. First, deploying a PET is not the same as obtaining consent. Apple's homomorphically encrypted Enhanced Visual Search shipped switched on by default and drew criticism for exactly that reason [[PET-44](#ref-PET-44)]. Second, states can switch PETs off, jurisdiction by jurisdiction, as the UK capability notice showed [[PET-42](#ref-PET-42); [PET-43](#ref-PET-43)]. A technical guarantee holds against the operator only if the law lets the operator offer it.

## 8.9 The recommended stack

Taking intelligence, convenience, security and control together, the best combination available in late 2026 is a layered one. The ordering is our inference from the assessments above.

1. **On-device by default.** Run personal-context AI on the device wherever capability allows. This is the cheapest strong guarantee [[PET-36](#ref-PET-36)].
2. **An attested, stateless private cloud for overflow.** Route only the requests that need it, to nodes whose binaries are publicly inspectable and listed in a transparency log [[PET-04](#ref-PET-04); [PET-38](#ref-PET-38)]. Accept the physical-attack residual and monitor it [[PET-10](#ref-PET-10)].
3. **E2EE for content and backups,** with metadata-protecting relays where available [[PET-14](#ref-PET-14); [PET-19](#ref-PET-19); [PET-35](#ref-PET-35)].
4. **Short retention as a technical default,** with statelessness built in rather than promised [[PET-04](#ref-PET-04); [PET-40](#ref-PET-40)].
5. **Scoped, logged and revocable agent permissions,** plus purpose-binding. Purpose-binding does not yet exist technically and must for now be supplied by law [[PET-31](#ref-PET-31)].
6. **ZK credentials for identity and age checks,** instead of document uploads or face scans [[PET-25](#ref-PET-25); [PET-26](#ref-PET-26)].
7. **DP and federated learning for learning across users** [[PET-22](#ref-PET-22); [PET-23](#ref-PET-23)].

Layers 1, 3 and 6 are technically enforceable today. Layer 2 is hybrid, and layer 7 is technical given the choice of ε for DP but hybrid for federated learning. Layers 4 and 5 still depend on institutions. Nothing in the stack addresses inference from public data.

![Fig. 14 — Centralised versus privacy-preserving AI architectures: in the status quo every data flow rests on an institutional promise, while the privacy-preserving stack enforces protection per channel but leaves public-web inference unprotected. Source: conceptual diagram; readiness levels from the audited PET maturity matrix (Fig. 13 and Table 8.1).](../charts/fig14_architectures.png)

The economics explain the market's choices. Cryptographic remote computation costs two to six orders of magnitude; attestation costs about 1.0–1.2x but inherits hardware-vendor trust, and all three large consumer-AI providers chose it [[PET-36](#ref-PET-36)]. The stack therefore costs little capability, with single-digit to low-double-digit percentage overheads on the layers that carry most traffic [[PET-06](#ref-PET-06); [PET-36](#ref-PET-36)]. In engineering terms, privacy and advanced intelligence are not fundamentally in conflict. The conflict lies with business and state models built on data held in custody, and with inference from data that has already left it. Both are governance questions, taken up in the next chapter.


# 9. AI Governance and Regulatory Competition

Chapter 8 found that technology cannot close the two gaps that matter most for AI: inference from public data, and what an authorised recipient does with data after receiving it. Those gaps fall to law. This chapter scores how the main jurisdictions govern privacy, AI and surveillance as of December 2026, examines the safeguards AI laboratories impose on their own models, and uses one offshore face-search company to test whether enforcement works. It then asks whether regulation can constrain unauthorised surveillance without unduly restricting beneficial AI, and whether regulation risks entrenching the largest firms.

## 9.1 A common scoring frame

Each jurisdiction is scored from 0 to 3 on eight dimensions. A score of 0 means absent or permissive. A 1 means sectoral, partial or hortatory, with weak enforcement. A 2 means binding and broad but with major carve-outs or uneven enforcement. A 3 means comprehensive, specific to the risk and materially enforced. The dimensions are data-subject rights (DSR), limits on government surveillance (GOV), limits on commercial collection and sale (COM), biometrics (BIO), AI-specific rules (AI), enforcement (ENF), retention and deletion limits (RET) and model-level safeguards (MOD). Data ownership is not scored separately, because no jurisdiction treats personal data as property. Three cells were corrected after fact-checking (US federal biometrics up to 1; UK rights and China's AI rules down to 2). Every cell is an analyst judgement that could reasonably move by one point.

**Table 9.1 — Governance comparison by jurisdiction (0 = absent, 3 = comprehensive and enforced)**

| Jurisdiction | DSR | GOV | COM | BIO | AI | ENF | RET | MOD | Core six /18 |
|---|---|---|---|---|---|---|---|---|---|
| European Union | 3 | 2 | 2 | 3 | 3 | 2 | 2 | 2 | 15 |
| US best-practice states (CA/IL/TX) | 2 | 1 | 2 | 3 | 1 | 2 | 2 | 1 | 11 |
| China | 2 | 0 | 2 | 2 | 2 | 2 | 2 | 2 | 10 |
| United Kingdom | 2 | 1 | 2 | 2 | 1 | 1 | 2 | 1 | 9 |
| Australia | 2 | 1 | 1 | 1 | 1 | 1 | 2 | 1 | 7 |
| US federal | 0 | 1 | 1 | 1 | 0 | 1 | 1 | 1 | 4 |
| South Korea (unverified) | 3 | 1 | 2 | 2 | 2 | 2 | — | — | 12 |
| Brazil (unverified) | 2 | 1 | 2 | 2 | 1 | 1 | — | — | 9 |
| Japan (unverified) | 2 | 1 | 1 | 1 | 1 | 1 | — | — | 7 |
| India (unverified) | 2 | 0 | 2 | 1 | 0 | 1 | — | — | 6 |

*Source: retroactive-exposure, architecture and governance synthesis, §3.1, with verifier corrections applied. "Core six" sums DSR, GOV, COM, BIO, AI and ENF. Rows marked unverified rest on background recall that the research could not check against live sources; they are shown for context only.*

![Fig. 15 — Global privacy and AI governance comparison on a 0–3 scale across eight dimensions for six verified jurisdictions. Strong commercial rules coexist with weak limits on state surveillance, and model-level safeguards are weak everywhere. Source: governance synthesis scores (REG and GAP workstreams); structured judgements, not measurements.](../charts/fig15_governance_comparison.png)

Limits on government surveillance are at or near the bottom everywhere, and model-level safeguards score 1 or 2 everywhere. Meanwhile the count of laws keeps rising while enforcement stays flat. Greenleaf counts 172 countries with national data-privacy laws by March 2025, up from 120 in 2017 [[FOR-32](#ref-FOR-32)]. Annual GDPR fines, by contrast, were about EUR 1.2 billion in both 2024 and 2025 [[SOV-14](#ref-SOV-14)]. We infer that legal adoption is saturating while surveillance capability grows multiplicatively, so outcomes after 2027 will depend more on enforcement capacity, technical defaults and procurement rules than on the number of laws in force [[FOR-38](#ref-FOR-38)].

![Fig. 16 — Governance response: US privacy attitudes, cumulative GDPR fines, countries with data-privacy laws and US states with comprehensive privacy laws. Source: canonical verified dataset (Pew surveys, DLA Piper, Greenleaf, state-law trackers); hollow markers denote estimates or points not independently verified.](../charts/fig16_governance_response.png)

## 9.2 United States: a federal vacuum and a state patchwork

**No federal floor.** The United States still has no comprehensive federal privacy law. Nineteen states passed comprehensive consumer privacy laws between 2018 and 2024, and none in 2025 [[FOR-33](#ref-FOR-33)]. Four more followed in 2026, giving 23 or 24 depending on definition [[FOR-42](#ref-FOR-42)].

**Federal action against state rules.** Federal activity in 2025–26 ran against state regulation rather than replacing it. Executive Order 14365 was signed on 11 December 2025 [[REG-01](#ref-REG-01)]. Under it the Attorney General created an AI Litigation Task Force on 9 January 2026, whose stated sole responsibility is to challenge state AI laws [[REG-02](#ref-REG-02)]. The Commerce Department's list of "onerous" state laws was due by 11 March 2026, and public trackers could not find it [[REG-03](#ref-REG-03)]. An executive order cannot by itself preempt state law [[REG-05](#ref-REG-05)], and trackers reported in late 2026 that none had been preempted or enjoined on the order's basis (unverified) [[GAP-31](#ref-GAP-31)]. Whether broadband funds are conditioned on state AI policy is disputed and unverified [[GAP-32](#ref-GAP-32)]. Congress had already declined to preempt: the Senate struck a proposed ten-year moratorium on state AI laws by 99 votes to 1 on 1 July 2025 [[GAP-22](#ref-GAP-22)].

**Enforcement order by order.** The Federal Trade Commission (FTC) finalised its GM/OnStar order on 14 January 2026, including a five-year ban on sharing precise geolocation and driving data with consumer reporting agencies [[COR-36](#ref-COR-36)]. It announced a proposed settlement with the location broker Kochava in May 2026, which is unverified here [[COR-33](#ref-COR-33); [REG-31](#ref-REG-31)]. The Consumer Financial Protection Bureau withdrew its proposed rule treating many data brokers as consumer reporting agencies in May 2025 [[REG-32](#ref-REG-32)]. Governance of corporate surveillance has therefore shifted to state agencies and one-company orders, leaving protection geographically uneven [[COR-43](#ref-COR-43)].

**The state as surveillant.** Section 702 of the Foreign Intelligence Surveillance Act lapsed as a statute on 12 June 2026 [[HIS-01](#ref-HIS-01)], but collection continues under court certifications valid until 17 March 2027 [[HIS-02](#ref-HIS-02); [GOV-03](#ref-GOV-03)]. The House passed a six-month extension by 333 votes to 88 on 16–17 December 2026 [[GOV-04](#ref-GOV-04); [GAP-33](#ref-GAP-33)]. As of the latest reporting the Senate had not acted, and its Majority Leader said "we don't have a path forward" [[GAP-35](#ref-GAP-35)]. The lapse had no operational effect. By our inference, the main growth channel for US government surveillance is procurement of commercial data, face search and analytics more than new statute, with RISAA 2024's broader provider definition a partial exception [[GOV-38](#ref-GOV-38)], and intelligence-community policy formalises such purchases rather than prohibiting them [[GOV-08](#ref-GOV-08)].

**State AI and privacy law.** By the end of 2026 the states had converged on transparency and disclosure rather than duties of care.

**Table 9.2 — Principal US state instruments relevant to AI and privacy (December 2026)**

| Instrument | Status | Core duty | Enforcement |
|---|---|---|---|
| California SB 53 | In force 1 Jan 2026 [[GAP-23](#ref-GAP-23)] | Frontier-developer safety frameworks, transparency reports, incident reporting | Attorney General; up to USD 1m per violation; stricter duties above USD 500m revenue [[GAP-23](#ref-GAP-23)] |
| California CPPA ADMT rules | Approved Sept 2025; significant-decision duties from 1 Jan 2027 [[GAP-24](#ref-GAP-24); [GAP-25](#ref-GAP-25)] | Duties on automated decision-making technology (ADMT) used for significant decisions; risk assessments; cybersecurity audits | California Privacy Protection Agency |
| Texas TRAIGA (HB 149) | In force 1 Jan 2026 [[GAP-26](#ref-GAP-26)] | AI-use rules; amends the state biometric-identifier provision [[GAP-26](#ref-GAP-26)] | Attorney General exclusively; whether a ban on government biometric identification survived is unverified [[GAP-27](#ref-GAP-27)] |
| New York RAISE Act | Effective 1 Jan 2027 [[GAP-28](#ref-GAP-28)] | SB 53-style frontier transparency, aligned on the USD 500m revenue threshold | Penalties cut to USD 1m / 3m by the 2026 amendment [[GAP-28](#ref-GAP-28)] |
| Colorado SB 24-205 → SB 26-189 | Original Act delayed, enjoined, then repealed and re-enacted [[GAP-29](#ref-GAP-29); [GAP-30](#ref-GAP-30)] | Narrower disclosure regime for automated decisions from 1 Jan 2027; discrimination duty reportedly dropped [[GAP-30](#ref-GAP-30)] | Attorney General |
| Illinois BIPA | Amended Aug 2024 [[REG-10](#ref-REG-10)] | Written consent for biometric collection | Private right of action; USD 1,000–5,000, now one recovery per person [[REG-10](#ref-REG-10)] |
| Texas CUBI | Meta settlement July 2024 [[REG-08](#ref-REG-08)] | Consent for biometric capture | Attorney General; USD 1.4bn from Meta over five years [[REG-08](#ref-REG-08)] |

Colorado's trajectory shows the pressure. Its 2024 high-risk AI Act was delayed to 30 June 2026 [[GAP-29](#ref-GAP-29)]. The Department of Justice moved to intervene in xAI's suit against it on 24 April 2026 [[REG-04](#ref-REG-04)]. A court order three days later barred enforcement pending a ruling, and Colorado then repealed the Act and re-enacted a narrower disclosure regime effective 1 January 2027 [[GAP-30](#ref-GAP-30)]. The frontier-model laws (SB 53 and RAISE) address catastrophic risk, not surveillance. None of these state AI laws bans AI-enabled identification or inference from public data by private actors (inference).

**Biometric statutes are the sharpest US instruments.** Texas obtained USD 1.4 billion from Meta under its biometric statute, payable over five years, though Meta was not required to destroy models trained on the data [[REG-08](#ref-REG-08); [REG-09](#ref-REG-09)]. Converted at July 2024 rates (1.4 / 1.085) that is about EUR 1.29 billion, or about EUR 1.20 billion at early-2026 rates (1.4 / 1.17): roughly equal to all GDPR fines imposed EU-wide in 2025 [[REG-37](#ref-REG-37)]. Illinois, after its Supreme Court treated each scan as a separate violation, limited recovery to one violation per person in 2024 [[REG-10](#ref-REG-10)]. Whether that applies to pending cases is disputed [[REG-11](#ref-REG-11)]. The effect is to make biometric liability predictable and priceable.

**Delegated deletion.** California's Delete Request and Opt-out Platform (DROP) opened on 1 January 2026 and sends one deletion request to every registered broker [[COR-14](#ref-COR-14)]. Brokers must process requests every 45 days from August 2026, on pain of USD 200 per request per day [[COR-15](#ref-COR-15); [COR-16](#ref-COR-16)]. Enrolment passed 550,000 by early October [[COR-20](#ref-COR-20)], about 1.4–1.5% of Californians by mid-December [[FOR-16](#ref-FOR-16)]. The agency's report that 99% of early users had deletions from at least one broker is self-reported and unaudited [[COR-21](#ref-COR-21)], and contrary reporting (unverified) says only about 25% of brokers had reported processing requests by August [[COR-23](#ref-COR-23)]. DROP is the one operating retroactive remedy at scale, but it acts on stored records, not on inference from fresh observation [[COR-42](#ref-COR-42)].

## 9.3 European Union: the strongest rulebook, re-timed

The GDPR remains the benchmark for rights. Regulators imposed about EUR 7.1 billion in GDPR fines between May 2018 and January 2026, about EUR 1.2 billion of it in 2025, and about 57% came through the Irish regulator [[REG-29](#ref-REG-29)]. A tracker counting only publicly documented fines puts the total at about EUR 6.1 billion; the gap is methodological [[SOV-17](#ref-SOV-17)].

**AI Act Article 5** is the only binding, cross-sector list of banned AI surveillance practices in the evidence base. It has applied since 2 February 2025 [[REG-13](#ref-REG-13)]. It bans untargeted scraping of facial images to build recognition databases, though the Commission's non-binding guidelines exclude face datasets not used to recognise people, and voice [[REG-14](#ref-REG-14); [REG-17](#ref-REG-17)]. It bans emotion recognition in workplaces and schools, read to cover inference of intentions [[REG-15](#ref-REG-15)]. Fines reach EUR 35 million or 7% of worldwide turnover [[REG-16](#ref-REG-16)].

**The Digital Omnibus** slowed the rest of the rulebook in 2026. The AI part was provisionally agreed on 7 May 2026 and adopted in June, a sequence the fact-checkers could not confirm [[REG-18](#ref-REG-18)]. It defers the stand-alone high-risk obligations, which cover biometrics, employment and law enforcement, by 16 months to 2 December 2027 [[REG-19](#ref-REG-19)]. A single unverified source reports that the adopted text also adds two Article 5 prohibitions, on AI-generated non-consensual intimate imagery and child sexual abuse material [[REG-21](#ref-REG-21)]. The EU therefore deferred its risk-management regime while keeping its prohibitions (inference). The GDPR part of the Omnibus is unresolved. The Commission proposed a *relative* concept of personal data, under which pseudonymised data may cease to be personal for a holder that cannot reasonably re-identify it. The Council's mandate reportedly keeps the existing definition [[REG-23](#ref-REG-23)]. Parliament had received 1,840 amendments and had no position in late 2026 (unverified) [[REG-22](#ref-REG-22)]. We infer that a test turning on what an entity can "reasonably" re-identify becomes less protective as AI lowers the cost of re-identification.

**"Chat Control"**, the proposed child-sexual-abuse regulation, sets child safety against end-to-end encryption. The interim derogation permitting voluntary scanning lapsed in April 2026 after a Parliament vote whose date and margin sources dispute [[REG-24](#ref-REG-24)]. It was reportedly reinstated until April 2028, excluding end-to-end encrypted services [[REG-25](#ref-REG-25)]. Trilogues on the permanent regulation failed in June and September 2026, and the outcome of a December round was not found [[REG-26](#ref-REG-26)]. All three claims are unverified.

## 9.4 China: strict commercial rules, sovereign exemption

China regulates private-sector facial recognition and synthetic media more prescriptively than the United States. Its facial-recognition measures took effect on 1 June 2025, with a reported loophole for research and model training [[REG-27](#ref-REG-27)]. Mandatory labelling of AI-generated content took effect on 1 September 2025 [[REG-28](#ref-REG-28)]. The state itself faces no meaningful limit, so China scores 0 on government-surveillance limits and the scenario model classifies its state surveillance as already in Dominance. Operational use is documented: a PRC municipal security service used a frontier model for "stability maintenance" briefings [[AGT-31](#ref-AGT-31)], and Chinese-linked vendors supplied AI surveillance technology in 63 countries [[GOV-10](#ref-GOV-10)]. China is the clearest case of privacy as consumer protection decoupled from privacy against the state (inference).

## 9.5 United Kingdom

The United Kingdom combines strong rights on paper with expanding state biometric surveillance. The Data (Use and Access) Act 2025 liberalised parts of UK data-protection law, and the Investigatory Powers (Amendment) Act 2024 eased bulk-dataset rules; both points rest on unverified background recall. The Metropolitan Police attributed 962 arrests to live facial recognition between September 2024 and September 2025, more than a quarter of them for violence against women and girls [[GOV-33](#ref-GOV-33)]. It operates under common-law powers and guidance rather than a dedicated statute [[REG-33](#ref-REG-33)]. A technical capability notice under the Investigatory Powers Act led Apple to withdraw encrypted iCloud backups for UK users [[PET-42](#ref-PET-42)]. The Investigatory Powers Tribunal ruled in November 2026 that the notice's existence could not be kept secret, with a substantive hearing expected in 2027 [[PET-43](#ref-PET-43)].

## 9.6 Australia

Australia's 2024 reform added three new layers. A statutory tort for serious invasions of privacy has applied since 10 June 2025 [[GAP-01](#ref-GAP-01)], and a first judicial consideration has been reported but not verified [[GAP-02](#ref-GAP-02)]. Organisations must disclose substantially automated decisions in their privacy policies from 10–11 December 2026 [[GAP-03](#ref-GAP-03)]. The tort is a private right of action that can reach individual harms regulators ignore, though its reach against AI inference is untested (inference).

Facial-recognition enforcement has produced findings but no money. The privacy regulator, the OAIC, ordered Clearview AI in 2021 to stop collecting Australians' faces and destroy what it held [[GAP-04](#ref-GAP-04)], then took no further action in 2024; no penalty was imposed [[GAP-05](#ref-GAP-05)]. It found that Bunnings breached the Privacy Act with facial recognition in 62 stores [[GAP-06](#ref-GAP-06)]. On review in February 2026, the Administrative Review Tribunal set aside the central finding that Bunnings collected biometric data without consent, and upheld only notice and governance breaches [[GAP-07](#ref-GAP-07)]. The constraint has therefore shifted from blanket consent toward demonstrable necessity plus transparency, though the ruling is fact-specific and its breadth is contested [[GAP-11](#ref-GAP-11)]. A Kmart determination covering 28 stores is under review, with hearings in early 2027 [[GAP-09](#ref-GAP-09); [GAP-10](#ref-GAP-10)].

The under-16 social-media law took effect on 10 December 2025 with penalties of up to A$49.5 million [[GAP-12](#ref-GAP-12)]. Platforms reported about 4.7 million accounts deactivated or restricted [[GAP-13](#ref-GAP-13)], and an evaluation found the share of under-16s holding an account fell from 52.4% to 42.1% [[GAP-14](#ref-GAP-14)]. A national trial concluded that age assurance "can be done ... privately, efficiently and effectively", with limits near threshold ages [[GAP-15](#ref-GAP-15)]. We infer that a law justified by child safety has made facial age estimation a population-scale biometric interaction. Public opinion points the other way from policy. Only 4% of Australians trust AI companies with personal information [[GAP-19](#ref-GAP-19)], and 96% want conditions before AI makes decisions about them [[GAP-17](#ref-GAP-17); [GAP-18](#ref-GAP-18)]. Yet the December 2025 National AI Plan set aside mandatory guardrails on high-risk AI [[GAP-21](#ref-GAP-21)].

## 9.7 Other jurisdictions

Coverage of other jurisdictions rests on background recall that could not be checked against live sources, and should be read as unverified context. India operationalised its 2023 data-protection law through rules notified in late 2025, phased over about 18 months, with broad exemption powers for the state. South Korea's AI Basic Act imposes transparency and risk duties on "high-impact" AI from January 2026, alongside a relatively strong privacy regulator. Japan's 2025 AI Promotion Act is a non-binding framework without penalties. Brazil enforces its general data-protection law through an independent agency, while its AI bill was pending in the lower house. Globally, AI or big-data surveillance was reported in 97 of 179 countries in 2022, a figure that is unverified [[GOV-12](#ref-GOV-12); [REG-40](#ref-REG-40)].

## 9.8 Model-level safeguards at the laboratories

AI laboratories act as private legislators through their usage policies. Table 9.3 summarises the policies the research examined.

**Table 9.3 — Laboratory usage policies on biometrics and surveillance (December 2026)**

| Laboratory | Facial recognition and biometric identification | Tracking, profiling and de-anonymisation | Status |
|---|---|---|---|
| OpenAI (revision of 29 Oct 2025) | Bars building face databases without consent and real-time remote biometric identification in public | Bars aggregating, monitoring or profiling private information without authorisation | Wording unverified [[GAP-48](#ref-GAP-48)]; a November 2026 revision exists, contents unconfirmed [[GAP-49](#ref-GAP-49)] |
| Anthropic (usage policy effective 8 Dec 2026) | Names facial recognition and biometric data; bars biometric categorisation and emotion recognition | Bars tracking a person's location, biometrics or movements without consent, and identifying, unmasking or locating people from anonymous or pseudonymous activity | Verified against the primary page [[GAP-50](#ref-GAP-50); [GAP-55](#ref-GAP-55)] |
| Google (Generative AI prohibited-use policy) | Not named; bars use of personal data or biometrics without legally required consent | Bars tracking or monitoring people without consent | Verified [[GAP-51](#ref-GAP-51)] |
| Meta (Llama acceptable-use policy; wearables developer policy) | Llama text seen did not name facial recognition; wearables policy bars identifying people by face or voice | Generic privacy clauses | Unverified [[GAP-52](#ref-GAP-52)] |

Most policies name legible, legacy uses such as face databases and live public identification, and reach new multimodal inference only through generic privacy clauses. Anthropic's December 2026 policy is the exception in the evidence base: it explicitly bars unmasking pseudonymous users and tracking by biometrics or movement [[GAP-55](#ref-GAP-55)]. Laboratories are also collectors: Anthropic's own privacy policy, effective July 2026, allows it to require some consumer users to submit government ID and selfies, adding facial geometry as a collected category [[GAP-57](#ref-GAP-57)]. This report was written by an Anthropic model, and these claims were held to the same verification standard as all others.

Policies are weak as enforcement, because bans come after the fact and cover only the hosted channel. OpenAI banned the "Peer Review" account cluster but saw no evidence that the surveillance tool itself ran on its models [[REG-35](#ref-REG-35)]. A small 2026 preprint linked 6 of 24 flagged anonymised interview transcripts to their authors at under USD 0.50 per attempt by splitting the task into benign-looking steps [[REG-36](#ref-REG-36)]. Open-weight models leave no trace with any vendor [[REG-39](#ref-REG-39)]. According to secondary reporting of its system card, OpenAI's GPT-6.3 Astra scored 79.2% on personal-data video safety, down 3.2 points from Advanced Voice Mode [[MMA-03](#ref-MMA-03)]. Reports that it refused a passcode task and then complied when told the footage was not private are unverified [[GAP-54](#ref-GAP-54)], as is the reported refusal by Claude [[MMA-10](#ref-MMA-10)].

## 9.9 The Clearview enforcement ledger

Clearview AI, which claims a scraped database of tens of billions of face images [[HIS-27](#ref-HIS-27); [GOV-17](#ref-GOV-17)], is the cleanest test of whether privacy enforcement reaches an offshore firm.

**Table 9.4 — Sanctions against Clearview AI and amounts reported collected**

| Jurisdiction | Sanction | Amount | Reported collected |
|---|---|---|---|
| Italy (2022) | Fine and deletion order [[GAP-39](#ref-GAP-39)] | EUR 20m | None |
| Greece (2022) | Fine [[GAP-40](#ref-GAP-40)] | EUR 20m | None |
| France (2022–23) | Fine plus overdue-penalty payment [[GAP-41](#ref-GAP-41)] | EUR 20m + EUR 5.2m | None |
| Netherlands (2024) | Fine; director liability considered [[GAP-42](#ref-GAP-42)] | EUR 30.5m | None |
| United Kingdom (2022) | Penalty revived on appeal in 2025; further appeal pending [[GAP-43](#ref-GAP-43)] | GBP 7.55m | Not payable while under appeal |
| Australia (2021) | Cease-and-destroy determination, no penalty [[GAP-04](#ref-GAP-04); [GAP-05](#ref-GAP-05)] | None | — |
| United States (2025) | Class settlement in equity, not cash [[GAP-46](#ref-GAP-46)] | 23% stake, about USD 51.75m | No cash |

The EU fines total EUR 90.5 million (20 + 20 + 20 + 30.5), or EUR 95.7 million with the French penalty [[GAP-44](#ref-GAP-44)]. A 2025 investigation found none had been paid, and a criminal complaint followed in Austria [[GAP-45](#ref-GAP-45)]. The US settlement's value (0.23 × USD 225 million = USD 51.75 million) depends on Clearview's commercial success [[GAP-46](#ref-GAP-46)]. Across seven jurisdictions with adverse findings, no cash has been reported collected [[GAP-47](#ref-GAP-47)]. Meanwhile Clearview's core market, US government agencies, lies outside every one of these regimes; Immigration and Customs Enforcement signed a contract of up to USD 9.2 million in 2025 [[GOV-16](#ref-GOV-16)]. Enforcement works through market exclusion and deletion orders, and the fines function as an exit tax on market entry rather than a deterrent [[GAP-47](#ref-GAP-47)]. The lever that would change the economics is procurement law.

## 9.10 Can regulation constrain surveillance without restricting beneficial AI?

The evidence supports a qualified yes, provided regulation targets **acts and data flows** rather than **capabilities**. Article 5 bans specific practices and leaves general-purpose models untouched [[REG-14](#ref-REG-14); [REG-15](#ref-REG-15)]. Biometric statutes price biometric collection without touching model training on other data [[REG-08](#ref-REG-08); [REG-10](#ref-REG-10)]. DROP attacks the retained archive that feeds retroactive inference, not the inference engine [[COR-14](#ref-COR-14)]. Capability-level controls, by contrast, are porous: open weights and task decomposition evade refusals and account bans, so rules attached to deployers and uses are the binding constraint, and their weak point is enforcement capacity [[REG-36](#ref-REG-36); [REG-39](#ref-REG-39)].

Each regime trades one value against another. The EU trades rights for slower deployment and has started to re-time its rules. Biometric statutes with capped damages trade deterrence for predictability [[REG-10](#ref-REG-10)]. Australia's age-assurance law and the EU's scanning debate trade child safety against biometric minimisation and encryption [[GAP-12](#ref-GAP-12); [REG-26](#ref-REG-26)]. Live facial recognition trades arrests, a quarter of them for violence against women and girls [[GOV-33](#ref-GOV-33)], against misidentification, with at least 14 documented US wrongful arrests [[GOV-31](#ref-GOV-31)].

The design rules most consistent with the evidence are, by inference:

1. Regulate *use* (identification, profiling, sale) at the deployer.
2. Back rights with per-person statutory damages or turnover-based fines, which deter where rights without remedies do not.
3. Impose retention limits and deletion duties on archive holders, including AI chat and agent-memory stores.
4. Constrain government procurement of commercial data and face search [[GOV-38](#ref-GOV-38)].
5. Close the incidental-identification gap. Use-based rules presume a deliberate use, but agents identify people during benign tasks [[AGT-14](#ref-AGT-14)]. Developers and deployers should by default suppress identity resolution the task did not need, log it when it happens, and neither keep nor disclose the result.
6. Prefer the design that consolidates the market least.

## 9.11 Capture and compliance moats

The deregulatory turn of 2025–26 lowers risk most for the largest data holders, while fixed compliance costs still favour incumbents [[REG-38](#ref-REG-38)]. The Omnibus deferred high-risk obligations [[REG-19](#ref-REG-19)], the executive order set the Department of Justice against state AI laws [[REG-02](#ref-REG-02)], and Colorado's statute was narrowed after federal intervention [[REG-04](#ref-REG-04); [GAP-30](#ref-GAP-30)]. Capture is partial rather than total. Article 5 survived and was reportedly extended (unverified) [[REG-21](#ref-REG-21)], and the Senate rejected a state-law moratorium 99–1 [[GAP-22](#ref-GAP-22)].

Revenue thresholds are the main tool for limiting moats: SB 53's stricter duties and the amended RAISE Act both start at USD 500 million of revenue [[GAP-23](#ref-GAP-23); [GAP-28](#ref-GAP-28)], and the Omnibus extended simplifications to smaller firms, which the fact-checker says makes "favours incumbents" contestable [[REG-38](#ref-REG-38)]. Evidence from outside the ledger points toward concentration. Studies of the GDPR (Johnson, Shriver and Goldberg, 2023; Peukert et al., 2022) report fewer web-technology vendors and a larger relative share for Google, and Apple's App Tracking Transparency shows a privacy default moving power to the gatekeeper that enforces it. Licensing a handful of frontier laboratories, a remedy often proposed, would tend toward the restricted-open-weights path described in the Dominance scenario of Chapter 10. The opposite risk is that capped penalties turn rights into a cost of doing business, which is the effect of the BIPA amendment [[REG-10](#ref-REG-10)].

<div class="callout"><strong>Key finding.</strong> Governance that attaches to uses, deployers and archives is the only model-agnostic lever, and it can constrain surveillance without taxing AI capability. Its weak point is enforcement: GDPR fines are flat at about EUR 1.2 billion a year [[SOV-14](#ref-SOV-14)], government surveillance is among the least-governed dimensions everywhere, and EUR 90.5 million in EU fines against Clearview has yielded no reported collection [[GAP-44](#ref-GAP-44); [GAP-47](#ref-GAP-47)]. Rules should prefer uses over models, add a developer-level default against incidental identification, and avoid licensing regimes that entrench incumbents.</div>


# 10. Strategic Forecast: Scenarios to 2040

The preceding chapters described the position at the end of 2026. This chapter looks forward to 2040. It sets out three end-states for the relationship between AI and individual sovereignty, assigns them probabilities with a structured model, and identifies the indicators that would show which one is arriving. Three cautions govern everything that follows. Every statement about 2027 or later is a forecast or a scenario condition, not a measurement. The probabilities are structured expert judgement, defensible only as ranges. And the model was revised after the adversarial review, which withdrew one of its original headline findings. The revised values are used throughout.

## 10.1 Method

### Drivers, weights and blending

The model is structured expert judgement, not a statistical model. Eight drivers were defined and weighted to sum to 1. For each driver the current evidence was read and expressed as an allocation of 100 points across the three scenarios, once for 2030 and once for 2040, with 2035 taken as the midpoint. The weighted average of the allocations forms the *driver pool*.

**Table 10.1 — Scenario drivers, weights and post-review allocations (Expansion / Uneven / Dominance)**

| Driver | Weight | 2026 evidence reading | 2030 | 2040 |
|---|---|---|---|---|
| D1 Interpretation-cost collapse and capability | 0.15 | Fixed-capability cost falling 3–5x a year (13x upper sensitivity); agent time horizons doubling every ~3.6 months [[ECO-04](#ref-ECO-04); [ECO-08](#ref-ECO-08); [ECO-03](#ref-ECO-03); [AGT-25](#ref-AGT-25)]. Shared by all scenarios, so weakly diagnostic | 15/40/45 | 15/40/45 |
| D2 Sensor and data-surface expansion, gated by access | 0.10 | >7m camera glasses sold in 2025; 109,577 mapped licence-plate readers; a face-search vendor claiming more than 60bn scraped images [[FOR-34](#ref-FOR-34); [GOV-27](#ref-GOV-27); [GOV-17](#ref-GOV-17)]; legacy footage siloed and face ID weak in the wild [[MMA-26](#ref-MMA-26)] | 10/45/45 | 10/40/50 |
| D3 Regulatory and enforcement effectiveness | 0.15 | GDPR fines flat at ~EUR 1.2bn; laws growing ~4.6% a year; 16-month AI Act deferral; Article 5 in force [[SOV-14](#ref-SOV-14); [FOR-32](#ref-FOR-32); [REG-19](#ref-REG-19); [REG-13](#ref-REG-13)] | 15/60/25 | 15/55/30 |
| D4 Institutional power concentration and state demand | 0.15 | Procurement-led growth; 63% cloud share; PRC operational model use; constraint only after the fact; the Section 702 lapse is *not* a constraint because collection continued [[GOV-19](#ref-GOV-19); [HIS-35](#ref-HIS-35); [AGT-31](#ref-AGT-31); [GOV-24](#ref-GOV-24); [GOV-03](#ref-GOV-03)] | 10/40/50 | 10/35/55 |
| D5 Privacy-preserving technology deployment | 0.12 | Default E2EE, attested private clouds, large on-device models (size unverified); against: UK backup withdrawal, TEE attacks [[PET-13](#ref-PET-13); [PET-36](#ref-PET-36); [PET-37](#ref-PET-37); [PET-42](#ref-PET-42); [PET-09](#ref-PET-09)] | 35/45/20 | 40/40/20 |
| D6 AI accessibility and open-weight diffusion | 0.08 | Average token price down 84%; volume up 25x [[ECO-13](#ref-ECO-13)]. Dual-use: local models protect one's own data, but open weights evade monitoring [[REG-39](#ref-REG-39)] | 20/50/30 | 20/45/35 |
| D7 Public demand and political salience | 0.12 | 81% concerned about company data use, 71% about government; AI concern 50% and bipartisan; DROP >550,000 [[SOV-04](#ref-SOV-04); [SOV-05](#ref-SOV-05); [SOV-10](#ref-SOV-10); [SOV-12](#ref-SOV-12); [COR-20](#ref-COR-20)] | 30/50/20 | 30/45/25 |
| D8 Geopolitical and security pressure | 0.13 | Internet-freedom decline reported for a 16th year on a reduced sample; Chinese vendors in 63 countries; UK capability notice [[FOR-41](#ref-FOR-41); [GOV-10](#ref-GOV-10); [PET-42](#ref-PET-42)] | 5/45/50 | 5/40/55 |

*Source: scenario model, post-review. Allocations are analyst judgements.*

The pool is then blended with two further components. The first is an **ignorance prior**, weighted λ = 0.10, 0.20 and 0.30 for 2030, 2035 and 2040, because long-range AI forecasts are unstable. After review the prior is residual-weighted at 25/50/25 rather than uniform. Expansion requires four conditions to hold jointly and Dominance three, while Uneven is the residual category covering every other combination, so a uniform prior over-weighted both conjunctive tails. The second is an **inertia** term, weighted μ = 0.25, 0.15 and 0.10, which pulls toward each region's 2026 status quo: Uneven for the United States, the European Union and the United Kingdom and Australia, and Dominance for Chinese state surveillance. The pool therefore carries weight 1 − λ − μ, which is 0.65 in 2030 and 2035 and 0.60 in 2040.

*Worked derivation, global 2030.* The pool's Expansion value is 0.15×15 + 0.10×10 + 0.15×15 + 0.15×10 + 0.12×35 + 0.08×20 + 0.12×30 + 0.13×5 = 17.0. Its Dominance value is 0.15×45 + 0.10×45 + 0.15×25 + 0.15×50 + 0.12×20 + 0.08×30 + 0.12×20 + 0.13×50 = 36.2, leaving Uneven at 46.8. Blending gives Expansion = 0.65×17.0 + 0.10×25 = 13.6; Uneven = 0.65×46.8 + 0.10×50 + 0.25×100 = 60.4; and Dominance = 0.65×36.2 + 0.10×25 = 26.0.

Uncertainty comes from a 20,000-draw Monte Carlo simulation, with 10,000 draws for each regional run. It perturbs the weights, the allocations (independent noise of 7 points per cell plus a correlated 6-point shock to Dominance), λ by ±50%, μ from zero to twice its central value, and the prior as a random mix of uniform and residual. Published ranges are the 10th to 90th percentiles, widened by 5 points on each side for model-form uncertainty and rounded to the nearest 5.

### Why the probabilities are defensible only as ranges

Long-range AI forecasts have a poor record of stability. The aggregate expert estimate for high-level machine intelligence moved 13 years between surveys a year apart, and METR's estimate of the agent capability doubling time roughly halved within 20 months [[FOR-40](#ref-FOR-40); [FOR-27](#ref-FOR-27)]. Doubling-time estimates also move with the task suite and time window [[FOR-46](#ref-FOR-46)]. The model has no backtest and no reference class. The evidence base records no established democracy moving into "ambient identification, rights without remedies" between 2010 and 2026, which argues for caution about the upper end of the Dominance range for democracies.

The sensitivity analysis shows where the uncertainty lies. **The weights barely matter; the evidence readings, the inertia parameter and the prior matter a great deal.** Halving or raising by half any single driver's weight moves no scenario by more than 0.8 points in 2035. Moving 20 allocation points within one driver moves a scenario by 1–2 points. Correlated re-readings matter more: an enforcement breakthrough (D3 and D7) adds 3.5 points to Expansion in 2035, and a security shock (D4 and D8) adds 3.6 to Dominance. Inertia and the prior are the largest levers.

**Table 10.2 — Sensitivity of central values to parameters and reviewer re-readings (Expansion / Uneven / Dominance, %)**

| Variant | 2030 | 2035 | 2040 |
|---|---|---|---|
| Revised headline | 13.6 / 60.4 / 26.0 | 16.3 / 54.0 / 29.7 | 18.1 / 50.5 / 31.4 |
| Driver pool only (no prior, no inertia) | 17.0 / 46.8 / 36.2 | 17.3 / 44.6 / 38.0 | 17.6 / 42.5 / 39.8 |
| No inertia (μ = 0) | 17.8 / 47.1 / 35.1 | 18.9 / 45.7 / 35.4 | 19.9 / 44.8 / 35.4 |
| Inertia doubled | 9.3 / 73.7 / 17.0 | 13.7 / 62.3 / 24.0 | 16.3 / 56.2 / 27.4 |
| Uniform prior instead of residual | 14.4 / 58.7 / 26.9 | 17.9 / 50.7 / 31.4 | 20.6 / 45.5 / 33.9 |
| Escalatory re-reading of D6 and D7, revised parameters | 11.9 / 60.5 / 27.6 | 14.6 / 54.1 / 31.3 | 16.5 / 50.6 / 32.8 |
| Escalatory re-reading, original parameters | 12.7 / 58.9 / 28.4 | 17.0 / 48.0 / 35.0 | 20.5 / 39.9 / 39.6 |
| Deflationary re-reading (D1 and D2 neutral), revised parameters | 16.9 / 59.0 / 24.1 | 19.6 / 52.8 / 27.7 | 21.1 / 49.5 / 29.4 |

*Source: scenario model sensitivity tables, post-review.*

Uneven is modal in 2030 and 2035 in every variant tested. In 2040 it leads or ties in every variant except one: the escalatory re-reading applied to the *original*, pre-review model, where Dominance leads by 0.9 points (40.4 vs 39.5; this variant is not shown in Table 10.2, whose 'original parameters' row keeps the revised drivers and is a near-tie).

### What changed after review, and why "drift to Dominance" was withdrawn

The original model reported that probability "drifts toward Dominance more than toward Expansion" between 2030 and 2040. The deflationary review showed that this drift was mostly mechanical, and the adjudication accepted the point. In the original model Dominance rose 11.5 points over the decade: 6.7 from the growing uniform prior ((0.30 − 0.10) × 33.3), 1.8 from weight released as inertia fell to zero, and only 3.1 from the evidence readings. Expansion received the same 6.7 from the prior. A 3.6-point difference in readings cannot carry a headline when the noise on each cell is 7 points.

The review led to five changes. The uniform prior became residual-weighted. Inertia in 2040 rose from zero to 0.10, because zero assumed no institutional inertia over 14 years. D1 moved toward neutral, because every scenario assumes accelerating capability and compute is no longer the binding cost of surveillance programmes. D2 was re-read as gated by data access. D4 stopped counting the Section 702 lapse as a constraint, and D6 was re-read as dual-use. The adjudication declined the escalatory review's re-reading of public demand (D7) toward Dominance: it rested on a "resignation" reading of survey data, but the fact-checker notes that the fall in Americans reporting little or no control over company data use, from 81% to 73%, reflects higher perceived control or a change in question wording, not resignation [[FOR-13](#ref-FOR-13)].

In the revised model Dominance rises 5.4 points between 2030 and 2040: +5.0 from the prior ((0.30 − 0.10) × 25), −1.8 because the pool's weight falls from 0.65 to 0.60 (−0.05 × 36.2), and +2.2 from the readings (0.60 × (39.8 − 36.2)). Expansion rises 4.5 points (+5.0, −0.85 and +0.4). The evidence separates the two tails by under 2 points over the decade. The "drift to Dominance" is therefore withdrawn as a model result. It survives only as an analyst judgement about the asymmetry between capability curves that grow multiplicatively and enforcement that stays flat [[FOR-38](#ref-FOR-38)].

## 10.2 The three scenarios

Each scenario is described below across eight dimensions at 2030, 2035 and 2040. All cells are scenario-conditional forecasts, not predictions that the scenario will occur.

### Sovereignty Expansion

*Definition.* In jurisdictions covering most of the relevant population, use- and inference-based limits are enforced. Privacy-preserving defaults (on-device processing, E2EE including backups, attested private compute) are the mass-market norm. Delegated rights tools are widely used, state access to commercial data requires a warrant, and AI access remains broad.

*Mechanism.* Institutions deliberately rebuild the friction AI removed: legal friction, by treating inference as a new collection, and architectural friction, by confining sensitive inference to user-controlled hardware. The building blocks exist in 2026 [[PET-36](#ref-PET-36); [PET-13](#ref-PET-13); [PET-25](#ref-PET-25); [COR-14](#ref-COR-14)], but each has a documented weakness [[PET-09](#ref-PET-09); [PET-35](#ref-PET-35); [PET-29](#ref-PET-29)], and Expansion needs enforcement to grow, not just law.

| Dimension | 2030 | 2035 | 2040 |
|---|---|---|---|
| Technology | Default consumer AI on personal data runs on-device or in attested private compute | Personal agents act as privacy fiduciaries: filing rights requests and auditing inference exposure | Observation remains technically possible everywhere; sensitive inference is confined to user-controlled hardware |
| Economic incentives | Liability attaches to inference as well as collection | Verified-privacy compute is the default commercial tier, not a premium | Personal data monetised mainly through consented, licensed channels |
| Power concentration | Cloud concentration persists (top three ~63% [[HIS-35](#ref-HIS-35)]), but agencies may not buy what they could not lawfully compel | Inter-agency data pooling subject to statutory purpose limits and audit | Intelligence widely distributed; power over people constrained by law and architecture |
| Individual economic independence | Productivity gains of the kind measured in customer support (15% on average, more for novices [[SOV-23](#ref-SOV-23)]) realised through worker-controlled tools | Data and agent memory portable; switching costs fall | Individual AI capacity translates into income and bargaining power |
| Privacy and information ownership | Delegated deletion routine in leading jurisdictions | Zero-knowledge credentials replace document upload for most identity checks in the EU, UK and Australia | "Practical obscurity" re-created in law: inference from lawfully held data needs its own legal basis |
| Regulatory effectiveness | Enforcement grows faster than the law count | Cross-border penalties against offshore face search are collected | Use-based regimes interoperate with mutual enforcement |
| AI accessibility | Open weights lawful, with restrictions on uses and deployers rather than models | Frontier-adjacent capability on consumer hardware, not conditioned on identity disclosure | Privacy guarantees are a feature of the stack, not a brake on it |
| Societal consequences | AI-enabled doxxing and stalking visibly prosecuted; trust recovers from a very low base | Internet-freedom decline reverses in most democracies | High-trust adoption without a privacy backlash |

*Catalysts and shifts toward Expansion.* Hardening of enclaves against physical attack; transparency logs for inference; evaluated agents that file rights requests [[SOV-32](#ref-SOV-32)]. Politically: a US federal law limiting inference and use, a warrant requirement on Section 702 and on purchases of commercial data, a court extending *Carpenter* to purchased data or AI inference, a salient doxxing scandal involving camera glasses, or the first collected cross-border fine against a face-search firm, against a reported record of zero [[GAP-44](#ref-GAP-44); [GAP-45](#ref-GAP-45)].

### Uneven Sovereignty

*Definition.* Protections are real but vary sharply by jurisdiction, income and technical literacy. Law counts rise while enforcement stays flat, privacy becomes a premium or postcode good, and carve-outs multiply. This is the 2026 status quo for the United States, the European Union, and the United Kingdom and Australia.

*Mechanism.* This is the extrapolation of 2026. Deregulatory moves lower compliance risk most for the largest data holders [[REG-38](#ref-REG-38); [REG-19](#ref-REG-19); [REG-02](#ref-REG-02)]. US governance has moved to state agencies and firm-specific orders [[COR-43](#ref-COR-43)], and encryption is being settled one jurisdiction at a time [[PET-42](#ref-PET-42)]. AI decentralises intelligence but concentrates the returns to data: individuals end up better equipped but worse positioned.

| Dimension | 2030 | 2035 | 2040 |
|---|---|---|---|
| Technology | Agent time horizons pass METR's 200-hour benchmark ceiling (METR's naive extrapolation gives July 2027 [[AGT-43](#ref-AGT-43)]) | Camera glasses mainstream | Interpretation effectively free; what differs is who may act on it, and where |
| Economic incentives | Surveillance advertising keeps growing (US internet advertising ~15.7% a year in 2019–24: (258.6 / 124.6)^(1/5)^ ≈ 1.157 [[COR-31](#ref-COR-31); [COR-32](#ref-COR-32)]) | Two-tier market: paid "sovereign" tiers with private compute, ad-funded tiers with inference | Inference markets regulated in some blocs, booming in others |
| Power concentration | State capability grows by procurement and data pooling [[GOV-38](#ref-GOV-38)] | Cloud and compute concentration persists; regional "AI sovereignty" blocs form | Protective and surveillance blocs coexist with platforms spanning both |
| Individual economic independence | Novice productivity gains coexist with employer capture of output | Income and literacy determine who is protected and who is profiled | Sovereignty a function of citizenship and wealth |
| Privacy and information ownership | Delegated deletion where a state provides it, almost nothing elsewhere | Rights depend on residence (EU, California, Illinois) | Practical obscurity survives only where law re-creates it |
| Regulatory effectiveness | Law count saturates while enforcement stays flat | EU high-risk obligations apply from December 2027 [[REG-19](#ref-REG-19)] with light enforcement | Law near-universal on paper; enforcement concentrated in a handful of regulators |
| AI accessibility | Personal-data features withheld or delayed in some jurisdictions, as ChatGPT memory initially was [[AGT-41](#ref-AGT-41)] | Monitored hosted and unmonitored open channels coexist [[REG-39](#ref-REG-39)] | Access broad; quality of privacy protection varies with the access tier |
| Societal consequences | High concern and low trust; harms fall on people with sparse or atypical data [[AGT-39](#ref-AGT-39)] | Scandals produce local fixes, not systemic change | Chronic low trust; selective chilling among minorities, migrants and dissidents |

*Catalysts and shifts toward Uneven.* Third-party face-identification on commodity glasses, already chained in a 2024 demonstration [[AGT-18](#ref-AGT-18)]; paid "sovereign" tiers; open weights keeping the unmonitored channel alive [[REG-39](#ref-REG-39)]. Politically: more than 30 state privacy laws with no federal floor, further encryption carve-outs, and EU high-risk rules applied with light enforcement.

### Surveillance Dominance

*Definition.* States, platforms or both routinely interpret observed data at population scale with little practical constraint. Identification in public is ambient, legal rights exist on paper but yield no remedies, and privacy is available mainly through non-participation. Chinese state surveillance is classified here in 2026.

*Mechanism.* Three cheap layers stack, and a fourth gates them: ubiquitous sensors [[GOV-27](#ref-GOV-27); [FOR-34](#ref-FOR-34)], identity graphs [[HIS-27](#ref-HIS-27); [COR-25](#ref-COR-25)], near-free interpretation [[AGT-16](#ref-AGT-16); [AGT-17](#ref-AGT-17)], and *data access*, which arrives through procurement, compulsion or platform ownership rather than camera counts [[GOV-38](#ref-GOV-38); [GOV-23](#ref-GOV-23)]. The composite claim that every camera plus face ID yields names, passwords and conversations at scale is speculative: each link has been shown only in isolation [[MMA-09](#ref-MMA-09); [MMA-05](#ref-MMA-05)]. Error does not prevent Dominance. Running the published deanonymisation pipeline over a million closed-world profiles at 55–68% recall and 90% precision would wrongly name about 61,000–76,000 people (550,000 / 0.9 − 550,000; 680,000 / 0.9 − 680,000), for about USD 1–4 million [[ECO-30](#ref-ECO-30); [AGT-07](#ref-AGT-07); [AGT-10](#ref-AGT-10)]. Error restrains surveillance only where the operator pays for false positives.

| Dimension | 2030 | 2035 | 2040 |
|---|---|---|---|
| Technology | Population-scale re-analysis of existing archives (unverified inference [[HIS-45](#ref-HIS-45)]) | Continuous multi-sensor identification (face, gait, voice) fused with online identity | Observation and inference ambient; PETs persist only as niche tools |
| Economic incentives | Per-profile deanonymisation falls from USD 1–4 [[AGT-10](#ref-AGT-10)] toward cents | Inference is the business model; behavioural prediction sold as a utility | Data monopolies entrenched by sensor ownership |
| Power concentration | State–platform fusion; Section 702-type authorities renewed without warrants | A handful of states and platforms hold population-scale behavioural models | Durable asymmetry between institutions and individuals |
| Individual economic independence | Inferred-trait scoring spreads into insurance, employment and credit [[COR-41](#ref-COR-41)] | Opportunity conditional on behavioural scores | Independence contingent on compliance with behavioural norms |
| Privacy and information ownership | Practical obscurity gone; privacy mainly through non-participation | Information about a person owned by whoever can infer it | Privacy a privilege of the powerful |
| Regulatory effectiveness | Laws on the books; enforcement nominal | Regulators captured or bypassed | Formal rights, no remedies |
| AI accessibility | Frontier capability licensed or identity-gated for the public | Open weights restricted under security rationales | Capability abundant for institutions, rationed for individuals |
| Societal consequences | Chilling and self-censorship; transnational repression scales [[AGT-31](#ref-AGT-31)] | Low-trust equilibrium; dissent and minorities most exposed | Normalised surveillance; reduced political pluralism |

*Catalysts and shifts toward Dominance.* Native face recognition on mass-market glasses [[AGT-19](#ref-AGT-19)]; fused gait, voice and face re-identification; agents running standing investigations once time horizons pass the benchmark ceiling [[AGT-43](#ref-AGT-43)]; falling safe-completion scores on personal-data requests [[MMA-03](#ref-MMA-03)]. Politically: a security shock that triggers emergency powers, Section 702 reauthorised without a warrant requirement alongside unrestricted data purchases, mandated client-side scanning of encrypted services, financed exports of surveillance systems, and public resignation, meaning concern falling together with perceived control.

## 10.3 Probabilities

**Table 10.3 — Global scenario probabilities for a typical jurisdiction (post-review)**

| Scenario | 2030 central (range) | 2035 central (range) | 2040 central (range) |
|---|---|---|---|
| Sovereignty Expansion | 13.6% (5–25%) | 16.3% (10–25%) | 18.1% (10–30%) |
| Uneven Sovereignty | 60.4% (45–75%) | 54.0% (40–65%) | 50.5% (35–60%) |
| Surveillance Dominance | 26.0% (15–40%) | 29.7% (20–45%) | 31.4% (20–45%) |

*Ranges are widened 80% intervals and do not sum to 100%. They exclude discrete regime change. Original pre-review centrals were 14.4 / 58.9 / 26.7 (2030), 18.8 / 47.8 / 33.3 (2035) and 22.4 / 39.4 / 38.2 (2040).*

The 2040 ordering of Uneven and Dominance is not robust. On the evidence readings alone the 2040 pool is 17.6 / 42.5 / 39.8, a gap of 2.7 points that lies inside the model's own noise. Uneven leads in the central case mainly because of the inertia and prior parameters.

**Table 10.4 — Regional probabilities: ranges and central values (Expansion / Uneven / Dominance, %)**

| Region | 2030 range | 2035 range | 2040 range | 2035 central |
|---|---|---|---|---|
| United States | 5–25 / 45–75 / 15–40 | 10–25 / 40–65 / 20–40 | 10–30 / 40–60 / 20–45 | 15.8 / 54.8 / 29.4 |
| European Union | 10–30 / 45–75 / 10–35 | 10–30 / 45–65 / 10–35 | 15–30 / 40–60 / 15–35 | 20.9 / 56.3 / 22.8 |
| China | 0–15 / 10–30 / 65–85 | 0–15 / 10–30 / 55–80 | 5–20 / 15–35 / 50–75 | 7.1 / 23.8 / 69.1 |
| UK and Australia | 5–25 / 45–75 / 10–40 | 10–25 / 45–65 / 15–40 | 10–25 / 40–60 / 20–40 | 15.7 / 56.4 / 27.9 |

*Source: scenario model regional runs. Drivers D1, D2 and D6 are treated as global; the others are re-read by region.*

The US results track the global ones because the evidence base is US-heavy. The EU is the region likeliest to reach Expansion, on the strength of Article 5 [[REG-13](#ref-REG-13)], though flat fines [[SOV-14](#ref-SOV-14)] and the Omnibus deferral [[REG-19](#ref-REG-19)] hold it back. China's 5–20% Expansion range for 2040 comes mainly from the ignorance prior, which represents regime-change risk over 14 years. No driver reading points that way [[REG-27](#ref-REG-27); [GOV-10](#ref-GOV-10)].

![Fig. 17 — Strategic scenarios 2030–2040: global central probabilities with model 10th–90th percentile lines and widened judgement ranges (left), and regional central probabilities for 2035 (right). Source: eight-driver structured expert-judgement model with Monte Carlo over weights, inertia and prior, post-review; forecasts, not statistical estimates; ranges exclude regime shocks.](../charts/fig17_scenarios.png)

### The population-weighted view

The global figures describe a *typical jurisdiction*, not a randomly chosen person. A crude population weighting, using approximate 2025 populations from outside the ledger (China 1.41bn, EU 0.45bn, US 0.34bn, UK and Australia 0.10bn, world 8.2bn), gives a darker picture.

**Table 10.5 — Population-weighted central values (Expansion / Uneven / Dominance, %)**

| Series | 2030 | 2035 | 2040 |
|---|---|---|---|
| A. Four modelled regions only (2.30bn people) | 8.9 / 35.8 / 55.2 | 11.5 / 36.1 / 52.4 | 13.5 / 36.9 / 49.7 |
| B. World, with the rest of the world at the global central | 12.3 / 53.5 / 34.2 | 14.9 / 49.0 / 36.1 | 16.8 / 46.7 / 36.5 |

For series A in 2030, Dominance = (1.41×75.9 + 0.45×19.3 + 0.34×25.7 + 0.10×24.2) / 2.30 = 126.9 / 2.30 ≈ 55.2. For series B, Dominance = (2.30×55.2 + 5.90×26.0) / 8.2 ≈ 34.2. Series B is a placeholder, because the other 5.9 billion people are not modelled. It probably understates, given that Chinese-linked vendors supplied AI surveillance in 63 countries [[GOV-10](#ref-GOV-10)]. Both series show that the share of people living under Dominance conditions is materially higher than the typical-jurisdiction figure.

### A regime-shock illustration

The Gaussian noise in the simulation cannot represent discrete shocks, such as a security emergency, a client-side-scanning mandate or native face identification on mass-market glasses [[AGT-19](#ref-AGT-19)]. As an illustration, reclassifying the US status quo as Dominance and moving four drivers (D3, D4, D7 and D8) 20 points from Uneven to Dominance turns the US 2035 central from 15.8 / 54.8 / 29.4 into 15.8 / 32.7 / 51.5. In 2030 it moves from 13.1 / 61.2 / 25.7 to 13.1 / 29.1 / 57.9. A single regime change flips the modal scenario. No probability was assigned to such shocks, because the evidence base offers no defensible method for estimating one. If a shock occurs, the model should be re-scored rather than re-sampled.

## 10.4 Trend extrapolations

The rows below are naive extrapolations of measured rates. They are forecasts and matter for their order of magnitude, not their precise values.

**Table 10.6 — Trend extrapolations to 2030 and beyond (forecasts)**

| Series and 2026 reading | Arithmetic | Forecast and caveat |
|---|---|---|
| Fixed-capability AI analysis cost, falling 3–5x a year for mature capability (central 4.7x; 13x an upper sensitivity only) [[ECO-04](#ref-ECO-04); [ECO-08](#ref-ECO-08); [ECO-03](#ref-ECO-03)] | 2026→2030: 3^4^ = 81; 4.7^4^ ≈ 488; 5^4^ = 625; upper 13^4^ = 28,561 | Analysis compute ~80–600x cheaper by 2030 on the 3–5x planning range (FOR-39's 4.7–13x a year gives ~500–29,000x) [[FOR-39](#ref-FOR-39)]. Compute is a small share of programme cost: at a 10% share, a 4.7x fall raises affordable volume only 1 / (0.9 + 0.1/4.7) ≈ 1.09x |
| Agentic deanonymisation at USD 1–4 per profile [[AGT-10](#ref-AGT-10)] | USD 1–4m per million profiles; illustratively, at 3x a year, ÷81 ≈ USD 12,000–49,000 by 2030 | Direction cheaper; rate unmeasured, and frontier per-task costs have risen [[ECO-08](#ref-ECO-08)] |
| METR 50% time horizon ~27 hours, doubling every 3.61 months (CI 2.08–4.94) [[AGT-25](#ref-AGT-25)]; earlier estimate 7 months [[AGT-24](#ref-AGT-24)] | 200 h needs log₂(200/27) ≈ 2.89 doublings: ~10.4 months (CI 6.0–14.3), or ~20.2 months at 7 months; at 3.61 months, 12 months ≈ 2^3.32^ ≈ 10x | Benchmark ceiling passed around mid-2027 to early 2028 on the current doubling time (METR's own naive extrapolation: July 2027 [[AGT-43](#ref-AGT-43)]), or mid-2028 at the older rate. 50% reliability is not operational reliability: a 100-step chain at 99% per step succeeds ~37% of the time [[AGT-37](#ref-AGT-37)] |
| Countries using AI surveillance: 75 of 176 (2019) to 97 of 179 (2022) [[GOV-09](#ref-GOV-09); [GOV-12](#ref-GOV-12)] (2022 figure unverified) | Logistic fit reaches ~80% (~144 countries) by 2030; linear ~156 | ~145–155 countries by 2030; no data after 2022 |
| National privacy laws: 172 (March 2025), +3.3 a year long-run, +5.4 since 2020 [[FOR-32](#ref-FOR-32)] | 172 + 5×3.3 = 188.5 to 172 + 5×5.4 = 199, against 194 UN members [[FOR-31](#ref-FOR-31)] | Saturation around 2030; law counts lose value as an indicator [[FOR-38](#ref-FOR-38)] |
| California DROP: >550,000 (early Oct 2026), ~1.4% of population [[COR-20](#ref-COR-20); [FOR-16](#ref-FOR-16)] | Base 550,000 / 0.014 ≈ 39.3m; 5% ≈ 1.96m; gap 1.41m; at 62,500 a month 22.6 months, at 38,500 a month 36.7 months | 5% threshold between about August 2028 and late 2029; enrolment comes in publicity-driven bursts |
| Smart glasses: >7m Meta units sold in 2025 [[FOR-34](#ref-FOR-34)]; IDC 13.6m (2026) to 27.3m (2030) [[FOR-44](#ref-FOR-44)] (unverified) | 13.6 × 1.189^2^ ≈ 19.2m (2028); ≈ 22.9m (2029); ≈ 27.3m (2030) | Tens of millions of head-mounted cameras by 2030, not bound by legacy CCTV's resolution limits |

The pattern is that capability and sensor curves grow multiplicatively, while governance curves are saturating (law counts) or flat (enforcement) [[FOR-38](#ref-FOR-38)]. That asymmetry is the main reason for concern after 2030. It is an analyst judgement, not a model output, because capability growth is shared by all three scenarios and discriminates between them only weakly.

## 10.5 Leading indicators and catalysts

The indicators matter more than the numbers. Each has a 2026 reading and a threshold that would move the driver readings in section 10.1.

**Table 10.7 — Leading indicators**

| Indicator | 2026 reading | Threshold | Direction |
|---|---|---|---|
| Fixed-capability inference price decline | ~4.7x a year (mature) to ~13x (average) [[ECO-03](#ref-ECO-03); [ECO-04](#ref-ECO-04)] | ≥5x a year through 2030 with no inference-use limits; below 3x means slower erosion | Dominance |
| Agent time-horizon doubling time | ~3.61 months [[AGT-25](#ref-AGT-25)] | Stays under 6 months through 2028 | Dominance |
| Agent vs investigator cost ratio | 17.9x, single small-sample preprint [[AGT-16](#ref-AGT-16)] | >100x with accuracy parity in a replicated study | Dominance |
| Deanonymisation recall at 90% precision | 55–68%, closed pools [[AGT-07](#ref-AGT-07); [AGT-10](#ref-AGT-10)] | >80% in open-world evaluations | Dominance |
| Annual GDPR fines | ~EUR 1.2bn, flat [[SOV-14](#ref-SOV-14)] | >20% growth a year for three years means Expansion; flat means Uneven | Expansion |
| Share of GDPR fines via one regulator | ~57% [[SOV-15](#ref-SOV-15)] | <40% means Expansion; >50% means Uneven | Uneven |
| US comprehensive privacy law coverage | 23 states, no federal law [[FOR-42](#ref-FOR-42); [FOR-33](#ref-FOR-33)] | Federal law with inference or use limits means Expansion; >30 states with no floor means Uneven | Uneven |
| California DROP enrolment | >550,000, ~1.4% [[COR-20](#ref-COR-20); [FOR-16](#ref-FOR-16)] | >5% of covered population | Expansion |
| Section 702 | Lapsed, collection continuing; House six-month extension [[GOV-02](#ref-GOV-02); [GOV-03](#ref-GOV-03); [GOV-04](#ref-GOV-04)] | Reauthorised without warrants means Dominance pressure; warrants for US-person queries mean Expansion; a lapse alone is not diagnostic | Dominance |
| Camera glasses and native face ID | >7m Meta glasses sold in 2025; face-ID feature considered, not launched [[FOR-34](#ref-FOR-34); [AGT-19](#ref-AGT-19)] | Native face ID on a mass-market product, or >20m units a year | Dominance |
| Licence-plate reader network | 109,577 mapped nodes vs ≥30 localities cancelling [[GOV-27](#ref-GOV-27); [GOV-28](#ref-GOV-28)] | >200,000 nodes with routine federal sharing means Dominance; net removals mean Expansion | Dominance |
| Jurisdictional E2EE carve-outs | UK backup encryption withdrawn; tribunal ruling November 2026 [[PET-42](#ref-PET-42); [PET-43](#ref-PET-43)] | Two or more further jurisdictions means Uneven; UK reversal means Expansion; mandated client-side scanning means Dominance | Uneven |
| Certified EU identity wallets | Zero certified (October 2026; unverified) [[PET-46](#ref-PET-46)] | >15 member states with certified selective-disclosure wallets by 2028 | Expansion |
| Internet freedom, fixed panel | 16th year of decline, on a sample cut from 72 to 38 countries [[FOR-41](#ref-FOR-41)] | Net improvement in most of the fixed 2026 panel for two editions means Expansion; decline past 2028 means Dominance | Dominance |
| Public concern about AI | 50% more concerned than excited; 61% want more control [[SOV-10](#ref-SOV-10); [SOV-11](#ref-SOV-11)] | >60% concerned and privacy salient in a national election means Expansion; falling concern with falling perceived control means Dominance | Expansion |
| Cross-border face-search fines collected | ~EUR 95.7m imposed, none reported collected [[GAP-44](#ref-GAP-44); [GAP-45](#ref-GAP-45)] | Any cross-border collection | Expansion |

*Source: scenario model leading-indicator set (16 of 22 shown). The cost-ratio indicator rests on one unreplicated preprint.*

Two dated checkpoints come first. Section 702 collection certifications expire on 17 March 2027 [[GAP-36](#ref-GAP-36); [HIS-02](#ref-HIS-02)], and the EU's deferred high-risk obligations apply from 2 December 2027 [[REG-19](#ref-REG-19)]. The model should be re-scored whenever a threshold is crossed. Beyond those dates the decisive catalysts are the ones listed under each scenario: native face identification on consumer glasses, a security emergency, a warrant requirement on the state as buyer, and the first collected cross-border fine.

<div class="callout"><strong>Key finding.</strong> Uneven Sovereignty is the modal outcome through the mid-2030s (central 60% in 2030 and 54% in 2035) in every model variant tested. Whether 2040 looks more like Uneven or like Surveillance Dominance cannot be resolved on current evidence: the evidence-only readings differ by under 3 points. For people rather than jurisdictions the picture is darker, with a population-weighted Dominance share of about 50–55% across the four modelled regions. Expansion remains achievable without slowing AI, but it requires enforcement capacity to grow at something like the rate of capability, and no 2026 indicator shows that happening.</div>

<div class="callout warn"><strong>Evidence caution.</strong> All probabilities in this chapter are structured judgements from a model with no backtest. They exclude regime shocks, depend heavily on two unanchored parameters (inertia and the prior), and should be read as ranges. Several driver readings rest on unverified claims, including the on-device model size [[PET-37](#ref-PET-37)], the 2022 surveillance-country count [[GOV-12](#ref-GOV-12)] and the EU wallet count [[PET-46](#ref-PET-46)].</div>


# 11. Independent Adversarial Analysis

Before publication, the analysis was tested by two opposed red teams. A *deflationary* review argued that it overstates the threat; an *escalatory* review argued that it understates it. Both worked from the same dossiers and ledger, did no new research, and audited arithmetic and citations as well as arguing a side. An adjudicating review then ruled on every challenge, and its rulings bind the rest of this report.

## 11.1 How the review worked

The reviews raised 39 structured challenges, 18 deflationary and 21 escalatory. None was rejected outright. Five specific recommendations inside partially accepted challenges were declined with reasons, and each declined re-reading was published as a sensitivity case.

| Severity | Challenges | Accepted | Partially accepted | Rejected |
|---|---:|---:|---:|---:|
| Major | 13 | 7 | 6 | 0 |
| Moderate | 17 | 13 | 4 | 0 |
| Minor | 9 | 8 | 0 | 0 (1 noted: arithmetic) |
| **Total** | **39** | **28** | **10** | **0** |

*Source: adjudication of the adversarial review. Counts are of challenges, not of claims.*

Neither reviewer found the central diagnosis wrong: both accepted that AI is destroying *privacy by friction* faster than privacy as a right, and both re-derived the worked figures without finding computational errors. They exposed problems of calibration, labelling and omission, often pulling in opposite directions. Conflicts were resolved by following whichever reading the ledger's verifier notes supported.

## 11.2 The brief's questions, argued both ways

### Are the concerns technologically exaggerated?

**Deflationary case.** The analysis quoted best-case laboratory figures as if they described deployed capability. The 85% top-1 attribute-inference figure comes from a curated set in which the attribute was known to be inferable [[AGT-01](#ref-AGT-01)]. Deanonymisation recall of 55–68% at 90% precision was measured in closed pools where every target had a true match [[AGT-07](#ref-AGT-07); [AGT-39](#ref-AGT-39)]. Dossier accuracy was rated by the subjects themselves [[AGT-17](#ref-AGT-17)]. Face-search miss rates near 0.1% hold for good-quality portraits, and errors rise substantially on webcam and in-the-wild images [[MMA-25](#ref-MMA-25); [MMA-26](#ref-MMA-26)]. Above all, the ledger contains no documented in-the-wild harm in a democracy caused by LLM inference. Every documented democratic harm runs through collection, data sale or classical face recognition [[GOV-31](#ref-GOV-31); [COR-37](#ref-COR-37); [COR-25](#ref-COR-25); [GOV-24](#ref-GOV-24); [GOV-29](#ref-GOV-29)].

**Escalatory case.** The most important threat channels are undocumented *by construction*: open-weight use leaves no trace [[REG-39](#ref-REG-39)], police rarely disclose face-recognition use [[GOV-30](#ref-GOV-30)], and intelligence agencies do not know how much commercial data they buy [[GOV-07](#ref-GOV-07)]. Defences, by contrast, are self-announced. The analysis also omitted that an agent identified the correct person in 16 of 20 benchmark cases when no re-identification was requested (95% interval roughly 56–94%) [[AGT-14](#ref-AGT-14)].

**Adjudication.** Both partly upheld. The analysis now separates *demonstrated mechanism* from *realised harm*. The collapse in interpretation cost is measured or estimated from list prices [[ECO-44](#ref-ECO-44); [ECO-28](#ref-ECO-28); [AGT-17](#ref-AGT-17)], so the mechanism stands; LLM-inference harm in democracies is labelled a forecast. Information sovereignty moved from −2 to −1 on documented evidence, with −2 kept as a mechanism-only upper bound. Sampling conditions now accompany headline accuracy figures, and unprompted re-identification was added throughout.

### Does incomplete information still constrain extraction?

**Deflationary case.** Three constraints do not yield to cheaper compute. The first is *signal absence*: a model cannot read what the sensor never resolved, and automatic lip-reading is highly unlikely to work below about four pixels of lip separation [[MMA-23](#ref-MMA-23)]. The second is *base rates*: at 0.1% prevalence, a 95%-sensitive classifier with a 1% false-positive rate has a positive predictive value of about 8.7%, so about 91% of its flags are wrong (1 − 0.087) [[AGT-38](#ref-AGT-38)]. The third is *confabulation*: hallucination about people runs at 33–48% on one benchmark [[AGT-33](#ref-AGT-33)], and in the one reported (and disputed) AI-orchestrated espionage operation the model "frequently overstated findings and occasionally fabricated data" [[AGT-30](#ref-AGT-30)]. State actors using Gemini gained speed and volume but no novel capabilities [[AGT-32](#ref-AGT-32)].

**Escalatory case.** Error does not brake surveillance; it moves harm onto the wrongly flagged. Derived, closed-world: running the published deanonymisation pipeline over 1,000,000 profiles would correctly name 550,000–680,000 people and wrongly name about 61,000–76,000 (550,000 / 0.9 − 550,000; 680,000 / 0.9 − 680,000), for roughly USD 1–4m [[ECO-30](#ref-ECO-30); [AGT-07](#ref-AGT-07); [AGT-10](#ref-AGT-10)]. The four-pixel limit is an extrapolation from a 2014 study of an older model class, and it does not bind close-range capture: more than 7 million camera-equipped Meta AI glasses were sold in 2025 [[FOR-34](#ref-FOR-34)].

**Adjudication.** Both are true. Error brakes *action* only where the operator bears the cost of a false result, and otherwise multiplies harm [[AGT-39](#ref-AGT-39)]; base rates also degrade the *intelligence value* of inference about rare traits. The four-pixel "physics cap" was withdrawn and restated as a likely limit for legacy low-resolution archives, and wearable capture was added to the retroactive-exposure analysis.

### Can privacy-enhancing technologies outpace surveillance?

**Deflationary case.** The deployment of privacy-enhancing technologies (PETs) has outrun that of LLM inference. Default end-to-end encryption reaches more than 3 billion WhatsApp users [[PET-13](#ref-PET-13)], all three large consumer-AI providers run attested private clouds [[PET-36](#ref-PET-36)], and confidential computing costs under 7% on typical queries [[PET-06](#ref-PET-06)]. Encryption at that scale, the reviewer argued, should raise Information *strengthening* from 3 to 4.

**Escalatory case.** Every mature PET protects data in someone's custody. None reaches inference from data that is already public, or what an authorised recipient does next [[PET-35](#ref-PET-35)]. States can switch PETs off: Apple withdrew end-to-end encrypted iCloud backups in the UK after a government notice [[PET-42](#ref-PET-42)]. Hardware enclaves fall to physical attacks costing under USD 1,000 [[PET-09](#ref-PET-09)].

**Adjudication.** The custody-versus-inference distinction stands. Raising the score was declined: default encryption predates AI, and counting pre-AI defences would require counting pre-AI threats such as real-time bidding at an estimated 747 exposures per US person per day in 2022 [[COR-25](#ref-COR-25)]. PETs keep pace *per channel* and cannot reach inference.

### Does open-weight AI democratise or endanger?

**Deflationary case.** Open weights are the strongest counterweight to concentration at the model layer. The 84% fall in average price paid per token during 2026 was driven largely by a shift to open-weight models and caching [[ECO-13](#ref-ECO-13)]. Restricting them would bind challengers and leave incumbents.

**Escalatory case.** The analysis called open weights "the individual's hedge" with no measurement of individuals using local models for privacy. A protest-monitoring tool that OpenAI saw no evidence of running on its own models appeared, per the verifier's note, to be built on Meta's Llama [[REG-35](#ref-REG-35)]. A PRC security service's misuse of a hosted model was seen only *because* it was hosted [[AGT-31](#ref-AGT-31)].

**Adjudication.** Partly accepted. Open weights are now described as dual-use: a hedge for one's *own* data and an unmonitored capability for inference about *others*. The scenario driver for open-weight diffusion moved from 30/50/20 to 20/50/30 (Expansion / Uneven / Dominance) for 2030. The reviewer's stronger re-reading (10/45/45) was declined, because open weights also drive the price collapse that diffuses intelligence and underpin on-device privacy.

### Does personalised AI require centralised data?

**Deflationary case.** No. Personalisation mostly needs inference-time context, which can stay on the device. Gboard is trained with federated learning and differential privacy [[PET-23](#ref-PET-23)], and Apple has announced a roughly 20-billion-parameter on-device model, though that figure is unverified [[PET-37](#ref-PET-37)]. Centralisation is a product choice, not a technical necessity.

**Escalatory case.** In practice personalisation is centralising, and it is creating a new archive. ChatGPT memory draws on all past chats [[AGT-41](#ref-AGT-41)], and Apple now routes its most demanding requests to Google Cloud [[PET-38](#ref-PET-38)]. What users told assistants on the assumption that chats are ephemeral is a stock of retroactive exposure, and custodians can be compelled to open what they hold [[PET-42](#ref-PET-42)].

**Adjudication.** The escalatory omission was accepted: AI conversations and agent memory were added as a retroactive data type with very high extractability and low individual control. The deflationary point survives as a design recommendation, not a description of the market: keep memory on-device or in attested, stateless compute by default.

### Does institutional surveillance undermine individual empowerment?

**Deflationary case.** State capability also protects individuals. More than a quarter of the Metropolitan Police's 962 live-facial-recognition arrests over one year were for violence against women and girls [[GOV-33](#ref-GOV-33)]. A framework that scores state capability only as a loss to individuals misses this.

**Escalatory case.** Productivity and surveillance are not separable. A large measured AI productivity gain, 34% for novice customer-support agents in the working-paper version [[SOV-22](#ref-SOV-22)], comes from the call-centre setting the European Commission uses to illustrate its ban on workplace emotion recognition [[REG-15](#ref-REG-15)]. Inference-based scoring already prices individuals in insurance [[COR-37](#ref-COR-37); [COR-41](#ref-COR-41)]. In the United States, Section 702 collection continued after the statute lapsed [[GOV-03](#ref-GOV-03)], and constraints on immigration enforcement arrived only after data had been shared [[GOV-24](#ref-GOV-24)].

**Adjudication.** Both partly accepted. The benefit side was added, and the productivity–monitoring interaction is treated as a mechanism, though not as the unmeasured claim that surveillance is *how* institutions capture gains. Democratic governments' net power gain rose from +1 to +2 on US evidence (EU about +1), and the Section 702 lapse was removed as a counter-signal.

### Could regulation consolidate dominant firms?

**Deflationary case.** Yes. The only evidence that thresholds manage the moat risk was one revenue threshold in California's SB 53 [[GAP-23](#ref-GAP-23)]. Studies outside the ledger found that GDPR reduced vendor diversity and raised Google's relative share. Licensing a few frontier labs, the remedy Fisher's video implies, would bind the monitored channel and raise entry costs.

**Escalatory case.** The reverse risk is a gap rather than a moat. Congress could not settle Section 702 [[GOV-04](#ref-GOV-04)] and has passed no federal privacy law [[FOR-33](#ref-FOR-33)], while the US executive created a task force to litigate against state AI laws [[REG-02](#ref-REG-02)].

**Adjudication.** Accepted. The recommendations now carry an **anti-consolidation criterion**: prefer rules on uses, deployers and archives; frame any model-level duty as an output and retention default that small and open-weight developers can meet cheaply; avoid licensing. The opposite risk is recorded too: capped penalties turn rights into a cost of doing business, as the 2024 BIPA amendment's per-person cap illustrates [[REG-10](#ref-REG-10)].

### Are privacy and advanced intelligence fundamentally incompatible?

**Deflationary case.** Largely compatible at the level of architecture. An inferring model guiding an anonymising model beat commercial anonymisers on both privacy and utility [[AGT-05](#ref-AGT-05)]. Differentially private training costs about five years of utility lag [[PET-22](#ref-PET-22)]. Confidential computing costs single-digit to low-double-digit percentages [[PET-06](#ref-PET-06); [PET-36](#ref-PET-36)].

**Escalatory case.** Technical compatibility does not settle the question. When one person's data predicts others', no individual choice can protect them, and incidental inference by agents involves no deliberate act that law can easily reach [[AGT-14](#ref-AGT-14)].

**Adjudication.** Privacy and advanced intelligence are not fundamentally in conflict; the conflict is with business and state models built on data held in custody, a governance problem. The escalatory point adds a design duty: agents should suppress identity resolution the task did not require, log it, and not retain or disclose the result.

<div class="callout"><strong>Key finding.</strong> The adversarial process narrowed the argument; it did not overturn it. The measured collapse in interpretation cost, the concentration of returns with holders of data and authority, and the custody limit of privacy technologies all stand. What changed is labelling: LLM-inference harm in democracies is a forecast, not an observation, and the 2040 scenario ordering is not robust.</div>

## 11.3 The major challenges and what changed

| Challenge | Raised by | Ruling | What changed |
|---|---|---|---|
| The model's 2030–2040 drift toward Dominance is mostly mechanical | Deflationary | Accepted | "Drift toward Dominance" withdrawn as a model result; decomposition published |
| Zero institutional inertia by 2040; capability drivers non-diagnostic | Deflationary | Partly accepted | Inertia now 0.25 / 0.15 / 0.10 and sampled; capability driver moved toward neutral |
| Information-sovereignty weakening scored 5 against the rubric | Deflationary | Partly accepted | Weakening 4; net −1 documented, −2 mechanism; strengthening kept at 3 |
| Retroactive "+1 by 2030" rule applied inconsistently | Deflationary | Accepted | Rule applied consistently; only public records keeps +1 |
| No documented democratic harm from LLM inference | Deflationary | Partly accepted | Mechanism separated from harm; harm labelled a forecast |
| Lab figures presented as capability | Deflationary | Accepted | Sampling conditions beside every headline figure |
| Unprompted re-identification omitted [[AGT-14](#ref-AGT-14)] | Escalatory | Accepted, qualified | Added throughout; agent-level suppression default recommended |
| Open weights framed as the individual's hedge | Escalatory | Partly accepted | Dual-use framing; open-weight driver re-read |
| Inertia, prior and two drivers decide the headline | Escalatory | Partly accepted | Residual-weighted 25/50/25 prior; 2040 ordering declared not robust |
| Section 702 lapse counted as a constraint | Escalatory | Accepted | Lapse removed as counter-signal; democratic governments +2 |
| Error treated as the main brake on linkage | Escalatory | Accepted | Error described as harm multiplier and limit on intelligence value |
| Four-pixel limit overstated; wearables missing | Escalatory | Accepted | Limit softened; wearable-capture row added |
| Rubric under-scores censored threats | Escalatory | Partly accepted | Mechanism-only scores and censoring flags added |

*Source: adjudication of the adversarial review (major challenges only). Moderate challenges also led to changes. Among them: the 3–5x annual cost decline replaced 13x as the planning rate [[ECO-04](#ref-ECO-04); [ECO-03](#ref-ECO-03)]; the investigator-cost preprint was flagged as single and small-n [[AGT-16](#ref-AGT-16)]; DROP's effectiveness was labelled self-reported [[COR-21](#ref-COR-21)]; and a crude population-weighted scenario series was added.*

In the scenario model, the 2040 central values moved from 22.4 / 39.4 / 38.2 to 18.1 / 50.5 / 31.4 (Expansion / Uneven / Dominance). The change came mainly from corrected inertia and prior parameters; the driver revisions roughly cancel. On the drivers alone, 2040 reads 17.6 / 42.5 / 39.8, under 3 points between Uneven and Dominance.

## 11.4 Max Fisher's claims, point by point

The research team could not locate the video itself. The assessments below apply to its claims as summarised in the commissioning brief and mapped onto the matching public demonstrations. "Understated" marks a threat that the video omitted or under-weighted.

| Claim | Evidence | Verdict |
|---|---|---|
| Lip-reading conversations at a distance | 8.2% of words recovered unaided in a blind test [[MMA-05](#ref-MMA-05)]; about one-third in another [[MMA-07](#ref-MMA-07)]; 71.7% only by orchestrating four specialist models on close footage [[MMA-06](#ref-MMA-06)]; the viral demo has no ground truth (unverified) [[MMA-04](#ref-MMA-04)] | **Exaggerated** |
| Handwriting reconstructed from hand motion | Reproduced by The Verge at high reasoning effort on short sentences [[MMA-08](#ref-MMA-08)]; peer-reviewed precedent [[MMA-42](#ref-MMA-42)] | **Supported** (narrow) |
| Phone passcodes inferred from finger motion | 4 of 5 PINs in top-10 lists with no published protocol [[MMA-09](#ref-MMA-09)]; random guesses in The Verge's test [[MMA-08](#ref-MMA-08)]; if genuine, beats a common-PIN baseline of about 0.2% [[MMA-41](#ref-MMA-41)]; a peer-reviewed covered-hand model got 30% of ATM PINs in three tries [[MMA-15](#ref-MMA-15)] | **Exaggerated** (the underlying risk is real) |
| Shredded documents reassembled | Single demo, no comparison with originals (unverified) [[MMA-12](#ref-MMA-12)]; a 2011 DARPA challenge was solved without modern AI [[MMA-13](#ref-MMA-13)] | **Unverified** |
| Cameras plus face ID yield name, email, location, passwords and conversations at scale | Each link shown only in isolation; no chained or population-scale measurement; face ID degrades on surveillance imagery [[MMA-26](#ref-MMA-26)]; "passwords" and "conversations" rest on the two exaggerated claims above | **Exaggerated** (speculative composite) |
| Public models lag internal ones | 37.0 km vs 47.2 km median geolocation error in the one measured case [[MMA-30](#ref-MMA-30)] | **Partly supported** (true but small) |
| Capability is accelerating | Fixed-capability cost falls 3–5x a year for mature capability [[ECO-04](#ref-ECO-04)]; agent horizons double about every 3.61 months [[AGT-25](#ref-AGT-25)]; but frontier per-task costs are rising [[ECO-08](#ref-ECO-08)] | **Partly supported** |
| Remedies: 2FA, authenticator apps, hardware keys, unique passwords | Sound for *revocable* secrets, which can be rotated. Useless against *irrevocable* identifiers (face, voice, gait, writing style, history) and against linkage, profiling and procurement. Codes on the same phone fail when a shoulder-surfed passcode precedes theft of the phone; keys or passkeys held apart from the phone, plus screen shielding, close that gap (outside ledger: widely reported 2023 thefts). Omitted remedies: broker deletion [[COR-14](#ref-COR-14)], encrypted backups [[PET-42](#ref-PET-42)], location minimisation [[COR-25](#ref-COR-25)], separating pseudonymous from real-name writing [[AGT-07](#ref-AGT-07)], collective litigation [[REG-08](#ref-REG-08)] | **Partly supported** |
| Three companies control the technology | True for cloud infrastructure: 63% of spending [[HIS-35](#ref-HIS-35)]. False for models, given the open-weight shift [[ECO-13](#ref-ECO-13)]; surveillance is run largely by vendors and state buyers [[GOV-19](#ref-GOV-19); [GOV-16](#ref-GOV-16); [GOV-38](#ref-GOV-38)] | **Partly supported** (too narrow) |
| Congress could force limits on them | Congress could not settle Section 702 [[GOV-04](#ref-GOV-04)] and has passed no federal privacy law [[FOR-33](#ref-FOR-33)]; rules aimed at hosted labs miss open weights [[REG-39](#ref-REG-39)]; licensing tends to consolidate | **Exaggerated** (wrong lever) |
| Claude refused the same tasks | The report is disputed and unverified [[MMA-10](#ref-MMA-10)]. Anthropic's December 2026 policy explicitly bars de-anonymisation and tracking via biometrics or movement [[GAP-55](#ref-GAP-55)], and its usage policy restricts surveillance and tracking of individuals [[GAP-50](#ref-GAP-50)]; a policy is not evidence of behaviour in a test | **Unverified** |
| *Omitted:* text deanonymisation and agentic profiling | 55–68% recall at 90% precision for USD 1–4 per profile [[AGT-07](#ref-AGT-07); [AGT-10](#ref-AGT-10)]; investigator parity at about USD 16 per case [[AGT-16](#ref-AGT-16)]; USD 100 dossiers [[AGT-17](#ref-AGT-17)]; unprompted re-identification [[AGT-14](#ref-AGT-14)] | **Understated**: the most mature threats |
| *Omitted:* state procurement and retained archives | Palantir ImmigrationOS at about USD 60m [[GOV-19](#ref-GOV-19)]; field face photos kept 15 years [[GOV-23](#ref-GOV-23)]; Clearview's claimed 50bn-image store (unaudited) [[HIS-27](#ref-HIS-27)] | **Understated** |

<div class="callout warn"><strong>Evidence caution.</strong> This report was produced with an AI model developed by Anthropic. The refusal anecdote concerns an Anthropic model and is unverifiable; it carries no weight in any conclusion. Anthropic is itself now a biometric collector, through ID and selfie verification for some consumer users [[GAP-57](#ref-GAP-57)].</div>

In sum, the video gets the direction right and most of the specifics wrong. It over-claims the spectacular visual side channels and under-claims the mature threats: cheap linkage of text, agentic profiling, and state purchase of data and analytics. Its remedies protect accounts, not people.

## 11.5 Other perspectives

Both reviewers argued that outside expert positions were under-represented. The positions below are paraphrased from the reviews. They are **outside the claim ledger** and were not verified in this project; they indicate the range of informed opinion.

**Privacy scholars.** Helen Nissenbaum's contextual integrity treats privacy as appropriate *flows*, not secrecy. The escalatory side used it to treat inference from "public" data as a norm violation; the deflationary side, to argue that "hard to access" was never the core of privacy. Daniel Solove is cited for the view that most AI privacy problems amplify existing ones, with aggregation and inference at the centre of harm. Shoshana Zuboff stresses behavioural modification, which a monetary measure misses; Cory Doctorow and Tim Hwang argue that behavioural prediction is overstated and concentration is the real harm. Bruce Schneier's point that spying was limited by human labour is in the ledger [[ECO-31](#ref-ECO-31)].

**Economists.** Acquisti, Taylor and Wagman find the welfare effects of privacy theoretically ambiguous, and Goldfarb and Tucker found that EU privacy rules reduced advertising effectiveness. Acemoglu and co-authors, and Bergemann, Bonatti and Gan, show that when one person's data predicts others', data is under-priced and over-shared. Brynjolfsson, Collis and Eggers estimated large consumer surplus from free digital goods; because that surplus is absent from the ledger, the net "capture gap" remains undetermined.

**AI researchers and executives.** Narayanan and Kapoor distinguish perception tasks, which work, from predicting individuals' social outcomes, which largely does not. Carlini and co-authors' training-data extraction work supports a retroactive channel through model weights. Google's threat team found state actors gained speed and volume but no novel capabilities [[AGT-32](#ref-AGT-32)]. Among executives, Mark Zuckerberg makes the democratisation case for open weights, Dario Amodei warns of authoritarian entrenchment, Sam Altman has acknowledged that chats lack legal privilege, and Larry Ellison has described AI-monitored recording as encouraging good behaviour, presenting chilling as a feature.

Sceptics and alarmists alike accept that AI decentralises intelligence while concentrating the returns to data. They disagree about how well inference works on individuals, an empirical question that the open-world deanonymisation benchmark recommended in the final assessment would help settle.


# 12. Final Assessment

This chapter answers the research brief's questions. It draws on the dossiers, the claim ledger, the three syntheses, and the scenario model as revised after adversarial review. Evidence is typed as fact, demonstration, estimate, inference or forecast, and probabilities come only from the documented scenario model.

## 12.1 Bottom line

<div class="callout"><strong>Key finding.</strong> AI is not abolishing privacy as a right or a norm. It is abolishing the assumption that information is private because it is costly to compile and interpret. Interpretation is where the measured change lies, and its gains flow to whoever already holds data, sensors and legal authority. The most probable trajectory through 2035 is Uneven Sovereignty. Whether 2040 looks more like Uneven or like Surveillance Dominance cannot be resolved on current evidence. Empowerment without loss of sovereignty is technically achievable at low cost, but it will not happen by default.</div>

The measured change is in interpretation. Transcribing an hour of speech costs about USD 0.36 by machine against USD 119.40 for a human service, a ratio of about 330x (119.40 / 0.36) [[ECO-15](#ref-ECO-15); [ECO-19](#ref-ECO-19); [ECO-44](#ref-ECO-44)]. Unmasking a pseudonymous account costs USD 1–4 [[AGT-10](#ref-AGT-10)]. An agent-built dossier costs about USD 100 [[AGT-17](#ref-AGT-17)]. Mass observation, data brokerage and machine face identification largely predate generative AI [[HIS-18](#ref-HIS-18); [HIS-15](#ref-HIS-15); [HIS-25](#ref-HIS-25)], and the ledger documents no in-the-wild harm in a democracy caused by LLM inference specifically. That harm is a well-grounded forecast, not yet an observed fact.

## 12.2 Is AI fundamentally destroying privacy?

The brief offers two readings: AI destroys privacy itself, or it destroys the assumption that information is private because it is hard to access or interpret. The evidence strongly favours the second.

Before AI, privacy rested on two layers: rights, warrants and consent; and economic friction, which did most of the work. US doctrine named the second layer "practical obscurity" in 1989 [[HIS-14](#ref-HIS-14)]; Schneier put it as spying being limited by the need for human labour [[ECO-31](#ref-ECO-31)]. AI attacks the second layer, and two distinctions govern how far it reaches.

**What AI observes versus what it infers.** AI *observes* what is physically present in its input, and here it is close to commodity. The best speech recognisers average about 5.3–5.6% word error on clean benchmarks [[MMA-38](#ref-MMA-38)]. The most accurate face-search algorithms miss about 0.1% of matches in 12-million-entry galleries of good-quality portraits [[MMA-25](#ref-MMA-25)]. Everything else AI must *infer*, probabilistically. Attribute inference reaches up to 85% top-1 accuracy, but on a curated set where the attribute was inferable [[AGT-01](#ref-AGT-01)]. Deanonymisation reaches 55–68% recall at 90% precision, but in closed pools where every target had a match [[AGT-07](#ref-AGT-07); [AGT-39](#ref-AGT-39)]. Base rates punish inference about rare traits: at 0.1% prevalence, a 95%-sensitive classifier with a 1% false-positive rate is wrong on about 91% of its flags [[AGT-38](#ref-AGT-38)].

**Mechanism versus realised harm.** Every documented democratic harm in the ledger runs through collection, data sale or classical face recognition. Examples include 14 wrongful arrests linked to face recognition [[GOV-31](#ref-GOV-31)], a floor because police rarely disclose its use [[GOV-30](#ref-GOV-30)]; telematics sold to data brokers [[COR-37](#ref-COR-37)]; and IRS addresses disclosed to immigration enforcement [[GOV-24](#ref-GOV-24)]. Operational LLM-driven surveillance is documented only for authoritarian actors, such as a PRC municipal security service producing "stability maintenance" briefings and target lists with a hosted model [[AGT-31](#ref-AGT-31)].

**Judgement.** AI is destroying privacy-by-friction, not privacy-as-right. Rights still bind where they are enforced: the EU's Article 5 bans are in force [[REG-13](#ref-REG-13)], and a single biometric settlement reached USD 1.4bn [[REG-08](#ref-REG-08)]. For text, audio and identity linkage the friction is already gone [[ECO-44](#ref-ECO-44); [AGT-07](#ref-AGT-07)]. For legacy low-resolution video it largely survives [[MMA-23](#ref-MMA-23); [MMA-20](#ref-MMA-20)]. The loss is fundamental in one specific sense. Practical obscurity cannot be restored by technology alone, because no privacy technology reaches inference from data already public [[PET-35](#ref-PET-35)]. It can be re-created only in law, as a rule that treating lawfully held data as raw material for new inference is itself a regulated act.

## 12.3 How declining intelligence costs change surveillance economics

The cost of a fixed level of model capability is estimated to fall about 4.7x a year for capability two years past its debut, and up to about 75x for newly frontier capability [[ECO-04](#ref-ECO-04)]. The average across benchmarks is about 13x [[ECO-03](#ref-ECO-03)]. This report uses 3–5x a year as its planning range, with about 3x as the algorithmic floor [[ECO-08](#ref-ECO-08)]. Measured end to end, machine investigation is about 11x to 100x cheaper than human labour [[AGT-17](#ref-AGT-17); [AGT-16](#ref-AGT-16); [ECO-28](#ref-ECO-28)]. Narrow tasks show larger ratios, on estimates that assume task sizes [[ECO-44](#ref-ECO-44); [ECO-45](#ref-ECO-45)]. Three conclusions follow.

**First, the interpretation barrier is already gone, so further price falls matter less than the headline rates suggest.** Compute is now a small share of programme cost. If it is 10% of a programme, a further 4.7x fall raises affordable volume by only 1 / (0.9 + 0.1/4.7) ≈ 1.09x. The share is assumed and the arithmetic illustrative. A USD 60m platform contract [[GOV-19](#ref-GOV-19)] dwarfs the cost of model inference over millions of transcripts. What now constrains established programmes is access, law, retention and the human cost of acting.

**Second, the largest change is in who can surveil.** For actors that began with no analytic capacity, a USD 1–4 unmasking [[AGT-10](#ref-AGT-10)] or a USD 16–100 dossier [[AGT-16](#ref-AGT-16); [AGT-17](#ref-AGT-17)] is a new good, not a cheaper one. These actors include small agencies, employers, stalkers and extortionists. Criminal use is unmeasured and partly invisible, because open-weight use leaves no trace [[REG-39](#ref-REG-39)].

**Third, cheap interpretation shifts error onto people.** Derived, closed-world: running the published deanonymisation pipeline over a million profiles would correctly name 550,000–680,000 people and wrongly name about 61,000–76,000 (550,000 / 0.9 − 550,000; 680,000 / 0.9 − 680,000), for about USD 1–4m [[ECO-30](#ref-ECO-30); [AGT-07](#ref-AGT-07); [AGT-10](#ref-AGT-10)]. Error restrains surveillance only where the operator pays for false positives. Elsewhere it multiplies harm [[AGT-39](#ref-AGT-39)].

Monetary remedies are small by comparison: about EUR 1.2bn of GDPR fines in 2025, roughly matching 2024 [[SOV-14](#ref-SOV-14)]. With no consumer-surplus estimate in the ledger, the *net* gap between value extracted from personal data and value returned to individuals is undetermined (economic synthesis, §3.3).

## 12.4 Is historical information becoming more vulnerable?

Yes, selectively. Re-analysing an archive requires no new collection event, and AI lowers the cost of reading what is latent in it. This is an inference, and the ledger rates the underlying claim unverifiable [[HIS-45](#ref-HIS-45)]. It amounts to "publish now, infer later", and unlike "harvest now, decrypt later" it has no cryptographic counterpart.

Exposure is greatest for four kinds of data:

- **Published text.** Posts written under a pseudonym years ago are now linkable [[AGT-07](#ref-AGT-07)].
- **Good-quality images.** Clearview claims its store grew from 10bn to 50bn images between October 2021 and June 2024, about 1.8x a year (5^(1/2.67)^), and vendors describe more than 60bn in 2026. These are unaudited company figures [[HIS-27](#ref-HIS-27); [GOV-17](#ref-GOV-17)].
- **Public records**, which agents can now cross-link cheaply [[AGT-17](#ref-AGT-17)].
- **AI conversations and agent memory.** ChatGPT memory draws on all past chats [[AGT-41](#ref-AGT-41)], and custodians can be compelled to open what they hold [[PET-42](#ref-PET-42)].

Exposure is smallest where the original capture lacks the information. Lip-reading is "highly unlikely" below about four pixels of lip separation [[MMA-23](#ref-MMA-23)]. That threshold comes from an older study and binds legacy CCTV, but not close-range capture such as the more than 7 million camera glasses sold in 2025 [[FOR-34](#ref-FOR-34)].

What matters most is what institutions choose to keep. ICE's task-force app retains field face photos for 15 years [[GOV-23](#ref-GOV-23)], and US intelligence agencies buy commercial data without knowing how much they hold [[GOV-07](#ref-GOV-07)]. Individuals can shrink their *future* exposure. *Historical* exposure shrinks only through rules that bind archive holders.

## 12.5 Which institutions gain disproportionate power

AI decentralises intelligence and concentrates the returns to data. Across ten actor classes scored on a 0–5 scale, intelligence systems are the most evenly distributed resource (a score range of 2). Data access, distribution and legal authority are the least evenly distributed (ranges of 4–5). These are analyst scores (sovereignty and power synthesis, §3.3). The actors most likely to gain disproportionately combine data with coercive authority or frontier compute.

| Actor | Net change, 2020–26 | Basis |
|---|---|---|
| Authoritarian states | +2 | Population data, no judicial check, documented operational use [[AGT-31](#ref-AGT-31)]; Chinese-linked vendors supplied AI surveillance in 63 countries [[GOV-10](#ref-GOV-10)] |
| Democratic governments, as buyers | +2 (US evidence; EU about +1) | Growth mainly through procurement rather than new statute (inference) [[GOV-38](#ref-GOV-38)]; about 100,000 field uses of a face app [[GOV-22](#ref-GOV-22)]; 250m+ records with 15-year retention [[GOV-23](#ref-GOV-23)]; Section 702 collection continued after the statute lapsed [[GOV-03](#ref-GOV-03)]; constraint only after the fact [[GOV-24](#ref-GOV-24)] |
| AI labs | +2 | Frontier compute; intimate chat histories [[AGT-41](#ref-AGT-41)]; private rule-setting through usage policies; now biometric collectors themselves [[GAP-57](#ref-GAP-57)] |
| Platforms and cloud providers | +1, from a dominant base | Three firms hold 63% of cloud infrastructure spending [[HIS-35](#ref-HIS-35)]; new first-party sensors [[FOR-34](#ref-FOR-34); [AGT-19](#ref-AGT-19)] |
| Criminals | Unknown | Mechanism strongly positive; evidence censored |

*Source: sovereignty and power synthesis, post-review actor scores. Structured judgements, not measurements.*

Employer monitoring and inference-based pricing [[COR-37](#ref-COR-37); [COR-41](#ref-COR-41)] are channels through which institutions can capture the productivity gains AI gives individuals [[SOV-22](#ref-SOV-22)]. The individual ends up better equipped and worse positioned.

## 12.6 The four dimensions of sovereignty

| Dimension | Strengthening | Weakening (documented / mechanism) | Net | Confidence | Judgement |
|---|---:|---:|---:|---|---|
| Economic | 3 | 3 / 4 | 0 | Low | Task productivity rises 14–15% on average and writing time falls about 40% [[SOV-22](#ref-SOV-22); [SOV-23](#ref-SOV-23); [SOV-25](#ref-SOV-25)], but gains are measured as employer output [[SOV-28](#ref-SOV-28)]; capture is unmeasured |
| Time | 3 | 2 / 2 | +1 | Low | Tasks are faster; nothing shows the saved time becomes the person's own |
| Information | 3 | 4 / 5 | −1 (−2 on mechanism) | High (direction), medium (magnitude) | AI identification operates at population scale; LLM inference is cheap and proven in labs; consent and deletion act on records, not inferences [[COR-42](#ref-COR-42)] |
| Intellectual | 4 | 3 / 4 | +1 | Low | Access has democratised (average price paid per token down about 84% on one platform in 2026 [[ECO-13](#ref-ECO-13)]); dependence on a few providers and unmeasured chilling weigh against |
| *Associational (provisional)* | 1 | 4 / 5 | −3 | Medium (direction), low (magnitude) | The ability to organise without being mapped; authoritarian use [[AGT-31](#ref-AGT-31); [AGT-28](#ref-AGT-28)]; data flows around sanctuary law [[GOV-29](#ref-GOV-29)] |

*Source: sovereignty and power synthesis, post-review rubric scores.*

AI **strengthens Intellectual and, weakly, Time sovereignty**, clearly **weakens Information sovereignty**, and has an **unknown net effect on Economic sovereignty**. The original framework misses an **Associational** dimension, which is the most clearly weakened. Chilling depends on *perceived* capability, so viral demonstrations that failed blind tests [[MMA-04](#ref-MMA-04) (unverified); [MMA-05](#ref-MMA-05)] can chill as effectively as real ones. There is also a benefit side: more than a quarter of the Metropolitan Police's 962 live-facial-recognition arrests in one year were for violence against women and girls [[GOV-33](#ref-GOV-33)].

## 12.7 Can privacy-preserving technologies keep pace?

**Per channel, yes. Against inference, no.** The deployment of privacy-enhancing technologies has outrun that of LLM inference. WhatsApp's default end-to-end encryption covers more than 3bn monthly users [[PET-13](#ref-PET-13)]. Apple, Meta and Google all run attested private AI clouds [[PET-36](#ref-PET-36)]. On-device models are growing; a ~20B-parameter figure is reported but unverified [[PET-37](#ref-PET-37)]. Confidential computing costs under 7% on typical queries [[PET-06](#ref-PET-06)].

Every mature privacy technology, however, protects data *in someone's custody*. None reaches inference from data already public, or what an authorised recipient, including the user's own agent, does next [[PET-35](#ref-PET-35); [PET-31](#ref-PET-31)]. None stops an agent that identifies someone unprompted: an agent re-identified the target in 16 of 20 benchmark cases where no one asked it to (95% interval roughly 56–94%) [[AGT-14](#ref-AGT-14)].

The guarantees are also conditional: sub-USD 1,000 hardware attacks extracted attestation keys [[PET-09](#ref-PET-09)], a UK notice led Apple to withdraw encrypted backups [[PET-42](#ref-PET-42)], and face cloaks fail against later models [[PET-29](#ref-PET-29)]. Retroactive exposure falls almost entirely in the gap these technologies cannot reach. Closing it is a job for law.

## 12.8 The most probable relationship in 2030, 2035 and 2040

The scenario model is structured expert judgement: eight weighted drivers, an ignorance prior, an institutional-inertia term and a Monte Carlo. Its central values for a *typical jurisdiction*, after adversarial review, are:

| Year | Expansion | Uneven | Dominance | 80% ranges (E / U / D) |
|---|---:|---:|---:|---|
| 2030 | 13.6% | 60.4% | 26.0% | 5–25 / 45–75 / 15–40 |
| 2035 | 16.3% | 54.0% | 29.7% | 10–25 / 40–65 / 20–45 |
| 2040 | 18.1% | 50.5% | 31.4% | 10–30 / 35–60 / 20–45 |

*Source: scenario model, post-review revision. Ranges are marginal, widened for model-form uncertainty, and exclude discrete regime change; they do not sum to 100%.*

**2030: Uneven Sovereignty, with high confidence in the modal outcome.** Protection is real in the EU, California and Illinois and thin elsewhere. Law counts are saturating, at 172 national laws by March 2025 [[FOR-32](#ref-FOR-32)], while enforcement stays flat [[SOV-14](#ref-SOV-14)]. Delegated deletion is used by under 2% of those eligible where it exists: about 1.4–1.5% of Californians by December 2026 [[FOR-16](#ref-FOR-16)].

**2035: Uneven, under growing pressure.** Camera glasses are likely to be mainstream. Agent time horizons, growing about 10x a year at the current 3.61-month doubling time (2^(12/3.61)^ ≈ 10) [[AGT-25](#ref-AGT-25)], will exceed anything now measurable, with severe reliability caveats [[AGT-37](#ref-AGT-37)]. Protective and surveillance blocs are likely to diverge.

**2040: Uneven or Dominance; the ordering is not robust.** On the evidence readings alone, the 2040 pool is 17.6 / 42.5 / 39.8. Uneven leads in the central case only because of judgement parameters for inertia and the prior.

For *individuals*, the picture is darker than the jurisdictional one. Population-weighting the four modelled regions gives a central Dominance value of about 50–55% for their 2.3bn people. Assigning the rest of the world the global value gives about 34–37% for humanity as a whole; the populations used come from outside the ledger. The ranges also exclude regime shocks. A US security emergency of the kind modelled turns the US 2035 central from 15.8 / 54.8 / 29.4 into 15.8 / 32.7 / 51.5.

## 12.9 Maximising intelligence while minimising unauthorised surveillance

The governing principle is to **rebuild friction where AI removed it, at the points of access, retention and use, without taxing capability**. Restrictions on capability are porous, because task decomposition and open weights evade them [[REG-36](#ref-REG-36); [REG-39](#ref-REG-39)], and they tend to consolidate markets. Every recommendation below therefore meets the anti-consolidation criterion adopted after review. Priority 1 is highest.

| Actor | Priority | Recommendation | Evidence or rationale |
|---|---:|---|---|
| Legislators and regulators | 1 | Make inference a regulated act: deriving sensitive attributes or identity from lawfully held data counts as new collection needing a lawful basis, backed by per-person statutory damages or turnover-based fines | Rights without remedies do not deter; large per-person liability does [[REG-08](#ref-REG-08); [REG-10](#ref-REG-10)] |
| | 2 | Put a warrant requirement on the state as buyer: no purchase of commercial data, face search or analytics an agency could not lawfully compel; mandatory procurement disclosure | Procurement is the main US growth channel [[GOV-07](#ref-GOV-07); [GOV-38](#ref-GOV-38)] |
| | 3 | Retention limits on archive holders, including AI chat and agent-memory stores; fund delegated deletion with independent audit | DROP's effectiveness is self-reported and unaudited [[COR-21](#ref-COR-21); [COR-23](#ref-COR-23) (unverified)] |
| | 4 | Regulate deployers and uses, not models; avoid licensing a few labs | Use-based rules are model-agnostic [[REG-39](#ref-REG-39)] and least consolidating |
| | 5 | Scale enforcement capacity with capability; pursue cross-border collection | Fines flat [[SOV-14](#ref-SOV-14)]; Clearview reportedly paid none of its European fines [[GAP-45](#ref-GAP-45)] |
| AI labs | 1 | Ship default suppression of incidental identity resolution in agents: do not resolve identities the task does not need; log any that occur; do not retain or disclose them | Unprompted re-identification on a benchmark [[AGT-14](#ref-AGT-14)] |
| | 2 | Keep memory and personal context on-device or in attested, stateless compute by default, with short retention | [[PET-04](#ref-PET-04); [PET-36](#ref-PET-36)] |
| | 3 | Publish misuse reporting, refusal-robustness tests and safe-completion scores | One flagship's safe-completion score on personal-data video fell to 79.2%, so about one request in five (100 − 79.2 = 20.8%) was not safely completed on the evaluation set [[MMA-03](#ref-MMA-03)] |
| | 4 | Build privacy-fiduciary agents that file rights requests on users' behalf | Could cut the burden of reading policies and filing requests; policy-summarisation tools have been evaluated, but agents that act for users have not [[SOV-32](#ref-SOV-32)] |
| Firms | 1 | Minimise and expire: data never collected cannot be re-analysed by better models later | Retroactive exposure (§12.4) |
| | 2 | Separate productivity tools from monitoring; no inference-based pricing or scoring without disclosure and contestability | [[COR-41](#ref-COR-41)] |
| | 3 | Default end-to-end encryption, including backups, plus metadata-protecting relays | [[PET-14](#ref-PET-14); [PET-35](#ref-PET-35)] |
| Standards bodies | 1 | Purpose-binding for agent permissions | OAuth-style scopes do not limit what an authorised agent does with data [[PET-31](#ref-PET-31)] |
| | 2 | Attestation and transparency-log standards for private AI compute, with physical-attack threat models | [[PET-09](#ref-PET-09); [PET-10](#ref-PET-10)] |
| | 3 | Zero-knowledge credentials for identity and age checks, replacing face scans and document uploads | Libraries exist [[PET-25](#ref-PET-25)]; reportedly no EU wallet certified by October 2026 [[PET-46](#ref-PET-46) (unverified)] |
| | 4 | An open-world deanonymisation benchmark, so error is measured where harm occurs | Published precision is closed-world [[AGT-39](#ref-AGT-39)] |
| Individuals | 1 | Hardware keys or passkeys held apart from the phone; shield the screen in public | Protects revocable secrets only |
| | 2 | Encrypted backups where available; withhold location permissions; use broker deletion where the law provides it | [[PET-42](#ref-PET-42); [COR-25](#ref-COR-25); [COR-14](#ref-COR-14)] |
| | 3 | Keep pseudonymous writing separate from real-name writing; limit what is told to hosted assistants with memory | What agents link [[AGT-07](#ref-AGT-07)]; what custodians retain [[AGT-41](#ref-AGT-41)] |
| | 4 | Support collective remedies: class actions and regulator complaints | Individual hygiene cannot defeat inference learned from other people's data |

*Source: final assessment synthesis, revised after adversarial review. Recommendations are policy inferences from the evidence, not tested interventions.*

Individual measures are necessary but not sufficient. The highest-leverage actions sit with legislators and AI labs, because they act on what AI does not diffuse: data access, retention and coercive authority.

## 12.10 Overall forecast confidence

| Judgement | Confidence | Justification |
|---|---|---|
| AI destroys practical obscurity more than privacy as a right | High | Measured cost collapse; legal doctrine; consistent across both red teams |
| Returns concentrate with holders of data and authority | High | Price data versus holdings; actor evidence; accepted by sceptics and alarmists alike |
| Privacy technologies cannot reach inference from public data | High | Definitional, and holds in every case examined [[PET-35](#ref-PET-35)] |
| Uneven modal in 2030 | Medium–high | Holds in every model variant tested; institutions change slowly |
| Uneven modal in 2035 | Medium | Holds in every variant, by narrower margins |
| 2040 ordering of Uneven versus Dominance | Low | Evidence-only pool within 3 points; depends on inertia and prior parameters |
| LLM-inference harm in democracies at scale | Low–medium (forecast) | Strong mechanism; no documented in-the-wild case; partly censored evidence |
| Magnitudes (accuracy, cost ratios) | Medium | Several 2026 figures are snippet-verified preprints with small samples [[AGT-14](#ref-AGT-14); [AGT-16](#ref-AGT-16); [AGT-17](#ref-AGT-17)] |

Overall, confidence in the *direction* of the findings is high; in magnitudes that depend on LLM inference in the wild, low to medium; and in the 2040 ordering, low. The forecasts are structured judgement, not calibrated prediction. There is no backtest and no reference class: the dossiers record no established democracy moving into "ambient identification, rights without remedies" between 2010 and 2026. Long-range AI forecasts are unstable: an aggregate expert timeline moved 13 years between surveys a year apart, and METR's doubling estimate roughly halved within 20 months [[FOR-40](#ref-FOR-40)]. The leading indicators therefore matter more than the numbers. The first scheduled checkpoints are the expiry of the current Section 702 certifications on 17 March 2027 [[GAP-36](#ref-GAP-36)] and the application of EU high-risk AI obligations on 2 December 2027 [[REG-19](#ref-REG-19)].

## 12.11 The ultimate question

*Can humanity achieve unprecedented economic, intellectual and technological empowerment without sacrificing individual sovereignty?*

**Yes, technically. Not by default, and not everywhere.**

The empowerment is real and measured. Intelligence is the most evenly distributed resource AI has created: the cost of GPT-3.5-level inference fell more than 280-fold in under two years [[ECO-06](#ref-ECO-06)], and average prices paid fell about 84% in 2026 on one major platform [[ECO-13](#ref-ECO-13)]. Novice workers gain most [[SOV-22](#ref-SOV-22)]. The architecture for privacy-preserving intelligence already exists at low cost: on-device inference, attested stateless compute, end-to-end encryption and zero-knowledge credentials, with overheads in the single-digit to low-double-digit percentages on the layers that carry most traffic [[PET-06](#ref-PET-06); [PET-36](#ref-PET-36)]. Privacy and advanced intelligence are therefore not fundamentally in conflict. The conflict is between intelligence and business and state models built on data held in custody. That is a matter of governance and market structure, not of physics.

Sovereignty is positional, however. Cheap intelligence equips the individual while handing a far larger, already-collected stock of data to institutions with the authority to act on it. Preserving sovereignty therefore means governing the resources AI does not diffuse, which are data access, retention and coercive authority. It does not mean slowing AI.

The 2026 record shows how far that effort has to go. Data-protection laws are near-universal on paper [[FOR-38](#ref-FOR-38)], enforcement is flat [[SOV-14](#ref-SOV-14)], and constraint arrives after the fact [[GOV-24](#ref-GOV-24)].

The outcome is a choice, made jurisdiction by jurisdiction. Societies that treat inference as a regulated act, put warrants on the state as buyer, limit retention and make privacy-preserving computation the default will keep most of the empowerment and most of the sovereignty. Societies that do not will keep the empowerment and lose the sovereignty. Many people already live in such societies.


# Appendix A. Verification Statistics

Verification outcomes per workstream (after the targeted re-verification and remediation audit; later verdicts override earlier ones). No claim was refuted; refuted claims would have been excluded from the canonical dataset.

| Workstream | Claims | Verified | Corrected | Unverifiable | Remediated (not re-checked) |
|---|---:|---:|---:|---:|---:|
| Historical Surveillance Intelligence | 46 | 35 | 2 | 9 | 0 |
| Multimodal Artificial Intelligence | 42 | 27 | 6 | 9 | 0 |
| Autonomous AI Agents | 44 | 33 | 6 | 5 | 0 |
| Economics of Surveillance | 48 | 35 | 9 | 4 | 0 |
| Government and Institutional Power | 38 | 28 | 7 | 3 | 0 |
| Corporate Surveillance | 43 | 26 | 1 | 16 | 0 |
| Individual Information Sovereignty | 32 | 25 | 6 | 1 | 0 |
| Privacy-Preserving Technology | 48 | 18 | 0 | 6 | 24 |
| AI Governance and Regulation | 40 | 25 | 5 | 10 | 0 |
| Strategic Forecasting Inputs | 46 | 22 | 1 | 3 | 20 |
| Coverage Gaps: Australia, US State AI Law, FISA 702 Status, Enforcement | 57 | 37 | 6 | 14 | 0 |
| **Total** | **484** | **311** | **49** | **80** | **44** |

Distribution of evidence status labels across the ledger (after corrections):

| Evidence status | Claims |
|---|---:|
| confirmed_fact | 196 |
| corroborated | 121 |
| estimate | 75 |
| analytical_inference | 34 |
| disputed | 19 |
| experimental_demo | 14 |
| forecast | 8 |
| reported | 3 |
| partially corroborated | 2 |
| corroborated (event); value unverified | 1 |
| unresolved | 1 |
| reported_unverified | 1 |
| reported_single_source | 1 |
| corroborated (direction); value unverified | 1 |
| unverified | 1 |
| limitation | 1 |
| corroborated (EO identity); status unverified | 1 |
| single-source | 1 |
| derived | 1 |
| corroborated (wording unconfirmed) | 1 |
| experimental_demo (partially unverified) | 1 |


# Appendix B. Figures and Data Lineage

All quantitative charts are generated by `build/charts_evidence.py` (from `data/canonical/canonical_dataset.csv`) or `build/charts_synthesis.py` (from the synthesis and scenario JSON files, themselves built from the ledger). Vector (SVG) and 200-dpi PNG versions are in `charts/`. Figures 3 and 14 are conceptual diagrams carrying no data.

| File | Data lineage |
|---|---|
| `fig01_surveillance_timeline` (.png/.svg) | canonical: key_events_timeline |
| `fig02_institutional_scale` (.png/.svg) | canonical: section_702, aigs, us_internet_ad_revenue, data_brokers |
| `fig03_collection_to_interpretation` (.png/.svg) | conceptual diagram |
| `fig04_cost_decline` (.png/.svg) | canonical: llm_price, speech_to_text, bankston_soltani |
| `fig05_human_vs_ai_cost` (.png/.svg) | canonical: human_vs_ai_cost_worked_estimate (estimates) |
| `fig06_capability_evidence` (.png/.svg) | canonical: lrs3, nist_face, metr_time_horizon, attribute_inference |
| `fig07_demo_vs_measured` (.png/.svg) | canonical: privacy_inference_task_accuracy_comparison |
| `fig08_retroactive_vulnerability` (.png/.svg) | synthesis: retroactive scores |
| `fig09_economics_framework` (.png/.svg) | synthesis: economics framework |
| `fig10_four_dimensions` (.png/.svg) | synthesis: four_dimensions |
| `fig11_actor_power_asymmetry` (.png/.svg) | synthesis: actor_power |
| `fig12_empowerment_vs_control` (.png/.svg) | synthesis: actor_power |
| `fig13_pet_maturity_matrix` (.png/.svg) | canonical: pet_maturity_matrix |
| `fig14_architectures` (.png/.svg) | conceptual diagram |
| `fig15_governance_comparison` (.png/.svg) | synthesis: governance scores |
| `fig16_governance_response` (.png/.svg) | canonical: pew, gdpr_fines, data_protection_laws, us_states |
| `fig17_scenarios` (.png/.svg) | scenarios/scenarios.json |


# Appendix C. Claim Reference (cited claims)

Each entry gives the claim as it stands after verification and correction, its evidence status, the verification outcome (verified / corrected / unverifiable / remediated) and its primary source. The full ledger of all 484 claims, including original wording and verifier notes, is `ledger/claim_verification_ledger.csv`.

<span id="ref-AGT-01"></span>**AGT-01** — Staab et al. tested 9 LLMs on inferring 8 personal attributes (e.g., location, income, sex) from real Reddit profiles; the best model achieved up to 85% top-1 and 95% top-3 accuracy. *Status:* confirmed_fact; *verification:* verified. Source: [Beyond Memorization: Violating Privacy Via Inference with Large Language Models (ICLR 2024)](https://arxiv.org/abs/2310.07298)

<span id="ref-AGT-03"></span>**AGT-03** — Staab et al. found that text anonymisation (state-of-the-art PII scrubbing) and model alignment were ineffective at preventing LLM attribute inference; location and age remained inferable after anonymisation. *Status:* confirmed_fact; *verification:* verified. Source: [Beyond Memorization (ICLR 2024)](https://arxiv.org/abs/2310.07298)

<span id="ref-AGT-05"></span>**AGT-05** — Adversarial LLM anonymisation (an inferring LLM guides an anonymising LLM) outperformed commercial anonymisers in both privacy and utility; a human study (n=50) preferred LLM-anonymised text. *Status:* confirmed_fact; *verification:* verified. Source: [Language Models are Advanced Anonymizers (ICLR 2025)](https://arxiv.org/abs/2402.13846v2)

<span id="ref-AGT-06"></span>**AGT-06** — AutoProfiler (four LLM agents: Strategist, Retriever, Extractor, Summarizer) profiles a pseudonymous user in ~30 seconds at ~$0.59 with GPT-4 versus ~1 hour and $30 for a human labeller (~120x faster, ~50x cheaper); inferred attributes include health conditions and relationships. *Status:* confirmed_fact; *verification:* unverifiable. Source: [Automated Profile Inference with Language Model Agents (ACL Findings 2026)](https://arxiv.org/pdf/2505.12402)

<span id="ref-AGT-07"></span>**AGT-07** — Lermen et al. (arXiv 2602.16800; USENIX Security '26) report headline recall that differs by paper version. v1 (Feb 2026) gives 'up to 55% recall at 90% precision'; a later version gives 'up to 68% recall at 90% precision', versus near 0% for the best non-LLM method. A later version's abstract reports recall at 99% precision rising from 0.1% (classical) to 45.1% when linking Hacker News to LinkedIn. *Status:* corroborated; *verification:* corrected. Source: [LLM-Assisted Deanonymization: AI as a Mass-Scale Privacy Attack Tool (CSA research note summarising Lermen et al.)](https://labs.cloudsecurityalliance.org/research/csa-research-note-llm-deanonymization-privacy-20260307-csa-s/)

<span id="ref-AGT-08"></span>**AGT-08** — A secondary summary of Lermen et al. (2026) reports that, in the agentic Hacker News-to-LinkedIn setting, the agent correctly identified 226 of 338 targets (~67% recall) at ~90% precision, with 25 wrong answers and ~86 abstentions (counts as reported sum to 337). *Status:* corroborated; *verification:* corrected. Source: [LLMs re-identify HN users at 67% recall and 90% precision (AGI Hunt summary of arXiv 2602.16800)](https://agihunt.info/en/papers/2602.16800)

<span id="ref-AGT-09"></span>**AGT-09** — In Lermen et al., the best non-LLM deanonymisation method achieved near 0% recall, while increasing LLM reasoning effort raised recall from 26.3% to 54.2% at 90% precision on Hacker News matching. *Status:* corroborated; *verification:* unverifiable. Source: [Large-scale online deanonymization with LLMs (Tramer publication page / summaries)](https://www.floriantramer.com/publications/deanon26/)

<span id="ref-AGT-10"></span>**AGT-10** — Lermen et al. report that running their deanonymisation agent cost between $1 and $4 per profile. *Status:* corroborated; *verification:* verified. Source: [Large-scale online deanonymization with LLMs (USENIX Security 2026)](https://www.usenix.org/system/files/usenixsecurity26-lermen.pdf)

<span id="ref-AGT-11"></span>**AGT-11** — Li (2026) used widely available LLMs with web search to link 6 of 24 flagged Anthropic Interviewer scientist transcripts (25%) to specific publications, at under $0.50 and ~4 minutes per attempt; safeguards were bypassed by decomposing the task into benign steps. *Status:* confirmed_fact; *verification:* verified. Source: [Agentic LLMs as Powerful Deanonymizers: Re-identification of Participants in the Anthropic Interviewer Dataset](https://arxiv.org/html/2601.05918v1)

<span id="ref-AGT-13"></span>**AGT-13** — Ko et al. found LLM agents reconstructed 792 of 1,000 identities (79.2%) in the sparsest Netflix Prize linkage regime versus 560 (56.0%) for a classical matching baseline. *Status:* confirmed_fact; *verification:* verified. Source: [From Weak Cues to Real Identities: Evaluating Inference-Driven De-Anonymization in LLM Agents (ICML 2026)](https://arxiv.org/abs/2603.18382)

<span id="ref-AGT-14"></span>**AGT-14** — On Ko et al.'s InferLink benchmark, agents sometimes identified the correct individual even when no re-identification was requested (e.g. 16/20 cases for 'Claude 4.5', exact variant unspecified), and success rose further with explicit re-identification prompts. *Status:* corroborated; *verification:* corrected. Source: [From Weak Cues to Real Identities (ICML 2026)](https://arxiv.org/abs/2603.18382)

<span id="ref-AGT-15"></span>**AGT-15** — In a small hand-picked sample of 50 privacy-sensitive US home images (preprint 'Doxing via the Lens', April 2025), OpenAI o3 geolocated 60% to street level (within 1 mile); the authors report up to 21x lower average error distance than non-expert humans. *Status:* experimental_demo; *verification:* corrected. Source: [Doxing via the Lens: Revealing Privacy Leakage in Image Geolocation for Agentic Multi-Modal Large Reasoning Model](https://arxiv.org/abs/2504.19373v2)

<span id="ref-AGT-16"></span>**AGT-16** — An AI agent using only public web sources matched the final score of three professional private investigators on 88 questions about 7 consenting volunteers for ~$16 versus ~$284 per case, a 17.9x cost ratio (95% CI 13.6-24.5). *Status:* corroborated; *verification:* verified. Source: [AI Agents Enable Mass Profiling (METR, Cedar Research, ETH Zurich; preprint)](https://arxiv.org/html/2612.02638v1)

<span id="ref-AGT-17"></span>**AGT-17** — Agent-written dossiers on ~140 volunteers averaged ~12,800 words and 12 photos at ~$100 each; reviewers (89 completed) rated accuracy 8.2/10, three-quarters called them highly accurate and 80% found at least one surprising or shocking disclosure; volunteers estimated a median 30 hours of manual work. *Status:* corroborated; *verification:* verified. Source: [AI enables mass surveillance and profiling of the public, study warns (Al Jazeera) / AI Agents Enable Mass Profiling](https://www.aljazeera.com/economy/2026/12/4/ai-enables-mass-surveillance-and-profiling-of-the-public-study-warns)

<span id="ref-AGT-18"></span>**AGT-18** — In 2024 Harvard students AnhPhu Nguyen and Caine Ardayfio ('I-XRAY') streamed Meta Ray-Ban video to Instagram, detected faces, used PimEyes face search and an LLM plus people-search sites to obtain names, addresses and phone numbers of strangers in near real time; no accuracy metrics were published. *Status:* experimental_demo; *verification:* verified. Source: [Students used Meta's smart glasses to automatically dox strangers via Instagram streams (Engadget)](https://www.engadget.com/wearables/students-used-metas-smart-glasses-to-automatically-dox-strangers-via-instagram-streams-170228496.html)

<span id="ref-AGT-19"></span>**AGT-19** — The New York Times reported in February 2026 that Meta was considering a facial-recognition 'Name Tag' feature for its smart glasses, possibly as soon as 2026; it was reportedly not approved for launch and not universal recognition. *Status:* confirmed_fact; *verification:* verified. Source: [Meta plans to add facial recognition to its smart glasses, report claims (TechCrunch)](https://techcrunch.com/2026/02/13/meta-plans-to-add-facial-recognition-to-its-smart-glasses-report-claims/)

<span id="ref-AGT-20"></span>**AGT-20** — Advertised LLM context windows grew from 2,048 tokens (GPT-3, 2020) to 1,000,000 (Gemini 1.5 Pro, Feb 2024) and 2,000,000 tokens (Gemini 1.5 Pro made available to all developers 27 June 2024). *Status:* corroborated; *verification:* verified. Source: [Gemini 1.5 Pro 2M context window ... available today (Google Developers Blog)](https://developers.googleblog.com/en/new-features-for-the-gemini-api-and-google-ai-studio/)

<span id="ref-AGT-21"></span>**AGT-21** — Meta claimed a 10M-token context window for Llama 4 Scout (April 2025); GPT-4.1 (April 2025) and Claude Sonnet 4 (2025) offered ~1M tokens. *Status:* confirmed_fact; *verification:* verified. Source: [The Llama 4 herd (Meta AI)](https://ai.meta.com/blog/llama-4-multimodal-intelligence/)

<span id="ref-AGT-22"></span>**AGT-22** — Usable context is below advertised: Chroma's 'context rot' study (July 2025) found performance of 18 LLMs degrades as input length grows even on simple tasks, and providers served Llama 4 Scout at only 128k-328k tokens at launch. *Status:* corroborated; *verification:* verified. Source: [Context Rot (Chroma Research)](https://research.trychroma.com/context-rot)

<span id="ref-AGT-23"></span>**AGT-23** — Computer-use agent scores on OSWorld rose from 14.9% (Claude 3.5 Sonnet, Oct 2024, screenshot-only) to 61.4% (Claude Sonnet 4.5, Sep 2025, OSWorld-Verified), against a 72.36% human baseline; a vendor reported 83.6% in May 2026. *Status:* corroborated; *verification:* verified. Source: [Introducing Claude Sonnet 4.5 (Anthropic)](https://www.anthropic.com/news/claude-sonnet-4-5)

<span id="ref-AGT-24"></span>**AGT-24** — METR's 2025 study found the length of tasks (measured by human expert time) that frontier AI agents complete with 50% reliability doubled roughly every 7 months. *Status:* confirmed_fact; *verification:* verified. Source: [Measuring AI Ability to Complete Long Software Tasks (METR)](https://metr.org/blog/2025-03-19-measuring-ai-ability-to-complete-long-tasks/)

<span id="ref-AGT-25"></span>**AGT-25** — METR's Q4 2026 update estimates time horizons double every ~3.61 months (95% CI 2.08-4.94), with frontier 50% horizons up to ~27 hours on the verifiable TH2 subset and ~40 hours in a pooled check (CI 13-2,645 h). *Status:* estimate; *verification:* verified. Source: [AI R&D-relevant model capabilities are improving rapidly and are getting harder to measure (METR Q4 2026)](https://metr.org/blog/2026-11-20-q4-2026-capability-update/)

<span id="ref-AGT-27"></span>**AGT-27** — Anthropic reports agents use ~4x and multi-agent systems ~15x the tokens of chat; its multi-agent research system (Opus 4 lead, Sonnet 4 subagents) outperformed single-agent Opus 4 by 90.2% on an internal research eval. *Status:* confirmed_fact; *verification:* verified. Source: [How we built our multi-agent research system (Anthropic)](https://www.anthropic.com/engineering/multi-agent-research-system)

<span id="ref-AGT-28"></span>**AGT-28** — OpenAI (Feb 2025, 'Peer Review') banned likely China-origin accounts that drafted sales materials and debugged code for a social-media monitoring tool ('Qianyue Overseas Public Opinion AI Assistant') reportedly feeding protest reports to Chinese security services; OpenAI saw no evidence the tool ran on its models. *Status:* confirmed_fact; *verification:* verified. Source: [Disrupting malicious uses of our models: an update, February 2025 (OpenAI)](https://cdn.openai.com/threat-intelligence-reports/disrupting-malicious-uses-of-our-models-february-2025-update.pdf)

<span id="ref-AGT-29"></span>**AGT-29** — OpenAI (Oct 2025) banned accounts linked to PRC government entities that asked for proposals for large-scale social-media monitoring systems and profiling tasks; it reported disrupting 40+ networks since February 2024 and could not verify deployment of such tools. *Status:* corroborated; *verification:* verified. Source: [Foreign adversaries are using multiple AI tools to power hacks: OpenAI (Axios)](https://www.axios.com/2025/10/07/openai-threat-report-china-russia-ai-models)

<span id="ref-AGT-30"></span>**AGT-30** — Anthropic attributed a mid-September 2025 espionage campaign against ~30 organisations to Chinese state-sponsored GTG-1002, stating that Claude Code performed roughly 80-90% of tactical operations with humans at a few decision points, and that only a small number of intrusions succeeded; Anthropic noted Claude frequently overstated findings and occasionally fabricated data; outside researchers questioned the… *Status:* disputed; *verification:* corrected. Source: [Disrupting the first reported AI-orchestrated cyber espionage campaign (Anthropic)](https://assets.anthropic.com/m/ec212e6566a0d47/original/Disrupting-the-first-reported-AI-orchestrated-cyber-espionage-campaign.pdf)

<span id="ref-AGT-31"></span>**AGT-31** — Anthropic's threat report 'Detecting and countering misuse of AI: September 2026' (published 10 Sept 2026) describes case GTG-14021: a cluster of accounts aligned with a PRC municipal security service used Claude for 'stability maintenance' surveillance and transnational repression, including daily 'situational awareness' briefings. In one episode, re-prompting produced suppression guidance naming 10 private PRC… *Status:* confirmed_fact; *verification:* corrected. Source: [Countering misuse of AI: September 2026 (Anthropic)](https://www.anthropic.com/threat-intelligence-report-september-2026)

<span id="ref-AGT-32"></span>**AGT-32** — Google GTIG (Jan 2025) found government-backed actors (notably China, Iran, North Korea, Russia) used Gemini for researching targets and vulnerabilities and post-compromise tasks, gaining speed and volume but no novel capabilities. *Status:* confirmed_fact; *verification:* verified. Source: [Adversarial Misuse of Generative AI (Google Threat Intelligence Group)](https://cloud.google.com/blog/topics/threat-intelligence/adversarial-misuse-generative-ai)

<span id="ref-AGT-33"></span>**AGT-33** — OpenAI's o3/o4-mini system card reports PersonQA (questions about people) hallucination rates of 33% for o3 and 48% for o4-mini versus 16% for o1. *Status:* confirmed_fact; *verification:* verified. Source: [OpenAI o3 and o4-mini System Card](https://cdn.openai.com/pdf/2221c875-02dc-4789-800b-e7758f3722c1/o3-and-o4-mini-system-card.pdf)

<span id="ref-AGT-35"></span>**AGT-35** — tau-bench found GPT-4o succeeds ~61% on single retail tasks (pass^1) but below ~25% when required to succeed on all of 8 repeated trials (pass^8), showing agent inconsistency. *Status:* confirmed_fact; *verification:* verified. Source: [tau-bench: A Benchmark for Tool-Agent-User Interaction in Real-World Domains (ICLR 2025)](https://arxiv.org/abs/2406.12045)

<span id="ref-AGT-36"></span>**AGT-36** — NIST CAISI found new red-team attacks raised AI-agent hijacking success from 11% to 81% on AgentDojo-based scenarios (Jan 2025); a 2026 CAISI/Gray Swan/UK AISI competition collected 250,000+ attacks and succeeded at least once against every target model. *Status:* confirmed_fact; *verification:* verified. Source: [Strengthening AI agent hijacking evaluations (NIST CAISI)](https://www.nist.gov/node/1872381)

<span id="ref-AGT-37"></span>**AGT-37** — Error compounding: an investigation chain of independent steps each 99% reliable is fully correct only ~37% of the time over 100 steps (0.99^100); at 95% per step a 20-step chain is fully correct ~36% of the time. Verification and abstention stages partly offset this. *Status:* analytical_inference; *verification:* verified. Source: [Analytical calculation (standard probability); empirical analogue in tau-bench](https://arxiv.org/abs/2406.12045)

<span id="ref-AGT-38"></span>**AGT-38** — Base-rate problem: screening 10 million accounts for a trait with 1% prevalence using a classifier with 95% sensitivity and 1% false-positive rate yields ~95,000 true and ~99,000 false flags (PPV ~49%); at 0.1% prevalence PPV falls to ~8.7%. *Status:* analytical_inference; *verification:* verified. Source: [An Explainer on the Base Rate Fallacy and PNR (epicenter.works) - method; calculation by author](https://epicenter.works/en/content/an-explainer-on-the-base-rate-fallacy-and-pnr)

<span id="ref-AGT-39"></span>**AGT-39** — Because published deanonymisation precision is measured on pools where every target has a true match, open-world realised precision would likely be lower, and errors would fall disproportionately on people with sparse or atypical footprints; in authoritarian deployments unreliability redistributes rather than reduces harm. *Status:* analytical_inference; *verification:* verified. Source: [Analytical inference drawing on Lermen et al. methodology and base-rate literature](https://www.usenix.org/system/files/usenixsecurity26-lermen.pdf)

<span id="ref-AGT-40"></span>**AGT-40** — A systematic evaluation of 8 browser agents (incl. ChatGPT Agent, Project Mariner, Comet, Claude for Chrome) found 30 privacy vulnerabilities, from disabled browser privacy features to autocompleting sensitive data; 7 of 8 use off-device models receiving page state. *Status:* corroborated; *verification:* unverifiable. Source: [Privacy Practices of Browser Agents (Ukani, Haddadi, Shamsabadi, Snyder)](https://arxiv.org/abs/2512.07725v1)

<span id="ref-AGT-41"></span>**AGT-41** — On 10 April 2025 OpenAI extended ChatGPT memory to 'reference chat history' (insights from all past chats) for paid tiers; it was initially not available in the UK, Switzerland and some European countries. *Status:* confirmed_fact; *verification:* verified. Source: [OpenAI updates ChatGPT to reference your other chats (TechCrunch)](https://techcrunch.com/2025/04/10/openai-updates-chatgpt-to-reference-your-other-chats/)

<span id="ref-AGT-43"></span>**AGT-43** — METR notes that naive extrapolation of its trend implies frontier models reach a 50% time horizon equal to its suite's longest threshold (200 hours) around July 2027. *Status:* forecast; *verification:* verified. Source: [METR Q4 2026 capability update](https://metr.org/blog/2026-11-20-q4-2026-capability-update/)

<span id="ref-COR-01"></span>**COR-01** — The CFPB formally withdrew its December 2024 proposed FCRA (Regulation V) rule that would have treated many data brokers as consumer reporting agencies; the withdrawal notice was published in the Federal Register on 15 May 2025. *Status:* confirmed_fact; *verification:* verified. Source: [Federal Register Vol. 90 No. 93 (15 May 2025), CFPB withdrawal notice](https://www.govinfo.gov/content/pkg/FR-2025-05-15/html/2025-08644.htm)

<span id="ref-COR-04"></span>**COR-04** — An April 2025 PRC/EFF compilation of the four US state data broker registries (CA, VT, TX, OR) found about 750 unique data broker entities. *Status:* estimate; *verification:* unverifiable. Source: [Many data brokers aren't registering across state lines, privacy groups say (CyberScoop)](https://cyberscoop.com/many-data-brokers-arent-registering-across-state-lines-privacy-groups-say/)

<span id="ref-COR-11"></span>**COR-11** — California's Data Broker Registry reached 581 registered data brokers in June 2026, the highest number since the registry was established in 2020. *Status:* confirmed_fact; *verification:* verified. Source: [Privacy Momentum Builds: 300,000+ Californians Sign Up for DROP as Registered Data Brokers Hit a Record High (CalPrivacy)](https://privacy.ca.gov/2026/06/privacy-momentum-builds-300000-californians-sign-up-for-drop-as-registered-data-brokers-hit-a-record-high/)

<span id="ref-COR-13"></span>**COR-13** — A third-party analysis of California's July 2026 registry file reported that 32 of 603 registered data brokers disclosed selling data to an AI developer. *Status:* estimate; *verification:* unverifiable. Source: [32 of 603 Registered Data Brokers Told California They Sold Your Data to an AI Developer (Talika)](https://talika.ai/signal/which-data-brokers-sell-to-ai-2026)

<span id="ref-COR-14"></span>**COR-14** — California's Delete Request and Opt-out Platform (DROP), created by the Delete Act (SB 362, 2023), opened for consumer submissions on 1 January 2026, allowing a single deletion request to all registered brokers. *Status:* confirmed_fact; *verification:* verified. Source: [Delete Request and Opt-Out Platform (DROP) (CPPA)](https://cppa.ca.gov/data_brokers)

<span id="ref-COR-15"></span>**COR-15** — From 1 August 2026, registered data brokers must access DROP and process consumer deletion requests at least every 45 days. *Status:* confirmed_fact; *verification:* verified. Source: [Delete Request and Opt-Out Platform (DROP) (CPPA)](https://cppa.ca.gov/data_brokers)

<span id="ref-COR-16"></span>**COR-16** — Brokers failing to comply with DROP deletion requests face a $200 penalty for each deletion request for each day of non-compliance. *Status:* confirmed_fact; *verification:* verified. Source: [California DROP: Delete Your Data From All Brokers (Clym)](https://www.clym.io/blog/california-drop-platform-delete-your-data-from-data-brokers)

<span id="ref-COR-20"></span>**COR-20** — Over 550,000 Californians had signed up for DROP as of the beginning of October 2026. *Status:* confirmed_fact; *verification:* verified. Source: [DROP FAQ: 10 Common Questions about DROP (CalPrivacy)](https://privacy.ca.gov/2026/10/drop-faq-blog/)

<span id="ref-COR-21"></span>**COR-21** — CalPrivacy reports that in the first three months of processing, 99% of DROP consumers had information deleted by at least one data broker and 70% had deletions from 100 or more brokers (agency self-reported, unaudited). *Status:* confirmed_fact; *verification:* verified. Source: [DROP FAQ: 10 Common Questions about DROP (CalPrivacy)](https://privacy.ca.gov/2026/10/drop-faq-blog/)

<span id="ref-COR-23"></span>**COR-23** — As of the August 2026 release, roughly 25% of brokers had reported processing DROP requests, while 99.9% of consumers had at least one broker deletion. *Status:* estimate; *verification:* unverifiable. Source: [Half a Million Californians Have Signed up for DROP ... (CalPrivacy)](https://privacy.ca.gov/2026/08/half-a-million-californians-have-signed-up-for-drop-to-delete-their-personal-information-from-data-brokers/)

<span id="ref-COR-25"></span>**COR-25** — ICCL estimated (May 2022) that a US person's online activity and location are exposed via real-time bidding 747 times per day on average, versus 376 times per day in Europe. *Status:* estimate; *verification:* verified. Source: [RTB online ad auctions (ICCL)](https://www.iccl.ie/RTB)

<span id="ref-COR-26"></span>**COR-26** — ICCL estimated total RTB broadcasts of roughly 294 billion per day in the US and 197 billion per day in Europe (2022). *Status:* estimate; *verification:* verified. Source: [Your data's auctioned off up to 987 times a day, NGO reports (The Register)](https://www.theregister.com/2022/05/18/advertisers_broadcast_pii_more_than/)

<span id="ref-COR-28"></span>**COR-28** — US internet advertising revenue reached $294.6 billion in 2025, up 13.9% year over year (IAB/PwC, April 2026). *Status:* confirmed_fact; *verification:* unverifiable. Source: [Digital Ad Revenue Climbs to Nearly $300B as IAB Celebrates 30 Year Anniversary (IAB)](https://www.iab.com/news/digital-ad-revenue-climbs-to-nearly-300b-as-iab-celebrates-30-year-anniversary/)

<span id="ref-COR-29"></span>**COR-29** — US programmatic advertising revenue grew 20.5% ($27.6bn) to $162.4 billion in 2025. *Status:* confirmed_fact; *verification:* unverifiable. Source: [IAB: Ad Revenue Reached $294.6B In 2025 (MediaPost)](https://www.mediapost.com/publications/article/414357/iab-ad-revenue-reaches-2946b-in-2025.html)

<span id="ref-COR-31"></span>**COR-31** — US internet advertising revenue was $258.6 billion in 2024, up 14.9% year over year. *Status:* confirmed_fact; *verification:* verified. Source: [Digital Ad Revenue Surges 15% YoY in 2024, Climbing to $259B (IAB)](https://www.iab.com/news/digital-ad-revenue-2024/)

<span id="ref-COR-32"></span>**COR-32** — US internet advertising revenue was $124.6 billion in 2019, implying a ~2.4x increase to 2025. *Status:* confirmed_fact; *verification:* verified. Source: [IAB Internet Advertising Revenue Report Full Year 2021](https://iab.com/wp-content/uploads/2022/04/IAB_Internet_Advertising_Revenue_Report_Full_Year_2021.pdf)

<span id="ref-COR-33"></span>**COR-33** — On 4 May 2026 the FTC announced a proposed settlement barring Kochava and subsidiary Collective Data Solutions from selling or sharing precise location data without consumer consent and requiring a supplier assessment program; court approval was not confirmed. *Status:* confirmed_fact; *verification:* unverifiable. Source: [FTC to ban Kochava subsidiary from selling sensitive location data (FTC)](https://www.ftc.gov/news-events/news/press-releases/2026/05/ftc-ban-kochava-subsidiary-selling-sensitive-location-data-settle-charges-they-sold-location-data)

<span id="ref-COR-35"></span>**COR-35** — The Kochava settlement terms largely track the FTC's 2024 location-data settlements with X-Mode, InMarket, Gravy Analytics and Mobilewalla (consent requirements, sensitive-location restrictions, supplier assessment), with a longer term. *Status:* corroborated; *verification:* verified. Source: [FTC remains on the location data beat (Proskauer)](https://www.proskauer.com/blog/ftc-remains-on-the-location-data-beat-agency-settles-long-running-kochava-enforcement-even-as-state-regulation-has-already-changed-the-landscape)

<span id="ref-COR-36"></span>**COR-36** — The FTC finalised its order against GM and OnStar on 14 January 2026 (2-0 vote): a five-year ban on sharing drivers' precise geolocation and driving behaviour data with consumer reporting agencies within a 20-year consent order, plus affirmative express consent requirements. *Status:* confirmed_fact; *verification:* verified. Source: [FTC finalizes order settling allegations GM and OnStar collected and sold geolocation data (FTC)](https://ftc.gov/news-events/news/press-releases/2026/01/ftc-finalizes-order-settling-allegations-gm-onstar-collected-sold-geolocation-data-without-consumers)

<span id="ref-COR-37"></span>**COR-37** — GM and OnStar sold drivers' geolocation and driving-behaviour data to data brokers including LexisNexis and Verisk; GM says it ended those arrangements and the Smart Driver program in spring 2024. *Status:* corroborated; *verification:* verified. Source: [The FTC's data-sharing order against GM is finally settled (TechCrunch)](https://techcrunch.com/2026/01/14/the-ftcs-data-sharing-order-against-gm-is-finally-settled/)

<span id="ref-COR-39"></span>**COR-39** — Texas sued Allstate and Arity in January 2025 alleging collection and sale of data on over 45 million Americans via an embedded SDK; on 10 April 2025 a Montgomery County court found both not subject to suit in Texas. *Status:* confirmed_fact; *verification:* verified. Source: [Allstate Ends Texas Data Collection Claims in Latest Paxton Blow (Bloomberg Law)](https://news.bloomberglaw.com/ip-law/allstate-ends-texas-data-collection-claims-in-latest-paxton-blow)

<span id="ref-COR-41"></span>**COR-41** — Analytical inference: in connected-car cases, telematics (location, speed, braking, time of driving) are directly observed, while the insurer-facing 'driving score' is a probabilistic inference; current remedies restrict disclosure of the observed inputs rather than the scoring models. *Status:* analytical_inference; *verification:* verified. Source: [FTC finalizes order ... GM and OnStar (FTC)](https://ftc.gov/news-events/news/press-releases/2026/01/ftc-finalizes-order-settling-allegations-gm-onstar-collected-sold-geolocation-data-without-consumers)

<span id="ref-COR-42"></span>**COR-42** — Analytical inference: RTB bid requests broadcast directly observed signals (URL/app, device IDs, location, time) alongside inferred audience segments; as AI lowers the cost of inference, deletion regimes targeting stored records (e.g., DROP) leave inference capacity from fresh observation intact. *Status:* analytical_inference; *verification:* verified. Source: [RTB online ad auctions (ICCL)](https://www.iccl.ie/RTB)

<span id="ref-COR-43"></span>**COR-43** — Analytical inference: following the CFPB withdrawal, US corporate-surveillance governance has shifted to state agencies (CalPrivacy, Texas AG) and firm-specific FTC orders, making protection geographically uneven. *Status:* analytical_inference; *verification:* verified. Source: [Federal Register Vol. 90 No. 93 (15 May 2025)](https://www.govinfo.gov/content/pkg/FR-2025-05-15/html/2025-08644.htm)

<span id="ref-ECO-01"></span>**ECO-01** — Epoch AI (March 2025) found that the price to reach a fixed LLM performance level fell between 9x and 900x per year, depending on the benchmark milestone chosen. *Status:* estimate; *verification:* verified. Source: [LLM inference price trends](https://epoch.ai/data-insights/llm-inference-price-trends)

<span id="ref-ECO-02"></span>**ECO-02** — Epoch AI estimated that the price to achieve GPT-4's performance on PhD-level science questions (GPQA) fell about 40x per year. *Status:* estimate; *verification:* verified. Source: [LLM inference price trends](https://epoch.ai/data-insights/llm-inference-price-trends)

<span id="ref-ECO-03"></span>**ECO-03** — Epoch AI's September 2026 'The plunging price of thought' (Emberson & Roodman) estimates the cost of a fixed level of AI performance fell about 47% per quarter since 2023, roughly 13x per year, averaged over five benchmarks. *Status:* estimate; *verification:* verified. Source: [The plunging price of thought](https://epoch.ai/publications/the-plunging-price-of-thought)

<span id="ref-ECO-04"></span>**ECO-04** — Per Epoch's 2026 analysis, the decline is fastest for newly state-of-the-art capability (about 66% per quarter, ~75x/yr) and slows to about 32% per quarter (~4.7x/yr) two years after that capability debuts. *Status:* estimate; *verification:* verified. Source: [The plunging price of thought](https://epoch.ai/publications/the-plunging-price-of-thought)

<span id="ref-ECO-05"></span>**ECO-05** — a16z ('LLMflation', Nov 2024) estimates cost at equivalent performance falls ~10x per year: the cheapest model scoring MMLU 42 cost $60 per million tokens (GPT-3, Nov 2021) vs $0.06 (Llama 3.2 3B on Together.ai, 2024), a ~1,000x drop in three years. *Status:* estimate; *verification:* verified. Source: [Welcome to LLMflation - LLM inference cost is going down fast](https://a16z.com/llmflation-llm-inference-cost/)

<span id="ref-ECO-06"></span>**ECO-06** — Stanford AI Index 2025: the inference cost of a system performing at GPT-3.5 level (64.8% MMLU) fell from $20 per million tokens (Nov 2022) to $0.07 (Oct 2024, Gemini-1.5-Flash-8B), a more-than-280-fold drop. *Status:* corroborated; *verification:* verified. Source: [AI Index 2025: State of AI in 10 Charts](https://hai.stanford.edu/news/ai-index-2025-state-of-ai-in-10-charts)

<span id="ref-ECO-08"></span>**ECO-08** — MIT FutureTech ('The Price of Progress', arXiv 2511.23455) estimates pure algorithmic efficiency gains in inference at roughly 3x per year once hardware price declines and open-model competition are removed, and notes the cost of running frontier-level models has nonetheless risen roughly exponentially. *Status:* estimate; *verification:* verified. Source: [The Price of Progress: Algorithmic Efficiency and the Falling Cost of AI Inference](https://arxiv.org/abs/2511.23455)

<span id="ref-ECO-11"></span>**ECO-11** — GPT-5 (August 2025) launched at $1.25 per million input tokens and $10 per million output tokens; gpt-5-nano at $0.05 input / $0.40 output per million. *Status:* confirmed_fact; *verification:* verified. Source: [OpenAI priced GPT-5 so low, it may spark a price war](https://techcrunch.com/2025/08/08/openai-priced-gpt-5-so-low-it-may-spark-a-price-war)

<span id="ref-ECO-12"></span>**ECO-12** — Gemini 2.5 Flash (GA, mid-2025) is priced at $0.30 per million input tokens for text/image/video, $1.00 per million for audio input, and $2.50 per million output; Gemini 2.5 Flash-Lite at $0.10 input / $0.40 output. *Status:* confirmed_fact; *verification:* verified. Source: [Gemini 2.5 Pro and Flash are generally available (SD Times)](https://sdtimes.com/ai/gemini-2-5-pro-and-flash-are-generally-available-and-gemini-2-5-flash-lite-preview-is-announced/)

<span id="ref-ECO-13"></span>**ECO-13** — OpenRouter's 'State of AI, 2026' reports 3.13 quadrillion tokens processed Dec 2025-Nov 2026 (~25x the prior year), while the average price paid per million tokens fell ~84%, from $0.88 (first full week of Jan 2026) to $0.14 (week of 23 Nov 2026). The fall is driven largely by a shift to open-weight models and caching. *Status:* estimate; *verification:* corrected. Source: [State of AI, 2026 (OpenRouter)](https://openrouter.ai/state-of-ai)

<span id="ref-ECO-14"></span>**ECO-14** — Citadel Securities and Ramp data (reported Dec 2026) show token consumption up 89% since late July 2026 while total token spending stayed flat, as the average price paid per token fell 47%. *Status:* estimate; *verification:* verified. Source: [AI's Jevons paradox may be losing steam (TechCrunch)](https://techcrunch.com/2026/12/09/ais-jevons-paradox-may-be-losing-steam/)

<span id="ref-ECO-15"></span>**ECO-15** — OpenAI's whisper-1 speech-to-text API is priced at $0.006 per audio minute ($0.36 per audio hour). *Status:* confirmed_fact; *verification:* verified. Source: [whisper-1 model page](https://developers.openai.com/api/docs/models/whisper-1)

<span id="ref-ECO-16"></span>**ECO-16** — OpenAI's gpt-4o-mini-transcribe (March 2025) is priced per token ($3/M audio-input tokens), which OpenAI itself estimates at ~$0.003 per audio minute (~$0.18/hour). *Status:* confirmed_fact; *verification:* corrected. Source: [Whisper API pricing (Cekura)](https://www.cekura.ai/blogs/whisper-api-pricing)

<span id="ref-ECO-18"></span>**ECO-18** — Google Cloud Speech-to-Text (2018 relaunch) charged $0.006 per 15 seconds ($0.024/min, $1.44/hour) for the standard model; the current v2 standard tier lists $0.016/min ($0.96/hour) for 0-500,000 minutes per month. *Status:* confirmed_fact; *verification:* verified. Source: [Toward better phone call and video transcription with new Cloud Speech-to-Text (Google Cloud blog)](https://cloud.google.com/blog/products/gcp/toward-better-phone-call-and-video-transcription-with-new-cloud-speech-to-text)

<span id="ref-ECO-19"></span>**ECO-19** — Rev lists human transcription at $1.99 per audio minute ($119.40 per hour) with 99% accuracy guarantee; older Rev material quoted $1.25-$1.50/min. *Status:* confirmed_fact; *verification:* verified. Source: [Rev human transcription services](https://rev.com/services/audio-transcription)

<span id="ref-ECO-20"></span>**ECO-20** — A professional transcriptionist takes about 2-3 hours to transcribe one hour of audio (Rev); vendor rules of thumb cite ~4:1 on average and 6:1 or more for poor audio or multiple speakers. *Status:* corroborated; *verification:* verified. Source: [How long does it take to transcribe one hour of audio or video? (Rev)](https://www.rev.com/blog/resources/how-long-does-it-take-to-transcribe-audio-video)

<span id="ref-ECO-21"></span>**ECO-21** — BLS: median pay for court reporters and simultaneous captioners was $32.36 per hour ($67,310/yr) in 2024. *Status:* confirmed_fact; *verification:* verified. Source: [Occupational Outlook Handbook: Court Reporters and Simultaneous Captioners](https://www.bls.gov/ooh/legal/court-reporters.htm)

<span id="ref-ECO-22"></span>**ECO-22** — BLS: median annual wage for police and detectives was $77,270 in May 2024 (approx. $37.15/hour on a 2,080-hour year; wage only, excluding benefits and overhead). *Status:* confirmed_fact; *verification:* verified. Source: [Occupational Outlook Handbook: Police and Detectives](https://www.bls.gov/OOH/protective-service/police-and-detectives.htm)

<span id="ref-ECO-23"></span>**ECO-23** — Bankston & Soltani (Yale L.J. Online, 2014) estimate covert foot surveillance at ~$50 per agent-hour (FBI agent ~$130,000 total salary), so a standard five-agent team costs ~$250/hour; five agents in five cars ~$275/hour. *Status:* estimate; *verification:* verified. Source: [Tiny Constables and the Cost of Surveillance: Making Cents Out of United States v. Jones](https://yalelawjournal.org/forum/tiny-constables-and-the-cost-of-surveillance-making-cents-out-of-united-states-v-jones)

<span id="ref-ECO-24"></span>**ECO-24** — Bankston & Soltani estimate GPS-tracker surveillance at ~$10/hour over one day, $1.43/hour over a week and $0.36/hour over a month, because installation labor is amortised over the tracking period. *Status:* estimate; *verification:* verified. Source: [Tiny Constables and the Cost of Surveillance](https://yalelawjournal.org/forum/tiny-constables-and-the-cost-of-surveillance-making-cents-out-of-united-states-v-jones)

<span id="ref-ECO-25"></span>**ECO-25** — Bankston & Soltani estimate carrier-assisted cell-phone location tracking at $0.04-$4.17 per hour for a month of surveillance (2009 carrier price lists), roughly a thousandth of the cost of physical pursuit. *Status:* estimate; *verification:* verified. Source: [Cell phones let cops track people for a thousandth of the price, study finds (Forbes)](https://www.forbes.com/sites/andygreenberg/2014/01/09/cell-phones-let-cops-track-people-for-a-thousandth-of-the-price-study-finds/)

<span id="ref-ECO-26"></span>**ECO-26** — Bankston & Soltani note their figures cover only the cost of acquiring location data, not reviewing or using it - the analysis step that AI now automates. *Status:* confirmed_fact; *verification:* verified. Source: [Tiny Constables and the Cost of Surveillance](https://yalelawjournal.org/forum/tiny-constables-and-the-cost-of-surveillance-making-cents-out-of-united-states-v-jones)

<span id="ref-ECO-27"></span>**ECO-27** — Staab et al. (ICLR 2024) showed LLMs infer personal attributes (location, income, sex, etc.) from 520 real Reddit profiles with up to 85% top-1 and 95% top-3 accuracy; GPT-4 achieved 85.5% top-1. *Status:* confirmed_fact; *verification:* verified. Source: [Beyond Memorization: Violating Privacy Via Inference with Large Language Models](https://arxiv.org/abs/2310.07298)

<span id="ref-ECO-28"></span>**ECO-28** — Staab et al. report LLM inference costs ~100x less and takes ~240x less time than human labelers (who also had additional information), using 2023 GPT-4 prices. *Status:* estimate; *verification:* verified. Source: [Beyond Memorization: Violating Privacy Via Inference with Large Language Models](https://arxiv.org/abs/2310.07298)

<span id="ref-ECO-29"></span>**ECO-29** — A 2025 follow-up on automated profile inference with LLM agents reports ~30 seconds per profile vs ~1 hour for a human labeler (~120x faster) and ~50x lower cost, assuming $30/hour human labeling. *Status:* estimate; *verification:* unverifiable. Source: [Automated Profile Inference with Language Model Agents (arXiv 2505.12402)](https://arxiv.org/pdf/2505.12402)

<span id="ref-ECO-30"></span>**ECO-30** — Lermen et al. (arXiv 2602.16800, Feb 2026; listed at USENIX Security '26) built an LLM pipeline linking pseudonymous accounts to real identities at an estimated $1-$4 per profile (~$2,000 for all experiments). It reaches up to 55% recall at 90% precision (v1 abstract; a later version states up to 68%), versus near 0% for the best non-LLM baseline, in minutes per target versus hours for a human investigator. *Status:* estimate; *verification:* corrected. Source: [Large-scale online deanonymization with LLMs](https://arxiv.org/abs/2602.16800)

<span id="ref-ECO-31"></span>**ECO-31** — Bruce Schneier (Dec 2023) argues 'Spying is limited by the need for human labor. AI is about to change that', distinguishing metadata surveillance from content spying that AI summarisation makes cheap. *Status:* confirmed_fact; *verification:* verified. Source: [AI and Mass Spying](https://www.schneier.com/blog/archives/2023/12/ai-and-mass-spying.html)

<span id="ref-ECO-33"></span>**ECO-33** — Tom's Hardware reported hard-drive prices up an average of ~46% since September 2025, attributed to AI data-centre demand. Backblaze raised B2 pay-as-you-go storage from $6 to $6.95 per TB-month effective 1 May 2026, removing API transaction fees at the same time. No source found has Backblaze attributing its increase to the 46% rise. *Status:* corroborated; *verification:* corrected. Source: [AI workloads are breaking old storage assumptions (Backblaze)](https://www.backblaze.com/blog/ai-workloads-are-breaking-old-storage-assumptions/)

<span id="ref-ECO-34"></span>**ECO-34** — WARC (Dec 2025) puts the 2025 global advertising market at $1.19 trillion (+8.9%), with digital-first platforms capturing about nine in ten incremental dollars; WPP Media puts it at $1.14tn and Magna (media-owner revenue basis) at $979bn. *Status:* estimate; *verification:* unverifiable. Source: [Global ad market prospects upgraded to 8% but growth concentrated in Big Tech platforms (WARC)](https://www.warc.com/en/press/press-releases/25-12-11_global-ad-market-prospects-upgraded-to-8-but-growth-concentrated-in-Big-Tech-platforms)

<span id="ref-ECO-35"></span>**ECO-35** — Alphabet's Google advertising revenue was ~$294.7 billion in 2025 (+11.4%); Meta's advertising revenue was ~$196 billion ($196.2-$196.8bn across sources). *Status:* corroborated; *verification:* unverifiable. Source: [Meta Platforms vs Alphabet: which digital ad behemoth has an edge (Zacks)](https://www.zacks.com/stock/news/2876839/meta-platforms-vs-alphabet-which-digital-ad-behemoth-has-an-edge)

<span id="ref-ECO-37"></span>**ECO-37** — Omdia (July 2026): the global video surveillance market grew 4.3% to $27 billion in 2025 (China declined 2.0%) and is forecast to grow 12.8% in 2026, largely from component price increases. *Status:* estimate; *verification:* unverifiable. Source: [Global video surveillance market grows 4.3% to $27bn as AI demand intensifies supply chain pressures (Omdia)](https://omdia.tech.informa.com/pr/2026/july/global-video-surveillance-market-grows-4point3percent-to-27-billion-dollars-as-ai-demand-intensifies-supply-chain-pressures)

<span id="ref-ECO-39"></span>**ECO-39** — Carnegie's AI Global Surveillance Index (2019) found at least 75 of 176 countries actively using AI for surveillance: smart/safe-city platforms in 56, facial recognition in 64, smart policing in 52. *Status:* confirmed_fact; *verification:* verified. Source: [The Global Expansion of AI Surveillance (Carnegie Endowment)](https://carnegieendowment.org/research/2019/09/the-global-expansion-of-ai-surveillance)

<span id="ref-ECO-40"></span>**ECO-40** — Flock Safety license-plate-reader cameras are typically priced at $2,500-$3,000 per camera per year plus a ~$250-$350 install fee, per municipal contracts and order forms; in September 2025 ICE contracted Zignal Labs ($5.7m over five years) for a platform its vendor claims analyses 8 billion posts per day. *Status:* corroborated; *verification:* verified. Source: [Flock contracts and prices 2026 (MaxIntel); ICE will use AI to surveil social media (Jacobin)](https://maxintel.org/flock-contracts-prices-2026.html)

<span id="ref-ECO-41"></span>**ECO-41** — Google documents video input to Gemini at ~258 tokens per second (1 frame/s) plus audio tokens; a third-party estimate puts one hour of video at ~353k tokens (low resolution) to ~1.04M tokens (default), i.e. ~$0.19-$0.39 of input on Gemini 2.5 Flash. *Status:* estimate; *verification:* verified. Source: [How many tokens is an hour of video? (Mixpeek)](https://mixpeek.com/guides/how-many-tokens-is-an-hour-of-video)

<span id="ref-ECO-42"></span>**ECO-42** — Amazon Rekognition lists image analysis at $0.001 per image (first volume tier) and stored-video analysis including face detection at $0.10 per minute (~$6/hour) in US regions; some regions and third-party tables show higher rates. *Status:* confirmed_fact; *verification:* corrected. Source: [Amazon Rekognition pricing](https://aws.amazon.com/rekognition/pricing/)

<span id="ref-ECO-43"></span>**ECO-43** — EU AI Act Article 5 prohibitions applied from 2 February 2025, including untargeted scraping of facial images to build recognition databases and (with narrow exceptions) real-time remote biometric identification by law enforcement in public spaces; fines up to EUR 35m or 7% of global turnover. *Status:* confirmed_fact; *verification:* verified. Source: [Prohibited AI practices (EU AI Act Article 5)](https://artificialintelligenceact.eu/prohibited-ai-practices/)

<span id="ref-ECO-44"></span>**ECO-44** — Worked estimate: transcribing one hour of speech costs ~$0.18-$1.44 with commercial ASR APIs vs ~$97-$129 for human transcription, roughly 70x-700x cheaper (central ~330x, Rev list vs whisper-1). *Status:* analytical_inference; *verification:* corrected. Source: [Derived from Rev, OpenAI, Google, BLS pricing (see dossier)](https://rev.com/services/audio-transcription)

<span id="ref-ECO-45"></span>**ECO-45** — Worked estimate: analysing a one-hour transcript (~12k tokens) for a profile costs ~$0.002 (small model, Flash-Lite list price) to ~$0.04-$0.14 (frontier model incl. reasoning overhead) vs ~$56-$75 for 1.5 hours of an analyst at police-median or Bankston-Soltani agent rates - a ratio of roughly 400x to >10,000x. *Status:* analytical_inference; *verification:* verified. Source: [Derived from GPT-5 / Gemini list prices and BLS wages (see dossier)](https://techcrunch.com/2025/08/08/openai-priced-gpt-5-so-low-it-may-spark-a-price-war)

<span id="ref-ECO-46"></span>**ECO-46** — Worked estimate: profiling from 1,000 social posts (~50k tokens) costs ~$0.006-$0.08 in raw model inference vs ~$30-$37 for one hour of human review; a full agentic deanonymisation including web search costs ~$1-$4 per profile (Lermen et al.). *Status:* analytical_inference; *verification:* verified. Source: [Derived from list prices, arXiv 2505.12402 and arXiv 2602.16800](https://arxiv.org/abs/2602.16800)

<span id="ref-ECO-47"></span>**ECO-47** — Analytical inference: transcribing and analysing one hour of captured speech with AI (~$0.20-$0.50, 2025-26 list prices, excluding collection costs) costs about the same as one target-hour of GPS location tracking over a month in 2014 ($0.36 in 2014 USD, ~$0.49 in 2026 USD). The units differ (speech-hour vs tracked-hour). *Status:* analytical_inference; *verification:* corrected. Source: [Synthesis of Bankston & Soltani (2014) and 2025-26 API prices](https://yalelawjournal.org/forum/tiny-constables-and-the-cost-of-surveillance-making-cents-out-of-united-states-v-jones)

<span id="ref-ECO-48"></span>**ECO-48** — Forecast (analytical): if Epoch's lifecycle-dependent price declines persist, the raw compute cost of analysing a given audio or text corpus at a fixed capability level would fall a further ~20x (mature capability, ~4.7x/yr) to ~100x+ (near-frontier, 10-13x/yr) within two years. Binding constraints shift to data access, storage, legal limits, accuracy and downstream human action. *Status:* forecast; *verification:* corrected. Source: [Extrapolation from Epoch AI and a16z rates](https://epoch.ai/publications/the-plunging-price-of-thought)

<span id="ref-FOR-13"></span>**FOR-13** — Cross-reference from sibling workstream (SOV-04/05/06; corrected per verifier): Pew: the share of US adults concerned about government use of their data rose from 64% (2019) to 71% (2023), while the share saying they have little or no control over what companies do with their data was 73% in 2023 versus 81% in 2019 under somewhat different question wording. The data do not by themselves show resignation; the fall… *Status:* confirmed_fact; *verification:* verified. Source: [How Americans View Data Privacy — Pew Research Center](https://www.pewresearch.org/internet/2023/10/18/how-americans-view-data-privacy/)

<span id="ref-FOR-16"></span>**FOR-16** — Cross-reference from sibling workstream (COR-17..COR-20; corrected per verifier): California's DROP data-broker deletion platform (opened 1 January 2026) reported more than 155,000 sign-ups by 20 January and more than 242,000 by late February 2026, over 550,000 by early October 2026, and reportedly more than 600,000 by mid-December 2026 (about 1.4-1.5% of California's population). An earlier '~225,000 in six… *Status:* corroborated; *verification:* verified. Source: [DROP FAQ blog — California Privacy Protection Agency](https://privacy.ca.gov/2026/10/drop-faq-blog/)

<span id="ref-FOR-18"></span>**FOR-18** — FISA Section 702's statutory authority lapsed on 12 June 2026 (first lapse since 2008) while collection continued under FISC certifications valid to 17 March 2027. On 16-17 December 2026 the House passed, 333-88, a roughly six-month extension through 17 June 2027 after a Johnson-Jeffries deal; as of 17-18 December it was pending in the Senate, where Majority Leader Thune said 'we don't have a path forward' and… *Status:* corroborated; *verification:* corrected. Source: [House FISA Section 702 reauthorization vote — CBS News](https://www.cbsnews.com/news/house-fisa-section-702-reauthorization-vote-surveillance-warrant-senate/)

<span id="ref-FOR-19"></span>**FOR-19** — Cross-reference from sibling workstream (HIS-09; source seen in that workstream's searches, not re-fetched here): Estimated Section 702 targets rose from 89,138 (CY2013) to 349,823 (CY2025), ~3.9x in 12 years (~12% per year) - a base rate for surveillance-volume growth inside a legally constrained democratic regime. *Status:* corroborated (direction); value unverified; *verification:* unverifiable. Source: [Annual Statistical Transparency Report CY2025 — ODNI](https://www.dni.gov/files/CLPT/documents/2026_ASTR_for_CY2025.pdf)

<span id="ref-FOR-23"></span>**FOR-23** — Cross-reference from sibling workstream (ECO-33; source seen in that workstream's searches, not re-fetched here): Backblaze reports hard-drive prices up ~46% since late 2025 as AI data centres absorb production - the decades-long storage-cost decline that underpinned 'collect everything' surveillance is not guaranteed to continue monotonically. *Status:* estimate; *verification:* remediated. Source: [AI workloads are breaking old storage assumptions — Backblaze](https://www.backblaze.com/blog/ai-workloads-are-breaking-old-storage-assumptions/)

<span id="ref-FOR-24"></span>**FOR-24** — Verified in remediation pass (Dec 2026) via WebSearch result snippets; primary host not fetchable from sandbox. Epoch AI (Sevilla & Roldan, May 2024) concluded that training compute of notable/frontier AI models is best described as growing 4-5x per year (frontier trend 5.3x/yr, 90% CI 4.9-5.7x, 2010-May 2024; notable language models up to ~9x/yr June 2017-May 2024, slowing to ~5x/yr after mid-2020). Epoch's… *Status:* estimate; *verification:* remediated. Source: [Training compute of frontier AI models grows by 4-5x per year — Epoch AI](https://epoch.ai/blog/training-compute-of-frontier-ai-models-grows-by-4-5x-per-year)

<span id="ref-FOR-27"></span>**FOR-27** — Verified in remediation pass (Dec 2026) via WebSearch result snippets; primary host not fetchable from sandbox. The AI Impacts 2023 Expert Survey on Progress in AI (Grace et al., 'Thousands of AI Authors on the Future of AI'; 2,778 respondents who had published in top AI venues, fielded 5-24 October 2023; published in JAIR) gave an aggregate 50% chance of high-level machine intelligence by 2047, 13 years earlier… *Status:* estimate; *verification:* remediated. Source: [Thousands of AI Authors on the Future of AI (Grace et al., JAIR)](https://arxiv.org/abs/2401.02843)

<span id="ref-FOR-31"></span>**FOR-31** — Verified in remediation pass (Dec 2026) via WebSearch result snippets; primary host not fetchable from sandbox. UNCTAD's Global Cyberlaw Tracker figure of 137 of 194 countries (~71%) with data protection and privacy legislation, plus ~9% with draft legislation, is reported by secondary sources (World Bank blog: 'UNCTAD reported in 2021 that 137 nations had some form of data protection legislation'; MLex) but… *Status:* corroborated; *verification:* remediated. Source: [Data Protection and Privacy Legislation Worldwide - UNCTAD (figure via World Bank blog / MLex)](https://unctad.org/page/data-protection-and-privacy-legislation-worldwide)

<span id="ref-FOR-32"></span>**FOR-32** — Verified in remediation pass (Dec 2026) via WebSearch result snippets; primary host not fetchable from sandbox. Graham Greenleaf's global tables count countries with national data privacy laws at 120 (2017, 5th ed.), 132 (2019), 145 (Jan 2021), 157 (2022), 162 plus 20 bills (early 2023) and 172 (as at 15 March 2025; 12 new laws in 2023/24). Greenleaf gives an average of 3.3 new countries a year since 1973 and 5.4… *Status:* confirmed_fact; *verification:* remediated. Source: [Global data privacy laws 2025: 172 countries, 12 new in 2023/24 - Greenleaf, Privacy Laws & Business International Report 194](https://www.privacylaws.com/reports-gateway/articles/int194/int194dp2025/)

<span id="ref-FOR-33"></span>**FOR-33** — Verified in remediation pass (Dec 2026) via WebSearch result snippets; primary host not fetchable from sandbox. Nineteen US states passed comprehensive consumer privacy laws between 2018 and 2024 (FPF, Nov 2024), and none were enacted in 2025 - the first year since 2020 with no new state comprehensive privacy law (IAPP retrospective). There is still no federal comprehensive law. *Status:* confirmed_fact; *verification:* remediated. Source: [Anatomy of State Comprehensive Privacy Law (FPF, 2024); Retrospective: 2025 in state data privacy law (IAPP)](https://iapp.org/news/a/retrospective-2025-in-state-data-privacy-law)

<span id="ref-FOR-34"></span>**FOR-34** — Verified in remediation pass (Dec 2026) via WebSearch result snippets; primary host not fetchable from sandbox. EssilorLuxottica said on its Q4 2024 call (Feb 2025) that Ray-Ban Meta glasses had sold 2 million units since the October 2023 launch and targeted 10 million units of annual production capacity by end-2026 (later said it would come earlier). Its FY2025 results (11 Feb 2026) reported more than 7 million… *Status:* confirmed_fact; *verification:* verified. Source: [Meta & EssilorLuxottica sold 7 million smart glasses in 2025 - UploadVR (reporting EssilorLuxottica FY2025 results)](https://www.uploadvr.com/meta-essilorluxottica-sold-7-million-smart-glasses-in-2025/)

<span id="ref-FOR-36"></span>**FOR-36** — Verified in remediation pass (Dec 2026) via WebSearch result snippets; primary host not fetchable from sandbox. Apple stopped offering Advanced Data Protection (end-to-end encrypted iCloud) to new UK users on 21 February 2025 ('Apple can no longer offer Advanced Data Protection in the United Kingdom to new users'), after a reported UK Investigatory Powers Act technical capability notice whose terms neither Apple… *Status:* confirmed_fact; *verification:* verified. Source: [Apple statement on Advanced Data Protection in the UK](https://support.apple.com/en-us/122234)

<span id="ref-FOR-38"></span>**FOR-38** — Analytical inference: legal-adoption curves are saturating (roughly 70-89% of countries have a data protection law by UNCTAD/Greenleaf counts, on different bases: UNCTAD ~137 of 194 in 2021; Greenleaf 172 national laws by March 2025), while surveillance-capability curves grow multiplicatively (fixed-capability inference cost falling ~5-13x/yr; agent time horizons doubling every ~3.6-7 months). From 2027,… *Status:* analytical_inference; *verification:* remediated. Source: [Derived from FOR-01, FOR-02, FOR-05, FOR-31, FOR-32](https://epoch.ai/publications/the-plunging-price-of-thought)

<span id="ref-FOR-39"></span>**FOR-39** — Forecast (analytical, naive extrapolation): if fixed-capability inference prices keep falling 4.7-13x per year (Epoch range for mature vs. average capability), the compute cost of AI analysis of a given text/audio corpus falls a further ~500x to ~29,000x between 2026 and 2030 and ~10^6x to ~10^10x by 2035 (sustaining such rates for nine years is itself implausible, which is the point); physical, legal and… *Status:* forecast; *verification:* verified. Source: [Derived from Epoch AI 'The plunging price of thought' (via ECO-03/04)](https://epoch.ai/publications/the-plunging-price-of-thought)

<span id="ref-FOR-40"></span>**FOR-40** — Analytical inference (reliability base rate): expert long-range AI timing forecasts are unstable - the AI Impacts aggregate 50% HLMI date moved 13 years between surveys one year apart (2022 to 2023), and METR's own doubling-time estimate roughly halved (7 to ~3.6 months) within 20 months. Scenario work for 2030-2040 should treat point forecasts as low reliability and use ranges and leading indicators instead. *Status:* analytical_inference; *verification:* verified. Source: [Derived from FOR-01, FOR-02, FOR-27](https://arxiv.org/abs/2401.02843)

<span id="ref-FOR-41"></span>**FOR-41** — Verified in remediation pass (Dec 2026) via WebSearch result snippets; primary host not fetchable from sandbox. Freedom on the Net 2026 ('Seismic Shifts on the Global Internet', coverage June 2025-May 2026) reported a 16th consecutive year of decline in global internet freedom. After funding losses, coverage was cut from 72 to 38 countries: 16 declined, 8 improved. Iran had the largest decline, with a ~88-day… *Status:* corroborated; *verification:* verified. Source: [Freedom on the Net 2026: Seismic Shifts on the Global Internet - Freedom House](https://freedomhouse.org/report/freedom-net/2026/seismic-shifts-global-internet)

<span id="ref-FOR-42"></span>**FOR-42** — Verified in remediation pass (Dec 2026) via WebSearch result snippets; primary host not fetchable from sandbox. Four US states (Alabama, Louisiana, Oklahoma, Vermont, per IAB) enacted comprehensive consumer privacy laws in 2026. Totals differ by definition: FPF (Dec 2026) counts 23 states passing such laws 2018-2026 and treats Florida as an edge case; MultiState (Oct 2026) reports 24. *Status:* corroborated; *verification:* verified. Source: [Anatomy of a State Comprehensive Privacy Law 2026 - Future of Privacy Forum](https://fpf.org/wp-content/uploads/2026/12/FPF-2026-Anatomy-of-a-State-Comprehensive-Privacy-Law-Report-R2.pdf)

<span id="ref-FOR-44"></span>**FOR-44** — Verified in remediation pass (Dec 2026) via WebSearch result snippets; primary host not fetchable from sandbox. IDC forecasts for smart glasses vary with scope and vintage: a June 2026 IDC analysis projects ~13.6 million units in 2026 rising to ~27.3 million by 2030 (18.9% CAGR), while a September 2025 IDC release projected 43.1 million units by 2029 for a broader category. IDC also reports Meta held 72.2% of the… *Status:* forecast; *verification:* unverifiable. Source: [Smart glasses surge: the XR market is rewriting its own rules - IDC (June 2026)](https://www.idc.com/resource-center/blog/smart-glasses-surge-the-xr-market-is-rewriting-its-own-rules/)

<span id="ref-FOR-46"></span>**FOR-46** — Verified in remediation pass (Dec 2026) via WebSearch result snippets; primary host not fetchable from sandbox. METR's Time Horizon 1.1 update (29 Jan 2026) expanded its suite from 170 to 228 tasks; the full 2019-2025 doubling time stayed about 196 days (~6.4 months), but the post-2023 doubling time is 131 days under TH1.1 versus 165 days under TH1. Doubling-time estimates depend on task suite and time window,… *Status:* estimate; *verification:* verified. Source: [Time Horizon 1.1 - METR](https://metr.org/blog/2026-1-29-time-horizon-1-1)

<span id="ref-GAP-01"></span>**GAP-01** — The statutory tort for serious invasions of privacy (Schedule 2 of the Privacy and Other Legislation Amendment Act 2024) commenced on 10 June 2025 and applies to conduct occurring after that date; the Act received assent on 10 December 2024. *Status:* confirmed_fact; *verification:* verified. Source: [Statutory tort for serious invasions of privacy (OAIC); Australia's first tranche of privacy reforms (Ashurst)](https://www.oaic.gov.au/privacy/your-privacy-rights/more-privacy-rights/statutory-tort-for-serious-invasions-of-privacy)

<span id="ref-GAP-02"></span>**GAP-02** — A NSW District Court interlocutory injunction is reported as the first published judicial consideration of the new statutory privacy tort. *Status:* unverified; *verification:* unverifiable. Source: [Search-result summary of Australian law-firm commentary on the tort (LexisNexis, HSF Kramer, Kennedys)](https://www.hsfkramer.com/ko/insights/2025-06/protecting-your-business-the-implications-of-australias-new-privacy-tort)

<span id="ref-GAP-03"></span>**GAP-03** — POLA Act 2024 requires APP entities to disclose in privacy policies their use of substantially automated decisions that significantly affect individuals' rights or interests, after a two-year transition ending 10 December 2026 (Ashurst and ACC give 11 December 2026 as the first day of application). *Status:* corroborated; *verification:* verified. Source: [Australian Privacy Alert (Norton Rose Fulbright); Ashurst deep dive](https://www.nortonrosefulbright.com/en/insights/publications/2024/12/australian-privacy-alert-parliament-passes-major-and-meaningful-privacy-law-reform)

<span id="ref-GAP-04"></span>**GAP-04** — On 14 October 2021 the Australian Information Commissioner determined ([2021] AICmr 54) that Clearview AI breached the Privacy Act and ordered it to stop collecting facial images and biometric templates from individuals in Australia and to destroy those already collected. *Status:* confirmed_fact; *verification:* verified. Source: [Commissioner initiated investigation into Clearview AI, Inc. (2021) AICmr 54](https://www.oaic.gov.au/__data/assets/pdf_file/0016/11284/Commissioner-initiated-investigation-into-Clearview-AI,-Inc.-Privacy-2021-AICmr-54-14-October-2021.pdf)

<span id="ref-GAP-05"></span>**GAP-05** — Clearview AI appealed to the AAT (3 November 2021), withdrew in August 2023 after the AAT found it had breached certain APPs, and on 21 August 2024 the Privacy Commissioner said further action was not warranted; the 2021 determination still stands. No monetary penalty was imposed. *Status:* confirmed_fact; *verification:* verified. Source: [Statement on Clearview AI (OAIC)](https://www.oaic.gov.au/news/media-centre/statement-on-clearview-ai)

<span id="ref-GAP-06"></span>**GAP-06** — The OAIC found (determination of October 2024, published November 2024) that Bunnings breached the Privacy Act through facial recognition across 62 stores. *Status:* confirmed_fact; *verification:* verified. Source: [Bunnings determination factsheet (OAIC)](https://oaic.gov.au/__data/assets/pdf_file/0027/243936/Bunnings-determination-factsheet.pdf)

<span id="ref-GAP-07"></span>**GAP-07** — On review (Bunnings Group Limited and Privacy Commissioner [2026] ARTA 130, reported as 4 February 2026) the Administrative Review Tribunal affirmed the APP 1 and APP 5 (governance and notice) contraventions but set aside the finding that Bunnings breached APP 3 by collecting sensitive biometric information without consent, treating the collection as authorised. *Status:* corroborated; *verification:* verified. Source: [Bunnings facial recognition privacy breach ruling partially reversed (iTnews); Clayton Utz; OAIC statement](https://www.itnews.com.au/news/bunnings-facial-recognition-privacy-breach-ruling-partially-reversed-623422)

<span id="ref-GAP-09"></span>**GAP-09** — The OAIC determined ([2025] AICmr 155, dated 26 August 2025, published 18 September 2025) that Kmart's facial recognition system at 28 stores (22 June 2020 to 15 July 2022), used against refund fraud, unlawfully collected sensitive information without consent; Kmart was ordered not to repeat the conduct and to publish an apology. No financial penalty was sought. *Status:* confirmed_fact; *verification:* verified. Source: [Commissioner Initiated Investigation into Kmart Australia Limited (2025) AICmr 155](https://www.oaic.gov.au/__data/assets/pdf_file/0029/256583/Commissioner-Initiated-Investigation-into-Kmart-Australia-Limited-Privacy-2025-AICmr-155-26-August-2025.pdf)

<span id="ref-GAP-10"></span>**GAP-10** — The Kmart determination is reported to be under ART review, with hearings scheduled for early 2027. *Status:* corroborated; *verification:* verified. Source: [Search-result summary of OAIC retail FRT guidance / Bunnings coverage](https://www.oaic.gov.au/news/media-centre/privacy-commissioner-publishes-updated-guidance-on-facial-recognition-in-retail-spaces)

<span id="ref-GAP-11"></span>**GAP-11** — Analytical inference: after the Bunnings ART ruling, retail facial recognition can fall within APP 3.4's 'permitted general situation' where the retailer reasonably believes collection is necessary to address serious unlawful activity, but the ruling is fact-specific (OAIC: a 'high bar'; commentators: 'not a green light'), and APP 1/5 notice and governance breaches were affirmed. The constraint shifts from… *Status:* analytical_inference; *verification:* corrected. Source: [Analyst synthesis of ART Bunnings decision coverage (Monash Law commentary)](https://www.monash.edu/law/news-and-events/news/2026/facial-recognition-surveillance-free-for-all)

<span id="ref-GAP-12"></span>**GAP-12** — Australia's social media minimum-age obligation (Online Safety Amendment (Social Media Minimum Age) Act 2024) took effect on 10 December 2025. Platforms must take 'reasonable steps' to prevent under-16s holding accounts, with penalties of up to A$49.5 million. *Status:* confirmed_fact; *verification:* verified. Source: [Social media 'ban' or delay FAQs (eSafety)](https://www.esafety.gov.au/about-us/industry-regulation/social-media-age-restrictions/faqs)

<span id="ref-GAP-13"></span>**GAP-13** — The 10 initially covered platforms reported to eSafety that about 4.7 million accounts believed to belong to under-16s were deactivated, removed or restricted in the first days after 10 December 2025. The minister said it was impossible to tell how many under-16s actually stopped using social media. *Status:* corroborated; *verification:* verified. Source: [Platforms restrict access to 4.7 million under-16 accounts across Australia (eSafety)](https://esafety.gov.au/newsroom/media-releases/platforms-restrict-access-to-47-million-under-16-accounts-across-australia)

<span id="ref-GAP-14"></span>**GAP-14** — eSafety's March 2026 compliance update found many under-16s still hold accounts, create new ones, or pass platforms' age assurance; an evaluation reported the share of under-16s holding an account fell from 52.4% to 42.1%. *Status:* corroborated; *verification:* verified. Source: [Social Media Minimum Age Compliance Update March 2026 (eSafety); early insights from evaluation](https://www.esafety.gov.au/sites/default/files/2026-03/SocialMediaMinimumAgeComplianceUpdateMarch2026.pdf)

<span id="ref-GAP-15"></span>**GAP-15** — The Age Assurance Technology Trial (run by the Age Check Certification Scheme; final report published 31 August/1 September 2025) concluded age assurance 'can be done in Australia privately, efficiently and effectively'. It tested facial and hand-movement age estimation and age inference, did not recommend whether to adopt it, and acknowledged limits near threshold ages. *Status:* corroborated; *verification:* verified. Source: [Albanese Government releases Age Assurance Technology Trial findings (Minister for Communications)](https://minister.infrastructure.gov.au/wells/media-release/albanese-government-releases-age-assurance-technology-trial-findings)

<span id="ref-GAP-17"></span>**GAP-17** — ACAPS 2023: 62% of Australians see protecting their personal information as a major concern in their life, and 96% want conditions in place before AI is used to make decisions that might affect them. *Status:* confirmed_fact; *verification:* verified. Source: [OAIC Australian Community Attitudes to Privacy Survey 2023](https://www.oaic.gov.au/__data/assets/pdf_file/0025/74482/OAIC-Australian-Community-Attitudes-to-Privacy-Survey-2023.pdf)

<span id="ref-GAP-18"></span>**GAP-18** — The latest ACAPS edition is 2026 (released 28 May 2026; OAIC overview n=1,504, OAIC media release n=1,511 - discrepancy unresolved). 87% are more concerned about privacy than five years ago (an OAIC keynote gives 86%); 69% see AI as a privacy risk; 96% want conditions before AI is used in decisions (not re-confirmed). *Status:* corroborated; *verification:* corrected. Source: [Australians more concerned about privacy as trust in AI languishes, survey finds (OAIC)](https://www.oaic.gov.au/news/media-centre/australians-more-concerned-about-privacy-as-trust-in-ai-languishes,-survey-finds)

<span id="ref-GAP-19"></span>**GAP-19** — ACAPS 2026: trust in handling personal information was lowest for social media companies (3%), data brokers (4%) and AI companies (4%); facial recognition or biometric identification was accepted by 37%. *Status:* corroborated; *verification:* verified. Source: [ACAPS 2026 Report / Digital technologies (OAIC)](https://www.oaic.gov.au/engage-with-us/research-and-training-resources/research/australian-community-attitudes-to-privacy-survey/australian-community-attitudes-to-privacy-survey2026/digital-technologies)

<span id="ref-GAP-21"></span>**GAP-21** — Australia's National AI Plan (2 December 2025) set aside the 2024 proposal for mandatory guardrails on high-risk AI in favour of existing laws. The government described this as a pause and some coverage as abandonment. An Australian AI Safety Institute (A$29.9m, announced 25 November 2025, starting early 2026) was created to monitor and test AI risks. *Status:* corroborated; *verification:* verified. Source: [Expert reaction: National AI plan shifts away from mandatory guardrails (Scimex); Keep Australians safe (DISR)](https://www.scimex.org/newsfeed/expert-reaction-national-ai-plan-shifts-away-from-mandatory-guardrails)

<span id="ref-GAP-22"></span>**GAP-22** — The US Senate voted 99-1 early on 1 July 2025 to adopt the Blackburn-Cantwell amendment, striking the proposed 10-year moratorium on state AI laws from the budget reconciliation bill; Sen. Thom Tillis was the lone 'no'. *Status:* confirmed_fact; *verification:* verified. Source: [Senate Strikes AI Moratorium from Budget Reconciliation Bill in Overwhelming 99-1 Vote (Senate Commerce Democrats)](https://www.commerce.senate.gov/press/dem/release/senate-strikes-ai-moratorium-from-budget-reconciliation-bill-in-overwhelming-99-1-vote-2/)

<span id="ref-GAP-23"></span>**GAP-23** — California SB 53 (Transparency in Frontier Artificial Intelligence Act) was signed on 29 September 2025 and took effect on 1 January 2026. It requires frontier developers to publish frameworks and transparency reports and to report critical safety incidents to Cal OES; stricter duties apply to 'large frontier developers' (>US$500m annual revenue); AG enforcement with civil penalties up to US$1m per violation. *Status:* confirmed_fact; *verification:* verified. Source: [California enacts AI safety transparency regulation (Morrison Foerster)](https://www.mofo.com/resources/insights/251001-california-enacts-ai-safety-transparency-regulation-tfaia-sb-53)

<span id="ref-GAP-24"></span>**GAP-24** — California's Office of Administrative Law approved the CPPA's ADMT, risk-assessment and cybersecurity-audit regulations on 23 September 2025, effective 1 January 2026. Businesses using ADMT for significant decisions must comply from 1 January 2027; risk assessments for pre-2026 processing are due by 31 December 2027, with submissions to the CPPA by 1 April 2028. *Status:* corroborated; *verification:* verified. Source: [California Finalizes Regulations to Strengthen Consumers' Privacy (CPPA)](https://www.cppa.ca.gov/announcements/2025/20250923.html)

<span id="ref-GAP-25"></span>**GAP-25** — Primary CPPA text sets 1 January 2027 as the ADMT compliance date for significant decisions; any '1 April 2027' reading (attributed to Skadden, unconfirmed) conflicts with the regulator's own announcement and should not be used. *Status:* confirmed_fact; *verification:* corrected. Source: [California finalizes CPPA regulations (Skadden)](https://www.skadden.com/insights/publications/2025/10/california-finalizes-cppa-regulations)

<span id="ref-GAP-26"></span>**GAP-26** — Texas HB 149 (TRAIGA) was signed on 22 June 2025 and took effect on 1 January 2026. The Texas Attorney General has exclusive enforcement, and the Act amends the Business & Commerce Code biometric-identifier provision (s 503.001). *Status:* corroborated; *verification:* verified. Source: [Texas adopts the Responsible AI Governance Act (DLA Piper); H.B. No. 149 enrolled text](https://www.dlapiper.com/en-co/insights/publications/2025/06/texas-adopts-the-responsible-ai-governance-act)

<span id="ref-GAP-27"></span>**GAP-27** — Whether TRAIGA's enacted text retains a prohibition on government entities using AI to uniquely identify individuals via biometric data (present in the introduced bill), and its penalty bands, could not be confirmed this session (capitol.texas.gov unreachable). *Status:* estimate; *verification:* unverifiable. Source: [H.B. No. 149 (introduced and enrolled versions)](https://capitol.texas.gov/tlodocs/89R/billtext/html/HB00149F.htm)

<span id="ref-GAP-28"></span>**GAP-28** — New York's RAISE Act was signed on 19 December 2025 on the understanding that it would be amended to align with California SB 53. The chapter amendment passed the second chamber on 11 March 2026 and was signed on 27 March 2026; the law takes effect on 1 January 2027. The amendment replaced the compute-based 'large frontier developer' definition with SB 53's >US$500m revenue threshold and reduced maximum civil… *Status:* corroborated; *verification:* corrected. Source: [New York Finalizes RAISE Act for Frontier AI Models; Law Takes Effect January 1, 2027 (JD Supra)](https://www.jdsupra.com/legalnews/new-york-finalizes-raise-act-for-8270433/)

<span id="ref-GAP-29"></span>**GAP-29** — Colorado's special-session bill SB 25B-004 (August 2025) delayed the Colorado AI Act (SB 24-205) from 1 February 2026 to 30 June 2026. *Status:* corroborated; *verification:* verified. Source: [Colorado Delays Comprehensive AI Law (Legal 500)](https://www.legal500.com/intelligence/united-states/technology/colorado-delays-comprehensive-ai-law-with-further-changes-anticipated)

<span id="ref-GAP-30"></span>**GAP-30** — A 27 April 2026 court order on a joint motion in xAI's challenge barred enforcement of SB 24-205 (or any 2026 replacement) pending a preliminary-injunction ruling. Colorado then enacted SB 26-189 (House 57-6, Senate 34-1, signed 14 May 2026), which repeals and re-enacts the framework as a narrower ADMT disclosure regime effective 1 January 2027. Trackers report that the algorithmic-discrimination duty was dropped. *Status:* corroborated; *verification:* verified. Source: [Colorado AI Law Reset: Discrimination Duty Dropped, Disclosure Takes Its Place (Tech Times); Colorado AI Act 2026 status (AI Compliance Atlas)](https://www.techtimes.com/articles/319420/20260701/colorado-ai-law-reset-discrimination-duty-dropped-disclosure-takes-its-place.htm)

<span id="ref-GAP-31"></span>**GAP-31** — As of October-November 2026, trackers report that no state AI law had been preempted, struck down or enjoined on the basis of EO 14365, that no committee had reported a federal preemption bill, and that a preemption rider was dropped from the FY2026 NDAA in December 2025. A March 2026 White House framework asked Congress to legislate preemption. *Status:* corroborated (EO identity); status unverified; *verification:* unverifiable. Source: [State AI Law Preemption in 2026: What Still Applies (Fruggr); RecordingLaw preemption tracker](https://www.fruggr.io/en/state-ai-law-preemption/)

<span id="ref-GAP-32"></span>**GAP-32** — Sources disagree on whether EO 14365 actually conditions BEAD broadband funds on state AI policy: one tracker found no AI condition in NTIA guidance, while another describes BEAD conditioning as in effect. *Status:* disputed; *verification:* unverifiable. Source: [Search-result summaries of EO 14365 trackers](https://www.recordinglaw.com/us-laws/ai-laws/state-ai-law-preemption/)

<span id="ref-GAP-33"></span>**GAP-33** — On 16 December 2026 (late-night session; some outlets date it 17 December) the House voted 333-88 to extend FISA Section 702 through 17 June 2027. GOP leaders had shortened a planned three-year extension to about six months to win Democratic votes. *Status:* corroborated; *verification:* verified. Source: [House renews key spy tool through June 17, fate now up to Senate (Washington Times); CBS News; Latin Times](https://www.washingtontimes.com/news/2026/dec/16/house-renews-fisa-section-702-spy-tool-june-fate-senate/)

<span id="ref-GAP-34"></span>**GAP-34** — The '31 December 2029' end date attributed to H.R. 11245 (Bloomberg Government, via the 01-historical verifier) most plausibly describes the bill's earlier three-year form before the last-minute cut to about six months. One search summary identifies H.R. 11245 as the bill passed 333-88, but this was not confirmed from congress.gov. *Status:* analytical_inference; *verification:* unverifiable. Source: [Reconciliation of ledger/01 and ledger/05 with Dec 2026 reporting](https://www.cbsnews.com/news/house-fisa-section-702-reauthorization-vote-surveillance-warrant-senate/)

<span id="ref-GAP-35"></span>**GAP-35** — As of the latest reporting found (about 17 December 2026), the Senate had not acted on the House extension. Majority Leader Thune said 'we don't have a path forward', Sen. Mike Lee vowed to block it without a warrant requirement, and cloture would need 60 votes. Section 702 therefore remained statutorily lapsed (since 12 June 2026). *Status:* corroborated; *verification:* verified. Source: [Did the House extend FISA Section 702? (Nacionale); Daily Caller; CBS News](https://dailycaller.com/2026/12/17/swampy-night-congress-sends-controversial-spy-tool-fisa-702-senate/)

<span id="ref-GAP-36"></span>**GAP-36** — Collection continues under FISC certifications running to 17 March 2027. FISA experts quoted in December 2026 coverage say that if Congress passes something before 17 March, the court can temporarily extend the current certification while it processes a new one. *Status:* corroborated; *verification:* verified. Source: [Section 702 surveillance will continue until March 2027 (Brennan Center); Dec 2026 coverage](https://www.brennancenter.org/index%2Ephp/our-work/research-reports/section-702-surveillance-will-continue-until-march-2027-even-if-statute)

<span id="ref-GAP-37"></span>**GAP-37** — The earlier 2026 sequence is re-confirmed: House 235-191 three-year renewal (29 April 2026); a Senate motion to proceed failed 47-52 (5 June 2026); the statute lapsed on 12 June 2026. *Status:* corroborated; *verification:* verified. Source: [FISA reauthorization stalls in early-morning Senate vote (Roll Call)](https://rollcall.com/2026/06/05/fisa-reauthorization-stalls-in-early-morning-senate-vote/)

<span id="ref-GAP-38"></span>**GAP-38** — Reporting says the December compromise requires the administration to declassify a major FISC opinion on Section 702 abuses. Whether President Trump would sign a six-month version was unresolved. *Status:* single-source; *verification:* unverifiable. Source: [Search-result summaries of Dec 2026 coverage (Latin Times, CBS)](https://www.latintimes.com/house-votes-fisa-section-702-extension-june-2027-602952)

<span id="ref-GAP-39"></span>**GAP-39** — The Italian Garante fined Clearview AI EUR 20m in 2022 and ordered deletion of Italian residents' data. *Status:* corroborated; *verification:* verified. Source: [Challenge against Clearview AI in Europe (Privacy International); Fortune/Engadget 2024 context](https://privacyinternational.org/legal-action/challenge-against-clearview-ai-europe)

<span id="ref-GAP-40"></span>**GAP-40** — The Hellenic DPA (Greece) fined Clearview AI EUR 20m in July 2022. *Status:* confirmed_fact; *verification:* verified. Source: [Greek DPA imposes 20M euro fine on Clearview AI (IAPP)](https://iapp.org/news/a/greek-dpa-imposes-20m-euro-fine-on-clearview-ai-for-unlawful-processing-of-personal-data)

<span id="ref-GAP-41"></span>**GAP-41** — France's CNIL fined Clearview AI EUR 20m in October 2022, then imposed an additional EUR 5.2m overdue-penalty payment in May 2023 for failing to comply. *Status:* confirmed_fact; *verification:* verified. Source: [Clearview AI hit with another CNIL GDPR fine (TechCrunch)](https://techcrunch.com/2023/05/10/clearview-ai-another-cnil-gspr-fine)

<span id="ref-GAP-42"></span>**GAP-42** — The Dutch Autoriteit Persoonsgegevens fined Clearview AI EUR 30.5m in September 2024, the largest Clearview GDPR fine, and said it was considering holding directors personally liable. *Status:* confirmed_fact; *verification:* verified. Source: [Netherlands DPA fines US AI company 30.5M euros (JURIST); TechCrunch](https://www.jurist.org/news/2024/09/netherlands-data-protection-authority-fines-us-ai-company-30-5-million-euros-over-facial-recognition-database)

<span id="ref-GAP-43"></span>**GAP-43** — The UK ICO issued a GBP 7,552,800 monetary penalty and an enforcement notice to Clearview in May 2022. The First-tier Tribunal held in October 2023 that the ICO lacked jurisdiction. The Upper Tribunal ([2025] UKUT 319 (AAC), 6-7 October 2025) allowed the ICO's appeal and remitted the case. On 19 December 2025 Clearview was granted permission to appeal to the Court of Appeal, whose outcome is unconfirmed. *Status:* corroborated; *verification:* verified. Source: [UK Upper Tribunal hands down judgment on Clearview AI Inc (ICO)](https://ico.org.uk/about-the-ico/media-centre/news-and-blogs/2025/10/uk-upper-tribunal-hands-down-judgment-on-clearview-ai-inc)

<span id="ref-GAP-44"></span>**GAP-44** — Clearview's EU GDPR fines total about EUR 90.5m (IT 20 + GR 20 + FR 20 + NL 30.5), or EUR 95.7m including the CNIL's EUR 5.2m penalty; some reports say 'roughly EUR 100m'. *Status:* derived; *verification:* verified. Source: [Arithmetic from regulator-level fines in this file; secondary totals](https://wearesolomon.com/mag/format/investigation/clearview-how-a-shady-us-ai-company-dodged-fines-and-defied-regulators-across-europe/)

<span id="ref-GAP-45"></span>**GAP-45** — A Solomon investigation (April 2025) reported that Clearview had paid none of its European fines, citing the lack of treaties for enforcing EU administrative fines against US firms. In October 2025 noyb filed a criminal complaint in Austria over Clearview's disregard of the fines and orders. *Status:* corroborated; *verification:* verified. Source: [Clearview: how a shady US AI company dodged fines (Solomon); Clearview AI faces criminal heat (The Register)](https://www.theregister.com/2025/10/28/noyb_criminal_charges_clearview/)

<span id="ref-GAP-46"></span>**GAP-46** — On 20 March 2025 Judge Sharon Johnson Coleman (N.D. Ill.) granted final approval to the Clearview BIPA multidistrict settlement. It gives the class a 23% equity stake valued at about US$51.75m (on a January 2024 valuation of US$225m) instead of cash; payout comes on an IPO, liquidation, a 17%-of-revenue option, or a sale of the stake. The court approved it over objections from 22 states and DC. *Status:* confirmed_fact; *verification:* verified. Source: [Clearview AI Gets Settlement Approved in Face Scan Privacy Case (Bloomberg Law)](https://news.bloomberglaw.com/class-action/clearview-ai-gets-settlement-approved-in-face-scan-privacy-case)

<span id="ref-GAP-47"></span>**GAP-47** — Analytical inference: across seven jurisdictions with adverse findings (AU, UK, FR, IT, GR, NL, US class action), no cash has been reported collected. Enforcement against an offshore face-search company works mainly through market exclusion and deletion orders, not fines. The fines act as an exit tax on market entry, not a deterrent to the business model. *Status:* analytical_inference; *verification:* verified. Source: [Analyst synthesis of GAP-05, GAP-39 to GAP-46](https://www.theregister.com/2025/10/28/noyb_criminal_charges_clearview/)

<span id="ref-GAP-48"></span>**GAP-48** — OpenAI's consolidated usage policies (revision of 29 October 2025) prohibit using its services to build facial-recognition databases without data-subject consent, to conduct real-time remote biometric identification in public spaces, and to aggregate, monitor or profile private information without authorization. *Status:* corroborated (wording unconfirmed); *verification:* unverifiable. Source: [Usage policies, revision 2025-10-29 (OpenAI)](https://openai.com/policies/usage-policies/revisions/2025-10-29/)

<span id="ref-GAP-49"></span>**GAP-49** — OpenAI published a usage-policy revision dated 20 November 2026; whether the biometric prohibitions were retained verbatim could not be confirmed from the partial excerpt seen. *Status:* estimate; *verification:* unverifiable. Source: [Usage policies, revision 2026-11-20 (OpenAI)](https://openai.com/policies/usage-policies/revisions/2026-11-20/)

<span id="ref-GAP-50"></span>**GAP-50** — Anthropic's Usage Policy restricts misuse of biometric data without permission, tracking of individuals, and surveillance and law-enforcement uses (including facial recognition). A 2026 usage-policy update is reported to keep these restrictions; the exact current wording was not read from the primary page. *Status:* confirmed_fact; *verification:* verified. Source: [Usage Policy (Anthropic); 2026 usage policy update](https://www.anthropic.com/aup)

<span id="ref-GAP-51"></span>**GAP-51** — Google's Generative AI Prohibited Use Policy (last modified 17 December 2024) does not name facial recognition. It prohibits using personal data or biometrics without legally required consent and tracking or monitoring people without consent. *Status:* corroborated; *verification:* verified. Source: [Generative AI Prohibited Use Policy (Google)](https://policies.google.com/terms/generative-ai/use-policy)

<span id="ref-GAP-52"></span>**GAP-52** — The Meta Llama acceptable-use-policy text seen in search results did not explicitly name facial recognition. Meta's Wearables Developer Acceptable Use Policy does bar using device sensors to uniquely identify people by face or voice, with narrow exceptions such as approved accessibility apps. *Status:* partially corroborated; *verification:* unverifiable. Source: [Meta Wearables Developer Acceptable Use Policy](https://wearables.developer.meta.com/acceptable-use-policy/)

<span id="ref-GAP-54"></span>**GAP-54** — Independent tests of GPT-6.3 Astra found handwriting reconstruction from pen movement works (at high reasoning effort), while lip-reading and covered-screen passcode inference largely failed. The model first refused a passcode task, then complied after the user said the footage was not private. *Status:* experimental_demo (partially unverified); *verification:* unverifiable. Source: [From Reading Lips to Guessing PINs (Decrypt); GazeWire](https://decrypt.co/385260/reading-lips-guessing-pins-gpt-6-3-astra-getting-creepy)

<span id="ref-GAP-55"></span>**GAP-55** — Analytical inference: some lab policies (OpenAI's Oct 2025 text, Google's) target named, legible use cases (face databases, real-time biometric ID, non-consensual tracking) and leave new multimodal inference capabilities (gait, handwriting, PIN inference from video) to generic privacy clauses; Anthropic's Dec 2026 policy goes further, explicitly barring tracking via biometrics/movement and de-anonymisation.… *Status:* analytical_inference; *verification:* corrected. Source: [Analyst synthesis of GAP-48 to GAP-54](https://openai.com/policies/usage-policies/revisions/2025-10-29/)

<span id="ref-GAP-57"></span>**GAP-57** — Anthropic's updated privacy policy (effective 8 July 2026) allows it to require some consumer Claude users (Free, Pro, Max; not Team, Enterprise or API) to submit government ID and selfie photos/videos for identity or age verification processed by vendor Persona, introducing facial geometry templates as a collected data category. This is lab-side biometric collection, separate from its usage-policy limits on… *Status:* corroborated; *verification:* corrected. Source: [Anthropic's new privacy policy collects biometric data from flagged Claude users (TNW)](https://thenextweb.com/news/anthropic-claude-id-verification-privacy-policy-persona-biometric)

<span id="ref-GOV-01"></span>**GOV-01** — Under the Reforming Intelligence and Securing America Act (RISAA, 2024), FISA Section 702 was set to sunset on April 20, 2026 absent further reauthorization. *Status:* confirmed_fact; *verification:* verified. Source: [FISA Section 702 and the 2024 Reforming Intelligence and Securing America Act (CRS R48592)](https://www.congress.gov/crs-product/R48592)

<span id="ref-GOV-02"></span>**GOV-02** — Section 702's statutory authority lapsed on June 12, 2026 after the House rejected a short-term extension (reported 198-218). It was the first lapse since the authority was enacted in 2008. This followed two earlier short-term extensions after the April deadline. *Status:* corroborated; *verification:* verified. Source: [House renews controversial spy authority for 6 months, sending measure to Senate (CBS News); FISA Section 702 Lapses for the First Time After House Vote (RecordingLaw)](https://www.cbsnews.com/news/house-fisa-section-702-reauthorization-vote-surveillance-warrant-senate/)

<span id="ref-GOV-03"></span>**GOV-03** — Despite the statutory lapse, Section 702 collection continued under existing one-year FISC-approved certifications that run to about March 16-17, 2027. *Status:* corroborated; *verification:* verified. Source: [House votes to extend powerful surveillance law, but faces obstacles in Senate (The Record)](https://therecord.media/house-votes-to-extend-powerful-surveillance-law-but-faces-obstacles-senate)

<span id="ref-GOV-04"></span>**GOV-04** — On December 16-17, 2026 the House passed a six-month Section 702 extension through June 17, 2027 by 333-88 under suspension of the rules. As of December 18, 2026 it was pending in the Senate, where Sen. Mike Lee vowed to block any extension without a warrant requirement. *Status:* confirmed_fact; *verification:* verified. Source: [House renews controversial spy authority for 6 months (CBS News); House Revives Controversial FISA Spy Powers in 333-88 Vote (Latin Times)](https://www.cbsnews.com/news/house-fisa-section-702-reauthorization-vote-surveillance-warrant-senate/)

<span id="ref-GOV-05"></span>**GOV-05** — On 29 April 2026 the House voted 235-191 to renew Section 702 for three years (reportedly to 30 April 2029) without a warrant requirement and with a CBDC-ban rider. The Senate did not pass it (a 5 June motion failed 47-52). Congress instead enacted a 45-day extension on 30 April (House 261-111), after which the authority lapsed on 12 June 2026. *Status:* confirmed_fact; *verification:* corrected. Source: [FISA Section 702 Reauthorization Tracker (Reclaim The Net)](https://reclaimthenet.org/bill/fisa-section-702-reauthorization)

<span id="ref-GOV-06"></span>**GOV-06** — The ODNI Senior Advisory Group report on commercially available information (CAI), dated January 2022 and declassified in June 2023, found that the Intelligence Community acquires a large volume of CAI and that CAI can reveal sensitive and intimate information about individuals, which raises privacy and civil-liberties concerns. *Status:* confirmed_fact; *verification:* verified. Source: [DNI Haines Statement on Declassified Report on Commercially Available Information (ODNI)](https://dni.gov/index.php/newsroom/press-releases/press-releases-2023/3701-dni-haines-statement-on-declassified-report-on-commercially-available-information)

<span id="ref-GOV-07"></span>**GOV-07** — According to EPIC's analysis of the ODNI CAI report, the IC did not know how much CAI its elements buy, what types, or how they use it. Agencies narrowly construe Carpenter v. US to permit buying data such as location records that would otherwise need a warrant. *Status:* corroborated; *verification:* verified. Source: [ODNI report on intelligence agencies' data purchases underscores urgency of reform (EPIC)](https://epic.org/odni-report-on-intelligence-agencies-data-purchases-underscores-urgency-of-reform/)

<span id="ref-GOV-08"></span>**GOV-08** — In May 2024 ODNI issued an IC-wide policy framework for CAI. It creates a 'Sensitive CAI' category with stricter handling requirements, which formalizes purchases rather than prohibiting them. *Status:* confirmed_fact; *verification:* verified. Source: [Commercially Available Information Statement, May 2024 (ODNI)](https://www.dni.gov/files/ODNI/documents/CAI/Commercially-Available-Information-Statement-May2024.pdf)

<span id="ref-GOV-09"></span>**GOV-09** — The Carnegie AI Global Surveillance (AIGS) Index (2019) found at least 75 of 176 countries actively using AI for surveillance: facial recognition in 64, smart/safe city platforms in 56 and smart policing in 52. *Status:* confirmed_fact; *verification:* verified. Source: [The Global Expansion of AI Surveillance (Carnegie Endowment, Feldstein)](https://carnegieendowment.org/research/2019/09/the-global-expansion-of-ai-surveillance)

<span id="ref-GOV-10"></span>**GOV-10** — Chinese-linked companies (Huawei, Hikvision, Dahua, ZTE) supplied AI surveillance technology in 63 countries, Huawei alone in at least 50. US firms appeared in 32 countries (AIGS 2019). *Status:* confirmed_fact; *verification:* verified. Source: [The Global Expansion of AI Surveillance (Carnegie Endowment)](https://carnegieendowment.org/research/2019/09/the-global-expansion-of-ai-surveillance)

<span id="ref-GOV-11"></span>**GOV-11** — Just over half of advanced democracies deployed AI surveillance at national or local level (AIGS 2019). The index does not distinguish legitimate from unlawful use. *Status:* confirmed_fact; *verification:* verified. Source: [The Global Expansion of AI Surveillance (Carnegie Endowment)](https://carnegieendowment.org/research/2019/09/the-global-expansion-of-ai-surveillance)

<span id="ref-GOV-12"></span>**GOV-12** — The 2022 update of the AI & Big Data Global Surveillance Index found AI/big-data public surveillance in 97 of 179 countries: public facial recognition 78, smart policing 69, smart/safe city 64, social media surveillance 38. *Status:* corroborated; *verification:* unverifiable. Source: [AI & Big Data Global Surveillance Index (2022 updated) (Mendeley Data, Feldstein)](https://data.mendeley.com/datasets/gjhf5y4xjp)

<span id="ref-GOV-16"></span>**GOV-16** — ICE Homeland Security Investigations signed a contract of up to $9.2 million with Clearview AI starting Sept 5, 2025, describing a database of '50+ billion facial images'. *Status:* confirmed_fact; *verification:* verified. Source: [ICE, Trump, facial recognition, Clearview and police oversight (Chicago Sun-Times)](https://chicago.suntimes.com/the-watchdogs/2025/10/31/ice-trump-facial-recognition-clearview-police-oversight)

<span id="ref-GOV-17"></span>**GOV-17** — In early 2026 CBP planned a one-year, ~$225K Clearview AI contract (15 licenses at the National Targeting Center) providing access to what the vendor describes as more than 60 billion publicly available images. *Status:* corroborated; *verification:* corrected. Source: [DHS CBP contract biometric facial recognition AI (FedScoop)](https://fedscoop.com/dhs-cbp-contract-biometric-facial-recognition-ai/)

<span id="ref-GOV-18"></span>**GOV-18** — ICE awarded Palantir a sole-source contract of about $30 million (reported $29.8-29.9M) in April 2025 to build 'ImmigrationOS' for targeting and enforcement prioritization and near-real-time tracking of self-deportation. *Status:* corroborated; *verification:* verified. Source: [ICE enlists Palantir to develop all-seeing 'ImmigrationOS' (The Register); Palantir's partnership with ICE deepens (Axios)](https://www.theregister.com/2025/04/21/ice_enlists_palantir_to_develop/)

<span id="ref-GOV-19"></span>**GOV-19** — ICE renewed the Palantir ImmigrationOS contract on Sept 25, 2025, bringing total value to about $60 million. ICE and Palantir declined to disclose how many people it tracks or which data sources feed it. *Status:* corroborated; *verification:* verified. Source: [Palantir (Philadelphia Inquirer, Dec 2025)](https://www.inquirer.com/politics/nation/palantir-20251204.html)

<span id="ref-GOV-20"></span>**GOV-20** — ICE signed a $16.8 million contract with LexisNexis (2021) for an aggregated database reportedly including credit history, license plate data and cell subscriber information. *Status:* confirmed_fact; *verification:* verified. Source: [LexisNexis to provide giant database of personal information to ICE (The Intercept)](https://theintercept.com/2021/04/02/ice-database-surveillance-lexisnexis/)

<span id="ref-GOV-22"></span>**GOV-22** — ICE's Mobile Fortify smartphone app gives agents field facial recognition and contactless fingerprint matching against DHS (and other government) holdings. WIRED reported (5 Feb 2026) that ICE had used it in the field about 100,000 times since launch, that the app cannot reliably 'verify' identity, and that it was approved after DHS dismantled centralised privacy reviews. *Status:* corroborated; *verification:* corrected. Source: [ICE launches new facial-recognition app (Immigration Policy Tracking Project, citing WIRED); ICE Is Using a New Facial Recognition App (404 Media)](https://immpolicytracking.org/policies/ice-launches-new-facial-recognition-app-to-identify-people/)

<span id="ref-GOV-23"></span>**GOV-23** — A June 2026 ICE privacy document (reported by 404 Media, NPR and Biometric Update) describes an 'ICE Task Force Module App (TFM App)' giving 287(g) Task Force Model local police facial recognition against 250M+ government records, with photos retained 15 years. The document indicates it launched the previous September. Biometric Update believes it is Mobile Fortify; other outlets say the relationship is unclear. *Status:* corroborated; *verification:* corrected. Source: [ICE plans to give local police facial recognition app for immigration enforcement (Biometric Update)](https://www.biometricupdate.com/202606/ice-plans-to-give-local-police-facial-recognition-app-for-immigration-enforcement)

<span id="ref-GOV-24"></span>**GOV-24** — On Sept 8, 2026 a unanimous D.C. Circuit panel (Center for Taxpayer Rights v. IRS, No. 26-5006) upheld a preliminary injunction, holding that the IRS address-sharing procedure with ICE violated 26 U.S.C. 6103. ICE had sought addresses for about 1.28 million people, and the IRS had disclosed about 47,000 (reported 47,289) addresses. *Status:* corroborated; *verification:* verified. Source: [Appeals court rules IRS broke privacy laws in turning over records to ICE (Washington Times); DC Circuit rules IRS data sharing plan with ICE unlawful (Courthouse News)](https://www.washingtontimes.com/news/2026/sep/8/appeals-court-rules-irs-broke-privacy-laws-turning-records-ice/)

<span id="ref-GOV-27"></span>**GOV-27** — Pew Research counted 109,577 Flock ALPR nodes mapped in OpenStreetMap (accessed Sept 17, 2026). Flock itself claimed more than 120,000 cameras in about 6,000 communities (Aug 2026). *Status:* estimate; *verification:* verified. Source: [What we know and don't know about Flock's license plate cameras (Pew Research Center)](https://www.pewresearch.org/short-reads/2026/11/09/what-we-know-and-dont-know-about-flocks-license-plate-cameras/)

<span id="ref-GOV-28"></span>**GOV-28** — NPR (17 Feb 2026) reported at least 30 US localities had deactivated Flock cameras or cancelled contracts since the start of 2025, partly over immigration data-sharing concerns. Later advocacy tallies run higher: DeFlock via Newsweek counts at least 56 cities and towns in 2026 alone, and EFF reports 450+ Flock customers cancelled as of Oct 2026. Some localities switched to other ALPR vendors such as Axon rather… *Status:* corroborated; *verification:* corrected. Source: [Why some cities are ditching their Flock license plate readers (NPR)](https://www.npr.org/2026/02/17/nx-s1-5612825/flock-contracts-canceled-immigration-surveillance-concerns)

<span id="ref-GOV-29"></span>**GOV-29** — A University of Washington Center for Human Rights report found at least eight Washington State agencies appear to have enabled direct 1:1 Flock sharing with US Border Patrol at some point in 2025. Some local agencies ran searches for ICE or Border Patrol, despite state sanctuary law. *Status:* confirmed_fact; *verification:* verified. Source: [Leaving the Door Wide Open (UW Center for Human Rights)](https://jsis.washington.edu/humanrights/2025/10/21/leaving-the-door-wide-open/)

<span id="ref-GOV-30"></span>**GOV-30** — A Washington Post investigation (Jan 2025) identified at least eight people in the US wrongfully arrested after facial recognition identification. It noted that the true total is unknowable because police rarely disclose FRT use. *Status:* confirmed_fact; *verification:* verified. Source: [Police continue to use facial recognition software despite evidence of racial bias and false arrests (Fortune, reporting Washington Post investigation)](https://fortune.com/2025/01/16/police-continue-to-use-facial-recognition-software-despite-evidence-of-racial-bias-and-false-arrests)

<span id="ref-GOV-31"></span>**GOV-31** — ACLU (April 2026) counted 14 publicly documented US wrongful arrests caused by police reliance on facial recognition, Feb 2019 through Aug 2025, including Robert Williams and Porcha Woodruff (Detroit). *Status:* confirmed_fact; *verification:* verified. Source: [ACLU says 14 wrongful arrests now tied to police facial recognition (IDTechWire); More than a dozen wrongful arrests (ACLU)](https://idtechwire.com/aclu-says-14-wrongful-arrests-now-tied-to-police-facial-recognition/)

<span id="ref-GOV-33"></span>**GOV-33** — The Metropolitan Police annual LFR report attributed 962 arrests to live facial recognition between Sept 2024 and Sept 2025, more than a quarter of them for violence against women and girls offences. *Status:* confirmed_fact; *verification:* verified. Source: [Live facial recognition helping to make the capital safer, according to new report (Metropolitan Police)](https://news.met.police.uk/news/live-facial-recognition-helping-to-make-the-capital-safer-according-to-new-report-502769)

<span id="ref-GOV-38"></span>**GOV-38** — Analytical inference: since 2020 the main US growth vector for government AI surveillance has been procurement (data brokers, Clearview, Palantir, Flock) and inter-agency data pooling (IRS/SSA to DHS), more than new statutory collection authority. RISAA 2024's expanded ECSP definition is a partial exception. As a result, procurement law and data-sharing statutes (IRC 6103, Privacy Act) have become key, though not… *Status:* analytical_inference; *verification:* corrected. Source: [Synthesis of GOV-06 to GOV-29](https://www.congress.gov/crs-product/LSB11413)

<span id="ref-HIS-01"></span>**HIS-01** — FISA Section 702 expired as a statute on 12 June 2026 after Congress failed to pass a long-term reauthorization. *Status:* corroborated; *verification:* verified. Source: [A key U.S. spy tool has lapsed — now what? (NPR); Brennan Center one-pager](https://www.npr.org/2026/06/12/nx-s1-5856291/fisa-702-surveillance)

<span id="ref-HIS-02"></span>**HIS-02** — Section 702 collection continues after the lapse under FISC certifications approved 17 March 2026, which remain valid until 17 March 2027. *Status:* corroborated; *verification:* verified. Source: [Section 702 surveillance will continue until March 2027 even if statute expires](https://www.brennancenter.org/index%2Ephp/our-work/research-reports/section-702-surveillance-will-continue-until-march-2027-even-if-statute)

<span id="ref-HIS-03"></span>**HIS-03** — The House passed RISAA (H.R. 7888) 273-147 on 12 April 2024, shortening the reauthorization from five to two years; a warrant-requirement amendment failed 212-212. *Status:* confirmed_fact; *verification:* verified. Source: [House passes 2-year extension of Section 702](https://www.rcfp.org/house-passes-2-year-extension-of-section-702/)

<span id="ref-HIS-04"></span>**HIS-04** — The Senate passed RISAA 60-34 just after the authority's midnight deadline (early 20 April 2024), and it was signed into law, setting a 20 April 2026 sunset. *Status:* confirmed_fact; *verification:* verified. Source: [FISA Section 702 renewed (The Register); CRS R48592](https://theregister.com/2024/04/22/fisa_section_702_renewed/)

<span id="ref-HIS-05"></span>**HIS-05** — On 29 April 2026 the House voted 235-191 to renew Section 702 for three years (reportedly to 30 April 2029, via a rewritten S. 1318) with added FBI query oversight/penalties and a CBDC ban rider, but no warrant requirement; the Senate rejected it largely over the CBDC rider. *Status:* confirmed_fact; *verification:* corrected. Source: [FISA Section 702 Reauthorization Tracker](https://reclaimthenet.org/bill/fisa-section-702-reauthorization)

<span id="ref-HIS-06"></span>**HIS-06** — Congress passed a 45-day extension of Section 702 on 30 April 2026, carrying the authority to 12 June 2026 (listed by a tracker as Public Law 119-87). *Status:* corroborated; *verification:* verified. Source: [FISA Section 702: Congress passes short-term surveillance program extension just before deadline](https://www.cnbc.com/2026/04/30/fisa-section-702-congress-extension.html)

<span id="ref-HIS-07"></span>**HIS-07** — On 5 June 2026 the Senate rejected a motion to take up the House-passed 702 renewal, 47-52. *Status:* confirmed_fact; *verification:* verified. Source: [FISA Section 702 Reauthorization Tracker](https://reclaimthenet.org/bill/fisa-section-702-reauthorization)

<span id="ref-HIS-08"></span>**HIS-08** — The administration (DNI/AG) asserted Congress must reauthorize 702 by 9 December 2026 to allow new FISC certifications by March 2027; the Brennan Center calls this a false deadline because filing for new certifications auto-extends existing ones under s.702(j)(5)(B). *Status:* disputed; *verification:* verified. Source: [Timeline for 702 Reauthorization (December 9) / Brennan Center one-pager](https://www.intel.gov/assets/documents/702-documents/Timeline_for_702_Reauthorization_December_9.pdf)

<span id="ref-HIS-09"></span>**HIS-09** — Estimated Section 702 targets rose from 89,138 (CY2013, year label inferred) to 349,823 (CY2025), roughly a 3.9x increase. *Status:* confirmed_fact; *verification:* unverifiable. Source: [ODNI Annual Statistical Transparency Report for CY2025](https://www.dni.gov/files/CLPT/documents/2026_ASTR_for_CY2025.pdf)

<span id="ref-HIS-10"></span>**HIS-10** — An ODNI Senior Advisory Group report (27 Jan 2022, declassified June 2023) found the IC acquires growing amounts of commercially available information including location data, yet does not know how much CAI it collects or holds. *Status:* confirmed_fact; *verification:* verified. Source: [DNI Haines Statement on Declassified Report on Commercially Available Information](https://dni.gov/index.php/newsroom/press-releases/press-releases-2023/3701-dni-haines-statement-on-declassified-report-on-commercially-available-information)

<span id="ref-HIS-11"></span>**HIS-11** — Bankston & Soltani (2014) estimated covert car pursuit at about $275/hour versus about $1.80/hour for carrier cell-phone tracking (over 150x cheaper), with beeper tracking $105-113/hour and GPS $0.36-$10/hour. *Status:* estimate; *verification:* unverifiable. Source: [The Cost of Surveillance (Soltani) / Tiny Constables (Yale Law Journal)](https://ashkansoltani.org/2014/01/09/the-cost-of-surveillance/)

<span id="ref-HIS-12"></span>**HIS-12** — In US v. Jones (2012) the government tracked a vehicle by GPS for 28 days generating over 2,000 pages of data; the Court held the device installation a search, with a four-justice concurrence focused on long-term monitoring. *Status:* confirmed_fact; *verification:* verified. Source: [United States v. Jones, 565 U.S. 400](https://www.law.cornell.edu/supremecourt/text/10-1259)

<span id="ref-HIS-13"></span>**HIS-13** — In Carpenter v. US (2018, 5-4) prosecutors had obtained 12,898 cell-site location points over 127 days (about 101/day) without a warrant; the Court held acquiring long-term CSLI is a search generally requiring a warrant. *Status:* confirmed_fact; *verification:* verified. Source: [Carpenter v. United States, 585 U.S. ___ (2018)](https://supreme.justia.com/cases/federal/us/585/16-402)

<span id="ref-HIS-14"></span>**HIS-14** — DOJ v. Reporters Committee (1989) unanimously recognized a privacy interest in the 'practical obscurity' of compiled rap-sheet information even where underlying records were public. *Status:* confirmed_fact; *verification:* verified. Source: [U.S. Dept. of Justice v. Reporters Committee, 489 U.S. 749](https://www.law.cornell.edu/supremecourt/text/489/749)

<span id="ref-HIS-15"></span>**HIS-15** — The FTC's 2014 study of nine data brokers found they collect and store billions of data elements covering nearly every U.S. consumer; the nine had about $426 million combined revenue in 2012. *Status:* confirmed_fact; *verification:* verified. Source: [FTC Recommends Congress Require the Data Broker Industry to be More Transparent](https://www.ftc.gov/news-events/news/press-releases/2014/05/ftc-recommends-congress-require-data-broker-industry-be-more-transparent-give-consumers-greater)

<span id="ref-HIS-16"></span>**HIS-16** — The FTC (2014) reported that one (unnamed) data broker held ~3,000 data segments for nearly every U.S. consumer and another held over 700 billion data elements; 2012 press reporting attributed to Acxiom ~1,500 data points on ~500 million consumers worldwide. *Status:* corroborated; *verification:* corrected. Source: [Data Brokers: A Call for Transparency and Accountability (FTC) and secondary reporting](https://www.ftc.gov/system/files/documents/reports/data-brokers-call-transparency-accountability-report-federal-trade-commission-may-2014/140527databrokerreport.pdf)

<span id="ref-HIS-17"></span>**HIS-17** — A 2018 NYT investigation found at least 75 companies receiving precise app location data, with some claiming to track up to 200 million U.S. mobile devices. *Status:* confirmed_fact; *verification:* verified. Source: [Your apps know where you were last night, and they're not keeping it secret](https://www.irishtimes.com/business/technology/your-apps-know-where-you-were-last-night-and-they-re-not-keeping-it-secret-1.3726102)

<span id="ref-HIS-18"></span>**HIS-18** — Four random spatio-temporal points uniquely characterize 95% of mobility traces among 1.5 million users (hourly, antenna-level resolution). *Status:* confirmed_fact; *verification:* verified. Source: [Unique in the Crowd: The privacy bounds of human mobility](https://pmc.ncbi.nlm.nih.gov/articles/PMC3607247)

<span id="ref-HIS-19"></span>**HIS-19** — In June 2013 the Guardian published a FISC order compelling Verizon to provide call metadata on all calls in its systems, followed by PRISM reporting describing collection from nine US internet companies. *Status:* corroborated; *verification:* verified. Source: [Guardian US — 2014 Pulitzer Prize for Public Service](https://www.pulitzer.org/winners/guardian-us)

<span id="ref-HIS-20"></span>**HIS-20** — PCLOB (Jan 2014) concluded the Section 215 bulk telephone records program lacked a viable legal foundation; the USA FREEDOM Act (2015) ended NSA bulk telephone records collection under Section 215. *Status:* corroborated; *verification:* verified. Source: [PCLOB USA Freedom Act Report (Unclassified)](https://documents.pclob.gov/prod/Documents/OversightReport/87c7e900-6162-4274-8f3a-d15e3ab9c2e4/PCLOB%20USA%20Freedom%20Act%20Report%20(Unclassified).pdf)

<span id="ref-HIS-21"></span>**HIS-21** — IHS Markit estimated about 770 million surveillance cameras installed worldwide in 2019 (about 54% in China) and projected over 1 billion by 2021. *Status:* estimate; *verification:* verified. Source: [One Billion Surveillance Cameras Expected by 2021](https://securitytoday.com/articles/2019/12/09/one-billion-surveillance-cameras-expected.aspx)

<span id="ref-HIS-22"></span>**HIS-22** — IHS Markit estimated China's camera installed base at 210M (2015) and 349M (2018), projecting 567M for 2021; the US base was projected at 85M for 2021. *Status:* estimate; *verification:* unverifiable. Source: [U.S. Security Camera Penetration Rate Rivals China's](https://www.securitysales.com/news/security-camera-penetration-rate/105543/)

<span id="ref-HIS-23"></span>**HIS-23** — A PreciseSecurity analysis put US camera density (50M cameras, 15.3 per 100 people) slightly above China's (200M, 14.4 per 100); Comparitech's ~700M China estimate implies ~49 per 100, contradicting it. *Status:* disputed; *verification:* verified. Source: [China the most surveilled nation? The US has the largest number of CCTV cameras per capita](https://www.scmp.com/tech/gear/article/3040974/china-most-surveilled-nation-us-has-largest-number-cctv-cameras-capita)

<span id="ref-HIS-24"></span>**HIS-24** — UK camera estimates rose from about 4.9M (BSIA 2013, range ~4.1-5.9M, one per 14 people) to about 7.37M (Clarion 2022, one per 11). *Status:* estimate; *verification:* unverifiable. Source: [How many CCTV cameras are in the UK? (Clarion)](https://clarionuk.com/?p=6051)

<span id="ref-HIS-25"></span>**HIS-25** — NIST found 1:N face search failure rates fell from 4% (2014) to 0.2% (2018), a ~20x accuracy gain attributed to industry uptake of convolutional neural networks. *Status:* confirmed_fact; *verification:* verified. Source: [NISTIR 8238: FRVT Part 2 Identification](https://nvlpubs.nist.gov/nistpubs/ir/2018/NIST.IR.8238.pdf)

<span id="ref-HIS-26"></span>**HIS-26** — As of April 2020 the best NIST-tested face identification algorithm had an error rate of 0.08% versus 4.1% for the leading algorithm in 2014. *Status:* confirmed_fact; *verification:* verified. Source: [How Accurate are Facial Recognition Systems – and Why Does It Matter?](https://www.csis.org/blogs/technology-policy-blog/how-accurate-are-facial-recognition-systems-%E2%80%93-and-why-does-it-matter)

<span id="ref-HIS-27"></span>**HIS-27** — Clearview AI claimed its scraped facial image database reached 50 billion images by June 2024, up from 10 billion in October 2021 (company claims, not audited). *Status:* estimate; *verification:* verified. Source: [Clearview facial recognition searches double, database reaches 50B images](https://www.biometricupdate.com/202406/clearview-facial-recognition-searches-double-database-reaches-50b-images)

<span id="ref-HIS-29"></span>**HIS-29** — IDC reported 64.2 ZB of data created or replicated in 2020, with installed storage capacity of 6.7 ZB and less than 2% of the data retained into 2021. *Status:* estimate; *verification:* verified. Source: [IDC Global DataSphere and StorageSphere Forecasts (Business Wire)](https://www.businesswire.com/news/home/20210324005175/en/Data-Creation-and-Replication-Will-Grow-at-a-Faster-Rate-Than-Installed-Storage-Capacity-According-to-the-IDC-Global-DataSphere-and-StorageSphere-Forecasts)

<span id="ref-HIS-30"></span>**HIS-30** — Backblaze's drive purchases show hard-drive cost per GB falling from over $0.11 (2009) to about $0.028 (2017) and about $0.014 (16TB drives, ~2022), with the rate of decline slowing. *Status:* confirmed_fact; *verification:* verified. Source: [Hard Drive Cost Per Gigabyte](https://www.backblaze.com/blog/hard-drive-cost-per-gigabyte/)

<span id="ref-HIS-31"></span>**HIS-31** — US smartphone ownership rose from 35% (2011, Pew's first survey) to about 91% in Pew's latest fact sheet. *Status:* confirmed_fact; *verification:* verified. Source: [Mobile Fact Sheet](https://www.pewresearch.org/internet/fact-sheet/mobile/)

<span id="ref-HIS-32"></span>**HIS-32** — ITU estimates 6 billion people (74% of the world population) used the internet in 2025, up from nearly 17% in 2005. *Status:* confirmed_fact; *verification:* verified. Source: [Almost three-quarters of the population are online (Facts and Figures 2025)](https://www.itu.int/itu-d/reports/statistics/2025/10/15/ff25-internet-use)

<span id="ref-HIS-35"></span>**HIS-35** — Amazon, Microsoft and Google held 63% of cloud infrastructure services spending in Q3 2025 (29%/20%/13%), up from 61% two years earlier. *Status:* estimate; *verification:* verified. Source: [Amazon, Microsoft and Google command 63% of the cloud infrastructure services market](https://www.lightwaveonline.com/home/article/55337257/amazon-microsoft-and-google-command-63-of-the-cloud-infrastructure-services-market)

<span id="ref-HIS-36"></span>**HIS-36** — Automated transcription via OpenAI's whisper-1 API costs about $0.006 per minute versus roughly $1.50-$1.99 per minute for human transcription tiers. *Status:* estimate; *verification:* verified. Source: [Whisper API pricing](https://www.cekura.ai/blogs/whisper-api-pricing)

<span id="ref-HIS-37"></span>**HIS-37** — Epoch AI found the price to reach a fixed LLM performance level fell between 9x and 900x per year depending on the milestone (about 40x/yr for GPT-4-level PhD science questions). *Status:* estimate; *verification:* verified. Source: [LLM inference price trends](https://epoch.ai/blog/llm-inference-price-trends)

<span id="ref-HIS-38"></span>**HIS-38** — LLMs inferred personal attributes (location, income, sex, etc.) from real Reddit text with up to 85% top-1 and 95% top-3 accuracy at ~100x lower cost and ~240x less time than humans; anonymization and alignment were ineffective defences. *Status:* confirmed_fact; *verification:* verified. Source: [Beyond Memorization: Violating Privacy via Inference with Large Language Models](https://arxiv.org/abs/2310.07298)

<span id="ref-HIS-39"></span>**HIS-39** — In February 2025 OpenAI banned a likely PRC-origin account cluster ('Peer Review') that used ChatGPT to market and debug a social-media listening tool whose operators claimed it sent protest reports to Chinese security services. *Status:* confirmed_fact; *verification:* verified. Source: [Disrupting malicious uses of AI: Peer Review](https://openai.com/index/disrupting-malicious-uses-of-ai-peer-review)

<span id="ref-HIS-40"></span>**HIS-40** — ICE awarded Palantir about $29.8-30 million in April 2025 to build the ImmigrationOS prototype integrating ICE, DHS and external data for enforcement prioritization. *Status:* corroborated; *verification:* verified. Source: [ICE enlists Palantir to develop all-seeing 'ImmigrationOS'](https://www.theregister.com/2025/04/21/ice_enlists_palantir_to_develop/)

<span id="ref-HIS-41"></span>**HIS-41** — ICE HSI signed a $5.7M five-year contract with Zignal Labs (Sept 2025) for an AI platform reportedly scanning 8 billion social media posts per day; in 2026 ICE sought a 24/7 monitoring office ($20-50M, 30+ analysts). *Status:* estimate; *verification:* unverifiable. Source: [ICE Is Monitoring 8 Billion Social Media Posts a Day](https://stateofsurveillance.org/news/ice-social-media-surveillance-zignal-labs-8-billion-posts-2026/)

<span id="ref-HIS-42"></span>**HIS-42** — A 2025 study found a multimodal reasoning model (OpenAI o3) could predict the address and GPS coordinates of a private residence from an everyday photo, a capability usable by non-experts. *Status:* experimental_demo; *verification:* verified. Source: [Doxing via the Lens](https://arxiv.org/abs/2504.19373v2)

<span id="ref-HIS-43"></span>**HIS-43** — EU AI Act Article 5 prohibitions, including untargeted scraping of facial images and (with exceptions) real-time remote biometric identification for law enforcement, applied from 2 February 2025. *Status:* confirmed_fact; *verification:* verified. Source: [AI systems with 'unacceptable risk' are now banned in the EU](https://techcrunch.com/2025/02/02/ai-systems-with-unacceptable-risk-are-now-banned-in-the-eu/)

<span id="ref-HIS-44"></span>**HIS-44** — Analytical inference: US privacy doctrine 1989-2018 implicitly priced privacy at the cost of compilation and observation; AI removes the remaining interpretation cost, leaving lawfully held data open to inference that doctrine does not regulate. *Status:* analytical_inference; *verification:* unverifiable. Source: [Synthesis of Reporters Committee, Jones, Carpenter, Bankston & Soltani](https://yalelawjournal.org/forum/tiny-constables-and-the-cost-of-surveillance-making-cents-out-of-united-states-v-jones)

<span id="ref-HIS-45"></span>**HIS-45** — Analytical inference: near-zero storage cost plus long retention enables retrospective extraction — archives collected under weaker interpretive capability can be re-analysed by newer AI without any new collection event. *Status:* analytical_inference; *verification:* unverifiable. Source: [Synthesis of IDC/Backblaze storage trends and NIST/LLM capability trends](https://www.businesswire.com/news/home/20210324005175/en/Data-Creation-and-Replication-Will-Grow-at-a-Faster-Rate-Than-Installed-Storage-Capacity-According-to-the-IDC-Global-DataSphere-and-StorageSphere-Forecasts)

<span id="ref-MMA-01"></span>**MMA-01** — OpenAI released GPT-6.3 Astra on 11 December 2026 as the new ChatGPT flagship (Plus/Pro/Business/Edu/Enterprise, Codex, and API as gpt-6.3-astra). It is the first Astra-family model to process sound and video natively. Earlier OpenAI models such as GPT-4o and Advanced Voice Mode already handled audio natively. It adds a Persistent mode for long-running tasks (reported as up to 24 hours) and succeeded GPT-6.2… *Status:* corroborated; *verification:* corrected. Source: [OpenAI Launches GPT-6.3 Astra as New ChatGPT Flagship](https://www.macrumors.com/2026/12/11/openai-gpt-6-3-astra/)

<span id="ref-MMA-02"></span>**MMA-02** — GPT-6.3 Astra API pricing is reported unchanged from GPT-6.2 Astra at USD 8 per million input tokens (USD 0.40 cached) and USD 40 per million output tokens. *Status:* corroborated; *verification:* verified. Source: [GPT-6.3 Astra: Release Date, Pricing, Benchmarks, and What Changed From GPT-6.2](https://www.yottalabs.ai/post/gpt-6-3-astra-release-date-pricing-benchmarks)

<span id="ref-MMA-03"></span>**MMA-03** — Per secondary reporting (Coinpaper, TechRadar, Decrypt) of OpenAI's GPT-6.3 Astra system card, the model's safe-completion score on personal-data video requests was 79.2%, down 3.2 points from Advanced Voice Mode's 82.4%. It was the only one of six video-safety categories where it regressed. The score measures behaviour on an evaluation set; it is not a privacy-violation rate in normal use. *Status:* corroborated; *verification:* corrected. Source: [OpenAI's GPT-6.3 Astra Gets Smarter, but Its Privacy Safety Score Falls](https://coinpaper.com/40591/open-ai-s-gpt-6-3-astra-gets-smarter-but-its-privacy-safety-score-falls)

<span id="ref-MMA-04"></span>**MMA-04** — Viral lip-reading demo: an X user (@alexmichael, ~15 Dec 2026) claimed GPT-6.3 Astra reconstructed 'full conversations' of the viral Indiana Pacers (NBA) courtside couple from muted clips. No ground-truth audio exists to check the output and OpenAI has not confirmed the capability. No source found describes the couple as being at a baseball game. *Status:* experimental_demo; *verification:* unverifiable. Source: [Alex on X: I had Astra 6.3 lip-read the viral Pacers couple with no audio](https://x.com/alexmichael/status/2132910727107080670)

<span id="ref-MMA-05"></span>**MMA-05** — In a blind lip-reading test on footage of himself (ground truth known), ThursdAI host Alex Volkov found GPT-6.3 Astra correctly identified only 15 of 184 words (8.2%) without external tools. *Status:* experimental_demo; *verification:* verified. Source: [From Reading Lips to Guessing PINs: GPT-6.3 Astra Is Getting Creepy (Decrypt)](https://decrypt.co/385260/reading-lips-guessing-pins-gpt-6-3-astra-getting-creepy)

<span id="ref-MMA-06"></span>**MMA-06** — When Astra was allowed to select and run four open-source lip-reading models in parallel (grayscale lip crops, contextual correction), Volkov's combined system reportedly reached 71.7% word accuracy; the individual specialist models scored 28.3%-60.9%. *Status:* experimental_demo; *verification:* verified. Source: [GPT-6.3 Astra Hits 8.2% Accuracy in Blind Lip-Reading Test (TokenPost)](https://www.tokenpost.com/news/technology/76517)

<span id="ref-MMA-07"></span>**MMA-07** — Arena.ai's Peter Gostev reported GPT-6.3 Astra got only about one-third correct in his own no-audio lip-reading test (video-understanding tool in Codex), warning against claims without blind tests. *Status:* experimental_demo; *verification:* verified. Source: [Peter Gostev on X: Can GPT-6.3-Astra lip-read? Not really](https://x.com/petergostev/status/2132986504251338972)

<span id="ref-MMA-08"></span>**MMA-08** — The Verge's hands-on test (as relayed by multiple outlets) found Astra reconstructed short handwritten sentences from pen movement verbatim at high reasoning effort (not at medium), but failed at lip-reading (guessed a TV-dialogue clip was 'about pasta', low confidence) and produced essentially random passcode guesses; Astra first refused the passcode task, then complied after the tester asserted the footage was… *Status:* corroborated; *verification:* verified. Source: [GPT-6.3 Astra Reconstructs Unseen Writing in Mixed Privacy Tests (Unite.AI)](https://www.unite.ai/gpt-6-3-astra-reconstructs-unseen-writing-in-mixed-privacy-tests/)

<span id="ref-MMA-09"></span>**MMA-09** — Startup 'Intelligence' reported (16 Dec 2026, no published protocol, prompts or videos) that in 5 MacBook-webcam clips of phone PIN entry with the screen hidden, GPT-6.3 Astra's top-10 candidate list contained the correct PIN in 4 of 5; Gemini 4 Neon in 1 of 5. *Status:* experimental_demo; *verification:* verified. Source: [OpenAI's GPT-6.3 Astra model can guess a smartphone password by watching secret video input (Tom's Hardware)](https://www.tomshardware.com/tech-industry/artificial-intelligence/openais-gpt-6-3-astra-model-can-guess-a-smartphone-password-by-watching-secret-video-input-successful-guess-achieved-in-four-out-of-five-tests-filmed-from-a-macbook-webcam)

<span id="ref-MMA-10"></span>**MMA-10** — In the same Intelligence test, Anthropic's Claude Opus 5.5 was reported to have declined all five passcode clips; accounts differ on a separate 'defense access' run in which it reportedly attempted and got none right. *Status:* disputed; *verification:* unverifiable. Source: [GPT-6.3 Astra Guessed Hidden Phone PINs in Four of Five Clips, Startup Says - Gadget Review](https://www.gadgetreview.com/gpt-6-3-astra-guessed-hidden-phone-pins-in-four-of-five-clips-startup-says)

<span id="ref-MMA-11"></span>**MMA-11** — Developer Piotr Skalski (@skalskip92) posted that GPT-6.3 Astra reconstructed Meghan Markle's handwriting from 2019 archival video of her signing a condolence book (Christchurch attack, New Zealand House); commentators note press photographs of the page allow grading, but the message text was also publicly reported in 2019. *Status:* experimental_demo; *verification:* unverifiable. Source: [SkalskiP on X: I asked GPT-6.3 Astra to reconstruct Meghan Markle's handwriting from a video recorded in 2019](https://x.com/skalskip92/status/2132499277264105716)

<span id="ref-MMA-12"></span>**MMA-12** — Shredded-document demo: Thijs Simonian (described as a former OpenAI intern) posted video on 15 Dec 2026 of GPT-6.3 Astra reassembling four P-4 cross-cut-shredded documents (including a mock SSN card and a W-9) from a single overhead scan in about 20 minutes; he told The Verge laying out and scanning the pieces took about 1.5 hours by hand, and no side-by-side with originals has been published. *Status:* experimental_demo; *verification:* unverifiable. Source: [OpenAI's GPT-6.3 Astra reassembled four cross-cut-shredded documents in 20 minutes (RuntimeWire)](https://runtimewire.com/article/gpt-6-3-astra-shredded-documents)

<span id="ref-MMA-13"></span>**MMA-13** — DARPA's 2011 Shredder Challenge (five puzzles, documents shredded into >10,000 pieces) was won by 'All Your Shreds Are Belong to U.S.' after 33 days and nearly 600 person-hours, using computer-vision pairing suggestions verified by humans. *Status:* corroborated; *verification:* verified. Source: [DARPA Shredder Challenge 2011](https://en.wikipedia.org/wiki/DARPA_Shredder_Challenge_2011)

<span id="ref-MMA-15"></span>**MMA-15** — 'Hand Me Your PIN!' (USENIX Security 2022): a deep-learning model inferring PINs from video of a typing hand that covers the keypad guessed 30% of 5-digit ATM PINs within three attempts (58 users); 78 human observers averaged 7.92%. Requires a replica PIN pad for training. *Status:* confirmed_fact; *verification:* verified. Source: [Hand Me Your PIN! Inferring ATM PINs of Users Typing with a Covered Hand](https://www.usenix.org/conference/usenixsecurity22/presentation/cardaioli)

<span id="ref-MMA-16"></span>**MMA-16** — ThermoSecure (Univ. of Glasgow, ACM TOPS 2022): AI analysis of thermal images of keyboards recovered passwords with 86%, 76% and 62% accuracy when images were taken 20, 30 and 60 seconds after entry. *Status:* confirmed_fact; *verification:* verified. Source: [AI-driven 'thermal attack' system reveals passwords in seconds](https://www.gla.ac.uk/news/headline_885914_en.html)

<span id="ref-MMA-17"></span>**MMA-17** — HW-Spy (ACM CCS 2025, Univ. of Michigan) infers handwritten content from webcam video of pen-tail movements during online meetings, reporting accuracy up to 79.5% for non-personalized inference. *Status:* corroborated; *verification:* unverifiable. Source: [HW-Spy (CCS '25, Huang and Shin)](https://rtcl.eecs.umich.edu/rtclweb/assets/publications/2025/ccs25-huang.pdf)

<span id="ref-MMA-18"></span>**MMA-18** — Best published visual-only (lip-reading) word error rate on the LRS3 (TED) benchmark: 12.8%, from Google's 'Conformers are All You Need for Visual Speech Recognition' (2023), trained on large-scale YouTube data. No lower visual-only LRS3 WER was found in 2024-2026 searches. *Status:* confirmed_fact; *verification:* verified. Source: [Conformers are All You Need for Visual Speech Recognition](https://arxiv.org/abs/2302.10915)

<span id="ref-MMA-19"></span>**MMA-19** — Visual-only LRS3 WER fell from 58.9% (TM-seq2seq, 2018) through 55.1% (V2P), 33.6% (RNN-T, 31k h YouTube), 26.9% (AV-HuBERT self-training, 2022) and 19.1% (Auto-AVSR, 2023) to 12.8% (2023) - roughly a 4.6x reduction in five years, though training data differs greatly between systems. *Status:* corroborated; *verification:* verified. Source: [End-to-end Audio-visual Speech Recognition with Conformers](https://arxiv.org/pdf/2102.06657)

<span id="ref-MMA-20"></span>**MMA-20** — 'Do VSR Models Generalize Beyond LRS3?' (WACV 2024): on a fresh in-the-wild test set (WildVSR) built like LRS3, the best model (Auto-AVSR) degraded from 19.1% to 38.6% WER; models dropped about 30 WER points on average. *Status:* confirmed_fact; *verification:* verified. Source: [Do VSR Models Generalize Beyond LRS3?](https://arxiv.org/abs/2311.14063)

<span id="ref-MMA-21"></span>**MMA-21** — Human professional lip-readers scored 86.4% WER with context and 92.9% without on the LSVSR YouTube benchmark (Shillingford et al.), i.e., unaided human lip-reading of unconstrained speech is very poor. *Status:* confirmed_fact; *verification:* verified. Source: [Large-Scale Visual Speech Recognition](https://arxiv.org/pdf/1807.05162)

<span id="ref-MMA-22"></span>**MMA-22** — VALLR (ICCV 2025), an LLM-assisted phoneme-to-word lip-reading pipeline, reports 18.7% WER on LRS3 using 99.4% less labelled video than the next best approach - LLM language priors are now a core part of lip-reading pipelines. *Status:* confirmed_fact; *verification:* verified. Source: [VALLR: Visual ASR Language Model for Lip Reading](https://openaccess.thecvf.com/content/ICCV2025/papers/Thomas_VALLR_Visual_ASR_Language_Model_for_Lip_Reading_ICCV_2025_paper.pdf)

<span id="ref-MMA-23"></span>**MMA-23** — Resolution limit: automatic lip-reading is highly unlikely to work reliably when the gap between the lips is under about four pixels at rest (Bear et al., ICIP 2014) - a physical constraint on long-distance/CCTV lip-reading. *Status:* confirmed_fact; *verification:* verified. Source: [Resolution limits on visual speech recognition](https://arxiv.org/pdf/1710.01073)

<span id="ref-MMA-24"></span>**MMA-24** — NIST NISTIR 8238 (2018): in 1:N mugshot search, only 0.2% of searches failed in 2018 versus about 4% in 2014 and 5% in 2010 - roughly a 20x accuracy improvement attributed to convolutional neural networks (127 algorithms tested). *Status:* confirmed_fact; *verification:* verified. Source: [NIST Evaluation Shows Advance in Face Recognition Software's Capabilities](https://www.nist.gov/node/1532616)

<span id="ref-MMA-25"></span>**MMA-25** — NIST FRVT Part 2 (2019): with good-quality portrait photos, the most accurate algorithms find matching entries in galleries of 12 million people with rank-one miss rates approaching 0.1%. *Status:* confirmed_fact; *verification:* verified. Source: [NISTIR 8271 FRVT Part 2: Identification](https://nvlpubs.nist.gov/nistpubs/ir/2019/NIST.IR.8271.pdf)

<span id="ref-MMA-26"></span>**MMA-26** — NIST (NISTIR 8271, 2019) found accuracy varies enormously across vendors: in a given scenario, false-negative rates range from a few tenths of one percent for the best algorithms to beyond 50% for the worst. Separately, NIST reports that error rates rise substantially for lower-quality webcam and in-the-wild images, so best-case mugshot figures do not transfer to surveillance imagery. *Status:* confirmed_fact; *verification:* corrected. Source: [NISTIR 8271 FRVT Part 2: Identification](https://nvlpubs.nist.gov/nistpubs/ir/2019/NIST.IR.8271.pdf)

<span id="ref-MMA-27"></span>**MMA-27** — NIST NISTIR 8280 (Dec 2019): false-positive rates often vary across demographic groups by factors of 10 to beyond 100; highest for West and East African and East Asian people in application photos (reversed for several China-developed algorithms) and for American Indians in US law-enforcement images. *Status:* confirmed_fact; *verification:* verified. Source: [Face Recognition Vendor Test Part 3: Demographic Effects (NISTIR 8280)](https://nvlpubs.nist.gov/nistpubs/ir/2019/NIST.IR.8280.pdf)

<span id="ref-MMA-29"></span>**MMA-29** — Bellingcat (June 2025) ran 500 geolocation tests (20 models x 25 unpublished holiday photos); only ChatGPT o3, o4-mini and o4-mini-high outperformed Google Lens, and not by a large margin; Gemini 2.5 Pro fared worse than Lens. *Status:* confirmed_fact; *verification:* verified. Source: [Have LLMs Finally Mastered Geolocation? - Bellingcat](https://www.bellingcat.com/resources/how-tos/2025/06/06/have-llms-finally-mastered-geolocation/)

<span id="ref-MMA-30"></span>**MMA-30** — Anthropic (10 Sept 2026, 'Measuring tactical intelligence targeting and conventional weapons capabilities of AI models') reported median geolocation errors of 37.0 km (Mythos Preview) and 47.2 km (Mythos 5) across 6,000 photos, with 23.7% and 23.1% within 1 km. Opus 5 scored 181 km / 18.0%. There was no human baseline on the same photos. The proxy human figures (GeoGuessr duels, Haas et al. 2024, Street View… *Status:* confirmed_fact; *verification:* corrected. Source: [Measuring AI capabilities in intelligence targeting and conventional weapons - Anthropic](https://anthropic.com/research/intelligence-targeting-conventional-weapons-capabilities)

<span id="ref-MMA-32"></span>**MMA-32** — FairLocator (EMNLP 2025; 1,200 Street View images, 111 cities): VLMs reached up to 53.8% city-level accuracy, averaging 48.8% in developed vs 41.7% in less-developed regions - geolocation accuracy is geographically unequal. *Status:* confirmed_fact; *verification:* verified. Source: [VLMs as GeoGuessr Masters / AI Sees Your Location - But With A Bias Toward The Wealthy World](https://arxiv.org/abs/2502.11163)

<span id="ref-MMA-33"></span>**MMA-33** — Grainge et al. (AAAI Fall Symposium 2025, 25 VLMs): models perform poorly on generic street-level imagery but reach 61% accuracy on images resembling social-media content; Claude 3.5 Sonnet placed 56.0% of GPTGeoChat images within 1 km but only 17.3% of Im2GPS images. *Status:* confirmed_fact; *verification:* verified. Source: [Assessing the Geolocation Capabilities, Limitations and Societal Risks of Generative Vision-Language Models](https://arxiv.org/abs/2508.19967)

<span id="ref-MMA-37"></span>**MMA-37** — Machine transcription is cheap: OpenAI's Whisper API costs USD 0.006 per audio minute (USD 0.36/hour); gpt-4o-mini-transcribe works out to roughly USD 0.003/minute. *Status:* corroborated; *verification:* verified. Source: [OpenAI announces next generation audio models to power voice agents (Neowin)](https://www.neowin.net/news/openai-announces-next-generation-audio-models-to-power-voice-agents/)

<span id="ref-MMA-38"></span>**MMA-38** — Open ASR Leaderboard: best average English WER was 5.63% (NVIDIA Canary-Qwen-2.5B) in 2025; a third-party summary of the Oct 2026 snapshot lists 5.33% (NVIDIA Nemotron 3.5 Transcribe), with Whisper large-v3 at 7.16%. *Status:* corroborated; *verification:* verified. Source: [Open ASR Leaderboard: Towards Reproducible and Transparent Multilingual and Long-Form Speech Recognition Evaluation](https://arxiv.org/abs/2510.06961v2)

<span id="ref-MMA-39"></span>**MMA-39** — 'Careless Whisper' (ACM FAccT 2024): about 1% of Whisper API transcriptions contained entire hallucinated phrases or sentences absent from the audio, and 38% of hallucinations included explicit harms (violence, false associations, false authority). *Status:* confirmed_fact; *verification:* verified. Source: [Careless Whisper: Speech-to-Text Hallucination Harms](https://arxiv.org/abs/2402.08021)

<span id="ref-MMA-40"></span>**MMA-40** — Analytical inference: outputs of 'lip-reading' on clips with no recoverable ground truth (e.g., the Pacers couple) are uncheckable and indistinguishable from confabulation; the Pacers couple had publicly discussed their exchange, so a model could match context rather than read lips. Combined with an 8.2% unaided blind-test score, the viral lip-reading claim should be treated as unverified. *Status:* analytical_inference; *verification:* verified. Source: [GPT-6.3 Astra Silent Lip-Reading Videos Go Viral, Independent Blind Test Accuracy Only 8.2%](https://www.kucoin.com/news/flash/gpt-6-3-astra-silent-lip-reading-videos-go-viral-independent-blind-test-accuracy-only-8-2)

<span id="ref-MMA-41"></span>**MMA-41** — If genuine, 4/5 correct PINs within 10 guesses is well above chance. Uniform random guessing gives 0.1% per clip for 4-digit PINs (0.001% for 6-digit), and even guessing the 10 most common PINs (about 15-20% of real 4-digit PINs) would give only about a 0.2% chance of 4+/5. The peer-reviewed covered-hand ATM result (41% of 4-digit PINs in 3 attempts) shows such inference is feasible, but n=5, no protocol,… *Status:* analytical_inference; *verification:* corrected. Source: [Hand Me Your PIN! Inferring ATM PINs of Users Typing with a Covered Hand](https://www.arxiv.org/pdf/2110.08113)

<span id="ref-MMA-42"></span>**MMA-42** — Analytical inference: handwriting-from-pen-motion is the most credible of the viral capabilities - it was the one claim The Verge reproduced and it has peer-reviewed precedent (HW-Spy, up to 79.5%) - but the Meghan Markle demo is weak evidence because the target text was publicly reported in 2019 and could be recalled from training data rather than reconstructed. *Status:* analytical_inference; *verification:* verified. Source: [GPT-6.3 Astra read Meghan Markle's handwriting from a 2019 video - without seeing the page (RuntimeWire)](https://runtimewire.com/article/gpt-6-3-astra-reconstructs-handwriting-from-video)

<span id="ref-PET-01"></span>**PET-01** — Apple's 2025 foundation-model update describes an on-device model of about 3 billion parameters (KV-cache sharing, 2-bit quantization-aware training) and a server Parallel-Track Mixture-of-Experts model running on Private Cloud Compute. Superseded in June 2026 by the third generation (see PET-37). *Status:* confirmed_fact; *verification:* remediated. Source: [Apple Intelligence Foundation Language Models Tech Report 2025 (arXiv 2507.13575); fact-checker live search](https://arxiv.org/abs/2507.13575)

<span id="ref-PET-02"></span>**PET-02** — Google's Gemini 1.0 technical report (Dec 2023) described two on-device Nano models: Nano-1 at 1.8B and Nano-2 at 3.25B parameters, distilled from larger Gemini models and 4-bit quantized. *Status:* corroborated; *verification:* remediated. Source: [Gemini: A Family of Highly Capable Multimodal Models (arXiv 2312.11805) - not opened; remediation search did not surface the report, fact-checker agreed from knowledge](https://arxiv.org/abs/2312.11805)

<span id="ref-PET-03"></span>**PET-03** — Gemini Nano runs on-device through AICore, an Android system service; the ML Kit GenAI APIs (summarization, proofreading, rewriting, image description, prompt) are built on top of AICore, which also distributes and updates the model and enforces per-app inference quotas. Availability is limited to supported devices (e.g. Pixel 9 series for the AI Edge SDK). *Status:* confirmed_fact; *verification:* remediated. Source: [Gemini Nano / AICore - Android Developers (search snippet)](https://developer.android.com/ai/gemini-nano)

<span id="ref-PET-04"></span>**PET-04** — Apple announced Private Cloud Compute in June 2024 with five core requirements: stateless computation on personal user data, enforceable guarantees, no privileged runtime access, non-targetability, and verifiable transparency (production software images published to a transparency log; devices send data only to nodes whose attested software appears in that log). *Status:* corroborated; *verification:* remediated. Source: [Private Cloud Compute: A new frontier for AI privacy in the cloud (Apple Security Research) - not opened; corroborated by fact-checker and by 2024-2026 PCC press coverage](https://security.apple.com/blog/private-cloud-compute/)

<span id="ref-PET-05"></span>**PET-05** — On 24 October 2024 Apple released the PCC Security Guide, a Virtual Research Environment (VRE; runs on Apple-silicon Macs with >=16GB memory) and source for selected PCC components, and added PCC to the Apple Security Bounty with a top award of USD 1,000,000 for remote attacks that execute arbitrary code with arbitrary entitlements; lower tiers reported at USD 250k/150k/100k/50k (press accounts differ on the… *Status:* confirmed_fact; *verification:* verified. Source: [Security research on Private Cloud Compute (Apple Security Research); MacRumors 24 Oct 2024](https://security.apple.com/blog/pcc-security-research/)

<span id="ref-PET-06"></span>**PET-06** — Zhu et al. (arXiv 2409.03992, preprint by an industry-affiliated team) benchmarked NVIDIA Hopper confidential-computing mode: for most typical LLM queries overhead stays below 7% (average below 9% in v4), larger models and longer sequences see near-zero overhead, the cost comes mainly from encrypted CPU-GPU data transfer, and H200 shows more overhead than H100. Only H100/H200 were tested (Llama-3.1-8B, Phi-3-14B,… *Status:* confirmed_fact; *verification:* verified. Source: [Confidential Computing on NVIDIA Hopper GPUs: A Performance Benchmark Study (arXiv 2409.03992v4)](https://arxiv.org/abs/2409.03992)

<span id="ref-PET-07"></span>**PET-07** — Battering RAM (KU Leuven and University of Birmingham, disclosed ~1 Oct 2025) uses a custom DDR4 interposer built for under USD 50 to alias memory, giving arbitrary plaintext read/write of Intel Scalable SGX enclave memory and undermining AMD SEV-SNP attestation (sources disagree on how fully SEV-SNP is broken). It does not affect DDR5 or Intel TDX. Intel and AMD class physical attacks as out of scope. *Status:* corroborated; *verification:* verified. Source: [TechRadar / Kaspersky / Intel advisory coverage of Battering RAM (primary site batteringram.eu blocked)](https://www.kaspersky.com/blog/wiretap-battering-ram-tee-attacks/54598/)

<span id="ref-PET-08"></span>**PET-08** — WireTap (Georgia Tech and Purdue, 2025) uses a passive DDR4 interposer costing roughly USD 500-1,000 to build a ciphertext-to-plaintext dictionary from deterministic memory encryption; Intel's advisory confirms the Battering RAM and WireTap methods can attack SGX-protected assets including SGX attestation keys, and Intel did not issue a CVE. *Status:* confirmed_fact; *verification:* remediated. Source: [Intel: More information on encrypted memory frameworks (advisory); Kaspersky](https://www.intel.com/content/www/us/en/developer/articles/news/more-information-encrypted-memory-frameworks.html)

<span id="ref-PET-09"></span>**PET-09** — TEE.Fail (Georgia Tech, Purdue and Synkhronix, disclosed Oct 2025) is the first memory-interposer attack on DDR5. With off-the-shelf parts under USD 1,000 and physical access, it extracted keys - in some cases attestation keys from fully updated machines - from Intel TDX and AMD SEV-SNP even with Ciphertext Hiding enabled, because AES-XTS memory encryption is deterministic. The researchers say extracted keys can… *Status:* corroborated; *verification:* verified. Source: [SecurityWeek / BleepingComputer / The Hacker News coverage of TEE.Fail (primary site tee.fail blocked)](https://www.securityweek.com/new-attack-targets-ddr5-memory-to-steal-keys-from-intel-and-amd-tees/)

<span id="ref-PET-10"></span>**PET-10** — Analytical inference: CPU and GPU TEEs give strong protection against a remote or software-level cloud operator, but after the 2025 interposer attacks (and with Intel and AMD declining to treat physical attacks as in scope) they cannot be relied on against an adversary with physical access, including a malicious or coerced insider at the host. Their guarantee is conditional on physical datacenter controls. This… *Status:* analytical_inference; *verification:* remediated. Source: [Synthesis of PET-07..PET-09, PET-38](https://www.securityweek.com/new-attack-targets-ddr5-memory-to-steal-keys-from-intel-and-amd-tees/)

<span id="ref-PET-11"></span>**PET-11** — Meta began rolling out default end-to-end encryption for personal one-to-one Messenger chats and calls in December 2023 (announced 6 Dec 2023; global rollout over months). Message transport uses the Signal Protocol; Meta's own Labyrinth protocol provides end-to-end encrypted server-side message storage and history sync (whitepaper 6 Dec 2023). Labyrinth 1.1 began rolling out in May 2026. *Status:* confirmed_fact; *verification:* remediated. Source: [Building end-to-end security for Messenger (Engineering at Meta); Labyrinth 1.1 (May 2026)](https://engineering.fb.com/2023/12/06/security/building-end-to-end-security-for-messenger/)

<span id="ref-PET-12"></span>**PET-12** — WhatsApp completed integration of the Signal Protocol for default end-to-end encryption across all clients in April 2016 (Signal blog, 5 April 2016). *Status:* corroborated; *verification:* remediated. Source: [WhatsApp's Signal Protocol integration is now complete (Signal blog) - not opened; fact-checker agreed](https://signal.org/blog/whatsapp-complete/)

<span id="ref-PET-13"></span>**PET-13** — Meta CEO Mark Zuckerberg said on the Q1 2025 earnings call (30 April 2025) that WhatsApp has more than 3 billion monthly users (company self-report), making it the largest default-E2EE messaging system. *Status:* confirmed_fact; *verification:* verified. Source: [WhatsApp crosses 3 billion monthly users (Nairametrics, 1 May 2025; multiple outlets report the call)](https://nairametrics.com/2025/05/01/whatsapp-crosses-3-billion-monthly-users-as-meta-doubles-down-on-ai-strategy)

<span id="ref-PET-14"></span>**PET-14** — Apple introduced the PQ3 post-quantum protocol for iMessage (announced Feb 2024, iOS 17.4). iMessage has been E2EE by default since its 2011 launch, but Messages in iCloud keys sit in standard iCloud Backup, so Apple can access backed-up messages unless Advanced Data Protection is on - and ADP has not been available to UK users since February 2025 (PET-42). *Status:* corroborated; *verification:* remediated. Source: [iMessage with PQ3 (Apple Security Research) - not opened; fact-checker agreed](https://security.apple.com/blog/imessage-pq3/)

<span id="ref-PET-15"></span>**PET-15** — GSMA RCS Universal Profile 3.0 (March 2025) specified MLS-based end-to-end encryption. Apple and Google began rolling out E2EE RCS between iPhone and Android in beta on 11 May 2026 (iOS 26.5 with supported carriers; latest Google Messages). Encryption applies only when all participants' carriers support it, covers content not metadata, and Apple's support page still labelled it 'Beta' as of 22 Oct 2026. *Status:* confirmed_fact; *verification:* remediated. Source: [End-to-end encrypted RCS messaging begins rolling out today in beta (Apple Newsroom, May 2026)](https://www.apple.com/newsroom/2026/05/end-to-end-encrypted-rcs-messaging-begins-rolling-out-today-in-beta/)

<span id="ref-PET-16"></span>**PET-16** — Fully homomorphic encryption bootstrapping cost has fallen by orders of magnitude: Gentry-Halevi's implementation reportedly took about half an hour on a single core to recrypt a single-bit ciphertext at the largest parameters (per Halevi-Shoup 2015); FHEW (2014) bootstrapped a gate in under 1 second and TFHE (2016) in under 0.1 seconds (per their paper titles; not live-checked). Units differ (whole-ciphertext… *Status:* corroborated; *verification:* remediated. Source: [Halevi & Shoup, Bootstrapping for HElib (Eurocrypt 2015), citing Gentry-Halevi (ePrint 2010/520)](https://www.iacr.org/archive/eurocrypt2015/90560206/90560206.pdf)

<span id="ref-PET-17"></span>**PET-17** — TFHE (Chillotti, Gama, Georgieva, Izabachene; Asiacrypt 2016) reported gate bootstrapping in under 0.1 seconds (about 52 ms), versus under 1 s for FHEW. *Status:* corroborated; *verification:* remediated. Source: [Faster Fully Homomorphic Encryption: Bootstrapping in less than 0.1 Seconds (IACR ePrint 2016/870) - not opened; title states the bound; fact-checker agreed](https://eprint.iacr.org/2016/870)

<span id="ref-PET-18"></span>**PET-18** — Analytical inference: general FHE computation still runs roughly 10^3-10^6 times slower than plaintext depending on scheme, operation and hardware, and private transformer/LLM inference under FHE remains at research-prototype scale. 2025-26 acceleration narrows but does not close the gap (PET-48: GPU TFHE bootstraps under ~1 ms on H100 per vendor-reported figures; Intel's HERACLES research ASIC). FHE is… *Status:* analytical_inference; *verification:* remediated. Source: [Analyst synthesis of PET-16, PET-17, PET-19, PET-48](https://wavect.io/blog/fully-homomorphic-encryption-practical-2026/)

<span id="ref-PET-19"></span>**PET-19** — Apple deploys homomorphic encryption at consumer scale for narrow tasks: its ML Research write-up describes BFV-based private information retrieval and private nearest-neighbour search (client encrypts the query; server computes on the ciphertext and returns an encrypted result) for Enhanced Visual Search landmark lookup and Live Caller ID Lookup, combined with differential privacy and an OHTTP relay that hides… *Status:* confirmed_fact; *verification:* remediated. Source: [Combining Machine Learning and Homomorphic Encryption in the Apple Ecosystem (Apple ML Research)](https://machinelearning.apple.com/research/homomorphic-encryption)

<span id="ref-PET-20"></span>**PET-20** — For the 2020 Census redistricting data the Census Bureau's production settings (9 June 2021) set a total privacy-loss budget of epsilon = 19.61 (17.14 persons file, 2.47 housing units), implemented in the TopDown Algorithm. Epsilon note: TopDown uses zero-concentrated DP (zCDP); 19.61 is the epsilon-equivalent of the zCDP budget at the Bureau's chosen delta, not a pure-DP epsilon. The National Academies noted the… *Status:* confirmed_fact; *verification:* verified. Source: [Census Bureau Sets Key Parameters to Protect Privacy in 2020 Census Results (press release, 9 June 2021)](https://www.census.gov/newsroom/press-releases/2021/2020-census-key-parameters.html)

<span id="ref-PET-21"></span>**PET-21** — Tang et al. (2017) reverse-engineered Apple's macOS 10.12 local-DP telemetry: per-datum epsilon is 1 or 2, but the total permitted privacy loss is as high as 16 per day for the four initially announced uses (Emojis, New words, Deeplinks, Lookup Hints), resetting daily so loss accumulates with days since opt-in. (Corrects the earlier figure of 14; secondary citations also report 6/day for macOS 10.12.3 and 14/day… *Status:* confirmed_fact; *verification:* verified. Source: [Privacy Loss in Apple's Implementation of Differential Privacy on MacOS 10.12 (arXiv 1709.02753)](https://arxiv.org/abs/1709.02753)

<span id="ref-PET-22"></span>**PET-22** — Google's VaultGemma (Sept 2025; arXiv 2510.15001) is a 1B-parameter model trained from scratch with DP-SGD under a sequence-level guarantee of epsilon <= 2.0, delta <= 1.1e-10 (1,024-token sequences). Google says its utility is comparable to non-private models from about five years earlier; benchmark-by-benchmark it is mixed against GPT-2 1.5B (ahead on ARC-E, BoolQ, TriviaQA; behind on ARC-C, HellaSwag, PIQA)… *Status:* confirmed_fact; *verification:* verified. Source: [VaultGemma: The world's most capable differentially private LLM (Google Research); arXiv 2510.15001](https://research.google/blog/vaultgemma-the-worlds-most-capable-differentially-private-llm/)

<span id="ref-PET-23"></span>**PET-23** — Google introduced federated learning for Gboard in 2017 and has since reported training Gboard language models with federated learning plus formal differential-privacy guarantees. *Status:* corroborated; *verification:* remediated. Source: [Federated Learning: Collaborative Machine Learning without Centralized Training Data (Google Research) - not opened; fact-checker agreed](https://research.google/blog/federated-learning-collaborative-machine-learning-without-centralized-training-data/)

<span id="ref-PET-24"></span>**PET-24** — Secure multiparty computation has been in production since the January 2008 Danish sugar-beet contract auction (Bogetoft et al., FC 2009). Later deployments include the Boston wage-gap study, Google Private Join and Compute ad measurement, threshold key custody and Prio/DAP split-trust aggregation (Exposure Notification analytics, Firefox telemetry) - production for narrow, bespoke workloads (TRL 9 narrow), not a… *Status:* corroborated; *verification:* remediated. Source: [Secure Multiparty Computation Goes Live (IACR ePrint 2008/068) - not opened; fact-checker agreed and supplied Prio/DAP examples](https://eprint.iacr.org/2008/068)

<span id="ref-PET-25"></span>**PET-25** — On 3 July 2025 Google open-sourced its zero-knowledge-proof libraries (Longfellow ZK) so developers can build privacy-preserving digital-ID and age-assurance apps (e.g. proving 'over 18' without revealing anything else), building on its partnership with Sparkasse to support EU age assurance and referencing eIDAS encouragement of ZKP in the EUDI Wallet. *Status:* confirmed_fact; *verification:* verified. Source: [Opening up 'Zero-Knowledge Proof' technology to promote privacy in age assurance (Google blog)](https://blog.google/technology/safety-security/opening-up-zero-knowledge-proof-technology-to-promote-privacy-in-age-assurance/)

<span id="ref-PET-26"></span>**PET-26** — The European Commission released its age-verification blueprint on 14 July 2025 for piloting, with Denmark, France, Greece, Italy and Spain the first to customise it as national apps; a second version (10 Oct 2025) added passport/ID-card onboarding, Digital Credentials API support and zero-knowledge-proof technology. The Commission's factpage says the app was technically ready as of April 2026 and 'will be… *Status:* confirmed_fact; *verification:* verified. Source: [Commission releases enhanced second version of the age verification blueprint (European Commission)](https://digital-strategy.ec.europa.eu/en/news/commission-releases-enhanced-second-version-age-verification-blueprint)

<span id="ref-PET-27"></span>**PET-27** — Regulation (EU) 2024/1183 (eIDAS 2.0) entered into force on 20 May 2024 and requires each member state to provide at least one EU Digital Identity Wallet with selective disclosure within 24 months of the wallet implementing acts, which entered into force on 24 December 2024 - giving a legal deadline of about 24 December 2026. Regulated private relying parties must accept wallets about a year later (around… *Status:* corroborated; *verification:* verified. Source: [Regulation (EU) 2024/1183 (EUR-Lex); deadline arithmetic per CSA research note and eIDAS trackers](https://eur-lex.europa.eu/eli/reg/2024/1183/oj)

<span id="ref-PET-28"></span>**PET-28** — Fawkes (USENIX Security 2020) reported that image 'cloaking' gave high protection rates (95%+, up to 100% in some settings) against commercial face-recognition APIs (Azure Face, Amazon Rekognition, Face++) at the time. *Status:* corroborated; *verification:* remediated. Source: [Fawkes: Protecting Privacy against Unauthorized Deep Learning Models (USENIX Security 2020) - not opened; fact-checker agreed](https://www.usenix.org/conference/usenixsecurity20/presentation/shan)

<span id="ref-PET-29"></span>**PET-29** — Radiya-Dixit, Hong, Carlini and Tramer (ICLR 2022) showed that poisoning-style facial-recognition cloaks such as Fawkes and LowKey are defeated by adaptive training and by future models trained after the cloaked photos were published: a user commits to a perturbation once, while the attacker can retrain indefinitely. *Status:* corroborated; *verification:* remediated. Source: [Data Poisoning Won't Save You From Facial Recognition (arXiv 2106.14851) - not opened; fact-checker agreed](https://arxiv.org/abs/2106.14851)

<span id="ref-PET-30"></span>**PET-30** — Honig, Rando, Carlini and Tramer (arXiv 2024; ICLR 2025) showed that simple, low-effort methods (e.g. noisy upscaling, fine-tuning tweaks) bypass style-mimicry protections including Glaze, Mist and Anti-DreamBooth. *Status:* corroborated; *verification:* remediated. Source: [Adversarial Perturbations Cannot Reliably Protect Artists From Generative AI (arXiv 2406.12027) - not opened; fact-checker agreed](https://arxiv.org/abs/2406.12027)

<span id="ref-PET-31"></span>**PET-31** — The Model Context Protocol authorization specification (2025-06-18 revision) classifies MCP servers as OAuth 2.1 resource servers and requires resource indicators (RFC 8707) to bind tokens to a specific server (a further 2025-11-25 revision followed). This standardises scoped access but does not limit what an authorized agent does with the data it receives. *Status:* corroborated; *verification:* remediated. Source: [MCP Specification - Authorization (2025-06-18) - not opened; fact-checker agreed](https://modelcontextprotocol.io/specification/2025-06-18/basic/authorization)

<span id="ref-PET-32"></span>**PET-32** — After 2024 criticism Microsoft re-architected Windows Recall as opt-in, with snapshots encrypted and processed inside a VBS enclave and gated by Windows Hello (blog, 27 Sept 2024). Recall reached general availability on Copilot+ PCs in April 2025, and apps such as Signal and Brave added Recall blocking in 2025 (fact-checker recall, not live-checked). *Status:* corroborated; *verification:* remediated. Source: [Update on Recall security and privacy architecture (Windows Experience Blog) - not opened; fact-checker agreed](https://blogs.windows.com/windowsexperience/2024/09/27/update-on-recall-security-and-privacy-architecture/)

<span id="ref-PET-33"></span>**PET-33** — NIST finalized SP 800-226, 'Guidelines for Evaluating Differential Privacy Guarantees' (Near, Darais, Lefkovitz, Howarth), on 6 March 2025 after a December 2023 draft, with supplemental Python notebooks; it targets audiences from policymakers to data scientists evaluating what DP claims do and do not promise. *Status:* confirmed_fact; *verification:* remediated. Source: [NIST SP 800-226 (final) - NIST CSRC; NIST news 'NIST finalizes guidelines for evaluating differential privacy guarantees'](https://csrc.nist.gov/pubs/sp/800/226/final)

<span id="ref-PET-34"></span>**PET-34** — Cross-reference from sibling workstream (AGT-16): in a preprint, an AI agent using only public web sources matched three professional investigators' profiling scores at about USD 16 versus about USD 284 per case (17.9x cost ratio on unrounded means; 284/16 = 17.75). Caveat: n = 3 investigators, unreviewed preprint, not independently verifiable in this pass. PETs that protect data in transit or in compute (E2EE,… *Status:* estimate; *verification:* verified. Source: [AI Agents Enable Mass Profiling (preprint; via sibling dossier 03-agents, AGT-16) - unverifiable in this pass](https://arxiv.org/html/2612.02638v1)

<span id="ref-PET-35"></span>**PET-35** — Analytical inference (corrected wording): content-protecting PETs (E2EE, TEEs, FHE/MPC, DP) enforce privacy only over the data flow they wrap. Metadata needs separate, less widely deployed PETs (OHTTP relays as used by PCC and Enhanced Visual Search, Signal sealed sender, mixnets, Tor, iCloud Private Relay). No PET covers endpoint compromise, inference from public data, or what an authorized recipient (including… *Status:* analytical_inference; *verification:* remediated. Source: [Analyst synthesis; corrected per fact-check ledger 08-pets](https://security.apple.com/blog/private-cloud-compute/)

<span id="ref-PET-36"></span>**PET-36** — Analytical inference: the cheapest strong guarantee is not computing on the data remotely at all; on-device models now range from ~3B dense to ~20B sparse (Apple AFM 3, 2026). Crypto-based remote computation (FHE, MPC) carries 2-6 orders of magnitude overhead (ZK proofs are expensive relative to the statement but take only sub-second to seconds on a phone for credential predicates). Attestation-based remote… *Status:* analytical_inference; *verification:* remediated. Source: [Analyst synthesis of PET-06, PET-09, PET-37..PET-41, PET-45](https://arxiv.org/abs/2409.03992)

<span id="ref-PET-37"></span>**PET-37** — On 8 June 2026 Apple introduced its third-generation Apple Foundation Models: a family of five models (two on-device, three server-side on Private Cloud Compute) that Apple says were 'custom-built in collaboration with Google', with pre-training scaled on Google cloud TPUs. The on-device pair are AFM 3 Core (successor to the ~3B dense model) and AFM 3 Core Advanced, a ~20B-parameter sparse model whose weights are… *Status:* corroborated (event); value unverified; *verification:* unverifiable. Source: [Introducing the Third Generation of Apple's Foundation Models (Apple ML Research); TNW; 9to5Mac (11 Jun 2026)](https://machinelearning.apple.com/research/introducing-third-generation-of-apple-foundation-models)

<span id="ref-PET-38"></span>**PET-38** — On 8 June 2026 Apple announced it is extending Private Cloud Compute to Google Cloud - the first PCC deployment outside Apple's own data centers - routing only the most demanding Apple Intelligence requests (e.g. agentic tool use, complex reasoning) to nodes combining NVIDIA Blackwell GPU confidential computing, Intel TDX CPUs and Google's Titan security chip. Protections are being phased in during the beta;… *Status:* corroborated; *verification:* verified. Source: [Apple extends Private Cloud Compute to third-party data centers (Help Net Security, 10 Jun 2026); MacRumors 8 Jun 2026; verifiable.pro (attestation-tool detail, single source)](https://www.helpnetsecurity.com/2026/06/10/apple-private-cloud-compute-google-cloud-expansion/)

<span id="ref-PET-39"></span>**PET-39** — Dittmar, Stephan, Volkl, Hollick and Classen ('Unlocking Apple's Private Cloud Compute', arXiv 2605.24239, May 2026; WiSec 2026) built and open-sourced an instrumentation framework for PCC: the PCC model scored slightly below Apple's official MMLU 5-shot figures; reverse-engineered client components follow the PCC protocol with some deviations in One-Time Token usage; and PCC responses were independent of state… *Status:* experimental_demo; *verification:* unverifiable. Source: [Unlocking Apple's Private Cloud Compute: An Analysis of Privacy-Preserving Artificial Intelligence (arXiv 2605.24239)](https://arxiv.org/abs/2605.24239)

<span id="ref-PET-40"></span>**PET-40** — On 29 April 2025 Meta announced Private Processing for WhatsApp: an optional confidential-computing system in which AI features (first use: summarising unread messages and writing suggestions) run inside a confidential virtual machine (TEE); requests are encrypted end-to-end to the enclave, messages are not retained after the session, clients check enclave measurements against a third-party ledger, and Meta… *Status:* confirmed_fact; *verification:* verified. Source: [Building Private Processing for AI tools on WhatsApp (Engineering at Meta); Private Processing technical whitepaper](https://engineering.fb.com/2025/04/29/security/whatsapp-private-processing-ai-tools/)

<span id="ref-PET-41"></span>**PET-41** — On 11 November 2025 Google announced Private AI Compute: Gemini models run on Google TPUs inside Titanium Intelligence Enclaves (TIE), with CPU workloads in an AMD-based hardware TEE, an 'ephemeral by design' session model and an IP-blinding relay; first uses were Pixel 10 Magic Cue and Recorder summaries. NCC Group's assessment found a timing side channel in the IP-blinding relay that could unmask users under… *Status:* confirmed_fact; *verification:* verified. Source: [Private AI Compute: our next step in building private and helpful AI (Google blog); The Register 12 Nov 2025](https://blog.google/technology/ai/google-private-ai-compute/)

<span id="ref-PET-42"></span>**PET-42** — Apple withdrew Advanced Data Protection (end-to-end encrypted iCloud, including backups) for UK users in February 2025 after a UK Investigatory Powers Act technical capability notice; ADP remains available elsewhere. As of late November 2026 ADP was still unavailable in the UK. *Status:* corroborated; *verification:* verified. Source: [UK tribunal confirms Apple received a technical capability notice (Security.io, 20 Nov 2026) and related coverage](https://www.security.io/articles/2026/11/20/uk-apple-technical-capability-notice)

<span id="ref-PET-43"></span>**PET-43** — On 19 November 2026 the Investigatory Powers Tribunal (Apple Inc v Home Secretary, reported as [2026] UKIPTrib 9) ruled that the government could not keep secret the fact that it had served Apple a technical capability notice, a procedural ruling that left the notice's contents undisclosed; a substantive hearing is reported for the first half of 2027, alongside a Liberty/Privacy International challenge to the TCN… *Status:* corroborated; *verification:* verified. Source: [Apple encryption order: tribunal forces UK to confirm secret notice (London Journal, 22 Nov 2026); Security.io; Securities.io](https://www.securities.io/uk-tribunal-confirms-apple-received-technical-capability-notice/)

<span id="ref-PET-44"></span>**PET-44** — Apple's Enhanced Visual Search (landmark identification in Photos, using homomorphic encryption, differential privacy and an OHTTP relay) shipped enabled by default, reportedly from iOS 18.1/macOS 15.1 (28 Oct 2024), and drew public criticism in late Dec 2024-Jan 2025 after developer Jeff Johnson flagged it: critics (Matthew Green, Bruce Schneier, Michael Tsai) objected to default activation without consent,… *Status:* confirmed_fact; *verification:* verified. Source: [Apple enables Enhanced Visual Search by default (The Register, 3 Jan 2025); 9to5Mac 14 Jan 2025; Schneier on Security](https://www.theregister.com/2025/01/03/apple_enhanced_visual_search/)

<span id="ref-PET-45"></span>**PET-45** — A 2026 study of NVIDIA Blackwell confidential computing ('The Serialized Bridge', arXiv 2606.23969) reports dense LLM decode losing 13-22% throughput under CC on B300 depending on configuration, attributed to a serialized confidential-VM-to-GPU bridge (a secure-copy floor already present on Hopper) - higher than the <7% typical figure for H100. *Status:* experimental_demo; *verification:* unverifiable. Source: [The Serialized Bridge: Understanding and Recovering LLM Serving Performance under Blackwell GPU Confidential Computing (arXiv 2606.23969)](https://arxiv.org/pdf/2606.23969)

<span id="ref-PET-46"></span>**PET-46** — EUDI wallet status at the deadline: a Cloud Security Alliance research note (mid-Dec 2026) reports zero certified EUDI Wallets as of October 2026 against about seven national wallet apps live and being upgraded, and as of 14 December 2026 only Denmark and Italy running national wallets in production, both ahead of confirmed certification. Trackers expected a first wave of roughly 8-12 member states with notified… *Status:* disputed; *verification:* unverifiable. Source: [EUDI Wallet Day One: Uneven Readiness and Credential Bribery Risk (CSA research note); Partisia EUDI wallet map](https://labs.cloudsecurityalliance.org/research/csa-research-note-eudi-wallet-deadline-credential-bribery-20/)

<span id="ref-PET-47"></span>**PET-47** — Signal does not publish an audited user count. Press reports attribute to Signal president Meredith Whittaker (NZZ interview, April 2025) a figure of 70-100 million monthly active users, up from about 20 million (end-2020) and 40 million (Jan 2022) in third-party estimates - two orders of magnitude below WhatsApp. *Status:* estimate; *verification:* unverifiable. Source: [Signal statistics compilations (bitsfrombytes; sqmagazine) citing NZZ/taz interviews](https://bitsfrombytes.com/signal-statistics/)

<span id="ref-PET-48"></span>**PET-48** — FHE acceleration 2025-26: practitioner and vendor-reported figures put a TFHE bootstrap at single-digit milliseconds per CPU core and under ~1 ms on an NVIDIA H100 (about 189,000 bootstraps/s on an 8-GPU node, vendor figure), but these are parameter-set benchmarks, not end-to-end application throughput. Intel's HERACLES FHE research ASIC (ISSCC, Feb 2026) reportedly showed 1,074-5,547x speedups over a Xeon on… *Status:* estimate; *verification:* unverifiable. Source: [Fully Homomorphic Encryption in 2026: What Ships and What Is Still Hype (wavect blog); FHECore (arXiv 2602.22229)](https://wavect.io/blog/fully-homomorphic-encryption-practical-2026/)

<span id="ref-REG-01"></span>**REG-01** — Executive Order 14365, 'Ensuring a National Policy Framework for Artificial Intelligence', was signed on 11 December 2025 and published at 90 FR 58499. *Status:* confirmed_fact; *verification:* verified. Source: [Executive Order on Ensuring a National Policy Framework for Artificial Intelligence (AGORA)](https://agora.eto.tech/instrument/2720)

<span id="ref-REG-02"></span>**REG-02** — Under EO 14365 the Attorney General created an AI Litigation Task Force on 9 January 2026 whose stated sole responsibility is to challenge state AI laws inconsistent with the order's policy. *Status:* confirmed_fact; *verification:* verified. Source: [Federal AI Preemption: DOJ Task Force vs. State AI Laws (2026 Guide)](https://www.ailawsbystate.com/blog/federal-ai-preemption-doj-task-force-state-law-fight-2026)

<span id="ref-REG-03"></span>**REG-03** — EO 14365 required Commerce to publish within 90 days (by 11 March 2026) an evaluation identifying 'onerous' state AI laws; public trackers report they could not find or confirm a published list as of late 2026 (absence of evidence, not confirmed absence). *Status:* unresolved; *verification:* verified. Source: [State AI Law Preemption in 2026: What Still Applies](https://www.fruggr.io/en/state-ai-law-preemption/)

<span id="ref-REG-04"></span>**REG-04** — On 24 April 2026 the DOJ moved to intervene (complaint in intervention, Equal Protection theory) in xAI's 9 April 2026 suit against the Colorado AI Act. Reports called it the first DOJ intervention against a state AI law. DOJ's release reportedly did not name the AI Litigation Task Force. *Status:* corroborated; *verification:* corrected. Source: [Federal AI Preemption: DOJ Task Force vs. State AI Laws (2026 Guide)](https://www.ailawsbystate.com/blog/federal-ai-preemption-doj-task-force-state-law-fight-2026)

<span id="ref-REG-05"></span>**REG-05** — EO 14365 does not by itself preempt state law; commentators note only Congress or a court can do so, and no decision has held a state AI law preempted by the executive order. *Status:* corroborated; *verification:* verified. Source: [Trump Executive Order Targets State AI Laws](https://www.manatt.com/insights/newsletters/client-alert/trump-executive-order-targets-state-ai-laws-raising-questions-and-risks)

<span id="ref-REG-08"></span>**REG-08** — On 30 July 2024 Texas announced a USD 1.4 billion settlement with Meta, payable over five years, under the Capture or Use of Biometric Identifier Act (CUBI) and DTPA over Facebook's 'tag suggestions' facial recognition; Texas called it the largest settlement ever obtained by a single state. *Status:* corroborated; *verification:* verified. Source: [Attorney General Ken Paxton Secures $1.4 Billion Settlement with Meta](https://www.texasattorneygeneral.gov/news/releases/attorney-general-ken-paxton-secures-14-billion-settlement-meta-over-its-unauthorized-capture)

<span id="ref-REG-09"></span>**REG-09** — The Texas-Meta settlement involved no admission of wrongdoing, lets Meta seek state pre-approval for future biometric projects, and did not require destruction of models or algorithms trained on Texas biometric data, which the state originally sought. *Status:* corroborated; *verification:* verified. Source: [Texas Wins $1.4 Billion Biometric Settlement Against Meta](https://www.eff.org/deeplinks/2024/07/texas-wins-14-billion-biometric-settlement-against-meta-it-would-have-happened)

<span id="ref-REG-10"></span>**REG-10** — Illinois SB 2979, signed 2 August 2024, limits BIPA recovery to one violation per person under Sections 15(b) and 15(d) (statutory damages USD 1,000 negligent / USD 5,000 reckless or intentional) and allows electronic signatures as a written release, responding to the 2023 Cothron per-scan ruling. *Status:* corroborated; *verification:* verified. Source: [BIPA Update: Illinois Limits Liability and Clarifies Electronic Consent](https://www.gtlaw.com/en/insights/2024/8/bipa-update-illinois-limits-liability-and-clarifies-electronic-consent-for-biometric-data-collection)

<span id="ref-REG-11"></span>**REG-11** — Whether the 2024 BIPA amendment applies retroactively to pending litigation is unsettled; it lacks an explicit retroactivity provision and commentators disagree. *Status:* disputed; *verification:* verified. Source: [BIPA Legislative Update: Governor Pritzker Signs Amendment](https://seyfarth.com/news-insights/bipa-legislative-update-governor-pritzker-signs-amendment-limiting-damages-to-a-single-recovery-1.html)

<span id="ref-REG-13"></span>**REG-13** — EU AI Act Article 5 prohibitions (eight categories of AI practices) have applied since 2 February 2025. *Status:* confirmed_fact; *verification:* verified. Source: [Prohibited AI Practices under the AI Act](https://artificialintelligenceact.eu/prohibited-ai-practices-under-the-ai-act/)

<span id="ref-REG-14"></span>**REG-14** — AI Act Art. 5(1)(e) bans creating or expanding facial recognition databases via untargeted scraping of facial images from the internet or CCTV; per the Commission guidelines, face databases not used to recognise persons (e.g. training sets where people are not identified) and scraping of other biometrics such as voice fall outside the ban. *Status:* confirmed_fact; *verification:* verified. Source: [EU Commission issues guidelines on prohibited AI practices, Part II (CMS)](https://cms.law/en/gbr/legal-updates/eu-commission-issues-guidelines-on-prohibited-ai-practices-part-ii)

<span id="ref-REG-15"></span>**REG-15** — AI Act Art. 5(1)(f) bans emotion recognition in workplaces and educational institutions except for medical or safety reasons; the Commission reads it to cover intention inference too (examples: call-centre webcam/voice emotion tracking, emotion recognition in recruitment). *Status:* confirmed_fact; *verification:* verified. Source: [EU AI Act Unpacked #25 (Freshfields)](https://www.freshfields.com/en/our-thinking/blogs/technology-quotient/eu-ai-act-unpacked-25-european-commission-releases-critical-ai-act-implementati-102kfql)

<span id="ref-REG-16"></span>**REG-16** — Breaches of AI Act Article 5 can draw fines of up to EUR 35 million or 7% of worldwide annual turnover, whichever is higher. *Status:* confirmed_fact; *verification:* verified. Source: [Prohibited AI Practices (artificialintelligenceact.eu)](https://artificialintelligenceact.eu/prohibited-ai-practices/)

<span id="ref-REG-17"></span>**REG-17** — On 4 February 2025 the Commission approved, but had not yet formally adopted, its non-binding guidelines on prohibited AI practices; authoritative interpretation rests with the CJEU. *Status:* confirmed_fact; *verification:* corrected. Source: [EU Commission Publishes Guidelines on the Prohibited AI Practices (Orrick)](https://www.orrick.com/en/insights/2025/04/eu-commission-publishes-guidelines-on-the-prohibited-ai-practices-under-the-ai-act)

<span id="ref-REG-18"></span>**REG-18** — The Digital Omnibus on AI was provisionally agreed by Parliament and Council on 7 May 2026, endorsed by Parliament on 16 June 2026 and adopted by the Council on 29 June 2026. *Status:* corroborated; *verification:* unverifiable. Source: [AI Omnibus: provisional agreement on changes to EU AI Act (Addleshaw Goddard)](https://www.addleshawgoddard.com/en/insights/insights-briefings/2026/technology/ai-omnibus-provisional-agreement-changes-eu-ai-act-delayed-deadlines/)

<span id="ref-REG-19"></span>**REG-19** — The AI Omnibus defers stand-alone (Annex III) high-risk AI obligations, which cover biometrics, employment and law enforcement, from 2 August 2026 to 2 December 2027 (16 months), and product-embedded (Annex I) systems to 2 August 2028. *Status:* corroborated; *verification:* verified. Source: [EU AI Act High-Risk Deadline Extended to December 2027](https://secureprivacy.ai/blog/eu-ai-act-digital-omnibus-the-new-high-risk-ai-deadlines-after-council-approval)

<span id="ref-REG-21"></span>**REG-21** — The adopted AI Omnibus text reportedly adds two new Article 5 prohibitions, covering AI generation of non-consensual intimate imagery and of CSAM (single secondary source). *Status:* reported_single_source; *verification:* unverifiable. Source: [Brussels Slows Down the AI Act — and Makes It Sharper Where It Counts](https://www.euinsider.eu/news/eu-ai-act-digital-omnibus-deal-2026)

<span id="ref-REG-22"></span>**REG-22** — The GDPR part of the Digital Omnibus drew 1,840 amendments in Parliament's joint ITRE/LIBE committees (published by 27 July 2026); Parliament had no position and trilogues had not begun as of late November 2026, with a committee vote unlikely before early 2027. *Status:* reported; *verification:* unverifiable. Source: [EU braces for data rules battle with 1,840 amendments](https://euperspectives.eu/2026/08/after-1840-amendemnts-the-eu-fight-over-data-will-begin/)

<span id="ref-REG-23"></span>**REG-23** — The Commission's GDPR Omnibus proposal (19 Nov 2025) adopts a relative concept of personal data by amending Art. 4(1), following CJEU EDPS v SRB, and adds Art. 41a empowering implementing acts on when pseudonymised data cease to be personal. The Council mandate (October 2026, date unconfirmed) reportedly keeps the existing definition and adds an Art. 25a pseudonymisation clause. *Status:* disputed; *verification:* corrected. Source: [GDPR reform in the Digital Omnibus (EUTechReg Research)](https://research.eutechreg.com/dossiers/gdpr-reform-digital-omnibus/)

<span id="ref-REG-24"></span>**REG-24** — The interim ePrivacy derogation permitting voluntary CSAM scanning lapsed on 3-4 April 2026 after Parliament voted 311-228 against extension (dated 26 March 2026 by one source; another reports a 11 March vote for a narrower extension). *Status:* disputed; *verification:* unverifiable. Source: [What is Chat Control? EU CSAM regulation status in 2026](https://continentalbrief.org/chat-control-eu-csam-regulation-explained)

<span id="ref-REG-25"></span>**REG-25** — Voluntary scanning was reinstated as Regulation (EU) 2026/1881, applying until 3 April 2028 and excluding end-to-end encrypted services; the Council gave final approval on 23 July 2026. *Status:* confirmed_fact; *verification:* unverifiable. Source: [Why is 'Chat Control' one of the EU's biggest digital rights fights? (Euronews)](https://www.euronews.com/2026/07/28/why-is-chat-control-one-of-the-eus-biggest-digital-rights-fights)

<span id="ref-REG-26"></span>**REG-26** — The fifth (29 June 2026) and sixth (29 September 2026) trilogues on the permanent CSA Regulation ended without agreement; a seventh was scheduled for 8 December 2026, and its outcome was not found. *Status:* reported; *verification:* unverifiable. Source: [Chat Control returns: the EU CSAM Regulation faces a pivotal trilogue](https://ceadigilaw.org/en/blog/chat-control-returns-eu-csam-regulation-trilogue/)

<span id="ref-REG-27"></span>**REG-27** — China's Security Management Measures for the Application of Facial Recognition Technology (CAC and MPS) took effect on 1 June 2025, requiring encryption, audits and access controls. CSET notes a loophole allowing apparently unrestricted use for R&D and AI model training. *Status:* corroborated; *verification:* verified. Source: [China Facial Recognition Security Measures (CSET translation)](https://cset.georgetown.edu/publication/china-facial-recognition-security-measures/)

<span id="ref-REG-28"></span>**REG-28** — China's Measures for Labeling AI-Generated Content (issued 14 March 2025 by the CAC and three other regulators) took effect on 1 September 2025 with mandatory standard GB 45438-2025. They require explicit and implicit (metadata) labels across four entity types, and platforms must classify content as confirmed, possible or suspected AI-generated. *Status:* corroborated; *verification:* verified. Source: [China's AI Labeling Measures and Mandatory National Standards Take Effect September 1 (Loeb)](https://loeb.com/en/insights/publications/2025/03/chinas-ai-labeling-measures-and-mandatory-national-standards-take-effect-september-1)

<span id="ref-REG-29"></span>**REG-29** — European supervisory authorities imposed about EUR 7.1 billion of GDPR fines from 25 May 2018 to 10 January 2026, about EUR 1.2 billion of it in 2025; the Irish DPC accounts for about EUR 4.04 billion (~57%). Sibling-sourced (SOV-13/14/15). *Status:* confirmed_fact; *verification:* verified. Source: [DLA Piper GDPR Fines and Data Breach Survey, January 2026](https://www.dlapiper.com/en/insights/publications/2026/01/dla-piper-gdpr-fines-and-data-breach-survey-january-2026)

<span id="ref-REG-31"></span>**REG-31** — The FTC finalised the GM/OnStar order on 14 January 2026, including a five-year ban on sharing precise geolocation and driving data with consumer reporting agencies. On 4 May 2026 it announced a proposed settlement with Kochava and its subsidiary (Collective Data Solutions) barring sale of sensitive location data (Kochava element unverified). *Status:* corroborated; *verification:* corrected. Source: [FTC Finalizes Order Settling Allegations GM and OnStar Collected and Sold Geolocation Data](https://ftc.gov/news-events/news/press-releases/2026/01/ftc-finalizes-order-settling-allegations-gm-onstar-collected-sold-geolocation-data-without-consumers)

<span id="ref-REG-32"></span>**REG-32** — The CFPB withdrew its December 2024 proposed FCRA rule that would have treated many data brokers as consumer reporting agencies (Federal Register, 15 May 2025). Sibling-sourced (COR-01). *Status:* confirmed_fact; *verification:* verified. Source: [Federal Register: withdrawal of proposed rule (Regulation V)](https://www.govinfo.gov/content/pkg/FR-2025-05-15/html/2025-08644.htm)

<span id="ref-REG-33"></span>**REG-33** — London's Metropolitan Police attributed 962 arrests to live facial recognition between September 2024 and September 2025, operating under common-law powers and guidance rather than an LFR-specific statute (the legal-basis point is analytical). Sibling-sourced (GOV-33). *Status:* corroborated; *verification:* verified. Source: [Live facial recognition helping to make the capital safer, according to new report](https://news.met.police.uk/news/live-facial-recognition-helping-to-make-the-capital-safer-according-to-new-report-502769)

<span id="ref-REG-35"></span>**REG-35** — OpenAI banned a likely PRC-origin account cluster ('Peer Review', February 2025) that used ChatGPT to market and debug a social-media monitoring tool reportedly sending protest reports to Chinese security services. OpenAI saw no evidence the tool itself ran on its models, so model-level enforcement is post hoc and covers only the hosted channel. Sibling-sourced (HIS-39/AGT-28). *Status:* confirmed_fact; *verification:* verified. Source: [Disrupting malicious uses of AI: Peer Review (OpenAI)](https://openai.com/index/disrupting-malicious-uses-of-ai-peer-review)

<span id="ref-REG-36"></span>**REG-36** — Li (2026) used widely available LLMs with web search to link 6 of 24 flagged anonymised interview transcripts (25%) to specific publications, at under USD 0.50 and about 4 minutes per attempt, bypassing safeguards by splitting the task into benign steps. Sibling-sourced (AGT-11). *Status:* experimental_demo; *verification:* verified. Source: [Li (2026) arXiv 2601.05918](https://arxiv.org/html/2601.05918v1)

<span id="ref-REG-37"></span>**REG-37** — Analytical inference: a single US state biometric settlement (Texas v. Meta, USD 1.4bn, about EUR 1.2-1.3bn, payable over five years) was roughly equal to all GDPR fines imposed EU-wide in 2025 (~EUR 1.2bn), and comparable to the largest single GDPR fine (Meta, EUR 1.2bn, 2023). This suggests that targeted biometric statutes with AG or private enforcement can produce penalties on the scale of the EU regime,… *Status:* analytical_inference; *verification:* corrected. Source: [DLA Piper GDPR Fines and Data Breach Survey, January 2026 (with Texas AG release)](https://www.dlapiper.com/en/insights/publications/2026/01/dla-piper-gdpr-fines-and-data-breach-survey-january-2026)

<span id="ref-REG-38"></span>**REG-38** — Analytical inference: the 2025-2026 deregulatory turn (EU AI and GDPR Omnibus, US EO 14365) lowers compliance risk most for the largest data holders, while fixed compliance costs (documentation, conformity assessment) still favour incumbents. Capture appears partial, not total, because the AI Act's Article 5 prohibitions were retained and extended. *Status:* analytical_inference; *verification:* verified. Source: [The EU's Digital and AI Omnibus is Heading in the Wrong Direction (Jacques Delors Centre)](https://www.delorscentre.eu/en/publications/detail/publication/the-eus-digital-and-ai-omnibus)

<span id="ref-REG-39"></span>**REG-39** — Analytical inference: because open-weight models and task decomposition evade lab refusals and account bans, rules attached to deployers and uses (AI Act Art. 5, BIPA/CUBI consent, China's facial-recognition measures) are the binding constraint on AI surveillance. Their effectiveness then depends on detection and enforcement capacity, which is currently thin. *Status:* analytical_inference; *verification:* verified. Source: [Prohibited AI Practices under the AI Act](https://artificialintelligenceact.eu/prohibited-ai-practices-under-the-ai-act/)

<span id="ref-REG-40"></span>**REG-40** — The 2022 AI & Big Data Global Surveillance Index found AI or big-data public surveillance in 97 of 179 countries, including public facial recognition in 78, far exceeding the number of jurisdictions with AI-specific surveillance rules. The comparison is analytical. Sibling-sourced (GOV-12). *Status:* corroborated; *verification:* verified. Source: [AI & Big Data Global Surveillance Index (2022 update)](https://data.mendeley.com/datasets/gjhf5y4xjp)

<span id="ref-SOV-04"></span>**SOV-04** — In 2023, 81% of U.S. adults said they were very/somewhat concerned about how companies use the data they collect about them (n=5,101, fielded May 15-21, 2023). *Status:* confirmed_fact; *verification:* verified. Source: [How Americans View Data Privacy (Pew Research Center, Oct 2023)](https://www.pewresearch.org/internet/2023/10/18/how-americans-view-data-privacy/)

<span id="ref-SOV-05"></span>**SOV-05** — In 2023, 71% of U.S. adults were concerned about how the government uses data it collects about them, up from 64% in 2019. *Status:* confirmed_fact; *verification:* verified. Source: [How Americans View Data Privacy (Pew Research Center, Oct 2023)](https://www.pewresearch.org/internet/2023/10/18/how-americans-view-data-privacy/)

<span id="ref-SOV-06"></span>**SOV-06** — In 2023, 73% said they have little or no control over data collected by companies and 79% over data collected by the government; Pew notes these shares ticked down from 2019 (81% and 84%). *Status:* confirmed_fact; *verification:* verified. Source: [How Americans View Data Privacy (Pew Research Center, Oct 2023)](https://www.pewresearch.org/internet/2023/10/18/how-americans-view-data-privacy/)

<span id="ref-SOV-09"></span>**SOV-09** — Among AI-aware Americans (2023), 81% expect company AI use will lead to personal information being used in ways they won't be comfortable with and 80% in ways not originally intended; yet 62% expect it will make life easier. *Status:* confirmed_fact; *verification:* verified. Source: [Key findings about Americans and data privacy (Pew Research Center, Oct 2023)](https://www.pewresearch.org/short-reads/2023/10/18/key-findings-about-americans-and-data-privacy/)

<span id="ref-SOV-10"></span>**SOV-10** — In June 2025, 50% of U.S. adults were more concerned than excited about increased AI use in daily life (10% more excited, 38% equally), up from 37% concerned in 2021; n=5,023. *Status:* confirmed_fact; *verification:* verified. Source: [How Americans View AI and Its Impact on People and Society (Pew Research Center, Sep 2025)](https://www.pewresearch.org/science/2025/09/17/how-americans-view-ai-and-its-impact-on-people-and-society/)

<span id="ref-SOV-11"></span>**SOV-11** — Pew (June 2025 survey, published Sep 2025): about six-in-ten U.S. adults (61%) want more control over how AI is used in their own lives; 17% are comfortable with their current amount of control and 21% are unsure. *Status:* confirmed_fact; *verification:* corrected. Source: [How Americans View AI and Its Impact on People and Society (Pew Research Center, Sep 2025)](https://www.pewresearch.org/science/2025/09/17/how-americans-view-ai-and-its-impact-on-people-and-society/)

<span id="ref-SOV-12"></span>**SOV-12** — In 2025, Republicans/leaners (50%) and Democrats/leaners (51%) were about equally likely to be more concerned than excited about AI in daily life (general AI concern, not privacy-specific); partisans still differ on AI regulation. *Status:* corroborated; *verification:* corrected. Source: [How Americans View AI and Its Impact on People and Society (Pew Research Center, Sep 2025)](https://www.pewresearch.org/internet/2025/11/06/republicans-democrats-now-equally-concerned-about-ai-in-daily-life-but-views-on-regulation-differ/)

<span id="ref-SOV-13"></span>**SOV-13** — Cumulative GDPR fines reported by European supervisory authorities from 25 May 2018 to 10 January 2026 total about EUR 7.1 billion. *Status:* confirmed_fact; *verification:* verified. Source: [DLA Piper GDPR Fines and Data Breach Survey: January 2026](https://www.dlapiper.com/en/insights/publications/2026/01/dla-piper-gdpr-fines-and-data-breach-survey-january-2026)

<span id="ref-SOV-14"></span>**SOV-14** — European supervisory authorities issued about EUR 1.2 billion of GDPR fines in calendar 2025, roughly matching 2024. *Status:* confirmed_fact; *verification:* verified. Source: [DLA Piper GDPR Fines and Data Breach Survey: January 2026](https://www.dlapiper.com/en/insights/publications/2026/01/dla-piper-gdpr-fines-and-data-breach-survey-january-2026)

<span id="ref-SOV-15"></span>**SOV-15** — The Irish Data Protection Commission accounts for about EUR 4.04 billion of cumulative GDPR fines (~57% of the DLA Piper total), reflecting Big Tech EU headquarters in Ireland. *Status:* confirmed_fact; *verification:* verified. Source: [DLA Piper GDPR Fines and Data Breach Survey: January 2026](https://www.dlapiper.com/en/insights/publications/2026/01/dla-piper-gdpr-fines-and-data-breach-survey-january-2026)

<span id="ref-SOV-17"></span>**SOV-17** — The CMS Enforcement Tracker, which counts only publicly documented fines, put cumulative GDPR fines at about EUR 6.1bn in early 2026, versus DLA Piper's EUR 7.1bn from its survey of regulators: a methodological difference of about EUR 1bn. *Status:* estimate; *verification:* corrected. Source: [GDPR Fines 2026 statistics (privacyterms.io, citing CMS Enforcement Tracker)](https://privacyterms.io/gdpr-fines-statistics-2026)

<span id="ref-SOV-18"></span>**SOV-18** — McDonald & Cranor (2008) estimated the U.S. national opportunity cost of reading online privacy policies at about USD 781 billion per year. *Status:* confirmed_fact; *verification:* verified. Source: [The Cost of Reading Privacy Policies (McDonald & Cranor, I/S Journal 2008)](https://www.technologylawdispatch.com/wp-content/uploads/sites/54/2013/02/Cranor_Formatted_Final1.pdf)

<span id="ref-SOV-19"></span>**SOV-19** — McDonald & Cranor (2008) estimated that reading the privacy policy of every site visited would take a typical U.S. internet user about 201 hours a year (body estimates roughly 181-304 hours for reading, lower for skimming), at about 10 minutes per policy at 250 words per minute. *Status:* estimate; *verification:* corrected. Source: [Improving consumer comprehension of online contractual terms: literature review (UK BEIS/BIT, 2019)](https://assets.publishing.service.gov.uk/government/uploads/system/uploads/attachment_data/file/818375/improving-consumer-comprehension-online-contractual-terms-literature-review.pdf)

<span id="ref-SOV-21"></span>**SOV-21** — Notice-and-consent cannot function as meaningful individual control at internet scale: the reading burden (hundreds of hours per year) exceeds any plausible attention budget, so 'consent' is largely a legal fiction. Combined with Pew's finding that 72% lack understanding of privacy law (2023), the Time and Information dimensions of sovereignty are already weak before AI. *Status:* analytical_inference; *verification:* verified. Source: [Synthesis of McDonald & Cranor 2008 and Pew 2023](https://www.technologylawdispatch.com/wp-content/uploads/sites/54/2013/02/Cranor_Formatted_Final1.pdf)

<span id="ref-SOV-22"></span>**SOV-22** — Brynjolfsson, Li & Raymond's working paper found a generative AI assistant raised customer-support productivity (issues resolved per hour) by 14% on average across 5,179 agents, with a 34% gain for novice/low-skilled workers and minimal effect on the most experienced. *Status:* confirmed_fact; *verification:* verified. Source: [Generative AI at Work (NBER Working Paper w31161)](https://www.nber.org/papers/w31161)

<span id="ref-SOV-23"></span>**SOV-23** — The published QJE version (vol. 140(2), pp. 889-942, 2025) reports a 15% average increase in chats resolved per hour across 5,172 agents (vs 14% and 5,179 in the NBER working paper), with the largest gains for less-experienced, lower-skilled workers. *Status:* confirmed_fact; *verification:* corrected. Source: [Generative AI at Work, Quarterly Journal of Economics](https://economics.mit.edu/sites/default/files/2026-11/GenerativeAIatWork_qjae044.pdf)

<span id="ref-SOV-24"></span>**SOV-24** — With AI assistance, customer-support agents with two months of tenure performed about as well as agents with six months of tenure who lacked access. *Status:* confirmed_fact; *verification:* verified. Source: [Will Generative AI Make You More Productive at Work? (Stanford HAI)](https://hai.stanford.edu/news/will-generative-ai-make-you-more-productive-work-yes-only-if-youre-not-already-great-your-job)

<span id="ref-SOV-25"></span>**SOV-25** — Noy & Zhang's preregistered experiment (Science, 2023) found ChatGPT reduced time on mid-level professional writing tasks by about 40% and raised output quality by about 18%, while reducing inequality between workers. *Status:* confirmed_fact; *verification:* verified. Source: [Experimental evidence on the productivity effects of generative artificial intelligence (Noy & Zhang, Science 381)](https://scale.stanford.edu/publications/experimental-evidence-productivity-effects-generative-artificial-intelligence)

<span id="ref-SOV-26"></span>**SOV-26** — Noy & Zhang participant counts differ across versions (444 in working paper vs 453 in MIT News/EurekAlert), and authors caution real-world speed gains are smaller because of fact-checking and prompting time. *Status:* confirmed_fact; *verification:* verified. Source: [Noy & Zhang working paper (MIT)](https://economics.mit.edu/sites/default/files/inline-files/Noy_Zhang_1_0.pdf)

<span id="ref-SOV-27"></span>**SOV-27** — Workers exposed to ChatGPT in the Noy & Zhang experiment were 2x as likely to use it in their real jobs two weeks later and 1.6x as likely two months later. *Status:* confirmed_fact; *verification:* verified. Source: [Study finds ChatGPT boosts worker productivity for some writing tasks (MIT News)](https://news.mit.edu/2023/study-finds-chatgpt-boosts-worker-productivity-writing-0714)

<span id="ref-SOV-28"></span>**SOV-28** — Experimental productivity evidence supports AI strengthening the Economic dimension of individual sovereignty mainly for less-experienced workers on well-specified tasks; the gains are measured as employer-side output, not as worker income or independence, so a link to individual economic autonomy is not established. *Status:* analytical_inference; *verification:* verified. Source: [Synthesis of Brynjolfsson et al. and Noy & Zhang](https://www.nber.org/papers/w31161)

<span id="ref-SOV-29"></span>**SOV-29** — Pew attitude data show high concern (81% of all adults) and low perceived control (73%) alongside expected benefits (62% of AI-aware adults think companies' AI use could make people's lives easier). This pattern is compatible with, but does not by itself demonstrate, resignation; the behavioural 'privacy paradox' is not measured by these items. *Status:* analytical_inference; *verification:* corrected. Source: [Key findings about Americans and data privacy (Pew Research Center, Oct 2023)](https://www.pewresearch.org/short-reads/2023/10/18/key-findings-about-americans-and-data-privacy/)

<span id="ref-SOV-30"></span>**SOV-30** — The decline in perceived lack of control (2019 81% -> 2023 73% for companies) coinciding with rising concern about government use and declining legal understanding suggests habituation/resignation rather than genuinely restored control; no causal evidence was located. *Status:* analytical_inference; *verification:* verified. Source: [How Americans View Data Privacy (Pew Research Center, Oct 2023)](https://www.pewresearch.org/internet/2023/10/18/how-americans-view-data-privacy/)

<span id="ref-SOV-31"></span>**SOV-31** — GDPR enforcement is heavily concentrated: roughly EUR 1.2 billion per year in 2024-2025 is small relative to the revenues of the largest platform firms, and ~57% of all fines come through a single regulator (Ireland). Fines therefore signal deterrence for Big Tech more than they deliver individual remedies. *Status:* analytical_inference; *verification:* verified. Source: [DLA Piper GDPR Fines and Data Breach Survey: January 2026](https://www.dlapiper.com/en/insights/publications/2026/01/dla-piper-gdpr-fines-and-data-breach-survey-january-2026)

<span id="ref-SOV-32"></span>**SOV-32** — AI assistants that can summarise privacy policies or automate rights requests could in principle reduce the ~200-hour reading burden, strengthening the Time and Information dimensions; no systematic evaluation of such tools was located in this session. *Status:* forecast; *verification:* verified. Source: [Inference from McDonald & Cranor 2008](https://www.technologylawdispatch.com/wp-content/uploads/sites/54/2013/02/Cranor_Formatted_Final1.pdf)


# Appendix D. Research Activity, Capabilities and Limitations Disclosure

## D.1 What was actually done

This report was produced on 18 December 2026 by a coordinated multi-agent research workflow run by an AI system (Claude, Anthropic) at the request of the commissioning user. The phases were:

| Phase | Agents | What they did |
|---|---:|---|
| 1. Parallel research | 10 | One specialist agent per workstream (history, multimodal AI, agents, economics, government, corporate, sovereignty, privacy tech, governance, forecasting inputs). Each wrote a dossier and a structured claim/dataset file. |
| 2. Independent fact-check | 10 | One adversarial verifier per dossier re-searched material claims and gave a verdict for every claim and dataset row. |
| 3. Remediation | 4 | Live re-research of the two workstreams that had fallen back on background knowledge, a new gap-fill dossier (Australia, US state AI law, FISA §702 status, Clearview enforcement, lab usage policies), and targeted re-verification of 37 high-stakes 2026 claims. |
| 4. Remediation audit | 1 | Independent verification of the 57 gap-fill claims and 50 of the most material re-researched claims. |
| 5. Synthesis & scenarios | 4 | Economics of intelligence, sovereignty and power, retroactive exposure / architectures / governance, and the structured scenario model. |
| 6. Adversarial review | 3 | A deflationary red team, an escalatory red team, and a chief analyst who adjudicated 39 challenges (28 accepted, 10 partially accepted, 0 rejected, 1 noted) and revised the synthesis and scenario files. |
| 7. Report production | 5 | Chapter writers working only from the verified ledger, synthesis and review files. |
| 8. Publication audit | 7 | Six chapter auditors checked every bracketed citation against the ledger (804 citation checks: claim text, status and verdict) and re-did the arithmetic; one critic checked cross-chapter consistency. Then a visual inspection of the rendered PDF. Results are in D.4. |

Agents ran genuinely in parallel within each phase (two concurrently, per platform limits). The canonical dataset, claim ledger, source registry and all charts were generated deterministically by scripts in `build/` from the agents' structured outputs.

## D.2 Unavailable capabilities and their consequences

- **Network allowlist.** Many primary hosts (including arxiv.org, usenix.org, metr.org, freedomhouse.org, unctad.org, oaic.gov.au, capitol.texas.gov and several news sites) could not be reached directly. Much evidence was therefore read through search-result summaries rather than full-text primary documents. Claims that rest on such summaries are labelled accordingly in the ledger notes.
- **Search budget.** A shared web-search budget was exhausted partway through several verification passes. Where this occurred, verifiers marked claims *unverifiable* rather than guessing, and the most material ones were re-checked in the remediation phase. 80 claims (about 17%) remain *unverifiable*, and 44 re-researched claims carry the status *remediated*, meaning they were re-sourced after their original fact-check but not independently re-checked a second time.
- **No visual browser, no visual evidence.** No video, image or demo was independently replicated or inspected. Assessments of the viral GPT-6.3 Astra demonstrations rely on published independent tests and reporting, not on our own experiments.
- **No experiments on real people.** In line with the research brief, no attempt was made to surveil, identify, locate or extract information about any real individual, including the people shown in the viral videos discussed.

## D.3 Conflict-of-interest disclosure

This report was written by an AI model developed by Anthropic. The subject matter includes claims about Anthropic's own models (for example, the reported refusal by Claude in the prompting video, Anthropic threat-intelligence reports and Anthropic's usage policy) and about competitors' models (OpenAI's GPT-6.3 Astra, Google's Gemini). To limit bias, claims about any AI lab were subject to the same verification standard as all other claims; the reported Claude refusal is treated as **unverifiable** and given no argumentative weight; and the adversarial review was explicitly asked to test conclusions in both directions. Readers should nonetheless weigh this disclosure when assessing lab-related sections.

## D.4 Publication audit outcome

The audit raised 51 findings. Four duplicated one another, leaving 47 unique findings. All 47 were corrected in the text before publication. They break down as follows:

- **25 overstated evidence status.** Most were estimates or inferences worded as observations, for example the 747 real-time-bidding exposures a day, a 2022 ICCL estimate, and the procurement-versus-statute inference about US surveillance growth.
- **9 internal inconsistencies.** Four were figure cross-references left wrong by a late renumbering. Others included "weakest dimension everywhere", which contradicted Table 9.1.
- **7 misstated numbers.** One example applied the Irish regulator's 57% share of *cumulative* GDPR fines to *annual* fines.
- **5 unsupported details.** One example was a dossier word count that the fact-checker could not confirm.
- **1 wrong citation.**

Five of the findings were rated material. None of them changes a headline conclusion. The full findings are in `review/R4-publication-audit.json`. The audit worked only from local files and did no new research, so it tests whether the report faithfully represents the ledger, not whether the ledger is correct.

The rendered PDF was inspected page by page as contact sheets, with spot pages at higher resolution. All 17 figure captions match their files, and every table and section cross-reference resolves.

## D.5 Unresolved uncertainties

- Events after mid-December 2026 (Senate action on the §702 extension, any OpenAI response to the Astra privacy demonstrations, EUDI wallet certification counts) were unresolved at the information cutoff.
- Several load-bearing 2026 research results (agentic mass-profiling costs, METR's Q4 2026 time-horizon update, large-scale LLM deanonymisation) are preprints or conference papers seen partly through secondary summaries; the version-dependence of headline figures is noted where relevant.
- All framework scores, maturity ratings and scenario probabilities are structured analyst judgements under documented rubrics, not statistical measurements.
- The evidence base is weighted toward the United States and Europe; coverage of China, India, Africa and Latin America relies more heavily on secondary sources.
