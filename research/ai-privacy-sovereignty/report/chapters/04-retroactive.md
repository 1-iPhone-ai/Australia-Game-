# 4. Retroactive Privacy Vulnerability

Chapter 3 showed that the cost of interpreting collected information has collapsed. This chapter asks what that collapse does to information that already exists: old photographs, pseudonymous posts, archived messages, stored footage, location trails and public records. The people who generated these archives made their choices under an older assumption, that most of what they left behind would never be read closely by anyone. The chapter scores each data type, sets out the hard limits on reconstruction, asks whether better models raise the value of existing datasets, and considers what individuals can still protect.

## 4.1 Why exposure can be retroactive

US privacy doctrine long priced privacy implicitly at the cost of *compiling* and *observing* data. In *DOJ v. Reporters Committee* (1989) the Supreme Court recognised a privacy interest in the "practical obscurity" of compiled rap sheets whose components were individually public [HIS-14]. *Jones* and *Carpenter* concerned long-term aggregation of location points: 28 days of GPS tracking, and 12,898 cell-site points over 127 days [HIS-12; HIS-13]. Interpretation was expensive, so the cases never had to price it. Bankston and Soltani's 2014 cost model of location surveillance counted acquisition, not review [ECO-26].

Review is now close to free. Transcribing an hour of speech by commercial API costs roughly USD 0.18–1.44, against about USD 97–129 for a human, a ratio of roughly 70x to 700x [ECO-44]. Profiling a person from 1,000 social posts costs about USD 0.006–0.08 in raw inference [ECO-46]. The analytical consequence is that data lawfully held under the old cost structure is now open to inference that doctrine does not regulate. This is an inference that the fact-checkers could not confirm against a source [HIS-44, unverifiable].

The exposure is *retroactive* because no new collection event is needed: an archive gathered under weaker interpretive capability can simply be re-read by a better model [HIS-45, unverifiable]. Cryptographers defend against "harvest now, decrypt later", as Apple's post-quantum iMessage protocol does [PET-14]. There is no cryptographic counterpart for "publish now, infer later". What AI destroys here is less privacy itself than the assumption that information is private because it is hard to interpret.

## 4.2 How the scores are built

Each data type is scored from 0 to 5 on four fields: **exposure** (how much third parties can reach), **AI extractability** (how much new information AI can derive at acceptable cost), **reconstruction reliability** (from "indistinguishable from confabulation" at 0 to "observed and checkable" at 5) and **individual control** (what one person can now do about existing exposure).

The 2030 extractability forecast follows one rule, which the adversarial review found had been applied unevenly and which is now applied consistently. A data type gains a point by 2030 only where its *binding limit* is cost, scale or agent autonomy, because those limits are relaxing. Fixed-capability inference prices fall about 3–5x a year for mature capability, with roughly 13x as an upper bound [ECO-04; ECO-08; FOR-39], and METR estimates that agent time horizons double about every 3.6 months [AGT-25]. A data type gains nothing where the binding limit is information content, base rates or access, because better models do not relax those. The scores are analyst judgements anchored to cited evidence, and the 2030 column is a forecast with a stated mechanism, not a probability.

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

**Historical photos and videos.** Clearview AI claims its scraped face database grew from 10 billion images in October 2021 to 50 billion by June 2024, unaudited company figures [HIS-27]. That is a factor of 5 in about 2.67 years, roughly 1.8x a year (5^(1/2.67)^ ≈ 1.83). The vendor described "more than 60 billion" images in a 2026 federal contract [GOV-17]. On good-quality portraits, identification is mature *observation plus matching*: the best algorithms in NIST's 2019 tests approached a 0.1% miss rate in galleries of 12 million [MMA-25]. Error rises substantially on webcam and in-the-wild images [MMA-26], and false-positive rates vary by factors of 10 to over 100 across demographic groups [MMA-27]. Placing a photo geographically is weaker *inference*: a restricted Anthropic model had a 37.0 km median error, with 23.7% of photos within 1 km [MMA-30]. Handwriting reconstructed from pen motion, reproduced by The Verge, makes archival footage of people writing newly legible [MMA-08; MMA-42]. Individual control is minimal. Other people's photos are beyond reach, and image "cloaks" that worked on release [PET-28] were later defeated, because the user commits to a perturbation once while the attacker can retrain indefinitely [PET-29]. That asymmetry is the retroactive problem in its purest form.

**Published social posts.** Text is the most extractable medium. Language models inferred personal attributes from real Reddit profiles with up to 85% top-1 accuracy, on a set curated so that the attribute was inferable [AGT-01], and state-of-the-art anonymisation did not prevent it [AGT-03]. An agentic pipeline linked pseudonymous accounts to real identities at 55–68% recall and 90% precision, depending on paper version, against near 0% for the best non-LLM method, at about USD 1–4 per profile [AGT-07; AGT-10]. Those pools were closed-world: every target had a true match [AGT-39]. Posts written for a pseudonymous audience in 2012 can now be linked to a name. Users can delete their own posts, but not copies already scraped, and the EU's scraping ban covers facial images, not text [REG-14].

