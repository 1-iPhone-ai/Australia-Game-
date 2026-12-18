# Government and Institutional Power — Research Dossier

Workstream prefix: **GOV** · Study: *AI and the Future of Privacy: The Economics of Information Sovereignty* · Compiled 2026-12-18

## Scope and method

**Questions covered.** This workstream looks at how governments used AI-enabled surveillance between 2020 and 2026, and where the legal and political limits now sit. The focus is the United States: FISA Section 702, purchases of commercially available information (CAI), ICE/DHS use of data brokers and facial recognition, Clearview AI, Palantir ImmigrationOS, DOGE-era data consolidation, and Flock Safety ALPR networks. It also covers global diffusion (the Carnegie AIGS index), UK police live facial recognition (LFR), and documented civil-liberties harms (wrongful arrests).

**Searches run (15).** The searches covered:
- FISA 702 status in 2026 (2 searches)
- the ODNI 2022 CAI report
- the Carnegie AIGS 2019 index and its 2022 update (2 searches)
- Clearview usage and scale (2 searches) and Clearview's ICE/CBP contracts
- Palantir ImmigrationOS
- ICE data-broker contracts (LexisNexis / Thomson Reuters)
- ICE Mobile Fortify
- IRS–ICE data sharing and DOGE (2 searches)
- the SSA/DOGE whistleblower case
- Flock Safety scale and ICE access
- US wrongful arrests from facial recognition
- Metropolitan Police LFR statistics

**Source types.** The sources were Congressional Research Service products, ODNI releases, court-reporting (D.C. Circuit), Carnegie Endowment / Mendeley datasets, Pew Research, the University of Washington Center for Human Rights, ACLU and EPIC, police force press releases, and reputable journalism: CBS, NPR, The Record, BBC, The Register, The Intercept, Chicago Sun-Times, FedScoop, Axios, 404 Media and Biometric Update.

**Tool limitations (material).**
1. **Search budget exhausted.** The web-search budget is shared across agents in this workflow, and it ran out after 15 searches. That is below the 15–30 target, and several required sub-topics could not be searched.
2. **Primary pages unreachable.** WebFetch to primary sources failed: news.met.police.uk and pewresearch.org did not resolve because they are outside the session's allowed network domains. Full-text verification of those primary documents was not possible. Those hosts would need to be allowed in the session's network settings to fetch them.
3. **Snippet reliance.** Most figures below rest on search-result snippets and summaries.
4. **Unverified sections.** Some topics are covered only from background knowledge, not from in-session searches: China (Skynet/Sharp Eyes, IJOP, social credit), the UK Investigatory Powers (Amendment) Act 2024 and the Apple ADP technical capability notice, the EU AI Act RBI exceptions, Russia, Pegasus/Predator, and US real-time crime centers. They are treated **qualitatively only** and marked **[UNVERIFIED-IN-SESSION]**. No numbers are given for them and they are excluded from the JSON claims.

## Key findings

1. **Section 702 lapsed in 2026 but collection did not stop.** FISA Section 702 was due to sunset on April 20, 2026 under RISAA. After two short-term extensions it lapsed as a statute on June 12, 2026, the first lapse since 2008. Collection continued under FISC certifications running to about March 2027. On Dec 16–17, 2026 the House passed a six-month extension (333–88, to June 17, 2027), and it is stalled in the Senate. This shows the "sunset" lever is weaker than it looks. [GOV-01, GOV-02, GOV-03, GOV-04, GOV-05]
2. **Buying data substitutes for warrants.** The ODNI's own 2022 advisory panel found that the Intelligence Community buys large volumes of commercially available information that can reveal intimate details, and that the IC did not know how much it bought. The 2024 ODNI framework regulated "Sensitive CAI" but did not prohibit it. [GOV-06, GOV-07, GOV-08]
3. **AI surveillance spread quickly worldwide.** Countries documented using AI/big-data public surveillance rose from **75 of 176 (2019)** to **97 of 179 (2022)**. Public facial recognition rose from 64 to 78 countries, and smart policing from 52 to 69. Chinese-linked vendors supplied 63 countries in 2019, and just over half of advanced democracies were also users. [GOV-09, GOV-10, GOV-11, GOV-12]
4. **Clearview grew while DHS bought in.** Clearview's vendor-claimed database grew from about 20B images (2022) to 30B (2023), 50+B (ICE contract, 2025) and 60+B (CBP contract). The company claimed about 1M US police searches by 2023. ICE HSI signed a contract of up to $9.2M in September 2025. [GOV-13, GOV-14, GOV-15, GOV-16, GOV-17]
5. **Immigration enforcement is the main federal AI-surveillance use case in 2025–26.** Palantir's ImmigrationOS (about $30M sole-source in April 2025, about $60M after the September 2025 renewal), the Mobile Fortify field face-matching app (about 100,000 uses reported, with expansion to deputized local police planned), and about $51.6M in Thomson Reuters/LexisNexis data-aggregation contracts form an integrated targeting stack. [GOV-18, GOV-19, GOV-20, GOV-21, GOV-22, GOV-23]
6. **Pooling data across agencies met legal limits.** The D.C. Circuit (Sept 8, 2026) held that the IRS procedure for giving ICE taxpayer addresses violated IRC §6103. About 47,289 addresses had already been disclosed, out of about 1.28M requested. A DOGE-era whistleblower alleged a copy of the SSA NUMIDENT file (300M+ people) was placed in an insecure cloud environment; SSA disputes this. [GOV-24, GOV-25, GOV-26]
7. **Local ALPR networks feed federal enforcement through informal channels.** Pew mapped about 109,577 Flock cameras (Flock claims 120,000+ in about 6,000 communities). Audit logs show local agencies searching on behalf of ICE and Border Patrol. At least 30 localities (by another count 53) cancelled contracts in 2025–26, though Flock says growth continues. [GOV-27, GOV-28, GOV-29]
8. **Documented wrongful arrests from facial recognition are few but rising and certainly undercounted.** The counts are 8 or more (Washington Post, January 2025), 14 (ACLU, April 2026) and 16 or more (an expert estimate). [GOV-30, GOV-31, GOV-32]
9. **The UK Met scaled LFR into routine operations.** It reports 962 LFR arrests (Sept 2024–Sept 2025), about 1,135 facial-recognition arrests in calendar 2025, and 173 arrests from a fixed-camera pilot in Croydon. The bias claims (about 80% of false flags being Black, per critics) remain disputed. [GOV-33, GOV-34, GOV-35, GOV-36, GOV-37]
10. **The constraint has moved.** In the US, the binding constraint on government AI surveillance is no longer collection statutes. It is procurement, data-sharing law and local political control over vendor contracts. *(analytical inference)* [GOV-38]

