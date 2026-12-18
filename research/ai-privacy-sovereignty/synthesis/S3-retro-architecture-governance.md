# S3: Retroactive Vulnerability, Privacy-Preserving Architectures and Governance

*Synthesis for brief sections 5, 9 and 10. Compiled 18 December 2026. The machine-readable scores are in `S3-retro-architecture-governance.json`.*

## Reading guide and evidence conventions

This document synthesises the project's evidence base. It is not new research. Every empirical statement carries a ledger claim ID, and the current (corrected) claim text is used throughout. Claims marked **verified** or **corrected** are cited bare. All PET-* and FOR-* claims have status **remediated**, meaning they were confirmed from search snippets in a second pass. Two weaker statuses are tagged inline:

- **unv**: the claim was checked but could not be confirmed.
- **nc**: the claim was never checked. All GAP-* claims (Australia, US state AI law, Clearview enforcement) are nc.

No refuted claim is used.

Every statement is also typed by evidence kind:

- **fact**: a confirmed event or measurement
- **demo**: an unreplicated or small-sample result
- **estimate**: a modelled or vendor figure
- **inference**: analyst reasoning
- **forecast**: a projection

One distinction runs through all three parts. AI can **observe** what is physically present in its input: pixels, waveforms, text, coordinates. Anything beyond that it can only **infer**, probabilistically, from priors. Observation is bounded by the information captured. Inference is bounded by base rates and by the model's tendency to confabulate.

---

## Summary judgements

1. **For old archives, AI is destroying the assumption that information is private because it is hard to interpret, more than it is destroying privacy itself.** It adds no signal to an archive; it lowers the cost of reading, and inferring from, what was latent there. "Practical obscurity" [HIS-14] fails retroactively for material published or retained under the old assumption (inference; HIS-44 unv, HIS-45 unv).
2. **Retroactive exposure is greatest for text and good-quality images, and smallest where the capture lacks the information.** Lip-reading distant legacy CCTV is likely limited by resolution: a 2014 study found automatic lip-reading highly unlikely to work below about 4 pixels of lip separation [MMA-23]. That threshold comes from an older model class and a small dataset, so its transfer to modern multi-frame or super-resolution pipelines is uncertain; it is best read as a likely limit for legacy low-resolution archives, not a law of physics. Close-range wearable capture is not bound by it.
3. **Better models raise the value of existing datasets, and the person-linked archives that matter are deliberately retained and growing** [HIS-27; GOV-17; GOV-23]. The danger lies in what institutions chose to keep. (The global finding that under 2% of all data is retained [HIS-29] concerns a datasphere dominated by streamed and replicated content and says little about personal data.)
4. **Privacy-enhancing technologies (PETs) can make privacy technically enforceable *per channel*, for data in someone's custody.** No PET covers inference from data that is already public, or what an authorised recipient does next [PET-35]. This is the decisive limit. Retroactive exposure falls almost entirely in the gap that PETs cannot reach.
5. **Governance that attaches to *uses and deployers* is the only model-agnostic lever** [REG-39]. Examples are the AI Act's Article 5 bans, the US biometric statutes BIPA and CUBI, and deletion mandates. Its weak point is enforcement capacity: no cash has been reported collected from Clearview across seven adverse jurisdictions (GAP-47 nc).

---

## Part 1. Retroactive Privacy Vulnerability

### 1.1 The mechanism

US doctrine from 1989 to 2018 implicitly priced privacy at the cost of *compiling* and *observing* data. *DOJ v. Reporters Committee* recognised a privacy interest in the "practical obscurity" of rap sheets whose components were individually public [HIS-14]. *Jones* and *Carpenter* addressed long-term aggregation of location points (28 days of GPS; 12,898 cell-site points over 127 days) [HIS-12, HIS-13]. AI attacks the remaining cost, *interpretation*. Bankston and Soltani's 2014 cost model counted acquisition, not review [ECO-26]. Review is now nearly free: transcribing an hour of speech by API is roughly 70 to 700 times cheaper than a human [ECO-44], and profiling from 1,000 posts costs USD 0.006 to 0.08 [ECO-46]. The verifier cautions that *Carpenter*'s mosaic reasoning and some state laws already reach inferences in part (HIS-44 unv).

The change is *retroactive* because no new collection event is needed: an archive gathered under weaker interpretive capability can be re-read by a better model (inference; HIS-45 unv). This is the inference analogue of "harvest now, decrypt later", which Apple's post-quantum iMessage protocol defends against [PET-14]. There is no cryptographic counterpart for "publish now, infer later".

### 1.2 Rubric for the retroactive scores (0-5)

| Field | 0 | 1-2 | 3 | 4 | 5 |
|---|---|---|---|---|---|
| **exposure_scale** (volume reachable by third parties) | not retained or reachable | small, siloed, short-lived | large but dispersed, or reachable only by legal process | population-scale, commercially purchasable or scraped | population-scale, public by design, already aggregated |
| **ai_extractability** (new information AI can derive at acceptable cost) | none | narrow lab capability | demonstrated, bounded settings | automated, cheap, measured on real data | automated, near-free, high accuracy at population scale |
| **reconstruction_reliability** (how far outputs can be trusted) | indistinguishable from confabulation | mostly unreliable | mixed: reliable on good inputs, poor in the wild | mostly observed content, small error | observed and checkable |
| **individual_control** (what one person can now do about existing exposure) | nothing | token remedies | effective for some channels or jurisdictions | broadly effective | full |

