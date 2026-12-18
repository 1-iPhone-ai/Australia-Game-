# Privacy-Preserving Technology — Research Dossier

> **Evidence status (remediation pass, 18 December 2026).** This dossier was first written without live sources. In this pass it was re-researched with 25 live web searches. WebFetch still could not open primary hosts: arxiv.org and machinelearning.apple.com failed DNS under the session allowlist. Evidence therefore comes from search-result snippets, either of primary pages (Apple, Google, Meta, NIST, Census Bureau, European Commission, arXiv abstracts) or of press coverage. The JSON records each claim's basis in `verification_basis`:
>
> - `live_search_snippet`: a primary page, seen through search snippets.
> - `live_search_snippet_secondary`: press or secondary sources only.
> - `not_live_checked_checker_agreed`: a canonical primary URL that was not re-searched in this pass. The independent fact-checker agreed with the claim. These claims are labelled `corroborated`, never `confirmed_fact`.
> - `analysis`: an analytical inference.
>
> Claim status counts are now: 18 confirmed_fact, 20 corroborated, 2 experimental_demo, 3 estimate, 1 disputed, and 4 analytical_inference. See the "Revision note" at the end.

## Scope and method

- **Searches run:** 25 WebSearch queries, 3 of them in extended mode for 2026 facts. WebFetch was tried on 2 hosts and both were blocked.
- **Approach:**
  1. Re-check each of the original 36 claims against a live source where the budget allowed.
  2. Apply the fact-checker's corrections from `ledger/08-pets.verification.json`.
  3. Add 12 claims (PET-37 to PET-48) on developments from 2025-26.
  4. Rebuild the maturity matrix under an explicit rubric.
- **Source types:**
  - AI-lab and vendor primaries: Apple ML Research, Apple Security Research, Apple Newsroom, Google blog, Engineering at Meta.
  - Standards and government: NIST, US Census Bureau, European Commission, EUR-Lex.
  - Preprints and papers: arXiv and IACR, via their abstracts.
  - Security press, for the TEE attack disclosures, whose own sites were blocked.
  - Trackers and research notes for the EUDI wallet: CSA, Partisia.

## Key findings

1. **On-device AI is still the cheapest strong guarantee, and it has grown.** Apple's 2025 on-device model was about 3B parameters at 2 bits [PET-01]. Its third-generation family, announced 8 June 2026, adds AFM 3 Core Advanced, a sparse model of about 20B parameters stored in flash. Apple says the family was "custom-built in collaboration with Google" [PET-37]. Gemini Nano runs through Android's AICore service [PET-03].
2. **All three large consumer-AI providers now use TEE-based "private cloud" designs:**
   - Apple Private Cloud Compute (2024) [PET-04, PET-05];
   - Meta's WhatsApp Private Processing (29 April 2025) [PET-40];
   - Google's Private AI Compute (11 November 2025) [PET-41].

   In June 2026 Apple extended PCC to **Google Cloud**, on NVIDIA Blackwell confidential computing with Intel TDX CPUs and Google Titan chips. Protections are being phased in during a beta, and the public research tooling reportedly could not yet parse those attestations [PET-38]. The first independent PCC measurement paper appeared in May 2026 (arXiv 2605.24239) [PET-39].
3. **Confidential computing costs little but rests on weakened assumptions.** Overhead is under 7% for typical LLM queries on H100 [PET-06]. One 2026 study found Blackwell B300 decode losing 13-22% [PET-45]. Three 2025 memory-interposer attacks broke SGX, SEV-SNP and TDX guarantees and extracted attestation keys [PET-07, PET-08, PET-09]:
   - Battering RAM: under USD 50, DDR4;
   - WireTap: about USD 500-1,000, DDR4;
   - TEE.Fail: under USD 1,000, DDR5, including NVIDIA GPU confidential-computing attestation.

   AMD said it plans no mitigation, and Intel kept its "out of scope" position. The new PCC-on-Google-Cloud stack belongs to the same class of hardware that TEE.Fail targeted [PET-10].
4. **Default E2EE is mature at multi-billion scale. Its open questions are political, about metadata, and about carriers.**
   - WhatsApp has more than 3B monthly users (company self-report, April 2025) [PET-13]. Signal is reportedly at 70-100M, a secondhand figure [PET-47].
   - Messenger made E2EE the default from December 2023, using the Signal Protocol, with Meta's Labyrinth protocol for encrypted storage [PET-11].
   - iPhone-Android RCS E2EE, based on MLS, entered **beta on 11 May 2026**. It works only where all carriers support it [PET-15].
   - Apple withdrew **Advanced Data Protection from the UK** in February 2025, and it was still unavailable there in November 2026. On 19 November 2026 the Investigatory Powers Tribunal ruled that the existence of the technical capability notice could be confirmed [PET-42, PET-43].
5. **Fully homomorphic encryption (FHE) is in consumer production for narrow tasks and far from ready for LLMs.** Apple uses it for Enhanced Visual Search and Live Caller ID [PET-19]. Enhanced Visual Search shipped **on by default**, which drew a consent backlash in early 2025 [PET-44]. Bootstrapping latency fell from about 30 minutes (2011, whole-ciphertext recrypt) to under 0.1 s per gate (2016) [PET-16, PET-17]. Vendor-reported GPU bootstraps are now under about 1 ms [PET-48]. Even so, general and LLM workloads remain roughly 10^3-10^6x slower than plaintext [PET-18].
6. **Differential privacy is mature for statistics but disputed in its parameters:**
   - Census 2020: ε = 19.61, a zCDP ε-equivalent [PET-20].
   - Apple macOS telemetry: up to **16 per day**, corrected from 14 [PET-21].
   - VaultGemma 1B: ε ≤ 2 at sequence level, with utility comparable to non-private models from about five years earlier [PET-22].
   - NIST SP 800-226 was finalized on 6 March 2025 [PET-33].
7. **Federated learning and secure multiparty computation (MPC) are in production for narrow, bespoke workloads.** MPC was re-rated to TRL 9 for narrow uses following the fact-check [PET-23, PET-24].
8. **Zero-knowledge (ZK) age proofs and the EUDI wallet are the clearest policy-driven PET rollouts.** Their deployment lags the law:
   - Google open-sourced Longfellow ZK on 3 July 2025 [PET-25].
   - The EU age-verification blueprint (v1 July 2025, v2 October 2025 with ZKP) was "technically ready" by April 2026 [PET-26].
   - At the EUDI wallet deadline (about 24 December 2026), one research note reports **zero certified EUDI wallets as of October 2026**, with only Denmark and Italy running national wallets in production. Trackers disagree on the count [PET-27, PET-46].