## Detailed analysis

### 1. United States: statutory surveillance (FISA Section 702)

Section 702 permits warrantless collection of the communications of non-US persons reasonably believed to be abroad. Americans' communications are collected "incidentally", and the FBI can query them. The 2024 Reforming Intelligence and Securing America Act (RISAA) reauthorized it with a sunset of **April 20, 2026** [GOV-01].

The 2026 reauthorization fight ended in a statutory lapse:
- Congress passed two short-term extensions after April.
- The House rejected a further short extension on June 11, reported as 198–218.
- Section 702's authority lapsed on June 12, 2026, the first lapse since the authority was created in 2008 [GOV-02].

The lapse was largely symbolic in operational terms. Section 702 runs on one-year certifications approved by the FISA Court, and collection continued under certifications expiring around **March 16–17, 2027** [GOV-03].

On December 16–17, 2026 the House passed a six-month extension to **June 17, 2027** by **333–88** under suspension of the rules. As of the compilation date the bill faces a hostile Senate path: Sen. Mike Lee vowed to block any extension lacking a warrant requirement, and Majority Leader Thune acknowledged there was no clear path forward [GOV-04].

One tracker reports an April 29, 2026 House vote (235–191) renewing to 2029. No corroboration was found and it conflicts with the better-sourced lapse narrative, so it is classified as **disputed** [GOV-05].

**Interpretation (analytical inference).**
- The certification structure decouples political sunsets from collection. That weakens Congress's leverage, because a lapse does not create an immediate operational cliff.
- The core reform demand, a warrant requirement for US-person queries, remains unresolved after two reauthorization cycles.
- AI matters here mainly downstream. Machine translation, entity resolution and large-scale querying raise the analytical yield of incidentally collected data. That increases the privacy cost of the same legal authority even if the collection rules stay fixed.

### 2. Buying data instead of compelling it: commercially available information

The ODNI Senior Advisory Group report (dated January 2022, declassified June 2023 after pressure from Sen. Wyden and an EPIC FOIA request) made three findings [GOV-06]:
- The IC acquires a "large volume" of CAI.
- CAI can reveal sensitive and intimate information, which creates privacy, civil-liberties and counterintelligence risks.
- In EPIC's reading, the IC did not know how much CAI it buys, what types, or how it is used [GOV-07].

The report noted that *Carpenter v. United States* requires a warrant for persistent cell-site location data. Agencies have nonetheless read Carpenter narrowly so that buying comparable data from brokers is permitted [GOV-07].

The panel recommended cataloguing CAI acquisitions and setting sensitivity standards rather than banning purchases, partly on the argument that adversaries can buy the same data. That argument is the main national-security case for CAI. ODNI's May 2024 framework created a "Sensitive CAI" category with tighter handling rules [GOV-08], which made the practice official rather than ending it.

**Observe vs infer.** Broker data such as device location pings, credit headers and licence-plate reads records **observed** events. The intrusive output, however, is usually **inferred**: AI-assisted pattern-of-life analysis turns those observations into a person's home, workplace, religious attendance or associations. The legal framework regulates the purchase of the observations. It does not regulate the inferences derived from them. *(analytical inference)*

