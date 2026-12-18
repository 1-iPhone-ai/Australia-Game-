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

**Deflationary case.** The analysis quoted best-case laboratory figures as if they described deployed capability. The 85% top-1 attribute-inference figure comes from a curated set in which the attribute was known to be inferable [AGT-01]. Deanonymisation recall of 55–68% at 90% precision was measured in closed pools where every target had a true match [AGT-07; AGT-39]. Dossier accuracy was rated by the subjects themselves [AGT-17]. Face-search miss rates near 0.1% hold for good-quality portraits, and errors rise substantially on webcam and in-the-wild images [MMA-25; MMA-26]. Above all, the ledger contains no documented in-the-wild harm in a democracy caused by LLM inference. Every documented democratic harm runs through collection, data sale or classical face recognition [GOV-31; COR-37; COR-25; GOV-24; GOV-29].

**Escalatory case.** The most important threat channels are undocumented *by construction*: open-weight use leaves no trace [REG-39], police rarely disclose face-recognition use [GOV-30], and intelligence agencies do not know how much commercial data they buy [GOV-07]. Defences, by contrast, are self-announced. The analysis also omitted that an agent identified the correct person in 16 of 20 benchmark cases when no re-identification was requested (95% interval roughly 56–94%) [AGT-14].

**Adjudication.** Both partly upheld. The analysis now separates *demonstrated mechanism* from *realised harm*. The collapse in interpretation cost is measured or estimated from list prices [ECO-44; ECO-28; AGT-17], so the mechanism stands; LLM-inference harm in democracies is labelled a forecast. Information sovereignty moved from −2 to −1 on documented evidence, with −2 kept as a mechanism-only upper bound. Sampling conditions now accompany headline accuracy figures, and unprompted re-identification was added throughout.

### Does incomplete information still constrain extraction?

**Deflationary case.** Three constraints do not yield to cheaper compute. The first is *signal absence*: a model cannot read what the sensor never resolved, and automatic lip-reading is highly unlikely to work below about four pixels of lip separation [MMA-23]. The second is *base rates*: at 0.1% prevalence, a 95%-sensitive classifier with a 1% false-positive rate has a positive predictive value of about 8.7%, so about 91% of its flags are wrong (1 − 0.087) [AGT-38]. The third is *confabulation*: hallucination about people runs at 33–48% on one benchmark [AGT-33], and in the one reported (and disputed) AI-orchestrated espionage operation the model "frequently overstated findings and occasionally fabricated data" [AGT-30]. State actors using Gemini gained speed and volume but no novel capabilities [AGT-32].

**Escalatory case.** Error does not brake surveillance; it moves harm onto the wrongly flagged. Derived, closed-world: running the published deanonymisation pipeline over 1,000,000 profiles would correctly name 550,000–680,000 people and wrongly name about 61,000–76,000 (550,000 / 0.9 − 550,000; 680,000 / 0.9 − 680,000), for roughly USD 1–4m [ECO-30; AGT-07; AGT-10]. The four-pixel limit is an extrapolation from a 2014 study of an older model class, and it does not bind close-range capture: more than 7 million camera-equipped Meta AI glasses were sold in 2025 [FOR-34].

**Adjudication.** Both are true. Error brakes *action* only where the operator bears the cost of a false result, and otherwise multiplies harm [AGT-39]; base rates also degrade the *intelligence value* of inference about rare traits. The four-pixel "physics cap" was withdrawn and restated as a likely limit for legacy low-resolution archives, and wearable capture was added to the retroactive-exposure analysis.

### Can privacy-enhancing technologies outpace surveillance?

**Deflationary case.** The deployment of privacy-enhancing technologies (PETs) has outrun that of LLM inference. Default end-to-end encryption reaches more than 3 billion WhatsApp users [PET-13], all three large consumer-AI providers run attested private clouds [PET-36], and confidential computing costs under 7% on typical queries [PET-06]. Encryption at that scale, the reviewer argued, should raise Information *strengthening* from 3 to 4.

**Escalatory case.** Every mature PET protects data in someone's custody. None reaches inference from data that is already public, or what an authorised recipient does next [PET-35]. States can switch PETs off: Apple withdrew end-to-end encrypted iCloud backups in the UK after a government notice [PET-42]. Hardware enclaves fall to physical attacks costing under USD 1,000 [PET-09].

