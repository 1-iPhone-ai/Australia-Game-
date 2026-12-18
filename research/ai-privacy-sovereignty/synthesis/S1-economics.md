# S1. The Economics of Intelligence and Surveillance

*Synthesis brief, sections 4 and 6 · Prepared 18 December 2026 · Evidence base: dossiers 01–11, claim-verification ledger, canonical dataset. Machine-readable companion: `S1-economics.json`.*

## Summary

The economic answer to the research question is narrower than the claim in the prompting video, but it is still serious. Most collection, storage and observation was cheap well before 2023. What AI has removed is the last expensive step: interpreting what has been collected. Before AI, privacy rested on two kinds of protection. One was legal and normative: rights, warrants and consent. The other was economic friction: nobody could afford to listen to, read or watch everything. AI is dismantling the second kind much faster than the first.

Across the tasks with measured end-to-end comparisons, machine interpretation is about 11x to 100x cheaper than human labour [AGT-17; AGT-16; ECO-28]. Ratios of several hundred to over a thousand appear only in estimates that assume task sizes and analyst hours [ECO-45], or in pure transcription at list prices [ECO-44]. The price of a fixed level of model capability keeps falling; 3x to 5x a year is the defensible planning range for the mature capability surveillance uses [ECO-04; ECO-08], with 13x a year as an upper bound [ECO-03]. The money that pays for surveillance sits overwhelmingly with firms and states. The remedies that reach individuals are a fraction of one per cent of the related revenue. So falling inference cost does create a structural incentive to *interpret* a much larger share of already-collected data. But compute is now a small share of what a surveillance programme costs, so further price falls change programme economics far less than the headline rates suggest (Section 4.1). Whether *collection* and *action* also expand depends mainly on law, data access, error rates and the human cost of acting. Price is no longer the main factor. *(Summary revised after red-team review; see Post-review revisions.)*

How evidence is labelled in this brief: verified prices and peer-reviewed measurements are "demonstrated". Single unreplicated demos are "demo". Analyst arithmetic on sourced unit prices is "estimate". Extrapolations are "forecast". Claims the ledger marks `unverifiable` or `not_checked` are flagged where they are used.

---

## 1. The declining cost of intelligence extraction

### 1.1 The underlying price curve

Over the past five years, the price of a *fixed level* of language-model capability has fallen by roughly an order of magnitude a year:

- Epoch AI's March 2025 analysis found declines of 9x to 900x a year, depending on the benchmark threshold [ECO-01]. GPT-4-level performance on PhD-level science questions fell about 40x a year [ECO-02].
- Epoch's September 2026 study averaged five benchmarks and found about 47% a quarter, or roughly 13x a year [ECO-03].
- a16z's "LLMflation" series found about 10x a year (1,000x over three years at GPT-3 level) [ECO-05].
- Stanford's AI Index measured a more-than-280-fold fall at GPT-3.5 level between November 2022 and October 2024 [ECO-06].

These are all *estimates* of price at constant capability. They measure different slices of the market, so they should not be collapsed into a single rate.

Two qualifications matter for surveillance economics.

**Most surveillance runs on the slower-falling part of the curve.** Epoch finds the decline is fastest for capability that has just reached the frontier (about 66% a quarter, ~75x a year). It slows to about 32% a quarter (~4.7x a year) two years after that capability first appears [ECO-04]. Most mass-surveillance workloads use mature, commodity capability: transcription, entity extraction, attribute guessing and summarisation. The defensible forward rate for that work is therefore the lower one. The ledger's corrected forecast puts the further fall over two years at ~20x to ~100x, not ~100x+ [ECO-48, forecast].

**Only part of the decline comes from better algorithms.** MIT FutureTech puts pure algorithmic efficiency at about 3x a year. The rest comes from hardware and price competition. The same work finds that the cost of *running frontier models* per task has risen by 3x–18x a year, because reasoning models use many more tokens [ECO-08].

Commodity interpretation is therefore collapsing in price, while bespoke frontier reasoning about a single target is not. The new flagship model behind the prompting video, GPT-6.3 Astra, is priced at USD 8 per million input tokens and USD 40 per million output [MMA-02]. That is 80x the input price of Gemini 2.5 Flash-Lite [ECO-12] (8 / 0.10 = 80).

### 1.2 The cost ladder

The table sets out unit costs for surveillance tasks, from observation (turning signals into text) through inference (attributes and identity) to the full investigative product. Unless noted, human costs use US Bureau of Labor Statistics (BLS) median wages without overhead: court reporters at USD 32.36/h [ECO-21] and police at USD 37.15/h [ECO-22]. Fully loaded human costs would widen every ratio. "Ratio" is human cost divided by AI cost.

