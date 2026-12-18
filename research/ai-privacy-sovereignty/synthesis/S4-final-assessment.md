# S4. Final Assessment: AI, Privacy and Individual Sovereignty

*Chief analyst's assessment, 18 December 2026. Draws on dossiers 01–11, the claim-verification ledger, the remediation audit, syntheses S1–S3 and the scenario model as revised after red-team review (`review/R3-adjudication.md`). Bracketed IDs are ledger claims; weak statuses are flagged (unv = unverifiable, nc = not_checked). Evidence is typed as fact, demo, estimate, inference or forecast. Probabilities come only from the documented scenario model.*

## Bottom line

AI is not abolishing privacy as a right or a norm. It is abolishing the *assumption* that information is private because it is costly to compile and interpret. This is "practical obscurity", and it protected most people most of the time without any law. The measured change is in interpretation. Transcribing an hour of speech costs about USD 0.36 against about USD 119 for a human [ECO-44]. Unmasking a pseudonymous account costs USD 1–4 [AGT-10]. An agent-built dossier costs about USD 100 [AGT-17]. The gains accrue to whoever already holds data, sensors and legal authority. Mass observation, data brokerage and face identification largely pre-date generative AI [HIS-18; HIS-25; HIS-15]. The ledger documents no in-the-wild harm in a democracy from LLM inference specifically, so that harm is a well-grounded forecast, not yet an observed fact. The most probable trajectory through 2035 is **Uneven Sovereignty**: real protection for some jurisdictions, incomes and channels, and very little for others. Whether 2040 looks more like Uneven or like Surveillance Dominance cannot be resolved on current evidence. Humanity can have unprecedented AI-driven empowerment without surrendering sovereignty, because the privacy-preserving building blocks cost little capability. It will not happen by default. It requires deliberately rebuilding, in law and architecture, the friction that AI removed, and the 2026 enforcement indicators show no sign that this is under way.

## 1. Is AI fundamentally destroying privacy?

The research question offers two readings: AI destroys privacy itself, or it destroys the assumption that information is private because it is hard to access or interpret. The evidence strongly favours the second.

Before AI, privacy rested on two layers: rights, warrants and consent; and economic friction, which did most of the work. US doctrine named the second layer "practical obscurity" [HIS-14]; spying was limited by the need for human labour [ECO-31].

AI attacks the second layer. Two distinctions decide how far it reaches.

**Observation versus inference.** AI can *observe* what is physically present in its input, and here it is close to commodity. The best speech recognisers average about 5.3–5.6% word error on clean benchmarks [MMA-38], and face search misses about 0.1% of matches in 12-million galleries on good-quality portraits [MMA-25]. Everything else AI must *infer*, probabilistically. Attribute inference reaches up to 85% top-1 accuracy, but on a curated set where the attribute was inferable [AGT-01]. Deanonymisation reaches 55–68% recall at 90% precision, but in closed pools where every target had a match [AGT-07; AGT-39]. Base rates punish inference about rare traits: at 0.1% prevalence, a 95%-sensitive classifier with a 1% false-positive rate is wrong on about 91% of its flags [AGT-38].

**Mechanism versus realised harm.** Every documented democratic harm in the ledger runs through collection, data sale or classical face recognition:

- 14 wrongful arrests linked to face recognition [GOV-31], a floor because police rarely disclose its use [GOV-30];
- telematics sold to insurers [COR-37];
- real-time bidding exposure at about 747 events per US person per day [COR-25];
- IRS addresses shared with ICE [GOV-24].

Operational LLM-driven surveillance is documented only for authoritarian actors, such as a PRC municipal security service's "stability maintenance" briefings and target lists [AGT-31].

The prompting video gets the direction right and the specifics wrong. It over-claims the spectacular capabilities and under-claims the mature ones:

| Video claim or omission | Evidence | Verdict |
|---|---|---|
| Long-distance lip-reading | 8.2% of words unaided in a blind test [MMA-05]; ~1/3 in another [MMA-07]; 71.7% only with four specialist models on close footage [MMA-06] | Over-claim |
| Handwriting from pen motion | Reproduced by The Verge [MMA-08]; peer-reviewed precedent [MMA-42] | Fair |
| Passcodes from finger motion | n = 5, no protocol [MMA-09]; random in The Verge's test [MMA-08]; 30% in 3 tries for a peer-reviewed covered-hand ATM model [MMA-15] | Over-claim; the risk is real |
| Shredded documents | Unverifiable demo [MMA-12] | Unsupported |
| All cameras + face ID → name, email, location, passwords, conversations at scale | Each link shown only in isolation; footage siloed; face ID weak in the wild [MMA-26] | Speculative |
| Public models lag internal ones | 37.0 vs 47.2 km median geolocation error [MMA-30] | True but small |
| Three companies control it | True for cloud (63%) [HIS-35]; false for models, given the open-weight shift [ECO-13] | Half right |
| Claude refused the same task | Unverifiable [MMA-10] | Unverified |
| *Omitted:* text deanonymisation, agentic profiling, unprompted re-identification | [AGT-07; AGT-10; AGT-16; AGT-17; AGT-14] | Under-claim: the most mature threats |
| *Omitted:* state procurement and retained archives | [GOV-38; GOV-19; HIS-27; GOV-23] | Under-claim |

**Judgement.** AI is destroying privacy-by-friction, not privacy-as-right. Rights still bind where they are enforced: Article 5's bans are in force [REG-13], and a single biometric settlement reached USD 1.4bn [REG-08]. But for text, audio and identity linkage the friction is already gone [ECO-44; AGT-07]. For legacy low-resolution video it largely survives [MMA-23; MMA-20]. The loss is fundamental in one specific sense. Practical obscurity cannot be restored by technology alone, because no privacy-enhancing technology reaches inference from data that is already public [PET-35]. It can be re-created only in law, as a rule that treating lawfully held data as raw material for new inference is itself a regulated act. Outside the ledger, Nissenbaum's contextual integrity supplies the normative basis: privacy concerns appropriate flows, not secrecy.

## 2. How declining intelligence costs change surveillance economics

The cost of a fixed level of model capability falls roughly 3–5x a year for the mature capability surveillance uses. It falls faster, up to about 13x, for capability that has just reached the frontier [ECO-03; ECO-04; ECO-08]. Measured end-to-end, machine investigation is about 11x to 100x cheaper than human labour [AGT-17; AGT-16; ECO-28]. Narrow tasks show ratios of several hundred, on estimates that assume task sizes [ECO-44; ECO-45]. Three conclusions follow.

**First, the interpretation barrier is already gone, so further price falls matter less than the headline rates suggest.** Compute is now a small share of programme cost. If it is 10% of a programme, a further 4.7x fall raises affordable volume by only 1 / (0.9 + 0.1/4.7) ≈ 1.09x. The arithmetic is illustrative and the share is assumed. A USD 60m platform contract [GOV-19] dwarfs the USD 20,000–1.4m that model inference over ten million transcripts would cost (S2 §2.1). What constrains established programmes now is access, law, retention and the human cost of acting.

**Second, the largest change is in who can surveil.** For actors who began with no analytic capacity, a USD 1–4 unmasking [AGT-10] or a USD 16–100 dossier [AGT-16; AGT-17] is a new good, not a cheaper one. These actors include small agencies, employers, stalkers and extortionists. Criminal use is unmeasured and partly invisible, because open-weight use leaves no trace [REG-39].

**Third, cheap interpretation shifts error onto people.** *Derived, closed-world:* running the published deanonymisation pipeline over a million profiles would correctly name 550,000–680,000 people. It would wrongly name about 61,000–76,000 (550,000 / 0.9 − 550,000; 680,000 / 0.9 − 680,000), for about USD 1–4m [ECO-30; AGT-07; AGT-10]. Error restrains surveillance only where the operator pays for false positives; elsewhere it multiplies harm [AGT-39].

Monetary remedies are small: GDPR fines are flat at about EUR 1.2bn a year [SOV-14]. With no consumer-surplus estimate in the ledger, the *net* "Capture Gap" is undetermined (S1 §3.3).

## 3. Is historical information becoming more vulnerable?

Yes, selectively. Re-analysing an archive needs no new collection event, and AI lowers the cost of reading and inferring from what is latent in it (inference; HIS-45 unv). This is "publish now, infer later", and it has no cryptographic counterpart.

Exposure is greatest for:

- **Published text.** Posts written under a pseudonym in 2012 are now linkable [AGT-07].
- **Good-quality images.** Clearview claims its store grew from 10bn to 50bn images between 2021 and 2024 (5^(1/2.67) ≈ 1.8x a year) and to more than 60bn by 2026; these are unaudited vendor figures [HIS-27; GOV-17].
- **Public records**, which agents can now cross-link [AGT-17].
- **AI conversations and agent memory.** ChatGPT memory draws on all past chats [AGT-41]. Custodians can be compelled to open what they hold [PET-42].

Exposure is smallest where the capture lacks the information: lip-reading is "highly unlikely" below about four pixels of lip separation [MMA-23], an empirical threshold from older models that binds legacy CCTV but not close-range capture such as the 7m+ camera glasses sold in 2025 [FOR-34].

What matters is what institutions choose to keep: ICE keeps field face photos for 15 years [GOV-23], and intelligence agencies buy commercial data without knowing how much they hold [HIS-10].

Individuals can shrink *future* exposure; *historical* exposure shrinks only through rules that bind archive holders.

## 4. Who gains disproportionate power

AI decentralises intelligence and concentrates the returns to data (S2 §3.3). Across ten actor classes, intelligence is the most evenly distributed resource, with a score range of 2 on a 0–5 scale. Data access, distribution and legal authority are the least evenly distributed, with ranges of 4–5. These are analyst scores. The actors most likely to gain disproportionately are those that combine data with coercive authority or frontier compute.

1. **Authoritarian states** (+2 net change, 2020–26). They have population data, no judicial check and documented operational use [AGT-31]. Chinese-linked vendors supplied AI surveillance in 63 countries [GOV-10].
2. **Democratic governments as buyers** (+2, revised up from +1; US evidence, EU about +1). Growth came through procurement, not statute [GOV-38]: Palantir's ImmigrationOS at about USD 60m [GOV-19], about 100,000 field uses of Mobile Fortify [GOV-22], and 250m+ records with 15-year retention [GOV-23]. The 2026 Section 702 lapse had no operational effect, because collection continued [GOV-03]. Constraint has arrived only after the fact [GOV-24].
3. **AI labs** (+2). They control frontier compute, hold intimate chat histories [AGT-41] and act as private legislators through usage policies. They are also now biometric collectors themselves [GAP-57, corrected in the audit].
4. **Platforms** (+1, from an already dominant base). Three firms hold 63% of cloud infrastructure spending [HIS-35], and new first-party sensors are arriving [FOR-34; AGT-19].

Employer monitoring and inference-based pricing [COR-37; COR-41] are channels through which institutions can capture the productivity gains AI gives individuals [SOV-22].

## 5. The four dimensions of sovereignty

| Dimension | Strengthening | Weakening (documented / mechanism) | Net | Confidence | Judgement |
|---|---|---|---|---|---|
| Economic | 3 | 3 / 4 | 0 | Low | Task productivity rises 14–15% on average and about 40% in writing time [SOV-23; SOV-25], but it is measured as employer output [SOV-28]; capture is unmeasured |
| Time | 3 | 2 / 2 | +1 | Low | Tasks are faster; nothing shows the saved time becomes the person's own |
| Information | 3 | 4 / 5 | −1 (−2 on mechanism) | High direction, medium magnitude | AI identification operates at population scale; LLM inference is cheap and proven in labs; consent and deletion act on records, not inferences [COR-42] |
| Intellectual | 4 | 3 / 4 | +1 | Low | Access has democratised (prices down ~84% on one platform [ECO-13]); dependence on a few providers and chilling effects (unmeasured) weigh against |

AI **strengthens Intellectual and, weakly, Time sovereignty**, clearly **weakens Information sovereignty**, and has an **unknown net effect on Economic sovereignty**. The framework also misses an **Associational** dimension: the ability to organise without being mapped. That is the most clearly weakened dimension (provisionally −3), on the strength of authoritarian use [AGT-31; AGT-28] and data flows around sanctuary law [GOV-29]. Chilling depends on *perceived* capability, so viral demos that failed blind tests [MMA-04 unv; MMA-05] can chill as effectively as real ones. There is a benefit side as well: more than a quarter of the Met's 962 live-facial-recognition arrests were for violence against women and girls [GOV-33].

## 6. Can privacy-preserving technologies keep pace?

**Per channel, yes. Against inference, no.** The deployment curve of privacy-enhancing technologies has outrun that of LLM inference:

- default end-to-end encryption for more than 3bn WhatsApp users [PET-13];
- attested private AI clouds at Apple, Meta and Google [PET-36];
- on-device models (a ~20B figure is reported but unverified in the audit [PET-37]);
- confidential computing at under 7% overhead on typical queries [PET-06].

