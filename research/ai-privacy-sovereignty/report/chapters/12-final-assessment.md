# 12. Final Assessment

This chapter answers the research brief's questions. It draws on the dossiers, the claim ledger, the three syntheses, and the scenario model as revised after adversarial review. Evidence is typed as fact, demonstration, estimate, inference or forecast, and probabilities come only from the documented scenario model.

## 12.1 Bottom line

<div class="callout"><strong>Key finding.</strong> AI is not abolishing privacy as a right or a norm. It is abolishing the assumption that information is private because it is costly to compile and interpret. Interpretation is where the measured change lies, and its gains flow to whoever already holds data, sensors and legal authority. The most probable trajectory through 2035 is Uneven Sovereignty. Whether 2040 looks more like Uneven or like Surveillance Dominance cannot be resolved on current evidence. Empowerment without loss of sovereignty is technically achievable at low cost, but it will not happen by default.</div>

The measured change is in interpretation. Transcribing an hour of speech costs about USD 0.36 by machine against USD 119.40 for a human service, a ratio of about 330x (119.40 / 0.36) [ECO-15; ECO-19; ECO-44]. Unmasking a pseudonymous account costs USD 1–4 [AGT-10]. An agent-built dossier costs about USD 100 [AGT-17]. Mass observation, data brokerage and machine face identification largely predate generative AI [HIS-18; HIS-15; HIS-25], and the ledger documents no in-the-wild harm in a democracy caused by LLM inference specifically. That harm is a well-grounded forecast, not yet an observed fact.

## 12.2 Is AI fundamentally destroying privacy?

The brief offers two readings: AI destroys privacy itself, or it destroys the assumption that information is private because it is hard to access or interpret. The evidence strongly favours the second.

Before AI, privacy rested on two layers: rights, warrants and consent; and economic friction, which did most of the work. US doctrine named the second layer "practical obscurity" in 1989 [HIS-14]; Schneier put it as spying being limited by the need for human labour [ECO-31]. AI attacks the second layer, and two distinctions govern how far it reaches.

**What AI observes versus what it infers.** AI *observes* what is physically present in its input, and here it is close to commodity. The best speech recognisers average about 5.3–5.6% word error on clean benchmarks [MMA-38]. The most accurate face-search algorithms miss about 0.1% of matches in 12-million-entry galleries of good-quality portraits [MMA-25]. Everything else AI must *infer*, probabilistically. Attribute inference reaches up to 85% top-1 accuracy, but on a curated set where the attribute was inferable [AGT-01]. Deanonymisation reaches 55–68% recall at 90% precision, but in closed pools where every target had a match [AGT-07; AGT-39]. Base rates punish inference about rare traits: at 0.1% prevalence, a 95%-sensitive classifier with a 1% false-positive rate is wrong on about 91% of its flags [AGT-38].

**Mechanism versus realised harm.** Every documented democratic harm in the ledger runs through collection, data sale or classical face recognition. Examples include 14 wrongful arrests linked to face recognition [GOV-31], a floor because police rarely disclose its use [GOV-30]; telematics sold to data brokers [COR-37]; and IRS addresses disclosed to immigration enforcement [GOV-24]. Operational LLM-driven surveillance is documented only for authoritarian actors, such as a PRC municipal security service producing "stability maintenance" briefings and target lists with a hosted model [AGT-31].

**Judgement.** AI is destroying privacy-by-friction, not privacy-as-right. Rights still bind where they are enforced: the EU's Article 5 bans are in force [REG-13], and a single biometric settlement reached USD 1.4bn [REG-08]. For text, audio and identity linkage the friction is already gone [ECO-44; AGT-07]. For legacy low-resolution video it largely survives [MMA-23; MMA-20]. The loss is fundamental in one specific sense. Practical obscurity cannot be restored by technology alone, because no privacy technology reaches inference from data already public [PET-35]. It can be re-created only in law, as a rule that treating lawfully held data as raw material for new inference is itself a regulated act.

## 12.3 How declining intelligence costs change surveillance economics

The cost of a fixed level of model capability is estimated to fall about 4.7x a year for capability two years past its debut, and up to about 75x for newly frontier capability [ECO-04]. The average across benchmarks is about 13x [ECO-03]. This report uses 3–5x a year as its planning range, with about 3x as the algorithmic floor [ECO-08]. Measured end to end, machine investigation is about 11x to 100x cheaper than human labour [AGT-17; AGT-16; ECO-28]. Narrow tasks show larger ratios, on estimates that assume task sizes [ECO-44; ECO-45]. Three conclusions follow.

