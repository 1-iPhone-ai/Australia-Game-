# R1. Deflationary Red Team: Does the Synthesis Overstate the Threat?

*Independent adversarial review of S1 (economics), S2 (sovereignty and power), S3 (retroactivity, architectures, governance) and the scenario model, with their JSON companions. Prepared 18 December 2026. Checked against dossiers 01–11 and the claim-verification ledger. No new web research was done. Positions from outside the ledger are labelled **[external]** and given from memory, and should be verified before anyone relies on them.*

## 0. Verdict

The synthesis is careful in many places. It downgrades the viral demos, it computes base rates, and it says plainly that price is "no longer the main factor". Its overall weight still leans toward threat, in four systematic ways:

1. It quotes **best-case lab figures as if they were capability**. Curated samples, closed-world pools, cooperative images and tiny n are not carried through to the conclusions.
2. Its central thesis is that AI removed the interpretation barrier. Yet the ledger contains **no documented in-the-wild harm in a democracy caused by LLM inference**. Every documented democratic harm traces to collection, data sale or pre-LLM face recognition.
3. Several **scoring and forecasting rules are broken by the documents' own definitions**. S2 scores Information weakening at 5. S3 adds +1 to 2030 extractability in rows whose binding limit is not cost.
4. The scenario model's **drift toward Dominance is mostly mechanical**. About 58% of the rise in Dominance from 2030 to 2040 comes from the uniform prior, and the rest of the headline depends on setting institutional inertia to zero by 2040.

None of this shows that privacy is safe. It shows that the evidence supports a narrower claim than the synthesis's headlines. **AI has cheapened the interpretation of data that is already accessible, and that is mainly a governance problem about access and use. The evidence does not support "capability-driven collapse".**

## 1. Demos versus in-the-wild accuracy

The table below sets each figure the syntheses cite against the qualification in the ledger. In nearly every case the qualification sits in the verifier note and is dropped in the synthesis text.

| Cited figure | Where used | Qualification in the ledger | Effect |
|---|---|---|---|
| LLM attribute inference "up to 85% top-1" [ECO-27, AGT-01] | S2 §1.5, S3 §1.3, scenario §11.2 | Measured on a *curated* set where human labellers could determine the attribute. "Not a population-wide rate" (AGT-01 verifier) | Conditional accuracy given that the signal exists. Accuracy across the population is unmeasured and lower |
| Deanonymisation 55–68% recall at 90% precision [ECO-30, AGT-07] | All four documents | Closed-world pools [AGT-39]. The agent abstained on ~86 of 338 targets [AGT-08]. The dossier raises a pretraining-memorisation explanation (03-agents, Contradictions) | Open-world precision is unknown. No study reports open-world false-positive rates (03-agents, Q1) |
| Agent matches investigators at 17.9x lower cost [AGT-16] | S1 row 9, S2, scenario D1 and leading indicators | n = 3 investigators and 7 volunteers, an unreviewed preprint posted 1 Dec 2026. PET-34 says the sibling ledger rated it *unverifiable*, but AGT-16 is marked *verified* | An internal contradiction in the ledger, and a sample too thin to drive a scenario |
| Dossiers at ~$100, rated 8.2/10 [AGT-17] | S1, S2, S3 | Accuracy is the subject's *rating*, not an audited error rate. Volunteers "skew young and academic" (03-agents, Limitations). The ~3% error figure is unverified (03-agents, Q8) | Selection toward people with large digital footprints |
| Face search miss rate ~0.1% at 12M, ~0.06% at 640k [MMA-25, MMA-28] | S2 §1.5, scenario §11.2 ("identification... mature") | Good-quality portraits or mugshots. Errors "rise substantially" on webcam and in-the-wild imagery [MMA-26]. ICE's field app "cannot reliably verify identity" [GOV-22] | "Mature" is true for mugshots, not for CCTV or doorbell frames |
| ASR word error ~5.3–5.6% [MMA-38] | S1 §1.3 ("near-commodity") | A benchmark leaderboard of clean audio. About 1% of transcripts contain hallucinated sentences [MMA-39] | Far-field covert audio is unmeasured in the base |
| Photo geolocation 37 km median, 23.7% within 1 km [MMA-30] | S2, S3, scenario | Lab self-report with no same-photo human baseline. Bellingcat found only o3-class models beat Google Lens, "not by a large margin" [MMA-29]. Models are "poor on generic street-level imagery" (17.3% within 1 km on Im2GPS) [MMA-33]. Humans are still needed for exact spots [MMA-31, unverifiable] | Most photos are *not* geolocated to a doorstep |