But every mature privacy technology protects data *in someone's custody*. None reaches inference from data already public, or what an authorised recipient does next [PET-35; PET-31]. None stops an agent that identifies someone unprompted. An agent re-identified the target in 16 of 20 benchmark cases where no one asked it to (95% interval roughly 56–94%) [AGT-14].

The guarantees are also conditional: sub-USD 1,000 interposer attacks extracted attestation keys [PET-09], a UK notice led Apple to withdraw Advanced Data Protection [PET-42], and face cloaks fail against later models [PET-29]. Retroactive exposure falls almost entirely in the gap that these technologies cannot reach. Closing that gap is a job for law.

## 7. The most probable relationship, 2030–2040

The revised scenario model (structured expert judgement: eight weighted drivers, an ignorance prior, an inertia term, Monte Carlo) gives central values for a *typical jurisdiction* are:

| | Expansion | Uneven | Dominance | 80% ranges (E / U / D) |
|---|---|---|---|---|
| 2030 | 13.6 | 60.4 | 26.0 | 5–25 / 45–75 / 15–40 |
| 2035 | 16.3 | 54.0 | 29.7 | 10–25 / 40–65 / 20–45 |
| 2040 | 18.1 | 50.5 | 31.4 | 10–30 / 35–60 / 20–45 |

**2030: Uneven Sovereignty, with high confidence in the modal outcome.** Protections are real in the EU, California and Illinois and thin elsewhere; law counts saturate (172 national laws [FOR-32]) while enforcement stays flat [SOV-14], and delegated deletion is used by under 2% where it exists [FOR-16].

**2035: Uneven, under growing pressure.** Camera glasses go mainstream; agent horizons, growing about 10x a year at the current 3.61-month doubling [AGT-25], exceed anything measurable, with severe reliability caveats [AGT-37]; protective and surveillance blocs diverge.

**2040: Uneven or Dominance; the ordering is not robust.** On the evidence readings alone, the 2040 pool is 17.6 / 42.5 / 39.8. Uneven leads in the central case only because of judgement parameters for inertia and the prior.

For *individuals*, the picture is darker than the jurisdictional one. Population-weighting the four modelled regions gives a central Dominance value of about 50–55% for their 2.3bn people. Assigning the rest of the world the global value gives about 34–37% for humanity, using populations from outside the ledger. The ranges exclude regime shocks. A US security emergency of the kind modelled turns 2035 from 15.8 / 54.8 / 29.4 into 15.8 / 32.7 / 51.5.

## 8. Maximising intelligence while minimising unauthorised surveillance

The principle is to **rebuild friction where AI removed it, at the points of access, retention and use, without taxing capability**. Restrictions on capability are porous [REG-36; REG-39] and tend to consolidate the market. Outside the ledger, studies of GDPR found reduced vendor diversity and a larger Google share. Recommendations are listed in priority order.

**Legislators and regulators**

1. *Make inference a regulated act.* Treat deriving sensitive attributes or identity from lawfully held data as a new collection that needs a lawful basis. Back it with per-person statutory damages or turnover-based fines, which deter where rights without remedies do not [REG-08; REG-10].
2. *Put a warrant requirement on the state as buyer.* Bar agencies from purchasing commercial data, face search or analytics they could not lawfully compel [GOV-07; GOV-38]. Require procurement disclosure.
3. *Set retention limits on archive holders*, including AI chat and agent-memory stores, and fund delegated deletion on the DROP model with independent audit. Its effectiveness is currently self-reported [COR-21; COR-23 unv].
4. *Regulate deployers and uses, not models*; licensing a few labs would entrench incumbents.
5. *Fund enforcement capacity to grow with capability*, and pursue cross-border collection; the reported Clearview collection rate is zero [GAP-45, audit-verified].

**AI labs**

1. *Ship default suppression of incidental identity resolution* in agents: do not resolve identities the task does not need, log any that occur, and do not retain them [AGT-14].
2. *Keep memory and personal context on-device or in attested, stateless compute by default* [PET-04; PET-36], with short retention.
3. *Publish misuse reporting, refusal-robustness tests and safe-completion scores.* One flagship's safe-completion score on personal-data video fell to 79.2% [MMA-03].
4. *Build privacy-fiduciary agents* that file rights requests; these remain unevaluated [SOV-32].