| # | Task (unit) | Human cost (USD) | AI cost (USD) | Ratio (central; range) | Evidence status | Claim IDs |
|---|---|---|---|---|---|---|
| 0 | *Pre-AI anchor:* location tracking, per target-hour (2014 USD) | 250–275 (5-agent foot/car pursuit) | 0.04–4.17 (carrier tracking, 1 month) | not AI; ~60x–6,900x (250 / 4.17 ≈ 60; 275 / 0.04 ≈ 6,875) | Historical estimate | ECO-23, ECO-25 |
| 1 | Transcribe 1 h of speech | 119.40 (Rev); 97–129 in-house (3–4 h × 32.36) | 0.36 (whisper-1); 0.18–1.44 across APIs | **332x**; 67x–719x | Demonstrated (verified list prices); observation | ECO-15, ECO-16, ECO-18, ECO-19, ECO-20, ECO-21, ECO-44 |
| 2 | Analyse a 1 h transcript into a profile | 55.73–75 (1.5 analyst-h, assumed) | 0.002–0.14 (Flash-Lite to GPT-5 with reasoning) | **~1,600x** (55.73 / 0.035); ~400x–37,500x | Estimate (verified prices; task size and analyst hours assumed) | ECO-45 |
| 3 | Review 1 h of video (observation layer) | ≥55.73 (1.5 h × 37.15) | 0.19–0.39 (Gemini 2.5 Flash); ~6 (Rekognition); ~8.32 (Astra input only, derived) | **~143x** (55.73 / 0.39); ~7x–293x | Estimate; identification adds error and needs reference data | ECO-22, ECO-41, ECO-42, MMA-02 |
| 4 | Infer attributes from 1,000 posts | 30–37.15 (~1 h) | 0.006–0.08 | **~450x** (37.15 / 0.0825); ~360x–6,400x | Estimate (inference task) | ECO-46 |
| 5 | Attribute inference from real Reddit profiles (measured) | — | — | **100x cost, 240x time** | Demonstrated (ICLR 2024; 85% top-1 accuracy) | ECO-27, ECO-28 |
| 6 | Agentic profile of a pseudonymous user (AutoProfiler) | 30 (~1 h) | 0.59 (~30 s) | **~51x**, ~120x faster | Demonstrated in paper; **ledger: unverifiable** | AGT-06, ECO-29 |
| 7 | Deanonymise a pseudonymous account | 50–200 (hours of investigator time; dossier assumption) | 1–4 | **~50x**; 12.5x–200x | Accepted paper, snippet-verified AI cost (USENIX Sec '26); closed-world pools; human baseline assumed | ECO-30, AGT-10, AGT-07 |
| 8 | Link an interview transcript to a named scientist | no comparator | <0.50, ~4 min (25% success) | n/a | Demonstrated (single study) | AGT-11 |
| 9 | Investigator-grade case (88 questions, 7 volunteers) | 284 (professional PIs) | 16 | **17.75x** (ledger: 17.9x on unrounded means) | Preprint demo (snippet-verified, unreplicated; n = 3 investigators, 7 volunteers) | AGT-16, PET-34 |
| 10 | Full dossier (~12,800 words, 12 photos) | ~1,115 (30 h median volunteer estimate × 37.15) | ~100 | **~11x** | AI cost demonstrated; human baseline is self-estimate × wage | AGT-17 |
| 11 | Reassemble shredded documents | DARPA 2011: ~600 person-hours for 5 puzzles of >10,000 pieces | ~20 min model time + 1.5 h manual layout (4 P-4 documents) | not like-for-like | Demo; **ledger: unverifiable** | MMA-12, MMA-13 |
| 12 | Lip-reading / covered-hand PIN inference | Human lip-readers: 86–93% word error rate; human PIN observers 7.92% | Astra alone 8.2% words correct; tool pipeline 71.7%; deep-learning PIN model 30% within 3 tries | capability substitution, not cost | Demo (lip-reading, contested); demonstrated (PIN, USENIX 2022) | MMA-05, MMA-06, MMA-15, MMA-21, MMA-40 |
| 13 | Transcribe and summarise 1 h/day of speech for 1 million people for a year | ~63.9 bn (175/h) | ~135 m (0.37/h) | **~473x** | Theoretical (worked inference at list prices) | ECO-15, ECO-45; arithmetic below |

*Arithmetic for the derived rows.*

- **Row 1.** 119.40 / 0.36 = 331.7. The range is 97.08 / 1.44 = 67.4 up to 129.44 / 0.18 = 719.1, as corrected in [ECO-44].
- **Row 3.**
  - Human cost: 1.5 h × 37.15 = 55.73.
  - Astra input cost: the ~1.04M tokens per video-hour from [ECO-41] × USD 8 per million = 8.32. Audio-token surcharges and output tokens are not included.
  - Range: 55.73 / 8.32 = 6.7 up to 55.73 / 0.19 = 293.
- **Row 4.** 37.15 / 0.0825 = 450. The range is 30 / 0.0825 = 364 up to 37.15 / 0.0058 = 6,405.
- **Row 10.** 30 × 37.15 = 1,114.50, and 1,114.50 / 100 = 11.1.
- **Row 13.**
  - AI: (0.36 transcription + 0.01 small-model analysis) × 1,000,000 × 365 = 135.05m.
  - Human: 175 × 1,000,000 × 365 = 63.875bn.
  - Ratio: 63,875 / 135.05 = 473.

### 1.3 What the ladder shows

**1. The ratio shrinks as tasks get more complex.**

| Kind of task | Rows | Cost advantage of AI |
|---|---|---|
| Pure observation (transcription) and narrow inference | 1, 2, 4, 5 | Two to four orders of magnitude |
| Agentic, end-to-end investigation | 6, 7, 9, 10 | One to two orders of magnitude (~11x–50x) |

Agents spend more tokens: about 4x those of chat for a single agent and about 15x for multi-agent systems [AGT-27]. They also replace the cheapest human work least completely.

Even an 11x–18x advantage changes behaviour, because the *absolute* price matters:

| Unit | Cost |
|---|---|
| Unmasking a pseudonymous account | USD 1–4 [ECO-30] |
| Full dossier | about USD 100 [AGT-17] |

At these prices targeting no longer has to be rationed. The Lermen et al. authors make exactly this point: the risk is scale, not superhuman skill [ECO-30].

**2. Observation and inference have different economics and different error profiles.**

| | Observation (rows 1 and 3) | Inference (rows 4–7) |
|---|---|---|
| What it does | Records what was said or shown | Draws probabilistic conclusions about things nobody disclosed |
| Accuracy | Near-commodity on clean audio. Best open speech recognisers average about 5.3–5.6% word error rate on a benchmark leaderboard [MMA-38]; far-field covert audio is unmeasured in the evidence base. | Up to 85% top-1 attribute accuracy, on a curated set where human labellers could determine the attribute; not a population-wide rate [ECO-27; AGT-01]. Up to 55% (v1) or 68% (later version) recall at 90% precision for deanonymisation, in closed pools with about a quarter of targets abstained on [ECO-30; AGT-07; AGT-08]. |
| Failure modes | About 1% of Whisper transcripts contained hallucinated sentences, 38% of them harmful [MMA-39] | Accuracy figures come from pools where every target has a true match. Open-world precision would likely be lower [AGT-39]. |

The economics of inference therefore cannot be separated from the economics of error, which Section 4 takes up.

**3. Some "capabilities" are new goods rather than cheaper versions of old ones.**

- **Lip-reading at a distance.** Unaided human lip-readers have word error rates of 86–93% [MMA-21], so there was effectively no human market to undercut. The viral video claim is also mostly unverified. In a blind test Astra got 8.2% of words right on its own [MMA-05]. It reached 71.7% only when it orchestrated four specialist open-source models [MMA-06]. The viral courtside "reconstruction" cannot be checked against any ground truth [MMA-40].
- **PIN inference.** A peer-reviewed model inferred covered-hand ATM PINs 30% of the time within three attempts, against 7.92% for human observers [MMA-15]. Astra's own passcode result is a single demo with no published protocol [MMA-09]. The Verge could not reproduce it [MMA-08].

Here the right economic framing is the *price of a previously unavailable good*, not a human-versus-AI ratio. The supply curve is still immature.

**4. Persistent memory and long context turn one-off analysis into a running file.**

- Advertised context windows grew from 2,048 tokens (2020) to 1–2 million (2024) [AGT-20]. Meta claimed 10 million for Llama 4 Scout [AGT-21]. Usable context is smaller than advertised [AGT-22].
- METR's agent time horizons doubled roughly every 7 months [AGT-24]. Its Q4 2026 update estimates every ~3.6 months, with very wide intervals [AGT-25].
- ChatGPT's memory now draws on the entire chat history [AGT-41]. Astra adds a "Persistent mode" for tasks reportedly lasting up to 24 hours [MMA-01].

Economically, these features cut the *fixed* cost of building and maintaining a profile, which had previously been paid in analyst hours. They also turn the assistant itself into a store of the user's profile.

**5. Demonstrated, theoretical and speculative claims need to be kept apart.**

- **Demonstrated:** rows 1 and 5, and the price series. Row 7 is an accepted paper verified from snippets, measured in closed-world pools; row 9 is an unreplicated December 2026 preprint with three investigators and seven volunteers (labels corrected after review).
- **Estimates on verified unit prices:** rows 2–4 and 10.
- **Theoretical:** row 13 (population-scale content analysis at ~USD 135m a year). It leaves out acquisition, pipeline engineering, storage, false-positive review and legal process. It shows the marginal cost of analysis, not the cost of a programme.
- **Speculative:** the video's composite claim that combining public cameras, smart glasses, face recognition and social profiles yields "name/face/email/location/passwords/private conversations at scale". Each link has been *demonstrated in isolation*:
  - face to name and address via smart glasses [AGT-18];
  - photo geolocation [HIS-42, AGT-15];
  - pseudonym to identity [ECO-30].

  No ledger evidence prices or measures the fully chained pipeline at population scale. The "passwords" element rests on the weakest evidence in the set: one unreplicated demo [MMA-09], with the refusal comparison disputed and unverifiable [MMA-10].

---

## 2. The six-dimensional Economics of Intelligence framework applied to surveillance

**Rubric.** Each cell scores the *net effect of AI, as of end-2026, on the position of that actor* along the dimension:

| Score | Meaning |
|---|---|
| −2 | Strong, well-evidenced deterioration |
| −1 | Moderate or partly offset deterioration |
| 0 | No clear net effect, or offsetting effects |
| +1 | Moderate improvement |
| +2 | Strong, well-evidenced improvement |

Scores are analyst judgements (`analytical_inference`) based on the cited claims. They are not measurements. Criminals are not given a numerical score, in line with S2 after review: their position is **unknown; the mechanism is strongly positive; the evidence is censored**, because the ledger has no measurement of criminal revenue or prevalence and criminal use of open-weight models leaves no trace [REG-39]. The relative gain is plausibly largest for actors who began with no analytic capacity (stalkers, extortionists), for whom a $1–4 unmasking [AGT-10] or a $16–100 dossier [AGT-16; AGT-17] is a new good rather than a cheaper one.

| Dimension | Individuals | Corporations | Governments |
|---|---|---|---|
| Value Creation | +1 | +2 | +1 |
| Value Capture | −1 | +2 | +1 |
| Value Retention | −2 | +1 | +2 |
| Ownership | −1 | +1 | 0 |
| Scalability | −2 | +2 | +2 |
| Time Sovereignty | −1 | +1 | +2 |

### Value Creation

AI creates real value for individuals.

- In a call-centre study, AI assistance raised chats resolved per hour by 14–15%, with the largest gains for novices [SOV-22, SOV-23].
- Writing-task time fell about 40% while quality rose about 18% [SOV-25].
- 62% of AI-aware Americans expect AI to make life easier [SOV-09].

These gains are measured as employer-side output, not as worker independence [SOV-28]. So individuals score +1, not +2. The productivity and surveillance channels are also not separable. The largest measured gain, +34% for novice support agents [SOV-22], comes from the call-centre setting that the Commission uses to illustrate the EU's ban on workplace emotion recognition [REG-15], and inference-based scoring already prices individuals in insurance [COR-37; COR-41]. Outside the ledger, the data-externality literature (Acemoglu et al., 2022; Bergemann, Bonatti and Gan, 2022) argues that when one person's data predicts others', data is under-priced and over-shared, which is one route by which institutions capture individual gains.

Firms gain most, because AI raises the *inferential yield* of data they already hold. A model that infers income or location from text [ECO-27] makes an existing data asset more valuable at no new collection cost. US internet ad revenue rose from USD 124.6bn (2019) [COR-32] to USD 258.6bn (2024) [COR-31] and a reported USD 294.6bn (2025) [COR-28, ledger: unverifiable].

Governments gain investigative throughput:

- The Met attributed 962 arrests to live facial recognition over twelve months [GOV-33].
- A Croydon pilot reported about one arrest every 35 minutes of operation [GOV-35].

The same technology carries documented error costs: at least 14 publicly documented US wrongful arrests [GOV-31], and the disputed demographic skew of Met false flags [GOV-37]. Governments therefore score +1.

**Criminals.** The ledger contains capability demos, but no measured criminal revenue:

- I-XRAY went from a face to a name and address in real time [AGT-18].
- Re-identification cost under USD 0.50, with safeguards bypassed by breaking the task into benign steps [AGT-11].
- Covered-hand PIN inference worked as described above [MMA-15].

State-actor misuse is better documented than criminal misuse:

- PRC security-aligned "stability maintenance" dossiers [AGT-31].
- AI-orchestrated espionage, whose figures outside researchers dispute [AGT-30].
- A Russian operation exfiltrating more than 300,000 ID records [AGT-44].

### Value Capture

This dimension is the subject of Section 3. The direct monetary flows from personal information go to platforms, brokers and surveillance vendors:

- Google about USD 294.7bn and Meta about USD 196bn in 2025 ad revenue [ECO-35, ledger: unverifiable].
- A broker sector of disputed size [ECO-36].
- Vendors such as Palantir, Clearview, LexisNexis and Flock [GOV-16, GOV-19, GOV-20, ECO-40].

Individuals receive almost nothing directly. AI raises how much value others can extract per datum, while the individual's share does not change. That is a relative deterioration, scored −1. It is not −2, because the pre-AI baseline was already close to zero.

Governments score +1. They capture *capability* rather than revenue, and they pay vendors to get it.

### Value Retention

Retention asks who keeps the value of information over time. AI makes old data newly valuable. Archives collected when interpretation was expensive can be re-analysed by later models without any new collection event [HIS-45, ledger: unverifiable inference]. The evidence for appreciating stores includes:

- Clearview's database grew from about 10bn images (October 2021) to about 50bn (June 2024) [HIS-27] and to a vendor-described 60bn+ (2026) [GOV-17]. 50 / 10 = 5x in about 2.7 years, or roughly 1.8x a year (5^(1/2.67) ≈ 1.83). These are company claims, not audited figures.

Individuals have new deletion tools, but they work on *records*, not on *inferences*:

- California's DROP platform had more than 550,000 sign-ups by October 2026 [COR-20], about 1.4–1.5% of the state's population [FOR-16].
- CalPrivacy reports that 99% of users had data deleted by at least one broker [COR-21]. This figure is agency-reported and unaudited, and "deleted" includes broker-reported matches. Contrary evidence: an August 2026 release reportedly showed only about 25% of brokers had reported processing DROP requests [COR-23, *unverifiable*], and the COR-21 verifier notes a December 2026 CalMatters/The Markup investigation that found dozens of brokers failing to honour requests on time. DROP's effectiveness is therefore self-reported and unaudited.
- Deletion leaves intact the ability to infer from fresh observation [COR-42].

Individuals therefore score −2.

Corporations score only +1 because their retention costs are rising:

- Hard-drive prices are up about 46% since September 2025 [ECO-33].
- The 13-year fall in storage cost per GB [ECO-32] has reversed.
- Deletion mandates now carry a USD 200 per-request, per-day penalty [COR-16].

Governments retain through long collection authorities and procurement:

- Section 702 collection continues under certifications valid to March 2027 [HIS-02].
- An ICE app retains photos for 15 years [GOV-23].

Courts have imposed some limits, for example on sharing IRS addresses with ICE [GOV-24]. But that constraint arrived after the disclosures had happened, and the Section 702 statutory lapse had no operational effect because collection continued [GOV-03]. Local police in the 287(g) programme match against 250m+ records [GOV-23], and the intelligence community buys commercial data without knowing how much it holds [HIS-10; GOV-07]. Governments score **+2** *(raised from +1 after review)*.

### Ownership

Ownership asks who controls the means of interpretation. Concentration is real at the infrastructure layer: Amazon, Microsoft and Google hold 63% of cloud infrastructure spending [HIS-35].

The ledger contradicts the video's claim that "three companies control it" at the *model* layer:

- OpenRouter attributes its 84% average price fall mainly to a shift toward open-weight, largely Chinese, models and to caching [ECO-13].
- Open-weight models and task decomposition get around lab refusals [REG-39].

The analytic capability is therefore commoditising, which caps corporate gains at +1.

For individuals, on-device models of about 3B–20B parameters [PET-36, PET-37] give a partial path to owning one's own inference. Formal ownership of personal data remains weak. The one literal transfer of ownership in the ledger is the Clearview BIPA settlement: a 23% equity stake worth about USD 51.75m in place of cash [GAP-46, ledger: not_checked]. Individuals score −1.

Governments score 0. Since 2020 the main US growth vector has been *procurement* rather than in-house capability or new collection authority [GOV-38], so states increasingly rent capability from vendors.

### Scalability

This is where the asymmetry is starkest.

**Surveillers.** The marginal cost per additional target is now single-digit dollars for unmasking [ECO-30] and about USD 100 for a dossier [AGT-17].

- *Theoretical illustration.* ICE's ImmigrationOS contract reached about USD 60m [GOV-19]. At list prices that sum would buy about 600,000 agent-built dossiers (60,000,000 / 100) or 15–60 million deanonymisation attempts (60m / 4 to 60m / 1). This is illustrative only, not a description of what ICE bought.
- *Deployment.* A vendor claims the platform ICE contracted analyses 8bn posts a day [ECO-40, HIS-41; vendor claim, unverified]. Pew counted 109,577 mapped Flock nodes [GOV-27].

Corporations and governments both score +2.

**Individuals.** Defensive effort does not scale in the same way. 2FA, hardware keys and unique passwords (the video's remedies) protect accounts. They do not protect against inference from public traces. PETs that protect data in transit or in computation "do nothing against inference from data already public" [PET-34]. Individuals score −2.

### Time Sovereignty

Time sovereignty is control over one's own time and over how fast others can act on information about oneself.

**Surveillers gain speed:**

- 30 seconds against about 1 hour per profile [AGT-06, unverifiable].
- 240x less time for attribute inference [ECO-28].
- Minutes against hours per deanonymisation [ECO-30].
- Real-time field facial recognition (Mobile Fortify, used about 100,000 times) [GOV-22].

Speed matters most for state action, so governments score +2.

**Individuals bear an unchanged time burden.** Reading every privacy policy would take about 201 hours a year [SOV-19], an opportunity cost estimated at USD 781bn a year in 2008 [SOV-18]. AI "privacy agents" could shrink this [SOV-32, forecast]. Automated policy summarisation and question-answering have been evaluated (Polisis, 2018; PrivacyQA, 2019; named in the SOV-32 verifier note), but agents that file rights requests on a person's behalf have not. Individuals score −1 rather than −2 because AI also saves them time on work tasks [SOV-25].

---

## 3. The Capture Gap hypothesis

### 3.1 Operational definition

The *Capture Gap* for a population over a period is:

> **CG = M − R**, where **M** is the monetary value institutions realise from personal information about that population (revenue, contract value, or avoided investigative cost), and **R** is the value returned to the individuals who generated it (cash compensation, fines or settlements paid out, and the monetised value of effective control such as deletion).

It is often more useful to report the **capture ratio, R / M**. The hypothesis holds if R / M is small *and* AI is increasing M faster than R.

M is not "the value of personal data". Some advertising revenue is contextual, so revenue figures are an upper bound on the value attributable to data. The free services consumers receive in return are a real part of R that this definition misses. Section 3.4 returns to both points.

### 3.2 Quantitative proxies

**Proxy 1 — Monetisation per internet user (M side).**

- Google plus Meta 2025 ad revenue: 294.7 + 196 = USD 490.7bn [ECO-35, unverifiable].
- Internet users in 2025: 6bn [HIS-32].
- 490.7 / 6 = **about USD 82 per internet user per year** for two firms.
- For total global advertising: USD 1.19tn / 6bn = about USD 198 (WARC). On Magna's media-owner basis: 979 / 6 = about USD 163 [ECO-34, unverifiable].

These are averages across all users, not per-user ARPU. No platform ARPU figures are in the ledger, so this proxy is necessarily coarse.

**Proxy 2 — Enforcement intensity relative to revenue (not R).** *Relabelled after review:* fines go to treasuries, not to data subjects [SOV-31], so they are not part of R. They measure the expected cost of non-compliance, which is relevant to M's growth but returns nothing to the people whose data generated it.

GDPR fines were about EUR 1.2bn in 2025 [SOV-14]. The ledger's own conversion implies EUR 1 = USD 1.08–1.17 [REG-37: USD 1.4bn ≈ EUR 1.2–1.3bn, so 1.4 / 1.3 = 1.077 and 1.4 / 1.2 = 1.167]. On that basis EUR 1.2bn is USD 1.29–1.40bn.

| Comparison | Arithmetic | Result |
|---|---|---|
| All 2025 EU GDPR fines vs Google + Meta 2025 ad revenue | 1.29–1.40 / 490.7 | **0.26%–0.29%** |
| All 2025 EU GDPR fines vs global ad spend (WARC) | 1.29–1.40 / 1,190 | **0.11%–0.12%** |
| Cumulative GDPR fines, May 2018 – Jan 2026 (EUR 7.1bn ≈ USD 7.65–8.28bn) [SOV-13] vs *one year* of Google + Meta ad revenue | 7.65–8.28 / 490.7 | **1.6%–1.7%** |
| Texas v. Meta biometric settlement, USD 1.4bn over five years [REG-08], vs Meta 2025 ad revenue | 0.28 / 196 | **0.14% a year** |

The scopes are mismatched, and the two biases run in opposite directions *(corrected after review)*. Including all-sector EU fines inflates the numerator, which overstates the ratio for these firms. Using global rather than EU revenue inflates the denominator, which understates it. The net bias is unknown. The conclusion that enforcement is small relative to revenue rests on the size of the numbers (all ratios under 2%), not on the direction of the bias.

The trend is suggestive but weak. Fines were flat at about EUR 1.2bn in 2024 and 2025 [SOV-14]. US internet ad revenue grew about 2.1x in nominal terms between 2019 and 2024 (258.6 / 124.6 = 2.08) [COR-32, COR-31]; the 2025 figure (294.6, 2.36x) rests on COR-28, which is *unverifiable*. Comparing US revenue with EU fines also conflates scope, so this indicates at most that enforcement intensity is not keeping pace.

**Proxy 3 — Collection rate against an offshore AI-native firm.**

- EU regulators imposed about EUR 90.5m in fines on Clearview [GAP-44]. Reports say none has been paid [GAP-45]. The collection rate is **0%**.
- The US class received equity in place of cash: USD 51.75m [GAP-46] against a claimed 50bn images [GOV-16]. 51.75m / 50bn = **about USD 0.001 per image**.
- In the same period a single ICE contract with Clearview was worth up to USD 9.2m [GOV-16].

All the GAP claims here are **not_checked** in the ledger. The ledger's own inference is that such fines act as "an exit tax on market entry, not a deterrent" [GAP-47, not_checked].

**Proxy 4 — Data-broker market (M side, disputed).**

- The FTC found nine brokers with combined 2012 revenue of USD 426m [HIS-15].
- Vendor estimates of the whole sector cluster around USD 278bn [ECO-36, disputed]. That is 653x the FTC figure (278,000 / 426). The gap reflects definition more than growth, and the vendor figure should not anchor any argument.
- About 654 brokers sit in California's DROP system [COR-22]. 32 of 603 registrants disclosed selling to AI developers [COR-13, unverifiable].

**Proxy 5 — The price of exercising control (R side, private remedies).**

- The opportunity cost of reading privacy policies was estimated at USD 781bn a year in 2008 [SOV-18].
- That is about 3.0x US internet ad revenue in 2024 (781 / 258.6) [COR-31].
- The years differ, and the cost is hypothetical: nobody actually spends it. The point is structural. The notional cost of using notice-and-consent exceeds the revenue of the industry it is meant to govern. Rational individuals therefore do not exercise control, and capture happens by default [SOV-21].

**Proxy 6 — State capture through procurement.**

| Contract | Value | Claim |
|---|---|---|
| Palantir ImmigrationOS, initial award (April 2025) | about USD 30m | [GOV-18] |
| Palantir ImmigrationOS, total after renewal (September 2025) | about USD 60m | [GOV-19] |
| LexisNexis | USD 16.8m | [GOV-20] |
| CBP Clearview: 15 licences | about USD 225,000 | [GOV-17] |

- The Palantir contract doubled in five months.
- The Clearview deal works out to about USD 15,000 per licence-year (225,000 / 15).
- Flock's model: 109,577 mapped nodes [GOV-27] × USD 2,500–3,000 per camera-year [ECO-40] implies about **USD 274m–329m a year** of recurring public spending. This assumes list prices for every node, which is an inference.

In this channel R is effectively zero. People whose data feeds these systems are not compensated. Their only remedy is litigation, as in the D.C. Circuit's ruling on IRS address-sharing [GOV-24].

### 3.3 Assessment

*Revised after review.* The evidence supports a **narrow** version of the hypothesis: the *monetary* value returned to individuals is a tiny fraction of the monetary value institutions realise, and AI raises the latter. Whether the *net* gap, including consumer surplus, is positive or widening is **undetermined** pending consumer-surplus data. Outside the ledger, Brynjolfsson, Collis and Eggers (PNAS, 2019) estimated median willingness-to-accept for giving up search engines in the thousands of US dollars a year, against about USD 82 of Google-plus-Meta revenue per internet user (Proxy 1). If figures of that order hold, the net gap could change sign.

- Every observable monetary remedy or enforcement proxy is below 2% of related revenue, and most are below 0.3%.
- Collection against at least one AI-native firm is zero.
- AI raises M: the same data now yields more inferences [ECO-27], and more of the stored data can be interpreted (Section 1).
- R is not rising in step. Fines are flat, and deletion regimes act on records, not inferences [COR-42].

So the *monetary* gap is probably widening. That is an inference with moderate confidence. The *net* gap is undetermined, and the brief should not be cited as showing that individuals are net losers in money terms.

### 3.4 Counter-evidence and limits

**The consumer-surplus omission.** Consumers receive search, mapping, messaging and social services without a cash price. WhatsApp alone has more than 3bn monthly users, on default end-to-end encryption [PET-13]. The ledger contains **no estimate** of the consumer surplus from these services. If that surplus were large relative to the ~USD 82 per user of Google + Meta revenue, the net gap could be much smaller or even negative. This is the single largest weakness in the hypothesis as stated.

**Aggregation, not expropriation.** Much of the value comes from *combining* many people's data. Any one person's data is worth little on its own. On this view the gap reflects returns to aggregation and computation, not a transfer away from the people who generated the data. The Lermen et al. framing, that the novelty is scale rather than skill [ECO-30], is consistent with this.

**Remedies can be large when targeted.**

- The single Texas biometric settlement (USD 1.4bn) roughly equalled all EU GDPR fines in 2025 [REG-37].
- DROP shows that bulk deletion is operationally feasible [COR-21], although its effectiveness is self-reported and contested [COR-23, *unverifiable*] and only about 1.4–1.5% of Californians have used it [FOR-16].

**Commoditisation cuts both ways.** Open-weight models and falling prices [ECO-13] weaken any *one* institution's hold on interpretation. That is a counterweight to concentration. It does not help individuals, though. It spreads the ability to interpret their data more widely, including to small firms, stalkers and criminals.

---

## 4. Does falling inference cost create a structural incentive for more pervasive surveillance?

### 4.1 Jevons-type demand evidence

**General AI demand.** Two platform datasets give rough elasticities. *Arithmetic:* the change in spending is the change in volume times the change in price. The arc elasticity is ln(volume ratio) / ln(price ratio).

| Dataset | Volume | Price | Spending | Elasticity |
|---|---|---|---|---|
| OpenRouter [ECO-13] | about 25x | down 84% (0.88 → 0.14) | 25 × (0.14 / 0.88) = 25 × 0.159 = **~4.0x** | ln 25 / ln 6.29 = 3.22 / 1.84 = **~1.75** |
| Citadel / Ramp [ECO-14] | up 89% | down 47% | 1.89 × 0.53 = **1.00x** (flat) | ln 1.89 / ln 1.887 = **~1.0** |

Both are rough. The OpenRouter volume and price windows do not match, and much of its price fall is a shift in model mix rather than like-for-like price cuts [ECO-13]. Ramp's public index shows smaller moves [ECO-14]. Neither dataset is about surveillance.

What matters for surveillance is that pervasiveness does not need Jevons in the *spending* sense. Even at unit elasticity, a fixed *compute* budget buys proportionally more analysis: if mature-capability prices fall about 4.7x a year [ECO-04], a flat compute budget can interpret about 4.7x more material each year.

**An Amdahl bound (added after review).** Compute is only one input. A programme also pays for acquisition, engineering, storage, false-positive review and legal process (04-economics, Limitations). If compute is a share *c* of programme cost, a fall of *k* in compute prices raises affordable volume by 1 / ((1 − c) + c / k). *Illustrative shares, assumed:* at c = 10% and k = 4.7, 1 / (0.90 + 0.10 / 4.7) = 1 / 0.921 ≈ 1.09, about 9% more volume; at c = 1% the gain is under 1%. The Palantir contract is about USD 60m [GOV-19], while model inference over 10 million transcripts costs USD 20,000 to 1.4m (S2 §2.1), so for many programmes compute is already a rounding error. The right statement is therefore that **compute has become a non-binding input**. Its earlier collapse removed the interpretation barrier; its further collapse matters little for programmes that are already running, and matters most for new entrants (small agencies, firms, stalkers) for whom compute was the whole cost.

**Surveillance-specific signals.** These are indirect, but they all point the same way:

- Palantir's ICE contract doubled in five months [GOV-18, GOV-19].
- In 2026 ICE sought a 24/7 social-media monitoring office [HIS-41, unverifiable].
- Flock reports more than 120,000 cameras, and Pew counts 109,577 mapped nodes [GOV-27].
- Clearview's image store grows about 1.8x a year (Section 2).
- Facial recognition was used about 100,000 times in the field [GOV-22].
- At least 75 of 176 countries used AI surveillance by 2019 [ECO-39], against an installed base of roughly 1bn cameras, a projection by IHS Markit [ECO-38].

Collection infrastructure is largely sunk cost. Interpretation is the variable cost, and it is collapsing.

**What is missing.** No direct estimate of the price elasticity of *surveillance* demand exists in the evidence base (dossier 04, unresolved question 3). Video-surveillance market growth, forecast at 12.8% for 2026, is attributed mainly to component price inflation rather than more units [ECO-37, unverifiable]. That growth is therefore not evidence of rising volume.

### 4.2 Binding constraints

| Constraint | Evidence | Binds on | Strength, end-2026 |
|---|---|---|---|
| **Law** | EU AI Act Art. 5 bans untargeted facial scraping and most real-time police biometric ID, with fines up to EUR 35m / 7% of turnover [ECO-43]. Texas CUBI USD 1.4bn [REG-08]. IRS–ICE address-sharing injunction [GOV-24]. | Collection and certain uses | Strong in the EU and some US states; weak elsewhere. Enforcement against offshore firms is ineffective [GAP-45] |
| **Data access** | Default end-to-end encryption at 3bn+ users [PET-13]. The UK forced Apple to withdraw Advanced Data Protection, showing access can be reopened by law [PET-42]. | Content interception | Strong for encrypted content; does not touch public traces or metadata [PET-34, PET-35] |
| **Error and base rates** | Screening 10m accounts for a 1%-prevalence trait at 95% sensitivity and 1% false-positive rate gives ~99,000 false against ~95,000 true flags, a positive predictive value (PPV) of ~49%. At 0.1% prevalence, PPV is ~8.7%, so about 91% of flags are false [AGT-38]. Hallucination on questions about people: 33–48% [AGT-33]. A 100-step chain at 99% per step is fully correct only ~37% of the time [AGT-37]. *Derived, closed-world:* the published deanonymisation pipeline run over 1,000,000 profiles at 55–68% recall and 90% precision would wrongly name about 61,000–76,000 people (550,000 / 0.9 − 550,000; 680,000 / 0.9 − 680,000) for about USD 1–4m [ECO-30; AGT-07; AGT-10]; open-world error would be higher [AGT-39] | *Acting on* outputs, and the *value* of outputs as intelligence | Strong where the operator bears the cost of false positives. Base rates limit *actionable* inference, not only action: a flag that is wrong nine times in ten has little intelligence value. Where false positives are cheap to the operator, error shifts harm onto the people wrongly flagged rather than reducing surveillance [AGT-39] |
| **Liability** | 14+ documented US wrongful arrests [GOV-31]. BIPA / CUBI exposure [GAP-46, REG-08]. | Public-sector action, consumer-facing firms | Moderate; case by case |
| **Cost of acting** | Arrests, prosecutions and investigations still need human hours at USD 50–275 per hour [ECO-23] | Number of people *acted upon* | Strong. Cheap signals change *who* is targeted more than *how many* |
| **Hardware, storage and frontier compute** | Hard drives up ~46% [ECO-33]. Frontier per-task costs up 3x–18x a year [ECO-08]. Astra costs 80x Flash-Lite per input token [MMA-02, ECO-12]. | High-fidelity retention; frontier reasoning per target | Weak for commodity interpretation; moderate for "keep everything at full fidelity" |
| **Political backlash** | At least 30 localities deactivated Flock cameras; EFF counts 450+ cancelled customers, though some switched vendors [GOV-28] | Local deployments | Real but partial; displacement rather than abandonment |

### 4.3 Judgement

**Yes. Falling inference cost creates a structural incentive for more pervasive surveillance. It is strongest in one specific form: interpreting a far larger share of data already collected.**

The mechanism rests on three points:

1. Collection is already deployed and largely paid for (cameras, advertising telemetry, broker files, lawful-intercept feeds).
2. Interpretation was the binding cost. Bankston and Soltani's 2014 tracking costs explicitly left out the cost of *reviewing* the data [ECO-26]. Schneier located the bottleneck in "the need for human labor" [ECO-31].
3. That cost has fallen two to four orders of magnitude for commodity tasks (Section 1). It is still falling at roughly 5x–13x a year [ECO-03, ECO-04].

Under any non-negative demand elasticity, interpretation coverage rises at fixed budgets. The procurement evidence suggests budgets are not falling.

The incentive is **weaker for expanding collection**, and weakest for *acting* on outputs. Here law, encryption, base rates, liability and human enforcement costs bind, and price does not. The defensible forecast *(revised after review)* is therefore:

- compute is no longer the binding cost of interpretation, so whether held data is interpreted is decided by access, law and programme budgets, not by model prices (Amdahl bound, Section 4.1);
- interpretation coverage is not information yield: for rare traits, base rates cap how much actionable intelligence additional coverage produces [AGT-38];
- collection expands where law permits;
- action stays rationed, but it is aimed by machine-generated suspicion that is often wrong.

**Mechanism versus realised harm.** The ledger contains no documented in-the-wild harm in a democracy caused by *LLM* attribute inference or deanonymisation. Documented democratic harms trace to collection, data sale or classical face recognition [GOV-31; COR-37; COR-25; GOV-24; GOV-29]; documented operational LLM misuse is authoritarian or criminal-state [AGT-31; AGT-28; AGT-44]. The interpretation-barrier thesis is a demonstrated mechanism; for LLM inference in democracies, the harm is a forecast. Part of the gap is evidence censoring (open-weight use leaves no trace [REG-39]; police rarely disclose face-recognition use [GOV-30]).

This is a qualitative judgement. No numerical probability is given, because the evidence base contains no surveillance-specific elasticity or adoption series that would support one.

This bears directly on the framing of the research question. AI is not mainly destroying privacy as a right. It is destroying **privacy by friction**: the "practical obscurity" that historically protected information that was lawfully accessible but too costly to compile or interpret [HIS-44, unverifiable inference]. The losses are largest where inference, not observation, does the work, because there consent and deletion regimes do not reach [COR-41, COR-42].

Policy therefore has to replace the lost economic friction with deliberate legal and technical friction:

- **Use-based prohibitions**, which bind regardless of how cheap the capability is [REG-39].
- **Limits on retention and retrospective analysis.**
- **Default encryption and on-device inference**, which keep data out of the interpreter's hands in the first place [PET-36].

The video's account-security remedies (2FA, hardware keys, unique passwords) are sound hygiene against account takeover, with one refinement: codes on the same phone fail if a shoulder-surfed passcode is followed by theft of the phone, so hardware keys or passkeys held apart from the phone are the stronger form (outside ledger). They do not address the inference economics described here.

### 4.4 Competing explanations (added after review)

Four competing readings deserve weight.

- **Most friction disappeared before LLMs.** Four location points singled out 95% of 1.5 million people in 2013 [HIS-18]; NIST 1:N face-search failure fell from 4% to 0.2% between 2014 and 2018 [HIS-25]; a classical Netflix-linkage baseline already re-identified 56.0% of people, against 79.2% for LLM agents [AGT-13]; brokers covered nearly every US consumer in 2014 [HIS-15]. On this reading AI is an accelerant of an older collapse, and what LLMs add is mainly pseudonym-to-identity linkage and cheap summarisation [ECO-30; ECO-45]. This brief accepts the reading in part: it is why S1 locates the novelty in *interpretation* and in *new entrants*.
- **Speed and volume, not novel capability.** Google's threat team found that state actors using Gemini gained speed and volume but no novel capabilities [AGT-32]. Bellingcat found that only o3-class models beat Google Lens at geolocation, and not by much [MMA-29]; models are poor on generic street imagery [MMA-33].
- **Prediction of individuals is weak.** Outside the ledger, Narayanan and Kapoor (2024) and the Fragile Families Challenge (Salganik et al., 2020) find that predicting social outcomes about individuals largely fails, which matches the observe/infer split used here.
- **Welfare effects are ambiguous.** Outside the ledger, Acquisti, Taylor and Wagman (2016) find the welfare effects of privacy theoretically ambiguous, and consumer-surplus estimates (Section 3.3) could offset the monetary gap.

These readings narrow the conclusion; they do not reverse it. The cost collapse in interpretation is measured, and its beneficiaries are those who already hold data and authority (S2).

## Evidence caveats

- **Unverifiable or unchecked claims used:** ECO-29, AGT-06 (AutoProfiler), ECO-34 and ECO-35 (advertising totals and Google/Meta revenue), ECO-37, MMA-12, MMA-10, HIS-41, HIS-44, HIS-45, COR-13, COR-28, and GAP-44 to GAP-47 (Clearview enforcement, `not_checked`).
- **Remediated cross-references:** FOR-16, PET-34, PET-36, PET-37 and PET-42 are marked `remediated` in the ledger.
- **No refuted claims** are relied on.
- **Assumptions behind the worked estimates.** Analyst hours, tokens per hour and human investigator rates are assumptions, not sourced figures [ECO-45]. List prices are not effective prices: self-hosted open-weight models can push marginal cost close to zero [ECO-44].
- **Gaps in the evidence base:**
  - consumer surplus from "free" services;
  - platform ARPU;
  - criminal revenue from AI-enabled surveillance;
  - a surveillance-specific demand elasticity.

  Each would materially sharpen Sections 2–4.

## Post-review revisions (R3, 18 December 2026)

Changes made after the red-team reviews (`review/R1-deflationary-red-team.md`, `review/R2-escalatory-red-team.md`; adjudication in `review/R3-adjudication.md`):

1. **Summary.** The headline cost ratio now reports the measured end-to-end range (about 11x–100x) and labels larger ratios as assumption-based estimates. The planning rate for price declines is 3–5x a year, with 13x as an upper bound.
2. **Cost ladder.** Row 0 lower bound corrected from 66x to 60x (250 / 4.17). Row 7 relabelled "accepted paper, snippet-verified, closed-world"; row 9 relabelled "preprint demo". Sampling conditions added to the observation-versus-inference accuracy table.
3. **Framework scores.** Government Value Retention raised from +1 to +2 (ex-post constraint only; 702 lapse had no operational effect). Criminals described as "unknown; mechanism strongly positive; evidence censored", harmonised with S2. The productivity–surveillance interaction is noted under Value Creation. Existing evaluations of privacy-policy tools (Polisis, PrivacyQA) are acknowledged.
4. **Capture Gap.** Proxy 2 relabelled as enforcement intensity (fines are not R); its bias reasoning corrected (the two scope biases run in opposite directions); the trend comparison restricted to verified, nominal 2019–2024 figures. The assessment is downgraded: the monetary gap is supported in direction, the net gap is undetermined pending consumer-surplus data.
5. **Section 4.** Added an Amdahl bound (compute is a non-binding input); replaced "interpretation approaches near-universal coverage" with statements about access and base rates; added derived wrongly-named figures (closed-world); separated demonstrated mechanism from realised harm; refined the 2FA advice; added competing explanations (Section 4.4).
6. `S1-economics.json` updated for the changed scores and labels.

- **Remediation-audit status changes (13-remediation-audit.json) affecting claims cited here:** PET-37 (the ~20B-parameter on-device model figure) is now *unverifiable* and is used only as indicative; FOR-44 (IDC glasses forecast) and FOR-19 (702 target count) are *unverifiable*; GAP-54 remains unverifiable; GAP-55, GAP-57 and GAP-28 were corrected; GAP-01, GAP-03, GAP-44, GAP-45 and GAP-47 were verified.
