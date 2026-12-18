# R3. Chief Analyst's Adjudication of the Red-Team Reviews

*Prepared 18 December 2026. Scope: the 39 structured challenges raised by R1 (deflationary, 18 challenges) and R2 (escalatory, 21 challenges) against S1 (economics), S2 (sovereignty and power), S3 (retroactivity, architectures, governance) and the scenario model, read against dossiers 01–11, the claim-verification ledger and the remediation audit (`ledger/13-remediation-audit.json`). No new web research was done. Bracketed IDs are ledger claims; the current, corrected claim text is used, and no refuted claim is relied on. Material from outside the ledger is labelled as such.*

## 1. Summary

Neither review is fatal, and neither reviewer claimed otherwise. Both accept the central diagnosis: AI is destroying *privacy by friction*, the assumption that information is safe because it is costly to compile and interpret, faster than it is destroying privacy as a right. Both also find the arithmetic sound. I re-derived the original scenario pools and blends, R1's decomposition of the 2030–2040 drift, R1's re-run (24.1 / 45.0 / 30.9), R2's re-reading (12.2 / 59.0 / 28.7 for 2030; 20.0 / 39.5 / 40.4 for 2040, which R2 rounds to 40.5), R2's wrongly-named counts and R1's PIN binomial. All reproduce.

What the reviews expose are problems of *calibration, labelling and omission*, and they pull in opposite directions on several points. The adjudication outcome is:

| Severity | Challenges | Accepted | Partially accepted | Rejected |
|---|---|---|---|---|
| Major | 13 (R1: 6; R2: 7) | 7 | 6 | 0 |
| Moderate | 17 | 13 | 4 | 0 |
| Minor | 9 | 8 | 0 | 0 (1 noted: arithmetic) |
| **Total** | **39** | **28** | **10** | **0** (1 noted) |

No challenge was rejected outright. Within the partially accepted challenges, five specific recommendations were declined, with reasons: R1's proposal to score default end-to-end encryption as an AI strengthening effect; R1's proposal to make D1 and D2 fully neutral; R2's re-reading of D7 toward Dominance; R2's full re-reading of D6 to 10/45/45; and R2's proposal of a discrete-shock mixture with numerical shock probabilities.

**The net effect on the conclusions** is a narrower, better-labelled version of the same argument:

1. *Stands:* AI's measured contribution is the collapse in the cost of interpretation. The beneficiaries are actors who already hold data and authority. PETs protect custody, not inference from public data. Use- and deployer-based law is the main lever.
2. *Modified:* the interpretation-barrier thesis is a demonstrated **mechanism**. For LLM inference in democracies the **harm** remains a forecast. Information-sovereignty loss is scored −1 on documented evidence and −2 on mechanism (was −2). Democratic governments' power gain is raised to +2 (was +1). The Capture Gap is supported only in its monetary form; the net gap is undetermined. Use-based law needs a developer-level complement for *incidental* identification [AGT-14]. Governance gets an explicit anti-consolidation criterion.
3. *Withdrawn:* the scenario headline that probability "drifts toward Dominance more than toward Expansion" is withdrawn as a model result. So is the claim that the four-pixel limit is a physics cap that model improvement cannot relax. So is the use of 13x a year as a central planning rate.
4. *New:* the 2040 Uneven-versus-Dominance ordering is declared **not robust**. A crude population weighting shows the typical-jurisdiction figure understates the share of humanity under Dominance conditions. The forecast ranges are declared conditional on no regime change.

## 2. Major challenges

### R1-1. The drift toward Dominance is mostly mechanical. *Accepted.*

R1's decomposition is correct. In the original model, Dominance rose 11.5 points between 2030 and 2040:

- +6.7 from the growing uniform prior, (0.30 − 0.10) × 33.3;
- +1.8 from the weight released as μ fell to zero, 0.05 × 35.9;
- +3.1 from driver readings, 0.70 × (40.3 − 35.9).

