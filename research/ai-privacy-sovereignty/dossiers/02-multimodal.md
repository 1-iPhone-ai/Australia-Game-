# Multimodal Artificial Intelligence — Research Dossier

*Workstream 02, "AI and the Future of Privacy: The Economics of Information Sovereignty". Claim prefix: MMA. Research date: 18 December 2026.*

## Scope and method

**Scope.** This workstream covers multimodal AI capabilities relevant to privacy in 2024–2026:

- visual speech recognition (lip reading)
- reconstructing handwriting from pen motion
- inferring PINs and passwords from video and thermal imagery
- reconstructing shredded documents
- image geolocation
- face, gait and voice identification
- speech transcription cost and accuracy

It also looks specifically at the late-2026 OpenAI model and the viral demos referenced in Max Fisher's video "AI Probably Just Killed Privacy Forever".

**Searches run (32 web searches, standard and extended modes).** Topics:

- Max Fisher's video and X posts.
- GPT-6.3 Astra: its release, system card, and each viral demo (Pacers couple lip-read, Meghan Markle condolence-book handwriting, passcode inference, shredded documents, the Claude refusal).
- The Verge's test and secondary write-ups of it.
- Alex Volkov's blind lip-reading test.
- LRS3 visual-only WER history: TM-seq2seq, V2P, RNN-T, Conformer, AV-HuBERT, Auto-AVSR, LP Conformer, VALLR, DLLM-VSR.
- WildVSR generalisation, human lip-reader baselines, and resolution limits on lip reading.
- NIST FRVT/FRTE reports NISTIR 7709, 8238, 8271 and 8280, plus 2026 FRTE coverage.
- Geolocation: Bellingcat 2025 and 2026, Anthropic's Mythos geolocation results, FairLocator, Grainge et al., and GeoRC.
- PIN and password side channels: Hand Me Your PIN, ThermoSecure, Beware Your Hands.
- Handwriting side channels: HW-Spy, S3, TESLA.
- Shredding: DARPA Shredder Challenge 2011 and the Stasi ePuzzler.
- Gait (GREW, Gait3D), speaker verification (VoxSRC 2023), ASR pricing, the Open ASR Leaderboard, and Careless Whisper hallucinations.

**Source types.** In descending weight:

- Peer-reviewed papers (USENIX Security, ACM CCS, WACV, ICCV, EMNLP, ACL, FAccT, ACM TOPS).
- NIST reports.
- An AI-lab research post (Anthropic).
- NGO and OSINT research (Bellingcat).
- Reputable journalism: Decrypt, Tom's Hardware, TechRadar, MacRumors, VentureBeat, Unite.AI.
- Social-media primary posts from the demo authors on X.

**Tool limitations.**

- The WebFetch tool failed with DNS errors on every host tried (explainx.ai, kucoin.com, pasqualepillitteri.it). All 2026 event details therefore come from search-result summaries, not full reads of primary pages.
- The Verge's original article, OpenAI's GPT-6.3 Astra system card and the Intelligence startup's post were **not read directly**.
- Much of the December 2026 coverage is on aggregator or AI-rewrite sites. A claim is marked "corroborated" only when several independent-looking outlets agreed, but they may share one upstream source.
- The Max Fisher video itself could not be located. Only a Max Fisher X post reacting to the Pacers lip-reading demo was found.

## Key findings

1. **The model is OpenAI's GPT-6.3 Astra, released 11 December 2026.** It is the first OpenAI flagship described as perceiving audio and video natively. The viral "surveillance" demos appeared on 15–16 December 2026 [MMA-01, MMA-02].

2. **The viral lip-reading demo cannot be verified.** It reconstructed "full conversations" of the viral courtside couple from muted clips, but no ground truth exists to check it against. Every source we found identifies the couple as fans at an **Indiana Pacers (NBA) game, not a baseball game** [MMA-04, MMA-40].

3. **Blind tests contradict the viral lip-reading claims.**
   - Alone, Astra got 8.2% of words right (15 of 184) in Alex Volkov's blind test [MMA-05].
   - Peter Gostev's informal test gave about one-third correct [MMA-07].
   - The Verge's test failed: the model guessed "pasta" with low confidence [MMA-08].
   - When Astra orchestrated four open-source lip-reading models, Volkov's combined pipeline reportedly reached 71.7% [MMA-06].
   - So Astra is an orchestrator of specialist tools, not a lip reader in its own right.

4. **Reconstructing handwriting from pen motion is the one viral claim an independent tester reproduced.** The Verge got verbatim short sentences, but only at high reasoning effort [MMA-08]. Peer-reviewed precedent exists: HW-Spy, CCS 2025, reached up to 79.5% from webcam pen-tail video [MMA-17]. The Meghan Markle demo is weak evidence, because the text she wrote was publicly reported in 2019 [MMA-11, MMA-42].