**Law-enforcement analogue.** ICE's 2021 LexisNexis contract ($16.8M) gave access to aggregated credit history, licence-plate data and cell-subscriber information [GOV-20]. A 2026 investigation found three flagship Thomson Reuters/LexisNexis contracts worth about **$51.6M**; TR's $22.8M LEIDS-5 contract was set to expire May 31, 2026 [GOV-21]. Whether it was renewed was not verified.

### 3. Facial recognition at federal scale: Clearview AI and Mobile Fortify

**Clearview** scrapes publicly accessible web images into a face-search index. Every scale metric available is a **vendor claim or a contract description**, never an independent audit:

| Year | Claimed database size | Source context |
|---|---|---|
| 2022 | ~20B images | CEO, retrospective |
| 2023 | ~30B images | CEO interview |
| 2025 | "50+ billion" | ICE HSI contract |
| 2025–26 | "more than 60 billion" | CBP contract |

These come from [GOV-14, GOV-16, GOV-17]. The 2020 client-list leak showed use by more than 2,200 organisations in 27 countries, including ICE, DOJ components and retailers; Clearview disputed its accuracy [GOV-15]. By March 2023 the company told the BBC that US police had run "nearly a million" searches [GOV-13]. The only independent check found was one agency, Miami PD, at about 450 searches a year.

In September 2025 ICE HSI signed a contract of up to **$9.2M**, days before the "Midway Blitz" Chicago operation [GOV-16]. CBP planned a smaller contract (about $225K, 15 licences) at its National Targeting Center [GOV-17]. Sens. Markey, Merkley and Wyden and Rep. Jayapal introduced the "ICE Out of Our Faces Act" to bar ICE and CBP from such tools; no evidence of passage was found.

**Mobile Fortify** is an ICE smartphone app first reported by 404 Media from leaked emails. It does facial recognition and contactless fingerprint capture against DHS biometric holdings, and reportedly against state driver's-licence photos. WIRED reporting, relayed by a tracker, puts field use at about **100,000** times. ICE has not published the algorithm's identity or accuracy testing [GOV-22]. A June 2026 document indicates plans to extend the app to ICE-deputized local police [GOV-23]. These figures are low-confidence until primary documents are available.

**Observe vs infer.** A camera **observes** a face. The identity match is a probabilistic **inference**: a similarity score above a threshold. Field use without published error rates turns a statistical inference into an operational fact on the street, and wrongful arrests (section 7) show how that goes wrong.

### 4. Integration platforms: Palantir ImmigrationOS

ICE awarded Palantir about **$30M** (reported $29.8–29.9M) in April 2025 on a sole-source basis, citing an "urgent and compelling need". The money funds "ImmigrationOS", described as supporting "targeting and enforcement prioritization", "streamlining selection and apprehension operations" and near-real-time visibility of self-deportation [GOV-18]. A September 25, 2025 renewal brought the total to about **$60M** [GOV-19]. ICE and Palantir declined to say how many people the system tracks or which data sources it ingests.

**Interpretation (analytical inference).** ImmigrationOS is the integration layer. Its value comes from fusing feeds that are each lawfully obtained (broker data, CBP/ICE biometrics, possibly IRS address data, ALPR hits) into ranked target lists. The product is an inference about who to apprehend, which is exactly where the explainability and error-rate disclosures discussed above are absent.

### 5. Federal data consolidation and DOGE (2025–2026)

**IRS → ICE.** An IRS–ICE MOU was signed on April 7, 2025. Courts have since split the arrangement in two:
- **The MOU itself.** The D.C. Circuit affirmed denial of an injunction on Feb 24, 2026 [GOV-25].
- **The data-exchange procedure.** On **Sept 8, 2026** a unanimous panel (Judge Pillard writing) held that the procedure "indisputably contravenes" IRC §6103 and upheld the November 2025 district-court injunction. ICE had requested last-known addresses for about **1.28M** people, and the IRS had disclosed about **47,289** addresses. Requests were matched mechanically even when they lacked the statutory information required [GOV-24].

This is the clearest **court-adjudicated** limit on AI-era data pooling found in this workstream.

**SSA NUMIDENT.** In August 2025 SSA Chief Data Officer Charles Borges filed a whistleblower disclosure. He alleged that DOGE-affiliated staff copied NUMIDENT, the master Social Security card application file covering more than 300M people, into a cloud environment without independent security controls, over internal objections. SSA said it was "not aware of any compromise". Borges later left in what he called an involuntary resignation [GOV-26]. This is an **allegation** and is classified as disputed.

One search summary indicated that the court also paused broader ICE–DOGE data sharing in late November 2025 and that DOGE staffing within agencies was later scaled back. That was not independently verified.

