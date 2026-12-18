# Historical Surveillance Intelligence — Research Dossier

Workstream prefix: **HIS** · Study: *AI and the Future of Privacy: The Economics of Information Sovereignty* · Compiled 2026-12-18

## Scope and method

**Scope.** This dossier traces how surveillance infrastructure and information processing changed from 2000 to 2026. It covers the collection layer (internet, smartphones, location data, cameras, data brokers, cloud), the state intelligence layer (post-9/11 authorities, Snowden 2013, Section 215 bulk collection, Section 702 through its June 2026 lapse), and the processing layer (facial recognition, speech recognition, LLM-based inference). It then sets out the historical *constraints* that limited surveillance and how each has weakened. Other workstreams cover the forward-looking economics of AI inference in more depth. This dossier supplies the historical baseline.

**Searches run (about 38 web searches).** Topics: Section 702 April 2026 sunset and June 2026 lapse (×3, two in extended mode); RISAA 2024 provisions and votes (×2); ODNI Annual Statistical Transparency Reports and Section 702 target counts (×3); Bankston & Soltani "Tiny Constables" cost estimates (×3); *US v. Jones*, *Carpenter*, *DOJ v. Reporters Committee* (×3); Snowden/PRISM; PCLOB Section 215 / USA FREEDOM Act; USA PATRIOT Act Section 215; ODNI commercially available information (CAI) report; FTC 2014 data broker report; NYT 2018 app location data; de Montjoye "Unique in the Crowd"; IDC Global DataSphere (×3); hard-drive cost per GB; Pew internet and smartphone series (×3); ITU internet penetration (×2); Ericsson smartphone subscriptions; global, China, UK and US camera counts (×4); NIST FRVT accuracy; Clearview AI database size; Flock Safety ALPR; IAB ad revenue; Synergy cloud share; ASR transcription cost; Epoch AI inference price trends; Staab et al. LLM attribute inference; AI photo geolocation; OpenAI threat reports; Palantir ImmigrationOS; ICE social-media monitoring contracts 2025-26; EU AI Act Article 5.

**Source types.** US Supreme Court opinions (via Cornell LII and Justia); ODNI, FTC, NIST, PCLOB, CRS, ITU (government/standards); Pew Research; peer-reviewed or peer-reviewed-venue papers (Scientific Reports, ICLR, Yale Law Journal); AI-lab threat reports (OpenAI); Epoch AI; industry analysts (IDC, IHS Markit/Omdia, Ericsson, IAB/PwC, Synergy, Backblaze); NGOs (Brennan Center, EFF, ACLU, EPIC); and journalism (NPR, CNBC, The Register, Biometric Update, Security Sales and others).

**Tool limitations.** The WebFetch tool was available, but it could not reach primary sources in this sandbox: `yalelawjournal.org` and `reclaimthenet.org` both failed DNS resolution because they are outside the session's allowed network domains. As a result, **every figure here comes from search-engine result snippets and summaries, not from full-text reading of primary documents.** Where a snippet's attribution was ambiguous, this is flagged (for example, the year labels for the CY2013–2015 Section 702 target counts, and the Acxiom segment count). Paywalled analyst data (Omdia's camera installed base, Statista's DataSphere series) could only be seen through secondary citations.

## Key findings

1. **Section 702 lapsed as a statute on 12 June 2026, but collection continues.** FISC certifications approved on 17 March 2026 remain valid until 17 March 2027. The April 2026 RISAA sunset was handled first by short patches (a 10-day patch, then a 45-day extension to 12 June). The House passed a three-year renewal (235–191, 29 April 2026) without a warrant requirement. The Senate declined to take it up (47–52, 5 June 2026). As of mid-December 2026, Congress was debating whether to attach renewal to year-end must-pass legislation. The administration says renewal was needed by 9 December 2026; the Brennan Center disputes that deadline. [HIS-01, HIS-02, HIS-05, HIS-06, HIS-07, HIS-08]
2. **Targeted collection under Section 702 grew about 3.9× in twelve years.** The estimated number of targets rose from 89,138 (CY2013) to 349,823 (CY2025), and the increase was steepest after 2017. [HIS-09]
3. **The cost of tracking a person's location had fallen by two orders of magnitude by 2014.** Bankston & Soltani estimated covert car pursuit at about $275/hour, against about $1.80/hour for carrier cell-phone tracking and $0.36–$10/hour for GPS. That makes car pursuit over 150 times more expensive than cell tracking. [HIS-11]
4. **The courts recognized the "aggregation" problem but answered it narrowly.** *Reporters Committee* (1989) protected the "practical obscurity" of compiled records. In *Jones* (2012), five justices across two opinions signalled concern about long-term tracking (28 days of GPS, over 2,000 pages of data). *Carpenter* (2018) required a warrant for 127 days and 12,898 points of cell-site data, but explicitly limited its holding. [HIS-12, HIS-13, HIS-14]
5. **The commercial data market became a parallel collection system that legal process largely does not cover.** The FTC (2014) found brokers holding "billions of data elements covering nearly every U.S. consumer." In 2018 the NYT identified at least 75 companies receiving precise app location data, some claiming coverage of up to 200 million US devices. ODNI's own 2022 advisory panel found that the Intelligence Community did not know how much commercially available information it held. [HIS-15, HIS-17, HIS-10]
6. **Anonymity in behavioural data was shown to be weak long before modern AI.** Four spatio-temporal points uniquely identified 95% of 1.5 million mobile users (2013). [HIS-18]
7. **The physical sensor layer grew to roughly a billion cameras, with over half in China.** IHS Markit estimated 770 million cameras in 2019 (about 54% in China) and projected more than 1 billion by 2021. National estimates differ widely depending on method. Licence-plate reader networks (Flock: a reported 80,000–120,000 cameras) add a vehicle-tracking layer whose scale is disputed. [HIS-21, HIS-22, HIS-23, HIS-24, HIS-46]
8. **Interpretation capacity, not collection, was the binding constraint, and deep learning removed it for faces first.** In NIST tests, the 1:N face search failure rate fell from 4% (2014) to 0.2% (2018), a 20× improvement attributed to convolutional neural networks. The best algorithm reached 0.08% by 2020. Scraped face databases reached a company-claimed 50 billion images in 2024. [HIS-25, HIS-26, HIS-27]
9. **The marginal cost of interpreting speech, text and images has collapsed.** Machine transcription costs about $0.006 per minute against roughly $1–2 per minute for human transcription. The price of a fixed level of LLM capability has fallen by about 9×–900× per year depending on the task. In a peer-reviewed study, LLMs inferred personal attributes from real Reddit text with up to 85% top-1 accuracy at about 1/100th of the cost and 1/240th of the time of human analysts. [HIS-36, HIS-37, HIS-38]
10. **2025–2026 marks the shift from experimental to operational AI surveillance.** Evidence includes: OpenAI disrupted PRC-linked accounts building a social-media "listening" tool for security services (Feb 2025); ICE contracted Palantir's ImmigrationOS (about $30M, April 2025) and AI social-media monitoring tools (2025–26); and multimodal models showed they could geolocate private residences from ordinary photos. The EU, by contrast, banned untargeted facial-image scraping from 2 February 2025. [HIS-39, HIS-40, HIS-41, HIS-42, HIS-43]
11. **Underlying infrastructure scale.** Data created or replicated grew from about 2 ZB (2010) to 64.2 ZB (2020), with roughly 149 ZB estimated for 2024. Disk cost fell from about $6/GB (early 2000s) to about $0.014/GB (2022). Global internet use rose from about 17% (2005) to 74% (2025). US smartphone ownership rose from 35% (2011) to 91%. Three cloud providers hold about 63% of infrastructure spending. US internet advertising reached $258.6B in 2024. [HIS-28, HIS-29, HIS-30, HIS-31, HIS-32, HIS-33, HIS-34, HIS-35]
12. **Analytical synthesis.** The historical privacy settlement rested on *friction*: labour, storage, transcription, legal process and practical obscurity. By 2026 storage and collection friction had largely disappeared, and AI is now removing interpretation friction. That leaves legal process and institutional limits as the main remaining constraints, and those are exactly the constraints the Section 702 fight shows to be politically unstable. [HIS-44, HIS-45]