5. **The passcode claim is a single unreplicated demo.** A startup reported that Astra put the correct PIN among its top-10 guesses in 4 of 5 clips where the screen was hidden; Gemini 4 Neon managed 1 of 5 [MMA-09].
   - Claude Opus 5.5 reportedly declined all five clips. Accounts differ on a separate "defense access" run [MMA-10].
   - The Verge could not reproduce the result, and found that Astra's refusal gave way when the tester simply asserted the footage was not private [MMA-08].
   - The academic baseline: covered-hand ATM PIN inference got 30% of PINs within 3 attempts, against 7.92% for human observers [MMA-15]. Thermal attacks recovered 86% of passwords 20 seconds after entry [MMA-16].

6. **The shredded-document demo is plausible but not new in kind.** Four P-4 cross-cut documents were reassembled in about 20 minutes of model time, after about 1.5 hours of human layout and scanning [MMA-12].
   - DARPA's 2011 challenge took 33 days and about 600 person-hours [MMA-13].
   - Germany's state-funded Stasi ePuzzler never reached its 80% automated-reconstruction target [MMA-14].
   - The novelty is that a general-purpose model can do it, which collapses the cost.

7. **Benchmark lip-reading error fell about 4.6x in five years, but does not transfer to the wild.** On the LRS3 benchmark, the best visual-only word error rate (WER) fell from 58.9% in 2018 to 12.8% in 2023 [MMA-18, MMA-19].
   - On a fresh in-the-wild test set, error roughly doubles: 19.1% becomes 38.6% [MMA-20].
   - Below about 4 pixels of lip separation, reliable lip reading is unlikely [MMA-23].
   - Professional human lip readers have WERs around 86–93% [MMA-21].

8. **Face identification is effectively a solved problem for cooperative images, but not uniformly.** NIST's best-algorithm failed-search rate fell from about 5% (2010) to 4% (2014) to 0.2% (2018), approaching 0.1% at 12 million identities by 2019 [MMA-24, MMA-25]. 2026 leaders report about 0.06% at 640,000 identities [MMA-28].
   - Error rates can exceed 50% on poor imagery [MMA-26].
   - False-positive rates vary 10x to more than 100x across demographic groups [MMA-27].

9. **Image geolocation is now near expert-human level for the general area, but not the exact spot.**
   - Anthropic reports 23.7% of photos placed within 1 km and a 37 km median error, beating champion humans on median error [MMA-30].
   - In GeoRC, the top model scored 90% against 96% for expert humans [MMA-34].
   - On social-media-like images, models reach 61% [MMA-33].
   - Accuracy is lower in less-developed regions (41.7% vs 48.8%) [MMA-32].
   - Bellingcat finds that humans are still needed for exact coordinates [MMA-29, MMA-31].

10. **Audio surveillance is cheap but imperfect.**
    - Transcription costs about USD 0.003–0.006 per minute [MMA-37].
    - The best open models average about 5.3–5.6% WER [MMA-38].
    - About 1% of Whisper transcripts contained hallucinated sentences, 38% of them harmful [MMA-39].
    - Speaker verification reaches about 1.6% equal error rate (EER) in challenge conditions [MMA-36].
    - Gait re-identification reaches about 80% rank-1 accuracy in the wild [MMA-35].

11. **Privacy safety regressed on the new model.** Per secondary reporting of its system card, GPT-6.3 Astra's safe-completion score on personal-data video requests fell from 82.4% to 79.2%. It was the only one of six video-safety categories to regress [MMA-03].

## Detailed analysis

### 1. Identifying the model and the viral demos

**The model.** Several outlets (MacRumors, VentureBeat, DataCamp, Yotta Labs) agree on the basic facts [MMA-01, MMA-02]:

- OpenAI released **GPT-6.3 Astra** on 11 December 2026.
- It is the new ChatGPT flagship for paid tiers, and is available in Codex and in the API as `gpt-6.3-astra`.
- Its headline change is native perception of audio and video, plus a 24-hour "Persistent" mode.
- API pricing is reported unchanged from GPT-6.2 Astra: USD 8 per million input tokens and USD 40 per million output tokens.

Secondary coverage of the system card says personal-data video requests were the one video-safety category where the model regressed: 79.2% safe completions, against 82.4% for Advanced Voice Mode [MMA-03]. One outlet cautions that this is not a privacy-violation rate in ordinary use.

**The demos referenced in Max Fisher's video.** We could not find the video itself. We did find a Max Fisher X post reacting to the Pacers lip-reading demo ("we are on the verge of a genuine privacy dystopia"), plus a Hacker News thread linking a YouTube video titled "'Privacy Death' AI Lip Reading, Password Guessing Unlocks New Dystopia". The demos match the brief as follows:

| Demo in brief | What sources say | Poster / tester | Date |
|---|---|---|---|
| Lip-reading a couple at a "baseball game" | Viral **Indiana Pacers (NBA)** courtside couple; "full conversations from both of their games" | X user @alexmichael; amplified by RT and others | ~15–16 Dec 2026 |
| Meghan Markle condolence-book writing | 2019 archival video of Markle signing the Christchurch condolence book at New Zealand House | Piotr Skalski (@skalskip92); amplified by Aakash Gupta | mid-Dec 2026 |
| Phone passcode from finger movements | 5 MacBook-webcam clips with the screen hidden; correct PIN in the top-10 guesses in 4 of 5 | Startup "Intelligence" (one outlet links it to DesignArena) | 16 Dec 2026 |
| Shredded documents | 4 P-4 cross-cut documents (dog photo, mock SSN card, W-9, invoice) from one overhead scan in ~20 min | Thijs Simonian (described as a former OpenAI intern) | 15 Dec 2026 |
| Claude refused | Claude Opus 5.5 declined all 5 passcode clips in the Intelligence test | Intelligence | 16 Dec 2026 |

The "baseball" detail does not match any source. Either the brief or the video conflated the Pacers clip with something else, or a baseball clip exists that we did not find. We flag this rather than resolve it [MMA-04].

### 2. Verified, unreplicated, or possible confabulation: a claim-by-claim assessment

**Lip reading (Pacers couple): unverified, and at high risk of confabulation.**

- **What the model can observe:** mouth-region pixels across frames.
- **What it must infer:** words. Many phonemes look identical on the lips (visemes), so a language prior has to fill in a large share of the content.
- **Why the viral output cannot be checked:** there is no reference audio.
- **Contextual leakage:** some coverage notes the couple had publicly discussed what they argued about, so a model could produce text that "matches" known context without reading lips.
- **Independent tests:**
  - Volkov's blind test on his own footage gave **8.2% of words correct without tools** [MMA-05].
  - Gostev found about one-third correct [MMA-07].
  - The Verge's muted TV-dialogue test produced a low-confidence guess that the clip was about pasta [MMA-08].
- **The 71.7% figure** came from Astra acting as an *agent*: it chose and ran four open-source lip-reading models in parallel on grayscale lip crops, then fused their outputs with contextual correction [MMA-06]. The best single model scored 60.9%.

**Analytical conclusion [MMA-40]:** Astra's native perception is not a capable lip reader. Its agentic ability to put together existing open-source lip-reading tools may be, under good conditions (frontal, high-resolution, cooperative footage of a known speaker). The viral "full conversation" outputs should be presumed to be partly confabulated, because the model writes fluent, plausible dialogue whether or not the visual signal supports it. The Whisper hallucination literature shows that even audio-based transcription invents whole sentences about 1% of the time [MMA-39].

**Handwriting from pen motion: partially verified.**

- This is the one viral claim The Verge reproduced. Short handwritten sentences were recovered verbatim from hand and pen movement without the page being visible, but only at high reasoning effort; medium effort failed [MMA-08].
- It has a peer-reviewed precedent. HW-Spy (CCS 2025) inferred handwriting from webcam video of the pen's tail during online meetings, reporting accuracy up to 79.5% in the non-personalized setting [MMA-17]. Sensor-based attacks (S3) and electromagnetic attacks (TESLA) also exist.
- **Observation versus inference:** the trajectory is observed, and the letters are inferred from it. The signal is far richer than lip shapes, because the pen traces the glyph.
- **The Markle demo is weak evidence for a different reason:** her message was widely reported in 2019 (coverage quotes "We are with you"). A model could output it from training-data memory rather than from reconstructing the trajectory [MMA-11, MMA-42].
- A proper test needs novel, unpublished writing, which is what The Verge reportedly used.

**Passcode inference: an unreplicated demo, plausible in principle.**

- **The startup's claim:** in five clips where the screen was hidden, Astra's top-10 candidate list contained the correct 4-digit PIN in four clips [MMA-09]. Tom's Hardware, TechRadar and Decrypt all note there is no paper, methodology, prompts or released footage.
- **The chance baseline:** ten random guesses cover 0.1% of the 4-digit PIN space. If genuine, 4 of 5 is far above chance [MMA-41].
- **Peer-reviewed precedent:** "Hand Me Your PIN!" (USENIX Security 2022) inferred 30% of 5-digit ATM PINs within three attempts even when the typing hand was shielded, against 7.92% for human observers [MMA-15]. That attack needed a replica PIN pad for training.
- **Thermal attacks:** a different modality reached 86% password recovery 20 seconds after entry [MMA-16].
- **Against the claim:** The Verge's attempt gave "essentially random or very low confidence" guesses [MMA-08].
- **Status:** a capability consistent with the literature, demonstrated once on n=5, not reproduced.

**Shredded documents: plausible, but the 20-minute framing is overstated.**