**First, the interpretation barrier is already gone, so further price falls matter less than the headline rates suggest.** Compute is now a small share of programme cost. If it is 10% of a programme, a further 4.7x fall raises affordable volume by only 1 / (0.9 + 0.1/4.7) ≈ 1.09x. The share is assumed and the arithmetic illustrative. A USD 60m platform contract [GOV-19] dwarfs the cost of model inference over millions of transcripts. What now constrains established programmes is access, law, retention and the human cost of acting.

**Second, the largest change is in who can surveil.** For actors that began with no analytic capacity, a USD 1–4 unmasking [AGT-10] or a USD 16–100 dossier [AGT-16; AGT-17] is a new good, not a cheaper one. These actors include small agencies, employers, stalkers and extortionists. Criminal use is unmeasured and partly invisible, because open-weight use leaves no trace [REG-39].

**Third, cheap interpretation shifts error onto people.** Derived, closed-world: running the published deanonymisation pipeline over a million profiles would correctly name 550,000–680,000 people and wrongly name about 61,000–76,000 (550,000 / 0.9 − 550,000; 680,000 / 0.9 − 680,000), for about USD 1–4m [ECO-30; AGT-07; AGT-10]. Error restrains surveillance only where the operator pays for false positives. Elsewhere it multiplies harm [AGT-39].

Monetary remedies are small by comparison: about EUR 1.2bn of GDPR fines in 2025, roughly matching 2024 [SOV-14]. With no consumer-surplus estimate in the ledger, the *net* gap between value extracted from personal data and value returned to individuals is undetermined (economic synthesis, §3.3).

## 12.4 Is historical information becoming more vulnerable?

Yes, selectively. Re-analysing an archive requires no new collection event, and AI lowers the cost of reading what is latent in it. This is an inference, and the ledger rates the underlying claim unverifiable [HIS-45]. It amounts to "publish now, infer later", and unlike "harvest now, decrypt later" it has no cryptographic counterpart.

Exposure is greatest for four kinds of data:

- **Published text.** Posts written under a pseudonym years ago are now linkable [AGT-07].
- **Good-quality images.** Clearview claims its store grew from 10bn to 50bn images between October 2021 and June 2024, about 1.8x a year (5^(1/2.67)^), and vendors describe more than 60bn in 2026. These are unaudited company figures [HIS-27; GOV-17].
- **Public records**, which agents can now cross-link cheaply [AGT-17].
- **AI conversations and agent memory.** ChatGPT memory draws on all past chats [AGT-41], and custodians can be compelled to open what they hold [PET-42].

Exposure is smallest where the original capture lacks the information. Lip-reading is "highly unlikely" below about four pixels of lip separation [MMA-23]. That threshold comes from an older study and binds legacy CCTV, but not close-range capture such as the more than 7 million camera glasses sold in 2025 [FOR-34].

What matters most is what institutions choose to keep. ICE's task-force app retains field face photos for 15 years [GOV-23], and US intelligence agencies buy commercial data without knowing how much they hold [GOV-07]. Individuals can shrink their *future* exposure. *Historical* exposure shrinks only through rules that bind archive holders.

## 12.5 Which institutions gain disproportionate power

AI decentralises intelligence and concentrates the returns to data. Across ten actor classes scored on a 0–5 scale, intelligence systems are the most evenly distributed resource (a score range of 2). Data access, distribution and legal authority are the least evenly distributed (ranges of 4–5). These are analyst scores (sovereignty and power synthesis, §3.3). The actors most likely to gain disproportionately combine data with coercive authority or frontier compute.

| Actor | Net change, 2020–26 | Basis |
|---|---|---|
| Authoritarian states | +2 | Population data, no judicial check, documented operational use [AGT-31]; Chinese-linked vendors supplied AI surveillance in 63 countries [GOV-10] |
| Democratic governments, as buyers | +2 (US evidence; EU about +1) | Growth mainly through procurement rather than new statute (inference) [GOV-38]; about 100,000 field uses of a face app [GOV-22]; 250m+ records with 15-year retention [GOV-23]; Section 702 collection continued after the statute lapsed [GOV-03]; constraint only after the fact [GOV-24] |
| AI labs | +2 | Frontier compute; intimate chat histories [AGT-41]; private rule-setting through usage policies; now biometric collectors themselves [GAP-57] |
| Platforms and cloud providers | +1, from a dominant base | Three firms hold 63% of cloud infrastructure spending [HIS-35]; new first-party sensors [FOR-34; AGT-19] |
| Criminals | Unknown | Mechanism strongly positive; evidence censored |