## Detailed analysis

### 1. The collection layer, 2000–2026

**Internet and social media.** When Pew began systematic tracking in early 2000, "about half" of US adults were online. That figure reached 95% in 2023 and 96% in 2024–25 [Pew internet fact sheet]. Globally, ITU puts internet use at nearly 17% in 2005, over 53% in 2019, and 74% (6 billion people) in 2025 [ITU Facts and Figures 2019, 2025]. A page from ITU's 2026 edition reports about 6.3 billion users, up from a revised 6.1 billion in 2025, which is a small upward revision to the 2025 figure. The surveillance significance of this shift is that everyday social, commercial and political life moved onto intermediated platforms whose business records are, by design, persistent and queryable.

**Smartphones and location.** Pew's first smartphone survey (May 2011) found 35% ownership. Ownership reached 56% (2013), 77% (2016), 81% (2019), 85% (2021) and about 91% in the latest fact sheet [Pew mobile fact sheet]. Worldwide, Ericsson counts about 7.47 billion smartphone subscriptions in 2025 [Ericsson key figures]. The smartphone made continuous location an ordinary by-product of using a device. Two location streams became especially important:
- **Carrier cell-site location information (CSLI).** These are records the carrier generates automatically. In *Carpenter*, the government obtained 12,898 location points over 127 days, an average of 101 per day, without a warrant [Justia/Carpenter].
- **App-SDK location data.** In December 2018 the NYT found at least 75 companies receiving precise location data from apps. Several claimed to track up to 200 million US devices, about half of those in use. Reporters showed that an "anonymous" trail could be re-identified by noting where a device spent its nights [NYT via Irish Times republication]. This is an *observe* capability (precise coordinates) that becomes *identification* through a simple inference (home address equals the owner).

The re-identification point was formalized in 2013. de Montjoye et al. showed that 4 random spatio-temporal points uniquely characterize 95% of traces in a dataset of 1.5 million people, and that uniqueness decays only as roughly the 1/10 power of resolution [Scientific Reports]. A 2021 follow-up from the same group reported 93% uniqueness in a 60-million-person dataset with four auxiliary points. "Anonymized" location data was therefore never meaningfully anonymous. The constraint was the effort of linking it, not its availability.

**Digital advertising and behavioural profiling.** The behavioural-advertising economy financed the collection infrastructure. US internet ad revenue was $139.8B in 2020 and $258.6B in 2024, with programmatic at $134.8B [IAB/PwC 2024]. A reliable year-2000 IAB baseline could not be confirmed in this search pass, so the long-run multiple is not stated here. Programmatic real-time bidding (RTB) spreads device identifiers and coarse location to many bidders, and that leakage feeds the data-broker market (see below and the data-broker workstream).

**Commercial data brokerage.** The FTC's May 2014 study of nine brokers (Acxiom, CoreLogic, Datalogix, eBureau, ID Analytics, Intelius, PeekYou, Rapleaf, Recorded Future) found that brokers "collect and store billions of data elements covering nearly every U.S. consumer." The nine had combined revenue of about $426 million in 2012 [FTC 2014]. Secondary reporting attributes to Acxiom about 700 million consumer profiles worldwide with over 3,000 segments per US consumer. One outlet instead gives about 1,500 data points per consumer, so that figure is recorded as **disputed**. The state then became a buyer. The ODNI Senior Advisory Group report (dated 27 January 2022, declassified June 2023) found the IC was acquiring growing amounts of commercially available information, "including sensitive information like location data." It also found the IC "does not know how much CAI agencies are collecting, what types, or even what it holds" [ODNI 2023 statement; intel.gov/cai]. The IC adopted a CAI policy framework in May 2024. The economic effect is that purchased data bypasses the warrant friction that *Carpenter* imposed on compelled carrier data.

**Cloud centralization.** By Q3 2025, Amazon (29%), Microsoft (20%) and Google (13%) held 63% of cloud infrastructure services spending, up from 61% two years earlier, in a market worth about $107B per quarter [Synergy via Lightwave]. Centralization matters for surveillance in two opposite ways. It concentrates data where a single legal order or directive can reach it. It also concentrates the compute that makes large-scale analysis cheap. RISAA's 2024 amendment to the definition of "electronic communication service provider" was tied to a FISC dispute that reporting linked to a cloud data-centre provider. The amendment was later narrowed by the FY2025 Intelligence Authorization Act [CRS R48592; Brennan Center via search snippets]. It shows legislators adapting compelled-assistance law to cloud architecture.