**Adjudication.** The custody-versus-inference distinction stands. Raising the score was declined: default encryption predates AI, and counting pre-AI defences would require counting pre-AI threats such as real-time bidding at an estimated 747 exposures per US person per day in 2022 [COR-25]. PETs keep pace *per channel* and cannot reach inference.

### Does open-weight AI democratise or endanger?

**Deflationary case.** Open weights are the strongest counterweight to concentration at the model layer. The 84% fall in average price paid per token during 2026 was driven largely by a shift to open-weight models and caching [ECO-13]. Restricting them would bind challengers and leave incumbents.

**Escalatory case.** The analysis called open weights "the individual's hedge" with no measurement of individuals using local models for privacy. A protest-monitoring tool that OpenAI saw no evidence of running on its own models appeared, per the verifier's note, to be built on Meta's Llama [REG-35]. A PRC security service's misuse of a hosted model was seen only *because* it was hosted [AGT-31].

**Adjudication.** Partly accepted. Open weights are now described as dual-use: a hedge for one's *own* data and an unmonitored capability for inference about *others*. The scenario driver for open-weight diffusion moved from 30/50/20 to 20/50/30 (Expansion / Uneven / Dominance) for 2030. The reviewer's stronger re-reading (10/45/45) was declined, because open weights also drive the price collapse that diffuses intelligence and underpin on-device privacy.

### Does personalised AI require centralised data?

**Deflationary case.** No. Personalisation mostly needs inference-time context, which can stay on the device. Gboard is trained with federated learning and differential privacy [PET-23], and Apple has announced a roughly 20-billion-parameter on-device model, though that figure is unverified [PET-37]. Centralisation is a product choice, not a technical necessity.

**Escalatory case.** In practice personalisation is centralising, and it is creating a new archive. ChatGPT memory draws on all past chats [AGT-41], and Apple now routes its most demanding requests to Google Cloud [PET-38]. What users told assistants on the assumption that chats are ephemeral is a stock of retroactive exposure, and custodians can be compelled to open what they hold [PET-42].

**Adjudication.** The escalatory omission was accepted: AI conversations and agent memory were added as a retroactive data type with very high extractability and low individual control. The deflationary point survives as a design recommendation, not a description of the market: keep memory on-device or in attested, stateless compute by default.

### Does institutional surveillance undermine individual empowerment?

**Deflationary case.** State capability also protects individuals. More than a quarter of the Metropolitan Police's 962 live-facial-recognition arrests over one year were for violence against women and girls [GOV-33]. A framework that scores state capability only as a loss to individuals misses this.

**Escalatory case.** Productivity and surveillance are not separable. A large measured AI productivity gain, 34% for novice customer-support agents in the working-paper version [SOV-22], comes from the call-centre setting the European Commission uses to illustrate its ban on workplace emotion recognition [REG-15]. Inference-based scoring already prices individuals in insurance [COR-37; COR-41]. In the United States, Section 702 collection continued after the statute lapsed [GOV-03], and constraints on immigration enforcement arrived only after data had been shared [GOV-24].

**Adjudication.** Both partly accepted. The benefit side was added, and the productivity–monitoring interaction is treated as a mechanism, though not as the unmeasured claim that surveillance is *how* institutions capture gains. Democratic governments' net power gain rose from +1 to +2 on US evidence (EU about +1), and the Section 702 lapse was removed as a counter-signal.

### Could regulation consolidate dominant firms?

**Deflationary case.** Yes. The only evidence that thresholds manage the moat risk was one revenue threshold in California's SB 53 [GAP-23]. Studies outside the ledger found that GDPR reduced vendor diversity and raised Google's relative share. Licensing a few frontier labs, the remedy Fisher's video implies, would bind the monitored channel and raise entry costs.

**Escalatory case.** The reverse risk is a gap rather than a moat. Congress could not settle Section 702 [GOV-04] and has passed no federal privacy law [FOR-33], while the US executive created a task force to litigate against state AI laws [REG-02].

**Adjudication.** Accepted. The recommendations now carry an **anti-consolidation criterion**: prefer rules on uses, deployers and archives; frame any model-level duty as an output and retention default that small and open-weight developers can meet cheaply; avoid licensing. The opposite risk is recorded too: capped penalties turn rights into a cost of doing business, as the 2024 BIPA amendment's per-person cap illustrates [REG-10].

### Are privacy and advanced intelligence fundamentally incompatible?