**How the 2030 forecast is made** *(rule applied consistently after review)*. The 2030 extractability score equals the 2026 score plus 1 only where the row's *binding limit* is cost, scale or agent autonomy. There is evidence those limits will relax:

- Fixed-capability inference prices fall 3 to 5 times a year for mature capability (planning range), with 13 times as an upper bound [ECO-04; ECO-08; FOR-39].
- Agent time horizons double about every 3.6 months [AGT-25]. On a log scale that is roughly 10x a year (2^(12/3.61) ≈ 10), which a bounded 0–5 scale cannot represent; the ordinal score records whether a binding limit relaxes, not the size of the capability gain.

The score gets +0 where the binding limit is *information content* (pixels, missing data), *base rates*, or *access* (custody, retention, legal process), because model improvement does not relax those. This is a forecast with a stated mechanism, not a probability.

### 1.3 Scores by data type

| Data type | Exposure | AI extract. 2026 | AI extract. 2030 | Reliability | Individual control | Binding limit |
|---|---|---|---|---|---|---|
| Historical photos and videos | 5 | 4 | 4 *(was 5)* | 3 | 1 | Image quality; irrevocable biometrics |
| Published social posts | 5 | 4 | 4 *(was 5)* | 3 | 2 | Base rates in open-world matching |
| Archived communications | 3 | 4 | 4 *(was 5)* | 4 | 2 | Access (custody), not analysis |
| CCTV recordings (legacy) | 3 | 3 | 3 | 2 | 0 | Pixels, angle, retention period |
| Historical location data | 4 | 4 | 4 *(was 5)* | 4 | 2 | Already identifying before AI |
| Public records | 4 | 4 | 5 | 3 | 1 | Entity-resolution effort (agent autonomy) |
| *Close-range wearable capture (new row)* | 2 | 3 | 4 | 3 | 0 | Device policy and access, not pixels |
| *AI conversations and agent memory (new row)* | 3 | 5 | 5 | 4 | 2 | Custody and legal access |