**Data volume and storage.** IDC's Global DataSphere (data created, captured, copied or replicated) is reported at about 2 ZB in 2010 (secondary attribution), 33 ZB in 2018, and 64.2 ZB in 2020. IDC noted that less than 2% of 2020's data was retained into 2021, and installed storage capacity (the StorageSphere) was 6.7 ZB [IDC/Business Wire 2021]. Statista, citing IDC, reports about 149 ZB for 2024 and a projected 181 ZB for 2025. IDC's 2018 forecast for 2025 had been 175 ZB. The cost per GB of hard-drive storage fell from about $6 in the early 2000s (Engadget's example of a 10 GB drive) to $0.11 in 2009, $0.038 in 2015, $0.028 in 2017 and about $0.014 in 2022 [Backblaze]. Backblaze notes that the decline has slowed. The surveillance implication is that **"store everything" became cheaper than deciding what to discard**, which is the precondition for retrospective extraction (Section 4).

### 2. CCTV and facial recognition

**Camera counts.** All camera figures are estimates and differ widely by method:
- **Global.** IHS Markit (2019) estimated about 770 million installed cameras, about 54% of them in China, and projected more than 1 billion by 2021 [Security Today, citing IHS/CNBC].
- **China.** The installed base rose from 210 million (2015) to 349 million (2018), with 567 million projected for 2021 [Security Sales/IHS]. Comparitech cites "700 million" for China's Skynet-era base (about 494 cameras per 1,000 people). A PreciseSecurity analysis reported by SCMP gave only 200 million.
- **United States.** Projected at 85 million for 2021 (IHS). PreciseSecurity gave 50 million, which works out to 15.3 cameras per 100 people, slightly *above* China's 14.4 per 100 in that same study.
- **United Kingdom.** The BSIA's 2013 estimate was 4–5.9 million, with a most likely figure of about 4.9 million (1 per 14 people). Clarion's 2022 estimate is about 7.37 million (1 per 11). Attributing the 7.5 million figure to the BSIA appears to be an error in secondary sources.

These figures are not mutually consistent. The China numbers in particular range more than threefold across sources. The safest summary is "order of 1 billion globally by the early 2020s, majority in China". Omdia, the successor to IHS's tracker, keeps the current installed-base data behind a paywall.

**Recognition accuracy.** For most of the CCTV era, video was recorded but not *interpreted*. Footage was searched manually after an incident, so the bottleneck was human attention. NIST's FRVT (NISTIR 8238, 2018) documented the break. The 1:N search failure rate fell from 5% (2010) to 4% (2014) to 0.2% (2018), "20 times more accurate" over four years, with NIST attributing the gain to "a wholesale uptake by the industry of convolutional neural networks" [NIST IR 8238]. By April 2020 the best identification error rate was 0.08%, against 4.1% for the leading 2014 algorithm [CSIS]. Caveat: these figures hold for good-quality, cooperative images. Performance on surveillance-quality footage is lower and varies by demographic group (covered in other workstreams).

**Face databases.** Clearview AI reported 10 billion scraped images in October 2021, 20 billion in 2022, 30 billion in 2023, 40 billion in November 2023 and 50 billion by June 2024. Later marketing and a reported CBP contract cite "50+" to "60 billion" [Biometric Update, IAPP; company claims, not audited]. Licence-plate readers built a parallel vehicle-tracking layer. Flock Safety is reported at 80,000–120,000 cameras across 49 states and roughly 5,000 agencies, with a widely repeated (company- or plaintiff-sourced) "20 billion plate reads per month." These figures are unverified and inconsistent.

**Observe vs infer.** A camera *observes* presence at a place and time. Face or plate recognition converts that observation into an *identity*, which is a probabilistic match with measurable error rates. Inferences about association, purpose or intent are a further layer of inference, not observation.

### 3. Government intelligence infrastructure

**Post-9/11 authorities.** The USA PATRIOT Act (2001) Section 215 widened FISA's "tangible things" authority. The government later interpreted it to permit bulk collection of records with no connection to a specific investigation [CDT; DOJ OIG]. DOJ Inspector General reports in 2007–08 found over-collection. Section 702 was enacted in 2008 (the FISA Amendments Act). It authorizes warrantless targeting of non-US persons abroad, with compelled assistance from US providers. The incidental collection of Americans' communications, and FBI "backdoor" queries of them, have been the central controversy since then.

**Snowden (June 2013).** On 5 June 2013 the Guardian published a FISC order requiring Verizon to hand over metadata on all calls in its systems: numbers, time and duration, but not content. On 6 June the Guardian and Washington Post reported PRISM, described as collection from nine US internet companies. Snowden identified himself on 9 June [Pulitzer citation and contemporaneous coverage]. The PCLOB (January 2014) concluded that the Section 215 telephone-records program "lacks a viable legal foundation" and recommended ending it. The USA FREEDOM Act (2015) ended NSA bulk telephone-records collection under Section 215 [PCLOB USA FREEDOM Act report]. The search did not confirm the exact PCLOB wording that the program made no "concrete difference" in any case, so that phrase is not asserted here.

**Scale of Section 702.** ODNI's transparency reports count estimated targets (non-US persons who use tasked selectors): 89,138 → 92,707 → 94,368 → 106,469 (CY2013–2016, year labels inferred from report order); 164,770 (2018); 204,968 (2019); 202,723 (2020); 232,432 (2021); 268,590 (2023); 291,824 (2024); and 349,823 (2025) [ODNI ASTRs]. ODNI counts each selector as a separate target unless the IC links several selectors to one person, so these are *estimates of selector-users*, not persons. CY2017 and CY2022 values were not confirmed in this pass.

**RISAA (2024).** The House passed H.R. 7888 by 273–147 on 12 April 2024, after cutting the reauthorization from five years to two. An amendment adding a warrant requirement failed on a 212–212 tie. The Senate passed the bill 60–34 just after midnight as the authority lapsed (in the early hours of 20 April 2024), and it was signed the same day. That set the sunset at 20 April 2026. RISAA also broadened the definition of "electronic communication service provider," a change later narrowed in the FY2025 IAA [RCFP; The Register; Lawfare; CRS R48592].

