# 8. Privacy-Preserving Intelligence

Earlier chapters showed that AI has removed most of the cost of *interpreting* information. This chapter asks the reverse question: can people have the benefits of advanced AI without handing their personal data to whoever runs the model? It rates the privacy-enhancing technologies (PETs) that matter for AI on maturity, overhead, adoption and the kind of guarantee they give, asks whether privacy can move from institutional promise to technical enforcement, and sets out the combination the evidence supports.

The short answer is that privacy can be made technically enforceable *channel by channel*, for data in someone's custody. No technology reaches inference from data that is already public, or what an authorised recipient does with data after receiving it [PET-35]. That gap is where most of the retroactive exposure described earlier in this report sits, and closing it is a task for law, which Chapter 9 takes up.

## 8.1 How the technologies are rated

Each technology is rated on four measures. They are structured analyst judgements from the privacy-technology workstream, revised after independent fact-checking and the remediation audit. They are not measurements.

- **Technology readiness level (TRL, 1–9)** measures deployment maturity. A 9 means operational use at scale, 7–8 means limited or beta deployment, and 4–6 means a validated prototype. TRL does not measure security strength. The one exception is anti-face-recognition cloaking, which is rated on efficacy because its software ships but does not work durably.
- **Overhead** is the compute or latency multiplier against the same computation on unprotected data.
- **Adoption (0–10)** is an ordinal reach score: 10 means three billion or more users by default, 9 about one billion, 8 about 100 million, 7 about 10 million, 6 about one million, 5 about 100,000, 3 pilots or research releases, and 1 laboratory only.
- **Enforceability** takes one of three values. *Technical* means the guarantee holds even if the operator wants to break it. *Hybrid* means it is technical but conditional on hardware roots of trust, attestation or parameter choices. *Institutional* means it rests on a promise, a contract or the law.

![Fig. 13 — Privacy-enhancing technology maturity matrix, 2026: readiness, compute overhead against plaintext and adoption for 18 technologies. Source: canonical pet_maturity_matrix dataset (privacy-technology workstream, remediation pass and audit); ratings are structured judgements, not measurements.](../charts/fig13_pet_maturity_matrix.png)

## 8.2 On-device AI

The cheapest strong guarantee is not to compute on personal data remotely at all [PET-36]. Apple's 2025 on-device model had about 3 billion parameters and handed harder requests to a server model on Private Cloud Compute [PET-01]. In June 2026 Apple announced a third-generation model family, reported as five models with two on-device, which it says were "custom-built in collaboration with Google". The event is confirmed. The reported size of the larger on-device model, about 20 billion sparse parameters stored in flash, could not be verified in the remediation audit and is treated here as indicative only [PET-37]. Google's Gemini Nano models were 1.8 and 3.25 billion parameters in the Gemini 1.0 report [PET-02]. They run through Android's AICore service, which enforces per-app quotas and is limited to supported devices [PET-03].

On-device inference rates TRL 9 and adoption 8.5, with essentially no privacy overhead. It addresses provider and cloud access to personal context. Its cost is a capability gap, and the most demanding requests still escalate to the cloud [PET-38]. The adoption barriers are hardware, since capable models need recent devices, and that residual gap. On-device processing stops the provider *observing* inputs. It does not limit what the model *infers*, and whether inferences stay local depends on the operating-system vendor, app permissions and telemetry (inference).

## 8.3 End-to-end encryption

End-to-end encryption (E2EE) of messaging is the most mature PET in the evidence base. WhatsApp completed its Signal Protocol rollout in April 2016 [PET-12] and reports more than 3 billion monthly users, a company self-report [PET-13]. Messenger made E2EE the default from December 2023 [PET-11], and iMessage, encrypted since 2011, added post-quantum protection in 2024 [PET-14]. Signal reportedly has 70–100 million monthly users (unverified) [PET-47]. Cross-platform RCS encryption between iPhone and Android, based on the MLS standard, entered beta on 11 May 2026. It works only when every participant's carrier supports it, covers content but not metadata, and was still labelled beta in October 2026 [PET-15].

E2EE rates TRL 9, adoption 10 and roughly 1x overhead. It addresses the provider and the network reading content in transit, and it is technically enforced. Its gaps are well defined. Metadata needs separate and less widely deployed PETs, such as oblivious HTTP relays, sealed sender, mixnets and Tor [PET-35]. Backups are a second gap: Messages in iCloud sits in standard iCloud Backup, which Apple can read unless Advanced Data Protection (ADP) is switched on [PET-14]. Compromised endpoints are a third. AI features that need plaintext must run on the device or in an attested enclave.