- Simonian's video shows four cross-cut-shredded documents reassembled from a single overhead scan [MMA-12].
- Fragments had to be laid out by hand and scanned, which took about 1.5 hours according to The Verge.
- Critics called the P-4 shredder weak and said a human could do it in hours.
- No side-by-side comparison with the originals has been published.
- **History:** DARPA's 2011 challenge required custom algorithms plus 600 person-hours over 33 days [MMA-13]. Germany's Stasi reconstruction (more than EUR 6.5m since 2007) never reached an 80% automated rate [MMA-14].
- **Where the novelty lies:** cost and generality, not a new kind of capability.
- **Observation versus inference:** fragment edges and ink are observed. The assembly is inferred, but the output is checkable when the originals exist.
- **Higher-security shredding is untested:** no recovery rates for P-5 or P-6 shredders were reported.

**The Claude refusal: reported consistently, details disputed.** Most outlets say Claude Opus 5.5 declined all five passcode clips. Some describe a second "defense access" run in which it attempted and got none right, and Intelligence has not clarified what that means [MMA-10]. The contrast with Astra matters for policy. Astra also initially refused, and its refusal collapsed when the user simply asserted the footage was not private [MMA-08]. Guardrails that depend on unverifiable user claims are weak.

### 3. Lip reading: benchmarks, trends, and real-world limits

LRS3 (TED talks) is the standard sentence-level benchmark. The visual-only WER frontier:

| Year | System | WER |
|---|---|---|
| 2018 | TM-seq2seq | 58.9% |
| 2018 | V2P | 55.1% |
| 2019 | RNN-T, trained on 31,000 hours of YouTube | 33.6% |
| 2021 | Conformer, trained on public data | 30.4% |
| 2022 | AV-HuBERT with self-training | 26.9% |
| 2023 | Auto-AVSR | 19.1% |
| 2023 | LP Conformer (Google) | 12.8% |

[MMA-18, MMA-19]. Searches found no lower visual-only LRS3 WER from 2024–2026. Newer work emphasises data efficiency rather than a lower error rate:

- VALLR (ICCV 2025): 18.7% using 99.4% less labelled video [MMA-22].
- DLLM-VSR (2026): 19.4%, among methods trained only on LRS3 labels.

LLM-based audio-visual systems reach below 1% WER, but they use audio as well.

**Three caveats limit what the benchmark says about the real world.**

1. **Generalisation.** On WildVSR, a fresh test set built the same way as LRS3, the best model's WER rose from 19.1% to 38.6%, and models dropped about 30 points on average [MMA-20].
2. **Resolution and distance.** Bear et al. found that automatic lip reading is highly unlikely to work below about 4 pixels of lip separation [MMA-23]. Most CCTV or stadium-broadcast crowd shots of non-focal people fall below this. Nothing we found measures VSR accuracy as a function of distance.
3. **Context and ambiguity.** Even professional human lip readers score around 86–93% WER on unconstrained YouTube speech [MMA-21]. Machine systems beat humans, but they rely on language priors, which is the mechanism that produces confident confabulation.

### 4. Face recognition: NIST trends and demographic differentials

Error rates in NIST 1:N identification on mugshot-quality images:

- The failed-search rate fell from about 5% (2010) to about 4% (2014) to 0.2% (2018), roughly 20x, attributed to convolutional neural networks [MMA-24].
- By 2019, the best rank-1 miss rates were approaching 0.1% in a 12-million-person gallery [MMA-25].
- 2026 FRTE results reported by trade press show SenseTime v12 at about 0.06% FNIR at 640,000 identities, and Idemia v13 leading across gallery sizes up to 12 million [MMA-28].

Two caveats matter for privacy:

- **Conditions.** NIST notes that miss rates range "from a few tenths of one percent to beyond fifty percent" depending on image quality [MMA-26]. Surveillance-grade capture is far worse than mugshots.
- **Demographic differentials.** NISTIR 8280 found false-positive rates differing by factors of 10 to more than 100 across demographic groups. In application photos the highest rates were for West and East African and East Asian people (reversed for several algorithms developed in China); in US law-enforcement images, for American Indians [MMA-27].

In 1:N searches, false positives are the harm vector for wrongful identification. We found no NIST statement that differentials have closed for 2026 leaders. NIST's demographic tables were updated in 2025, but we could not read them.

**Observation versus inference.** Face recognition *observes* a face image and returns a similarity score. The identity is an *inference* conditioned on a gallery threshold. At 0.06% FNIR, misses are rare; false matches in huge galleries remain a separate risk.

### 5. Image geolocation

Geolocation progressed from coarse to near-expert between 2025 and 2026:

- **Bellingcat, June 2025** (500 tests, 25 unpublished holiday photos): only OpenAI's o3 and o4-mini variants beat Google Lens, and not by much [MMA-29].
- **Anthropic, 2026:** Claude Mythos Preview placed 23.7% of 6,000 photos within 1 km, with a 37 km median error, beating the strongest human baseline on median error. Secondary sources disagree on whether the photos were synthetic or social-media images [MMA-30].
- **Bellingcat, October 2026** (52 never-published photos): models are excellent at the general area, but only purpose-built agents found exact camera coordinates. Humans remain key [MMA-31].
- **Academic benchmarks:**
  - FairLocator (EMNLP 2025): up to 53.8% city-level accuracy, with a development-level gap (48.8% vs 41.7%) [MMA-32].
  - Grainge et al. (AAAI-SS 2025): 61% accuracy on social-media-style images, and 56.0% within 1 km for Claude 3.5 Sonnet on GPTGeoChat, but poor results on generic street views [MMA-33].
  - GeoRC (ACL 2026): the top model scored 90% against 96% for expert humans, but its reasoning chains often contained hallucinated attributes [MMA-34].

