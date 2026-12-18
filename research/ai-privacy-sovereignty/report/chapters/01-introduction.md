# 1. Introduction: The Question, Method and Evidence Standard

## 1.1 The research question

This report asks one question. Is artificial intelligence destroying privacy itself, or is it destroying an older and less examined assumption: that information is private because it is hard to reach, compile and interpret?

The distinction matters for policy. If AI is abolishing privacy as a right or a social norm, the right response is defensive, and probably futile. If it is abolishing *privacy by friction*, the right response is to identify which frictions protected people, which of them AI removes, and which can be rebuilt deliberately in law, architecture or markets. US law has named that friction before. In 1989 the Supreme Court recognised a privacy interest in the "practical obscurity" of compiled records, even though each underlying record was public [HIS-14]. Two decades later, a leading cost analysis estimated that physically following a person cost hundreds of dollars an hour, while carrier location tracking cost a few dollars or less [ECO-23; ECO-25]. That analysis also noted that its figures covered only the *acquisition* of data, not the cost of reviewing it [ECO-26]. Review is the step that AI now automates.

The report's subtitle, *the economics of information sovereignty*, describes the method. Surveillance is treated as a production process with inputs (sensors, data, compute, analysts, legal authority) and costs. Privacy is treated partly as the by-product of those costs. Information sovereignty means a person's practical ability to control what is known and inferred about them. The report asks how falling interpretation costs shift that control between individuals, firms and states.

## 1.2 The prompting video

The immediate prompt for the study was a December 2026 video by the journalist Max Fisher, *AI Probably Just Killed Privacy Forever*. It appeared within days of OpenAI's release of GPT-6.3 Astra on 11 December 2026, the company's first flagship in its Astra family to process sound and video natively [MMA-01]. A wave of viral demonstrations followed on 15–16 December.

As summarised in the commissioning brief, the video's thesis runs as follows. New multimodal models can recover information that people reasonably assumed was safe:

- conversations, read from lip movements at a distance;
- handwriting, reconstructed from the motion of a hand;
- phone passcodes, inferred from finger movements;
- shredded documents, reassembled from scraps.

Combined with the world's camera networks and face identification, the video argues, these capabilities could yield a person's name, email, location, passwords and conversations at scale. It also argues that publicly released models lag the capabilities labs hold internally, that capability is accelerating, and that one competing model (Anthropic's Claude) refused the same tasks. It recommends two-factor authentication, authenticator apps, hardware keys and unique passwords. It closes by arguing that three companies control the technology and that Congress could force limits on them.

Two caveats apply to this summary. First, the research team could not locate the video itself, so its claims were mapped by inference onto the public demonstrations that match them. Second, the brief describes a lip-reading demo at a "baseball game", but every source found concerns a couple at an Indiana Pacers basketball game. That discrepancy is flagged, not resolved [MMA-04]. The report tests the video's claims as stated, without assuming they are right or wrong. In brief, the evidence supports the video's *direction* but not most of its specifics. The most viral lip-reading claim failed blind tests: unaided, the model identified 8.2% of words, and it reached 71.7% only by orchestrating four specialist models on close footage [MMA-05; MMA-06]. Meanwhile the video omits the most mature threat in the evidence base. That threat is cheap, text-based deanonymisation, at USD 1–4 per profile [AGT-07; AGT-10].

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

Every empirical statement in this report carries one or more ledger identifiers in square brackets, such as [HIS-13]. These link to the reference appendix, which gives the current claim text, source and verification note. Each claim also carries an evidence status. Statuses describe *what kind of knowledge* a claim is, separately from whether it survived checking. Table 1.2 sets out the taxonomy.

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

Unverifiable claims are not discarded. Some are the only available measure of something important, such as the official count of Section 702 targets for 2025 [HIS-09]. The prose flags them as "unverified" or "reportedly" and does not rest a conclusion on them alone. "Verified" also has a limited meaning for analytical inferences: it confirms that the inputs and reasoning are sound, not that the inference is proven.

<div class="callout"><strong>Key finding.</strong> Of 484 claims, 360 (74.4%) were verified or corrected against independent sources (311 + 49 = 360; 360 / 484 = 74.4%). None was refuted. One claim in six remains unverifiable and is flagged wherever it is used.</div>

## 1.7 Disclosed limitations

The evidence base has five limitations. Each bears on how much weight particular findings can carry.

**Primary sources were often unreachable.** The research environment could not resolve many primary hosts, including preprint servers, conference sites, several government domains and some news sites. Much evidence was therefore read through search-engine result summaries rather than in full. A keyword count of the verifier notes is approximate but indicative. About 99 of 484 notes (20%) record a blocked or unresolvable host. About 146 (30%) record that the check rested at least partly on the checker's own background knowledge rather than a live source.

**Search budgets ran out.** The workstreams shared a single web-search budget, and it was exhausted partway through several verification passes. In one workstream it ran out after four queries. About 67 verifier notes (14%) mention the constraint, concentrated in the government and privacy-technology checks. Where it bit, verifiers marked claims unverifiable rather than guess, and the most material were re-checked later.

**The evidence base is centred on the United States.** Legal history, enforcement records and procurement data are richest for the United States. The European Union and United Kingdom are covered in moderate depth. Australia is covered mainly through the gap-fill workstream. China, India, Africa and Latin America rely heavily on secondary sources. The scenario model's own documentation notes that its US results track its global ones partly for this reason.

**Recent events are thinly sourced.** Of the 484 claims, 312 (64%) are dated 2025 or 2026 (139 + 173 = 312; 312 / 484 = 64.5%). Several late-2026 events rest on a single outlet or on early reporting. Examples include the reported terms of the December 2026 Section 702 compromise [GAP-38] and the viral December demonstrations, several of which remain unverifiable [MMA-04; MMA-12]. The Senate's position on Section 702 was explicitly flagged for re-checking before publication [GAP-35].

**Source quality is mixed.** By source type, journalism supplies 103 claims, NGO research 76, industry 65, government 58 and peer-reviewed work 61 (12.6%). Verifiers also found that some sources labelled peer-reviewed were essays or preprints. No video, image or demonstration was independently replicated, and no experiment involved any real person.

<div class="callout warn"><strong>Evidence caution.</strong> The report was written by an AI model developed by Anthropic, and some of its subject matter concerns Anthropic's own models and its competitors'. Lab-related claims were held to the same verification standard as all others. The reported refusal by Claude in the prompting video is unverifiable [MMA-10] and carries no argumentative weight. The full disclosure appears in Appendix D.</div>

## 1.8 How to read the figures and numbers

The figures are generated directly from the canonical verified dataset and the ledger. In data charts, **filled markers and solid bars** show values that are confirmed, corroborated or verified. **Hollow markers** show estimates, forecasts or values not independently verified. Where bars are used, **light bars** mark values that were not independently verified. In conceptual diagrams, **dashed outlines** mark forecast stages. Every caption names its source.

Derived numbers in the text show their arithmetic, or point to the synthesis section that derives them. Scenario probabilities are quoted only from the post-review scenario model. Ranges are reported as 80% intervals that exclude discrete regime change. Monetary figures are in nominal US dollars unless stated otherwise.

The next chapter turns to history. It traces how surveillance capacity was built between 2000 and 2026, which frictions limited it, and where AI enters the story.