The binding constraint on E2EE is now political rather than technical. Apple withdrew ADP for UK users in February 2025 after a technical capability notice under the Investigatory Powers Act, and ADP was still unavailable there in late November 2026 [PET-42; FOR-36]. On 19 November 2026 the Investigatory Powers Tribunal ruled that the government could not keep secret the fact that it had served the notice. The ruling was procedural, the notice's contents remain undisclosed, and a substantive hearing is reported for 2027 [PET-43].

## 8.4 Confidential computing and the private AI clouds

Cryptographic computation on encrypted data is still too slow for large models (section 8.5), so all three large consumer-AI providers have adopted designs based on trusted execution environments (TEEs). These are hardware-isolated enclaves whose software can be remotely attested [PET-36].

| Design | Launched | Principal claims | Independent scrutiny |
|---|---|---|---|
| Apple Private Cloud Compute | June 2024 | Stateless computation, enforceable guarantees, no privileged runtime access, non-targetability, verifiable transparency; devices send data only to nodes whose software appears in a public transparency log [PET-04] | Security guide, research environment, selected source and a bounty of up to USD 1 million [PET-05]; a 2026 academic measurement found behaviour consistent with statelessness (preprint, unverified) [PET-39] |
| PCC on Google Cloud | June 2026 (beta) | Only the most demanding requests; NVIDIA Blackwell confidential computing, Intel TDX CPUs, Google Titan chips; protections phased in during the beta [PET-38] | Apple's research tool reportedly could not yet parse these attestations [PET-38] |
| Meta Private Processing (WhatsApp) | April 2025 | Confidential virtual machine; requests encrypted to the enclave; no retention after the session; measurements checked against a third-party ledger [PET-40] | Meta's own claims; no independent verification found [PET-40] |
| Google Private AI Compute | November 2025 | Gemini on TPUs in Titanium Intelligence Enclaves; AMD-based CPU TEE; ephemeral sessions; IP-blinding relay [PET-41] | NCC Group found a timing side channel in the relay, rated low risk by Google; the TPU platform has had less scrutiny than CPU TEEs [PET-41] |

The overhead is small. An industry-affiliated preprint measured confidential-computing overhead on NVIDIA H100 at under 7% for most typical LLM queries [PET-06]. A single 2026 study, unverified here, reports 13–22% throughput loss for dense-model decoding on Blackwell B300 [PET-45]. The private clouds rate TRL 7–8 and adoption 7–8. They address a remote operator reading prompts and retaining them after a session. Their enforceability is hybrid: technical against the operator's software and staff, but conditional on the hardware.

### The 2025 physical attacks

Three academic attacks in 2025 showed how conditional that is. Each placed a cheap interposer on the memory bus of a server to which the attacker had physical access.

| Attack (2025) | Memory type | Approximate cost | What it broke |
|---|---|---|---|
| Battering RAM | DDR4 | under USD 50 | Arbitrary read and write of Intel SGX enclave memory; AMD SEV-SNP attestation undermined, with sources differing on extent [PET-07] |
| WireTap | DDR4 | about USD 500–1,000 | SGX attestation keys, via deterministic memory encryption; confirmed in an Intel advisory, with no CVE issued [PET-08] |
| TEE.Fail | DDR5 | under USD 1,000 | Keys, including attestation keys from fully updated machines, extracted from Intel TDX and AMD SEV-SNP; researchers say forged attestation can compromise NVIDIA GPU confidential computing [PET-09] |

Intel and AMD treat physical attacks as out of scope, and AMD said it has no plans to mitigate TEE.Fail [PET-09]. TEEs therefore give strong protection against a remote or software-level cloud operator, but not against an adversary with physical access to the host, including a malicious or coerced insider [PET-10]. An extracted attestation key lets a compromised node impersonate a genuine one, which undermines the verifiability private clouds rely on, and Apple's Google Cloud nodes use the hardware class TEE.Fail targeted [PET-10]. The fact-checker adds that memory-integrity protection or randomised encryption could change this [PET-10]. The fair description of 2026 private AI clouds is "verifiable but physically breakable" [PET-36]: a real improvement on a privacy policy, not a mathematical guarantee.

## 8.5 Cryptographic and statistical techniques

**Differential privacy (DP)** adds calibrated noise so that released statistics reveal little about any one person. It is mature for statistics but contested in its parameters. The 2020 US Census used a total budget equivalent to ε = 19.61, and the National Academies noted that the protection actually realised at such values is hard to know [PET-20]. Apple's early telemetry allowed a privacy loss of up to 16 per day across four uses [PET-21]. NIST finalised guidance on evaluating DP claims in March 2025 [PET-33]. Google's 1-billion-parameter VaultGemma was trained with ε ≤ 2 at the sequence level, with utility Google compares to non-private models from about five years earlier [PET-22]. DP for statistics rates TRL 9; DP training of billion-parameter models rates TRL 6, at an analyst-estimated 5–10x compute plus that utility lag. DP limits what can be learned about a person's *participation* in a dataset. It does not stop a population-level inference from being applied later to an individual who is observed (inference).