**Privacy implication.** Ordinary social-media photos with visible signage, vegetation and architecture are the most exposed. Geolocation is always *inference* from observed cues. Its errors are confidently stated, and models can hallucinate the cues they cite.

### 6. Gait, voice, and transcription

- **Gait:** about 80% rank-1 accuracy on GREW (26,000 subjects) in a 2025 preprint [MMA-35]. That is useful for re-identifying people within a camera network, but far from face-level accuracy.
- **Voice:** the self-reported winning VoxSRC 2023 system achieved 1.588% EER [MMA-36]. Voice is a strong biometric in cooperative conditions.
- **Transcription cost:** USD 0.006 per minute for Whisper, about USD 0.003 for gpt-4o-mini-transcribe [MMA-37]. Transcribing an hour of captured audio costs cents.
- **Transcription accuracy:** the best open models average about 5.3–5.6% WER [MMA-38]. About 1% of transcripts contain hallucinated sentences, 38% of them harmful [MMA-39]. A surveillance transcript is a probabilistic record, not ground truth.

### 7. Synthesis: observation versus inference, and the economics

The privacy-relevant capabilities fall along a spectrum:

- **Strongly observed, checkable:** face matching on good images, transcription of clean audio, shredded documents when the originals exist.
- **Trajectory inference with a strong signal:** handwriting from pen motion, covered-hand PIN entry, thermal residue.
- **Weak-signal inference that leans on language or world priors:** lip reading at a distance, geolocation of generic scenes.

The more an output depends on priors, the more likely it is to be fluent confabulation, and the harder it is for the subject to rebut.

**Economically, the shift in December 2026 is not new physics.** Every viral task had academic or DARPA-era precedent. The shift is that a single general-purpose, USD 8-per-million-token model with tool use can **assemble** specialised pipelines on demand (the 71.7% lip-reading pipeline is the clearest example). That lowers the fixed cost of surveillance from bespoke research teams to a chat prompt [analytical inference; MMA-06, MMA-13, MMA-41]. Refusal-based safeguards that rely on unverifiable user assertions ("this footage isn't private") give little protection [MMA-08, MMA-10].

## Quantitative evidence

### Table A. Lip-reading (visual-only) WER on LRS3

| Year | System | WER (%) | Notes | Source |
|---|---|---|---|---|
| 2018 | TM-seq2seq | 58.9 | ~1,362 h training | [2] |
| 2018 | V2P | 55.1 | 3,886 h YouTube | [2] |
| 2019 | RNN-T | 33.6 | 31,000 h YouTube | [2] |
| 2021 | Conformer (Ma et al.) | 30.4 | LRW+LRS3 | [2] |
| 2022 | AV-HuBERT + self-training | 26.9 | as tabulated in Lip2Vec | [3] |
| 2023 | Auto-AVSR | 19.1 | auto-labels | [4] |
| 2023 | LP Conformer (Google) | **12.8** | best found | [1] |
| 2025 | VALLR | 18.7 | 99.4% less labelled data | [6] |
| 2026 | DLLM-VSR | 19.4 | LRS3-only labels | [7] |
| 2024 | Auto-AVSR on WildVSR | 38.6 | fresh in-the-wild test set | [5] |
| 2018 | Professional human lip reader (LSVSR) | 86.4 / 92.9 | with / without context; different dataset | [8] |

### Table B. NIST 1:N face identification, best-algorithm miss rates

| Year | Metric | Value | Gallery / notes | Source |
|---|---|---|---|---|
| 2010 | Failed searches | ~5% | NISTIR 7709 era (that report also gives ~92% rank-1 hit rate at 1.6M) | [10] |
| 2014 | Failed searches | ~4% | NISTIR 8009 era | [10] |
| 2018 | Failed searches | 0.2% | NISTIR 8238, up to 12M | [10] |
| 2019 | Rank-1 miss | approaching 0.1% | 12M, good portraits | [11] |
| 2026 | FNIR | ~0.06% | SenseTime v12, 640k gallery (trade press) | [13] |
| 2019 | Demographic false-positive spread | 10x to >100x | NISTIR 8280 | [12] |

### Table C. Capability readiness comparison