*Revisions after review.* Under the stated rule, only public records, whose binding limit is the effort of resolving entities across sources, gets +1: agentic investigation relaxes exactly that limit (an agent matched investigators' final score at lower cost in one small preprint [AGT-16]). Photos (image quality), posts (base rates), archived communications (custody) and location (already identifying) stay at 4, and CCTV at 3. Two rows were added. Wearable capture shifts the *capture base* rather than the model: more than 7 million Meta AI glasses were sold in 2025 [FOR-34], IDC projects about 27 million units a year by 2030 [FOR-44, rated unverifiable in the remediation audit], a face-to-name-and-address chain has been demonstrated on them [AGT-18], and native face recognition has been considered [AGT-19]. Its 2030 increase reflects that closer capture removes the pixel limit, not a cost decline. AI conversations and agent memory are the newest intimate archive: ChatGPT memory draws on all past chats [AGT-41], browser agents send page state to off-device models [AGT-40, unverifiable], and provider-held content can be compelled [PET-42]. Outside the ledger, a 2025 order in *New York Times v. OpenAI* required preservation of ChatGPT logs, including deleted chats. Content is self-disclosed text, so extraction is observation and already near-free (5).

**Historical photos and videos.** Clearview claims its scraped face database grew from 10 billion images (October 2021) to 50 billion (June 2024), unaudited [HIS-27]: a factor of 5 over about 2.67 years, or about 1.83 times a year (5^(1/2.67) ≈ e^(1.609/2.67) ≈ 1.83). The vendor cited "more than 60 billion" in a 2026 CBP contract [GOV-17]. On good-quality portraits, identification is mature *observation-plus-matching*: best NIST 1:N miss rates approach 0.1% in 12-million galleries [MMA-25], though errors rise substantially on webcam and in-the-wild imagery [MMA-26] and false positives vary 10 to over 100 times across demographic groups [MMA-27]. Geolocation is weaker *inference*: a 37 km median error with 23.7% within 1 km (lab self-report) [MMA-30]; 60% of 50 hand-picked home photos at street level (demo) [AGT-15]. Handwriting from pen motion, reproduced by The Verge [MMA-08, MMA-42], makes archival footage of people writing newly legible. Control is minimal: others' photos are beyond reach, and cloaks that worked on release [PET-28] are defeated by later models because the user commits once while the attacker retrains indefinitely [PET-29]. That asymmetry is the retroactive problem in its purest form.

**Published social posts.** Text is the most extractable medium. LLMs inferred attributes from real Reddit profiles at up to 85% top-1 accuracy, on a curated set where the attribute was inferable, and anonymisation did not prevent it [AGT-01, AGT-03]. Agentic deanonymisation linked pseudonyms to real identities at 55-68% recall and 90% precision in closed-world pools, against near 0% for non-LLM methods, at USD 1-4 per profile [AGT-07, AGT-10; AGT-39]. Posts written for a pseudonymous audience in 2012 are now re-identifiable. Users can delete their own posts (control 2), not scrapes already taken; the AI Act's scraping ban covers faces, not text [REG-14].

**Archived communications.** Content sits in custody, so exposure is lower. Default E2EE covers WhatsApp's 3 billion-plus users [PET-13], but iCloud message backups are provider-readable without Advanced Data Protection, which the UK lost in 2025 [PET-14, PET-42]. Section 702 collection continues despite the statutory lapse [HIS-02, GOV-03], and targets reportedly rose 3.9-fold (HIS-09 unv; FOR-19 rated unverifiable in the remediation audit). Once accessed, analysis is near-free and mostly *observation* (ASR word error about 5.3%) [MMA-38]; the residual risk is hallucination in about 1% of Whisper transcripts [MMA-39].

**CCTV recordings.** About 770 million cameras existed in 2019 [HIS-21], but retention is short and footage dispersed (exposure 3). Extractability from legacy footage is likely capped by resolution: a 2014 study of an older model class found lip-reading highly unlikely to work below about 4 pixels of lip separation [MMA-23], a threshold whose transfer to modern pipelines is uncertain; the best benchmark error rate of 12.8% [MMA-18] roughly doubles on fresh in-the-wild data [MMA-20]; Astra unaided got 8.2% of words right in a blind test [MMA-05]. Cheaper analysis (about USD 6 an hour for stored-video face analysis [ECO-42]) raises *throughput*, not *information*, so the 2030 score for legacy CCTV stays at 3. The forward capture base is different and is scored in the wearables row. Documented wrongful arrests keep reliability at 2 [GOV-31].

**Historical location data.** Location identified people before AI: four points single out 95% of 1.5 million traces [HIS-18]. At least 75 companies received precise app location data in 2018 [HIS-17], real-time bidding exposes a US person about 747 times a day [COR-25], and intelligence agencies buy such data without knowing how much they hold [HIS-10, GOV-07]. AI adds inferred routines and purposes, which are weaker than observed coordinates [COR-41]. California's DROP is the one *operating* retroactive remedy at scale: the agency reports that 99% of early users had deletions from at least one broker [COR-21], but this is self-reported and unaudited, contrary reporting suggests only about 25% of brokers had reported processing requests by August 2026 [COR-23, unv], a December 2026 investigation found dozens of brokers missing deadlines (COR-21 verifier note), and under 1.5% of Californians had enrolled by December 2026 [FOR-16].

**Public records.** Practical obscurity was a doctrine about exactly this category [HIS-14]. Agent dossiers on about 140 volunteers cost about USD 100 each and averaged 8.2/10 accuracy as rated by the subjects, a sample skewed young and academic (preprint) [AGT-17]. Records are observed, but *linking* them is probabilistic, with errors falling on people with sparse or atypical footprints [AGT-39].

### 1.4 The hard limits of reconstruction

Three limits apply to every retroactive extraction. Improving models does not remove the first and third, and narrows the second only where ground truth exists.

**Information-theoretic limits.** A model cannot recover signal the sensor never captured. A 2014 study found automatic lip-reading "highly unlikely" to work below about 4 pixels of lip separation [MMA-23]; the verifier cautions that treating this as a hard constraint for modern models is an extrapolation, so it is an empirical threshold from older models rather than a physical law. Professional human lip-readers score 86-93% word error on unconstrained speech [MMA-21]; machines do better by leaning on language priors [MMA-22], which is exactly the mechanism that produces fluent output where the signal is absent. Shredding differs: a cross-cut shred retains the ink, so reassembly is observation, though still laborious (the DARPA 2011 challenge took about 600 person-hours [MMA-13]; the December 2026 Astra demo published no comparison with originals, MMA-12 unv). A distant mouth does not retain the words.

**Confabulation.** Outputs that cannot be checked against ground truth cannot be told apart from confabulation [MMA-40]; the viral "Pacers couple" lip-reading claim is of this kind (MMA-04 unv). OpenAI's o3 hallucinated on 33% of PersonQA questions about people [AGT-33], and Anthropic reported that Claude, misused in an espionage campaign, "occasionally fabricated data" [AGT-30]. In retroactive analysis a fluent false reconstruction is *worse* than none: the subject cannot rebut a conversation that never happened.

**Base rates and compounding.** Screening 10 million accounts for a trait with 1% prevalence, using a classifier with 95% sensitivity and a 1% false-positive rate, gives:

- 10,000,000 × 0.01 × 0.95 = 95,000 true flags;
- 10,000,000 × 0.99 × 0.01 = 99,000 false flags;
- a positive predictive value of 95,000 / 194,000 ≈ 49%.

At 0.1% prevalence it falls to about 8.7% [AGT-38]. An investigation chain of 100 steps, each 99% reliable, is fully correct only 0.99^100 ≈ 37% of the time [AGT-37]. Published deanonymisation precision is measured on pools where every target has a true match, so open-world precision will be lower [AGT-39].

The PIN case shows how the arithmetic cuts both ways *(baseline corrected after review)*. Real PIN choice is skewed: the 10 most common 4-digit PINs cover roughly 15–20% of real PINs [MMA-41], so a top-10 guess list succeeds 15–20% of the time per clip with no inference at all. The chance of 4 or more successes in 5 clips is Σ C(5,k) p^k (1 − p)^(5−k) for k = 4, 5: at p = 0.15, 5 × 0.15⁴ × 0.85 + 0.15⁵ = 0.00215 + 0.00008 ≈ 0.22%; at p = 0.20, 5 × 0.20⁴ × 0.80 + 0.20⁵ = 0.0064 + 0.0003 ≈ 0.67%. If genuine, 4 of 5 is therefore still far above the common-PIN baseline. But n = 5, there was no protocol, and The Verge's test produced essentially random guesses [MMA-08, MMA-09]. In authoritarian deployments, unreliability *redistributes* harm rather than reducing it [AGT-39].

### 1.5 Does improving AI raise the value of existing datasets?

Yes. The mechanism is multiplicative: the value of an archive is the information latent in it times the falling cost of extracting it. On the planning range of 3 to 5 times a year for mature capability [ECO-04; ECO-08], the compute cost of analysing a given corpus falls a further 3^4 = 81 to 5^4 = 625 times between 2026 and 2030 (forecast) [FOR-39]; 13^4 ≈ 28,600 is an upper bound that its own authors call implausible to sustain. Their conclusion is that physical, legal and data-access constraints, not compute, become the binding costs. Because compute is already a small share of programme cost, these factors overstate the change in what institutions actually do (S1 §4.1).

Three observations temper the "everything is now exposed" reading, and a fourth extends it:

1. **What matters is what institutions choose to keep, and person-linked archives are kept deliberately** *(revised after review)*. IDC's finding that under 2% of 2020's data was retained into 2021 [HIS-29] concerns a global datasphere dominated by streamed and replicated content; it is the wrong denominator for personal data. Person-linked stores are curated and growing: Clearview's claimed store went from 10bn to 50bn images in 2021–2024 [HIS-27] and is described as 60bn+ in 2026 [GOV-17]; ICE retains field face photos for 15 years [GOV-23]; the intelligence community buys commercial data without knowing how much it holds [HIS-10]. Hard-drive prices have *risen* about 46% since late 2025 [FOR-23], which raises the cost of keeping everything at full fidelity, not of keeping person-linked records.
2. **Value accrues to whoever holds both archive and model.** A photo posted in 2016 is worth more to Clearview in 2026 than in 2016, and Clearview, not the subject, captures the increment [HIS-27, GOV-16].
3. **Information limits cap the increment.** For legacy CCTV and distant video it is probably near zero.
4. **Model weights are an archive too.** Training data memorised by a model can be extracted later (outside ledger: Carlini et al., 2021), and an open-weight release makes that exposure irrevocable. No ledger claim measures this channel.

### 1.6 Can individuals protect future privacy when history is out of their control?

Partly. The useful distinction is between *revocable* and *irrevocable* identifiers.

**Revocable secrets can be rotated.** Passwords and PINs are examples. The video's remedies work here: authenticator apps, hardware keys and unique passwords neutralise inferred credentials, with one caveat added after review. Codes on the same phone fail when a shoulder-surfed passcode is followed by theft of the phone; hardware keys or passkeys held apart from the phone, and shielding the screen in public, close that gap (outside ledger: widely reported 2023 thefts; Apple's later Stolen Device Protection). Lab attacks infer credentials from video or thermal residue: 30% of covered 5-digit PINs within three attempts, and 86% of passwords from thermal images 20 seconds after entry [MMA-15, MMA-16].