**Archived communications.** Content sits in someone's custody, so exposure is lower. WhatsApp's default end-to-end encryption covers more than 3 billion monthly users by the company's count [PET-13]. But iCloud message backups remain readable by Apple unless Advanced Data Protection is on [PET-14], and Apple withdrew that protection in the UK in 2025 after a government notice [PET-42]. US Section 702 collection continued after the statute lapsed in June 2026 [HIS-02; GOV-03]. Once content is accessed, analysis is near-free and mostly *observation*: the best speech recognisers average about 5.3–5.6% word error [MMA-38]. The residual risk is fabrication; about 1% of Whisper API transcripts contained whole hallucinated phrases [MMA-39]. The binding limit is access, not analysis.

**CCTV recordings.** About 770 million surveillance cameras were installed worldwide in 2019 [HIS-21], but retention is short and footage dispersed. Extractability from legacy footage is probably capped by resolution, since automatic lip-reading was found highly unlikely to work below about four pixels of lip separation [MMA-23]. The best visual-only lip-reading error on the LRS3 benchmark is 12.8% [MMA-18], and error roughly doubles on fresh in-the-wild data [MMA-20]. In a blind test, GPT-6.3 Astra unaided got 8.2% of words right [MMA-05]. Cheaper analysis, about USD 6 an hour for stored-video face analysis at list price [ECO-42], raises *throughput*, not *information*, so the 2030 score stays at 3. Documented wrongful arrests linked to face recognition keep reliability at 2 [GOV-31].

**Historical location data.** Location identified people long before modern AI: four spatio-temporal points uniquely characterise 95% of 1.5 million mobility traces [HIS-18]. An ICCL estimate from 2022 put the average US person's exposure of activity and location via real-time bidding at about 747 times a day [COR-25], and US intelligence agencies buy location data without knowing how much they hold [HIS-10; GOV-07]. AI adds inferred routines and purposes, which are weaker than the observed coordinates [COR-41]. California's Delete Request and Opt-out Platform (DROP) is the one *operating* retroactive remedy at scale. The agency reports that 99% of early users had deletions from at least one broker, a self-reported and unaudited figure [COR-21]. Unverified contrary reporting suggests only about 25% of brokers had reported processing requests by August 2026 [COR-23, unverifiable]. Sign-ups reached about 1.4–1.5% of Californians [FOR-16].

**Public records.** Practical obscurity was a doctrine about exactly this category [HIS-14]. Agent-written dossiers on about 140 volunteers cost about USD 100 each and were rated 8.2 out of 10 for accuracy by the subjects themselves, in a preprint whose sample skewed young and academic [AGT-17]. In a single small preprint, an agent using only public web sources matched three professional investigators at about USD 16 per case against USD 284 [AGT-16]. The records are observed, but *linking* them to one person is probabilistic, and errors fall disproportionately on people with sparse or atypical footprints [AGT-39].

**Two new archives.** *Close-range wearable capture* changes the capture base rather than the model. More than 7 million Meta AI glasses were sold in 2025 [FOR-34]; an IDC projection of about 27 million a year by 2030 could not be verified [FOR-44, unverifiable]. A face-to-name-and-address chain has been demonstrated on such glasses, without accuracy metrics [AGT-18]. *AI conversations and agent memory* are the newest intimate archive. ChatGPT memory has referenced all past chats since April 2025 [AGT-41]. Because chat content is self-disclosed text, extraction is observation and already near-free.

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

<div class="callout warn"><strong>Evidence caution.</strong> The four-pixel lip-reading threshold [MMA-23] comes from a small 2014 study of an older model class. The ledger's verifier calls its use as a hard physical constraint on modern models an extrapolation, and the adversarial review withdrew the description of it as a "physics cap". It is best read as a likely limit for legacy low-resolution archives. It does not bind close-range capture such as camera glasses.</div>

Professional human lip-readers score 86–93% word error on unconstrained speech [MMA-21]. Machines do better partly by leaning on language priors [MMA-22], which is exactly the mechanism that produces fluent output where the signal is absent. Shredded paper differs: a cross-cut shred keeps the ink, so reassembly is observation, though laborious [MMA-13]. A distant mouth does not retain the words.

**Confabulation.** Outputs that cannot be checked against ground truth cannot be told apart from confabulation [MMA-40]. The viral claim that Astra reconstructed a courtside couple's conversation from muted clips is of this kind, and remains unverified [MMA-04, unverifiable]. OpenAI's o3 hallucinated on 33% of PersonQA questions about people [AGT-33], and Anthropic reported that Claude, misused in an espionage campaign, occasionally fabricated data [AGT-30]. In retroactive analysis a fluent false reconstruction is worse than none, because its subject cannot rebut a conversation that never happened.