The pattern matters because the S2 and S3 scores (extractability 4/5, Information weakening 5) are built from the left-hand column.

## 2. Is intelligence extraction still constrained by incomplete information?

Yes, and more than the synthesis allows. Three constraints do not yield to cheaper compute.

**Signal absence.** S3 rightly says that a model cannot read lips the sensor never resolved [MMA-23]. The same logic applies far more widely than S3 admits. The 85% attribute figure is conditional on the attribute being inferable from the text [AGT-01 note]. People with sparse footprints are not "exposed with error". For many attributes they are simply *not inferable*. AGT-39 treats sparse footprints only as a source of misattribution, and its verifier calls that claim a hypothesis without empirical support.

**Base rates and compounding.** The arithmetic in AGT-38 (PPV ~49% at 1% prevalence, ~8.7% at 0.1%) and AGT-37 (0.99^100 ≈ 37%) is correct and used correctly. But S1 then concludes that "interpretation approaches near-universal coverage of what is already held". Interpretation coverage is not information yield. At 0.1% prevalence, 91% of flags are false. Base-rate limits fall on *actionable* inference, not only on action. A flag that is wrong nine times in ten has little value as intelligence.

**Confabulation.** The ledger's one documented real operation run by an AI agent (GTG-1002) records that Claude "frequently overstated findings and occasionally fabricated data", and that only a small number of intrusions succeeded [AGT-30]. PersonQA hallucination rates are 33–48% [AGT-33]. GeoRC reasoning chains "often contain hallucinated attributes" [MMA-34, unverifiable]. Google's threat team found that state actors gained "speed and volume but no novel capabilities" [AGT-32]. That verified finding is the most direct competing explanation for the lab-misuse record, and **no synthesis cites it**.

**[external]** Narayanan and Kapoor (*AI Snake Oil*, 2024) distinguish perception tasks, which work, from predicting social outcomes about individuals, which largely does not. The Fragile Families Challenge (Salganik et al., *PNAS* 2020) found that many ML teams could not predict life outcomes much better than simple baselines. This maps onto the synthesis's own observe/infer split: observation is strong and inference is weak. The synthesis does not use that split to discount its inference-heavy scores.

## 3. What is actually new: the interpretation-barrier thesis tested

The thesis that AI "destroys privacy-by-friction" [HIS-44, unverifiable inference] is plausible. The evidence base, however, shows **most of the friction was gone before LLMs**:

- Four location points single out 95% of 1.5M people (2013) [HIS-18].
- NIST 1:N face search failure fell from 4% to 0.2% between 2014 and 2018, driven by CNNs [HIS-25, MMA-24].
- A classical Netflix-linkage baseline already re-identified 56.0% of people. LLM agents raise this to 79.2% [AGT-13]: an increment of 23 points, not a regime change.
- Brokers held "billions of data elements covering nearly every U.S. consumer" in 2014 [HIS-15]. I-XRAY's name-and-address step used existing people-search sites, so the LLM was glue [AGT-18].

What LLMs add, on the evidence, is mainly **pseudonym-to-identity linkage** (near 0% to 55–68% in closed pools) [ECO-30] and cheap summarisation of audio and text already held [ECO-44, ECO-45].

**No documented democratic harm from LLM inference.** All the documented harms in democracies come from observation, trade or classical face recognition:

| Harm | Mechanism |
|---|---|
| 14 wrongful arrests [GOV-31] | Classical face recognition |
| Telematics sold to insurers [COR-37] | Observed data, sold |
| Real-time bidding exposure [COR-25] | Broadcast of observed data |
| IRS address-sharing with ICE [GOV-24] | Data transfer between agencies |
| Flock data shared with Border Patrol [GOV-29] | Licence-plate reads, shared |

The ledger has *no* in-the-wild case of a democratic actor harming an individual through LLM attribute inference or deanonymisation. The only operational cases are authoritarian [AGT-31, AGT-28] or hacking [AGT-44]. The "vibe hacking" extortion case is explicitly not a ledger claim (S2 §3.2).

This does not refute the thesis. It is a forecast, and harms may lag. But S1 §4.3 says "Yes", S2 scores Information weakening at 5, and the scenarios stack "near-free interpretation" as a Dominance layer. All three treat an inference as a demonstrated mechanism.