**Interpretation (analytical inference).** Statutory confidentiality regimes written for siloed paper-era agencies (§6103, the Privacy Act, SSA rules) are the main barrier to a unified federal identity graph. AI raises the payoff from breaching those silos, because entity resolution across databases becomes cheap. That is why the 2025–26 conflicts centred on data access rather than on new sensors.

### 6. Local infrastructure: Flock Safety ALPR and real-time crime centers

**Scale.** Pew counted **109,577** Flock ALPR nodes in OpenStreetMap (accessed Sept 17, 2026); Georgia, Ohio and Texas have the highest density per capita. Flock itself claimed **120,000+ cameras in about 6,000 communities** (Aug 2026), and the crowdsourced FlockHopper listed 132,225 [GOV-27]. All of these are estimates.

**Federal access.** Flock says CBP and HSI pilots have ended and that ICE has no "direct access". The University of Washington Center for Human Rights found something different [GOV-29]:
- at least **8** Washington State agencies appear to have enabled 1:1 sharing with Border Patrol in 2025;
- some agencies ran searches on behalf of ICE or Border Patrol.

Audit-log reviews by journalists showed similar proxy searching. This is "federated" surveillance: legal responsibility sits with thousands of local customers while the network effect is national.

**Backlash.** At least **30** localities had deactivated or cancelled since 2025 (NPR); another count says 53 in 20 states. Flock says new sign-ups far exceed cancellations [GOV-28].

**Real-time crime centers [UNVERIFIED-IN-SESSION].** RTCCs are police hubs that fuse CCTV, ALPR, gunshot detection and sometimes drone feeds. From background knowledge they expanded rapidly in US cities in the 2020s, but no searches were run in this session. No figures are offered.

### 7. Documented harms: wrongful arrests

Counts of publicly documented US wrongful arrests caused by reliance on facial recognition:
- **at least 8** (Washington Post investigation, January 2025) [GOV-30]
- **14** (ACLU, April 2026, covering February 2019–August 2025) [GOV-31]
- **at least 16** (an expert estimate reported by Fox News, undated) [GOV-32]

Named cases include Robert Williams, Porcha Woodruff and Michael Oliver, all arrested by Detroit police. Every compiler stresses that these are **lower bounds**: police rarely disclose FRT use to defendants, so most errors are invisible. The disproportionate share of Black victims in documented cases is consistent across sources. *(Note: the ACLU snippet did not give a racial breakdown figure; none is asserted here.)*

**Interpretation (analytical inference).** The harm comes from treating a probabilistic lead (an inference) as an identification (an observation). The policy fixes recurring in state laws are to require corroborating evidence and to disclose FRT use to the defence. Both are aimed at that gap.

### 8. United Kingdom

**Live facial recognition.** The Metropolitan Police reports:
- **962** LFR-attributed arrests from Sept 2024 to Sept 2025, more than a quarter for violence against women and girls (annual report) [GOV-33]
- "over 700" arrests in 2025 by September, including 50 sex offenders breaching conditions (Commissioner, September 2025) [GOV-34]
- about **1,135** facial-recognition arrests in calendar 2025, combining live and retrospective FR; the originating outlet is uncertain [GOV-36]
- about **173** arrests across 24 operations in the Croydon *fixed-camera* pilot (Oct 2025–Mar 2026), framed as "one arrest every 35 minutes" [GOV-35]

One search summary also reported that more than one million faces were scanned in Westminster across 34 deployments in 2025. The originating source was not captured, so the figure is excluded from claims and datasets.

The move from van-based deployments to permanently mounted cameras is a qualitative escalation. Critics, cited by The Register, claim about 80% of innocent people wrongly flagged were Black; the Met disputes discriminatory performance [GOV-37]. These are police-reported *output* metrics, and no independent net-effect evaluation was located.

**[UNVERIFIED-IN-SESSION]** The following were not verified in this session:
- the Home Office's 2025 consultation on a legal framework for police facial recognition and any national rollout of LFR vans;
- the **Investigatory Powers (Amendment) Act 2024**, which from background knowledge relaxed rules on bulk personal datasets with "low or no expectation of privacy" and extended the notices regime to give the government advance notice of providers' technical changes;
- the **Apple Advanced Data Protection / technical capability notice** dispute. From background knowledge: in early 2025 Apple withdrew ADP for new UK users after a reported TCN seeking access to encrypted iCloud data, and challenged it at the Investigatory Powers Tribunal; US officials later stated the UK had dropped the demand regarding Americans' data.

All of these require verification before use.

### 9. European Union, China, Russia, spyware [UNVERIFIED-IN-SESSION]

These topics could not be searched in this session. They are summarised qualitatively from background knowledge for context only. **None of the points below is a sourced claim.**