**Base rates and false positives at scale.** Screening 10 million accounts for a trait with 1% prevalence, using a classifier with 95% sensitivity and a 1% false-positive rate, yields 10,000,000 × 0.01 × 0.95 = 95,000 true flags and 10,000,000 × 0.99 × 0.01 = 99,000 false ones, a positive predictive value of 95,000 / 194,000 ≈ 49%. At 0.1% prevalence it falls to about 8.7% [AGT-38]. A 100-step investigation chain at 99% reliability per step is fully correct only 0.99^100^ ≈ 37% of the time [AGT-37].

The adversarial review applied the same logic to deanonymisation. Run over 1,000,000 profiles in a closed world at 55% recall and 90% precision, the published pipeline would correctly name 550,000 people out of 550,000 / 0.9 ≈ 611,000 identifications, wrongly naming about 61,000. At 68% recall it would wrongly name 680,000 / 0.9 − 680,000 ≈ 76,000. The run would cost about USD 1–4 million [ECO-30; AGT-07; AGT-10]. Open-world error would be higher [AGT-39]. The review drew two lessons, both adopted here. Base rates limit *actionable* inference: a flag that is wrong nine times in ten has little intelligence value. But error restrains surveillance only where the operator bears the cost of acting on a false result. Elsewhere it shifts harm onto the people wrongly flagged, and in authoritarian deployments unreliability redistributes harm rather than reducing it [AGT-39].

## 4.5 Does better AI raise the value of existing datasets?

Yes. An archive's value is the information latent in it times the falling cost of extracting it. On the planning range of 3–5x a year, the compute cost of analysing a given corpus falls a further 3^4^ = 81 to 5^4^ = 625 times between 2026 and 2030 (forecast); the 13x upper bound would give 13^4^ ≈ 28,600 [FOR-39], a rate the adversarial review declined to use for planning. Because compute is already a small share of programme cost, these factors overstate the change in what institutions actually do (Chapters 3 and 5).

The obvious counterpoint is retention: if most data is discarded, there is little to re-read. IDC found that under 2% of the data created in 2020 was retained into 2021 [HIS-29]. The adversarial review ruled this the wrong denominator, because it describes a global datasphere dominated by streamed and replicated content. Person-linked archives are curated and growing. Clearview's claimed store grew five-fold in under three years [HIS-27]; ICE retains field face photographs for 15 years [GOV-23]; the intelligence community buys commercial data without knowing how much it holds [HIS-10]. Rising hard-drive prices, up by as much as 46% since late 2025 on one vendor's estimate [FOR-23], raise the cost of keeping everything, not of keeping person-linked records.

Three further points follow. The increment accrues to whoever holds both archive and model: a photo posted in 2016 is worth more to a face-search vendor in 2026, and the vendor, not the subject, captures the gain [HIS-27; GOV-16]. Information limits cap the increment, probably near zero for legacy CCTV. And model weights are themselves an archive: memorised training data can be extracted later, and an open-weight release makes that exposure irrevocable. This last channel rests on research outside the ledger and is unmeasured here.

## 4.6 Can individuals protect their future privacy?

Partly. The useful distinction is between revocable secrets and irrevocable identifiers.

**Revocable secrets can be rotated.** Laboratory attacks do infer credentials from observation: a peer-reviewed model guessed 30% of 5-digit ATM PINs within three attempts from video of a covering hand [MMA-15], and thermal imaging recovered 86% of passwords 20 seconds after entry [MMA-16]. But a compromised password or PIN can be changed. Hardware keys or passkeys held apart from the phone, unique passwords and shielding the screen in public neutralise inferred credentials.

**Irrevocable identifiers cannot.** Faces, gait, voice, handwriting and life history are examples. Once a historical photograph links a face to a name, future anonymity in camera-covered space is lost, and no individual action restores it (inference).

Individuals keep meaningful control over *new, sensitive* facts. They can use end-to-end encryption with encrypted backups where available [PET-13; PET-42], prefer on-device processing, withhold location permissions, use broker deletion where the law provides it [COR-14; COR-21], keep pseudonymous writing separate in style and topic from real-name accounts, since that is what agents link [AGT-07], and limit what they tell hosted assistants with memory [AGT-41]. Minimisation is the only defence against future inference capability: data never collected cannot be re-analysed later (inference).

None of this reaches inference from data already public, which privacy-enhancing technologies do not cover [PET-35]. Nor does it stop unrequested identification. On one benchmark an agent, a Claude 4.5-family model whose exact variant is unspecified, identified the correct person in 16 of 20 cases where nobody had asked it to (95% interval roughly 56–94%) [AGT-14].

<div class="callout"><strong>Key finding.</strong> AI raises the value of existing archives without adding any signal to them. Retroactive exposure is greatest for published text, good-quality images, public records and AI chat histories, and smallest where the capture never held the information, as with legacy low-resolution CCTV. Base rates and confabulation limit what can be trusted, but at scale they shift error onto people rather than stopping surveillance: a closed-world run over a million profiles would wrongly name about 61,000–76,000 people. Individuals can shrink their future exposure. They cannot shrink their historical exposure without rules that bind archive holders, such as deletion mandates, scraping bans and use restrictions.</div>