**Irrevocable identifiers cannot be rotated.** Faces, gait, voice, handwriting and life history are examples. Once a historical photo links your face to your name, future anonymity in camera-covered space is lost. No individual action restores it (inference).

Individuals keep meaningful control over *new, sensitive* facts:

- default E2EE messaging, including encrypted backups where they are available [PET-13, PET-42];
- on-device processing [PET-37];
- withholding location permissions;
- broker deletion where the law provides it [COR-14, COR-21];
- keeping pseudonymous writing stylistically and topically separate from real-name accounts, since that is what agents link [AGT-07];
- limiting what is told to hosted assistants with memory, or using on-device or attested-private modes, since chat archives are retained and compellable [AGT-41; PET-42].

Minimisation is the only defence against *future* inference capability. Data never collected cannot be re-analysed by better models later (inference, 08-pets §11).

The honest answer is that individuals can shrink their *future* exposure. They cannot shrink their *historical* exposure without legal mechanisms that bind archive holders: deletion mandates, scraping bans and use restrictions.

---

## Part 2. Privacy-Preserving Intelligence

### 2.1 Rubric

- **TRL (technology readiness level, 1-9).** Taken from the canonical `pet_maturity_matrix`. Anti-facial-recognition cloaks are deliberately rated on efficacy rather than deployment.
- **Overhead.** Multiplier against plaintext computation.
- **Adoption (0-10).** Canonical ordinal: 10 means billions of users by default; 5 means pilots or limited rollout; 1 means negligible.
- **Enforceability.** One of three values:
  - **technical**: the guarantee holds even if the operator wants to break it;
  - **hybrid**: technical, but conditional on hardware trust roots, attestation or parameter choices;
  - **institutional**: the guarantee rests on a promise, a contract or the law.

### 2.2 Comparison