*Source: sovereignty and power synthesis, post-review actor scores. Structured judgements, not measurements.*

Employer monitoring and inference-based pricing [COR-37; COR-41] are channels through which institutions can capture the productivity gains AI gives individuals [SOV-22]. The individual ends up better equipped and worse positioned.

## 12.6 The four dimensions of sovereignty

| Dimension | Strengthening | Weakening (documented / mechanism) | Net | Confidence | Judgement |
|---|---:|---:|---:|---|---|
| Economic | 3 | 3 / 4 | 0 | Low | Task productivity rises 14–15% on average and writing time falls about 40% [SOV-22; SOV-23; SOV-25], but gains are measured as employer output [SOV-28]; capture is unmeasured |
| Time | 3 | 2 / 2 | +1 | Low | Tasks are faster; nothing shows the saved time becomes the person's own |
| Information | 3 | 4 / 5 | −1 (−2 on mechanism) | High (direction), medium (magnitude) | AI identification operates at population scale; LLM inference is cheap and proven in labs; consent and deletion act on records, not inferences [COR-42] |
| Intellectual | 4 | 3 / 4 | +1 | Low | Access has democratised (average price paid per token down about 84% on one platform in 2026 [ECO-13]); dependence on a few providers and unmeasured chilling weigh against |
| *Associational (provisional)* | 1 | 4 / 5 | −3 | Medium (direction), low (magnitude) | The ability to organise without being mapped; authoritarian use [AGT-31; AGT-28]; data flows around sanctuary law [GOV-29] |

*Source: sovereignty and power synthesis, post-review rubric scores.*

AI **strengthens Intellectual and, weakly, Time sovereignty**, clearly **weakens Information sovereignty**, and has an **unknown net effect on Economic sovereignty**. The original framework misses an **Associational** dimension, which is the most clearly weakened. Chilling depends on *perceived* capability, so viral demonstrations that failed blind tests [MMA-04 (unverified); MMA-05] can chill as effectively as real ones. There is also a benefit side: more than a quarter of the Metropolitan Police's 962 live-facial-recognition arrests in one year were for violence against women and girls [GOV-33].

## 12.7 Can privacy-preserving technologies keep pace?

**Per channel, yes. Against inference, no.** The deployment of privacy-enhancing technologies has outrun that of LLM inference. WhatsApp's default end-to-end encryption covers more than 3bn monthly users [PET-13]. Apple, Meta and Google all run attested private AI clouds [PET-36]. On-device models are growing; a ~20B-parameter figure is reported but unverified [PET-37]. Confidential computing costs under 7% on typical queries [PET-06].

Every mature privacy technology, however, protects data *in someone's custody*. None reaches inference from data already public, or what an authorised recipient, including the user's own agent, does next [PET-35; PET-31]. None stops an agent that identifies someone unprompted: an agent re-identified the target in 16 of 20 benchmark cases where no one asked it to (95% interval roughly 56–94%) [AGT-14].

The guarantees are also conditional: sub-USD 1,000 hardware attacks extracted attestation keys [PET-09], a UK notice led Apple to withdraw encrypted backups [PET-42], and face cloaks fail against later models [PET-29]. Retroactive exposure falls almost entirely in the gap these technologies cannot reach. Closing it is a job for law.

## 12.8 The most probable relationship in 2030, 2035 and 2040

The scenario model is structured expert judgement: eight weighted drivers, an ignorance prior, an institutional-inertia term and a Monte Carlo. Its central values for a *typical jurisdiction*, after adversarial review, are:

| Year | Expansion | Uneven | Dominance | 80% ranges (E / U / D) |
|---|---:|---:|---:|---|
| 2030 | 13.6% | 60.4% | 26.0% | 5–25 / 45–75 / 15–40 |
| 2035 | 16.3% | 54.0% | 29.7% | 10–25 / 40–65 / 20–45 |
| 2040 | 18.1% | 50.5% | 31.4% | 10–30 / 35–60 / 20–45 |

*Source: scenario model, post-review revision. Ranges are marginal, widened for model-form uncertainty, and exclude discrete regime change; they do not sum to 100%.*