**The April 2026 sunset and the June 2026 lapse.** The sequence, reconstructed from news snippets and one legislative tracker:
- On 17 April 2026 Congress passed a 10-day patch.
- On 29 April the House voted 235–191 to renew Section 702 to 30 April 2029 by rewriting an unrelated Senate bill (S. 1318). The House text included monthly reviews of FBI US-person queries, criminal penalties for knowing violations, and FBI-attorney approval of queries, but **no warrant requirement**.
- On 30 April a 45-day extension to 12 June was enacted (the tracker lists it as Public Law 119-87).
- On 5 June the Senate rejected a motion to proceed to the House version, 47–52.
- The statute **lapsed on 12 June 2026** [CNBC; Reclaim The Net tracker; NPR].

Collection nonetheless continued under the certifications the FISC approved on 17 March 2026, which run to 17 March 2027. The Brennan Center argues these certifications are "grandfathered," citing a 2008 FISC ruling on a Yahoo directive during a brief lapse. It also argues that filing for new certifications automatically extends existing ones under §702(j)(5)(B). On that reading, the practical deadline is March 2027. DNI Clayton and AG Blanche argued that reauthorization was needed by 9 December 2026 so the FISC could approve new certifications by 9 March 2027 [intel.gov timeline; Brennan one-pagers]. In December 2026, 46 House members asked leadership not to attach 702 to the NDAA or a stopgap. The Senate majority leader was reported to be eyeing the continuing resolution, and the House was preparing a suspension vote around 16 December [American Prospect; Policyquant; The Factum]. **No final reauthorization was confirmed as of 18 December 2026.** For this study, the main point is that **a statutory lapse did not stop collection**. Institutional momentum, including pre-approved certifications and provider directives, outlasted the democratic sunset mechanism.

### 4. Historical constraints and their erosion

| Constraint | Historical mechanism | Evidence of erosion | Status in 2026 |
|---|---|---|---|
| Human analyst/agent labour | Tailing required teams; 28-day continuous tracking was "difficult and costly" (Alito in *Jones*) | Car pursuit ≈$275/h vs cell tracking ≈$1.80/h (2014) | Largely gone for location; going for content |
| Storage cost | Discarding data was cheaper than keeping it | $6/GB → $0.014/GB; less than 2% of created data retained (2020) | Gone for structured/metadata; selective for video |
| Transcription/interpretation | Audio and video needed human listeners and watchers | ASR about $0.006/min; face 1:N error 4% → 0.2% → 0.08% | Collapsing (2018–2026) |
| Linkage/attribution | Anonymized records hard to join | 4 points identify 95% of people (2013); LLM attribute inference at 85% top-1 | Weak; AI strengthens linkage |
| Legal process friction | Warrants, court orders, statutory sunsets | CAI purchases bypass *Carpenter*; 702 collection survived statutory lapse | Partially intact, unstable |
| Practical obscurity | Scattered public records hard to compile (*Reporters Committee*, 1989) | Brokers aggregate "nearly every U.S. consumer"; LLM agents compile automatically | Eroding fastest of all |

**Practical obscurity (1989).** In *DOJ v. Reporters Committee*, a unanimous Court held that FBI rap sheets were exempt from FOIA disclosure. Its reasoning was that compiling scattered public records creates a privacy harm that the individual records do not: "the privacy interest in maintaining the practical obscurity of rap-sheet information will always be high" [489 U.S. 749]. This was the first explicit judicial recognition that *compilation cost* was itself a privacy protection.

**Mosaic and cost (2012–2014).** In *Jones*, the majority (Scalia) rested on trespass. Alito's four-justice concurrence held that long-term GPS monitoring infringed reasonable expectations of privacy because, pre-digitally, such monitoring would have required "a large team of agents, multiple vehicles, and perhaps aerial assistance." Sotomayor questioned the third-party doctrine. The "mosaic theory" label comes from the D.C. Circuit's *Maynard* decision and commentary on it. The Supreme Court did not adopt it by name. Bankston & Soltani (2014) turned Alito's intuition into numbers: covert car pursuit about $275/hour, beeper tracking $105–113/hour, GPS $0.36–$10/hour, and carrier cell tracking averaging about $1.80/hour over 28 days. Car pursuit was over 150 times the cost of cell tracking, and beeper tracking nearly 60 times. They proposed a cost-based test: if a technique cuts the cost of surveillance by an order of magnitude or more relative to what was historically possible, it should trigger Fourth Amendment scrutiny. (The hourly figures come from secondary quotations of the essay, because the PDF could not be fetched.)

**Carpenter (2018).** By 5–4 (Roberts), obtaining 127 days of historical CSLI was held to be a search that generally requires a warrant. The Court described the holding as "narrow." Two significant gaps remained open: purchased commercial data and real-time or tower-dump requests. Those gaps have since become the main growth channels.

**Analytical inference.** The legal doctrine of 1989–2018 implicitly priced privacy at the *cost of compilation and observation*. AI attacks the remaining cost component, *interpretation*. A legal regime calibrated to "how hard was this to collect" therefore leaves a growing gap. It does not regulate what can be *inferred* from data already lawfully held [HIS-44].

### 5. The five transitions