**Cost is no longer the binding input (an Amdahl argument).** S1 says a flat budget "can interpret about 4.7x more material each year". That holds only if analysis compute is the whole programme cost. The dossier lists the omitted costs: acquisition, engineering, false-positive review, legal process and storage (04-economics, Limitations).

*Illustrative arithmetic, with the shares assumed:* if compute is 10% of a programme's cost, a 4.7x fall in compute raises affordable volume by 1 / (0.90 + 0.10/4.7) = 1 / 0.921 ≈ 1.09x, about 9% more, not 4.7x. At a 1% share the gain is under 1%.

S1's own table points the same way. The Palantir contract is about USD 60m [GOV-19], while inference for a whole contract's worth of transcripts is in the thousands of dollars (S2 §2.1). Compute is now a rounding error, so its further collapse **cannot** be the driver the scenario's D1 assumes.

The 2030 extrapolations have a separate problem. S3 and the scenario model use up to 13x a year (13^4 ≈ 28,600x). S1 itself calls the lower rate "defensible" for mature workloads [ECO-04, ECO-48]. 10-forecasting recommends "about 3–5x" as the planning assumption, and ECO-08 shows frontier per-task costs *rising* 3–18x a year. Applying token-price declines to agentic deanonymisation (scenario §11.3: $1–4m ÷ 488) contradicts ECO-08 and the open question in 04-economics, Q7.

## 4. Can PETs keep pace, and does personalisation need centralised data?

S3's "custody versus inference" distinction is the strongest argument in the synthesis, and I accept that **no PET reaches inference from public data** [PET-35]. Two points still deflate the overall picture.

**Most documented harm is in custody, and that is where PETs and law work.** Telematics, real-time bidding, broker location data, licence-plate reads and agency transfers (Section 3) are all flows that encryption, minimisation, consent orders and procurement law can and do reach [COR-36, COR-35, GOV-24]. The PET deployment curve has also outrun the LLM-inference deployment curve:

- default E2EE reaches 3bn+ users [PET-13], and default E2EE for Messenger arrived in 2023 [PET-11];
- RCS E2EE between platforms reached beta in 2026 [PET-15];
- all three large consumer-AI providers run attested private clouds [PET-36];
- TEE overhead is under 7% on H100 [PET-06];
- homomorphic encryption is in production at consumer scale for narrow lookups [PET-19].

Yet S2 scores Information *strengthening* at only 3. On S2's own rubric (4 = "verified effect operating at population scale in at least one major jurisdiction"), 3bn-user default E2EE is at least a 4.

**Personalised AI does not require centralised raw data.** On-device models reach about 20B sparse parameters [PET-37]. Gboard is trained with federated learning and DP [PET-23]. Personalisation mostly needs *inference-time context*, which can stay local, not centralised training corpora. The counter-evidence deserves weight: ChatGPT memory is centralised [AGT-41], and Apple sends demanding requests to Google Cloud [PET-38]. But this is a product-design choice, not a technical necessity. The scenario model agrees (§11.7: Expansion "achievable without slowing AI"). That makes the low D5 weight (0.12) and the absence of a "privacy-default win" from the central case hard to square with its own judgement.

**Residual risks the deflationary view must concede:**

- TEEs are physically breakable for under $1,000 [PET-09].
- States can switch PETs off, as the UK did with Advanced Data Protection [PET-42].
- Face cloaks fail against future models [PET-29].

## 5. Could regulation consolidate power?

S3 §3.4 judges the moat risk "real but manageable through thresholds". Its only support is SB 53's revenue threshold (GAP-23, *not_checked*). The REG-38 verifier adds that "favours incumbents" is contestable, because the Omnibus extended SME simplifications. That evidence is thin in both directions.

The literature the synthesis omits points one way:

- **[external]** Johnson, Shriver and Goldberg (*Management Science*, 2023) and Peukert et al. (*Marketing Science*, 2022) report that GDPR reduced the number of web-technology vendors websites used and raised Google's relative share.
- **[external]** Apple's App Tracking Transparency cut third-party tracking sharply. Meta said in February 2022 that it would cost about USD 10bn that year. France's competition authority later fined Apple (reported as EUR 150m, 2025) over how ATT was implemented. A privacy default can therefore move power *to* the gatekeeper that enforces it.
- The scenario model's own Dominance mechanism lists "open weights restricted under security rationales". Fisher's remedy, "Congress could force limits on three companies", is the intervention most likely to produce that outcome: licensing frontier labs would bind the monitored channel [REG-35, REG-39] and raise entry costs for challengers.