**Deflationary case.** Largely compatible at the level of architecture. An inferring model guiding an anonymising model beat commercial anonymisers on both privacy and utility [AGT-05]. Differentially private training costs about five years of utility lag [PET-22]. Confidential computing costs single-digit to low-double-digit percentages [PET-06; PET-36].

**Escalatory case.** Technical compatibility does not settle the question. When one person's data predicts others', no individual choice can protect them, and incidental inference by agents involves no deliberate act that law can easily reach [AGT-14].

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
| Unprompted re-identification omitted [AGT-14] | Escalatory | Accepted, qualified | Added throughout; agent-level suppression default recommended |
| Open weights framed as the individual's hedge | Escalatory | Partly accepted | Dual-use framing; open-weight driver re-read |
| Inertia, prior and two drivers decide the headline | Escalatory | Partly accepted | Residual-weighted 25/50/25 prior; 2040 ordering declared not robust |
| Section 702 lapse counted as a constraint | Escalatory | Accepted | Lapse removed as counter-signal; democratic governments +2 |
| Error treated as the main brake on linkage | Escalatory | Accepted | Error described as harm multiplier and limit on intelligence value |
| Four-pixel limit overstated; wearables missing | Escalatory | Accepted | Limit softened; wearable-capture row added |
| Rubric under-scores censored threats | Escalatory | Partly accepted | Mechanism-only scores and censoring flags added |

*Source: adjudication of the adversarial review (major challenges only). Moderate challenges also led to changes. Among them: the 3–5x annual cost decline replaced 13x as the planning rate [ECO-04; ECO-03]; the investigator-cost preprint was flagged as single and small-n [AGT-16]; DROP's effectiveness was labelled self-reported [COR-21]; and a crude population-weighted scenario series was added.*

In the scenario model, the 2040 central values moved from 22.4 / 39.4 / 38.2 to 18.1 / 50.5 / 31.4 (Expansion / Uneven / Dominance). The change came mainly from corrected inertia and prior parameters; the driver revisions roughly cancel. On the drivers alone, 2040 reads 17.6 / 42.5 / 39.8, under 3 points between Uneven and Dominance.

## 11.4 Max Fisher's claims, point by point

The research team could not locate the video itself. The assessments below apply to its claims as summarised in the commissioning brief and mapped onto the matching public demonstrations. "Understated" marks a threat that the video omitted or under-weighted.

| Claim | Evidence | Verdict |
|---|---|---|
| Lip-reading conversations at a distance | 8.2% of words recovered unaided in a blind test [MMA-05]; about one-third in another [MMA-07]; 71.7% only by orchestrating four specialist models on close footage [MMA-06]; the viral demo has no ground truth (unverified) [MMA-04] | **Exaggerated** |
| Handwriting reconstructed from hand motion | Reproduced by The Verge at high reasoning effort on short sentences [MMA-08]; peer-reviewed precedent [MMA-42] | **Supported** (narrow) |
| Phone passcodes inferred from finger motion | 4 of 5 PINs in top-10 lists with no published protocol [MMA-09]; random guesses in The Verge's test [MMA-08]; if genuine, beats a common-PIN baseline of about 0.2% [MMA-41]; a peer-reviewed covered-hand model got 30% of ATM PINs in three tries [MMA-15] | **Exaggerated** (the underlying risk is real) |
| Shredded documents reassembled | Single demo, no comparison with originals (unverified) [MMA-12]; a 2011 DARPA challenge was solved without modern AI [MMA-13] | **Unverified** |
| Cameras plus face ID yield name, email, location, passwords and conversations at scale | Each link shown only in isolation; no chained or population-scale measurement; face ID degrades on surveillance imagery [MMA-26]; "passwords" and "conversations" rest on the two exaggerated claims above | **Exaggerated** (speculative composite) |
| Public models lag internal ones | 37.0 km vs 47.2 km median geolocation error in the one measured case [MMA-30] | **Partly supported** (true but small) |
| Capability is accelerating | Fixed-capability cost falls 3–5x a year for mature capability [ECO-04]; agent horizons double about every 3.61 months [AGT-25]; but frontier per-task costs are rising [ECO-08] | **Partly supported** |
| Remedies: 2FA, authenticator apps, hardware keys, unique passwords | Sound for *revocable* secrets, which can be rotated. Useless against *irrevocable* identifiers (face, voice, gait, writing style, history) and against linkage, profiling and procurement. Codes on the same phone fail when a shoulder-surfed passcode precedes theft of the phone; keys or passkeys held apart from the phone, plus screen shielding, close that gap (outside ledger: widely reported 2023 thefts). Omitted remedies: broker deletion [COR-14], encrypted backups [PET-42], location minimisation [COR-25], separating pseudonymous from real-name writing [AGT-07], collective litigation [REG-08] | **Partly supported** |
| Three companies control the technology | True for cloud infrastructure: 63% of spending [HIS-35]. False for models, given the open-weight shift [ECO-13]; surveillance is run largely by vendors and state buyers [GOV-19; GOV-16; GOV-38] | **Partly supported** (too narrow) |
| Congress could force limits on them | Congress could not settle Section 702 [GOV-04] and has passed no federal privacy law [FOR-33]; rules aimed at hosted labs miss open weights [REG-39]; licensing tends to consolidate | **Exaggerated** (wrong lever) |
| Claude refused the same tasks | The report is disputed and unverified [MMA-10]. Anthropic's December 2026 policy explicitly bars de-anonymisation and tracking via biometrics or movement [GAP-55], and its usage policy restricts surveillance and tracking of individuals [GAP-50]; a policy is not evidence of behaviour in a test | **Unverified** |
| *Omitted:* text deanonymisation and agentic profiling | 55–68% recall at 90% precision for USD 1–4 per profile [AGT-07; AGT-10]; investigator parity at about USD 16 per case [AGT-16]; USD 100 dossiers [AGT-17]; unprompted re-identification [AGT-14] | **Understated**: the most mature threats |
| *Omitted:* state procurement and retained archives | Palantir ImmigrationOS at about USD 60m [GOV-19]; field face photos kept 15 years [GOV-23]; Clearview's claimed 50bn-image store (unaudited) [HIS-27] | **Understated** |