| Architecture | Threat actually addressed | TRL | Overhead | Adoption | Enforceability |
|---|---|---|---|---|---|
| On-device AI (3B dense to 20B sparse) [PET-01, PET-03, PET-37] | Provider and cloud access to personal context | 9 | ~1x; the cost is a capability gap | 8.5 | technical |
| Default E2EE messaging [PET-11, PET-12, PET-13, PET-15] | Provider and network reading content in transit | 9 | ~1x | 10 | technical (content only, not metadata or backups) |
| TEE private AI cloud (PCC, Private Processing, Private AI Compute) [PET-04, PET-05, PET-38, PET-39, PET-40, PET-41] | Remote operator reading prompts; retention after a session | 7-8 | ~1.07x (H100) to ~1.2x (B300) [PET-06, PET-45] | 7-8 | hybrid |
| Differential privacy, statistics and telemetry [PET-20, PET-21, PET-33] | Re-identification from released aggregates | 9 | ~1x compute; the cost is accuracy | 9 | technical given ε (often high: 19.61; 16 per day) |
| DP in LLM training [PET-22] | Memorisation and extraction of training data | 6 | ~5-10x plus ~5 years of utility lag | 3 | technical given ε |
| Federated learning with DP [PET-23] | Central collection of raw training data | 9 | ~1-10x | 9 | hybrid |
| Secure multiparty computation, narrow uses [PET-24] | Any single party seeing joint inputs | 9 | ~10-1,000x | 7 | technical (non-collusion assumption) |
| Zero-knowledge credentials [PET-25, PET-26] | Over-disclosure in identity and age checks | 8 | large relative, sub-second absolute | 5 | technical (issuer trust) |
| FHE, narrow (private lookup) [PET-19, PET-44] | Server learning the query | 9 | ~10^2-10^4x | 8.5 | technical |
| FHE, general or LLM [PET-18, PET-48] | Server learning anything | 4 | ~10^4-10^6x | 1 | technical in principle |
| Decentralised identity, EUDI wallet [PET-27, PET-46] | Central identity honeypots; over-sharing | 8 | ~1x | 6.5 | hybrid |
| Granular agent permissions (MCP OAuth) [PET-31] | Over-broad token scope | 6 | ~1x | 6 | hybrid; nothing after authorisation |
| Retention and deletion controls (stateless PCC, DROP, Recall redesign) [PET-04, PET-32, COR-14, COR-15, COR-21] | Retroactive re-analysis of retained data | 9 (mechanism) | ~1x | 6 | institutional (stateless TEEs are hybrid) |
| User-controlled storage (personal data stores) | Platform custody | 6 (judgement) | ~1x | 2 (judgement) | hybrid |
| Privacy-preserving personal agents (on-device + attested cloud + scoped tools) [PET-31, PET-32, AGT-36, AGT-40 unv] | Provider access; partial defence against agent leakage | 5 | ~1-1.2x | 3 | hybrid |
| Anti-face-recognition cloaks [PET-28, PET-29, PET-30] | Face search on published photos | 4 (efficacy) | one-off | 6 | technical but defeated by later models |

The project's evidence base has no ledger claims on personal data stores. Those scores are low-confidence judgements.

### 2.3 Custody versus inference

The table hides one fact that dominates everything else. Every mature PET protects data **in someone's custody**: on a device, in transit, in an enclave, or in a released statistic. None protects against **inference from data already public** [PET-35]. In the preprint where an agent matched professional investigators from public sources alone [AGT-16, PET-34], E2EE, TEEs and FHE would have changed nothing. Nor would they stop *unrequested* identification: on the InferLink benchmark an agent identified the correct person in 16 of 20 cases when nobody asked it to (95% interval roughly 56–94%) [AGT-14]. Lermen et al.'s pseudonym-to-LinkedIn linking [AGT-07] and Li's re-identification of 6 of 24 anonymised interview transcripts with ordinary LLMs and web search [AGT-11] are the same story. Li's attack also bypassed safeguards by splitting the task into benign-looking steps.

This is why Part 1's retroactive exposure sits almost entirely outside the reach of PETs. Historical photos, posts and public records are already out of custody.

The second gap is **post-authorisation use**. MCP's OAuth profile binds tokens to a specific server but "does not limit what an authorized agent does with the data it receives" [PET-31]. Two further results show how wide that gap is:

- NIST CAISI found red-team attacks raised AI-agent hijacking success from 11% to 81% [AGT-36].
- One evaluation found 30 privacy vulnerabilities across 8 browser agents, 7 of which send page state to off-device models (AGT-40 unv).

A personal agent with broad read access is a new, single point of aggregation. It is protected technically from its provider, at best, but not from its own misuse or hijacking.

### 2.4 Can privacy move from institutional promises to technical guarantees?

Yes, channel by channel, and with explicit residual trust:

| Layer | Technically enforceable? | Residual trust |
|---|---|---|
| Content in transit | Yes [PET-12, PET-13] | Endpoints, backups [PET-42], metadata |
| Compute on the device | Yes [PET-37] | OS vendor, app permissions |
| Compute in the cloud, attested | Conditionally [PET-04, PET-10] | Chip vendors and physical security |
| Compute in the cloud, cryptographic | Yes in principle [PET-18] | Cost of 10^2-10^6x |
| Released statistics | Yes, given ε [PET-20] | Choice of ε |
| Attribute proofs | Yes [PET-25] | Issuer, mandate creep, slow rollout [PET-46] |
| Use by agents or recipients after authorisation | No [PET-31, PET-35] | Purely institutional |
| Inference from public data | No [PET-34, PET-35] | Purely legal or social |

Attested private clouds are the pivotal and fragile middle row. Apple PCC publishes production images to a transparency log and clients send data only to attested nodes [PET-04]; an independent 2026 measurement found behaviour consistent with statelessness [PET-39]. But the 2025 memory-interposer attacks (Battering RAM for under USD 50; WireTap; TEE.Fail for under USD 1,000, extracting attestation keys from fully updated Intel TDX and AMD SEV-SNP machines) broke the hardware this rests on [PET-07, PET-08, PET-09], and the vendors treat physical attacks as out of scope. The guarantee is conditional on datacentre physical controls, that is, on insiders [PET-10]. Apple's June 2026 PCC extension onto Google Cloud uses exactly this hardware class, and public tooling reportedly could not yet parse its attestations [PET-38]. The fair description is "verifiable but physically breakable" [PET-36]: a real improvement on a privacy policy, not a mathematical guarantee. Two cautions follow. Deploying a PET is not obtaining consent: Apple's homomorphically encrypted Enhanced Visual Search shipped on by default [PET-44]. And states can switch PETs off: a UK technical capability notice led Apple to withdraw Advanced Data Protection [PET-42, PET-43].

### 2.5 The best combination

Three tests matter: intelligence, convenience, security and control together. Taking them together, the best available stack in late 2026 is a layered one (inference):

