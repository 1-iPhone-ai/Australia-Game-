# AI Governance and Regulation — Research Dossier

Workstream prefix: **REG** · Study: *AI and the Future of Privacy: The Economics of Information Sovereignty* · Compiled 2026-12-18

## Scope and method

**Questions covered:** a comparison of AI, privacy and surveillance governance across:
- **United States:** federal vacuum; APRA fate; Executive Order 14365 (December 2025) on state AI laws and its 2026 follow-up; FTC posture; state comprehensive-privacy-law count; Illinois BIPA and its 2024 amendment; Texas CUBI and the Meta settlement; Colorado AI Act; California ADMT rules; state police facial-recognition laws.
- **European Union:** GDPR; AI Act Article 5 prohibitions; GPAI obligations; the Digital Omnibus; the CSAM regulation ("Chat Control").
- **China:** PIPL; deep-synthesis and generative-AI measures; facial-recognition measures; AI content labelling.
- **United Kingdom:** Data (Use and Access) Act 2025; Investigatory Powers (Amendment) Act 2024; live facial recognition (LFR).
- **Others:** India, Brazil, Japan, South Korea, Australia and Canada.
- **Model-level safeguards:** lab usage policies, and the open-weight bypass.
- **Regulatory capture and compliance-moat risks.**

**Searches run:** 16 web searches were attempted; 9 returned results and 7 were refused because the shared budget was exhausted.

Successful searches covered:
- EO 14365 and the DOJ AI Litigation Task Force
- US state privacy-law counts
- the Digital Omnibus on AI
- the GDPR part of the Digital Omnibus
- Chat Control/CSAR
- AI Act Article 5 and the Commission guidelines
- the Texas–Meta CUBI settlement
- the Illinois BIPA amendment (SB 2979)
- China's facial-recognition and AI-labelling measures

Refused searches covered:
- CMS GDPR fines
- DLA Piper fines
- Colorado AI Act (twice)
- California ADMT (twice)
- UK DUAA/LFR

**Source types:**
- government (Texas AG)
- standards and policy databases (Georgetown ETO AGORA, CSET translations)
- law-firm briefings (Greenberg Traurig, Covington/Inside Privacy, Orrick, CMS, Freshfields, Loeb, Manatt, Addleshaw Goddard, Seyfarth)
- NGO and advocacy sources (EFF, EDRi, Jacques Delors Centre)
- reputable journalism (Euronews, ABC/AP, Axios, Fortune, Engadget, The Register)
- several lower-quality compliance trackers, flagged where used

Evidence already gathered and sourced by sibling workstreams 01, 03, 05, 06 and 07 is reused and cited to their original URLs: GDPR fines, FTC orders, LFR arrests, lab threat reports and Section 702. **Those URLs were verified by the sibling agents, not re-fetched here.**

**Tool limitations (material):**
1. **Web search budget.** The budget is shared by every parallel agent and was exhausted repeatedly. Several research questions therefore have **no live source in this session**:
   - Colorado AI Act delay details
   - CPPA ADMT regulations
   - APRA fate
   - UK DUAA 2025 and IPA 2024
   - India DPDP Rules 2025
   - Brazil AI bill
   - Japan AI Promotion Act
   - Korea AI Basic Act
   - Australian statutory tort
   - Canada
   - GPAI Code of Practice signatories
   - lab usage-policy texts
   - the count of state police-FRT laws

   Where these are discussed, statements are tagged **[BR]**: *background recall from model training data (to about mid-2026), not verified against a live source in this session*. They must be verified before publication. They carry **no** claim IDs and are excluded from the JSON claims and datasets, except where flagged in dataset notes.
2. **WebFetch could not reach most primary sources.** europarl.europa.eu, dlapiper.com, iapp.org and en.wikipedia.org all failed DNS resolution, because they are outside the session's allowed domains. Every figure below therefore comes from search-result snippets or sibling workstreams, not full-text reading.
3. **Many 2026 EU procedural facts come from secondary compliance blogs.** Examples are Official Journal numbers and trilogue dates. They are marked low or medium confidence.

## Key findings

1. **The US still has no comprehensive federal privacy law. Federal action in 2025–2026 has run *against* state regulation rather than replacing it.**
   - Executive Order 14365, "Ensuring a National Policy Framework for Artificial Intelligence", was signed on 11 December 2025 (90 FR 58499).
   - The DOJ's AI Litigation Task Force was established on 9 January 2026, with the sole remit of challenging state AI laws.
   - Commerce's list of "onerous" state laws was due on 11 March 2026. Trackers could not locate it.
   - An executive order cannot itself preempt state law. No court has held a state AI law preempted. [REG-01, REG-02, REG-03, REG-04, REG-05]
2. **States fill the vacuum, but counts differ by method.** About 20 states had a comprehensive consumer privacy law *in effect* in January 2026. About 23 had *enacted* one by August 2026 under IAPP methodology, or 24 if Florida's narrower law is counted. [REG-06, REG-07]
3. **Biometric statutes with large penalties are the sharpest US privacy instruments.**
   - Texas obtained USD 1.4 billion from Meta under CUBI in July 2024. The state called it the largest settlement ever obtained by a single state. It did not require Meta to destroy models trained on the data.
   - Illinois narrowed BIPA's exposure in August 2024 (SB 2979). The change was to one recovery per person, not per scan. [REG-08, REG-09, REG-10, REG-11, REG-12]
4. **The EU has the only binding, cross-sector ban list for AI surveillance uses.** Since 2 February 2025, AI Act Article 5 has banned:
   - untargeted scraping of facial images to build recognition databases
   - emotion recognition in workplaces and schools, with medical and safety exceptions
   - several other practices, including real-time remote biometric identification by police, which is allowed only under narrow exceptions

   Fines reach EUR 35 million or 7% of worldwide turnover. The Commission's guidelines carve out important gaps. Two examples: face datasets used for training where people are not identified, and voice scraping. [REG-13, REG-14, REG-15, REG-16, REG-17]
5. **In 2026 the EU slowed its own AI rulebook.**
   - **Timetable:** the "Digital Omnibus on AI" was provisionally agreed on 7 May 2026 and adopted by Parliament (16 June) and Council (29 June).
   - **Delays:** Annex III high-risk obligations move from 2 August 2026 to 2 December 2027, a 16-month delay. Annex I product-embedded systems move to 2 August 2028.
   - **New bans:** the adopted text reportedly also *adds* prohibitions on AI-generated non-consensual intimate imagery and CSAM. [REG-18, REG-19, REG-20, REG-21]