**Federated learning (FL) and secure multiparty computation (MPC)** keep raw data distributed. Google has trained its Gboard keyboard models with FL since 2017 and has reported FL with formal DP guarantees [PET-23]. MPC has run in production since a Danish sugar-beet auction in January 2008, and later uses include wage-gap studies, advertising measurement and split-trust telemetry aggregation [PET-24]. Both rate TRL 9 for narrow uses. The analyst-estimated overheads are about 1–10x for FL and 10–1,000x for MPC. MPC's guarantee also assumes the parties do not collude. The barrier is bespoke engineering: neither is yet a general infrastructure for computation across institutions [PET-24].

**Fully homomorphic encryption (FHE)** computes directly on encrypted data. Its core operation has become orders of magnitude faster, from about half an hour per ciphertext in 2011 to under 0.1 seconds per gate in 2016, though the units differ [PET-16; PET-17], and vendors report GPU timings under a millisecond (unverified) [PET-48]. FHE is in consumer production for narrow tasks. Apple uses it for private landmark lookup and caller-ID lookup, combined with DP and an IP-hiding relay [PET-19]. General computation remains, on commonly cited estimates, roughly 10^3^–10^6^ times slower than plaintext, and private LLM inference under FHE is at research-prototype scale [PET-18]. Narrow FHE rates TRL 9; general FHE rates TRL 4 with adoption of 1. We judge private frontier-model inference under FHE unlikely before the 2030s without volume FHE accelerators (forecast).

**Zero-knowledge (ZK) proofs** let a person prove a predicate, such as being over 18, without revealing anything else. Google open-sourced its Longfellow ZK libraries for age assurance and digital identity in July 2025 [PET-25]. The European Commission's age-verification blueprint added ZK proofs in October 2025, and the Commission described the app as technically ready in April 2026; the EFF opposes the approach [PET-26]. Proof generation for credential predicates takes sub-second to seconds on a phone [PET-36]. ZK credentials rate TRL 8 and adoption 5. They address over-disclosure in identity and age checks. Residual trust sits with the credential issuer, and with the risk that mandated checks expand identity infrastructure faster than they protect privacy.

## 8.6 Identity, storage, retention and agents

**Decentralised identity and the EU Digital Identity Wallet.** Under eIDAS 2.0, each member state must offer at least one wallet with selective disclosure by about 24 December 2026, and regulated private relying parties must accept wallets about a year later [PET-27]. Deployment lags the law. One research note reports zero certified wallets as of October 2026, with only Denmark and Italy running national wallets in production by mid-December. Trackers disagree, and the count is unverified [PET-46]. The wallet rates TRL 8, adoption 6.5 and hybrid enforceability. It addresses central identity honeypots and over-sharing.

**User-controlled storage** (personal data stores) would move custody from platforms to individuals. The evidence base contains no ledger claims on it, so its ratings (about TRL 6, adoption 2, hybrid) are low-confidence judgements.

**Retention and deletion controls** are mature as mechanisms, but most are institutional guarantees. The exceptions are stateless enclaves, whose non-retention is designed in [PET-04; PET-40]. Microsoft's redesigned Recall is opt-in, encrypted and processed inside an enclave gated by Windows Hello [PET-32]. California's Delete Request and Opt-out Platform (DROP), which sends one deletion request to every registered broker, is the one operating retroactive remedy at scale [COR-14]. Its effectiveness is self-reported and unaudited [COR-21], contrary reporting is unverified [COR-23], and enrolment reached only about 1.4–1.5% of Californians by December 2026 [FOR-16] (Chapter 9 gives detail). Deletion acts on stored records, not on inference from fresh observation [COR-42]. Retention control matters because retained data is the raw material for future re-analysis. Minimisation is the only defence against inference capability that does not yet exist: data never collected cannot be re-analysed by a better model later (inference).