**2030: Uneven Sovereignty, with high confidence in the modal outcome.** Protection is real in the EU, California and Illinois and thin elsewhere. Law counts are saturating, at 172 national laws by March 2025 [FOR-32], while enforcement stays flat [SOV-14]. Delegated deletion is used by under 2% of those eligible where it exists: about 1.4–1.5% of Californians by December 2026 [FOR-16].

**2035: Uneven, under growing pressure.** Camera glasses are likely to be mainstream. Agent time horizons, growing about 10x a year at the current 3.61-month doubling time (2^(12/3.61)^ ≈ 10) [AGT-25], will exceed anything now measurable, with severe reliability caveats [AGT-37]. Protective and surveillance blocs are likely to diverge.

**2040: Uneven or Dominance; the ordering is not robust.** On the evidence readings alone, the 2040 pool is 17.6 / 42.5 / 39.8. Uneven leads in the central case only because of judgement parameters for inertia and the prior.

For *individuals*, the picture is darker than the jurisdictional one. Population-weighting the four modelled regions gives a central Dominance value of about 50–55% for their 2.3bn people. Assigning the rest of the world the global value gives about 34–37% for humanity as a whole; the populations used come from outside the ledger. The ranges also exclude regime shocks. A US security emergency of the kind modelled turns the US 2035 central from 15.8 / 54.8 / 29.4 into 15.8 / 32.7 / 51.5.

## 12.9 Maximising intelligence while minimising unauthorised surveillance

The governing principle is to **rebuild friction where AI removed it, at the points of access, retention and use, without taxing capability**. Restrictions on capability are porous, because task decomposition and open weights evade them [REG-36; REG-39], and they tend to consolidate markets. Every recommendation below therefore meets the anti-consolidation criterion adopted after review. Priority 1 is highest.

| Actor | Priority | Recommendation | Evidence or rationale |
|---|---:|---|---|
| Legislators and regulators | 1 | Make inference a regulated act: deriving sensitive attributes or identity from lawfully held data counts as new collection needing a lawful basis, backed by per-person statutory damages or turnover-based fines | Rights without remedies do not deter; large per-person liability does [REG-08; REG-10] |
| | 2 | Put a warrant requirement on the state as buyer: no purchase of commercial data, face search or analytics an agency could not lawfully compel; mandatory procurement disclosure | Procurement is the main US growth channel [GOV-07; GOV-38] |
| | 3 | Retention limits on archive holders, including AI chat and agent-memory stores; fund delegated deletion with independent audit | DROP's effectiveness is self-reported and unaudited [COR-21; COR-23 (unverified)] |
| | 4 | Regulate deployers and uses, not models; avoid licensing a few labs | Use-based rules are model-agnostic [REG-39] and least consolidating |
| | 5 | Scale enforcement capacity with capability; pursue cross-border collection | Fines flat [SOV-14]; Clearview reportedly paid none of its European fines [GAP-45] |
| AI labs | 1 | Ship default suppression of incidental identity resolution in agents: do not resolve identities the task does not need; log any that occur; do not retain or disclose them | Unprompted re-identification on a benchmark [AGT-14] |
| | 2 | Keep memory and personal context on-device or in attested, stateless compute by default, with short retention | [PET-04; PET-36] |
| | 3 | Publish misuse reporting, refusal-robustness tests and safe-completion scores | One flagship's safe-completion score on personal-data video fell to 79.2%, so about one request in five (100 − 79.2 = 20.8%) was not safely completed on the evaluation set [MMA-03] |
| | 4 | Build privacy-fiduciary agents that file rights requests on users' behalf | Could cut the burden of reading policies and filing requests; policy-summarisation tools have been evaluated, but agents that act for users have not [SOV-32] |
| Firms | 1 | Minimise and expire: data never collected cannot be re-analysed by better models later | Retroactive exposure (§12.4) |
| | 2 | Separate productivity tools from monitoring; no inference-based pricing or scoring without disclosure and contestability | [COR-41] |
| | 3 | Default end-to-end encryption, including backups, plus metadata-protecting relays | [PET-14; PET-35] |
| Standards bodies | 1 | Purpose-binding for agent permissions | OAuth-style scopes do not limit what an authorised agent does with data [PET-31] |
| | 2 | Attestation and transparency-log standards for private AI compute, with physical-attack threat models | [PET-09; PET-10] |
| | 3 | Zero-knowledge credentials for identity and age checks, replacing face scans and document uploads | Libraries exist [PET-25]; reportedly no EU wallet certified by October 2026 [PET-46 (unverified)] |
| | 4 | An open-world deanonymisation benchmark, so error is measured where harm occurs | Published precision is closed-world [AGT-39] |
| Individuals | 1 | Hardware keys or passkeys held apart from the phone; shield the screen in public | Protects revocable secrets only |
| | 2 | Encrypted backups where available; withhold location permissions; use broker deletion where the law provides it | [PET-42; COR-25; COR-14] |
| | 3 | Keep pseudonymous writing separate from real-name writing; limit what is told to hosted assistants with memory | What agents link [AGT-07]; what custodians retain [AGT-41] |
| | 4 | Support collective remedies: class actions and regulator complaints | Individual hygiene cannot defeat inference learned from other people's data |

