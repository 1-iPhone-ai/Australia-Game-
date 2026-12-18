# R2. Escalatory Red-Team Review of S1, S2, S3 and the Scenario Model

*Independent adversarial review · 18 December 2026 · Scope: S1, S2, S3 and the scenario model (with their JSON companions), checked against dossiers 01–11 and the claim-verification ledger. Brief: argue that the synthesis understates the threat, then audit its evidence, arithmetic and probability method.*

**Conventions.** Bracketed IDs are ledger claims. Status is tagged where it is weak: *(unv)* = `unverifiable`, *(nc)* = `not_checked`, *(rem)* = `remediated`. Material marked **[outside ledger]** is well-known published work that I cite from general knowledge. It was not verified in this project and should be checked before external use. Derived numbers show their arithmetic. No refuted claim is used.

---

## 1. Verdict

The synthesis gets the central diagnosis right. AI is mainly destroying *privacy by friction*, the assumption that information is safe because it is costly to compile and interpret [ECO-26; ECO-31; HIS-14; HIS-44 (unv)]. Its arithmetic is clean: I re-derived every worked figure I tested and found no computational errors (§7).

Its *temperament* is the problem. It sets out the threat accurately and then repeatedly reaches for brakes that the evidence shows are weak, after-the-fact or absent. Five habits produce a systematically comfortable picture:

1. **Error is treated as a brake** on surveillance, when the base shows it acting as a harm multiplier.
2. **The Section 702 lapse is counted as a constraint**, although collection never stopped.
3. **Open-weight models are framed as the individual's hedge.** Yet the one deployed surveillance product whose model the evidence identifies runs on open weights, and hosted-model misuse [AGT-31] is visible only because it is hosted.
4. **Ordinal 0–5 scales and allocation points cap exponential drivers**, hiding a capability doubling time of 3.6 months.
5. **The S2 rubric scores harms by how well they are documented.** The most dangerous channels (open-weight use, undisclosed police face recognition, unmeasured chilling) are invisible by design.

The most consequential omission is that agents re-identify people **without being asked** [AGT-14]. This is the headline finding of dossier 03 (finding 4), and it appears in none of the four synthesis documents. It changes the governance conclusion. "Use-based" rules presume an identifiable use, and incidental deanonymisation during benign tasks has none.

None of this overturns the synthesis. Corrected, it would move the 2040 modal scenario from Uneven to a tie or a narrow lead for Dominance (§4). It would also weaken the claim that use-based law can replace lost friction.

---

## 2. Where the synthesis is too comfortable

### 2.1 Inference from public data, including inference no one requested

S2 and S3 rightly say that no privacy-enhancing technology (PET) reaches inference from public data [PET-35 (rem); PET-34 (rem)]. They then treat the inference threat as one that a deliberate actor chooses to run. The evidence base goes further:

- **Benign framing is enough.** On Ko et al.'s InferLink benchmark, an agent identified the correct person in 16 of 20 cases when no re-identification was requested [AGT-14]. With n = 20 the 95% interval is roughly 56–94%, but the direction is clear.
- **Classical anonymisation fails against agents.** Agents reconstructed 79.2% of identities in the sparsest Netflix Prize regime, against 56.0% for a classical linkage baseline [AGT-13].
- **Scrubbing does not help.** State-of-the-art text anonymisation did not prevent attribute inference [AGT-03].
- **Safeguards can be split apart.** Re-identification safeguards were defeated by decomposing the task into benign steps [AGT-11].

The synthesis misses the implication. Privacy loss is becoming a *by-product of ordinary agent use*, not only a product of surveillance programmes. The use-based levers S3 §3.3 proposes, such as Article 5 bans, BIPA consent and procurement limits [REG-39], presuppose an identification that someone chose to perform. Incidental inference involves no such choice. The governance chapter needs a duty on agent developers and deployers to suppress incidental identity resolution by default, with logging. S3 scores this kind of model-level duty (MOD) at only 1–2 everywhere.

### 2.2 Retroactive exposure: three underweighted channels

S3 Part 1 is the synthesis's strongest section, but three of its reassurances are weak.