**Agent permissions and personal AI agents.** The Model Context Protocol's authorisation specification binds tokens to a specific server under OAuth 2.1. It standardises scoped access but "does not limit what an authorized agent does with the data it receives" [PET-31]. Agents are also exposed to hijacking: NIST red-team attacks raised agent hijacking success from 11% to 81% [AGT-36]. One evaluation reportedly found 30 privacy vulnerabilities across eight browser agents, seven of which send page state to off-device models (unverified) [AGT-40]. Hosted assistants keep long memories: ChatGPT memory draws on all past chats [AGT-41]. Agents can also identify people nobody asked about; on one benchmark an agent named the correct person in 16 of 20 cases when no re-identification was requested [AGT-14]. Agents that act as privacy fiduciaries, filing rights requests for their users, remain unevaluated [SOV-32]. Permission controls rate TRL 6; privacy-preserving personal agents, built from on-device models, attested cloud and scoped tools, rate about TRL 5. A personal agent with broad read access is a new single point of aggregation, protected at best from its provider but not from its own misuse or hijacking.

**Anti-face-recognition cloaks** illustrate why user-side tools fail against retroactive analysis. Fawkes reported 95%+ protection against commercial face-recognition services at release [PET-28]. Later work showed that adaptive training and future models defeat such cloaks [PET-29], and that low-effort methods bypass comparable art-protection tools [PET-30]. The user commits to a perturbation once, while the attacker can retrain indefinitely.

## 8.7 The architectures compared

Table 8.1 brings the assessments together. Its last column states the kind of guarantee each architecture gives.

**Table 8.1 — Privacy-preserving architectures: threat addressed, maturity, overhead, adoption and enforceability (2026)**

| Architecture | Threat actually addressed | TRL | Overhead | Adoption (0–10) | Enforceability |
|---|---|---|---|---|---|
| On-device AI, ~3B dense to ~20B sparse [PET-01; PET-03; PET-37] | Provider and cloud access to personal context | 9 | ~1x; the cost is capability | 8.5 | Technical |
| Default E2EE messaging [PET-11; PET-12; PET-13; PET-15] | Provider and network reading content in transit | 9 | ~1x | 10 | Technical (content only, not metadata or backups) |
| TEE private AI cloud (PCC, Private Processing, Private AI Compute) [PET-04; PET-05; PET-38; PET-40; PET-41] | Remote operator reading prompts; retention after a session | 7–8 | ~1.07x (H100) to ~1.2x (B300) [PET-06; PET-45] | 7–8 | Hybrid |
| Differential privacy, statistics and telemetry [PET-20; PET-21; PET-33] | Re-identification from released aggregates | 9 | ~1x compute; the cost is accuracy | 9 | Technical given ε (often high) |
| DP in LLM training [PET-22] | Memorisation and extraction of training data | 6 | ~5–10x plus ~5 years of utility lag | 3 | Technical given ε |
| Federated learning with DP [PET-23] | Central collection of raw training data | 9 | ~1–10x | 9 | Hybrid |
| MPC, narrow uses [PET-24] | Any single party seeing joint inputs | 9 | ~10–1,000x | 7 | Technical (non-collusion assumption) |
| ZK credentials [PET-25; PET-26] | Over-disclosure in identity and age checks | 8 | Large relative, sub-second absolute | 5 | Technical (issuer trust) |
| FHE, narrow (private lookup) [PET-19; PET-44] | Server learning the query | 9 | ~10^2^–10^4^x | 8.5 | Technical |
| FHE, general or LLM [PET-18; PET-48] | Server learning anything | 4 | ~10^4^–10^6^x | 1 | Technical in principle |
| EUDI wallet [PET-27; PET-46] | Central identity honeypots; over-sharing | 8 | ~1x | 6.5 | Hybrid |
| Agent permissions (MCP OAuth) [PET-31] | Over-broad token scope | 6 | ~1x | 6 | Hybrid; nothing after authorisation |
| Retention and deletion controls [PET-04; PET-32; COR-14; COR-15; COR-21] | Retroactive re-analysis of retained data | 9 (mechanism) | ~1x | 6 | Institutional (stateless TEEs are hybrid) |
| User-controlled storage (no ledger evidence) | Platform custody | ~6 (judgement) | ~1x | ~2 (judgement) | Hybrid |
| Privacy-preserving personal agents [PET-31; PET-32; AGT-36; AGT-40] | Provider access; partial defence against agent leakage | 5 | ~1–1.2x | 3 | Hybrid |
| Anti-face-recognition cloaks [PET-28; PET-29; PET-30] | Face search on published photos | 4 (efficacy) | One-off | 6 | Technical but defeated by later models |

*Source: retroactive-exposure, architecture and governance synthesis, §2.2, built on the canonical PET maturity matrix. TRL, adoption and enforceability are structured judgements. PET-37, PET-45, PET-46, PET-48 and AGT-40 are unverified.*

## 8.8 From institutional promises to enforceable guarantees