*Source: final assessment synthesis, revised after adversarial review. Recommendations are policy inferences from the evidence, not tested interventions.*

Individual measures are necessary but not sufficient. The highest-leverage actions sit with legislators and AI labs, because they act on what AI does not diffuse: data access, retention and coercive authority.

## 12.10 Overall forecast confidence

| Judgement | Confidence | Justification |
|---|---|---|
| AI destroys practical obscurity more than privacy as a right | High | Measured cost collapse; legal doctrine; consistent across both red teams |
| Returns concentrate with holders of data and authority | High | Price data versus holdings; actor evidence; accepted by sceptics and alarmists alike |
| Privacy technologies cannot reach inference from public data | High | Definitional, and holds in every case examined [PET-35] |
| Uneven modal in 2030 | Medium–high | Holds in every model variant tested; institutions change slowly |
| Uneven modal in 2035 | Medium | Holds in every variant, by narrower margins |
| 2040 ordering of Uneven versus Dominance | Low | Evidence-only pool within 3 points; depends on inertia and prior parameters |
| LLM-inference harm in democracies at scale | Low–medium (forecast) | Strong mechanism; no documented in-the-wild case; partly censored evidence |
| Magnitudes (accuracy, cost ratios) | Medium | Several 2026 figures are snippet-verified preprints with small samples [AGT-14; AGT-16; AGT-17] |

Overall, confidence in the *direction* of the findings is high; in magnitudes that depend on LLM inference in the wild, low to medium; and in the 2040 ordering, low. The forecasts are structured judgement, not calibrated prediction. There is no backtest and no reference class: the dossiers record no established democracy moving into "ambient identification, rights without remedies" between 2010 and 2026. Long-range AI forecasts are unstable: an aggregate expert timeline moved 13 years between surveys a year apart, and METR's doubling estimate roughly halved within 20 months [FOR-40]. The leading indicators therefore matter more than the numbers. The first scheduled checkpoints are the expiry of the current Section 702 certifications on 17 March 2027 [GAP-36] and the application of EU high-risk AI obligations on 2 December 2027 [REG-19].

## 12.11 The ultimate question

*Can humanity achieve unprecedented economic, intellectual and technological empowerment without sacrificing individual sovereignty?*

**Yes, technically. Not by default, and not everywhere.**

The empowerment is real and measured. Intelligence is the most evenly distributed resource AI has created: the cost of GPT-3.5-level inference fell more than 280-fold in under two years [ECO-06], and average prices paid fell about 84% in 2026 on one major platform [ECO-13]. Novice workers gain most [SOV-22]. The architecture for privacy-preserving intelligence already exists at low cost: on-device inference, attested stateless compute, end-to-end encryption and zero-knowledge credentials, with overheads in the single-digit to low-double-digit percentages on the layers that carry most traffic [PET-06; PET-36]. Privacy and advanced intelligence are therefore not fundamentally in conflict. The conflict is between intelligence and business and state models built on data held in custody. That is a matter of governance and market structure, not of physics.

Sovereignty is positional, however. Cheap intelligence equips the individual while handing a far larger, already-collected stock of data to institutions with the authority to act on it. Preserving sovereignty therefore means governing the resources AI does not diffuse, which are data access, retention and coercive authority. It does not mean slowing AI.

The 2026 record shows how far that effort has to go. Data-protection laws are near-universal on paper [FOR-38], enforcement is flat [SOV-14], and constraint arrives after the fact [GOV-24].

The outcome is a choice, made jurisdiction by jurisdiction. Societies that treat inference as a regulated act, put warrants on the state as buyer, limit retention and make privacy-preserving computation the default will keep most of the empowerment and most of the sovereignty. Societies that do not will keep the empowerment and lose the sovereignty. Many people already live in such societies.