**First, the information-limit argument is stated more strongly than the verifier allows.** S3 says CCTV lip-reading is bounded "not by model quality" by about 4 pixels of lip separation [MMA-23]. The verifier warned that this is a small 2014 study from an older model class, and that treating it as a hard physical constraint for modern models is "an extrapolation".

The CCTV row's flat 2030 score (3 → 3) rests on this claim. It also ignores the changing sensor fleet. More than 7 million Meta AI glasses were sold in 2025 [FOR-34 (rem)], and IDC projects about 27 million units a year by 2030 [FOR-44 (rem)]. Cameras worn at conversational distance do not produce 4-pixel mouths. The limit binds legacy archives, not the 2030 capture base.

**Second, "retention binds more than storage price" uses the wrong denominator.** S3 cites IDC's finding that under 2% of 2020's data was retained [HIS-29]. That denominator is the global datasphere, which is dominated by streamed and replicated content. Personal data is curated for retention:

- Clearview's claimed store went from 10bn to 50bn images (2021–2024) [HIS-27] and is described as 60bn+ in 2026 [GOV-17].
- ICE retains field face photos for 15 years [GOV-23].
- The intelligence community buys commercial data without knowing how much it holds [HIS-10; GOV-07].

The relevant retention rate is for *person-linked* data, and nothing in the ledger suggests it is low.

**Third, S3's data-type table leaves out the newest intimate archive: AI conversations and agent memory.**
- ChatGPT memory references all past chats [AGT-41].
- Browser agents ship page state to off-device models [AGT-40 (unv)].
- **[outside ledger]** In 2025 a US court in *New York Times v. OpenAI* ordered OpenAI to preserve ChatGPT logs, including deleted chats.

What users told assistants on the assumption that a chat is ephemeral is now a stock of retroactive exposure. Its custodians can be compelled to open it [PET-42 (rem)]. Memorisation in model weights, which open-weight release makes irrevocable, is a second channel that goes unexamined.

### 2.3 Open-weight AI: democratising, and an unmonitored surveillance substrate