1. **Collection → interpretation.** Until about 2015 the state and platforms collected far more than they could analyse; the bottleneck was human review. The PCLOB's finding of limited value from bulk telephony is consistent with an interpretation bottleneck. NIST's CNN-driven face recognition gains (2014–18), cheap ASR and LLMs (2023+) move the bottleneck. Staab et al. (ICLR 2024) show LLMs inferring location, income, sex and other attributes from real Reddit text at up to 85% top-1 and 95% top-3 accuracy, at about 100× lower cost and 240× less time than humans. They also found that text anonymization and model alignment were ineffective defences [arXiv 2310.07298]. Note that these are **inferences**: probabilistic attribute estimates, not observed facts.
2. **Reactive → continuous.** CCTV was historically reviewed after an incident. ALPR networks, real-time social-media "listening" and always-on face matching invert this. In February 2025 OpenAI described PRC-linked accounts building marketing and debugging code for a tool whose creators claimed it sent real-time reports of protests to Chinese security services. The tool used open-source models such as Llama in the underlying system [OpenAI "Peer Review"]. In the US, ICE signed a $5.7M five-year contract with Zignal Labs (September 2025), whose platform is reported, by an advocacy source, to scan 8 billion posts per day. In 2026 ICE published an RFI for a 24/7 social-media monitoring office ($20–50M, at least 30 analysts) and a Hootsuite/Talkwalker AI-analysis contract (October 2026) [EFF; Biometric Update; State of Surveillance].
3. **Human → autonomous analysis.** Palantir's ImmigrationOS (about $29.8–30M prototype, April 2025, extended in September 2025 to a total reported at about $60M) integrates "data from multiple ICE, DHS and external sources" to prioritize enforcement [The Register; Inquirer; ACLU]. AI-agent pipelines now automate triage that previously needed analysts. How much autonomy deployed systems actually have is undocumented publicly; this is an analytical judgement.
4. **Retrieval → inference.** Classic surveillance retrieved stored records (who called whom). Multimodal models now infer facts that were never recorded. A 2025 study ("Doxing via the Lens") found that a reasoning model (o3) could predict the address and GPS coordinates of a private residence from an ordinary photo, and argued that non-experts could do this [arXiv 2504.19373]. This was an experimental demonstration with viral replication, not a systematically benchmarked capability.
5. **Contemporaneous → retrospective extraction.** Storage cost near zero, combined with long retention (ODNI-reported CAI holdings; ICE retention of social-media intelligence "for decades" per Biometric Update, December 2026), means that data collected under one interpretive capability can be **re-analysed later with a better one**. A photo archive from 2015 becomes a 2025 face-search or geolocation dataset. That is the core economic mechanism by which AI turns past collection into new surveillance without any new collection event [analytical inference, HIS-45].

### 6. Counter-trend: regulatory responses

The EU AI Act's Article 5 prohibitions took effect on 2 February 2025, with penalties enforceable from 2 August 2025. They include untargeted scraping of facial images to build recognition databases and, subject to exceptions, real-time remote biometric identification in public spaces for law enforcement [TechCrunch; Commission guidelines]. In the US, the response has been fragmented: FTC reports, state laws, and Section 702 query reforms without warrants. This divergence is a central input for the sovereignty workstreams.

## Quantitative evidence

**Table 1 — Cost of location tracking (Bankston & Soltani, 2014; secondary quotations)**

| Technique | Est. cost per hour (USD, 2014) | Relative to cell tracking |
|---|---|---|
| Covert car pursuit | ~$275 | >150× |
| Beeper/transmitter | $105–113 | ~60× |
| GPS device | $0.36–$10 | — |
| Carrier cell-phone tracking (28-day avg, 3 carriers) | ~$1.80 | 1× |

Sources: ashkansoltani.org/2014/01/09/the-cost-of-surveillance; yalelawjournal.org (essay).

**Table 2 — Section 702 estimated targets (ODNI ASTR)**

| CY | 2013* | 2014* | 2015* | 2016 | 2018 | 2019 | 2020 | 2021 | 2023 | 2024 | 2025 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Targets | 89,138 | 92,707 | 94,368 | 106,469 | 164,770 | 204,968 | 202,723 | 232,432 | 268,590 | 291,824 | 349,823 |

*Year labels for 2013–2015 are inferred from the order of figures in the CY2016 report.

**Table 3 — Adoption and infrastructure**

| Metric | Early value | Later value | Source |
|---|---|---|---|
| US adults online | ~50% (2000) | 96% (2024) | Pew |
| World internet users | ~17% (2005) | 74% / 6.0B (2025) | ITU |
| US smartphone ownership | 35% (2011) | 91% (latest) | Pew |
| Smartphone subscriptions (world) | 7.17B (2024) | 7.47B (2025) | Ericsson |
| HDD cost per GB | ~$6 (early 2000s) | ~$0.014 (2022) | Engadget; Backblaze |
| Data created/replicated | ~2 ZB (2010) | 64.2 ZB (2020); ~149 ZB (2024) | IDC; Statista/IDC |
| US internet ad revenue | $139.8B (2020) | $258.6B (2024) | IAB/PwC |
| Big-3 cloud share | 61% (Q3 2023) | 63% (Q3 2025) | Synergy |

**Table 4 — Interpretation capability**

| Metric | Earlier | Later | Source |
|---|---|---|---|
| Face 1:N search failure rate (NIST) | 4% (2014) | 0.2% (2018); 0.08% best (2020) | NIST IR 8238; CSIS |
| Clearview scraped images (company claim) | 10B (Oct 2021) | 50B (Jun 2024) | Biometric Update |
| Transcription cost / min | ~$1.50–1.99 human | $0.006 (Whisper API) | vendor blogs |
| LLM price for fixed capability | — | falls 9×–900×/yr (median ~40×/yr) | Epoch AI |
| LLM personal-attribute inference | human baseline | 85% top-1; 100× cheaper; 240× faster | Staab et al. 2024 |

**Table 5 — Installed surveillance cameras (estimates)**

| Geography | Year | Estimate | Source |
|---|---|---|---|
| World | 2019 | ~770M | IHS Markit via Security Today |
| World | 2021 (proj.) | >1B | IHS Markit |
| China | 2015 / 2018 / 2021p | 210M / 349M / 567M | IHS via Security Sales |
| China | ~2019 | 200M | PreciseSecurity via SCMP |
| China | ~2021 | ~700M | Comparitech |
| US | 2021 (proj.) | 85M | IHS via Security Sales |
| US | ~2019 | 50M | PreciseSecurity via SCMP |
| UK | 2013 | ~4.9M (range 4.1–5.9M) | BSIA via Reason/IFSEC |
| UK | 2022 | ~7.37M | Clarion |

## Contradictions and competing explanations