1. **On-device by default.** Models now reach about 20B sparse parameters on device [PET-37]. This is the cheapest strong guarantee [PET-36].
2. **Attested, stateless private cloud for overflow.** Use a transparency log and publicly inspectable binaries, and route only requests that need it [PET-04, PET-38]. Accept the physical-attack residual and monitor it.
3. **E2EE for content *and* backups,** with metadata-protecting relays (OHTTP, sealed sender) where they are available [PET-14, PET-19, PET-35].
4. **Short retention as a technical default.** Statelessness should be the default, not a promise [PET-04, PET-40]. Retained data is the raw material of future retroactive exposure.
5. **Scoped, logged, revocable agent permissions,** plus purpose-binding that does not yet exist technically and must for now be supplied by law [PET-31].
6. **Zero-knowledge credentials for identity and age** instead of document upload or face scans [PET-25, PET-26].
7. **DP and federated learning for aggregate learning** across users [PET-22, PET-23].

Layers 1-3 and 6 are technically enforceable today. Layer 2 is hybrid. Layers 4 and 5 still depend on institutions. Nothing in the stack addresses inference from public data, which belongs to Part 3.

---

## Part 3. Governance Comparison

### 3.1 Rubric and mapping

Scores use the project's 0-3 rubric from the 09-regulation dossier and the canonical `jurisdiction_governance_matrix`:

- **0** = absent or permissive
- **1** = sectoral, partial or hortatory; weak enforcement
- **2** = binding and broad, but with major carve-outs or uneven enforcement
- **3** = comprehensive, risk-specific and materially enforced

The brief's dimensions map onto the matrix as follows:

- **DSR:** rights of access, correction and deletion.
- **CONSENT:** data ownership and consent. No jurisdiction treats personal data as property, so this is scored inside DSR and COM.
- **GOV:** limits on government surveillance authority.
- **COM:** limits on commercial collection and sale.
- **BIO:** biometrics.
- **AI:** AI-specific rules.
- **ENF:** accountability and enforcement.

S3 adds two new dimensions:

- **RET:** legally enforceable retention limits and deletion mechanisms, mainly on private controllers. Government holdings are scored under GOV.
- **MOD:** model-level safeguards, meaning obligations on model developers rather than deployers.

**Corrections applied per the verifier notes:**

- US federal BIO is 1, not 0. FTC biometric orders exist.
- UK DSR is 2, not 3. The verifier called 3 "generous" given the Data (Use and Access) Act 2025 liberalisation.
- China AI is 2, not 3. Score 3 requires demonstrated enforcement, and public enforcement data are thin.

Australia is new and rests on nc claims. All scores are analyst judgements, and any cell could reasonably move by ±1.

| Jurisdiction | DSR | GOV | COM | BIO | AI | ENF | RET | MOD | Core six /18 |
|---|---|---|---|---|---|---|---|---|---|
| US federal | 0 | 1 | 1 | 1 | 0 | 1 | 1 | 1 | 4 |
| US best-practice states (CA/IL/TX) | 2 | 1 | 2 | 3 | 1 | 2 | 2 | 1 | 11 |
| EU | 3 | 2 | 2 | 3 | 3 | 2 | 2 | 2 | 15 |
| China | 2 | 0 | 2 | 2 | 2 | 2 | 2 | 2 | 10 |
| UK | 2 | 1 | 2 | 2 | 1 | 1 | 2 | 1 | 9 |
| Australia (nc) | 2 | 1 | 1 | 1 | 1 | 1 | 2 | 1 | 7 |
| South Korea [BR] | 3 | 1 | 2 | 2 | 2 | 2 | — | — | 12 |
| Brazil [BR] | 2 | 1 | 2 | 2 | 1 | 1 | — | — | 9 |
| Japan [BR] | 2 | 1 | 1 | 1 | 1 | 1 | — | — | 7 |
| India [BR] | 2 | 0 | 2 | 1 | 0 | 1 | — | — | 6 |
| Canada [BR] | 2 | 1 | 1 | 1 | 0 | 1 | — | — | 6 |

"Core six" is the sum of DSR, GOV, COM, BIO, AI and ENF. It is comparable with the dossier's total out of 18. Rows tagged [BR] rest on unverified background recall in the 09-regulation dossier §5. They are shown for context only and excluded from the JSON.

### 3.2 Dimension by dimension

**Rights and consent.** GDPR is the benchmark, though the pending GDPR Omnibus would adopt a *relative* concept of personal data that could take pseudonymised data outside it for some holders [REG-23]. The US has no federal statute; 19 to 24 states have comprehensive laws depending on definition [REG-06, REG-07 unv, FOR-42], and California's DROP is the only mechanism that operationalises deletion across brokers at scale [COR-14, COR-15, COR-16]. Australia's 2024 reform added a statutory privacy tort from June 2025 and, from December 2026, a duty to disclose substantially automated decisions (GAP-01, GAP-03 nc).

**Government surveillance authority** is the weakest dimension everywhere. In the US, Section 702 lapsed as a statute on 12 June 2026 [HIS-01] while collection continues to March 2027 [HIS-02]; a six-month House extension passed 333-88 and stalled in the Senate [GOV-04]. The main growth channel is *procurement*, not statute [GOV-38]: Clearview [GOV-16, GOV-17], Palantir's roughly USD 60 million ImmigrationOS [GOV-19], and commercial-data purchases that policy formalises rather than prohibits [GOV-08]. The UK's 962 live-facial-recognition arrests rest on common-law powers [REG-33], and its capability notices reach into product design [PET-42]. The EU's biometric bans carry law-enforcement and national-security carve-outs; China's state faces no meaningful limits. Australia's TOLA notices could reach AI-assistant data stores, bounded only by an untested "systemic weakness" bar (GAP-56 nc).