Expansion received the same +6.7 from the prior. A 3.6-point difference in driver readings cannot carry a headline when per-cell allocation noise is N(0, 7).

**Change.** The decomposition is now reported in §11.5. In the revised model, Dominance rises 5.4 points:

- +5.0 from the prior, (0.30 − 0.10) × 25;
- −1.8 from the smaller pool weight, −0.05 × 36.2;
- +2.2 from readings, 0.60 × (39.8 − 36.2).

Expansion rises 4.5 points. Evidence separates the two tails by under 2 points over the decade. The "drift toward Dominance more than Expansion" headline is withdrawn as a model result. It is retained only as an analyst judgement about the asymmetry between multiplicative capability curves and flat enforcement [FOR-38], and labelled as such.

### R1-2. μ = 0 in 2040, and non-diagnostic capability drivers. *Partially accepted.*

Accepted: setting μ to zero in 2040 assumed no institutional inertia over 14 years, which contradicts the model's own premise. μ is now 0.25 / 0.15 / 0.10.

Partly accepted: D1 (capability and cost) is weakly diagnostic, because every scenario, Expansion included, assumes acceleration. R1's Amdahl argument (moderate challenge R1-7) adds that compute is no longer the binding programme cost. D1 therefore moves from 10/40/50 and 10/35/55 to 15/40/45 in both years.

Not adopted: full neutrality. Cheaper interpretation lowers the cost of reaching Dominance for *new entrants*, such as small agencies, firms and foreign services, while enforcement does not get cheaper at the same rate. A likelihood ratio of exactly 1 is therefore also a judgement. D2 is handled under R1-18 (access gating).

Not possible: R1's request for a reference-class base rate and a backtest. The dossiers contain no democracy that moved to "ambient identification, rights without remedies" between 2010 and 2026, and no comparable forecast series exists. That absence is now stated as a limitation and argues for caution about the 15–40% Dominance range for democracies in 2030.

**Change.** Parameters and D1 are revised. R1's full re-run is published as a sensitivity row: on the revised parameters it gives 21.1 / 49.5 / 29.4 in 2040.

### R1-3. S2 Information re-score (weakening 5 breaks the rubric). *Partially accepted.*

R1 is right that a 5 needs verified, population-scale, entrenched effects, and that LLM inference evidence is lab-level (rubric 2) [ECO-27; ECO-30; AGT-13; AGT-16]. AI face identification does operate at population scale in at least one major jurisdiction [GOV-22; GOV-33; HIS-27; GOV-17], which meets level 4. Weakening becomes 4.

I do not accept raising strengthening to 4 on the basis of default end-to-end encryption for 3bn+ users [PET-13]. That protection predates and is independent of AI. If pre-AI defences count, pre-AI threats must count too, and brokers and real-time bidding at 747 exposures per US person per day [COR-25] would hold weakening at 5. R1's own principle ("apply the same treatment to AI and non-AI effects on both sides") is met more cleanly by excluding both. The AI-specific defences are attested private AI compute at three providers and on-device models [PET-36; PET-09]. They operate at scale but protect only the AI request channel and rest partly on vendor claims, so strengthening stays at 3.

**Change.** Information is now 3 / 4 / net −1 on documented evidence and −2 on mechanism (see R2-7). Confidence stays high for direction and medium for magnitude.

### R1-4. S3's 2030 extractability rule is applied inconsistently. *Accepted.*

The rule allowed +1 only where cost, scale or autonomy binds, but rows bound by image quality, base rates, custody and prior identifiability all received +1.

**Change.** Applied consistently: photos, posts, archived communications and location stay at 4, and CCTV stays at 3. Public records keeps +1, because its binding limit, the effort of resolving entities across sources, is exactly what agent autonomy relaxes [AGT-16, single small-n preprint]. The rule now names base rates and access explicitly as +0 limits.

### R1-5. The interpretation-barrier thesis is treated as demonstrated, but no democratic in-the-wild harm from LLM inference is documented. *Partially accepted.*