- **EU AI Act.** Article 5 prohibits real-time remote biometric identification (RBI) in publicly accessible spaces for law enforcement, with narrow exceptions:
  - targeted searches for victims of abduction or trafficking and for missing persons;
  - preventing a specific, substantial and imminent threat to life or a terrorist attack;
  - locating suspects of serious crimes listed in an annex.

  Use requires prior judicial or independent administrative authorization (with urgency carve-outs) and national enabling legislation. The prohibitions applied from February 2025. How many member states have legislated to use the exceptions is an open question.
- **China.** The "Skynet" urban camera programme and the rural "Sharp Eyes" programme built dense networked camera coverage with face recognition. In Xinjiang, the Integrated Joint Operations Platform (IJOP), documented by Human Rights Watch from a reverse-engineered app, flagged people for detention-related scrutiny based on behavioural indicators. "Social credit" is more fragmented than popular accounts suggest: mostly corporate and financial-compliance blacklists and local pilots rather than a single national citizen score.
- **Russia.** Moscow's city-wide face-recognition camera system has been reported (by Reuters, OVD-Info and others) to have been used to identify and detain protesters and people evading mobilization after 2022.
- **Spyware.** Citizen Lab and Amnesty Tech forensics documented NSO Group's Pegasus and Intellexa's Predator on devices of journalists, activists and politicians in multiple countries. The US Commerce Department placed NSO and Intellexa on the Entity List, and the Treasury sanctioned Intellexa-linked individuals.

### 10. The national-security case and the economics of state surveillance

**The government case** in the sourced material has three parts:
1. **Adversary parity.** Adversaries can buy the same CAI, so the IC should not be uniquely disarmed (ODNI SAG) [GOV-06].
2. **Operational yield.** Police report hundreds of LFR arrests, many for violent and sexual offences [GOV-33, GOV-34].
3. **Speed.** "Urgent and compelling need" was the justification for the sole-source ImmigrationOS award [GOV-18].

**Economic structure (analytical inference).**
- Government surveillance capacity is increasingly *rented* rather than built: per-seat Clearview licences, Flock subscriptions, broker data, Palantir platforms.
- Renting lowers the fixed cost and the political visibility of expanding surveillance. A $9.2M contract or a municipal camera subscription does not need a statute.
- Vendors capture network effects across thousands of customers, so a national-scale capability can emerge without any national-level authorization.

The 2025–26 counter-movements (city cancellations of Flock, the §6103 litigation, warrant fights over 702) all target this procurement-and-sharing layer [GOV-38].

## Quantitative evidence

**Table 1. AI surveillance diffusion (Carnegie AIGS)** [GOV-09, GOV-12]

| Technique | 2019 (of 176) | 2022 (of 179) |
|---|---|---|
| Any AI surveillance | 75 | 97 |
| Facial recognition | 64 | 78 |
| Smart/safe city | 56 | 64 |
| Smart policing | 52 | 69 |
| Social media surveillance | n/a | 38 |