- **Section 702 deadline.** The administration (DNI/AG timeline) says reauthorization was required by 9 December 2026. The Brennan Center says the true deadline is 17 March 2027, because existing certifications are grandfathered and auto-extended under §702(j)(5)(B). The 2008 Yahoo precedent supports Brennan's reading, but the question has not been tested for a long lapse.
- **Senate RISAA vote date.** Sources variously date Senate passage to "April 13" and "early hours of April 20, 2024". The latter fits the reported 19 April deadline and the "after lapse" framing. The former appears to be a summarization error.
- **China camera counts** range from 200M (PreciseSecurity) to 567M projected (IHS) to about 700M (Comparitech). The definitions differ (public vs all cameras; installed vs projected).
- **US vs China per-capita density.** PreciseSecurity puts the US slightly *higher* per capita (15.3 vs 14.4 per 100). Comparitech's 700M figure would put China at about 49 per 100. These differences come down to methodology.
- **UK totals.** 4.9M (BSIA 2013) vs 5.2M vs 7.37M (Clarion 2022). The "7.5M BSIA" attribution appears to be an error.
- **Acxiom data depth.** "3,000 segments per U.S. consumer" vs "1,500 data points"; sources conflict on attribution.
- **IDC DataSphere forecasts** were repeatedly revised upward: 2020 was forecast at 44 ZB and came in at 64.2 ZB; 2025 was forecast at 163 ZB (2017) and then 175 ZB (2018), with Statista/IDC later citing about 181 ZB. Secondary sources also misstate the 33→175 ZB CAGR as 61%, when about 27% is correct.
- **LLM price decline rates.** Epoch's original estimate was 9–900×/yr (median about 40×). Its later analysis gives about 13×/yr on average, slowing for older capability levels. Gundlach et al. estimate about 3×/yr of pure algorithmic efficiency once hardware and competition are netted out. These measure different things.
- **Effectiveness of bulk collection.** Critics (EFF, PCLOB majority) found limited counter-terrorism value. Intelligence officials maintain that 702 (as distinct from 215 bulk telephony) is indispensable. NPR quotes a former NSA general counsel calling the June 2026 lapse not "sky-is-falling." Competing explanations for the program's persistence are (a) genuine intelligence value and (b) institutional path dependence. The evidence available here cannot separate the two.

## Limitations

- No primary documents could be read in full. All figures come from search-result summaries, so wording and context may be compressed or occasionally misattributed.
- Camera installed-base data are proprietary (Omdia/IHS). Public figures are secondary, often several years old, and methodologically inconsistent.
- The Section 702 timeline after June 2026 relies partly on a legislative tracker and on advocacy organizations (Brennan Center, Demand Progress). The status after about 16 December 2026 is unknown.
- The storage cost series mixes retail single-drive examples (early 2000s) with bulk purchase averages (Backblaze) and is not inflation-adjusted.
- The DataSphere series mixes IDC releases with Statista's IDC-derived values. The 2010 figure is a secondary attribution.
- AI surveillance capability claims for 2025–26 (geolocation, social-media monitoring at 8 billion posts/day, Clearview 50–60B images, Flock 20B reads/month) are largely vendor or advocacy figures and have not been independently audited.
- The analysis is US-centric for legal history. The China, UK and EU material is thinner.

## Unresolved questions

1. Was Section 702 reauthorized in the December 2026 year-end legislation, and with what query or warrant reforms? Did the FISC receive new certification applications before March 2027?
2. How much commercially available information (especially location and RTB data) do US agencies currently hold? The September 2026 "declassified" note on intel.gov/cai could not be interpreted.
3. What is the current (2025–26) installed base of surveillance cameras globally and in China, and what share is AI-analytics-enabled?
4. What are the full Bankston & Soltani hourly figures for foot pursuit, and how would an AI-era update price *interpretation* (cost per person-hour of reviewed video, audio or text)?
5. How accurate are AI photo geolocation and LLM attribute inference on systematic, representative benchmarks, as opposed to curated demos? What are the error rates for misidentification?
6. Does retrospective re-analysis of legacy data by new AI models (e.g., Clearview-style archives, ALPR histories) count as a new "search" under *Carpenter*-style reasoning? No court has squarely addressed this.
7. Year-2000 baselines for US digital ad revenue and global data volume still need primary-source confirmation.

## Sources