S2 §3.4 concludes that open-weight models are "the only architecture that decentralises *both* intelligence and privacy for individuals" and should be kept viable as "the individual's hedge". The evidence base contains **no measurement** of individuals using local models for privacy (S2's own gap list; dossier 07, unresolved question 4).

It does contain the following:

- **A surveillance tool built on an open-weight model.** According to the REG-35 verifier note, the "Peer Review" protest-monitoring tool "appeared to be built on Meta's Llama". S2 reports only that it was "not seen running on OpenAI models", and S3 that it "apparently ran on non-OpenAI models". By contrast, the PRC security service's use of Claude [AGT-31] was detected only because the model was hosted.
- **Open weights drive cost.** The 2026 price collapse is attributed mainly to open-weight, largely Chinese models [ECO-13].
- **Open weights leave no trace**, so lab threat reports cannot see their use [REG-39; dossier 03 §7].

**[outside ledger]** Work since 2023 shows that safety fine-tuning can be removed cheaply from open-weight models: Qi et al. (2023) and Lermen, Rogers-Smith and Ladish (2023). Dossier 09 records the same point as unverified background recall.

Hosted safeguards are weak too, which narrows the gap between the two channels:
- Astra's safe-completion score on personal-data video requests *fell* to 79.2% [MMA-03]. On OpenAI's own evaluation, about one such request in five (100 − 79.2 = 20.8%) did not receive a safe completion.
- A refusal was reportedly reversed by asserting the footage was not private [GAP-54 (nc)].

The defensible statement is narrower than S2's. Open weights are a privacy hedge for *the individual's own data* and an unmonitored capability for *inference about everyone else*. For this project's central threat, the second effect dominates. Yet the scenario model allocates open-weight diffusion (D6) 30/50/20, leaning toward Expansion, while its own reading says open weights "evade lab refusals and monitoring".

### 2.4 State capacity: the 702 "constraint" that constrained nothing

S2 §3.2 and scenario driver D4 count the Section 702 statutory lapse as a counter-signal. The ledger shows otherwise:

- **Collection continued without interruption** under certifications valid to 17 March 2027 [HIS-02; GOV-03].
- **The deadline is contested.** Filing for new certifications arguably auto-extends existing ones [HIS-08, disputed], and if Congress acts before 17 March the court can temporarily extend the current certification [GAP-36 (nc)].
- **Volume kept rising.** Estimated targets roughly quadrupled from CY2013 to CY2025 (349,823 / 89,138 = 3.92) [FOR-19 (rem); HIS-09 (unv)], all inside a "legally constrained" regime.

The lapse shows that legislative failure has *no operational consequence*, which is an escalatory finding, not a reassuring one.

The immigration-enforcement stack shows the same pattern: capability arrives first, and constraint arrives late, partially, or not at all.

- **Contracts.** Palantir ImmigrationOS doubled to about $60m in five months, with its data sources undisclosed [GOV-18; GOV-19]. Clearview is worth up to $9.2m [GOV-16].
- **Field use.** Mobile Fortify was used about 100,000 times even though it "cannot reliably verify identity", and was approved after DHS dismantled centralised privacy review [GOV-22]. Local 287(g) police match against 250m+ records, with 15-year retention [GOV-23].
- **Data flows around legal limits.** Flock data was shared with Border Patrol despite a state sanctuary law [GOV-29]. About 47,000 IRS addresses were disclosed before an injunction landed [GOV-24]. A whistleblower alleges a 300m-person NUMIDENT copy [GOV-26, disputed].

S2 gives liberal democracies legal authority 4 ("coercive authority constrained by courts") and a net change of +1. Where the evidence shows constraint at all, it shows it as *ex post and partial*. The courts acted only after disclosure had happened [GOV-24]. The procurement route works around warrant doctrine [GOV-07; GOV-38]. Their net change should be +2, and S1's Value Retention score for governments should also be +2.

### 2.5 Errors at scale are a harm multiplier, not a brake

S1 §4.2 correctly says that error "shifts harm onto the people wrongly flagged" [AGT-39]. The scenario model then calls error "the main brake on linkage" (§11.2), so the two documents contradict each other. The ledger supports S1. Two derived illustrations show why error should not be treated as a brake:

- **Deanonymisation at population scale** (derived; closed-world, the condition under which the published figures were measured). Take 1,000,000 pseudonymous profiles, each with a true match.
  - At 55% recall and 90% precision [ECO-30; AGT-07], 550,000 identifications are correct. The pipeline emits 550,000 / 0.9 ≈ 611,000 identifications, so about **61,000 people are wrongly named**.
  - At 68% recall: 680,000 / 0.9 ≈ 756,000 outputs, of which about **76,000 are wrong**.
  - The cost would be roughly $1–4m [AGT-10]. Open-world precision would be lower [AGT-39].
- **Field face recognition.** Mobile Fortify was used about 100,000 times [GOV-22]. No ledger figure gives its false-match rate. At an *assumed* 1% the result is 1,000 misidentifications (100,000 × 0.01); at an assumed 0.1%, 100. For comparison, the ACLU documents only 14 wrongful arrests nationally over six years [GOV-31], and the Washington Post notes that the true total is unknowable because police rarely disclose that face recognition was used [GOV-30].

Documented harm is therefore a floor set by disclosure practice, not an error rate. Errors also fall unevenly: false-positive rates vary 10–100x across demographic groups [MMA-27]. Error restrains surveillance only where the operator bears the cost of acting on it [ECO-23], and under procurement and authoritarian deployment it does not [AGT-39].

### 2.6 Chilling effects need no accuracy, and the rubric cannot see them

S2 leaves chilling effects out of its scores as "not verified in session", although dossier 07 §5 summarises Penney (2016) and Stoycheff (2016). **Chilling depends on perceived capability, not actual capability.**

Lip-reading failed blind tests, recovering 8.2% of words [MMA-05], but the viral version [MMA-04 (unv)] is what reaches the public. A protester who believes it works behaves as if it does. Pew's perceived-control readings [SOV-06] are compatible with resignation [SOV-29; SOV-30].

This exposes a systematic bias in S2's rubric, which explicitly scores "a strong mechanism with no evidence" low. Several threat channels are undocumented *by construction*:

- open-weight misuse leaves no trace [REG-39];
- police rarely disclose face-recognition use [GOV-30];
- the intelligence community does not know how much commercial data it buys [HIS-10];
- criminal use is unmeasured in the evidence base.

Defences, by contrast, are announced: "3bn+ users" on default end-to-end encryption [PET-13 (rem)] comes from an earnings call. The rubric therefore under-scores attacks relative to defences. S2 should flag censored evidence and report a mechanism-only score beside each weakening score.

### 2.7 Capability acceleration is flattened by bounded scales

METR's doubling time of about 3.61 months [AGT-25] implies 12 / 3.61 = 3.32 doublings a year, so 2^3.32 ≈ **10x a year** in the 50%-reliability horizon. That would take the reported ~27-hour frontier horizon to about 270 hours within a year on naive extrapolation (27 × 10). Three features of the synthesis absorb this:

1. **S3 caps the change.** It adds at most +1 on a 0–5 scale by 2030, and most data types already sit at 4, so five of six rows saturate at 5.
2. **The scenario model compresses it.** Driver D1 moves from 50 to only 55 Dominance points between 2030 and 2040.
3. **The 2030 narrative uses the slower rate.** The scenario model's own 2030 picture ("multi-week investigations at 50% reliability", §11.3) uses the superseded 7-month doubling time [AGT-24], not the current 3.61-month estimate, without explanation.

The caveats are real: 50% reliability is not operational reliability [AGT-35; AGT-37], and METR's estimates move with the task suite [FOR-46 (rem)]. But a bounded ordinal scale cannot represent a driver that grows by an order of magnitude a year. This also helps explain why the model reports little sensitivity to its weights.

### 2.8 Criminals, and surveillance eating the productivity dividend

S1 declines to score criminals; S2 scores them +1, below AI labs (+2). The relative gain is plausibly largest for actors who started with *no* analytic capacity, such as stalkers, extortionists and fraud crews. For them these are new goods, not cheaper ones:
- a $16–100 dossier [AGT-16; AGT-17];
- a $1–4 unmasking [AGT-10];
- a face-to-address pipeline built from consumer parts [AGT-18].

S2's supporting citation, breach notifications up 22% [SOV-16], is not evidence of AI-enabled crime. The extortion case it cites carries no ledger ID. The honest score is "unknown, mechanism strongly positive", flagged as censored evidence (§2.6).

On economic sovereignty, the synthesis treats productivity gains and surveillance as separable. The evidence links them:

- The largest measured gain, +34% for novice customer-support agents [SOV-22], comes from the very setting the Commission uses to illustrate the EU's workplace emotion-recognition ban: call-centre voice and webcam tracking [REG-15].
- Inference-based scoring already prices individuals in insurance [COR-37; COR-41; COR-38].
- One enforcement attempt against an SDK covering 45m Americans failed on jurisdiction [COR-39].

**[outside ledger]** Acemoglu et al. ("Too Much Data", 2022) show that when one person's data predicts others', data is under-priced and over-shared, which formalises S2 §1.7's networked-inference point. Surveillance does not merely coexist with individual empowerment; it is how institutions capture it.

---

## 3. Max Fisher: under-claims, over-claims and mis-specified remedies

The video over-claims the spectacular capabilities and under-claims the substantive ones.

| Video claim | Evidence | Assessment |
|---|---|---|
| Long-distance lip-reading | 8.2% unaided [MMA-05]; ~1/3 [MMA-07]; failed in The Verge's test [MMA-08]; 71.7% only with four specialist models [MMA-06] | **Over-claim** today. Close-range glasses capture is the real trajectory (§2.2) |
| Handwriting from hand motion | Reproduced by The Verge [MMA-08]; peer-reviewed precedent [MMA-42; MMA-17 (unv)] | **Fair** |
| Phone passcodes from finger motion | 4/5 in top-10 lists, no protocol [MMA-09]; not reproduced [MMA-08]; peer-reviewed ATM result 30% in three tries [MMA-15] | **Over-claim** for the demo; the underlying risk is real |
| Shredded documents | Unverifiable demo [MMA-12 (unv)] | **Unsupported** |
| "Public models lag internal ones" | 37.0 vs 47.2 km geolocation error [MMA-30] | **Weak**. The larger gap runs the other way: open-weight models narrow the gap with frontier models while shedding safeguards |
| **Not claimed:** text deanonymisation | 55–68% recall at 90% precision, $1–4 [AGT-07; AGT-10]; 85% attribute inference [AGT-01] | **Under-claim.** This is the most mature capability in the base |
| **Not claimed:** agentic profiling | Investigator parity at $16 [AGT-16]; $100 dossiers, with 80% of reviewers finding a surprising disclosure [AGT-17]; unprompted re-identification [AGT-14] | **Under-claim** |
| **Not claimed:** state procurement and retroactive archives | §2.4; [HIS-27; GOV-23] | **Under-claim** |

**The remedies are mis-specified in three ways.**

**1. Two-factor authentication** addresses account takeover only, not linkage, profiling or procurement. The synthesis accepts it as "sound hygiene" but misses a failure mode. An attacker who observes the passcode and then takes the phone also gets the SMS codes and authenticator apps *on that phone*. **[outside ledger]** This pattern was widely reported in 2023 and prompted Apple's Stolen Device Protection (iOS 17.3). The right advice is hardware keys or passkeys held apart from the phone, plus shielding the screen in public.

**2. "Three companies control it"** is true only for cloud infrastructure [HIS-35]. It is false at the model layer [ECO-13] and at the surveillance layer, which is run by vendors [GOV-16–GOV-20; ECO-40]. The synthesis does not draw the corollary: in the US evidence, the most consequential buyer is the federal government [GOV-38].

**3. "Congress could force limits."** Congress could not resolve 702 [GOV-02; GOV-04] and has passed no federal privacy law [FOR-33 (rem)]. Meanwhile the executive litigates *against* state AI laws [REG-02; REG-04].

**What the remedies omit:** state broker deletion [COR-14]; end-to-end-encrypted backups [PET-42 (rem)]; location minimisation [COR-25]; separating pseudonymous from real-name writing, which is what agents link [AGT-07]; and collective litigation [REG-08].

The Claude refusal anecdote is unverifiable [MMA-10 (unv)]. Anthropic itself reportedly collects facial geometry to verify the identity of flagged users [GAP-57 (nc)], so labs are biometric collectors as well as gatekeepers.

---

## 4. Probability-method weaknesses

The scenario model is transparent, and its sensitivity analysis is honest. Five weaknesses bias it toward the status quo and Expansion.

**1. The inertia parameter μ decides the 2030 headline and is unanchored.** The model itself reports that setting μ = 0 raises 2030 Dominance from 26.7% to 35.6%. No evidence fixes μ at 0.25. Institutional inertia also cuts both ways: procurement contracts, camera networks and retention schedules are inertial too [GOV-19; GOV-27; GOV-23].

**2. The uniform prior λ props up a conjunctive scenario.** Expansion requires four conditions to hold at once, yet a uniform prior gives it the same 1/3 as its rivals. The model admits that Expansion's rise comes mostly from this prior (§11.1). A prior that discounts conjunctive scenarios would be more defensible.

**3. Driver readings are inconsistent with their own evidence.**
- D6 reads open weights as evading monitoring but allocates 30 points to Expansion (§2.3).
- D7 reads concern as bipartisan, but its own evidence shows no new federal law [FOR-33 (rem)] and possible resignation [SOV-30].

Re-reading only these two drivers changes the result. The illustration below is a sensitivity re-reading, not my forecast:

| Step | Arithmetic | Result (E / U / D) |
|---|---|---|
| D6 → 10/45/45 and D7 → 15/55/30 (2030) | Expansion: 0.15×10 + 0.10×10 + 0.15×15 + 0.15×10 + 0.12×35 + 0.08×10 + 0.12×15 + 0.13×5 = 13.7 | Pool: 13.7 / 47.2 / 39.1 |
| Same, blended with the model's λ and μ | 0.65 × pool + 3.33 (+ 25 for Uneven) | 12.2 / 59.0 / 28.7 |
| D6 → 10/40/50 and D7 → 15/50/35 (2040) | | Pool: 14.3 / 42.2 / 43.5 |
| Same, blended (λ = 0.30, μ = 0) | | 20.0 / 39.5 / **40.5** |

On this re-reading, **Dominance becomes modal in 2040**, both before and after blending. The model's original 2040 centre is 38.2 for Dominance against 39.4 for Uneven. The conclusion that Uneven is modal therefore hinges on two contestable readings.

**4. Global ranges are not population-weighted, but the research question concerns individuals.** China's 2030 Dominance range is 65–85%, and China is a country of roughly 1.4bn people **[outside ledger: general demographic knowledge]**. Chinese-linked vendors supplied AI surveillance to 63 countries [GOV-10]. The probability that a *randomly chosen person* lives under Dominance conditions is therefore materially higher than the 15–40% global figure suggests. The model should report a population-weighted series, even a crude one.

**5. The noise model understates directional shocks.** Gaussian perturbation plus ±5-point widening cannot capture regime change, such as an emergency, client-side scanning mandates or native face ID on glasses [AGT-19]. A discrete-shock mixture could.

---

## 5. Contradictory evidence and competing explanations

A red team that ignored counter-evidence would be no more reliable than a comfortable synthesis. These points cut against escalation and should stay in the brief.

- **Capability is less than claimed.**
  - State actors using Gemini gained speed and volume but "no novel capabilities" [AGT-32].
  - The flagship AI-espionage case is disputed, and the model fabricated findings [AGT-30].
  - Bellingcat found models could not pin down exact photo locations [MMA-31 (unv)].
  - Hallucination about people runs at 33–48% [AGT-33]. Agents are inconsistent across repeated trials [AGT-35]. Usable context lags advertised context [AGT-22].
- **AI also defends.** An inferring model guiding an anonymising model beat commercial anonymisers [AGT-05].
- **Resistance is real.** Examples include Flock cancellations [GOV-28], the IRS–ICE injunction [GOV-24], the Texas biometric settlement [REG-08] and the Article 5 bans [REG-13].

**Competing explanation: AI is an accelerant, not the cause.** Brokers [HIS-15], real-time bidding at 747 exposures per US person per day [COR-25] and location markets [HIS-17] predate generative AI. I partly accept this. It strengthens the case for supply-side deletion and procurement limits.

**Competing explanation: consumer surplus offsets the capture gap.** **[outside ledger]** Brynjolfsson, Collis and Eggers (*PNAS*, 2019) estimated large consumer surplus from free digital goods. S1 rightly names this as its largest gap.

**Unresolved technical limitations** bound every escalatory claim, mine included:
- open-world precision is unmeasured [AGT-39];
- no chained population-scale pipeline has been evaluated;
- the open-weight versus frontier gap is unmeasured;
- METR horizons beyond its suite ceiling are extrapolation [AGT-43];
- lip-reading degrades sharply in the wild [MMA-20].

---

## 6. Missing perspectives

All positions below are **[outside ledger]** and paraphrased; no quotation is implied.

- **Privacy specialists.**
  - *Nissenbaum* (contextual integrity, 2010): privacy concerns appropriate flows, so inference from "public" data is itself a norm violation. This is a stronger basis for S3's "inference as new collection" than practical obscurity.
  - *Solove*: his privacy self-management critique (2013) underpins SOV-21; his later work places aggregation and inference at the centre of harm.
  - *Zuboff* (2019): the harm is behavioural prediction and modification, a dimension that S1's monetary Capture Gap misses.
  - *Wu*: returns to data and distribution concentrate even when models commoditise.
  - *Schneier* (*Data and Goliath*, 2015): oversight must bind the state as buyer.
  - *EFF*: supports bans on government face recognition and opposes client-side scanning.
- **Economists.** Acemoglu et al. (2022) and Bergemann, Bonatti and Gan (2022) formalise data externalities and group inference. Goldfarb and Tucker (2011) supply the counter-view that privacy rules cost advertising effectiveness.
- **AI researchers.** Narayanan and Kapoor (2024) are sceptical of predictive claims, which supports the error side. Carlini et al. (2021) on training-data extraction support the retroactive channel through model weights.
- **Technology executives.**
  - *Zuckerberg* (July 2024) makes the democratisation case for open weights.
  - *Ellison* (widely reported, September 2024) described AI-monitored recording keeping citizens on their best behaviour: chilling presented as a feature.
  - *Amodei* (October 2024) warns that AI could entrench authoritarian surveillance.
  - *Altman* (2025) acknowledged that ChatGPT chats lack legal privilege.

  Industry leaders themselves recognise the chilling and retroactive channels the synthesis under-scores.

---

## 7. Citation and arithmetic audit

**Arithmetic: no computational errors found.** I re-derived S1's cost ladder, proxies and elasticities, S2's transcript illustration, S3's PPV and currency conversions, and both scenario blends (2030: 14.4 / 58.9 / 26.7; 2040: 22.4 / 39.4 / 38.2) with their extrapolations.

The problems are in labelling and citation:

| Location | Statement | Problem | Severity |
|---|---|---|---|
| S3 Summary 2; §1.4 | Lip-reading limited "not by model quality"; limits "not removed" by better models [MMA-23] | The verifier calls the hard-constraint reading an extrapolation | Major |
| Scenario §11.2 | Error is "the main brake on linkage" | Contradicts S1 §4.2 and AGT-39 | Major |
| S2 §3.2; Scenario D4 | 702 lapse as a constraint | Contradicted by GOV-03, HIS-08 and FOR-19 | Major |
| All four documents | Omit AGT-14 (unprompted re-identification) | Dossier 03's headline finding is absent | Major |
| S3 §1.5 | <2% retained [HIS-29] as evidence that retention binds | Wrong denominator (§2.2) | Moderate |
| S1 §2; S3 §1.3 | DROP "works": 99% deletions [COR-21] | Omits COR-23 (unv): ~25% of brokers reporting processing. Self-reported and unaudited | Moderate |
| S2 §3.4; S3 §3.3 | "Peer Review" tool "not seen on OpenAI" / "non-OpenAI models" [REG-35] | Omits the verifier's Llama attribution, which bears directly on the open-weight argument | Moderate |
| S3 §3.2 | Astra refused, then complied [MMA-08] | The verifier says this detail was unchecked; GAP-54 (nc) is the better tag | Minor |
| S2 §1.6, §1.7 | "16 consecutive years" of decline [FOR-41] | The sample fell from 72 to 38 countries, so the streak is not comparable | Minor |
| S2 §3.2 | Criminal extortion case | Not a ledger claim; SOV-16 does not support AI-enabled crime | Minor |
| S1 §1.3 | Row 9 [AGT-16] labelled "demonstrated" | A snippet-verified preprint, which does not meet S1's own definition | Minor |
| Scenario §11.3 | 2030 agent picture uses the 7-month doubling time | Inconsistent with the 3.61-month headline [AGT-25] | Minor |

---

## 8. Bottom line

The synthesis answers the research question correctly: AI is destroying the assumption of privacy-through-difficulty more than privacy itself. It understates three things:

- **How little stands in for the lost friction.** Enforcement is flat [SOV-14], collected cross-border fines are zero [GAP-45 (nc)], legislative lapses have no operational effect [GOV-03], and incidental inference evades use-based law [AGT-14].
- **How much of the threat is invisible to its own evidence-anchored scoring.** This applies to open weights, undisclosed police use, chilling effects and criminal use.
- **How directly surveillance absorbs the individual empowerment it celebrates.**

Corrected for these, the defensible 2040 judgement is that **Uneven and Dominance are close to a tie, with Dominance already the condition of a large share of humanity**. The policy section should give precedence to supply-side and archive measures (broker deletion, retention limits, procurement warrants, agent-level suppression of incidental identification) over model-level or individual-hygiene remedies.