The factual premise is correct. Every documented democratic harm in the ledger runs through collection, sale or classical face recognition [GOV-31; COR-37; COR-25; GOV-24; GOV-29]. Operational LLM misuse is documented only for authoritarian or hacking actors [AGT-31; AGT-28; AGT-44].

I reject the stronger implication, that the mechanism itself is undemonstrated. The cost collapse in interpretation is measured [ECO-44; ECO-45; ECO-28; AGT-17], and face recognition, which *is* machine interpretation, has caused documented harm. Absence of evidence is also partly censored: police rarely disclose face-recognition use [GOV-30], and open-weight use leaves no trace [REG-39].

**Change.** All four documents now separate *demonstrated mechanism* from *realised harm*. LLM-inference harm in democracies is labelled a forecast. Confidence is lowered on judgements that depend on it (S2 Information magnitude; S1 §4.3).

### R1-6. Best-case lab accuracy figures are presented as capability. *Accepted.*

The ledger's verifier notes carry the qualifications:

- the 85% top-1 figure comes from a curated set [AGT-01];
- deanonymisation was measured closed-world with about a quarter of targets abstained on [AGT-39; AGT-08];
- dossier accuracy was rated by the subjects themselves [AGT-17];
- face-search miss rates are for portrait or mugshot images and degrade in the wild [MMA-25; MMA-26; GOV-22].

**Change.** Sampling conditions now sit beside every headline figure in S1 §1.3, S2 §1.5, S3 §1.3 and scenario §11.2. "Identification and linkage are mature" is qualified to good-quality enrolment images.

### R2-1. AGT-14 (unrequested re-identification) is omitted everywhere. *Accepted, with qualifications.*

AGT-14 is a corrected, snippet-level claim. An agent identified the correct person in 16 of 20 InferLink cases when no re-identification was requested. The 95% interval is roughly 56–94%, the model variant is unspecified, and the setting is a benchmark rather than in-the-wild use. The omission matters anyway, because it exposes a gap in the synthesis's main governance claim: use-based rules presume a deliberate use.

I do not accept that the gap *overturns* use-based governance. Incidental identification causes harm only when its output is retained, disclosed or acted upon, and those are regulable events.

**Change.** AGT-14 is added to S2 §1.5, S3 §2.3 and scenario §11.2. S3 §3.3 adds a design rule: agent developers and deployers should by default suppress identity resolution that the task did not require, log it when it occurs, and not retain or disclose its results. This is framed as an output and retention default, which keeps it compatible with the anti-consolidation criterion (R1-10). The MOD jurisdiction scores are unchanged (they score existing law, which is weak everywhere), but the MOD dimension's importance is raised.

### R2-2. Open weights framed as "the individual's hedge". *Partially accepted.*

Accepted:

- The REG-35 verifier note says the "Peer Review" tool appeared to be built on Meta's Llama. This is a note-level detail and is now cited as such.
- The evidence base has no measurement of individuals using local models for privacy.
- Hosted misuse is visible only because it is hosted [AGT-31].

S2 §3.4 and §3.5 now describe open weights as dual-use: a hedge for *one's own* data, and an unmonitored capability for inference about others.

Not adopted: R2's full re-reading of D6 to 10/45/45. Open weights also drive the price collapse that diffuses intelligence [ECO-13], underpin on-device privacy [PET-36], and are the strongest counterweight to model-layer concentration (R1-10).

**Change.** D6 moves from 30/50/20 to 20/50/30 for 2030 and from 30/45/25 to 20/45/35 for 2040. R2's version is published as a sensitivity case. Safety-tuning removability is noted as outside the ledger.

### R2-3. μ, the uniform prior and the D6/D7 readings decide the headline. *Partially accepted.*

Accepted:

- μ = 0 results are now published alongside the headline.
- μ is now sampled from zero to twice its central value in the Monte Carlo, so its uncertainty enters the ranges.
- The summary now states that the 2040 Uneven–Dominance ordering is not robust.
- The uniform prior was flawed. It gave the conjunctive Expansion scenario (four joint conditions) the same base weight as the residual.