The synthesis's own preference for deployer- and use-based rules is the *least* consolidating option, and it should say so explicitly as a design criterion.

## 6. Are privacy and advanced intelligence compatible?

Largely yes, at the architectural level. Adversarial LLM anonymisation beat commercial tools on both privacy and utility [AGT-05]. DP training costs about five years of utility lag [PET-22]. Confidential computing costs single-digit to low-double-digit percentages [PET-06, PET-45]. The incompatibility the synthesis identifies is between intelligence and *business models built on data held in custody*, which is a market-structure problem. **[external]** Doctorow (*How to Destroy Surveillance Capitalism*, 2020) and Hwang (*Subprime Attention Crisis*, 2020) argue that behavioural prediction is overstated and concentration is the real harm. That view would recast S1's Capture Gap as an antitrust question.

## 7. Max Fisher's claims, point by point

The evidence base never located the video itself. 02-multimodal maps its content by inference, and the "baseball versus basketball" mismatch is unresolved. The assessments below therefore apply to the claims as summarised in the brief.

| # | Claim | Verdict | Basis |
|---|---|---|---|
| 1 | Long-distance lip reading | **Wrong as stated** | 8.2% of words unaided [MMA-05]; about 1/3 [MMA-07]; The Verge's test failed [MMA-08]. 71.7% only by orchestrating four specialist models on close footage [MMA-06]. Benchmark WER doubles in the wild [MMA-20]. The viral demo cannot be checked [MMA-04 (unverifiable), MMA-40] |
| 2 | Handwriting from hand motion | **Largely right, narrow** | Reproduced at high effort on short sentences [MMA-08]. Precedent exists [MMA-17 (unverifiable)]. The Markle demo is confounded by memorisation [MMA-42] |
| 3 | Phone passcodes from finger motion | **Exaggerated** | n = 5, scored on a top-10 list, no protocol [MMA-09]. The Verge got random guesses [MMA-08]. A peer-reviewed analogue needs a replica keypad [MMA-15]. Feasible in principle, not demonstrated as a general capability |
| 4 | Shredded documents | **Unverified, not new in kind** | The demo is *unverifiable* [MMA-12]. DARPA 2011 precedent [MMA-13]. The Stasi ePuzzler missed its target [MMA-14 (unverifiable)]. Low real-world relevance |
| 5 | Fusion of every camera feed plus face ID gives name, email, location, passwords and conversations "at scale" | **Speculative** | Each link is shown only in isolation; there is no chained or population-scale measurement (S1 §1.3). Doorbell, ATM and CCTV footage is siloed, and most data is not retained [HIS-29]. Face ID degrades on such imagery [MMA-26]. "Passwords" rests on claim 3; "conversations" rests on claim 1 |
| 6 | Public models lag internal ones | **Weakly true, small** | 37.0 km vs 47.2 km in the one measured case [MMA-30] |
| 7 | Capability accelerating | **True for price and horizons, overstated for surveillance** | ECO-03 and AGT-25, but mature-capability declines slow [ECO-04], frontier per-task costs are rising [ECO-08], and estimates are unstable [FOR-40, FOR-46] |
| 8 | Remedies: 2FA, authenticator apps, hardware keys, unique passwords | **Right for the real threat** | Credentials are revocable secrets (S3 §1.6). **[external]** Shoulder-surf-then-steal phone theft was widely reported (2023) without any AI, so the realistic PIN threat is old and human |
| 9 | Three companies control it; Congress could limit them | **Half right; the remedy backfires** | True for cloud [HIS-35], false for models [ECO-13]. Rules aimed at labs miss open weights [REG-35] and risk consolidation (Section 5). Congress could not settle Section 702 [GOV-04] |
| 10 | Claude refused the same task | **Unverifiable** | MMA-10. Refusals can be reframed [GAP-54 (not_checked)] or decomposed [AGT-11] |

## 8. Internal audit of the synthesis

### Unsupported or overstated claims