6. **The GDPR part of the Omnibus is unresolved and contested.**
   - Parliament's committees received 1,840 amendments, and Parliament has no position yet.
   - The Council's mandate (October 2026) keeps the definition of personal data and adds a pseudonymisation clause, rather than adopting the Commission's "relative" definition.
   - Trilogues had not begun by late November 2026. [REG-22, REG-23]
7. **"Chat Control" remains unresolved.**
   - The voluntary-scanning derogation lapsed in April 2026 after a Parliament vote. It was then reinstated to 3 April 2028 (Reg. (EU) 2026/1881), excluding end-to-end encrypted services.
   - The permanent CSA Regulation failed to reach agreement at its June and September 2026 trilogues. The outcome of the 8 December 2026 trilogue was not found. [REG-24, REG-25, REG-26]
8. **China regulates private-sector facial recognition and synthetic media more prescriptively than the US, while leaving state surveillance unconstrained.**
   - Facial-recognition security measures took effect on 1 June 2025. CSET flags an R&D and model-training loophole.
   - AI content-labelling measures took effect on 1 September 2025, with a mandatory national standard, GB 45438-2025. [REG-27, REG-28]
9. **GDPR enforcement is large in aggregate, but modest per year and concentrated in one regulator.**
   - Cumulative fines reached about EUR 7.1 billion by January 2026, with about EUR 1.2 billion issued in 2025.
   - Ireland accounts for about 57% of the total.
   - Counting methods differ by about EUR 1 billion: CMS reports EUR 6.11 billion.

   A single US state biometric settlement (Texas–Meta, USD 1.4 billion) exceeded the EU's entire 2025 GDPR fine total. That comparison is our inference from the sourced figures. [REG-29, REG-30, REG-37]
10. **US federal privacy enforcement persists only as firm-specific FTC orders.** Examples are GM/OnStar (January 2026) and Kochava (May 2026). The CFPB withdrew its data-broker rule in May 2025. [REG-31, REG-32]
11. **Government biometric surveillance is expanding faster than governing statutes.**
    - London's Metropolitan Police attributed 962 arrests to LFR from September 2024 to September 2025.
    - The ACLU documents 14 US wrongful arrests from facial recognition.
    - The 2022 global index finds AI surveillance in 97 of 179 countries. [REG-33, REG-34, REG-40]