Modified: R2 proposed discounting only Expansion. Dominance is also conjunctive (routine population-scale interpretation, ambient identification and rights without remedies, all at once). The replacement prior is residual-weighted 25/50/25, which discounts both tails symmetrically. This also meets R1's request for a status-quo-weighted prior. In the Monte Carlo, the prior is a random mixture of uniform and residual.

Rejected: the re-reading of D7 toward Dominance. It rests on SOV-30's resignation inference, but the FOR-13 verifier states that the fall in the "little or no control" share from 81% to 73% is a rise in perceived control or a wording artefact, not evidence of resignation. Concern is high and bipartisan [SOV-10; SOV-12], and DROP enrolment is growing [COR-20]. D7 is unchanged. R2's re-reading is published as a sensitivity case.

**Change.** On the revised model, R2's D6/D7 re-reading gives 16.5 / 50.6 / 32.8 in 2040, or 20.5 / 39.9 / 39.6 on the original parameters, a tie. Dominance leads only when R2's re-reading is applied to the *original* model (40.4 vs 39.5).

### R2-4. The Section 702 lapse is counted as a constraint; democratic governments should be +2. *Accepted, with an EU qualifier.*

The ledger is unambiguous:

- collection continued without interruption under existing certifications [GOV-03; HIS-02];
- the deadline itself is disputed [HIS-08];
- the constraints in the immigration-enforcement stack arrived only after the fact [GOV-24; GOV-29; GOV-22; GOV-23].

**Change.**

- The 702 lapse is removed from D4's counter-signals and recast as evidence that legislative failure had no operational effect.
- D4 moves from 10/45/45 and 10/40/50 to 10/40/50 and 10/35/55.
- S2's democratic-government net change rises from +1 to +2. The note records that EU governments, constrained by Article 5 [REG-13], would score +1.
- S1's government Value Retention rises from +1 to +2.
- The 702 leading indicator now treats only a statutory warrant requirement, or a reauthorisation without one, as diagnostic.

### R2-5. Error treated as "the main brake on linkage". *Accepted.*

Scenario §11.2 contradicted S1 §4.2 and AGT-39. The derived figures check. Running the published pipeline over 1,000,000 closed-world profiles at 55% recall and 90% precision produces 550,000 / 0.9 ≈ 611,000 identifications, so about 61,000 people are wrongly named. At 68% recall the figure is about 76,000. The cost is about $1–4m [ECO-30; AGT-07; AGT-10].

**Change.** §11.2 now says that error brakes *action* only where the operator bears the cost of acting on a false result, and otherwise multiplies harm. The closed-world wrongly-named figure is added to S1 §4.2 and scenario §11.2. The 14 documented wrongful arrests [GOV-31] are described as a disclosure floor [GOV-30].

I also adopt R1's complementary point (R1-7). Base rates limit *actionable* inference, not only action. At 0.1% prevalence about 91% of flags are false [AGT-38], so error both multiplies harm and degrades intelligence value. The two reviewers are each half right, and the revised text says both things.

### R2-6. The four-pixel limit is overstated, and wearables are missing. *Accepted.*

The MMA-23 verifier calls the hard-constraint reading an extrapolation from a 2014 HMM-era study.

**Change.** S3's summary judgement 2 and §1.4 now describe it as a likely limit for legacy low-resolution archives. A close-range wearable-capture row is added (2030 extractability 3 → 4, driven by capture distance rather than cost). It cites more than 7m glasses sold in 2025 [FOR-34], an IDC projection of about 27m a year by 2030 [FOR-44, which the remediation audit rates unverifiable], the I-XRAY pipeline [AGT-18] and the face-ID feature Meta considered [AGT-19]. This finding cuts against R1's deflationary reading, which R1 itself acknowledged (R1-14).

### R2-7. The S2 rubric under-scores censored threats and omits chilling effects. *Partially accepted.*