| Location | Problem |
|---|---|
| **S2 §1.5, Information weakening = 5** | The rubric's 5 needs "verified, population-scale" effects. The LLM-inference evidence cited is lab or narrow (rubric 2) [ECO-27, ECO-30, AGT-13, AGT-16]. Deployed identification at verified scale is bounded (rubric 3–4) [GOV-22, GOV-33, GOV-27]. Defensible range: 3–4. With strengthening at 4 (E2EE), the net is 0 to −1, not −2 |
| **S3 §1.3, 2030 extractability** | The stated rule is +1 only where the binding limit is cost, scale or autonomy, and +0 where it is information content. Yet the rows bound by image quality, base rates, custody access and entity-resolution error all get +1. Only CCTV follows the rule. Applied consistently, at least four of the six 2030 scores stay at 4 |
| **S3 §3.2, "Refusals are easily reframed... [MMA-08]"** | The MMA-08 verifier says this detail "could not be checked" |
| **S3 §1.2, MMA-23 called a "physics" cap** | The verifier says the four-pixel threshold comes from a 2014 HMM-era study and should be softened. This one cuts *against* deflation: better models might do better |
| **S3 §1.4, "uniform guessing gives 0.1% per clip [MMA-41]"** | The corrected ledger says the right baseline is the 10 most common PINs, about 15–20% per clip. P(≥4/5) is ~0.22% at p = 0.15 and ~0.67% at p = 0.20 (Σ C(5,k)p^k(1−p)^(5−k), k = 4, 5). The conclusion survives, but the stated per-clip baseline is about 150–200x too low |
| **S1 summary, "10x to more than 1,000x cheaper"** | The measured end-to-end ratios are ~11x [AGT-17], 17.9x [AGT-16] and ~100x [ECO-28]. Ratios above 1,000x come from assumed task sizes and analyst hours [ECO-45]. They should be labelled estimates |
| **S1 §2, S2: "no evaluation exists" of privacy agents [SOV-32]** | The verifier names existing evaluations: Polisis and PrivacyQA |
| **S2 §1.5, "73% say little or no control" [SOV-06]** | Omits that the share *fell* from 81% in 2019 [SOV-06, FOR-13]. That is counter-evidence |
| **Ledger, AGT-16 vs PET-34** | The status conflict noted in Section 1 should be resolved before AGT-16 is used as a leading indicator |
| **S2 §3.2, AI labs net +2** | Rests partly on usage policies that are *not_checked* [GAP-48, GAP-50] |

### Arithmetic

The scenario arithmetic reproduces exactly:

- the driver pool is 17.1 / 47.0 / 35.9 (2030) and 17.7 / 42.0 / 40.3 (2040);
- the blends are 14.4 / 58.9 / 26.7 and 22.4 / 39.4 / 38.2;
- the μ sensitivities (35.6% and 17.7%), the METR doubling arithmetic, the DROP and smart-glasses projections, and the logistic fit all check.

S1 and S2's ratios, PPV calculations and dollar conversions check, with these exceptions:

1. **S1 row 0.** The lower bound should be 250 / 4.17 ≈ 60x, not 66x. The stated 66x uses 275 for both ends.
2. **S1 Proxy 2.** The bias reasoning is wrong. Including all-sector EU fines *inflates* the numerator. Using global revenue *inflates* the denominator, which *understates* the ratio. The two biases run in opposite directions, so "this overstates the ratio" does not follow. The conclusion probably survives, but on the size of the numbers, not on the stated logic.
3. **S1 trend comparison.** The 2.36x ad-revenue growth figure is nominal [COR-32 note] and rests on COR-28 (*unverifiable*). Comparing US revenue with EU fines conflates scope.
4. **S1 R/M framing.** Fines go to treasuries, not to data subjects [SOV-31]. They are not R. The omitted consumer surplus could reverse the sign of the gap. **[external]** Brynjolfsson, Collis and Eggers (*PNAS*, 2019) estimated median willingness-to-accept for losing search engines in the thousands of US dollars a year, against about USD 82 of Google-plus-Meta revenue per user.

## 9. Weaknesses in the probability method

1. **The drift is mostly mechanical.** Dominance rises 11.5 points from 2030 to 2040:
   - +6.7 from the uniform prior (0.30 − 0.10) × 33.3;
   - +1.8 from the extra weight released as μ falls to 0;
   - +3.1 from the drivers' readings, 0.7 × (40.3 − 35.9).

   Only about 27% is evidence. Expansion gains the same 6.7 from the prior. The headline "drifts toward Dominance more than Expansion" therefore rests on a 3.6-point gap in driver readings, smaller than the model's own allocation noise (N(0, 7) per driver).