**Commercial limits and retention.** The EU has imposed about EUR 7.1 billion in GDPR fines, 57% through the Irish regulator [REG-29]. The US federal level works order by order, as in the GM/OnStar location-sharing ban [COR-36], after the CFPB withdrew its data-broker rule [REG-32], leaving protection geographically uneven [COR-43]. No jurisdiction in the evidence base limits *government* retention in a way comparable to commercial rules; ICE documents 15-year photo retention [GOV-23].

**Biometrics** is where governance bites hardest. AI Act Article 5(1)(e) bans untargeted face scraping, with fines up to EUR 35 million or 7% of turnover [REG-14, REG-16]. Texas's CUBI settlement with Meta was USD 1.4 billion: about EUR 1.29 billion at July 2024 rates (1.4/1.085) or EUR 1.20 billion at early-2026 rates (1.4/1.17), roughly equal to all 2025 GDPR fines, though paid over five years [REG-08, REG-37]. Illinois capped BIPA at one violation per person, making biometric collection *priceable* [REG-10]. China's facial-recognition measures carry an R&D and training loophole [REG-27]. In Australia, tribunal review of the Bunnings decision set aside the consent breach and left only notice and governance breaches (GAP-07, GAP-11 nc).

**Model-level safeguards** are weak everywhere. Lab usage policies name legible uses (face databases, real-time public identification) and leave new inference capabilities to generic clauses (GAP-48, GAP-55 nc). Refusals may be reframed: one independent test reported that Astra refused a passcode task, then complied once told the footage was not private [GAP-54, not_checked; the remediation audit could not confirm it, and the MMA-08 verifier could not check this detail]. The remediation audit also found that Anthropic's December 2026 policy explicitly bars de-anonymisation and biometric or location tracking [GAP-55, audit-corrected], so the claim that new inference capabilities fall only under generic clauses does not hold for every lab. Decomposition defeats safeguards [REG-36], and bans come after the fact, covering only the hosted channel [REG-35]. The report that Claude refused the passcode clips is unverified (MMA-10 unv). California SB 53 and New York's RAISE Act impose transparency, not privacy, duties (GAP-23, GAP-28 nc). Hence use-based rules are the binding constraint [REG-39].

**Accountability** against offshore face search has failed financially. Clearview's EU fines total about EUR 90.5 million (20 + 20 + 20 + 30.5) and none has been paid; the UK penalty is still in litigation; the US class received equity, not cash (GAP-43 to GAP-46 nc). Fines act as an exit tax on market entry, not a deterrent (GAP-47 nc).

**Australia** shows the sharpest gap between opinion and policy: 96% want conditions on AI decisions and only 4% trust AI companies (GAP-18, GAP-19 nc), yet the December 2025 National AI Plan set aside mandatory guardrails (GAP-21 nc), while the under-16 social-media law made facial age estimation a population-scale biometric interaction (GAP-12, GAP-15 nc). Its distinctive asset is the statutory tort: a private right of action that reaches individual retroactive harms regulator-led systems ignore, with its reach against AI inference untested (GAP-02 nc).

### 3.3 Can regulation constrain unauthorised surveillance without unduly restricting beneficial AI?

The evidence supports a qualified yes, if regulation targets **acts and data flows** rather than **capabilities**. Article 5 bans specific practices, such as scraping faces or recognising emotions at work, and leaves general-purpose models untouched [REG-14, REG-15]. BIPA and CUBI price biometric collection without touching model training on non-biometric data [REG-08, REG-10]. DROP attacks the retained archive that feeds retroactive inference, not the inference engine [COR-14].

This matters because open-weight models and task decomposition make capability-level controls porous [REG-36, REG-39]. The video's premise that "three companies control it" and Congress could force limits is too narrow. OpenAI saw no evidence that the "Peer Review" surveillance tool ran on its models [REG-35]; the REG-35 verifier adds that it appeared to be built on Meta's Llama, a note-level detail rather than part of the verified claim. Congress also could not agree on its own surveillance authority [GOV-04].

The design rules most consistent with the evidence (inference):

1. Regulate *use* (identification, profiling, sale) at the deployer.
2. Impose per-person statutory damages or turnover-based fines, which create deterrence that broad rights without enforcement do not.
3. Require deletion and retention limits on archive holders, the only lever on retroactive exposure, including AI chat and agent-memory archives.
4. Constrain *government procurement* of commercial data, the main US growth channel [GOV-38].
5. *(Added after review.)* Close the incidental-inference gap. Use-based rules presume a deliberate use, but agents re-identify people during benign tasks [AGT-14]. Agent developers and deployers should, by default, suppress identity resolution that the task did not require, log it when it occurs, and not retain or disclose its results. This is a model- and agent-level duty (the MOD dimension, scored 1–2 everywhere), framed around outputs and retention rather than capability.
6. *(Added after review.)* Prefer the least-consolidating design. Use- and deployer-based rules are preferred partly because they entrench incumbents least (§3.4).

### 3.4 Regulatory capture and compliance moats

The deregulatory turn of 2025-26 lowers *risk* most for the largest data holders, while fixed compliance costs still favour incumbents [REG-38]. It has three main parts:

- the Omnibus defers the EU's Annex III high-risk obligations, including biometrics, by 16 months [REG-19];
- the US executive order EO 14365 created a Department of Justice task force to challenge state AI laws [REG-02];
- the DOJ intervened against Colorado's AI Act [REG-04]. Colorado then re-enacted a narrower disclosure regime (GAP-30 nc).

Capture is partial, not total. Article 5 survived and was reportedly extended (REG-21 unv). The Senate struck a ten-year state moratorium 99-1 (GAP-22 nc).

*Revised after review.* The moat risk is real, and the evidence that thresholds manage it is thin. The only support is SB 53's revenue threshold (GAP-23 nc; the remediation audit notes New York's RAISE Act adopted the same >USD 500m threshold [GAP-28, audit-corrected]), and the REG-38 verifier calls "favours incumbents" contestable because the Omnibus extended SME simplifications. Published evidence outside the ledger points toward concentration: studies of GDPR (Johnson, Shriver and Goldberg, 2023; Peukert et al., 2022) report fewer web-technology vendors and a larger relative share for Google, and Apple's App Tracking Transparency shows a privacy default moving power to the gatekeeper that enforces it. The scenario model's own Dominance path includes restricting open weights under security rationales; licensing a handful of frontier labs, the video's remedy, would tend toward that outcome.

The governance recommendations therefore carry an explicit **anti-consolidation criterion**: prefer rules attached to uses, deployers and archives over rules attached to model development; where model-level duties are needed (incidental identity resolution), frame them as output and retention defaults that open-weight and small developers can meet at negligible cost; and avoid licensing regimes. The opposite risk remains that capped penalties turn rights into a cost of doing business, which is the BIPA amendment's effect [REG-10].

---

## Limitations

- **The retroactive and architecture scores are analyst judgements anchored to cited evidence, not measurements.** The 2030 column is a mechanism-based forecast.
- **The Australian evidence is all unchecked (GAP, nc).** The Australian row should be re-verified before external use.
- **Several 2026 capability claims are demos with small samples or no protocol:** MMA-09 (n = 5), AGT-15 (n = 50), AGT-14 (n = 20) and AGT-16 (three investigators, seven volunteers; verified only at snippet level in re-verification).
- **The ledger documents no in-the-wild democratic harm from LLM inference.** Documented harms run through collection, sale and classical face recognition. The retroactive-exposure judgements are mechanisms and forecasts, not observed harms.
- **No ledger evidence covers personal data stores.**
- **There are no outcome evaluations of privacy law.** Effectiveness is judged from fines, settlements and bans, not from measured reductions in surveillance.
- **Whether re-analysing a legacy archive with a new model is a new "search" is untested.** No court has addressed it (01-historical, unresolved Q6).

## Competing explanations (added after review)

The deflationary reading deserves explicit weight. Much of the practical obscurity this brief describes was gone before LLMs: four location points identified 95% of 1.5 million people in 2013 [HIS-18], CNN face search improved 20-fold between 2014 and 2018 [HIS-25], and a classical linkage method re-identified 56.0% of Netflix users against 79.2% for LLM agents [AGT-13]. State actors using Gemini gained speed and volume but no novel capabilities [AGT-32]. On this reading, AI chiefly widens *who* can do retroactive analysis and lowers its cost for new entrants, while the large institutional archives were already exploitable. The escalatory reading also deserves weight: person-linked archives are curated and growing, close-range capture is scaling, and agents identify people unprompted [AGT-14]. Both readings agree on the policy implication this brief draws: the binding levers are retention, access and use, not model capability.

## Post-review revisions (R3, 18 December 2026)

Changes made after the red-team reviews (adjudication in `review/R3-adjudication.md`):

1. **Summary judgements 2 and 3.** The four-pixel lip-reading threshold [MMA-23] is described as an empirical limit from an older model class, likely to bind legacy archives; the retention judgement no longer rests on HIS-29, whose denominator is the global datasphere.
2. **2030 extractability rule** restated and applied consistently: +1 only where cost, scale or autonomy binds. Photos, posts, archived communications and location now stay at 4 (were 5); public records stays at 5. A log-scale note on capability growth added.
3. **New rows.** Close-range wearable capture (2030 increase from capture distance, not cost) and AI conversations and agent memory. A note on memorisation in model weights added to §1.5.
4. **Accuracy figures** carry their sampling conditions (curated sets, closed-world pools, portrait-quality images, subject-rated accuracy).
5. **PIN arithmetic** uses the skewed common-PIN baseline (about 0.22–0.67% chance of 4/5), replacing the uniform 0.1%-per-clip baseline.
6. **Cost rates.** 3–5x a year is the planning range; 13x is an upper bound.
7. **DROP** described as the one operating remedy, self-reported and unaudited, with contrary evidence [COR-23].
8. **Governance.** MMA-08 detail re-tagged to GAP-54 (not_checked); REG-35's Llama attribution cited as a verifier-note detail; lab-policy statement updated for GAP-55; a design rule for incidental identity resolution [AGT-14] and an anti-consolidation criterion added; §3.4 rewritten with the concentration literature (outside ledger).
9. **Competing explanations** added. `S3-retro-architecture-governance.json` updated consistently.

- **Remediation-audit status changes (13-remediation-audit.json) affecting claims cited here:** PET-37 (the ~20B-parameter on-device model figure) is now *unverifiable* and is used only as indicative; FOR-44 (IDC glasses forecast) and FOR-19 (702 target count) are *unverifiable*; GAP-54 remains unverifiable; GAP-55, GAP-57 and GAP-28 were corrected; GAP-01, GAP-03, GAP-44, GAP-45 and GAP-47 were verified.