Sources: Carnegie 2019 (https://carnegieendowment.org/research/2019/09/the-global-expansion-of-ai-surveillance); Mendeley 2022 (https://data.mendeley.com/datasets/gjhf5y4xjp)

**Table 2. Selected US federal AI/data-surveillance procurement** [GOV-16, GOV-18, GOV-19, GOV-20, GOV-21]

| Vendor / programme | Agency | Year | Value (USD) | Status |
|---|---|---|---|---|
| LexisNexis Accurint-type access | ICE | 2021 | 16.8M | historical |
| Palantir ImmigrationOS (initial) | ICE | Apr 2025 | ~30M | historical |
| Palantir ImmigrationOS (after renewal) | ICE | Sep 2025 | ~60M cumulative | historical |
| Clearview AI | ICE HSI | Sep 2025 | up to 9.2M | historical |
| Clearview AI | CBP | 2025–26 | ~225K | historical |
| TR + LexisNexis flagship contracts | ICE | 2026 | ~51.6M | estimate |

**Table 3. Clearview scale (vendor or contract claims, unaudited)** [GOV-13, GOV-14, GOV-16, GOV-17]

| Year | Images | Cumulative US police searches |
|---|---|---|
| 2022 | ~20B | — |
| 2023 | ~30B | ~1M (company claim) |
| 2025 | 50+B | — |
| 2025–26 | 60+B | — |

**Table 4. Met Police facial recognition arrest counts (windows overlap; not additive)** [GOV-33 to GOV-36]

| Window | Scope | Arrests |
|---|---|---|
| Jan–Sep 2025 | LFR | >700 |
| Sep 2024–Sep 2025 | LFR (annual report) | 962 |
| CY2025 | LFR + retrospective FR | ~1,135 (attribution uncertain) |
| Oct 2025–Mar 2026 | Croydon fixed-camera pilot | ~173 (24 ops) |

**Table 5. Documented US wrongful arrests from facial recognition (lower bounds)** [GOV-30, GOV-31, GOV-32]

| Compiler | Date | Count |
|---|---|---|
| Washington Post | Jan 2025 | ≥8 |
| ACLU | Apr 2026 (cases to Aug 2025) | 14 |
| Expert via Fox News | undated | ≥16 |

**Table 6. Other US scale indicators**

| Indicator | Value | Source / claim |
|---|---|---|
| Flock ALPR nodes mapped | 109,577 (Sep 2026) | Pew [GOV-27] |
| Flock self-reported cameras | 120,000+ in ~6,000 communities | Flock via Pew [GOV-27] |
| Localities cancelling Flock since 2025 | ≥30 (NPR); 53 (TechSpot) | [GOV-28] |
| IRS addresses disclosed to ICE | ~47,289 of ~1.28M requested | [GOV-24] |
| SSA NUMIDENT records allegedly copied | 300M+ (allegation) | [GOV-26] |
| Mobile Fortify field uses | ~100,000 | [GOV-22] |

## Contradictions and competing explanations

- **FISA 702 timeline.** An April 29, 2026 House vote renewing to 2029 (one tracker) conflicts with the well-corroborated June 2026 lapse. Outlets also disagree on whether the six-month extension passed on Dec 16 or Dec 17. [GOV-05 vs GOV-02/04]
- **Clearview metrics.** Database size and search volume are entirely self-reported. Agency-user counts vary (about 2,200 organisations in the 2020 leak; press figures of 2,400 vs 3,100 US agencies). Contract values for ICE (up to $9.2M) versus CBP (about $225K) are sometimes conflated in coverage.
- **Flock scale and federal access.** Pew's 109,577 vs Flock's 120,000+ vs FlockHopper's 132,225. Cancellations of at least 30 vs 53, and Flock says it is still growing net. Flock's "no direct access" statement is contradicted in practice by audit logs showing proxy searches.
- **IRS–ICE.** Headlines describe both "appeals court okays sharing" (Feb 2026) and "appeals court blocks sharing" (Sept 2026). These are different instruments (the MOU vs the data-exchange procedure), not a reversal.
- **LFR effectiveness and bias.** The Met attributes arrest volumes, and even a drop in the murder rate, to LFR. Critics dispute demographic fairness (about 80% of false flags being Black, per critics) and note there is no counterfactual evaluation. Competing explanations for falling crime (policing levels, wider trends) were not assessed.
- **Wrongful arrests.** The counts of 8, 14 and 16 differ by cutoff date and definition (FR-specific vs "AI mistakes"). All are acknowledged undercounts.
- **SSA/DOGE.** A whistleblower allegation versus the agency's denial. No adjudicated finding was located.

## Limitations

- Only 15 searches were possible before the shared budget ran out, and WebFetch to primary sources failed on network-domain restrictions (news.met.police.uk, pewresearch.org). Many figures come from search-result snippets rather than full documents.
- China, Russia, the EU AI Act, the UK IPA 2024 / Apple ADP dispute, Pegasus/Predator and RTCCs were not verified in this session. Those sections are qualitative background knowledge and are excluded from the JSON claims.
- Vendor and police metrics are self-interested and unaudited, and LFR arrest counts measure outputs, not outcomes.
- The Carnegie index is from 2019 and 2022. No 2024–26 global update was located, so 2026 diffusion is likely understated.
- Several sources are advocacy organisations or secondary aggregators. Claims are classified accordingly.

## Unresolved questions

1. Will the Senate pass the 702 extension before January 3, 2027, and what happens after certifications expire around March 2027? Will any warrant requirement for US-person queries be enacted?
2. Has the IC produced the CAI inventory the 2022 SAG recommended? Has the 2024 "Sensitive CAI" framework measurably reduced location-data purchases?
3. What are the data sources, population coverage and error rates of Palantir ImmigrationOS and Mobile Fortify? How many US citizens have been scanned in the field?
4. Did the Thomson Reuters LEIDS-5 contract renew after May 31, 2026?
5. What is the final legal footing of UK police LFR after the Home Office consultation, and how far has fixed-camera LFR spread beyond Croydon?
6. What is the outcome and current status of the UK–Apple ADP technical capability notice dispute?
7. Which EU member states have legislated to use the AI Act's real-time RBI exceptions, and how often have authorizations been granted?
8. What is the true national count of FR-driven wrongful arrests? This is unknowable without mandatory disclosure of FRT use to defendants.

## Sources

1. FISA Section 702 and the 2024 Reforming Intelligence and Securing America Act (R48592) — Congressional Research Service — 2025 — https://www.congress.gov/crs-product/R48592
2. House renews controversial spy authority for 6 months, sending measure to Senate — CBS News — 2026 — https://www.cbsnews.com/news/house-fisa-section-702-reauthorization-vote-surveillance-warrant-senate/
3. House votes to extend powerful surveillance law, but faces obstacles in Senate — The Record (Recorded Future News) — 2026 — https://therecord.media/house-votes-to-extend-powerful-surveillance-law-but-faces-obstacles-senate
4. FISA Section 702 Lapses for the First Time After House Vote — RecordingLaw — 2026 — https://www.recordinglaw.com/news/fisa-section-702-surveillance-lapse/
5. FISA Section 702 Reauthorization Tracker — Reclaim The Net — 2026 — https://reclaimthenet.org/bill/fisa-section-702-reauthorization
6. House Revives Controversial FISA Spy Powers in 333-88 Vote — Latin Times — 2026 — https://www.latintimes.com/house-votes-fisa-section-702-extension-june-2027-602952
7. DNI Haines Statement on Declassified Report on Commercially Available Information — ODNI — 2023 — https://dni.gov/index.php/newsroom/press-releases/press-releases-2023/3701-dni-haines-statement-on-declassified-report-on-commercially-available-information
8. ODNI report on intelligence agencies' data purchases underscores urgency of reform — EPIC — 2023 — https://epic.org/odni-report-on-intelligence-agencies-data-purchases-underscores-urgency-of-reform/
9. Commercially Available Information Statement (May 2024) — ODNI — 2024 — https://www.dni.gov/files/ODNI/documents/CAI/Commercially-Available-Information-Statement-May2024.pdf
10. ODNI report reveals significant privacy concerns for U.S. citizens — Lawfare — 2023 — https://www.lawfaremedia.org/article/odni-report-reveals-significant-privacy-concerns-for-u.s.-citizens
11. The Global Expansion of AI Surveillance — Carnegie Endowment (S. Feldstein) — 2019 — https://carnegieendowment.org/research/2019/09/the-global-expansion-of-ai-surveillance
12. AI & Big Data Global Surveillance Index (2022 updated) — Mendeley Data (S. Feldstein) — 2022 — https://data.mendeley.com/datasets/gjhf5y4xjp
13. Clearview AI used nearly 1m times by US police, it tells the BBC — BBC — 2023 — https://bbc.in/3LSa38Z
14. Clearview CEO claims company's database of scraped images is now 30 billion strong — Engadget — 2023 — https://www.engadget.com/clearview-ceo-claims-companys-database-of-scraped-images-is-now-30-billion-strong-174921576.html
15. Clearview's facial recognition app has been used by the Justice Department, ICE, Macy's, Walmart, and the NBA — BuzzFeed News — 2020 — https://www.buzzfeednews.com/ryanmac/clearview-ai-fbi-ice-global-law-enforcement
16. ICE, Trump, facial recognition, Clearview and police oversight — Chicago Sun-Times — 2025 — https://chicago.suntimes.com/the-watchdogs/2025/10/31/ice-trump-facial-recognition-clearview-police-oversight
17. DHS CBP contract for biometric facial recognition (Clearview) — FedScoop — 2025/2026 — https://fedscoop.com/dhs-cbp-contract-biometric-facial-recognition-ai/
18. ICE enlists Palantir to develop all-seeing 'ImmigrationOS' — The Register — 2025 — https://www.theregister.com/2025/04/21/ice_enlists_palantir_to_develop/
19. Palantir's partnership with ICE deepens — Axios — 2025 — https://www.axios.com/local/denver/2025/05/01/palantir-deportations-ice-immigration-trump
20. Palantir (ICE contract renewal coverage) — Philadelphia Inquirer — 2025 — https://www.inquirer.com/politics/nation/palantir-20251204.html
21. LexisNexis to provide giant database of personal information to ICE — The Intercept — 2021 — https://theintercept.com/2021/04/02/ice-database-surveillance-lexisnexis/
22. The legal tech giants powering ICE, Part 1 — LawNext — 2026 — https://www.lawnext.com/2026/04/the-legal-tech-giants-powering-ice-part-1-how-thomson-reuters-and-lexisnexis-helped-support-americas-immigration-surveillance-machine.html
23. ICE Is Using a New Facial Recognition App to Identify People, Leaked Emails Show — 404 Media — 2025 — https://www.404media.co/ice-is-using-a-new-facial-recognition-app-to-identify-people-leaked-emails-show/
24. ICE launches new facial-recognition app for internal immigration enforcement — Immigration Policy Tracking Project — 2025 — https://immpolicytracking.org/policies/ice-launches-new-facial-recognition-app-to-identify-people/
25. ICE plans to give local police facial recognition app for immigration enforcement — Biometric Update — 2026 — https://www.biometricupdate.com/202606/ice-plans-to-give-local-police-facial-recognition-app-for-immigration-enforcement
26. Updates on Litigation over the IRS-ICE Information-Sharing Agreement (LSB11413) — Congressional Research Service — 2026 — https://www.congress.gov/crs-product/LSB11413
27. Appeals court rules IRS broke privacy laws in turning over records to ICE — Washington Times — 2026 — https://www.washingtontimes.com/news/2026/sep/8/appeals-court-rules-irs-broke-privacy-laws-turning-records-ice/
28. DC Circuit rules IRS data sharing plan with ICE unlawful — Courthouse News Service — 2026 — https://www.courthousenews.com/dc-circuit-rules-irs-data-sharing-plan-with-ice-unlawful/
29. D.C. Circuit Blocks IRS-ICE Taxpayer Data Sharing — The Mindful Federal Employee — 2026 — https://www.themindfulfederalemployee.com/blog/dc-circuit-irs-ice-taxpayer-data-ruling-section-6103
30. Courts, IRS and tax data of undocumented immigrants — NPR — 2025 — https://www.npr.org/2025/05/13/nx-s1-5396461/courts-irs-tax-undocumented-immigrants
31. Whistleblower says Trump officials copied millions of Social Security numbers — NPR — 2025 — https://www.npr.org/2025/08/26/nx-s1-5517977/social-security-doge-privacy/page/3
32. Whistleblower: DOGE put Social Security database covering 300 million Americans on insecure cloud — CSO Online — 2025 — https://www.csoonline.com/article/4046997/whistleblower-doge-put-social-security-database-covering-300-million-americans-on-insecure-cloud.html
33. Whistleblower disclosure to Congress (court exhibit) — EFF (hosted) — 2025 — https://www.eff.org/files/2025/12/15/172-1_ex._a_-_whistleblower_disclosure_to_congress.pdf
34. What we know and don't know about Flock's license plate cameras — Pew Research Center — 2026 — https://www.pewresearch.org/short-reads/2026/11/09/what-we-know-and-dont-know-about-flocks-license-plate-cameras/
35. Why some cities are ditching their Flock license plate readers — NPR — 2026 — https://www.npr.org/2026/02/17/nx-s1-5612825/flock-contracts-canceled-immigration-surveillance-concerns
36. Leaving the Door Wide Open — University of Washington Center for Human Rights — 2025 — https://jsis.washington.edu/humanrights/2025/10/21/leaving-the-door-wide-open/
37. Number of US cities pulling the plug on Flock Safety AI — TechSpot — 2026 — https://www.techspot.com/news/111728-number-us-cities-pulling-plug-flock-safety-ai.html
38. How Many Flock Cameras Are In The US? — SlashGear — 2026 — https://www.slashgear.com/2242659/how-many-flock-cameras-in-the-us-why-hard-to-know/
39. More than a dozen wrongful arrests due to police reliance on facial recognition technology — ACLU — 2025/2026 — https://aclu.org/news/privacy-technology/more-than-a-dozen-wrongful-arrests-due-to-police-reliance-on-facial-recognition-technology
40. ACLU says 14 wrongful arrests now tied to police facial recognition — IDTechWire — 2026 — https://idtechwire.com/aclu-says-14-wrongful-arrests-now-tied-to-police-facial-recognition/
41. Police continue to use facial recognition software despite evidence of racial bias and false arrests — Fortune (Washington Post investigation) — 2025 — https://fortune.com/2025/01/16/police-continue-to-use-facial-recognition-software-despite-evidence-of-racial-bias-and-false-arrests
42. Police AI mistakes have led to at least 16 wrongful arrests, expert says — Fox News — n.d. — https://www.foxnews.com/us/grandmother-sues-alleged-ai-facial-recognition-error-led-months-jail-experts-sound-alarm
43. Live facial recognition has led to over 700 arrests this year, Met boss says — ITV News — 2025 — https://www.itv.com/news/london/2025-09-10/live-facial-recognition-has-led-to-over-700-arrests-this-year-met-boss-says
44. Live facial recognition helping to make the capital safer, according to new report — Metropolitan Police — 2025 — https://news.met.police.uk/news/live-facial-recognition-helping-to-make-the-capital-safer-according-to-new-report-502769
45. Metropolitan Police hails facial recognition tech after record year for arrests — The Register — 2025 — https://www.theregister.com/2025/11/03/metropolitan_police_hails_facial_recognition/
46. Met makes one arrest every 35 minutes during live facial recognition pilot — Metropolitan Police — 2026 — https://news.met.police.uk/news/met-makes-one-arrest-every-35-minutes-during-live-facial-recognition-pilot-509256
47. London cops hail fixed facial recognition cams after suspects collared every 35 mins — The Register — 2026 — https://www.theregister.com/public-sector/2026/05/13/london-cops-hail-fixed-facial-recognition-cams-after-suspects-collared-every-35-mins/5239521
48. London police says facial recognition contributed to murder rate drop — Biometric Update — 2026 — https://www.biometricupdate.com/202601/london-police-says-facial-recognition-contributed-to-murder-rate-drop
49. Clearview AI's facial recognition leads to privacy violations and wrongful arrests in US policing (incident record) — OECD.AI Incidents Monitor — 2023 — https://oecd.ai/en/incidents/2023-03-28-7c1e