2. **μ = 0 in 2040 assumes zero institutional inertia over 14 years.** That is the opposite of the §11.1 premise that "institutions change slowly". With μ held at 0.10 in 2040, the central values become 20.6 / 45.2 / 34.2.
3. **Capability drivers are not diagnostic.** All three scenarios assume acceleration continues; Expansion 2040 says "acceleration continues". A driver present by construction in every scenario should have a likelihood ratio near 1, yet D1 and D2 allocate 50–55% to Dominance. Set D1 and D2 neutral (33/33/33) *and* keep μ = 0.10: 2040 becomes **24.1 / 45.0 / 30.9**. The near-complete overlap of Uneven and Dominance disappears. (Recomputed with the model's own weights.)
4. **There is no base-rate anchor or backtest.** The US 2030 Dominance range of 15–35% implies a meaningful chance that a democracy reaches "ambient identification, rights without remedies" within four years. The 2010–2026 record in the dossiers offers no established democracy making that transition. **[external]** "Privacy is dead" forecasts have a poor record: Scott McNealy's 1999 "You have zero privacy anyway. Get over it" preceded default E2EE for billions, GDPR and ATT.
5. **"Weights barely matter" is a symptom, not robustness.** The allocations are correlated because one analyst produced them. The Monte Carlo measures sensitivity to perturbation, not calibration, as §11.7 concedes.
6. **The uniform prior** treats three scenarios of unequal definitional breadth as equally likely under ignorance. A status-quo-weighted or reference-class prior is more defensible.

## 10. Missing perspectives

- **AI researchers.** Narayanan and Kapoor on the limits of predicting individuals, and Salganik et al. on life-outcome prediction (**[external]**, Section 2). Google's threat team on "no novel capabilities" [AGT-32]. The memorisation critique of deanonymisation (03-agents).
- **Privacy scholars.**
  - **[external]** Helen Nissenbaum's contextual integrity frames privacy as appropriate *flows*, not secrecy. That supports the synthesis's use-based remedies, but it also implies the "hard to access" assumption was never the core of privacy, so its loss is less fundamental than "AI killed privacy".
  - **[external]** Daniel Solove's recent work on AI and privacy argues that most AI privacy problems are amplified versions of existing ones, not new kinds. That cuts against the novelty framing.
  - Schneier [ECO-31] and Zuboff (**[external]**) support the threat case. Doctorow and Hwang (**[external]**) dispute how effective behavioural prediction is.
- **Economists.** **[external]** Acquisti, Taylor and Wagman (*Journal of Economic Literature*, 2016) find the welfare effects of privacy theoretically ambiguous. Goldfarb and Tucker (2011) found EU privacy rules reduced ad effectiveness. Consumer-surplus work (above) is absent, and S1 admits this.
- **Technology executives.** **[external]**
  - Meta's 2024 open-source letter argued open weights prevent concentration, in line with ECO-13.
  - Apple's privacy positioning and PCC [PET-04].
  - OpenAI's CEO publicly proposed an "AI privilege" for user conversations in 2025, an industry-side argument for legal friction.
  - These positions are self-interested, but they show that frontier firms are competing on privacy, which the power tables do not score.
- **Victims and public safety.** More than a quarter of the Met's 962 face-recognition arrests were for violence against women and girls [GOV-33]. The sovereignty framework scores state capability only as a loss to individuals, never as protection *of* individuals. **[external]** The PCLOB and EFF critiques of bulk collection's limited value (01-historical) cut the other way, and both deserve to be presented.

## 11. Where the deflationary case fails

This review argues one side, so the honest limits are stated here:

- The gain in pseudonym linkage is real and large: from near 0% to 55–68% at 90% precision [ECO-30]. Agents sometimes identified people *without being asked* [AGT-14].
- Authoritarian use is documented [AGT-31].
- Procurement is growing [GOV-19].
- Error does not reliably limit harm, because false positives are cheap for operators [AGT-39].
- The four-pixel limit may be softer than S3 claims [MMA-23 note].

The right correction is to recalibrate the conclusions. The direction of the synthesis's conclusions should stand.

## 12. Priority recommendations

Re-score S2 Information (strengthening 4, weakening 3–4). Apply S3's 2030 rule consistently. Restate inference figures with their sampling conditions. Add a column separating demonstrated mechanisms from realised in-the-wild harms. Re-run the scenario model with non-diagnostic capability drivers and μ > 0 in 2040. Fix S1 Proxy 2 and row 0. Resolve the AGT-16 / PET-34 status conflict. Add an anti-consolidation design criterion to the governance recommendations.