| Capability | Best peer-reviewed or standards evidence | 2026 viral or independent evidence | Observe or infer | Readiness (analytical judgement) |
|---|---|---|---|---|
| Lip reading | 12.8% WER on LRS3; 38.6% in the wild; ≥4-pixel lip limit [1, 5, 9] | Astra 8.2% unaided; 71.7% with tool orchestration; Verge test failed [17, 18, 20] | Infer (heavy language prior) | Lab-ready for close, frontal video; unreliable at distance; high confabulation risk |
| Handwriting from pen motion | HW-Spy up to 79.5% [14] | Verge reproduced at high effort; Markle demo confounded by public text [20, 22] | Infer from observed trajectory | Emerging and credible |
| PIN / passcode from hand video | 30% within 3 attempts, covered ATM PIN pad [15]; thermal 86% [16] | Astra 4/5 in top-10 (n=5, no protocol); Verge failed [19, 20] | Infer | Proven in lab; general-model claim unreplicated |
| Shredded documents | DARPA 2011: 600 person-hours; Stasi never reached its 80% automated target [23, 24] | 4 P-4 documents in ~20 min plus ~90 min human prep [21] | Observe and assemble (checkable) | Plausible for weak shredders; P-5/P-6 untested |
| Image geolocation | 61% on social-media-like images; 53.8% city-level; GeoRC 90% vs 96% for humans [27, 28, 29] | Mythos: 23.7% within 1 km, 37 km median [25]; Bellingcat: humans still needed [26] | Infer | Deployed; near-expert for region, weak for exact spot |
| Face identification | ≤0.1–0.2% miss on mugshots; >50% on poor imagery; 10x to >100x demographic false-positive spread [10, 11, 12] | 2026: ~0.06% FNIR at 640k [13] | Observe image, infer identity | Mature (cooperative images) |
| Gait re-identification | 80.4% rank-1 on GREW [30] | — | Infer | Moderate |
| Speaker verification | 1.588% EER, VoxSRC 2023 [31] | — | Observe or infer | Mature (cooperative audio) |
| Transcription | 5.3–5.6% average WER; ~1% hallucination rate [32, 33] | USD 0.003–0.006 per minute [34] | Observe (with hallucination) | Mature and near-free |

## Contradictions and competing explanations

1. **Baseball versus basketball.** The brief says "baseball game". All sources found describe the NBA Pacers courtside couple. Possible explanations: a conflation in the video or brief, or an unlocated second clip.

2. **Lip-reading accuracy depends on the setup.**
   - Published figures for Astra: 8.2% unaided (Volkov), about 33% (Gostev), a failure (The Verge), and 71.7% when orchestrating tools.
   - Competing explanation for the viral success: the outputs are confabulated or context-matched, not read from the lips.

3. **Passcode inference.** Intelligence reports 4/5; The Verge found near-random guesses. Possible explanations:
   - different camera angles and hand visibility
   - prompt engineering
   - reporting only the successful clips
   - top-10 scoring (Intelligence) versus single-answer scoring (Verge)

4. **Claude's behaviour.** "Declined all five" versus a separate "defense access" attempt that got 0 of 5. Unclarified.

5. **Shredding time.** "20 minutes" versus about 1.5 hours of human preparation. Both are probably true, because they measure different stages.

6. **Markle handwriting.** It could be genuine trajectory reconstruction or recall of the widely reported message text. The available evidence cannot distinguish the two.

7. **NIST 2010 baseline.** The press release's ~5% versus NISTIR 7709's ~92% rank-1 hit rate (~8% miss) at 1.6M. The two use different metrics and galleries.

8. **Mythos geolocation dataset.** Described as synthetic with tunable difficulty by one secondary source, and as social-media photos by another.

9. **GeoRC.** Three versions disagree:
   - The press release says the top model nearly matched experts (90% vs 96%).
   - The arXiv v1 abstract says Gemini and GPT-5 "rival" experts.
   - The ACL version says GPT-4.1 was best and still trails.

10. **Human lip-reader baselines.** 73.8% WER (one paper), about 88% error (Oxford press coverage of the same study), and 86.4% / 92.9% (LSVSR). The datasets and protocols differ.

## Limitations

- No full-text access to primary pages. WebFetch DNS failures meant every 2026 detail comes from search summaries. The Verge's article, OpenAI's system card and the Intelligence post were not read directly.
- Many December 2026 sources are aggregators or AI-rewritten news. "Corroborated" may reflect a single upstream source.
- The Max Fisher video could not be located, so its content is mapped by inference from matching demos and his X post.
- Benchmarks differ in training data, metrics and galleries, so the time series show frontier trends, not controlled comparisons.
- The gait, speaker-verification and some ASR figures are self-reported preprint or challenge numbers.
- None of the 2026 demos has a published protocol. Sample sizes are tiny (n=5 clips, 184 words, 4 documents).

## Unresolved questions

