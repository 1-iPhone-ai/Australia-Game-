*AI and the Future of Privacy: The Economics of Information Sovereignty — standalone executive summary (18 Dec 2026). Claim IDs refer to `ledger/claim_verification_ledger.csv`; full report: `REPORT.pdf` / `REPORT.md`.*

# Executive Summary

<div class="keybox">
<div><b>~330x</b>cheaper to transcribe an hour of speech by machine (USD 0.36) than by a human service (USD 119.40) [ECO-44]</div>
<div><b>USD 1–4</b>per pseudonymous profile for an LLM agent to link an account to a real identity, in closed-world tests [AGT-10]</div>
<div><b>~USD 100</b>for an agent-written dossier on a volunteer (reported at about 12,800 words, unconfirmed) [AGT-17]</div>
<div><b>3.61 months</b>estimated doubling time (95% CI 2.1–4.9) of the task length frontier AI agents complete at 50% reliability [AGT-25]</div>
<div><b>~EUR 1.2bn</b>GDPR fines issued in 2025, flat on 2024 while capability compounds [SOV-14]</div>
<div><b>54%</b>central probability of Uneven Sovereignty in 2035 for a typical jurisdiction (80% range 40–65%; scenario model)</div>
</div>

## The question

This report asks whether artificial intelligence is destroying privacy itself, or destroying an older assumption: that information is private because it is hard to reach, compile and interpret. It treats surveillance as a production process with inputs and costs. It then asks how falling interpretation costs shift control over information between individuals, firms and states, from 2000 to 2026 and in scenarios to 2040. The immediate prompt was Max Fisher's December 2026 video, *AI Probably Just Killed Privacy Forever*. The evidence base is 484 registered claims from eleven research workstreams. Each claim was independently fact-checked, and the synthesis was then challenged by two opposed red teams and adjudicated. Evidence cutoff is 18 December 2026.

## The answer

<div class="callout"><strong>Bottom line.</strong> AI is not abolishing privacy as a right. It is abolishing <em>privacy by friction</em>, the protection people enjoyed because compiling and interpreting information about them was expensive. The measured change is in interpretation, and its gains flow to whoever already holds data, sensors and legal authority. The most probable trajectory through 2035 is Uneven Sovereignty: real protection in some jurisdictions and channels, little in others. Whether 2040 looks more like Uneven or like Surveillance Dominance cannot be resolved on current evidence. Humanity can have AI-driven empowerment without surrendering sovereignty, because privacy-preserving designs cost little capability. It will not happen by default.</div>

## Key findings

Each finding carries an evidence grade. **Strong** means several verified claims, measured in real settings. **Moderate** means verified evidence that is lab-based, small-sample or analyst-scored. **Limited** means a forecast, or reliance on claims the ledger could not verify.

1. **The cost of interpretation has collapsed.** Machine transcription costs about 330x less than a human service (119.40 / 0.36) [ECO-15; ECO-19; ECO-44]. Measured end to end, machine investigation is about 11x to 100x cheaper than human labour [AGT-17; AGT-16; ECO-28]. Compute is no longer the binding cost of surveillance programmes. Access, law and retention are. *Grade: Strong.*

2. **Most collection friction was gone before generative AI. What AI adds is linkage and reading at scale.** Four location points single out 95% of people in a 1.5-million-user dataset [HIS-18]. Face-search failure fell twentyfold between 2014 and 2018 [HIS-25]. Brokers held data on nearly every US consumer by 2014 [HIS-15]. LLMs added pseudonym-to-identity linkage, from near 0% to 55–68% recall at 90% precision [AGT-07]. *Grade: Strong.*

3. **AI observes well and infers conditionally.** Clean-audio transcription errors are about 5–6% [MMA-38]. Inference figures hold only under their test conditions: 85% attribute accuracy on a curated set [AGT-01], deanonymisation in closed pools [AGT-39], and face search on good-quality portraits [MMA-26]. At 0.1% prevalence, about 91% of a strong classifier's flags are false [AGT-38]. *Grade: Moderate.*

4. **Documented harm in democracies still runs through collection, sale and classical face recognition.** Examples are 14 documented wrongful arrests, a floor because police rarely disclose use [GOV-31; GOV-30]; driving data sold to brokers [COR-37]; and IRS addresses shared with immigration enforcement [GOV-24]. Operational LLM surveillance is documented only for authoritarian actors [AGT-31]. LLM-inference harm in democracies is therefore a forecast. *Grade: Strong for the record; Limited for the forecast.*

5. **Fisher's video gets the direction right and the specifics wrong.** Lip-reading recovered 8.2% of words unaided in a blind test [MMA-05]. The passcode demo had no protocol [MMA-09]. Handwriting from pen motion was reproduced [MMA-08]. The video omits the most mature threats: USD 1–4 deanonymisation [AGT-10], agentic dossiers [AGT-17], and agents that re-identified people unprompted in 16 of 20 benchmark cases [AGT-14]. *Grade: Strong.*