**Firms**

1. *Minimise and expire.* Data never collected cannot be re-analysed later.
2. *Separate productivity tools from monitoring.* Do not price or score individuals by inference without disclosure and contestability [COR-41].
3. *Adopt default end-to-end encryption, including backups, and metadata-protecting relays* [PET-14; PET-35].

**Standards bodies**

1. *Purpose-binding for agent permissions.* OAuth scopes do not limit what an authorised agent does with the data it receives [PET-31].
2. *Attestation and transparency-log standards for private AI compute*, with physical-attack threat models [PET-09; PET-10].
3. *Zero-knowledge credentials for identity and age checks*, so that face scans and document uploads are not needed [PET-25]. No EU wallet had been certified by October 2026 [PET-46 unv].
4. *An open-world deanonymisation benchmark*, so that error rates are measured where harm occurs [AGT-39].

**Individuals** (necessary, not sufficient)

1. Use hardware keys or passkeys held apart from the phone, and shield the screen in public.
2. Turn on encrypted backups where available [PET-42]. Withhold location permissions [COR-25]. Use broker deletion where the law provides it [COR-14].
3. Keep pseudonymous writing separate from real-name writing, since that is what agents link [AGT-07]. Limit what is told to hosted assistants with memory [AGT-41].
4. Support collective remedies, such as class actions and regulator complaints. Individual hygiene cannot defeat inference learned from other people's data.

## 9. Forecast confidence

| Judgement | Confidence | Justification |
|---|---|---|
| AI destroys practical obscurity more than privacy as a right | High | Measured cost collapse; doctrine; consistent across reviewers |
| Returns concentrate with data and authority holders | High | Price data versus holdings; actor evidence; shared by sceptics |
| PETs cannot reach inference from public data | High | Definitional, plus every case examined |
| Uneven modal in 2030 | Medium–high | Holds in every model variant tested; institutions are slow |
| Uneven modal in 2035 | Medium | Holds in every variant, by narrower margins |
| 2040 ordering of Uneven versus Dominance | Low | Evidence-only pool within 3 points; depends on inertia and prior parameters |
| LLM-inference harm in democracies at scale | Low–medium (forecast) | Strong mechanism; no documented in-the-wild case; partly censored evidence |
| Magnitudes (accuracy, cost ratios) | Medium | Many 2026 figures are snippet-verified preprints with small n [AGT-14; AGT-16; AGT-17] |

The forecasts are structured judgement, not calibrated prediction. There is no backtest, and long-range AI forecasts are unstable: expert timelines moved 13 years between surveys a year apart [FOR-40]. The leading indicators matter more than the numbers. The first scheduled checkpoints are Section 702 certification expiry on 17 March 2027 and EU high-risk obligations on 2 December 2027 [REG-19].

## 10. The ultimate question

*Can humanity achieve unprecedented economic, intellectual and technological empowerment without sacrificing individual sovereignty?*

**Yes, technically. Not by default, and not everywhere.** The empowerment is real and measured. Intelligence is the most evenly distributed resource AI has created [ECO-06; ECO-13], and novice workers gain most [SOV-22]. The architecture for privacy-preserving intelligence exists at low cost: on-device inference, attested stateless compute, end-to-end encryption and zero-knowledge credentials. Their overheads are single-digit to low-double-digit percentages [PET-06; PET-36]. Privacy and advanced intelligence are therefore not fundamentally in conflict. The conflict is between intelligence and *business and state models built on data held in custody*, and that is a matter of governance and market structure, not of physics.

Sovereignty is positional, however. Cheap intelligence equips the individual while handing a far larger, already-collected stock of data to institutions with the authority to act on it. The individual ends up better equipped and worse positioned (S2 §3.5). Preserving sovereignty therefore means governing the resources AI does not diffuse: data access, retention and coercive authority. It does not mean slowing AI.

The 2026 record shows where that effort stands: laws near-universal on paper [FOR-38], enforcement flat [SOV-14], constraint after the fact [GOV-24].

The outcome is therefore a choice, made jurisdiction by jurisdiction. Societies that treat inference as a regulated act, put warrants on the state as buyer, limit retention and make privacy-preserving computation the default will keep most of the empowerment and most of the sovereignty. Societies that do not will keep the empowerment and lose the sovereignty, and many people already live in them.