<div class="callout warn"><strong>Evidence caution.</strong> This report was produced with an AI model developed by Anthropic. The refusal anecdote concerns an Anthropic model and is unverifiable; it carries no weight in any conclusion. Anthropic is itself now a biometric collector, through ID and selfie verification for some consumer users [GAP-57].</div>

In sum, the video gets the direction right and most of the specifics wrong. It over-claims the spectacular visual side channels and under-claims the mature threats: cheap linkage of text, agentic profiling, and state purchase of data and analytics. Its remedies protect accounts, not people.

## 11.5 Other perspectives

Both reviewers argued that outside expert positions were under-represented. The positions below are paraphrased from the reviews. They are **outside the claim ledger** and were not verified in this project; they indicate the range of informed opinion.

**Privacy scholars.** Helen Nissenbaum's contextual integrity treats privacy as appropriate *flows*, not secrecy. The escalatory side used it to treat inference from "public" data as a norm violation; the deflationary side, to argue that "hard to access" was never the core of privacy. Daniel Solove is cited for the view that most AI privacy problems amplify existing ones, with aggregation and inference at the centre of harm. Shoshana Zuboff stresses behavioural modification, which a monetary measure misses; Cory Doctorow and Tim Hwang argue that behavioural prediction is overstated and concentration is the real harm. Bruce Schneier's point that spying was limited by human labour is in the ledger [ECO-31].

**Economists.** Acquisti, Taylor and Wagman find the welfare effects of privacy theoretically ambiguous, and Goldfarb and Tucker found that EU privacy rules reduced advertising effectiveness. Acemoglu and co-authors, and Bergemann, Bonatti and Gan, show that when one person's data predicts others', data is under-priced and over-shared. Brynjolfsson, Collis and Eggers estimated large consumer surplus from free digital goods; because that surplus is absent from the ledger, the net "capture gap" remains undetermined.

**AI researchers and executives.** Narayanan and Kapoor distinguish perception tasks, which work, from predicting individuals' social outcomes, which largely does not. Carlini and co-authors' training-data extraction work supports a retroactive channel through model weights. Google's threat team found state actors gained speed and volume but no novel capabilities [AGT-32]. Among executives, Mark Zuckerberg makes the democratisation case for open weights, Dario Amodei warns of authoritarian entrenchment, Sam Altman has acknowledged that chats lack legal privilege, and Larry Ellison has described AI-monitored recording as encouraging good behaviour, presenting chilling as a feature.

Sceptics and alarmists alike accept that AI decentralises intelligence while concentrating the returns to data. They disagree about how well inference works on individuals, an empirical question that the open-world deanonymisation benchmark recommended in the final assessment would help settle.