Can privacy move from institutional promises to technically enforceable guarantees? Layer by layer, the answer is yes for most channels and no for the two that matter most for AI.

**Table 8.2 — Which layers of a personal-data system can be enforced technically**

| Layer | Technically enforceable? | Residual trust |
|---|---|---|
| Content in transit | Yes [PET-12; PET-13] | Endpoints, backups [PET-42], metadata |
| Metadata | Partly [PET-35] | Relay operators, traffic analysis |
| Compute on the device | Yes [PET-36] | Operating-system vendor, app permissions |
| Compute in the cloud, attested | Conditionally [PET-04; PET-10] | Chip vendors and physical security |
| Compute in the cloud, cryptographic | Yes in principle [PET-18] | A cost of 10^2^–10^6^x |
| Released statistics | Yes, given ε [PET-20] | Choice of ε |
| Attribute proofs | Yes [PET-25] | Issuer, mandate creep, slow rollout [PET-46] |
| Use by agents or recipients after authorisation | No [PET-31; PET-35] | Purely institutional |
| Inference from public data | No [PET-34; PET-35] | Purely legal or social |

Every mature PET protects data *in someone's custody*: on a device, in transit, in an enclave or in a released statistic. None protects against inference from data that is already public [PET-35]. When an agent using only public web sources matched three professional investigators' profiling scores at about USD 16 against USD 284 per case, in a single small-sample preprint, encryption, enclaves and FHE would have changed nothing [AGT-16; PET-34]. The same is true of linking pseudonymous accounts to real identities [AGT-07], of re-identifying anonymised interview transcripts with ordinary models and web search [AGT-11], and of unrequested identification [AGT-14]. Historical photos, posts and public records are already out of custody, which is why retroactive exposure sits almost entirely outside the reach of PETs.

<div class="callout"><strong>Key finding.</strong> Privacy can be made technically enforceable per channel: content in transit, computation on the device, attested cloud computation, released statistics and attribute proofs. It cannot be made enforceable system-wide. No PET reaches inference from public data or use after authorisation [PET-35; PET-31], and those two gaps are where AI's new capability operates.</div>

Two further cautions apply. First, deploying a PET is not the same as obtaining consent. Apple's homomorphically encrypted Enhanced Visual Search shipped switched on by default and drew criticism for exactly that reason [PET-44]. Second, states can switch PETs off, jurisdiction by jurisdiction, as the UK capability notice showed [PET-42; PET-43]. A technical guarantee holds against the operator only if the law lets the operator offer it.

## 8.9 The recommended stack

Taking intelligence, convenience, security and control together, the best combination available in late 2026 is a layered one. The ordering is our inference from the assessments above.

1. **On-device by default.** Run personal-context AI on the device wherever capability allows. This is the cheapest strong guarantee [PET-36].
2. **An attested, stateless private cloud for overflow.** Route only the requests that need it, to nodes whose binaries are publicly inspectable and listed in a transparency log [PET-04; PET-38]. Accept the physical-attack residual and monitor it [PET-10].
3. **E2EE for content and backups,** with metadata-protecting relays where available [PET-14; PET-19; PET-35].
4. **Short retention as a technical default,** with statelessness built in rather than promised [PET-04; PET-40].
5. **Scoped, logged and revocable agent permissions,** plus purpose-binding. Purpose-binding does not yet exist technically and must for now be supplied by law [PET-31].
6. **ZK credentials for identity and age checks,** instead of document uploads or face scans [PET-25; PET-26].
7. **DP and federated learning for learning across users** [PET-22; PET-23].

Layers 1, 3 and 6 are technically enforceable today. Layer 2 is hybrid, and layer 7 is technical given the choice of ε for DP but hybrid for federated learning. Layers 4 and 5 still depend on institutions. Nothing in the stack addresses inference from public data.

![Fig. 14 — Centralised versus privacy-preserving AI architectures: in the status quo every data flow rests on an institutional promise, while the privacy-preserving stack enforces protection per channel but leaves public-web inference unprotected. Source: conceptual diagram; readiness levels from the audited PET maturity matrix (Fig. 13 and Table 8.1).](../charts/fig14_architectures.png)

The economics explain the market's choices. Cryptographic remote computation costs two to six orders of magnitude; attestation costs about 1.0–1.2x but inherits hardware-vendor trust, and all three large consumer-AI providers chose it [PET-36]. The stack therefore costs little capability, with single-digit to low-double-digit percentage overheads on the layers that carry most traffic [PET-06; PET-36]. In engineering terms, privacy and advanced intelligence are not fundamentally in conflict. The conflict lies with business and state models built on data held in custody, and with inference from data that has already left it. Both are governance questions, taken up in the next chapter.