The asymmetry is real. Attack channels are undocumented by construction [REG-39; GOV-30; HIS-10], while defences are self-announced (PET-13 is an earnings-call figure).

The remedy cannot be to let mechanism scores replace evidence scores. That would invert the rubric's purpose, and the effectiveness of defences is also largely unmeasured.

**Change.**

- Each S2 weakening score now has a *mechanism-only* companion and an *evidence-censored* flag. The documented score stays the headline, and the mechanism score is reported as an upper bound.
- Chilling effects enter the Intellectual and Associational mechanism scores at low confidence. Penney and Stoycheff are dossier summaries, not ledger claims.
- The point that chilling depends on *perceived* capability is adopted. Viral but failed demos [MMA-04, unverifiable; MMA-05] can chill as effectively as real ones.

## 3. Moderate and minor challenges

| ID | Challenge (short) | Verdict | Reason and change |
|---|---|---|---|
| R1-7 | Amdahl: compute is not the whole programme cost | Accepted | S1 §4.1 adds the bound 1 / ((1 − c) + c/k); at c = 10%, k = 4.7, volume rises ≈ 1.09x. Compute is now described as a non-binding input; its fall matters most for new entrants |
| R1-8 | 13x/yr and ÷488 for agentic tasks | Accepted | 3–5x/yr is the planning range everywhere; 13x is an upper sensitivity. Token-price deflation is no longer applied to agentic per-task cost [ECO-08]; ÷81 is kept as an explicitly illustrative case |
| R1-9 | Capture Gap: Proxy 2 bias logic; fines are not R; consumer surplus | Accepted | Bias directions corrected (they offset; net unknown). Fines relabelled "enforcement intensity". Trend limited to verified nominal 2019–2024 data (2.08x) because COR-28 is unverifiable. Assessment downgraded: monetary gap supported, net gap undetermined |
| R1-10 | Moat risk "manageable through thresholds" | Accepted | S3 §3.4 rewritten; concentration literature cited (outside ledger); explicit anti-consolidation criterion; licensing regimes advised against |
| R1-11 | AGT-16 vs PET-34 status conflict | Accepted (resolved) | The first-pass checker rated AGT-16 unverifiable; the re-verification pass (12-reverification) verified it from snippets. PET-34's note is stale. AGT-16 is flagged everywhere as a single unreplicated small-n preprint (3 investigators, 7 volunteers) |
| R1-12 | MMA-08 "refused then complied" detail | Accepted | Re-tagged to GAP-54 (not_checked; remediation audit: unverifiable) and softened |
| R1-13 | PIN baseline 0.1% per clip | Accepted | Replaced by the common-PIN baseline: P(≥4/5) ≈ 0.22% at p = 0.15 and ≈ 0.67% at p = 0.20; conclusion unchanged |
| R1-14 | MMA-23 called a physics cap | Accepted | See R2-6 |
| R1-15 | S1 "10x to >1,000x"; row 0 | Accepted | Measured end-to-end range 11x–100x [AGT-17; AGT-16; ECO-28] headlined; larger ratios labelled estimates [ECO-45]; row 0 lower bound 250 / 4.17 ≈ 60x |
| R1-16 | SOV-32 evaluations exist; SOV-06 decline | Accepted | Polisis and PrivacyQA acknowledged; the 81% → 73% fall reported with competing explanations |
| R1-17 | Missing competing explanations and benefit side | Accepted | Competing-explanation sections added to S1 (§4.4), S2 (§3.6) and S3; benefit side (GOV-33) added to S2 §1.5; AGT-32, MMA-29, MMA-33, HIS-18, HIS-25 and AGT-13 now engaged |
| R1-18 | Fisher composite; add a data-access gating driver | Partially accepted | Composite labelled speculative in the Dominance mechanism. Access is built into D2 ("gated by data access", 2030 10/45/45) rather than added as a ninth driver, to avoid re-weighting and double-counting with D4 |
| R2-8 | METR 3.61-month doubling flattened; 7-month rate used | Partially accepted | 3.61-month arithmetic shown (≈10x/yr; ≈1,000x over 36 months); a log-scale note added. The 7-month rate is kept for the 2030 narrative as an explicit conservative lower bound, because beyond-ceiling horizons are unmeasurable [AGT-43; FOR-46]. Not accepted: that S3's +1 rule "caps" capability. The rule scores whether a binding limit relaxes, not capability size |
| R2-9 | HIS-29 denominator | Accepted | Dropped as evidence on personal-data retention; person-linked archives described as deliberately retained and growing [HIS-27; GOV-17; GOV-23; HIS-10] |
| R2-10 | AI conversations and agent memory missing | Accepted | New S3 row (extractability 5/5; control 2); model-weight memorisation note; NYT v. OpenAI preservation order cited as outside the ledger |
| R2-11 | DROP called "working" | Accepted | "Operating, self-reported and unaudited"; COR-23 (unverifiable) cited as contrary evidence, along with the COR-21 verifier's note of a December 2026 investigation into missed deadlines |
| R2-12 | Global ranges not population-weighted | Accepted | Crude series added: four modelled regions (2.30bn people) have a central Dominance value of 55.2% (2030) to 49.7% (2040); with the rest of the world at the global value, 34.2–36.5%. Populations are outside the ledger |
| R2-13 | Criminals inconsistent between S1 and S2 | Accepted | Both now read "unknown; mechanism strongly positive; evidence censored". SOV-16 and the non-ledger extortion case removed |
| R2-14 | Productivity and surveillance treated as separable | Partially accepted | Interaction added to S1 and S2 as a mechanism [SOV-22; REG-15; COR-37; COR-41; COR-39], with data-externality literature (outside ledger). Not adopted: "surveillance is *how* institutions capture gains", which is not measured |
| R2-15 | Fisher remedies mis-specified | Accepted | Hardware keys or passkeys held apart from the phone, plus screen shielding; missing remedies listed; under-claim/over-claim table in S4 |
| R2-16 | Gaussian noise cannot represent regime shocks | Partially accepted | Ranges declared conditional on no regime change, with an illustration: a US regime shock turns 2035 from 15.8 / 54.8 / 29.4 into 15.8 / 32.7 / 51.5. A discrete-shock mixture was not added, because no defensible method exists in the evidence base for its probabilities |
| R2-17 | Missing expert perspectives | Accepted | Short, labelled outside-ledger sections in S2 §3.6 and S4 |
| R2-18 | REG-35 and MMA-08 citation accuracy | Accepted | See R2-2 and R1-12 |
| R2-19 | FOR-41 streak not comparable | Accepted | Noted wherever cited; indicator redefined on the fixed 38-country 2026 panel |
| R2-20 | S1 row 9 labelled "demonstrated" | Accepted | Relabelled "preprint demo"; row 7 relabelled "accepted paper, snippet-verified, closed-world" |
| R2-21 | Arithmetic | Noted | Independently re-derived; no computational errors. New derived figures (wrongly-named counts, Amdahl bound, PIN binomial, population weighting, decomposition) show their arithmetic |