6. **AI decentralises intelligence and concentrates the returns to data.** The largest gainers combine data with coercive authority or frontier compute: authoritarian states, democratic governments as buyers, and AI labs (each +2 on analyst scores). In the US, we infer, growth came mainly through procurement rather than new statute [GOV-38; GOV-19], and Section 702 collection continued after the statute lapsed [GOV-03]. *Grade: Moderate.*

7. **Privacy technologies protect custody, not inference.** Default encryption covers more than 3bn WhatsApp users [PET-13], and all three large consumer-AI providers run attested private clouds [PET-36]. No privacy technology reaches inference from public data [PET-35], and states can switch protections off [PET-42]. *Grade: Strong.*

8. **Historical exposure is growing, and AI chat archives are a new store.** Clearview claims 50bn scraped images (unaudited) [HIS-27]. ICE retains field face photos for 15 years [GOV-23]. ChatGPT memory draws on all past chats [AGT-41]. Low-resolution legacy footage remains largely protected [MMA-23]. *Grade: Moderate.*

9. **Governance is saturating on paper and flat in enforcement.** National privacy laws numbered 172 by March 2025 [FOR-32], but GDPR fines are flat [SOV-14]. The US has no federal privacy law [FOR-33]. Clearview reportedly paid none of its European fines [GAP-45]. *Grade: Strong.*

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

The principle is to rebuild friction where AI removed it, at the points of access, retention and use, without taxing capability. Restrictions on capability are porous [REG-39] and tend to consolidate markets.

1. **Legislators: make inference a regulated act.** Deriving sensitive attributes or identity from lawfully held data should count as new collection, enforced with per-person damages or turnover-based fines [REG-08].
2. **Legislators: put a warrant requirement on the state as buyer.** Agencies should not buy data, face search or analytics they could not lawfully compel [GOV-38].
3. **Regulators: limit retention by archive holders**, including AI chat and agent-memory stores, and audit delegated deletion [COR-21].
4. **AI labs: suppress incidental identity resolution by default**, log it when it occurs, and keep memory on-device or in attested, stateless compute [AGT-14; PET-36].
5. **Standards bodies: build purpose-binding for agent permissions**, zero-knowledge credentials for identity checks, and an open-world deanonymisation benchmark [PET-31; PET-25; AGT-39].
6. **Individuals:** use hardware keys or passkeys held apart from the phone, encrypted backups and broker deletion, and keep pseudonymous writing separate from real-name writing [PET-42; COR-14; AGT-07]. These steps are necessary but not sufficient, so support collective remedies too.

Fisher's remedies (two-factor authentication, unique passwords, hardware keys) are sound for revocable secrets but do nothing against irrevocable identifiers such as faces, voices and writing style. His "three companies" and "Congress" framing is too narrow: open-weight models and state buyers sit outside it [ECO-13; GOV-04].

## Confidence

Confidence in the *direction* of the findings is high. Both red teams accepted that AI chiefly destroys practical obscurity and that returns concentrate with holders of data and authority. Confidence in magnitudes that depend on LLM inference in the wild is low to medium, because several 2026 figures come from small-sample preprints [AGT-16; AGT-17]. Confidence in the 2040 ordering is low. The scenarios are structured judgement, not calibrated prediction. There is no backtest, and long-range AI forecasts have proved unstable [FOR-40].

## What would change our mind

| Indicator | Reading at December 2026 | Would shift the outlook toward |
|---|---|---|
| Section 702 reauthorisation | Statute lapsed with no operational effect; House passed a six-month extension [GOV-03; GOV-04] | Expansion if a statutory warrant requirement passes; Dominance if reauthorised without one |
| GDPR fine trend | About EUR 1.2bn a year, flat [SOV-14] | Expansion if fines grow more than 20% a year for three consecutive years |
| Delegated deletion uptake | About 1.4–1.5% of Californians [FOR-16] | Expansion above 5% of the covered population |
| Native face ID on mass-market glasses | Considered by Meta, not launched; more than 7m glasses sold in 2025 [AGT-19; FOR-34] | Dominance on launch, or above 20m units a year |
| Agent investigation cost | 17.9x cheaper than investigators in one small preprint [AGT-16] | Dominance if a replicated study shows more than 100x with accuracy parity |
| Documented LLM-inference harm in a democracy | None in the ledger | Dominance; it would convert the central forecast into an observation |
| Encryption carve-outs | UK withdrawal of encrypted backups [PET-42] | Uneven with two more jurisdictions; Dominance if client-side scanning is mandated |
| Certified EU identity wallets | Reportedly none by October 2026 (unverified) [PET-46] | Expansion if more than 15 member states certify selective-disclosure wallets by 2028 |

The first scheduled checkpoints are the expiry of the current Section 702 certifications on 17 March 2027 [GAP-36] and the application of EU high-risk AI obligations on 2 December 2027 [REG-19]. The scenario model should be re-scored as each indicator crosses its threshold.