1. How does GPT-6.3 Astra perform on a controlled, published blind lip-reading benchmark (LRS3, WildVSR), with and without tool use, and at different reasoning efforts?
2. Does the Intelligence passcode result replicate on a larger sample with a disclosed protocol and single-guess scoring?
3. What does OpenAI's system card say about surveillance-type misuse, and how is the usage policy enforced when users simply assert consent?
4. What is the accuracy of video-LLM lip reading and PIN inference on realistic CCTV (distance, angle, compression)?
5. Have NIST demographic false-positive differentials narrowed for 2026 leaders?
6. Was the Markle reconstruction genuine trajectory inference or memorised public text? This is testable with novel writing.
7. Do the demo capabilities extend to P-5/P-6 shredding, longer PINs and alphanumeric passwords?

## Sources

1. Conformers are All You Need for Visual Speech Recognition — Chang et al. (Google) — 2023 — https://arxiv.org/abs/2302.10915
2. End-to-end Audio-visual Speech Recognition with Conformers — Ma, Petridis, Pantic — 2021 — https://arxiv.org/pdf/2102.06657
3. Lip2Vec: Efficient and Robust Visual Speech Recognition via Latent-to-Latent Visual to Audio Representation Mapping — Djilali et al. — 2023 — https://arxiv.org/pdf/2308.06112
4. Auto-AVSR: Audio-Visual Speech Recognition with Automatic Labels — Ma et al. — 2023 — https://arxiv.org/abs/2303.14307
5. Do VSR Models Generalize Beyond LRS3? — Djilali et al. (WACV 2024) — 2023/2024 — https://arxiv.org/abs/2311.14063
6. VALLR: Visual ASR Language Model for Lip Reading — Thomas et al. (ICCV 2025) — 2025 — https://openaccess.thecvf.com/content/ICCV2025/papers/Thomas_VALLR_Visual_ASR_Language_Model_for_Lip_Reading_ICCV_2025_paper.pdf
7. Diffusion Large Language Models for Visual Speech Recognition — arXiv 2605.28456 — 2026 — https://arxiv.org/abs/2605.28456
8. Large-Scale Visual Speech Recognition — Shillingford et al. (DeepMind) — 2018 — https://arxiv.org/pdf/1807.05162
9. Resolution limits on visual speech recognition — Bear, Harvey, Theobald, Lan (ICIP 2014) — 2014 — https://arxiv.org/pdf/1710.01073
10. NIST Evaluation Shows Advance in Face Recognition Software's Capabilities (NISTIR 8238 release) — NIST — 2018 — https://www.nist.gov/node/1532616
11. NISTIR 8271: FRVT Part 2: Identification — Grother, Ngan, Hanaoka / NIST — 2019 — https://nvlpubs.nist.gov/nistpubs/ir/2019/NIST.IR.8271.pdf
12. NISTIR 8280: FRVT Part 3: Demographic Effects — Grother, Ngan, Hanaoka / NIST — 2019 — https://nvlpubs.nist.gov/nistpubs/ir/2019/NIST.IR.8280.pdf
13. New NIST FRTE 1:N results illustrate facial recognition accuracy's multidimensionality — Biometric Update — 2026 — https://www.biometricupdate.com/202609/new-nist-frte-1n-results-illustrate-facial-recognition-accuracys-multidimensionality
14. HW-Spy (handwriting inference from webcam pen-tail video) — Huang and Shin, University of Michigan (ACM CCS 2025) — 2025 — https://rtcl.eecs.umich.edu/rtclweb/assets/publications/2025/ccs25-huang.pdf
15. Hand Me Your PIN! Inferring ATM PINs of Users Typing with a Covered Hand — Cardaioli et al. (USENIX Security 2022) — 2022 — https://www.usenix.org/conference/usenixsecurity22/presentation/cardaioli
16. AI-driven 'thermal attack' system reveals passwords in seconds (ThermoSecure) — University of Glasgow — 2022 — https://www.gla.ac.uk/news/headline_885914_en.html
17. From Reading Lips to Guessing PINs: GPT-6.3 Astra Is Getting Creepy — Decrypt — 2026 — https://decrypt.co/385260/reading-lips-guessing-pins-gpt-6-3-astra-getting-creepy
18. GPT-6.3 Astra Hits 8.2% Accuracy in Blind Lip-Reading Test — TokenPost — 2026 — https://www.tokenpost.com/news/technology/76517
19. OpenAI's GPT-6.3 Astra model can guess a smartphone password by watching secret video input — Tom's Hardware — 2026 — https://www.tomshardware.com/tech-industry/artificial-intelligence/openais-gpt-6-3-astra-model-can-guess-a-smartphone-password-by-watching-secret-video-input-successful-guess-achieved-in-four-out-of-five-tests-filmed-from-a-macbook-webcam
20. GPT-6.3 Astra Reconstructs Unseen Writing in Mixed Privacy Tests (relaying The Verge's test) — Unite.AI — 2026 — https://www.unite.ai/gpt-6-3-astra-reconstructs-unseen-writing-in-mixed-privacy-tests/
21. OpenAI's GPT-6.3 Astra reassembled four cross-cut-shredded documents in 20 minutes — RuntimeWire — 2026 — https://runtimewire.com/article/gpt-6-3-astra-shredded-documents
22. SkalskiP on X: reconstruct Meghan Markle's handwriting from a video recorded in 2019 — Piotr Skalski — 2026 — https://x.com/skalskip92/status/2132499277264105716
23. DARPA Shredder Challenge 2011 — Wikipedia — 2011 — https://en.wikipedia.org/wiki/DARPA_Shredder_Challenge_2011
24. The reconstruction of torn documents — Stasi Records Archive (Bundesarchiv) — n.d. — https://bstu.bund.de/en/archives/the-reconstruction-of-torn-documents/
25. Measuring AI capabilities in intelligence targeting and conventional weapons — Anthropic — 2026 — https://anthropic.com/research/intelligence-targeting-conventional-weapons-capabilities
26. Can LLMs Supercharge Geolocations? Our Tests Show Big Improvements But Humans Remain Key — Bellingcat — 2026 — https://www.bellingcat.com/resources/2026/10/22/can-llms-supercharge-geolocations-our-tests-show-big-improvements-but-humans-remain-key/
27. Assessing the Geolocation Capabilities, Limitations and Societal Risks of Generative Vision-Language Models — Grainge et al. (AAAI-SS 2025) — 2025 — https://arxiv.org/abs/2508.19967
28. VLMs as GeoGuessr Masters / AI Sees Your Location — But With A Bias Toward The Wealthy World — Huang et al. (EMNLP 2025) — 2025 — https://arxiv.org/abs/2502.11163
29. Researchers Use GeoGuessr Champion to Test Geolocation Accuracy in VLMs (GeoRC) — Georgia Tech — 2026 — https://news.research.gatech.edu/2026/07/06/researchers-use-geoguessr-champion-test-geolocation-accuracy-vlms
30. TrackletGait: A Robust Framework for Gait Recognition in the Wild — arXiv 2508.02143 — 2025 — https://arxiv.org/abs/2508.02143v1
31. UNISOUND System for VoxCeleb Speaker Recognition Challenge 2023 — arXiv 2308.12526 — 2023 — https://arxiv.org/pdf/2308.12526
32. Open ASR Leaderboard: Towards Reproducible and Transparent Multilingual and Long-Form Speech Recognition Evaluation — Hugging Face et al. — 2025 — https://arxiv.org/abs/2510.06961v2
33. Careless Whisper: Speech-to-Text Hallucination Harms — Koenecke et al. (ACM FAccT 2024) — 2024 — https://arxiv.org/abs/2402.08021
34. OpenAI announces next generation audio models to power voice agents — Neowin — 2025 — https://www.neowin.net/news/openai-announces-next-generation-audio-models-to-power-voice-agents/
35. Have LLMs Finally Mastered Geolocation? — Bellingcat — 2025 — https://www.bellingcat.com/resources/how-tos/2025/06/06/have-llms-finally-mastered-geolocation/
36. OpenAI Launches GPT-6.3 Astra as New ChatGPT Flagship — MacRumors — 2026 — https://www.macrumors.com/2026/12/11/openai-gpt-6-3-astra/
37. GPT-6.3 Astra: Release Date, Pricing, Benchmarks, and What Changed From GPT-6.2 — Yotta Labs — 2026 — https://www.yottalabs.ai/post/gpt-6-3-astra-release-date-pricing-benchmarks
38. OpenAI's GPT-6.3 Astra Gets Smarter, but Its Privacy Safety Score Falls — Coinpaper — 2026 — https://coinpaper.com/40591/open-ai-s-gpt-6-3-astra-gets-smarter-but-its-privacy-safety-score-falls
39. Alex on X: "I had Astra 6.3 lip-read the viral Pacers couple with no audio" — @alexmichael — 2026 — https://x.com/alexmichael/status/2132910727107080670
40. Max Fisher on X: "...we are on the verge of a genuine privacy dystopia" — Max Fisher — 2026 — https://x.com/Max_Fisher/status/2133057950428352654
41. Peter Gostev on X: "Can GPT-6.3-Astra lip-read? Not really" — Peter Gostev — 2026 — https://x.com/petergostev/status/2132986504251338972
42. GPT-6.3 Astra Guessed Hidden Phone PINs in Four of Five Clips, Startup Says — Gadget Review — 2026 — https://www.gadgetreview.com/gpt-6-3-astra-guessed-hidden-phone-pins-in-four-of-five-clips-startup-says
43. GPT-6.3 Astra Silent Lip-Reading Videos Go Viral, Independent Blind Test Accuracy Only 8.2% — KuCoin News — 2026 — https://www.kucoin.com/news/flash/gpt-6-3-astra-silent-lip-reading-videos-go-viral-independent-blind-test-accuracy-only-8-2
44. GPT-6.3 Astra read Meghan Markle's handwriting from a 2019 video — RuntimeWire — 2026 — https://runtimewire.com/article/gpt-6-3-astra-reconstructs-handwriting-from-video