## 4. Where the reviewers conflict, and how I resolved it

| Issue | R1 (deflationary) | R2 (escalatory) | Resolution |
|---|---|---|---|
| Inertia μ | Raise it for 2040 | Unanchored; report μ = 0 | Both: μ = 0.10 in 2040, sampled 0–2x, μ = 0 published |
| Prior | Status-quo or reference-class prior | Discount the conjunctive Expansion scenario | Residual-weighted 25/50/25 discounts both conjunctive tails |
| Capability driver D1 | Neutral (not diagnostic) | Under-represented on a bounded scale | Moved toward neutral; log-scale growth reported separately |
| Error | Limits actionable inference | Multiplies harm | Both are true; the revised text says both |
| CCTV limit | Physics overstated, but cuts against deflation | Overstated; wearables missing | Softened; wearables row added |
| Open weights | Anti-concentration benefit | Unmonitored surveillance substrate | Dual-use; D6 partly re-read |
| Information score | 0 to −1 | Higher on mechanism | −1 documented, −2 mechanism |

The common thread is that both reviewers wanted *the evidence that is actually in the ledger* to govern the scores and the headline, rather than the synthesis's priors. Where they disagreed, I followed whichever reading the ledger's verifier notes supported.

## 5. What changes in the conclusions

**Revised scenario results (global, typical jurisdiction; central values, E / U / D).**