12. **Model-level safeguards are a thin layer.**
    - Labs ban accounts after the fact (OpenAI's "Peer Review" case).
    - Researchers bypass safeguards by splitting a re-identification task into benign steps, at a cost under USD 0.50 per attempt.
    - Open-weight models leave no vendor-side trace.

    Regulation that targets *uses and deployers* is more robust than regulation that relies on model refusals. That conclusion is our inference. [REG-35, REG-36, REG-39]
13. **Compliance-moat risk is real but double-edged.** Fixed compliance costs favour incumbents. Delays and "simplification" (the Omnibus, EO 14365) also tend to favour incumbents, because they lower risk for the largest data holders while enforcement capacity stays thin (analytical inference). [REG-38]

## Detailed analysis

### 1. United States: a federal vacuum, a federal attack on state rules, and a state patchwork

**Federal legislation.**
- **[BR]** The American Data Privacy and Protection Act (ADPPA) cleared the House Energy & Commerce Committee in 2022 (53–2) but never reached a floor vote.
- **[BR]** Its successor, the American Privacy Rights Act (APRA) discussion draft (April 2024), lost momentum after civil-rights and private-right-of-action provisions were stripped before a planned June 2024 markup that was cancelled. It died with the 118th Congress.
- No live source in this session shows a comprehensive federal privacy bill advancing in the 119th Congress. The federal baseline therefore remains sectoral (HIPAA, COPPA, GLBA, FCRA) plus FTC Act Section 5.

**Executive Order 14365.** The order was signed on 11 December 2025 and published at 90 FR 58499 [REG-01].
- It directed the Attorney General to create an **AI Litigation Task Force**. Trackers report this was done on 9 January 2026, with the "sole responsibility" of challenging state AI laws inconsistent with the order's policy [REG-02].
- It required Commerce to publish within 90 days, by 11 March 2026, an evaluation identifying "onerous" state AI laws. Public trackers report they **could not find a published list** on commerce.gov or ntia.gov. That is an absence of evidence, not a confirmed absence [REG-03].
- One tracker reports a single court action: DOJ intervention on 24 April 2026 in xAI's lawsuit against Colorado. This rests on secondary sources only [REG-04].
- Law-firm and tracker commentary agree that the order does not preempt anything by itself. Only Congress, or a court applying an existing federal statute or the dormant Commerce Clause, can do that, and no decision has held a state AI law preempted on the order's basis [REG-05].
- *Analytical inference:* the order raises litigation cost and uncertainty for state AI laws, especially algorithmic-discrimination statutes such as Colorado's. It does not reach privacy statutes of general application. Biometric and comprehensive-privacy laws are therefore far less exposed than AI-specific "high-risk" statutes.

**FTC posture.**
- The FTC under the 2025–2026 leadership has continued privacy enforcement through **firm-specific consent orders**, not rulemaking.
- It finalised the GM/OnStar order on 14 January 2026 (2–0 vote). The order includes a five-year ban on sharing precise geolocation and driving-behaviour data with consumer reporting agencies [REG-31].
- It announced a proposed settlement barring Kochava from selling sensitive location data on 4 May 2026 [REG-31].
- The CFPB withdrew its December 2024 proposed data-broker FCRA rule on 15 May 2025 [REG-32].
- **[BR]** The FTC also set aside or narrowed some AI-related orders from the previous administration, such as Rytr, in line with the July 2025 *AI Action Plan*'s instruction to review FTC actions that "unduly burden AI innovation". This is unverified here.
- *Inference:* the federal privacy floor is now "no deception, no egregious location-data sale". It is enforced one company at a time.

**State comprehensive privacy laws.**
- Counts vary by date and definition. A tracker citing IAPP says 20 states had a comprehensive law **in effect** as of January 2026 [REG-06].
- Another tracker says 23 states had **enacted** such laws by August 2026 under IAPP and FPF methodology, or 24 including Florida's narrower revenue-threshold law. A third source puts the number in force in October 2026 at 19, excluding Florida [REG-07].
- **[BR]** The enactment wave runs:
  - California, 2018
  - Virginia and Colorado, 2021
  - Utah and Connecticut, 2022
  - about seven more in 2023 (Iowa, Indiana, Tennessee, Montana, Texas, Oregon, Delaware)
  - about seven in 2024 (New Hampshire, New Jersey, Kentucky, Nebraska, Maryland, Minnesota, Rhode Island)
  - few or no new enactments in 2025
- The year series in the dataset below uses these recalled counts and is marked *estimate*.

**Illinois BIPA.**
- BIPA (2008) is the only biometric statute with a broad private right of action. Statutory damages are USD 1,000 per negligent and USD 5,000 per reckless or intentional violation.
- After the Illinois Supreme Court's 2023 *Cothron* decision treated each scan as a separate violation, the legislature passed SB 2979. Governor Pritzker signed it on 2 August 2024. It limits recovery to **one violation per person** under Sections 15(b) and 15(d), and recognises electronic signatures as a valid written release [REG-10].
- Commentators disagree on whether it applies retroactively to pending suits [REG-11].
- *Analytical inference:* the amendment cuts tail-risk exposure from theoretically trillions of dollars to per-person amounts. That makes BIPA risk insurable and priceable, which arguably also makes biometric collection more economically attractive at scale.

**Texas CUBI and Meta.**
- On 30 July 2024 the Texas Attorney General announced a **USD 1.4 billion** settlement with Meta, payable over five years. The case was under CUBI and the DTPA, over the "tag suggestions" facial-recognition feature. Texas described it as the largest settlement ever obtained by a single state [REG-08].
- Meta admitted no wrongdoing. It must seek state pre-approval for future biometric projects, but **was not required to destroy models trained on Texas biometric data**, as the state had originally sought [REG-09].
- The case followed Meta's earlier USD 650 million Illinois BIPA class settlement [REG-12].
- Sources disagree on CUBI's enactment year (2001 versus 2009). This is a minor contradiction.
- *Inference:* the settlement shows that a statute with **AG-only enforcement** can produce outsized penalties, provided the AG is motivated.

**Colorado AI Act. [BR]**
- SB 24-205 (May 2024) was the first US "high-risk AI" anti-discrimination statute.
- An August 2025 special session (SB25B-004) delayed its effective date from 1 February 2026 to 30 June 2026.
- Whether 2026 brought further amendment, delay or litigation is not verified here. The DOJ intervention in xAI v. Colorado [REG-04] suggests the statute was a primary preemption target.

**California CPPA/CalPrivacy ADMT regulations. [BR]**
- The CPPA board adopted regulations on automated decision-making technology, risk assessments and cybersecurity audits in July 2025. The Office of Administrative Law approved them in September 2025.
- The final rules were significantly narrowed from earlier drafts. "Behavioural advertising" was removed from scope, and ADMT was limited to "significant decisions".
- ADMT compliance is reported to start in 2027, with risk-assessment attestations phased through 2028.
- Exact dates are unverified in this session.

**Police facial recognition at state level. [BR]**
- A minority of states have statutes governing police FRT, including Washington, Utah, Virginia, Montana, Maine, Massachusetts, Maryland, Alabama, Colorado and others. Requirements vary: warrants or court orders, accuracy testing, and limits on FRT as sole probable cause.
- About two dozen cities banned police FRT from 2019 to 2021. Some, including New Orleans and Virginia's statewide ban, were later rolled back.
- No live count was obtained, so no number is claimed here.
- Against this, federal deployment expanded. ICE signed a Clearview contract of up to USD 9.2 million in September 2025, and the ACLU counts 14 documented wrongful arrests [REG-34]. Both are sibling-sourced.

### 2. European Union: the strongest rulebook, now being re-timed

**GDPR enforcement.**
- DLA Piper's January 2026 survey reports about **EUR 7.1 billion** in cumulative fines from 25 May 2018 to 10 January 2026, with about EUR 1.2 billion issued in 2025, roughly matching 2024.
- The Irish DPC accounts for about EUR 4.04 billion of the total (about 57%) [REG-29].
- The CMS Enforcement Tracker counts only publicly documented fines and reports about EUR 6.11 billion [REG-30].
- *Analytical inference:* EUR 1.2 billion a year is small relative to the largest platforms' revenues. The concentration in one regulator reflects the one-stop-shop mechanism, which also creates a single point of delay.

**AI Act Article 5. In force 2 February 2025** [REG-13]. Eight categories are banned. The privacy-relevant ones are:
- **Untargeted scraping** of facial images from the internet or CCTV to create or expand facial-recognition databases, under Art. 5(1)(e). This is a direct legislative response to the Clearview business model. The Commission's guidelines say face databases **not used to recognise people**, such as training sets where individuals are not identified, fall outside the ban. Scraping of other biometrics such as **voice** also falls outside it [REG-14].
- **Emotion recognition in workplaces and education**, under Art. 5(1)(f), with medical and safety exceptions. The Commission reads it to cover *intention* inference too. Examples include call-centre webcam or voice emotion tracking and emotion recognition in recruitment [REG-15].
- **Biometric categorisation** to infer sensitive traits such as race, political opinions or sexual orientation **[BR]**.
- **Real-time remote biometric identification in public spaces for law enforcement.** This is allowed only for enumerated purposes: targeted searches for victims, preventing imminent threats such as terrorism, and locating suspects of serious crimes listed in an annex. Each use needs prior judicial or independent authorisation, with urgency exceptions **[BR]**.

Penalties for Article 5 breaches reach **EUR 35 million or 7%** of worldwide annual turnover [REG-16]. Sources disagree on whether the Commission's 4 February 2025 guidelines are a "draft" or final, and they are non-binding in any case [REG-17].

*Observe versus infer:* the Act's structure tracks this study's observe/infer distinction. Remote biometric **identification** (matching an observed face to an identity) is restricted. Emotion and sensitive-trait **inference** is banned in specific contexts.

**GPAI obligations. [BR]**
- Obligations for providers of general-purpose AI models applied from **2 August 2025**: technical documentation, copyright policy, and a training-data summary using a Commission template. Models with systemic risk (above 10^25 FLOP) face additional obligations.
- A voluntary GPAI Code of Practice was published in July 2025. Most major US labs signed. Meta publicly declined, and xAI signed only the safety-and-security chapter.
- Commission enforcement powers over GPAI begin in August 2026.
- None of this is verified in this session.

**Digital Omnibus on AI.**
- The Commission proposed it in November 2025. Provisional agreement came on **7 May 2026**, with Parliament endorsement on 16 June 2026 and Council adoption on 29 June 2026 [REG-18].
- Annex III stand-alone high-risk obligations, which cover biometrics, employment, education and law enforcement, move from **2 August 2026 to 2 December 2027**. Annex I product-embedded systems move to **2 August 2028** [REG-19].
- One source gives entry into force as 27 July 2026, as Regulation (EU) 2026/1744. This is unverified against EUR-Lex [REG-20].
- One source reports the adopted text adds **two new Article 5 prohibitions**: AI-generated non-consensual intimate imagery and CSAM generation [REG-21].
- *Inference:* the EU deferred its **risk-management** regime while keeping its **prohibition** regime, and even widening it. For privacy that matters more than the headline "delay": the bans on face scraping and workplace emotion recognition were not paused.

**Digital Omnibus on data (GDPR).** This is a separate, slower track.
- **The Commission's proposal** introduces a *relative* concept of personal data: information may be personal for one entity but not for another that cannot reasonably re-identify. A new Article 41a would let the Commission set criteria for when pseudonymised data stops being personal [REG-23].
- **The Council's mandate** (dated 2 or 21 October 2026; sources conflict) keeps the existing definition and adds Article 25a. Under it, pseudonymised data is not personal data for a third party that cannot identify the person [REG-23].
- **Parliament:** the joint ITRE/LIBE file drew **1,840 amendments**, published by 27 July 2026. It was "awaiting committee decision" in September, and a committee vote is unlikely before early 2027. Trilogues have not begun [REG-22].
- **Critics:** the Jacques Delors Centre (March 2026) and EDRi argue the omnibus "heads in the wrong direction".
- *Inference:* the relative-identifiability test interacts directly with AI re-identification capability, which other workstreams document. A legal test that turns on what an entity can "reasonably" re-identify becomes less protective as AI lowers the cost of re-identification.

**CSAM Regulation ("Chat Control").**
- The interim ePrivacy derogation permits voluntary scanning. It **lapsed in early April 2026** after Parliament rejected an extension, by 311–228 on 26 March 2026 according to one source. Another source reports a narrower extension vote on 11 March, so the dates are unreconciled [REG-24].
- It was then reinstated as **Regulation (EU) 2026/1881**, applying until **3 April 2028** and excluding end-to-end encrypted services. The Council gave final approval on 23 July 2026 [REG-25].
- The permanent regulation failed to reach agreement at the fifth (29 June 2026) and sixth (29 September 2026) trilogues. A seventh was scheduled for 8 December 2026, and its outcome was not found [REG-26].
- **[BR]** The Council's general approach (November 2025, Danish presidency) dropped mandatory detection orders in favour of voluntary scanning plus risk mitigation. Critics argue the risk-mitigation and age-verification provisions still pressure encrypted services.
- The core dispute is unchanged: mandatory scanning of private communications versus end-to-end encryption.

### 3. China: strict private-sector rules, sovereign exemption

- **[BR]** The Personal Information Protection Law (PIPL, in force 1 November 2021) mirrors the GDPR on consent, sensitive data (including biometrics), cross-border transfer assessments and individual rights. State organs are subject to it nominally, but with broad public-security exceptions.
- **[BR]** Deep Synthesis Provisions took effect in January 2023, and Interim Measures for Generative AI Services in August 2023. They require algorithm filing, security assessments, real-name verification and content controls.
- **Facial-recognition measures.** The CAC and the Ministry of Public Security issued Security Management Measures for the Application of Facial Recognition Technology, **effective 1 June 2025**. They require encryption, audits and access controls. A CSET translation note says the regulation contains a loophole allowing apparently unrestricted use for **R&D and AI model training** [REG-27]. Sources disagree on the issuance date (13 versus 21 March 2025).
- **AI content labelling.** The CAC and three other regulators issued the labelling measures on 14 March 2025, **effective 1 September 2025**, together with mandatory standard **GB 45438-2025**. They require explicit (visible) and implicit (metadata) labels across four entity types: generation providers, distribution platforms, app stores and users. Platforms must classify content as confirmed, possible or suspected AI-generated [REG-28].
- *Inference:* China scores high on "AI-specific rules" and "commercial limits" but near zero on "government surveillance limits". It is the clearest case of privacy-as-consumer-protection decoupled from privacy-against-the-state.

### 4. United Kingdom [mostly BR]

- **[BR]** The **Data (Use and Access) Act 2025** (Royal Assent June 2025) liberalises UK GDPR in several ways:
  - "recognised legitimate interests"
  - relaxed rules on automated decision-making, which is permitted with safeguards except where special-category data is used
  - easier research and cookie rules
  - the ICO restructured as an "Information Commission"
- **[BR]** The **Investigatory Powers (Amendment) Act 2024** eased bulk-personal-dataset rules ("low or no expectation of privacy" datasets) and extended notice regimes affecting technology firms' security changes.
- **LFR.** The Metropolitan Police attributed **962 arrests** to LFR from September 2024 to September 2025 [REG-33]. **[BR]** The Home Office ran a consultation in late 2025 on a dedicated legal framework and regulator for police facial recognition. Its 2026 outcome is unverified here.
- *Inference:* the UK combines strong individual rights on paper with expanding police biometric surveillance that operates under common-law powers and guidance rather than a dedicated statute.

### 5. Other jurisdictions [all BR — verify before use]

- **India.** The DPDP Act 2023 was operationalised by the **DPDP Rules notified in November 2025**, with obligations phased over about 18 months, so core duties land in 2027. Section 17 gives the government broad exemption powers for state instrumentalities. There are no AI-specific statutes; governance relies on MeitY advisories and AI governance guidelines.
- **Brazil.** The LGPD has been in force since 2020 and is enforced by the ANPD, now an independent agency. The AI bill PL 2338/2023 passed the Senate in December 2024 and was pending in the Chamber of Deputies. Its 2026 status is unverified.
- **Japan.** The **AI Promotion Act** was enacted in May 2025. It is a non-binding "promotion" framework with an AI Strategy Headquarters and no penalties. The APPI is the privacy baseline.
- **South Korea.** The **AI Basic Act** takes effect on **22 January 2026**. It imposes transparency, labelling and risk-management duties for "high-impact" AI, with modest fines and a grace period. PIPA and the PIPC are relatively strong.
- **Australia.** The Privacy and Other Legislation Amendment Act 2024 created a **statutory tort for serious invasions of privacy**, which commenced in June 2025. It also added a children's online privacy code process and transparency duties for automated decisions, applying from December 2026. "Tranche 2" reforms, including the removal of the small-business exemption, remained pending.
- **Canada.** Bill C-27, containing the CPPA and AIDA, died when Parliament was prorogued in January 2025. PIPEDA (2000) remains the federal private-sector law. Clearview was found in violation by federal and provincial commissioners in 2021.

### 6. Model-level safeguards and the open-weight bypass

- **Usage policies [BR].**
  - OpenAI's usage policies prohibit building facial-recognition databases without consent, real-time remote biometric identification in public spaces for law enforcement, and emotion inference in workplaces and education. The workplace-and-education language deliberately mirrors AI Act Article 5.
  - Anthropic's Usage Policy prohibits surveillance, tracking and targeting of individuals, facial recognition to identify people, and unauthorised profiling.
  - Google's Generative AI Prohibited Use Policy and Meta's Llama Acceptable Use Policy contain analogous bans on unlawful surveillance and biometric collection.
  - xAI's acceptable use policy is shorter and framed around legality.
  - Policy texts were not fetched in this session.
- **Enforcement is post hoc.**
  - OpenAI banned a likely PRC-origin cluster ("Peer Review", February 2025) that used ChatGPT to market and debug a social-media-listening tool reportedly feeding protest reports to Chinese security services. OpenAI saw **no evidence the tool itself ran on its models** [REG-35].
  - OpenAI (October 2025) and Anthropic (September 2026) threat reports describe further state-linked surveillance and profiling misuse that was detected and banned after the fact. These are sibling-sourced (AGT-29, AGT-31).
- **Decomposition attacks.** A 2026 study re-linked 6 of 24 anonymised interview transcripts to specific publications using widely available LLMs with web search, at under USD 0.50 and about 4 minutes per attempt. It bypassed safeguards by splitting the task into benign-looking steps [REG-36].
- **Open weights.** Open-weight models leave no vendor-side trace, and the "Peer Review" case is consistent with such use. **[BR]** Peer-reviewed work since 2023 shows safety fine-tuning can be removed from open-weight models with small amounts of fine-tuning.
- *Analytical inference* [REG-39]:
  - Model refusals and account bans govern only the monitored, hosted channel.
  - Rules that attach to **deployers and uses** are model-agnostic. Examples are AI Act Art. 5, BIPA/CUBI consent requirements and Chinese facial-recognition filing. Such rules are therefore the binding constraint once capable open-weight models exist.
  - Conversely, use-based rules depend on detection and enforcement capacity, which is thin. GDPR shows this: about EUR 1.2 billion a year, 57% from one regulator.

### 7. Effectiveness, regulatory capture and compliance moats

*All analytical inference unless tagged.*

- **Effectiveness evidence is mostly monetary and anecdotal.** The strongest outcome signals are:
  - large settlements that changed product behaviour (Meta shut down Facebook face recognition in 2021 **[BR]**, ahead of the Texas settlement)
  - EU bans that pre-empt a business model, such as Clearview-style scraping
  - FTC orders that stop specific brokers

  No systematic causal evaluation of privacy-law effects on AI surveillance capability was found in this session.
- **Compliance moats.**
  - GDPR-style documentation, AI Act conformity assessment and GPAI documentation are largely fixed costs. They favour large firms that can amortise them.
  - **[BR]** Empirical economics literature, such as studies of GDPR's effect on app entry and venture investment, finds reduced entry and increased concentration in some markets. It was not verified here.
- **Capture and the deregulatory turn.** Both the EU Omnibus and US EO 14365 were driven substantially by competitiveness arguments from industry. Delays reduce compliance cost for all firms, but they reduce *risk* most for the largest data holders, who face the biggest exposure. Meanwhile prohibitions survived or expanded, which suggests capture was partial rather than total.
- **Penalty design matters more than the breadth of rules.**
  - Statutes with *per-person statutory damages* or *AG enforcement plus turnover-based fines* generate deterrence. Examples are BIPA, CUBI and AI Act Art. 5.
  - Broad rights frameworks without enforcement capacity do not. Examples are the many US state laws with no private right of action and small AG units.
  - The BIPA amendment and the Texas settlement both show legislatures and AGs tuning penalties toward predictability. That lowers tail risk for firms but makes the cost of biometric collection priceable.

## Quantitative evidence

**Table 1. Enacted US state comprehensive privacy laws (cumulative)**

| Year (end) | States enacted (cumulative) | Status | Source |
|---|---|---|---|
| 2018 | 1 | estimate [BR] | IAPP tracker (recalled list) — iapp.org/resources/article/us-state-privacy-legislation-tracker |
| 2021 | 3 | estimate [BR] | same |
| 2022 | 5 | estimate [BR] | same |
| 2023 | 12 (13 incl. FL) | estimate [BR] | same |
| 2024 | 19 (20 incl. FL) | estimate [BR] | same |
| Jan 2026 | 20 *in effect* | reported | privacyterms.io (citing IAPP) [REG-06] |
| Aug 2026 | 23 enacted (24 incl. FL) | reported | clauseaudit.com [REG-07] |
| Oct 2026 | 19 *in force* (excl. FL) | reported | secondary tracker [REG-07] |

**Table 2. GDPR fines (EUR billion)**

| Measure | Value | Source |
|---|---|---|
| Annual fines issued, 2024 | ~1.2 (approximate; "roughly matching" 2025) | DLA Piper Jan 2026 (via SOV-14) |
| Annual fines issued, 2025 | 1.2 | DLA Piper Jan 2026 [REG-29] |
| Cumulative to Jan 2025 (derived) | ~5.9 | 7.1 − 1.2 (derived) |
| Cumulative to 10 Jan 2026 | 7.1 | DLA Piper [REG-29] |
| Irish DPC cumulative | 4.04 (~57%) | DLA Piper [REG-29] |
| CMS Enforcement Tracker cumulative | 6.11 | privacyterms.io (CMS) [REG-30] |

**Table 3. Selected monetary penalties and caps**

| Instrument | Amount | Year | Source |
|---|---|---|---|
| Texas v. Meta (CUBI/DTPA) settlement | USD 1.4 bn over 5 yrs | 2024 | Texas AG [REG-08] |
| Facebook Illinois BIPA class settlement | USD 650 m | (earlier; [BR] 2021 final approval) | Texas settlement coverage [REG-12] |
| BIPA statutory damages, negligent / reckless | USD 1,000 / 5,000 per violation (one per person after SB 2979) | 2024 | GT Law [REG-10] |
| AI Act Art. 5 maximum fine | EUR 35 m or 7% worldwide turnover | 2025 | artificialintelligenceact.eu [REG-16] |
| EU GDPR fines, all DPAs, 2025 | EUR 1.2 bn | 2025 | DLA Piper [REG-29] |

**Table 4. EU AI Act timeline changes (Digital Omnibus on AI)**

| Obligation | Original date | New date | Delay (months) | Source |
|---|---|---|---|---|
| Art. 5 prohibitions | 2 Feb 2025 | unchanged (two bans added) | 0 | [REG-13, REG-21] |
| Annex III high-risk (incl. biometrics, employment, law enforcement) | 2 Aug 2026 | 2 Dec 2027 | 16 | [REG-19] |
| Annex I product-embedded high-risk | 2 Aug 2027 [BR] | 2 Aug 2028 | 12 | [REG-19] |

**Table 5. Jurisdiction comparison matrix (0–3; analyst-scored)**

Scoring rubric, applied per dimension:
- **0** = absent, or actively permissive
- **1** = sectoral, partial or largely hortatory; major carve-outs; weak or no enforcement
- **2** = binding, broad coverage, but with significant exemptions (for example national-security, R&D or small-firm carve-outs) or uneven enforcement
- **3** = binding, comprehensive, specific to the risk, and demonstrably enforced with material penalties

The six dimensions are:
- **DSR:** data-subject rights (access, deletion, objection)
- **BIO:** biometric protection
- **GOV:** limits on *government* surveillance
- **COM:** limits on commercial collection and sale
- **AI:** AI-specific rules
- **ENF:** enforcement strength

| Jurisdiction | DSR | BIO | GOV | COM | AI | ENF | Total /18 | Key basis |
|---|---|---|---|---|---|---|---|---|
| US federal | 0 | 0 | 1 | 1 | 0 | 1 | 3 | No federal law; EO 14365; FTC case orders [REG-01, REG-31, REG-32] |
| US best-practice states (CA/IL/TX composite) | 2 | 3 | 1 | 2 | 1 | 2 | 11 | CCPA; BIPA; CUBI $1.4bn; Colorado delayed [REG-06–REG-12] |
| EU | 3 | 3 | 2 | 2 | 3 | 2 | 15 | GDPR; AI Act Art. 5 (RBI exceptions); fines concentrated [REG-13–REG-30] |
| China | 2 | 2 | 0 | 2 | 3 | 2 | 11 | PIPL [BR]; FR measures (R&D loophole); labelling [REG-27, REG-28] |
| UK | 3 | 2 | 1 | 2 | 1 | 1 | 10 | UK GDPR/DUAA [BR]; LFR without statute [REG-33] |
| South Korea [BR] | 3 | 2 | 1 | 2 | 2 | 2 | 12 | PIPA; AI Basic Act Jan 2026 |
| Brazil [BR] | 2 | 2 | 1 | 2 | 1 | 1 | 9 | LGPD; AI bill pending |
| Australia [BR] | 2 | 1 | 1 | 1 | 0 | 1 | 6 | Privacy Act + 2024 tort; tranche 2 pending |
| India [BR] | 2 | 1 | 0 | 2 | 0 | 1 | 6 | DPDP Rules 2025, phased; s.17 state exemption |
| Japan [BR] | 2 | 1 | 1 | 1 | 1 | 1 | 7 | APPI; AI Promotion Act (non-binding) |
| Canada [BR] | 2 | 1 | 1 | 1 | 0 | 1 | 6 | PIPEDA; AIDA died 2025 |

Scores are analytical judgements, not measurements. Rows tagged [BR] rest on unverified background recall and are **excluded** from the JSON dataset. Reasonable analysts could move any cell by ±1. Two cells in particular are judgement calls: EU "GOV" (is the RBI exception regime meaningful, given the national-security exclusion?) and China "ENF" (enforcement is vigorous against private firms but absent against the state).

## Contradictions and competing explanations

1. **State privacy-law count:** 19, 20, 23 or 24, depending on whether laws are counted as enacted or in force, and whether Florida is included [REG-06, REG-07].
2. **GDPR cumulative fines:** DLA Piper reports EUR 7.1 billion and CMS reports EUR 6.11 billion. The roughly EUR 1 billion gap comes from method: CMS counts only publicly documented fines [REG-29, REG-30].
3. **Commerce "onerous laws" list:** one tracker says no published list was found; another says it could not confirm one. Neither confirms absence [REG-03].
4. **Chat Control interim-regulation vote dates:** 26 March 2026 (311–228 against) versus 11 March (a narrower extension to August 2027). The two cannot both describe the final outcome [REG-24]. One source also reports a provisional trilogue text that protects E2EE, which conflicts with reports that the issue is unresolved [REG-26].
5. **Council GDPR-Omnibus mandate date:** 2 October versus 21 October 2026 [REG-23].
6. **AI Omnibus publication details:** entry into force on 27 July 2026 and the regulation number 2026/1744 come from a single source [REG-20].
7. **Commission Article 5 guidelines:** described as "draft" by some firms and as final guidelines by others [REG-17].
8. **CUBI enactment year:** 2001 (EFF, Jurist) versus 2009 (Engadget, The Register).
9. **SB 2979 retroactivity:** disputed among commentators; for the courts to decide [REG-11].
10. **Competing explanations for the 2025–2026 deregulatory turn:**
    - *competitiveness and innovation* (the official rationale)
    - *regulatory capture* by large AI firms
    - *genuine implementation unreadiness*: missing harmonised standards and absent national authorities

    The evidence gathered cannot discriminate among these. All three are probably partly true.
11. **Does BIPA reform weaken protection?** Plaintiffs' advocates see the per-person cap as gutting deterrence. Defence commentators see it as making the law rational and enforceable. Both describe the same mechanism: a lower tail risk.

## Limitations

- The web search budget was exhausted repeatedly (9 successful of 16 attempted queries). Large parts of the brief therefore rest on background recall tagged [BR] and carry no claim IDs. These cover the UK, India, Brazil, Japan, Korea, Australia, Canada, Colorado, CPPA ADMT, APRA, GPAI and the lab policy texts.
- WebFetch could not reach europarl.europa.eu, dlapiper.com, iapp.org or wikipedia.org. Every figure comes from snippets or sibling workstreams, so exact legal text was not read.
- Many 2026 EU procedural facts rely on compliance blogs and trackers (secureprivacy.ai, usercentrics, obligara, ailawsbystate, etc.) rather than the Official Journal, Council or Parliament primary sources.
- The jurisdiction matrix is analyst judgement on a coarse 0–3 scale. It cannot capture enforcement variance within a jurisdiction (for example, differences among EU DPAs or among US states).
- GDPR fine totals are dominated by a few very large fines, so annual totals are volatile and say little about typical enforcement.
- Effectiveness is assessed by outputs (fines, settlements, bans), not by outcomes (actual reductions in surveillance capability or harm). No causal studies were obtained.

## Unresolved questions

1. Did Commerce ever publish its EO 14365 evaluation of "onerous" state AI laws? Has any court ruled on a DOJ challenge to a state AI law, for example in xAI v. Colorado?
2. What happened to the Colorado AI Act in 2026: further delay, amendment, repeal, or entry into force on 30 June 2026?
3. What was the outcome of the 8 December 2026 CSA Regulation trilogue, and does any final text preserve end-to-end encryption?
4. Will Parliament's ITRE/LIBE position on the GDPR Omnibus keep the absolute definition of personal data? How will a "reasonable re-identification" test be applied as AI re-identification costs fall?
5. How many US states regulate police facial recognition by statute as of end-2026, and with what requirements?
6. Has the UK legislated a dedicated LFR framework following the Home Office consultation?
7. Which GPAI providers are bound by the Code of Practice? Has the AI Office opened any GPAI enforcement since August 2026?
8. Is there causal evidence that any privacy or AI regulation measurably reduced deployment of AI surveillance, as opposed to relocating it to less-regulated actors or open-weight stacks?
9. How do the AI Act's Article 5 bans apply to *agentic* face-to-identity chains built from general-purpose models and web search, where no "facial recognition database" is created?

## Sources

1. Executive Order on Ensuring a National Policy Framework for Artificial Intelligence (EO 14365) — Georgetown ETO AGORA — 2025 — https://agora.eto.tech/instrument/2720
2. Trump Executive Order Targets State AI Laws — Manatt, Phelps & Phillips — 2025 — https://www.manatt.com/insights/newsletters/client-alert/trump-executive-order-targets-state-ai-laws-raising-questions-and-risks
3. Federal AI Preemption: DOJ Task Force vs. State AI Laws (2026 Guide) — AI Laws by State (tracker) — 2026 — https://www.ailawsbystate.com/blog/federal-ai-preemption-doj-task-force-state-law-fight-2026
4. State AI Law Preemption in 2026: What Still Applies — Fruggr — 2026 — https://www.fruggr.io/en/state-ai-law-preemption/
5. Can States Still Regulate AI? Preemption Tracker — RecordingLaw — 2026 — https://www.recordinglaw.com/us-laws/ai-laws/state-ai-law-preemption/
6. US State Privacy Legislation Tracker — IAPP — 2026 — https://iapp.org/resources/article/us-state-privacy-legislation-tracker
7. US State Privacy Laws 2026: 20 States, Full List — privacyterms.io — 2026 — https://privacyterms.io/us-state-privacy-laws-2026
8. State Privacy Laws 2026: All 23 Signed Laws Tracked — ClauseAudit — 2026 — https://clauseaudit.com/data/state-privacy-laws
9. Attorney General Ken Paxton Secures $1.4 Billion Settlement with Meta — Texas Attorney General — 2024 — https://www.texasattorneygeneral.gov/news/releases/attorney-general-ken-paxton-secures-14-billion-settlement-meta-over-its-unauthorized-capture
10. Texas Wins $1.4 Billion Biometric Settlement Against Meta — EFF — 2024 — https://www.eff.org/deeplinks/2024/07/texas-wins-14-billion-biometric-settlement-against-meta-it-would-have-happened
11. Meta agrees to $1.4B settlement with Texas — JURIST — 2024 — https://www.jurist.org/news/2024/08/meta-agrees-to-1-4b-settlement-with-texas-for-allegedly-violating-biometric-privacy-laws/
12. Meta agrees to $1.4B settlement with Texas in privacy lawsuit over facial recognition — ABC News/AP — 2024 — https://abcnews.go.com/US/wireStory/meta-agrees-14b-settlement-texas-privacy-lawsuit-facial-112405253
13. BIPA Update: Illinois Limits Liability and Clarifies Electronic Consent — Greenberg Traurig — 2024 — https://www.gtlaw.com/en/insights/2024/8/bipa-update-illinois-limits-liability-and-clarifies-electronic-consent-for-biometric-data-collection
14. Illinois Enacts BIPA Amendment Limiting Violation Accrual — Covington / Inside Privacy — 2024 — https://www.insideprivacy.com/data-privacy/illinois-enacts-bipa-amendment-limiting-violation-accrual/
15. BIPA Legislative Update: Governor Pritzker Signs Amendment — Seyfarth Shaw — 2024 — https://seyfarth.com/news-insights/bipa-legislative-update-governor-pritzker-signs-amendment-limiting-damages-to-a-single-recovery-1.html
16. Prohibited AI Practices under the AI Act — artificialintelligenceact.eu (Future of Life Institute) — 2025 — https://artificialintelligenceact.eu/prohibited-ai-practices-under-the-ai-act/
17. EU Commission issues guidelines on prohibited AI practices, Part II — CMS — 2025 — https://cms.law/en/gbr/legal-updates/eu-commission-issues-guidelines-on-prohibited-ai-practices-part-ii
18. EU Commission Publishes Guidelines on the Prohibited AI Practices under the AI Act — Orrick — 2025 — https://www.orrick.com/en/insights/2025/04/eu-commission-publishes-guidelines-on-the-prohibited-ai-practices-under-the-ai-act
19. EU AI Act Unpacked #25 — Freshfields — 2025 — https://www.freshfields.com/en/our-thinking/blogs/technology-quotient/eu-ai-act-unpacked-25-european-commission-releases-critical-ai-act-implementati-102kfql
20. AI systems with "unacceptable risk" are now banned in the EU — TechCrunch — 2025 — https://techcrunch.com/2025/02/02/ai-systems-with-unacceptable-risk-are-now-banned-in-the-eu/
21. AI Omnibus: provisional agreement on changes to EU AI Act — Addleshaw Goddard — 2026 — https://www.addleshawgoddard.com/en/insights/insights-briefings/2026/technology/ai-omnibus-provisional-agreement-changes-eu-ai-act-delayed-deadlines/
22. EU AI Act High-Risk Deadline Extended to December 2027 — SecurePrivacy — 2026 — https://secureprivacy.ai/blog/eu-ai-act-digital-omnibus-the-new-high-risk-ai-deadlines-after-council-approval
23. EU AI Act Deal: Digital Omnibus Now in Force — Usercentrics — 2026 — https://usercentrics.com/knowledge-hub/eu-ai-act-high-risk-delay-article-50-transparency-consent/
24. Digital Omnibus on AI (Legislative Train) — European Parliament — 2026 — https://www.europarl.europa.eu/legislative-train/package-digital-package/file-digital-omnibus-on-ai (listed in search results; not fetchable)
25. EU braces for data rules battle with 1,840 amendments — EU Perspectives — 2026 — https://euperspectives.eu/2026/08/after-1840-amendemnts-the-eu-fight-over-data-will-begin/
26. GDPR reform in the Digital Omnibus — EUTechReg Research — 2026 — https://research.eutechreg.com/dossiers/gdpr-reform-digital-omnibus/
27. The Digital Omnibus turns one: where the GDPR reforms actually stand — Obligara — 2026 — https://obligara.com/news/2026-11-23-digital-omnibus-gdpr-one-year
28. The EU's Digital and AI Omnibus is Heading in the Wrong Direction — Jacques Delors Centre — 2026 — https://www.delorscentre.eu/en/publications/detail/publication/the-eus-digital-and-ai-omnibus
29. Digital Omnibus on Data: EDRi guide to EP amendment proposals — EDRi — 2026 — https://edri.org/wp-content/uploads/2026/11/Digital-Omnibus-on-Data-EDRi-guide.pdf
30. Why is 'Chat Control' one of the EU's biggest digital rights fights? — Euronews — 2026 — https://www.euronews.com/2026/07/28/why-is-chat-control-one-of-the-eus-biggest-digital-rights-fights
31. Chat Control returns: the EU CSAM Regulation faces a pivotal trilogue — CEA DigiLaw — 2026 — https://ceadigilaw.org/en/blog/chat-control-returns-eu-csam-regulation-trilogue/
32. What is Chat Control? EU CSAM regulation status in 2026 — Continental Brief — 2026 — https://continentalbrief.org/chat-control-eu-csam-regulation-explained
33. China Facial Recognition Security Measures (translation) — CSET, Georgetown — 2025 — https://cset.georgetown.edu/publication/china-facial-recognition-security-measures/
34. China Releases New Labeling Requirements for AI-Generated Content — Covington / Inside Privacy — 2025 — https://www.insideprivacy.com/international/china/china-releases-new-labeling-requirements-for-ai-generated-content/
35. China's AI Labeling Measures and Mandatory National Standards Take Effect September 1 — Loeb & Loeb — 2025 — https://loeb.com/en/insights/publications/2025/03/chinas-ai-labeling-measures-and-mandatory-national-standards-take-effect-september-1
36. China tightens security management over facial recognition — People's Daily — 2025 — https://en.people.cn/n3/2025/0322/c90000-20292665.html
37. DLA Piper GDPR Fines and Data Breach Survey, January 2026 — DLA Piper — 2026 — https://www.dlapiper.com/en/insights/publications/2026/01/dla-piper-gdpr-fines-and-data-breach-survey-january-2026 (via sibling workstream 07)
38. GDPR fines statistics 2026 (CMS Enforcement Tracker summary) — privacyterms.io — 2026 — https://privacyterms.io/gdpr-fines-statistics-2026 (via sibling 07)
39. FTC Finalizes Order Settling Allegations GM and OnStar Collected and Sold Geolocation Data — FTC — 2026 — https://ftc.gov/news-events/news/press-releases/2026/01/ftc-finalizes-order-settling-allegations-gm-onstar-collected-sold-geolocation-data-without-consumers (via sibling 06)
40. FTC to ban Kochava subsidiary from selling sensitive location data — FTC — 2026 — https://www.ftc.gov/news-events/news/press-releases/2026/05/ftc-ban-kochava-subsidiary-selling-sensitive-location-data-settle-charges-they-sold-location-data (via sibling 06)
41. CFPB withdrawal of proposed FCRA rule — Federal Register — 2025 — https://www.govinfo.gov/content/pkg/FR-2025-05-15/html/2025-08644.htm (via sibling 06)
42. Live facial recognition helping to make the capital safer, according to new report — Metropolitan Police — 2025 — https://news.met.police.uk/news/live-facial-recognition-helping-to-make-the-capital-safer-according-to-new-report-502769 (via sibling 05)
43. ACLU says 14 wrongful arrests now tied to police facial recognition — ID Tech Wire — 2026 — https://idtechwire.com/aclu-says-14-wrongful-arrests-now-tied-to-police-facial-recognition/ (via sibling 05)
44. AI & Big Data Global Surveillance Index (2022 update) — Mendeley Data (Feldstein) — 2022 — https://data.mendeley.com/datasets/gjhf5y4xjp (via sibling 05)
45. Disrupting malicious uses of AI: "Peer Review" — OpenAI — 2025 — https://openai.com/index/disrupting-malicious-uses-of-ai-peer-review (via sibling 01/03)
46. Li (2026), LLM re-identification of Anthropic Interviewer transcripts — arXiv — 2026 — https://arxiv.org/html/2601.05918v1 (via sibling 03)
47. OpenAI threat report: China, Russia AI misuse — Axios — 2025 — https://www.axios.com/2025/10/07/openai-threat-report-china-russia-ai-models (via sibling 03)
48. Threat Intelligence Report, September 2026 — Anthropic — 2026 — https://www.anthropic.com/threat-intelligence-report-september-2026 (via sibling 03)
49. Brussels Slows Down the AI Act — and Makes It Sharper Where It Counts — EU Insider — 2026 — https://www.euinsider.eu/news/eu-ai-act-digital-omnibus-deal-2026
50. Digital Omnibus on AI: New AI Act Dates and What Changed — Osabee — 2026 — https://www.osabee.com/wake/guides/digital-omnibus-ai-act-what-changes/