1. FISA Section 702: Congress passes short-term surveillance program extension just before deadline — CNBC — 2026 — https://www.cnbc.com/2026/04/30/fisa-section-702-congress-extension.html
2. FISA Section 702 Reauthorization Tracker — Reclaim The Net — 2026 — https://reclaimthenet.org/bill/fisa-section-702-reauthorization
3. FISA Section 702 and the 2024 Reforming Intelligence and Securing America Act (R48592) — Congressional Research Service — 2025 — https://www.congress.gov/crs-product/R48592
4. A key U.S. spy tool has lapsed — now what? — NPR — 2026 — https://www.npr.org/2026/06/12/nx-s1-5856291/fisa-702-surveillance
5. Section 702 Surveillance Will Not Lapse if Reauthorized by March 17, 2027 (one-pager) — Brennan Center for Justice — 2026 — https://www.brennancenter.org/media/16516/download/bcj_one-pager_fake-december-deadline_0.pdf
6. Section 702 surveillance will continue until March 2027 even if statute expires — Brennan Center for Justice — 2026 — https://www.brennancenter.org/index%2Ephp/our-work/research-reports/section-702-surveillance-will-continue-until-march-2027-even-if-statute
7. Timeline for 702 Reauthorization (December 9) — ODNI / INTEL.gov — 2026 — https://www.intel.gov/assets/documents/702-documents/Timeline_for_702_Reauthorization_December_9.pdf
8. House Republican Leaders Tee Up FISA Vote Under Suspension of the Rules — The American Prospect — 2026 — https://prospect.org/2026/12/16/house-republican-leaders-fisa-vote-jim-himes/
9. 46 House Members Tell Leaders to Keep FISA 702 Out of NDAA and Stopgap — Policyquant — 2026 — https://policyquant.com/news/house-46-lawmakers-fisa-702-ndaa-must-pass-letter-clayton-2026/
10. House passes 2-year extension of Section 702 — Reporters Committee for Freedom of the Press — 2024 — https://www.rcfp.org/house-passes-2-year-extension-of-section-702/
11. FISA Section 702 renewed — The Register — 2024 — https://theregister.com/2024/04/22/fisa_section_702_renewed/
12. FISA Section 702 Reauthorized for Two Years — Lawfare — 2024 — https://www.lawfaremedia.org/article/fisa-section-702-reauthorized-for-two-years
13. Statement by NSA Jake Sullivan on the upcoming vote on reauthorization and reform of FISA Section 702 — The White House (archived) — 2024 — https://bidenwhitehouse.archives.gov/briefing-room/statements-releases/2024/04/17/statement-by-national-security-advisor-jake-sullivan-on-the-upcoming-vote-on-reauthorization-and-reform-of-fisa-section-702
14. Statistical Transparency Report Regarding Use of National Security Authorities, CY2016 — ODNI — 2017 — https://www.dni.gov/files/icotr/ic_transparecy_report_cy2016_5_2_17.pdf
15. Annual Statistical Transparency Report for CY2020 — ODNI — 2021 — https://www.intel.gov/assets/documents/702-documents/statistical-transparency-report/2021_odni_annual_statistical_transparency_report_for_cy2020.pdf
16. Annual Statistical Transparency Report for CY2022 — ODNI — 2023 — https://archive.dni.gov/files/CLPT/documents/2023_ASTR_for_CY2022.pdf
17. Annual Statistical Transparency Report for CY2024 — ODNI — 2025 — https://www.odni.gov/wp-content/uploads/dlm_uploads/2025_ASTR_for_CY2024.pdf
18. Annual Statistical Transparency Report for CY2025 — ODNI — 2026 — https://www.dni.gov/files/CLPT/documents/2026_ASTR_for_CY2025.pdf
19. DNI Haines Statement on Declassified Report on Commercially Available Information — ODNI — 2023 — https://dni.gov/index.php/newsroom/press-releases/press-releases-2023/3701-dni-haines-statement-on-declassified-report-on-commercially-available-information
20. Commercially Available Information — INTEL.gov — 2024–2026 — https://www.intel.gov/cai
21. Tiny Constables and the Cost of Surveillance: Making Cents Out of United States v. Jones — Kevin Bankston & Ashkan Soltani, Yale Law Journal Online — 2014 — https://yalelawjournal.org/forum/tiny-constables-and-the-cost-of-surveillance-making-cents-out-of-united-states-v-jones
22. The Cost of Surveillance — Ashkan Soltani — 2014 — https://ashkansoltani.org/2014/01/09/the-cost-of-surveillance/
23. United States v. Jones, 565 U.S. 400 (2012) — Cornell LII — 2012 — https://www.law.cornell.edu/supremecourt/text/10-1259
24. Opinion recap: Tight limit on police GPS use — SCOTUSblog — 2012 — https://www.scotusblog.com/2012/01/opinion-recap-tight-limit-on-police-gps-use
25. Carpenter v. United States, 585 U.S. ___ (2018) — Justia — 2018 — https://supreme.justia.com/cases/federal/us/585/16-402
26. U.S. Dept. of Justice v. Reporters Committee for Freedom of the Press, 489 U.S. 749 (1989) — Cornell LII — 1989 — https://www.law.cornell.edu/supremecourt/text/489/749
27. Data Brokers: A Call for Transparency and Accountability — Federal Trade Commission — 2014 — https://www.ftc.gov/system/files/documents/reports/data-brokers-call-transparency-accountability-report-federal-trade-commission-may-2014/140527databrokerreport.pdf
28. FTC Recommends Congress Require the Data Broker Industry to be More Transparent — FTC — 2014 — https://www.ftc.gov/news-events/news/press-releases/2014/05/ftc-recommends-congress-require-data-broker-industry-be-more-transparent-give-consumers-greater
29. Your apps know where you were last night, and they're not keeping it secret (NYT, republished) — The Irish Times / New York Times — 2018 — https://www.irishtimes.com/business/technology/your-apps-know-where-you-were-last-night-and-they-re-not-keeping-it-secret-1.3726102
30. Unique in the Crowd: The privacy bounds of human mobility — de Montjoye et al., Scientific Reports — 2013 — https://pmc.ncbi.nlm.nih.gov/articles/PMC3607247
31. Guardian US (2014 Pulitzer Prize for Public Service) — Pulitzer Prizes — 2014 — https://www.pulitzer.org/winners/guardian-us
32. PCLOB USA Freedom Act Report (Unclassified) — Privacy and Civil Liberties Oversight Board — 2020 — https://documents.pclob.gov/prod/Documents/OversightReport/87c7e900-6162-4274-8f3a-d15e3ab9c2e4/PCLOB%20USA%20Freedom%20Act%20Report%20(Unclassified).pdf
33. DOJ OIG Releases Report on FBI's Use of Section 215 of the Patriot Act — DOJ Office of the Inspector General — 2008 — https://oig.justice.gov/news/doj-oig-releases-report-fbis-use-section-215-patriot-act-0
34. Issue brief: Bulk collection of records under Section 215 of the PATRIOT Act — Center for Democracy & Technology — 2013 — https://cdt.org/blogs/2103nsa-bulk-collection-more-just-phone-records
35. One Billion Surveillance Cameras Expected by 2021 — Security Today (citing IHS Markit) — 2019 — https://securitytoday.com/articles/2019/12/09/one-billion-surveillance-cameras-expected.aspx
36. U.S. Security Camera Penetration Rate Rivals China's, Report Says — Security Sales & Integration (citing IHS Markit) — 2019 — https://www.securitysales.com/news/security-camera-penetration-rate/105543/
37. China the most surveilled nation? The US has the largest number of CCTV cameras per capita — South China Morning Post — 2019 — https://www.scmp.com/tech/gear/article/3040974/china-most-surveilled-nation-us-has-largest-number-cctv-cameras-capita
38. The world's most surveilled cities — Comparitech — 2021–2023 — https://www.comparitech.com/vpn-privacy/the-worlds-most-surveilled-cities/
39. England Has One Surveillance Camera for Every 11 People — Reason (citing BSIA) — 2013 — https://reason.com/?p=195966
40. How many CCTV cameras are in the UK? — Clarion Security Systems — 2022 — https://clarionuk.com/?p=6051
41. Public space CCTV: research findings — Scottish Government — 2023 — https://gov.scot/publications/public-space-cctv-scotland/pages/6
42. NISTIR 8238: Ongoing Face Recognition Vendor Test, Part 2: Identification — NIST — 2018 — https://nvlpubs.nist.gov/nistpubs/ir/2018/NIST.IR.8238.pdf
43. How Accurate are Facial Recognition Systems – and Why Does It Matter? — CSIS — 2020 — https://www.csis.org/blogs/technology-policy-blog/how-accurate-are-facial-recognition-systems-%E2%80%93-and-why-does-it-matter
44. Clearview facial recognition searches double, database reaches 50B images — Biometric Update — 2024 — https://www.biometricupdate.com/202406/clearview-facial-recognition-searches-double-database-reaches-50b-images
45. IDC: Expect 175 zettabytes of data worldwide by 2025 — Network World — 2018 — https://www.networkworld.com/article/3325397/storage/idc-expect-175-zettabytes-of-data-worldwide-by-2025.html
46. Data Creation and Replication Will Grow at a Faster Rate Than Installed Storage Capacity (IDC Global DataSphere and StorageSphere) — IDC via Business Wire — 2021 — https://www.businesswire.com/news/home/20210324005175/en/Data-Creation-and-Replication-Will-Grow-at-a-Faster-Rate-Than-Installed-Storage-Capacity-According-to-the-IDC-Global-DataSphere-and-StorageSphere-Forecasts
47. What's the real story behind the explosive growth of data? — Redgate — n.d. — https://www.red-gate.com/blog/database-development/whats-the-real-story-behind-the-explosive-growth-of-data
48. Big data statistics: how much data is there in the world? — Rivery (citing Statista/IDC) — 2025 — https://rivery.io/blog/big-data-statistics-how-much-data-is-there-in-the-world/
49. Hard Drive Cost Per Gigabyte — Backblaze — 2017/2022 — https://www.backblaze.com/blog/hard-drive-cost-per-gigabyte/
50. What data storage looked like in the early 2000s vs. today — Engadget — n.d. — https://engadget.com/2318027/what-data-storage-looked-like-early-2000s-vs-today/
51. Mobile Fact Sheet — Pew Research Center — 2025/2026 — https://www.pewresearch.org/internet/fact-sheet/mobile/
52. Internet, Broadband Fact Sheet — Pew Research Center — 2025 — https://www.pewresearch.org/internet/fact-sheet/internet-broadband/
53. Almost three-quarters of the population are online (Facts and Figures 2025) — ITU — 2025 — https://www.itu.int/itu-d/reports/statistics/2025/10/15/ff25-internet-use
54. Measuring digital development: Facts and Figures 2019 — ITU — 2019 — https://www.itu.int/hub/publication/d-ind-ict_mdd-2019/
55. Facts and Figures 2026: Foreword — ITU — 2026 — https://www.itu.int/itu-d/reports/statistics/2026/10/13/ff26-foreword/
56. Internet penetration (table citing ITU) — Wikipedia — n.d. — https://www.Wikipedia.org/wiki/Internet_penetration
57. Ericsson Mobility Report: key figures — Ericsson — 2025/2026 — https://www.ericsson.com/en/reports-and-papers/mobility-report/dataforecasts/key-figures
58. Digital Ad Revenue Surges 15% YoY in 2024, Climbing to $259B — IAB — 2025 — https://www.iab.com/news/digital-ad-revenue-2024/
59. Amazon, Microsoft and Google command 63% of the cloud infrastructure services market — Lightwave (citing Synergy Research) — 2025 — https://www.lightwaveonline.com/home/article/55337257/amazon-microsoft-and-google-command-63-of-the-cloud-infrastructure-services-market
60. Beyond Memorization: Violating Privacy via Inference with Large Language Models — Staab, Vero, Balunović, Vechev (ICLR 2024) — 2023/2024 — https://arxiv.org/abs/2310.07298
61. Doxing via the Lens: Revealing Privacy Leakage in Image Geolocation for Agentic Multi-Modal Large Reasoning Model — arXiv — 2025 — https://arxiv.org/abs/2504.19373v2
62. Disrupting malicious uses of AI: Peer Review — OpenAI — 2025 — https://openai.com/index/disrupting-malicious-uses-of-ai-peer-review
63. LLM inference price trends — Epoch AI — 2025 — https://epoch.ai/blog/llm-inference-price-trends
64. The plunging price of thought — Epoch AI — 2025/2026 — https://epoch.ai/publications/the-plunging-price-of-thought
65. The Price of Progress: Algorithmic Efficiency and the Falling Cost of AI Inference — Gundlach et al. (arXiv) — 2025 — https://arxiv.org/abs/2511.23455
66. Whisper API pricing — Cekura — 2026 — https://www.cekura.ai/blogs/whisper-api-pricing
67. How much does transcription cost — VexaScribe — 2026 — https://vexascribe.com/how-much-does-transcription-cost
68. ICE enlists Palantir to develop all-seeing 'ImmigrationOS' — The Register — 2025 — https://www.theregister.com/2025/04/21/ice_enlists_palantir_to_develop/
69. Palantir (Dec 4 2025 coverage of ICE contract renewal) — Philadelphia Inquirer — 2025 — https://www.inquirer.com/politics/nation/palantir-20251204.html
70. ICE Is Going on a Surveillance Shopping Spree — EFF — 2026 — https://www.eff.org/deeplinks/2026/01/ice-going-surveillance-shopping-spree
71. ICE contract reveals AI social media monitoring capabilities, raises surveillance questions — Biometric Update — 2026 — https://www.biometricupdate.com/202610/ice-contract-reveals-ai-social-media-monitoring-capabilities-raises-surveillance-questions
72. ICE can keep intelligence from social media monitoring for decades — Biometric Update — 2026 — https://www.biometricupdate.com/202612/ice-can-keep-intelligence-from-social-media-monitoring-for-decades
73. ICE Is Monitoring 8 Billion Social Media Posts a Day — State of Surveillance — 2026 — https://stateofsurveillance.org/news/ice-social-media-surveillance-zignal-labs-8-billion-posts-2026/
74. AI systems with 'unacceptable risk' are now banned in the EU — TechCrunch — 2025 — https://techcrunch.com/2025/02/02/ai-systems-with-unacceptable-risk-are-now-banned-in-the-eu/
75. 120,000 Flock Cameras Track American Drivers — All About Cookies — 2025/2026 — https://allaboutcookies.org/flock-license-plate-tracking
76. Flock license plate readers spread as cities weigh privacy, oversight — Atlanta News First — 2026 — https://www.atlantanewsfirst.com/2026/05/18/flock-safety-cameras-help-solve-crimes-whos-watching-watchers/