| | 2030 | 2035 | 2040 |
|---|---|---|---|
| Original | 14.4 / 58.9 / 26.7 | 18.8 / 47.8 / 33.3 | 22.4 / 39.4 / 38.2 |
| Revised | 13.6 / 60.4 / 26.0 | 16.3 / 54.0 / 29.7 | 18.1 / 50.5 / 31.4 |
| Revised driver pool only (no prior, no inertia) | 17.0 / 46.8 / 36.2 | 17.3 / 44.6 / 38.0 | 17.6 / 42.5 / 39.8 |
| Published 80% ranges | 5–25 / 45–75 / 15–40 | 10–25 / 40–65 / 20–45 | 10–30 / 35–60 / 20–45 |

The driver revisions roughly cancel: the D4 and D6 changes add Dominance weight, and the D1 and D2 changes remove it. The headline change therefore comes from the parameter corrections (μ in 2040, residual prior), and the text says so. The evidence-only pool shows Uneven and Dominance within 3 points of each other in 2040.

**Conclusions by status.**

- *Unchanged:*
  - AI chiefly destroys practical obscurity.
  - Interpretation cost has collapsed by one to three orders of magnitude on measured tasks.
  - Returns accrue to holders of data and authority.
  - PETs cannot reach inference from public data [PET-35].
  - Deployer- and use-based law is the primary lever [REG-39].
  - Uneven is modal through the mid-2030s.
- *Narrowed:*
  - LLM-inference harm in democracies is a forecast.
  - Inference accuracy figures carry their sampling conditions.
  - The Capture Gap is monetary only.
  - DROP's effectiveness is self-reported.
  - Error is both a harm multiplier and a limit on intelligence value.
- *Strengthened:*
  - State power in the US grew more than scored (+2).
  - Incidental identification is a governance gap [AGT-14].
  - Person-linked archives are growing, and AI chat archives are a new retroactive store.
  - The population-weighted share under Dominance exceeds the jurisdictional figure.
- *Withdrawn:*
  - The model-based "drift toward Dominance".
  - The four-pixel "physics cap".
  - 13x a year as a planning rate.
  - The Section 702 lapse as a constraint.

**Confidence.** Overall confidence in the *direction* of the synthesis is unchanged (high). Confidence in *magnitudes* that depend on LLM inference in the wild is lowered to low–medium. Confidence in the 2040 *ordering* is low.

## 6. Residual issues for future work

- Open-world deanonymisation precision is unmeasured [AGT-39], as is any chained population-scale pipeline.
- Consumer surplus is absent from the ledger; the sign of the net Capture Gap depends on it.
- AGT-14, AGT-16 and AGT-17 rest on snippet-level verification of 2026 preprints and need primary reads.
- The remediation audit left PET-37, FOR-19, FOR-44, GAP-48/49 and GAP-54 unverifiable. None carries a headline, but PET-37 underpins the "~20B on-device" figure used in several places.
- No backtest or reference class exists for the scenario model. The first scheduled re-scoring points are 17 March 2027 (Section 702 certifications) and 2 December 2027 (EU high-risk obligations).

## Files changed

- `synthesis/S1-economics.md` and `.json`
- `synthesis/S2-sovereignty-power.md` and `.json`
- `synthesis/S3-retro-architecture-governance.md` and `.json`
- `scenarios/scenario_model.md`
- `scenarios/scenarios.json` (pre-review values preserved under `post_review_revisions.original_values`)
- `scenarios/r3_rerun/` (re-run scripts)

Each edited Markdown file ends with a "Post-review revisions" section.