9. **User-side anti-facial-recognition and anti-mimicry cloaks do not provide durable protection** [PET-28, PET-29, PET-30].
10. **Agent privacy controls stop at authorization** (MCP OAuth with resource indicators; Recall's enclave-based redesign) [PET-31, PET-32].
11. **Bottom line:** privacy can be made technically enforceable *per channel*, not system-wide. Metadata needs its own, less widely deployed PETs. Nothing covers endpoint compromise, misuse by an authorized recipient, or inference from public data [PET-35, PET-36]. One unreviewed preprint (n = 3 investigators) found agentic profiling from public data about 18x cheaper than human investigators [PET-34].

## Detailed analysis

### 1. On-device and local AI

- **Apple, 2025.** An on-device model of about 3B parameters, with KV-cache sharing and 2-bit quantization-aware training, plus a server PT-MoE model on PCC (tech report, arXiv 2507.13575) [PET-01; confirmed_fact].
- **Apple, 2026 (AFM 3, 8 June 2026).** Five models: two on-device and three server-side on PCC.
  - The on-device pair are AFM 3 Core, successor to the ~3B model, and AFM 3 Core Advanced, a ~20B sparse model whose weights are held in flash.
  - Apple says the family was "custom-built in collaboration with Google", with pre-training on Google cloud TPUs. A joint statement on 12 January 2026 framed it as built with Gemini technology.
  - No benchmarks were published at announcement. Model names vary between outlets [PET-37; corroborated].
- **Google.** The Gemini 1.0 report described Nano-1 (1.8B) and Nano-2 (3.25B) [PET-02; corroborated, not re-searched]. Nano is exposed through AICore and the ML Kit GenAI APIs. AICore enforces per-app quotas and manages model updates, and availability is limited to supported devices [PET-03; confirmed_fact].

**Maturity and overhead.** On-device inference is at TRL 9, with essentially zero privacy overhead. The real cost is capability. The 2026 move to a 20B sparse on-device model narrows that gap. Apple's partnership with Google on the model family, however, raises a new question: which party's infrastructure sees the requests that escalate to the cloud? (See section 2.)

**Observe vs infer.** On-device processing stops the *provider* from observing inputs. It does not limit what the model *infers*. Whether those inferences stay local depends on app permissions and telemetry.

### 2. TEE-based private AI clouds: Apple PCC, Meta Private Processing, Google Private AI Compute

**Apple PCC.**

- **Design (June 2024).** Five core requirements: stateless computation, enforceable guarantees, no privileged runtime access, non-targetability, and verifiable transparency. Attested release images are published in a transparency log [PET-04; corroborated]. This corrects the earlier text, which left out "enforceable guarantees".
- **Research access (24 October 2024).** Apple released a Security Guide, a Virtual Research Environment and source code for selected components, and a bounty of up to **USD 1,000,000** [PET-05; confirmed_fact].
- **Independent measurement (2026).** Dittmar et al. (TU Darmstadt group; arXiv 2605.24239; WiSec 2026) built an open-source instrumentation framework [PET-39; experimental_demo]. Findings:
  - MMLU accuracy slightly below Apple's figures;
  - client components that follow the PCC protocol, with deviations in One-Time Token use;
  - state-independent responses, which is consistent with the stateless design.

  A third-party review questions how far the extracted behaviour matches production.
- **Expansion to Google Cloud (8 June 2026).** PCC is now running outside Apple data centres for the first time [PET-38; corroborated]:
  - only the most demanding requests are routed there;
  - the hardware is NVIDIA Blackwell confidential computing, Intel TDX and Google Titan;
  - protections are being phased in through the beta;
  - binaries are promised for public inspection;
  - one source citing Apple's release notes says `pccvre` could not yet parse these attestations or their transparency-log entries, and that a research programme is planned.

**Meta Private Processing (29 April 2025).**

- Opt-in AI features on WhatsApp, starting with summaries of unread messages and writing suggestions, run in a confidential virtual machine (CVM).
- Requests are encrypted end to end to the enclave, nothing is retained after the session, and clients check enclave measurements against a third-party ledger.
- These are Meta's claims. No independent audit was found [PET-40; confirmed_fact as to the announcement].

**Google Private AI Compute (11 November 2025).**

- Gemini runs on TPUs inside Titanium Intelligence Enclaves, with an AMD-based CPU TEE, ephemeral sessions and an IP-blinding relay. It powers Pixel 10 Magic Cue and Recorder summaries.
- NCC Group found a timing side channel in the relay, which Google rated low risk.
- The Register noted that the TPU enclave has had less scrutiny than CPU TEEs [PET-41; confirmed_fact].

**Assessment (analytical inference).** Convergence on these designs shows the economics at work [PET-36]: attestation adds little overhead and keeps frontier-model quality. Verifiability, however, depends on:

1. single-vendor hardware roots of trust, now spread across Apple, Google, Intel, AMD and NVIDIA in the Google Cloud PCC;
2. third-party researchers, since users cannot verify anything themselves;
3. physical datacentre controls, which the 2025 attacks show matter (section 3).

TRL ratings: Apple PCC 8; Meta and Google designs 7. TRL here measures deployment, not assurance.

### 3. Confidential computing (CPU and GPU TEEs)

**Overhead.**

- **H100.** Zhu et al. (arXiv 2409.03992; industry-affiliated preprint) report overhead below 7% for most typical LLM queries and below 9% on average (v4). Overhead approaches zero for large models and long sequences, and is driven by encrypted PCIe transfers. H200 shows more overhead than H100 [PET-06; confirmed_fact].
- **Blackwell.** A 2026 study (arXiv 2606.23969) reports **13-22% decode loss** on B300 under confidential computing, which it attributes to a serialized bridge between the confidential VM and the GPU [PET-45; experimental_demo, single study]. This answers the earlier open question about Blackwell overhead: it is higher than Hopper's in that study.

**2025 physical attacks.**

| Attack | Memory | Approx. cost | Broke | Status |
|---|---|---|---|---|
| Battering RAM (KU Leuven, Birmingham) [PET-07] | DDR4 aliasing interposer | < USD 50 | Arbitrary plaintext read/write of Intel Scalable SGX; SEV-SNP attestation undermined (sources differ on extent) | corroborated (press) |
| WireTap (Georgia Tech, Purdue) [PET-08] | Passive DDR4 interposer | ~USD 500-1,000 | SGX attestation keys, via deterministic encryption; Intel advisory confirms, no CVE | confirmed_fact (Intel advisory) |
| TEE.Fail (Georgia Tech, Purdue, Synkhronix) [PET-09] | DDR5 interposer | < USD 1,000 | Keys, including attestation keys, from TDX and SEV-SNP with Ciphertext Hiding; forged attestation; NVIDIA GPU confidential computing undermined | corroborated (press) |

Vendor positions: Intel and AMD consider physical attacks out of scope. AMD said it has **no plans to mitigate** TEE.Fail.

**Implication [PET-10; analytical inference].** TEEs move trust from the operator's software and staff to the operator's physical security and the chip vendor. Extracted attestation keys let a compromised node *impersonate* a genuine one, which undermines the verifiability that PCC-style schemes depend on. The PCC-on-Google-Cloud nodes (TDX plus Blackwell confidential computing) belong to the class of hardware TEE.Fail targeted. **Contested:** whether "out of scope" is a reasonable threat model when the cloud operator is the main adversary.

### 4. End-to-end encryption

**Milestones and scale:**

- **iMessage** has been E2EE by default since 2011. PQ3 (post-quantum) was added in iOS 17.4 in 2024. Messages in iCloud are readable by Apple unless Advanced Data Protection (ADP) is on [PET-14; corroborated].
- **WhatsApp** completed its Signal Protocol rollout on 5 April 2016 [PET-12; corroborated]. Zuckerberg said on 30 April 2025 that it has **more than 3 billion monthly users** [PET-13; confirmed_fact, company self-report].
- **Messenger** began default E2EE in December 2023. Messages use the Signal Protocol. Meta's **Labyrinth** protocol provides E2EE *storage* and history sync, and is not Signal-derived (corrected). Labyrinth 1.1 began rolling out in May 2026 [PET-11; confirmed_fact].
- **RCS.** GSMA Universal Profile 3.0 (March 2025) specified MLS-based E2EE. **E2EE RCS between iPhone and Android entered beta on 11 May 2026**, on iOS 26.5 with supported carriers and the latest Google Messages.
  - In a group chat, one unsupported carrier leaves the whole group unencrypted.
  - Encryption covers content, not metadata.
  - Apple still labelled the feature Beta on 22 October 2026 [PET-15; confirmed_fact].
- **Signal** publishes no audited user count. Its president reportedly gave a figure of 70-100M monthly users in April 2025 [PET-47; estimate, secondhand].

**Gaps.** E2EE is TRL 9 at billions of users, with negligible overhead. It leaves open:

- metadata, which needs separate PETs such as sealed sender, OHTTP and mixnets [PET-35];
- cloud backups;
- compromised endpoints;
- AI features that need plaintext, which must run on-device or in a TEE (section 2).

**Political contest.**

- Apple withdrew ADP for UK users in February 2025 after a technical capability notice (TCN) [PET-42; corroborated].
- On 19 November 2026 the Investigatory Powers Tribunal held that the government could not keep the notice's existence secret. This was a procedural ruling, and the notice's contents remain undisclosed.
- A substantive hearing is reported for the first half of 2027. The FT reported in October 2025 that the original notice had been replaced by one focused on UK users [PET-43; corroborated, low confidence, secondary sources].
- ADP remained unavailable in the UK as of late November 2026.

### 5. Homomorphic encryption

**Trend.** The figures below are not like-for-like:

| Year | System | Latency | Unit |
|---|---|---|---|
| 2011 | Gentry-Halevi (largest parameters, one core) | about 30 min | Whole-ciphertext recrypt |
| 2014 | FHEW | under 1 s | One gate |
| 2016 | TFHE | under 0.1 s (about 52 ms) | One gate |
| 2025-26 | GPU TFHE on H100 (vendor-reported) | under about 1 ms | One bootstrap |

Sources: PET-16 (the Gentry-Halevi figure is confirmed through Halevi-Shoup 2015), PET-17, and PET-48 (estimate).

Hardware research in 2025-26 is also active, but the results are prototypes or simulations [PET-48; estimate, low confidence]:

- Intel's HERACLES research ASIC (ISSCC, February 2026) reportedly ran 1,074-5,547x faster than a Xeon on seven primitives.
- FHECore (arXiv 2602.22229) simulates GPU microarchitecture changes giving up to 2.12x speedups.

**Deployment.** Apple uses BFV-based private information retrieval and private nearest-neighbour search, combined with DP and an OHTTP relay, for Enhanced Visual Search and Live Caller ID Lookup [PET-19; confirmed_fact]. That makes narrow FHE TRL 9, re-rated per the fact-check.

**The Enhanced Visual Search controversy [PET-44].** The feature reportedly shipped on by default in iOS 18.1 and macOS 15.1 (October 2024). After a developer flagged it in late December 2024, Matthew Green, Bruce Schneier and others objected that it was switched on without consent, whatever the cryptography. Others called it a non-issue. The lesson is that *deploying a PET is not obtaining consent*.

**LLMs [PET-18; analytical inference].** General computation runs about 10^3-10^6x slower than plaintext. Neither search found production-scale FHE LLM inference. **Forecast (analytical):** private frontier-model inference under FHE is unlikely before the 2030s without volume FHE accelerators. TEEs fill the role in the meantime.

### 6. Differential privacy

- **US Census 2020.** The Bureau's 9 June 2021 production settings set **ε = 19.61** in total (17.14 for persons, 2.47 for housing units), implemented in the TopDown Algorithm [PET-20; confirmed_fact].
  - **Epsilon note:** TopDown uses zero-concentrated DP (zCDP), so 19.61 is the ε-equivalent of a zCDP budget, not a pure-DP ε.
  - The National Academies said the protection actually realised at such high values is hard to know.
  - Criticism came from two sides: demographers objected to small-area distortion, and privacy scholars to weak protection.
- **Apple telemetry.** Tang et al. (2017) found a per-datum ε of 1-2 on macOS 10.12, but a permitted loss of **up to 16 per day** across four uses, which accumulates over the days since opt-in [PET-21; confirmed_fact]. This corrects the earlier figure of 14. Secondary citations give 6 per day for macOS 10.12.3 and 14 per day for iOS 10.1.1.
- **Model training.** VaultGemma 1B (September 2025; arXiv 2510.15001) has **ε ≤ 2.0, δ ≤ 1.1e-10** at the level of 1,024-token sequences [PET-22; confirmed_fact]. Google says its utility is comparable to non-private models from about five years earlier. Against GPT-2 1.5B the results are mixed, and VaultGemma is well behind non-private Gemma 3 1B. The DP-SGD compute overhead of 2-10x is an analyst estimate.
- **Standards.** NIST SP 800-226 (Near, Darais, Lefkovitz, Howarth) was finalized on 6 March 2025 and comes with Python notebooks [PET-33; confirmed_fact].

Ratings: statistics and telemetry, TRL 9. DP training of LLMs with at least 1B parameters, TRL 6. Small production language models are already trained with DP (see FL).

**Observe vs infer.** DP limits what can be learned about any individual's *participation*. It does not stop population-level inference that is later applied to an observed individual.

### 7. Federated learning and secure multiparty computation

- **Federated learning (FL).** Gboard has used FL since 2017 and has since reported FL combined with formal DP guarantees [PET-23; corroborated]. TRL 9 within a single vendor. Overhead is about 1-10x wall-clock (analyst estimate). Without DP or secure aggregation, FL is vulnerable to gradient inversion.
- **MPC.** In production since the January 2008 Danish sugar-beet auction [PET-24; corroborated]. Later uses:
  - the Boston wage-gap study;
  - Google's Private Join and Compute;
  - threshold custody;
  - Prio/DAP split-trust aggregation, used for Exposure Notification analytics and Firefox telemetry.

  **Re-rated from TRL 7 to TRL 9 for narrow workloads**, per the fact-check. Overhead is about 10-1000x (analyst estimate). It is still not a general infrastructure for use across institutions.

### 8. Zero-knowledge proofs, age assurance and digital identity

- **Google.** On 3 July 2025 Google open-sourced the Longfellow ZK libraries for privacy-preserving age assurance and digital ID ("prove over 18, reveal nothing else"). The release builds on its Sparkasse partnership for EU age assurance [PET-25; confirmed_fact].
- **EU age-verification blueprint.**
  - v1 (14 July 2025): Denmark, France, Greece, Italy and Spain were the first to customise it.
  - v2 (10 October 2025): added passport and ID-card onboarding, the Digital Credentials API and **ZKP**.
  - Commission: the app was "technically ready" as of April 2026 and would be "available to citizens soon". EFF opposes it [PET-26; confirmed_fact].
- **eIDAS 2.0 and the EUDI wallet.** Regulation 2024/1183 entered into force on 20 May 2024. The wallet implementing acts entered into force on 24 December 2024, which puts the wallet deadline at about **24 December 2026**. Regulated private relying parties must accept wallets about a year later [PET-27; corroborated].
- **Status at the deadline (disputed) [PET-46].** A CSA research note from mid-December 2026 reports:
  - **zero certified EUDI wallets as of October 2026**;
  - about seven national apps live and being upgraded;
  - as of 14 December, only **Denmark and Italy** running national wallets in production, ahead of certification.

  Partisia's tracker (about October 2026) shows only Denmark live, 7 pilots and 22 announced. Other analysts expected a first wave of 8-12 states. Expect partial and uneven compliance.

**Why it matters.** This is the clearest case of policy pushing a PET to population scale. ZK proofs are expensive relative to the statement being proved, but credential predicates take only sub-second to seconds on a phone. Ratings: ZK credentials TRL 8, re-rated up per the fact-check. EUDI and national wallets TRL 8: in production in some states, none certified.

**Contested points:**

- whether shipped credential formats (SD-JWT, mdoc) are unlinkable without batch issuance;
- whether mandated age checks grow identity infrastructure faster than they protect privacy;
- whether non-ZK fallbacks, such as ID uploads and face estimation, will dominate in practice.

### 9. Anti-facial-recognition and anti-mimicry tools

- Fawkes (2020) reported 95%+ protection against the commercial APIs of the time [PET-28].
- Radiya-Dixit et al. (ICLR 2022) showed that adaptive and future models defeat cloaks [PET-29].
- Hönig et al. (ICLR 2025) showed low-effort bypasses of Glaze, Mist and Anti-DreamBooth [PET-30].

All three are corroborated and were not re-searched in this pass.

Rating: TRL about 4, deliberately rated on *efficacy* rather than software release. These tools are not durable guarantees.

### 10. Privacy-preserving personal AI agents

- **Authorization.** MCP authorization (2025-06-18) treats MCP servers as OAuth 2.1 resource servers and binds tokens to them with RFC 8707 resource indicators. A further revision followed on 2025-11-25 [PET-31; corroborated].
- **Memory.** Windows Recall was redesigned in September 2024: opt-in, processing in a VBS enclave, and gated by Windows Hello. It reached general availability in April 2025, and Signal and Brave added Recall blocking (fact-checker recall) [PET-32; corroborated].
- **The gap.** No deployed mechanism enforces purpose limitation after authorization. TEE-based private clouds (section 2) protect the *provider* channel. They do not stop the user's own agent from summarizing, inferring from or leaking data it was authorized to read.

Rating: TRL 6.

### 11. Data minimization

Minimization is a design principle that PETs implement. It is also the only approach that defends against *future* inference capability: data never collected cannot be re-analysed by better models later (analytical inference).

### 12. Can privacy move from institutional promises to technical guarantees?

**Assessment [PET-35, PET-36].** Partly, channel by channel:

| Layer | Technically enforceable? | Residual trust |
|---|---|---|
| Content in transit | Yes (E2EE, TRL 9; RCS cross-platform in beta) | Endpoints, backups (e.g. no ADP in the UK), metadata |
| Metadata | Partly (OHTTP, sealed sender, mixnets; less widely deployed) | Relay operators, traffic analysis |
| Compute on the user's device | Yes (on-device AI, now up to ~20B sparse) | OS vendor, app permissions |
| Compute in the cloud, low overhead | Conditionally (PCC, Private Processing, Private AI Compute) | Chip vendors, physical security (weakened in 2025), multi-party hardware stacks |
| Compute in the cloud, cryptographic | Yes in principle (FHE, MPC) | Cost: 10^2-10^6x, impractical for LLMs |
| Released statistics or models | Yes, given ε (DP) | Choice and disclosure of parameters |
| Attribute proofs | Yes (ZK credentials) | Issuer, linkability, mandate creep, slow wallet rollout |
| Post-authorization use by agents or recipients | **No** | Purely institutional |
| Inference from public data | **No** | Purely legal or social |

**The economic shape.** Cryptographic guarantees cost 2-6 orders of magnitude. Attestation costs about 1.0-1.2x (under 7% on H100, 13-22% decode on B300) but inherits hardware-vendor trust. All three large consumer-AI providers chose attestation. Mass-market "verifiable privacy" in 2026 therefore means **verifiable but physically breakable**. The PET is also a feature deployed by the same company whose consent practices are at issue, as the Enhanced Visual Search episode showed.

**Where PETs cannot help.** Cheap inference from public data is out of reach of every PET listed here. The sibling estimate of about 18x lower cost for agentic profiling [PET-34] rests on n = 3 in an unreviewed preprint. The direction is plausible, but the magnitude is uncertain.

## Quantitative evidence

**Table 1 — PET maturity matrix (dataset `pet_maturity_matrix`; analyst estimates under the rubric below)**

Rubric:

- **trl:** standard 1-9 Technology Readiness Level for deployment maturity: 9 = in operational use at scale; 7-8 = deployed in limited or beta operation; 4-6 = validated prototype. It does not measure security strength, except in the anti-FR row, which is rated on efficacy.
- **overhead_log10:** log10 of the compute or latency multiplier compared with plaintext on the same platform.
- **adoption_0_10:** ordinal reach score: 10 = 3bn or more by default; 9 ≈ 1bn; 8 ≈ 100M; 7 ≈ 10M; 6 ≈ 1M; 5 ≈ 100k; 3 = pilots or research releases; 1 = lab only.

| Technology | TRL | log10 overhead | Adoption 0-10 | Basis / key limitation |
|---|---|---|---|---|
| On-device AI (3B dense to 20B sparse) | 9 | 0 | 8.5 | PET-01/03/37; capability gap |
| Apple PCC | 8 | 0 | 8 | PET-05/38/39; single-vendor roots of trust, Google Cloud beta |
| Meta Private Processing / Google Private AI Compute | 7 | 0 | 7 | PET-40/41; limited independent review |
| CPU TEE (SEV-SNP/TDX) | 9 | 0.05 | 7 | Interposer attacks (PET-07..09) |
| GPU CC (H100) | 9 | 0.03 | 6 | <7% (PET-06) |
| GPU CC (Blackwell) | 8 | 0.08 | 6 | 13-22% decode (PET-45) |
| E2EE messaging (default) | 9 | 0 | 10 | >3bn WhatsApp (PET-13) |
| RCS E2EE (MLS, cross-platform) | 8 | 0 | 8 | Beta, carrier-dependent (PET-15) |
| DP statistics/telemetry | 9 | 0 | 9 | ε choice (PET-20/21) |
| DP LLM training (≥1B parameters) | 6 | 0.7 | 3 | ~5-year utility lag (PET-22) |
| Federated learning (+DP) | 9 | 0.5 | 9 | Single-vendor (PET-23) |
| MPC (narrow) | **9** (was 7) | 2 | **7** (was 5) | Bespoke engineering (PET-24) |
| ZK proofs (credentials) | **8** (was 7) | 3 | 5 | Linkability; slow wallets (PET-25/26) |
| FHE (narrow PIR/NN) | **9** (was 8) | 3 | 8.5 | Low-depth only; consent (PET-19/44) |
| FHE (general/LLM) | 4 | 5 | 1 | Non-linear ops (PET-18/48) |
| EUDI / national wallets | 8 | 0 | 6.5 | None certified Oct 2026 (PET-46) |
| Anti-FR cloaking | 4 (efficacy) | 0 | 6 | Defeated by adaptive models |
| Agent permissions (MCP OAuth) | 6 | 0 | 6 | No post-authorization limits |

**Table 2 — FHE bootstrapping milestones (dataset `fhe_bootstrapping_trend`; renamed from `_unverified`)**

| Year | System | Latency | Status |
|---|---|---|---|
| 2011 | Gentry-Halevi recrypt (largest parameters, 1 core) | ~1,800 s | confirmed_fact (Halevi-Shoup 2015) |
| 2014 | FHEW gate bootstrap | < 1 s | corroborated (title bound) |
| 2016 | TFHE gate bootstrap | < 0.1 s | corroborated (title bound) |
| 2026 | TFHE on H100 (vendor-reported) | < ~0.001 s | estimate |

**Table 3 — E2EE milestones (dataset `e2ee_milestones`; renamed) and scale (new dataset `e2ee_messenger_scale`)**

| Year | Service | Event | Scale |
|---|---|---|---|
| 2011 | iMessage | Default E2EE at launch (PQ3 2024) | n/a |
| 2016 | WhatsApp | Signal Protocol default for all | >3bn monthly users (30 Apr 2025, self-report) |
| 2023 | Messenger | Default E2EE rollout begins December | n/a |
| 2026 | RCS iPhone-Android | MLS E2EE beta from 11 May | Carrier-dependent; share unpublished |
| — | Signal | — | ~70-100M monthly (2025, secondhand) |

**Table 4 — Selected DP parameters (new dataset `dp_epsilon_examples`)**

| Deployment | ε | Claim |
|---|---|---|
| US Census 2020 redistricting (total, zCDP ε-equivalent) | 19.61 | PET-20 |
| Apple macOS 10.12 local DP (max per day, four uses) | **16** (was 14) | PET-21 |
| VaultGemma 1B (sequence-level) | ≤ 2.0 | PET-22 |

## Contradictions and competing explanations

- **"Hardware-enforced" vs "physically breakable".** Vendors call physical attacks out of scope, and AMD plans no mitigation for TEE.Fail. The 2026 PCC-on-Google-Cloud stack (TDX plus GPU confidential computing) belongs to the class of hardware that was attacked.
- **PCC verifiability.** On one side are the transparency log, the VRE and an independent measurement paper. On the other, the Google Cloud extension's attestations reportedly could not yet be parsed by the public tooling, and a reviewer doubts that the measurement paper reflects production.
- **Census DP.** Demographers call it too noisy, privacy scholars too weak, and the Bureau calls it necessary. Each is right within its own frame.
- **FHE: production-ready vs a million times too slow.** Both statements are true, for different workload classes.
- **Enhanced Visual Search.** Strong cryptography vs default-on without consent.
- **Cloaking efficacy.** High protection against a static attacker, but not against one who adapts.
- **E2EE expansion vs access mandates.** RCS MLS beta and Messenger default E2EE on one side; on the other, ADP withdrawn in the UK and the TCN confirmed by the IPT.
- **EUDI readiness.** Estimates range from zero certified wallets to a first wave of 8-12 states at the deadline.
- **Age-verification ZK.** Privacy-preserving compliance vs normalized identity checks and non-ZK fallbacks.

## Limitations

- WebFetch could not open primary hosts. Evidence is from search snippets of primary pages or press coverage, and each claim's basis is recorded.
- Twelve claims (PET-02, 04, 12, 14, 17, 23, 24, 28-32) were not re-searched because of the shared budget. They are labelled `corroborated` on the strength of canonical URLs and the independent fact-checker's agreement.
- Some 2026 facts rest on single or secondary sources:
  - the PCC Google Cloud attestation-tool gap;
  - details of the IPT ruling;
  - EUDI wallet counts;
  - Signal's user count;
  - FHE accelerator figures.
- The maturity matrix contains analyst judgements under a stated rubric, not measurements.
- Australia-specific PET policy was not covered in this pass: the Age Assurance Technology Trial, the under-16 social-media minimum age, and TOLA.

## Unresolved questions

1. What does independent measurement of PCC on Google Cloud show, once its attestations are parseable?
2. Will vendors ship integrity-protected or randomized memory encryption against DDR5 interposers?
3. How many EUDI wallets are certified and notified after 24 December 2026? Do ZK, unlinkable age proofs ship in the wallets and in the EU age app?
4. What share of iPhone-Android RCS traffic is actually E2EE, and when does the feature leave beta?
5. Does any FHE or MPC system serve LLM inference at production scale?
6. How are personal-AI queries split between on-device and TEE-cloud processing? No vendor publishes this.
7. Can purpose limitation for agents be enforced technically?
8. What is the outcome of the 2027 IPT substantive hearing, and does ADP return to the UK?

## Sources

Basis key:

- **[P]** primary page, seen through live search snippets;
- **[S]** secondary or press source, live search;
- **[N]** not re-searched; canonical URL; fact-checker agreed;
- **[X]** sibling workstream.

1. Apple Intelligence Foundation Language Models Tech Report 2025 — Apple — 2025 — https://arxiv.org/abs/2507.13575 [P]
2. Introducing the Third Generation of Apple's Foundation Models — Apple ML Research — 2026 — https://machinelearning.apple.com/research/introducing-third-generation-of-apple-foundation-models [P]
3. Apple's third-generation Foundation Models explained — 9to5Mac — 2026 — https://9to5mac.com/2026/06/11/apples-new-foundation-models-explained-on-device-ai-cloud-ai-and-everything-in-between/ [S]
4. Apple's real AI story isn't Siri: a 20-billion-parameter model — The Next Web — 2026 — https://thenextweb.com/news/apple-third-generation-foundation-models-afm [S]
5. Gemini: A Family of Highly Capable Multimodal Models — Google DeepMind — 2023 — https://arxiv.org/abs/2312.11805 [N]
6. Gemini Nano / AICore — Android Developers — 2025 — https://developer.android.com/ai/gemini-nano [P]
7. Private Cloud Compute: A new frontier for AI privacy in the cloud — Apple Security Research — 2024 — https://security.apple.com/blog/private-cloud-compute/ [N]
8. Security research on Private Cloud Compute — Apple Security Research — 2024 — https://security.apple.com/blog/pcc-security-research/ [P]
9. Apple Shares PCC Virtual Research Environment, Provides Bounties — MacRumors — 2024 — https://www.macrumors.com/2024/10/24/apple-private-cloud-compute-security-info/ [S]
10. Apple extends Private Cloud Compute to third-party data centers — Help Net Security — 2026 — https://www.helpnetsecurity.com/2026/06/10/apple-private-cloud-compute-google-cloud-expansion/ [S]
11. Apple's Private AI Will Run on Google's Servers — MacRumors — 2026 — https://www.macrumors.com/2026/06/08/apple-private-cloud-compute-google/ [S]
12. Apple Says It Is Extending Private Cloud Compute to Google Cloud — verifiable.pro — 2026 — https://verifiable.pro/articles/apple-pcc-google-cloud/ [S]
13. Unlocking Apple's Private Cloud Compute (Dittmar, Stephan, Völkl, Hollick, Classen) — arXiv 2605.24239 — 2026 — https://arxiv.org/abs/2605.24239 [P]
14. Building Private Processing for AI tools on WhatsApp — Engineering at Meta — 2025 — https://engineering.fb.com/2025/04/29/security/whatsapp-private-processing-ai-tools/ [P]
15. Private Processing technical whitepaper — Meta — 2025 — https://ai.meta.com/static-resource/private-processing-technical-whitepaper [P]
16. Private AI Compute: our next step in building private and helpful AI — Google — 2025 — https://blog.google/technology/ai/google-private-ai-compute/ [P]
17. Google touts Private AI Compute — The Register — 2025 — https://www.theregister.com/software/2025/11/12/google-touts-private-ai-compute/1923772 [S]
18. Confidential Computing on NVIDIA Hopper GPUs: A Performance Benchmark Study — arXiv 2409.03992 — 2024 — https://arxiv.org/abs/2409.03992 [P]
19. The Serialized Bridge: LLM Serving under Blackwell GPU Confidential Computing — arXiv 2606.23969 — 2026 — https://arxiv.org/pdf/2606.23969 [S]
20. Hacking TEEs in server infrastructure (WireTap, Battering RAM) — Kaspersky — 2025 — https://www.kaspersky.com/blog/wiretap-battering-ram-tee-attacks/54598/ [S]
21. USD 50 hacking kit breaks Intel and AMD chip defenses — TechRadar — 2025 — https://www.techradar.com/pro/security/battering-down-the-doors-usd50-hacking-kit-is-enough-to-break-intel-and-amds-toughest-chip-defenses [S]
22. More information on encrypted memory frameworks — Intel — 2025 — https://www.intel.com/content/www/us/en/developer/articles/news/more-information-encrypted-memory-frameworks.html [P]
23. New attack targets DDR5 memory to steal keys from Intel and AMD TEEs — SecurityWeek — 2025 — https://www.securityweek.com/new-attack-targets-ddr5-memory-to-steal-keys-from-intel-and-amd-tees/ [S]
24. TEE.fail attack breaks confidential computing on Intel, AMD, NVIDIA — BleepingComputer — 2025 — https://www.bleepingcomputer.com/news/security/teefail-attack-breaks-confidential-computing-on-intel-amd-nvidia-cpus/ [S]
25. Building end-to-end security for Messenger — Engineering at Meta — 2023 — https://engineering.fb.com/2023/12/06/security/building-end-to-end-security-for-messenger/ [P]
26. Labyrinth 1.1 — Engineering at Meta — 2026 — https://engineering.fb.com/2026/05/11/security/labyrinth-1-1/ [P]
27. WhatsApp's Signal Protocol integration is now complete — Signal — 2016 — https://signal.org/blog/whatsapp-complete/ [N]
28. WhatsApp crosses 3 billion monthly users — Nairametrics — 2025 — https://nairametrics.com/2025/05/01/whatsapp-crosses-3-billion-monthly-users-as-meta-doubles-down-on-ai-strategy [S]
29. Signal statistics — bitsfrombytes — 2025 — https://bitsfrombytes.com/signal-statistics/ [S]
30. iMessage with PQ3 — Apple Security Research — 2024 — https://security.apple.com/blog/imessage-pq3/ [N]
31. End-to-end encrypted RCS messaging begins rolling out today in beta — Apple Newsroom — 2026 — https://www.apple.com/newsroom/2026/05/end-to-end-encrypted-rcs-messaging-begins-rolling-out-today-in-beta/ [P]
32. UK tribunal confirms Apple received a technical capability notice — Security.io — 2026 — https://www.security.io/articles/2026/11/20/uk-apple-technical-capability-notice [S]
33. UK Tribunal Confirms Apple Received Technical Capability Notice — Securities.io — 2026 — https://www.securities.io/uk-tribunal-confirms-apple-received-technical-capability-notice/ [S]
34. Apple encryption order: tribunal forces UK to confirm secret notice — London Journal — 2026 — https://londonjournal.co.uk/2026/11/22/apple-encryption-order-tribunal/ [S]
35. Apple enables Enhanced Visual Search by default — The Register — 2025 — https://www.theregister.com/2025/01/03/apple_enhanced_visual_search/ [S]
36. Enhanced Visual Search and Apple privacy — 9to5Mac — 2025 — https://9to5mac.com/2025/01/14/enhanced-visual-search-apple-privacy/ [S]
37. Privacy of Photos app's Enhanced Visual Search — Schneier on Security — 2025 — https://www.schneier.com/blog/archives/2025/01/privacy-of-photos-apps-enhanced-visual-search.html [S]
38. Combining Machine Learning and Homomorphic Encryption in the Apple Ecosystem — Apple ML Research — 2024 — https://machinelearning.apple.com/research/homomorphic-encryption [P]
39. Bootstrapping for HElib (Halevi & Shoup), citing Gentry-Halevi — Eurocrypt 2015 — https://www.iacr.org/archive/eurocrypt2015/90560206/90560206.pdf [P]
40. Implementing Gentry's Fully-Homomorphic Encryption Scheme — IACR ePrint 2010/520 — https://eprint.iacr.org/2010/520 [P]
41. FHEW: Bootstrapping Homomorphic Encryption in less than a second — IACR ePrint 2014/816 — https://eprint.iacr.org/2014/816 [N]
42. Faster Fully Homomorphic Encryption: Bootstrapping in less than 0.1 Seconds — IACR ePrint 2016/870 — https://eprint.iacr.org/2016/870 [N]
43. Fully Homomorphic Encryption in 2026: What Ships and What Is Still Hype — wavect — 2026 — https://wavect.io/blog/fully-homomorphic-encryption-practical-2026/ [S]
44. FHECore: Rethinking GPU Microarchitecture for FHE — arXiv 2602.22229 — 2026 — https://arxiv.org/pdf/2602.22229 [S]
45. Census Bureau Sets Key Parameters to Protect Privacy in 2020 Census Results — US Census Bureau — 2021 — https://www.census.gov/newsroom/press-releases/2021/2020-census-key-parameters.html [P]
46. Assessing the 2020 Census: Final Report — National Academies — 2023 — https://www.nationalacademies.org/read/27150/chapter/23 [P]
47. Privacy Loss in Apple's Implementation of Differential Privacy on MacOS 10.12 — Tang et al. — 2017 — https://arxiv.org/abs/1709.02753 [P]
48. VaultGemma: The world's most capable differentially private LLM — Google Research — 2025 — https://research.google/blog/vaultgemma-the-worlds-most-capable-differentially-private-llm/ [P]
49. VaultGemma technical report — arXiv 2510.15001 — 2025 — https://arxiv.org/abs/2510.15001v2 [P]
50. NIST SP 800-226 — NIST — 2025 — https://csrc.nist.gov/pubs/sp/800/226/final [P]
51. Federated Learning: Collaborative Machine Learning without Centralized Training Data — Google Research — 2017 — https://research.google/blog/federated-learning-collaborative-machine-learning-without-centralized-training-data/ [N]
52. Secure Multiparty Computation Goes Live — IACR ePrint 2008/068 — https://eprint.iacr.org/2008/068 [N]
53. Opening up 'Zero-Knowledge Proof' technology to promote privacy in age assurance — Google — 2025 — https://blog.google/technology/safety-security/opening-up-zero-knowledge-proof-technology-to-promote-privacy-in-age-assurance/ [P]
54. google/longfellow-zk — GitHub — 2025 — https://github.com/google/longfellow-zk [P]
55. Commission releases enhanced second version of the age verification blueprint — European Commission — 2025 — https://digital-strategy.ec.europa.eu/en/news/commission-releases-enhanced-second-version-age-verification-blueprint [P]
56. Blueprint for an age verification solution (factpage) — European Commission — 2026 — https://digital-strategy.ec.europa.eu/en/factpages/blueprint-age-verification-solution-help-protect-minors-online [P]
57. Regulation (EU) 2024/1183 — EUR-Lex — 2024 — https://eur-lex.europa.eu/eli/reg/2024/1183/oj [N]
58. EUDI Wallet Day One: Uneven Readiness and Credential Bribery Risk — Cloud Security Alliance — 2026 — https://labs.cloudsecurityalliance.org/research/csa-research-note-eudi-wallet-deadline-credential-bribery-20/ [S]
59. EUDI wallet map — Partisia — 2026 — https://www.partisia.com/resources/eidas/ [S]
60. Fawkes — USENIX Security — 2020 — https://www.usenix.org/conference/usenixsecurity20/presentation/shan [N]
61. Data Poisoning Won't Save You From Facial Recognition — arXiv 2106.14851 — https://arxiv.org/abs/2106.14851 [N]
62. Adversarial Perturbations Cannot Reliably Protect Artists From Generative AI — arXiv 2406.12027 — https://arxiv.org/abs/2406.12027 [N]
63. MCP Specification — Authorization (2025-06-18) — https://modelcontextprotocol.io/specification/2025-06-18/basic/authorization [N]
64. Update on Recall security and privacy architecture — Microsoft — 2024 — https://blogs.windows.com/windowsexperience/2024/09/27/update-on-recall-security-and-privacy-architecture/ [N]
65. AI Agents Enable Mass Profiling (preprint; via sibling 03-agents, AGT-16) — 2026 — https://arxiv.org/html/2612.02638v1 [X]

## Revision note (remediation pass)

Date: 18 December 2026. Basis: 25 live WebSearch queries. WebFetch was blocked for arxiv.org and machinelearning.apple.com.

**Status relabelling.**

- 35 of the original 36 claims were labelled `analytical_inference` as unverified recall. Now:
  - 15 original claims are `confirmed_fact`, from live search evidence;
  - 16 are `corroborated`: either press-only evidence, or not re-searched but agreed by the fact-checker;
  - 4 remain `analytical_inference`: PET-10, PET-18, PET-35 and PET-36, which are genuine syntheses;
  - PET-34 stays an `estimate`, with confidence lowered to low and an n = 3 caveat.
- The "[Unverified background recall]" prefixes were removed. Each claim now carries a `verification_basis` field.

**Corrections applied from the fact-check (`ledger/08-pets.verification.json`):**

- **PET-11:** Labyrinth is described as Meta's own E2EE *storage* protocol, not a Signal derivative. Labyrinth 1.1 (May 2026) added.
- **PET-21:** Apple's daily ε corrected from 14 to **16**, per the Tang et al. abstract. Secondary figures noted.
- **PET-20:** epsilon note added: 19.61 is a zCDP ε-equivalent.
- **PET-35:** wording corrected. Metadata-protecting PETs exist (OHTTP, sealed sender, mixnets) but are less widely deployed.
- **PET-04:** "enforceable guarantees" added to the five PCC requirements.
- **PET-06:** source_type changed from peer_reviewed to other (preprint). Average below 9% and H200 caveat added.
- **PET-14:** ADP and UK caveat added.
- **PET-16:** units caveat added: recrypt vs gate bootstrap.
- **PET-24:** Prio/DAP examples added.
- **PET-36:** updated for AFM 3, the three provider private clouds, Blackwell overhead and ZK latency.
- **Maturity matrix:** MPC TRL 7→9 and adoption 5→7; ZK TRL 7→8; FHE-narrow TRL 8→9; the anti-FR row is noted as rated on efficacy; the DP-LLM row is restricted to models of at least 1B parameters.

**New claims (PET-37 to PET-48):**

| Claim | Topic |
|---|---|
| PET-37 | Apple AFM 3, June 2026: 20B sparse on-device model, Google collaboration |
| PET-38 | PCC on Google Cloud: Blackwell, TDX, Titan; attestation-tool gap |
| PET-39 | Independent PCC measurement paper (arXiv 2605.24239) |
| PET-40 | Meta WhatsApp Private Processing (April 2025) |
| PET-41 | Google Private AI Compute (November 2025), including the NCC Group finding |
| PET-42 | ADP withdrawn in the UK (February 2025); still unavailable in November 2026 |
| PET-43 | IPT ruling on the Apple TCN (19 November 2026) |
| PET-44 | Enhanced Visual Search default-on controversy |
| PET-45 | Blackwell confidential-computing overhead, 13-22% |
| PET-46 | EUDI wallet status at the deadline (disputed) |
| PET-47 | Signal user scale |
| PET-48 | FHE acceleration, 2025-26 |

**Updated with 2026 facts:**

- PET-15: RCS E2EE beta from 11 May 2026.
- PET-25: Longfellow ZK released 3 July 2025.
- PET-26: blueprint v2 (October 2025); app "technically ready" by April 2026.
- PET-27: deadline of about 24 December 2026; private-sector acceptance about December 2027.

**Datasets:**

- `pet_maturity_matrix` restructured: series in {trl, overhead_log10, adoption_0_10}, x = technology, with an explicit rubric. Rows added for Meta/Google private clouds, GPU confidential computing split into H100 and Blackwell, and RCS E2EE.
- `fhe_bootstrapping_trend_unverified` renamed to `fhe_bootstrapping_trend`, with per-row statuses and a 2026 GPU row added.
- `e2ee_milestones_unverified` renamed to `e2ee_milestones`, with an RCS 2026 row added. The WhatsApp user count moved to a new dataset, `e2ee_messenger_scale` (WhatsApp, Signal), fixing the unit mismatch.
- New dataset `dp_epsilon_examples`.
- No dataset row was removed. Rows that could not be live-checked stay with status `corroborated` and are explained in their notes.

**Still open:**

- Australia-specific PET policy (age-assurance trial, TOLA).
- Not re-searched in this pass, so still not re-checked against primaries: PET-02, 04, 12, 14, 17, 23, 24 and 28-32.
